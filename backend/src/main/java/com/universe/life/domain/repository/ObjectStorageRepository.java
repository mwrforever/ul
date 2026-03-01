package com.universe.life.domain.repository;

import com.universe.life.domain.model.file.StoredObjectMetadata;
import java.time.LocalDateTime;

public interface ObjectStorageRepository {
    void copyObject(String sourceBucket, String sourceObjectKey, String targetBucket, String targetObjectKey);

    void deleteObject(String bucket, String objectKey);

    StoredObjectMetadata getObjectMetadata(String bucket, String objectKey);

    String signDownloadUrl(String bucket, String objectKey, LocalDateTime expireAt);
}

