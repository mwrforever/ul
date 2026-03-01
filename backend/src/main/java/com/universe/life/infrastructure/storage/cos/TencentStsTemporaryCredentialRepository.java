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
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Repository;

@Repository
public class TencentStsTemporaryCredentialRepository implements TemporaryCredentialRepository {
    private static final Logger log = LoggerFactory.getLogger(TencentStsTemporaryCredentialRepository.class);

    private final CosStorageProperties cosStorageProperties;

    public TencentStsTemporaryCredentialRepository(CosStorageProperties cosStorageProperties) {
        this.cosStorageProperties = cosStorageProperties;
    }

    @Override
    public TemporaryCredential issueChatUploadCredential(String tempObjectKey) {
        validateStsConfig();
        try {
            Credential credential = new Credential(cosStorageProperties.getSecretId(), cosStorageProperties.getSecretKey());
            HttpProfile httpProfile = new HttpProfile();
            httpProfile.setEndpoint("sts.tencentcloudapi.com");
            ClientProfile clientProfile = new ClientProfile();
            clientProfile.setHttpProfile(httpProfile);
            StsClient stsClient = new StsClient(credential, "", clientProfile);

            AssumeRoleRequest request = new AssumeRoleRequest();
            request.setRoleArn(cosStorageProperties.getStsRoleArn());
            request.setRoleSessionName("chatupload" + System.currentTimeMillis());
            request.setDurationSeconds((long) normalizeStsDurationSeconds(cosStorageProperties.getStsDurationSeconds()));
            if (cosStorageProperties.getStsExternalId() != null && !cosStorageProperties.getStsExternalId().isBlank()) {
                request.setExternalId(cosStorageProperties.getStsExternalId());
            }
            request.setPolicy(buildChatUploadPolicy(tempObjectKey));

            AssumeRoleResponse response = stsClient.AssumeRole(request);
            if (response == null || response.getCredentials() == null) {
                throw new BizException(500, ErrorMessageConstants.STS_TEMP_CREDENTIAL_OBTAIN_FAILED);
            }
            Long expiredTime = response.getExpiredTime();
            if (expiredTime == null || expiredTime <= 0) {
                throw new BizException(500, ErrorMessageConstants.STS_TEMP_CREDENTIAL_OBTAIN_FAILED);
            }
            long startTime = Math.max(0, Instant.now().getEpochSecond() - 5);
            return new TemporaryCredential(
                    response.getCredentials().getTmpSecretId(),
                    response.getCredentials().getTmpSecretKey(),
                    response.getCredentials().getToken(),
                    startTime,
                    expiredTime);
        } catch (TencentCloudSDKException exception) {
            log.warn("STS credential issue failed, tempObjectKey={}", tempObjectKey, exception);
            throw new BizException(500, ErrorMessageConstants.STS_TEMP_CREDENTIAL_ISSUE_FAILED);
        } catch (BizException exception) {
            throw exception;
        } catch (Exception exception) {
            log.warn("STS unknown error, tempObjectKey={}", tempObjectKey, exception);
            throw new BizException(500, ErrorMessageConstants.STS_TEMP_CREDENTIAL_ISSUE_FAILED);
        }
    }

    private void validateStsConfig() {
        if (cosStorageProperties.getSecretId() == null || cosStorageProperties.getSecretId().isBlank()
                || cosStorageProperties.getSecretKey() == null || cosStorageProperties.getSecretKey().isBlank()
                || cosStorageProperties.getStsRoleArn() == null || cosStorageProperties.getStsRoleArn().isBlank()) {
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
        String resource = "qcs::cos:" + cosStorageProperties.getRegion()
                + ":uid/" + resolveAppId(tempBucket) + ":" + tempBucket + "/" + escapedObjectKey;
        return "{\"version\":\"2.0\",\"statement\":[{\"action\":[\"name/cos:PutObject\",\"name/cos:PostObject\","
                + "\"name/cos:InitiateMultipartUpload\",\"name/cos:UploadPart\",\"name/cos:CompleteMultipartUpload\","
                + "\"name/cos:AbortMultipartUpload\",\"name/cos:ListMultipartUploads\",\"name/cos:ListParts\",\"name/cos:HeadObject\"],"
                + "\"effect\":\"allow\",\"resource\":[\"" + resource + "\"]}]}";
    }

    private String resolveAppId(String bucketName) {
        int idx = bucketName.lastIndexOf('-');
        if (idx <= 0 || idx >= bucketName.length() - 1) {
            throw new BizException(500, ErrorMessageConstants.BUCKET_APP_ID_PARSE_FAILED);
        }
        return bucketName.substring(idx + 1);
    }
}
