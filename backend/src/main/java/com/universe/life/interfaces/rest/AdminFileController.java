package com.universe.life.interfaces.rest;

import com.universe.life.application.service.FileAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.interfaces.rest.dto.FileDownloadUrlDTO;
import com.universe.life.interfaces.rest.dto.FileUploadPolicyDTO;
import com.universe.life.interfaces.rest.dto.FileUploadPolicyRequestDTO;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/files")
public class AdminFileController {

    private final FileAppService fileAppService;

    public AdminFileController(FileAppService fileAppService) {
        this.fileAppService = fileAppService;
    }

    @PostMapping("/upload-policy")
    @PreAuthorize("@pms.hasPermission('FILE_MANAGE')")
    public ApiResponseDTO<FileUploadPolicyDTO> createUploadPolicy(
            @Valid @RequestBody FileUploadPolicyRequestDTO requestDTO) {
        return ApiResponseDTO.success(fileAppService.createUploadPolicy(requestDTO));
    }

    @GetMapping("/download-url")
    @PreAuthorize("@pms.hasPermission('FILE_MANAGE')")
    public ApiResponseDTO<FileDownloadUrlDTO> createDownloadUrl(@RequestParam String objectKey) {
        return ApiResponseDTO.success(fileAppService.createDownloadUrl(objectKey));
    }
}

