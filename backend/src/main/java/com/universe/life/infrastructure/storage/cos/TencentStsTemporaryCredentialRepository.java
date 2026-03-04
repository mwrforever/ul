package com.universe.life.infrastructure.storage.cos;

import com.tencentcloudapi.common.Credential;
import com.tencentcloudapi.common.exception.TencentCloudSDKException;
import com.tencentcloudapi.common.profile.ClientProfile;
import com.tencentcloudapi.common.profile.HttpProfile;
import com.tencentcloudapi.sts.v20180813.StsClient;
import com.tencentcloudapi.sts.v20180813.models.AssumeRoleRequest;
import com.tencentcloudapi.sts.v20180813.models.AssumeRoleResponse;
import com.universe.life.common.exception.BizException;
import com.universe.life.common.exception.ErrorMessageConstants;
import com.universe.life.domain.model.file.TemporaryCredential;
import com.universe.life.domain.repository.TemporaryCredentialRepository;
import com.universe.life.infrastructure.config.properties.CosStorageProperties;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class TencentStsTemporaryCredentialRepository implements TemporaryCredentialRepository {
    private static final Logger log = LoggerFactory.getLogger(TencentStsTemporaryCredentialRepository.class);
    private static final String STS_CACHE_PREFIX = "ul:file:sts:cred:";

    private final CosStorageProperties cosStorageProperties;
    private final StringRedisTemplate stringRedisTemplate;
    private final ObjectMapper objectMapper;

    public TencentStsTemporaryCredentialRepository(
            CosStorageProperties cosStorageProperties,
            StringRedisTemplate stringRedisTemplate,
            ObjectMapper objectMapper) {
        this.cosStorageProperties = cosStorageProperties;
        this.stringRedisTemplate = stringRedisTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public TemporaryCredential issueChatUploadCredential(String tempObjectKey) {
        validateStsConfig();
        TemporaryCredential cachedCredential = readCredentialFromCache(tempObjectKey);
        if (cachedCredential != null) {
            return cachedCredential;
        }
        try {
            Credential credential = new Credential(cosStorageProperties.getSecretId(), cosStorageProperties.getSecretKey());
            HttpProfile httpProfile = new HttpProfile();
            httpProfile.setEndpoint("sts.tencentcloudapi.com");
            ClientProfile clientProfile = new ClientProfile();
            clientProfile.setHttpProfile(httpProfile);
            StsClient stsClient = new StsClient(credential, cosStorageProperties.getRegion(), clientProfile);

            AssumeRoleRequest request = new AssumeRoleRequest();
            request.setRoleArn(cosStorageProperties.getTempCosAssenbleRole());
            request.setRoleSessionName("chatupload" + System.currentTimeMillis());
            request.setDurationSeconds((long) normalizeStsDurationSeconds(cosStorageProperties.getStsDurationSeconds()));
            if (cosStorageProperties.getStsExternalId() != null && !cosStorageProperties.getStsExternalId().isBlank()) {
                request.setExternalId(cosStorageProperties.getStsExternalId());
            }
            request.setPolicy(buildChatUploadPolicy(tempObjectKey));

            AssumeRoleResponse response = null;
            response = stsClient.AssumeRole(request);

            if (response == null || response.getCredentials() == null) {
                throw new BizException(500, ErrorMessageConstants.STS_TEMP_CREDENTIAL_OBTAIN_FAILED);
            }
            Long expiredTime = response.getExpiredTime();
            if (expiredTime == null || expiredTime <= 0) {
                throw new BizException(500, ErrorMessageConstants.STS_TEMP_CREDENTIAL_OBTAIN_FAILED);
            }
            long startTime = Math.max(0, Instant.now().getEpochSecond() - 5);
            TemporaryCredential issuedCredential = new TemporaryCredential(
                    response.getCredentials().getTmpSecretId(),
                    response.getCredentials().getTmpSecretKey(),
                    response.getCredentials().getToken(),
                    startTime,
                    expiredTime);
            saveCredentialToCache(tempObjectKey, issuedCredential);
            return issuedCredential;
        } catch (TencentCloudSDKException exception) {
            log.error(
                    "STS credential issue failed, tempObjectKey={}, roleArn={}, region={}, errorCode={}, requestId={}, message={}",
                    tempObjectKey,
                    cosStorageProperties.getTempCosAssenbleRole(),
                    cosStorageProperties.getRegion(),
                    exception.getErrorCode(),
                    exception.getRequestId(),
                    exception.getMessage(),
                    exception);
            throw new BizException(500, ErrorMessageConstants.STS_TEMP_CREDENTIAL_ISSUE_FAILED);
        } catch (BizException exception) {
            log.warn("STS biz exception, tempObjectKey={}, message={}", tempObjectKey, exception.getMessage(), exception);
            throw exception;
        } catch (Exception exception) {
            log.error("STS unknown error, tempObjectKey={}", tempObjectKey, exception);
            throw new BizException(500, ErrorMessageConstants.STS_TEMP_CREDENTIAL_ISSUE_FAILED);
        }
    }

    private void validateStsConfig() {
        if (cosStorageProperties.getSecretId() == null || cosStorageProperties.getSecretId().isBlank()
                || cosStorageProperties.getSecretKey() == null || cosStorageProperties.getSecretKey().isBlank()
                || cosStorageProperties.getTempCosAssenbleRole() == null || cosStorageProperties.getTempCosAssenbleRole().isBlank()) {
            throw new BizException(500, ErrorMessageConstants.COS_STS_CONFIG_INVALID);
        }
        if (cosStorageProperties.getEffectiveTempBucket() == null || cosStorageProperties.getEffectiveTempBucket().isBlank()) {
            throw new BizException(500, ErrorMessageConstants.COS_STS_CONFIG_INVALID);
        }
        if (cosStorageProperties.getRegion() == null || cosStorageProperties.getRegion().isBlank()) {
            throw new BizException(500, ErrorMessageConstants.COS_REGION_INVALID);
        }
    }

    private int normalizeStsDurationSeconds(int durationSeconds) {
        return Math.max(900, Math.min(durationSeconds, 7200));
    }

    private String buildChatUploadPolicy(String tempObjectKey) {
        String tempBucket = cosStorageProperties.getEffectiveTempBucket();
        String escapedObjectKey = tempObjectKey.replace("\"", "");
        String resource = buildCosResource(tempBucket, escapedObjectKey);
        String encodedObjectKey = encodeObjectKeyForPolicy(escapedObjectKey);
        String encodedResource = buildCosResource(tempBucket, encodedObjectKey);
        List<String> resources = new ArrayList<>();
        resources.add(resource);
        if (!encodedResource.equals(resource)) {
            resources.add(encodedResource);
        }
        String resourceJson = resources.stream()
                .map(item -> "\"" + item + "\"")
                .reduce((a, b) -> a + "," + b)
                .orElse("\"" + resource + "\"");
        return "{\"version\":\"2.0\",\"statement\":[{\"action\":[\"name/cos:PutObject\",\"name/cos:PostObject\","
                + "\"name/cos:InitiateMultipartUpload\",\"name/cos:UploadPart\",\"name/cos:CompleteMultipartUpload\","
                + "\"name/cos:AbortMultipartUpload\",\"name/cos:ListMultipartUploads\",\"name/cos:ListParts\",\"name/cos:HeadObject\"],"
                + "\"effect\":\"allow\",\"resource\":[" + resourceJson + "]}]}";
    }

    private String buildCosResource(String tempBucket, String objectKey) {
        return "qcs::cos:" + cosStorageProperties.getRegion()
                + ":uid/" + resolveAppId(tempBucket) + ":" + tempBucket + "/" + objectKey;
    }

    private String encodeObjectKeyForPolicy(String objectKey) {
        return URLEncoder.encode(objectKey, StandardCharsets.UTF_8)
                .replace("+", "%20")
                .replace("%2F", "/");
    }

    private String resolveAppId(String bucketName) {
        int idx = bucketName.lastIndexOf('-');
        if (idx <= 0 || idx >= bucketName.length() - 1) {
            throw new BizException(500, ErrorMessageConstants.BUCKET_APP_ID_PARSE_FAILED);
        }
        return bucketName.substring(idx + 1);
    }

    private TemporaryCredential readCredentialFromCache(String tempObjectKey) {
        try {
            String rawJson = stringRedisTemplate.opsForValue().get(STS_CACHE_PREFIX + tempObjectKey);
            if (rawJson == null || rawJson.isBlank()) {
                return null;
            }
            CachedTemporaryCredential cached = objectMapper.readValue(rawJson, CachedTemporaryCredential.class);
            if (cached.expiredTime() <= Instant.now().getEpochSecond() + 30) {
                return null;
            }
            return new TemporaryCredential(
                    cached.tmpSecretId(),
                    cached.tmpSecretKey(),
                    cached.sessionToken(),
                    cached.startTime(),
                    cached.expiredTime());
        } catch (Exception exception) {
            log.warn("read sts cache failed, tempObjectKey={}", tempObjectKey, exception);
            return null;
        }
    }

    private void saveCredentialToCache(String tempObjectKey, TemporaryCredential credential) {
        long ttlSeconds = Math.max(60, credential.expiredTime() - Instant.now().getEpochSecond() - 30);
        CachedTemporaryCredential payload = new CachedTemporaryCredential(
                credential.tmpSecretId(),
                credential.tmpSecretKey(),
                credential.sessionToken(),
                credential.startTime(),
                credential.expiredTime());
        try {
            stringRedisTemplate.opsForValue().set(
                    STS_CACHE_PREFIX + tempObjectKey,
                    objectMapper.writeValueAsString(payload),
                    Duration.ofSeconds(ttlSeconds));
        } catch (Exception exception) {
            log.warn("save sts cache failed, tempObjectKey={}", tempObjectKey, exception);
        }
    }

    private record CachedTemporaryCredential(
            String tmpSecretId,
            String tmpSecretKey,
            String sessionToken,
            long startTime,
            long expiredTime) {
    }
}
