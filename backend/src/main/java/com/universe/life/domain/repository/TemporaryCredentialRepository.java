package com.universe.life.domain.repository;

import com.universe.life.domain.model.file.TemporaryCredential;

public interface TemporaryCredentialRepository {
    TemporaryCredential issueChatUploadCredential(String tempObjectKey);
}

