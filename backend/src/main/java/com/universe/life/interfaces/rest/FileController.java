package com.universe.life.interfaces.rest;

import com.universe.life.application.service.ChatFileAppService;
import com.universe.life.application.service.FileAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.interfaces.rest.dto.AvatarUploadResultDTO;
import com.universe.life.interfaces.rest.dto.ChatFileBatchSignRequestDTO;
import com.universe.life.interfaces.rest.dto.ChatFileBatchSignResultDTO;
import com.universe.life.interfaces.rest.dto.ChatFileCommitDTO;
import com.universe.life.interfaces.rest.dto.ChatFileSignRequestDTO;
import com.universe.life.interfaces.rest.dto.ChatFileUploadResultDTO;
import com.universe.life.interfaces.rest.dto.ChatUploadCredentialDTO;
import com.universe.life.interfaces.rest.dto.ChatUploadCredentialRequestDTO;
import com.universe.life.interfaces.rest.dto.AppealFileCommitDTO;
import com.universe.life.interfaces.rest.dto.AppealUploadCredentialRequestDTO;
import com.universe.life.interfaces.rest.dto.FileDownloadUrlDTO;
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
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final FileAppService fileAppService;
    private final ChatFileAppService chatFileAppService;

    public FileController(FileAppService fileAppService, ChatFileAppService chatFileAppService) {
        this.fileAppService = fileAppService;
        this.chatFileAppService = chatFileAppService;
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

    @PostMapping("/chat/upload-credential")
    public ApiResponseDTO<ChatUploadCredentialDTO> createChatUploadCredential(
            @Valid @RequestBody ChatUploadCredentialRequestDTO requestDTO) {
        return ApiResponseDTO.success(chatFileAppService.createChatUploadCredential(requestDTO));
    }

    @PostMapping("/chat/commit")
    public ApiResponseDTO<ChatFileUploadResultDTO> commitChatFile(@Valid @RequestBody ChatFileCommitDTO commitDTO) {
        return ApiResponseDTO.success(chatFileAppService.commitChatUploadedFile(commitDTO));
    }

    @PostMapping("/chat/sign-url")
    public ApiResponseDTO<FileDownloadUrlDTO> signChatFile(@Valid @RequestBody ChatFileSignRequestDTO requestDTO) {
        return ApiResponseDTO.success(chatFileAppService.signChatFile(requestDTO));
    }

    @PostMapping("/chat/sign-urls")
    public ApiResponseDTO<ChatFileBatchSignResultDTO> signChatFiles(
            @Valid @RequestBody ChatFileBatchSignRequestDTO requestDTO) {
        return ApiResponseDTO.success(chatFileAppService.signChatFiles(requestDTO));
    }

    @PostMapping("/appeal/upload-credential")
    public ApiResponseDTO<ChatUploadCredentialDTO> createAppealUploadCredential(
            @Valid @RequestBody AppealUploadCredentialRequestDTO requestDTO) {
        return ApiResponseDTO.success(chatFileAppService.createAppealUploadCredential(requestDTO));
    }

    @PostMapping("/appeal/commit")
    public ApiResponseDTO<ChatFileUploadResultDTO> commitAppealFile(@Valid @RequestBody AppealFileCommitDTO commitDTO) {
        return ApiResponseDTO.success(chatFileAppService.commitAppealUploadedFile(commitDTO));
    }
}

