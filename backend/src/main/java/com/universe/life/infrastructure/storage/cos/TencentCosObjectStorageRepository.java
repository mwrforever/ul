package com.universe.life.infrastructure.storage.cos;

import com.qcloud.cos.COSClient;
import com.qcloud.cos.ClientConfig;
import com.qcloud.cos.auth.BasicCOSCredentials;
import com.qcloud.cos.auth.COSCredentials;
import com.qcloud.cos.http.HttpMethodName;
import com.qcloud.cos.model.CopyObjectRequest;
import com.qcloud.cos.model.ObjectMetadata;
import com.qcloud.cos.region.Region;
import com.universe.life.common.exception.BizException;
import com.universe.life.common.exception.ErrorMessageConstants;
import com.universe.life.domain.model.file.StoredObjectMetadata;
import com.universe.life.domain.repository.ObjectStorageRepository;
import com.universe.life.infrastructure.config.properties.CosStorageProperties;
import java.net.URL;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Repository;

@Repository
public class TencentCosObjectStorageRepository implements ObjectStorageRepository {
    private static final Logger log = LoggerFactory.getLogger(TencentCosObjectStorageRepository.class);

    private final CosStorageProperties cosStorageProperties;

    public TencentCosObjectStorageRepository(CosStorageProperties cosStorageProperties) {
        this.cosStorageProperties = cosStorageProperties;
    }

    @Override
    public void copyObject(String sourceBucket, String sourceObjectKey, String targetBucket, String targetObjectKey) {
        COSClient cosClient = createCosClient();
        try {
            cosClient.copyObject(new CopyObjectRequest(sourceBucket, sourceObjectKey, targetBucket, targetObjectKey));
        } catch (Exception exception) {
            log.warn(
                    "COS copyObject failed, sourceBucket={}, sourceObjectKey={}, targetBucket={}, targetObjectKey={}",
                    sourceBucket,
                    sourceObjectKey,
                    targetBucket,
                    targetObjectKey,
                    exception);
            throw new BizException(500, ErrorMessageConstants.CHAT_FILE_COMMIT_FAILED);
        } finally {
            cosClient.shutdown();
        }
    }

    @Override
    public void deleteObject(String bucket, String objectKey) {
        COSClient cosClient = createCosClient();
        try {
            cosClient.deleteObject(bucket, objectKey);
        } catch (Exception exception) {
            log.warn("COS deleteObject failed, bucket={}, objectKey={}", bucket, objectKey, exception);
            throw new BizException(500, ErrorMessageConstants.CHAT_FILE_COMMIT_FAILED);
        } finally {
            cosClient.shutdown();
        }
    }

    @Override
    public StoredObjectMetadata getObjectMetadata(String bucket, String objectKey) {
        COSClient cosClient = createCosClient();
        try {
            ObjectMetadata metadata = cosClient.getObjectMetadata(bucket, objectKey);
            return new StoredObjectMetadata(metadata.getContentLength(), metadata.getContentType());
        } catch (Exception exception) {
            log.warn("COS getObjectMetadata failed, bucket={}, objectKey={}", bucket, objectKey, exception);
            throw new BizException(500, ErrorMessageConstants.CHAT_FILE_COMMIT_FAILED);
        } finally {
            cosClient.shutdown();
        }
    }

    @Override
    public String signDownloadUrl(String bucket, String objectKey, LocalDateTime expireAt) {
        COSClient cosClient = createCosClient();
        try {
            Date expirationDate = Date.from(expireAt.atZone(ZoneId.systemDefault()).toInstant());
            URL url = cosClient.generatePresignedUrl(bucket, objectKey, expirationDate, HttpMethodName.GET);
            return url.toString();
        } catch (Exception exception) {
            log.warn("COS signDownloadUrl failed, bucket={}, objectKey={}", bucket, objectKey, exception);
            throw new BizException(500, ErrorMessageConstants.CHAT_FILE_SIGN_FAILED);
        } finally {
            cosClient.shutdown();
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
}
