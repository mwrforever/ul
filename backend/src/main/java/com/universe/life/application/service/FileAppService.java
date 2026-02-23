package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.interfaces.rest.dto.AvatarUploadResultDTO;
import com.universe.life.interfaces.rest.dto.ChatFileUploadResultDTO;
import com.universe.life.interfaces.rest.dto.FileDownloadUrlDTO;
import com.universe.life.interfaces.rest.dto.FileUploadPolicyDTO;
import com.universe.life.interfaces.rest.dto.FileUploadPolicyRequestDTO;
import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Set;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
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
    private static final long CHAT_FILE_MAX_SIZE = 100L * 1024L * 1024L;
    private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of(
            "image/png",
            "image/jpeg",
            "image/jpg",
            "image/webp");

    private final String bucket;
    private final String region;
    private final String secretKey;
    private final Path avatarStoreDir;
    private final Path chatFileStoreDir;

    public FileAppService(
            @Value("${universe.cos.bucket}") String bucket,
            @Value("${universe.cos.region}") String region,
            @Value("${universe.cos.secret-key}") String secretKey,
            @Value("${universe.file.avatar-dir:uploads/avatar}") String avatarDir,
            @Value("${universe.file.chat-dir:uploads/chat}") String chatDir) {
        this.bucket = bucket;
        this.region = region;
        this.secretKey = secretKey;
        this.avatarStoreDir = Paths.get(avatarDir).toAbsolutePath().normalize();
        this.chatFileStoreDir = Paths.get(chatDir).toAbsolutePath().normalize();
    }

    public FileUploadPolicyDTO createUploadPolicy(FileUploadPolicyRequestDTO requestDTO) {
        LocalDateTime expireAt = LocalDateTime.now().plusMinutes(UPLOAD_EXPIRE_MINUTES);
        String objectKey = buildObjectKey(requestDTO.getFileName());
        String uploadHost = "https://" + bucket + ".cos." + region + ".myqcloud.com";
        String policyToken = sign(objectKey + "|" + expireAt);
        return new FileUploadPolicyDTO(uploadHost, objectKey, policyToken, expireAt);
    }

    public FileDownloadUrlDTO createDownloadUrl(String objectKey) {
        LocalDateTime expireAt = LocalDateTime.now().plusMinutes(DOWNLOAD_EXPIRE_MINUTES);
        String signature = sign(objectKey + "|" + expireAt);
        String encodedKey = URLEncoder.encode(objectKey, StandardCharsets.UTF_8);
        String url = "https://" + bucket + ".cos." + region + ".myqcloud.com/" + encodedKey
                + "?signature=" + signature
                + "&expires=" + expireAt;
        return new FileDownloadUrlDTO(url, expireAt);
    }

    public AvatarUploadResultDTO uploadAvatar(MultipartFile file) {
        validateAvatar(file);
        try {
            Files.createDirectories(avatarStoreDir);
            String ext = getExtension(file.getOriginalFilename());
            String fileName = UUID.randomUUID() + ext;
            Path target = avatarStoreDir.resolve(fileName).normalize();
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return new AvatarUploadResultDTO("/api/files/avatar/" + fileName, fileName, LocalDateTime.now());
        } catch (IOException exception) {
            throw new BizException(500, com.universe.life.common.exception.ErrorMessageConstants.AVATAR_UPLOAD_FAILED);
        }
    }

    public ChatFileUploadResultDTO uploadChatFile(MultipartFile file) {
        validateChatFile(file);
        try {
            Files.createDirectories(chatFileStoreDir);
            String originalName = file.getOriginalFilename();
            String ext = getExtension(originalName);
            String fileName = UUID.randomUUID() + ext;
            Path target = chatFileStoreDir.resolve(fileName).normalize();
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return new ChatFileUploadResultDTO(
                    "/api/files/chat/public/" + fileName,
                    fileName,
                    safeOriginalName(originalName),
                    file.getSize(),
                    file.getContentType() == null ? "application/octet-stream" : file.getContentType(),
                    LocalDateTime.now());
        } catch (IOException exception) {
            throw new BizException(500, "chat file upload failed");
        }
    }

    public Resource loadAvatar(String fileName) {
        try {
            Path path = avatarStoreDir.resolve(fileName).normalize();
            if (!path.startsWith(avatarStoreDir) || !Files.exists(path)) {
                throw new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.AVATAR_NOT_FOUND);
            }
            return new UrlResource(path.toUri());
        } catch (Exception exception) {
            throw new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.AVATAR_NOT_FOUND);
        }
    }

    public Resource loadChatFile(String fileName) {
        try {
            Path path = chatFileStoreDir.resolve(fileName).normalize();
            if (!path.startsWith(chatFileStoreDir) || !Files.exists(path)) {
                throw new BizException(404, "chat file not found");
            }
            return new UrlResource(path.toUri());
        } catch (Exception exception) {
            throw new BizException(404, "chat file not found");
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

    public MediaType resolveDownloadMediaType(Resource resource, String fileName) {
        try {
            String detected = Files.probeContentType(Paths.get(resource.getFile().toURI()));
            if (detected != null && !detected.isBlank()) {
                return MediaType.parseMediaType(detected);
            }
        } catch (Exception ignored) {
        }
        return resolveMediaType(fileName);
    }

    private void validateAvatar(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.AVATAR_FILE_EMPTY);
        }
        if (file.getSize() > AVATAR_MAX_SIZE) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.AVATAR_FILE_TOO_LARGE);
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType.toLowerCase())) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.AVATAR_FILE_TYPE_NOT_SUPPORTED);
        }
    }

    private void validateChatFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BizException(400, "chat file is empty");
        }
        if (file.getSize() > CHAT_FILE_MAX_SIZE) {
            throw new BizException(400, "chat file too large");
        }
    }

    private String safeOriginalName(String originalName) {
        if (originalName == null || originalName.isBlank()) {
            return "file";
        }
        return originalName.replace("\\", "_").replace("/", "_");
    }

    private String buildObjectKey(String fileName) {
        String safeName = fileName == null ? "file.bin" : fileName.replace("\\", "_").replace("/", "_");
        return "uploads/" + LocalDateTime.now().toLocalDate() + "/" + UUID.randomUUID() + "-" + safeName;
    }

    private String sign(String raw) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(mac.doFinal(raw.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception exception) {
            throw new IllegalStateException("sign failed", exception);
        }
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
