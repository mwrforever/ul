package com.universe.life.application.service;

import com.qcloud.cos.COSClient;
import com.qcloud.cos.ClientConfig;
import com.qcloud.cos.auth.BasicCOSCredentials;
import com.qcloud.cos.auth.COSCredentials;
import com.qcloud.cos.http.HttpMethodName;
import com.qcloud.cos.region.Region;
import com.universe.life.common.exception.BizException;
import com.universe.life.common.exception.ErrorMessageConstants;
import com.universe.life.infrastructure.config.properties.CosStorageProperties;
import com.universe.life.infrastructure.config.properties.FileStorageProperties;
import com.universe.life.interfaces.rest.dto.AvatarUploadResultDTO;
import com.universe.life.interfaces.rest.dto.FileDownloadUrlDTO;
import com.universe.life.interfaces.rest.dto.FileUploadPolicyDTO;
import com.universe.life.interfaces.rest.dto.FileUploadPolicyRequestDTO;
import java.io.IOException;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.Date;
import java.util.Set;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
@Service
public class FileAppService {
    private static final int DOWNLOAD_EXPIRE_MINUTES = 15;
    private static final int UPLOAD_EXPIRE_MINUTES = 30;
    private static final long AVATAR_MAX_SIZE = 2 * 1024 * 1024;
    private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of(
            "image/png",
            "image/jpeg",
            "image/jpg",
            "image/webp");
    private static final DateTimeFormatter DAY_PATH_FORMATTER = DateTimeFormatter.ofPattern("yyyy/MM/dd");

    private final CosStorageProperties cosStorageProperties;
    private final FileStorageProperties fileStorageProperties;

    public FileAppService(CosStorageProperties cosStorageProperties, FileStorageProperties fileStorageProperties) {
        this.cosStorageProperties = cosStorageProperties;
        this.fileStorageProperties = fileStorageProperties;
    }
    public FileUploadPolicyDTO createUploadPolicy(FileUploadPolicyRequestDTO requestDTO) {
        LocalDateTime expireAt = LocalDateTime.now().plusMinutes(UPLOAD_EXPIRE_MINUTES);
        String objectKey = buildObjectKey(requestDTO.getFileName());
        String uploadHost = "https://" + cosStorageProperties.getEffectiveFormalBucket() + ".cos."
                + cosStorageProperties.getRegion() + ".myqcloud.com";
        String policyToken = sign(objectKey + "|" + expireAt);
        return new FileUploadPolicyDTO(uploadHost, objectKey, policyToken, expireAt);
    }
    public FileDownloadUrlDTO createDownloadUrl(String objectKey) {
        String normalizedObjectKey = normalizeObjectKey(objectKey);
        LocalDateTime expireAt = LocalDateTime.now().plusMinutes(DOWNLOAD_EXPIRE_MINUTES);
        return new FileDownloadUrlDTO(
                createSignedDownloadUrl(cosStorageProperties.getEffectiveFormalBucket(), normalizedObjectKey, expireAt),
                expireAt);
    }
    public AvatarUploadResultDTO uploadAvatar(MultipartFile file) {
        validateAvatar(file);
        Path avatarStoreDir = resolveAvatarStoreDir();
        try {
            Files.createDirectories(avatarStoreDir);
            String ext = getExtension(file.getOriginalFilename());
            String fileName = UUID.randomUUID() + ext;
            Path target = avatarStoreDir.resolve(fileName).normalize();
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return new AvatarUploadResultDTO("/api/files/avatar/" + fileName, fileName, LocalDateTime.now());
        } catch (IOException exception) {
            throw new BizException(500, ErrorMessageConstants.AVATAR_UPLOAD_FAILED);
        }
    }
    public Resource loadAvatar(String fileName) {
        Path avatarStoreDir = resolveAvatarStoreDir();
        try {
            Path path = avatarStoreDir.resolve(fileName).normalize();
            if (!path.startsWith(avatarStoreDir) || !Files.exists(path)) {
                throw new BizException(404, ErrorMessageConstants.AVATAR_NOT_FOUND);
            }
            return new UrlResource(path.toUri());
        } catch (Exception exception) {
            throw new BizException(404, ErrorMessageConstants.AVATAR_NOT_FOUND);
        }
    }
    public MediaType resolveMediaType(String fileName) {
        String ext = getExtension(fileName).toLowerCase();
        return switch (ext) {
            case ".png" -> MediaType.IMAGE_PNG;
            case ".jpg", ".jpeg" -> MediaType.IMAGE_JPEG;
            case ".webp" -> MediaType.parseMediaType("image/webp");
            default -> MediaType.APPLICATION_OCTET_STREAM;
        };
    }

