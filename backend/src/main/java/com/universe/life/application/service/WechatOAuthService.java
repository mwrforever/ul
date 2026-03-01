package com.universe.life.application.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.universe.life.common.exception.BizException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class WechatOAuthService {

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final String appId;
    private final String appSecret;
    private final String callbackToken;

    public WechatOAuthService(
            ObjectMapper objectMapper,
            @Value("${universe.security.wechat.oauth.app-id:}") String appId,
            @Value("${universe.security.wechat.oauth.app-secret:}") String appSecret,
            @Value("${universe.security.wechat.oauth.callback-token:}") String callbackToken) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
        this.appId = appId;
        this.appSecret = appSecret;
        this.callbackToken = callbackToken;
    }

    public String buildAuthorizeUrl(String redirectUri, String state) {
        ensureOauthConfigured();
        String encodedRedirect = URLEncoder.encode(redirectUri, StandardCharsets.UTF_8);
        return "https://open.weixin.qq.com/connect/oauth2/authorize?appid="
                + appId
                + "&redirect_uri="
                + encodedRedirect
                + "&response_type=code&scope=snsapi_userinfo&state="
                + state
                + "#wechat_redirect";
    }

    public String exchangeCodeForOpenId(String authCode) {
        ensureOauthConfigured();
        try {
            String uri = "https://api.weixin.qq.com/sns/oauth2/access_token?appid="
                    + appId
                    + "&secret="
                    + appSecret
                    + "&code="
                    + URLEncoder.encode(authCode, StandardCharsets.UTF_8)
                    + "&grant_type=authorization_code";
            HttpRequest request = HttpRequest.newBuilder()
                    .GET()
                    .uri(URI.create(uri))
                    .timeout(Duration.ofSeconds(8))
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                throw new BizException(502, com.universe.life.common.exception.ErrorMessageConstants.WECHAT_OAUTH_REQUEST_FAILED);
            }
            JsonNode rootNode = objectMapper.readTree(response.body());
            String openId = rootNode.path("openid").asText(null);
            if (openId == null || openId.isBlank()) {
                String errorCode = rootNode.path("errcode").asText("");
                String errorMessage = rootNode.path("errmsg").asText("");
                throw new BizException(
                        400,
                        com.universe.life.common.exception.ErrorMessageConstants.WECHAT_OAUTH_REQUEST_FAILED);
            }
            return openId;
        } catch (BizException bizException) {
            throw bizException;
        } catch (Exception exception) {
            throw new BizException(502, com.universe.life.common.exception.ErrorMessageConstants.WECHAT_OAUTH_REQUEST_FAILED);
        }
    }

    public boolean verifyCallbackSignature(String signature, String timestamp, String nonce) {
        if (callbackToken == null || callbackToken.isBlank()) {
            throw new BizException(500, com.universe.life.common.exception.ErrorMessageConstants.WECHAT_CALLBACK_TOKEN_NOT_CONFIGURED);
        }
        List<String> parts = new ArrayList<>(3);
        parts.add(callbackToken);
        parts.add(timestamp);
        parts.add(nonce);
        Collections.sort(parts);
        String toSign = parts.get(0) + parts.get(1) + parts.get(2);
        return sha1Hex(toSign).equalsIgnoreCase(signature);
    }

    private void ensureOauthConfigured() {
        if (appId == null || appId.isBlank() || appSecret == null || appSecret.isBlank()) {
            throw new BizException(500, com.universe.life.common.exception.ErrorMessageConstants.WECHAT_OAUTH_NOT_CONFIGURED);
        }
    }

    private String sha1Hex(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-1");
            byte[] bytes = digest.digest(value.getBytes(StandardCharsets.UTF_8));
            StringBuilder builder = new StringBuilder(bytes.length * 2);
            for (byte item : bytes) {
                builder.append(String.format("%02x", item));
            }
            return builder.toString();
        } catch (Exception exception) {
            throw new BizException(500, com.universe.life.common.exception.ErrorMessageConstants.SHA1_UNAVAILABLE);
        }
    }
}


