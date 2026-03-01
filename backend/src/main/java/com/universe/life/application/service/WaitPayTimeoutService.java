package com.universe.life.application.service;

public interface WaitPayTimeoutService {

    void schedule(Long taskId);

    void cancel(Long taskId);
}