    private void validateAvatar(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BizException(400, ErrorMessageConstants.AVATAR_FILE_EMPTY);
        }
        if (file.getSize() > AVATAR_MAX_SIZE) {
            throw new BizException(400, ErrorMessageConstants.AVATAR_FILE_TOO_LARGE);
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType.toLowerCase())) {
            throw new BizException(400, ErrorMessageConstants.AVATAR_FILE_TYPE_NOT_SUPPORTED);
        }
    }

    private COSClient createCosClient() {
        String secretId = cosStorageProperties.getSecretId();
        String secretKey = cosStorageProperties.getSecretKey();
        String region = cosStorageProperties.getRegion();
        if (secretId == null || secretId.isBlank() || secretKey == null || secretKey.isBlank()) {
            throw new BizException(500, ErrorMessageConstants.COS_CONFIG_INVALID);
        }
        if (region == null || region.isBlank()) {
            throw new BizException(500, ErrorMessageConstants.COS_REGION_INVALID);
        }
        COSCredentials credentials = new BasicCOSCredentials(secretId, secretKey);
        ClientConfig clientConfig = new ClientConfig(new Region(region));
        return new COSClient(credentials, clientConfig);
    }

    private String createSignedDownloadUrl(String targetBucket, String objectKey, LocalDateTime expireAt) {
        COSClient cosClient = createCosClient();
        try {
            Date expirationDate = Date.from(expireAt.atZone(java.time.ZoneId.systemDefault()).toInstant());
            URL url = cosClient.generatePresignedUrl(targetBucket, objectKey, expirationDate, HttpMethodName.GET);
            return url.toString();
        } finally {
            cosClient.shutdown();
        }
    }

    private String normalizeObjectKey(String objectKey) {
        if (objectKey == null || objectKey.isBlank()) {
            throw new BizException(400, ErrorMessageConstants.OBJECT_KEY_REQUIRED);
        }
        String normalized = objectKey.trim();
        if (normalized.startsWith("/")) {
            normalized = normalized.substring(1);
        }
        if (normalized.contains("..")) {
            throw new BizException(400, ErrorMessageConstants.OBJECT_KEY_INVALID);
        }
        return normalized;
    }

    private String buildObjectKey(String fileName) {
        String safeName = fileName == null ? "file.bin" : fileName.replace("\\", "_").replace("/", "_");
        return "uploads/" + DAY_PATH_FORMATTER.format(LocalDateTime.now()) + "/" + UUID.randomUUID() + "-" + safeName;
    }

    private String sign(String raw) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(cosStorageProperties.getSecretKey().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(mac.doFinal(raw.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception exception) {
            throw new IllegalStateException(ErrorMessageConstants.SIGN_FAILED, exception);
        }
    }

    private Path resolveAvatarStoreDir() {
        return Paths.get(fileStorageProperties.getAvatarDir()).toAbsolutePath().normalize();
    }

    private String getExtension(String fileName) {
        if (fileName == null) {
            return "";
        }
        int index = fileName.lastIndexOf('.');
        if (index < 0) {
            return "";
        }
        return fileName.substring(index);
    }
}

