package com.universe.life.domain.repository;

public interface ChatFileProcessLockRepository {
    boolean tryLockCommit(String tempObjectKey);

    void unlockCommit(String tempObjectKey);
}

