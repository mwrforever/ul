package com.universe.life.interfaces.rest;

import com.universe.life.application.service.FileAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.interfaces.rest.support.LegacyApiDeprecationSupport;
import com.universe.life.interfaces.rest.dto.AvatarUploadResultDTO;
import com.universe.life.interfaces.rest.dto.ChatFileUploadResultDTO;
import com.universe.life.interfaces.rest.dto.FileDownloadUrlDTO;
import com.universe.life.interfaces.rest.dto.FileUploadPolicyDTO;
import com.universe.life.interfaces.rest.dto.FileUploadPolicyRequestDTO;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final FileAppService fileAppService;

    public FileController(FileAppService fileAppService) {
        this.fileAppService = fileAppService;
    }

    @PostMapping("/upload-policy")
    public ApiResponseDTO<FileUploadPolicyDTO> createUploadPolicy(
            @Valid @RequestBody FileUploadPolicyRequestDTO requestDTO,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/files/upload-policy");
        return ApiResponseDTO.success(fileAppService.createUploadPolicy(requestDTO));
    }

    @GetMapping("/download-url")
    public ApiResponseDTO<FileDownloadUrlDTO> createDownloadUrl(
            @RequestParam String objectKey,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/files/download-url");
        return ApiResponseDTO.success(fileAppService.createDownloadUrl(objectKey));
    }

    @PostMapping("/avatar/upload")
    public ApiResponseDTO<AvatarUploadResultDTO> uploadAvatar(@RequestParam("file") MultipartFile file) {
        return ApiResponseDTO.success(fileAppService.uploadAvatar(file));
    }

    @GetMapping("/avatar/{fileName}")
    @ResponseBody
    public ResponseEntity<Resource> getAvatar(@PathVariable String fileName) {
        Resource resource = fileAppService.loadAvatar(fileName);
        MediaType mediaType = fileAppService.resolveMediaType(fileName);
        return ResponseEntity.ok().contentType(mediaType).body(resource);
    }

    @PostMapping("/chat/upload")
    public ApiResponseDTO<ChatFileUploadResultDTO> uploadChatFile(@RequestParam("file") MultipartFile file) {
        return ApiResponseDTO.success(fileAppService.uploadChatFile(file));
    }

    @GetMapping("/chat/public/{fileName}")
    @ResponseBody
    public ResponseEntity<Resource> getChatFile(@PathVariable String fileName) {
        Resource resource = fileAppService.loadChatFile(fileName);
        MediaType mediaType = fileAppService.resolveDownloadMediaType(resource, fileName);
        return ResponseEntity.ok().contentType(mediaType).body(resource);
    }
}
