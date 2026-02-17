package com.universe.life.application.dto;

import lombok.Data;

@Data
public class FileUploadDTO {

    private String fileName;

    private String fileUrl;

    private Long fileSize;

    private String fileType;

    private String uploadType;
}
