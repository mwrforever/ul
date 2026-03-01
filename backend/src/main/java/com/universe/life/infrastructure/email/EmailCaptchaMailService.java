package com.universe.life.infrastructure.email;

import com.universe.life.common.exception.BizException;
import com.universe.life.interfaces.rest.dto.CaptchaScene;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.nio.charset.StandardCharsets;
import java.time.Year;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

@Component
public class EmailCaptchaMailService {

    private static final Logger LOGGER = LoggerFactory.getLogger(EmailCaptchaMailService.class);

    private final JavaMailSender javaMailSender;
    private final String senderAddress;

    public EmailCaptchaMailService(
            JavaMailSender javaMailSender,
            @Value("${universe.mail.from:${spring.mail.username:}}") String senderAddress) {
        this.javaMailSender = javaMailSender;
        this.senderAddress = senderAddress;
    }

    public void sendCaptchaEmail(String targetEmail, String captchaCode, CaptchaScene scene) {
        MailTheme theme = resolveTheme(scene);
        try {
            MimeMessage mimeMessage = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, StandardCharsets.UTF_8.name());
            helper.setTo(targetEmail);
            if (!senderAddress.isBlank()) {
                helper.setFrom(senderAddress);
            }
            helper.setSubject(theme.subject);
            helper.setText(buildPlainText(captchaCode, theme), buildHtmlContent(captchaCode, targetEmail, theme));
            javaMailSender.send(mimeMessage);
        } catch (MessagingException | MailException exception) {
            LOGGER.error(
                    "failed to send captcha email, targetEmail={}, scene={}, senderAddress={}",
                    targetEmail,
                    scene,
                    senderAddress,
                    exception);
            throw new BizException(500, com.universe.life.common.exception.ErrorMessageConstants.CAPTCHA_EMAIL_SEND_FAILED);
        }
    }

    private MailTheme resolveTheme(CaptchaScene scene) {
        if (scene == CaptchaScene.RESET_PASSWORD) {
            return new MailTheme(
                    "[Universe Life] Password Reset Verification Code",
                    "Password Reset Security Check",
                    "Use this code to continue your password reset.",
                    "RESET PASSWORD CODE",
                    "#2c1911",
                    "#7a3110",
                    "#d45518");
        }
        return new MailTheme(
                "[Universe Life] Registration Verification Code",
                "Create Account Security Check",
                "Use this code to finish your account registration.",
                "REGISTRATION CODE",
                "#0b1d3a",
                "#153a74",
                "#1e5fb6");
    }

    private String buildPlainText(String captchaCode, MailTheme theme) {
        return theme.title + "\nVerification code: " + captchaCode + "\nValid for 5 minutes.";
    }

    private String buildHtmlContent(String captchaCode, String targetEmail, MailTheme theme) {
        return """
                <!doctype html>
                <html lang="en">
                <head>
                  <meta charset="UTF-8">
                  <meta name="viewport" content="width=device-width,initial-scale=1.0">
                  <title>%s</title>
                </head>
                <body style="margin:0;padding:0;background:#f5f7fb;">
                  <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="padding:28px 12px;background:#f5f7fb;">
                    <tr>
                      <td align="center">
                        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:100%%;border-collapse:separate;border-spacing:0;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 24px 44px rgba(14,27,44,0.12);">
                          <tr>
                            <td style="padding:28px 30px;background:linear-gradient(135deg,%s 0%%,%s 55%%,%s 100%%);">
                              <div style="font-family:'Trebuchet MS','Segoe UI',sans-serif;color:#dce9ff;font-size:12px;letter-spacing:2px;text-transform:uppercase;">Universe Life</div>
                              <div style="font-family:'Segoe UI',Tahoma,sans-serif;color:#ffffff;font-size:28px;line-height:1.2;font-weight:700;margin-top:8px;">%s</div>
                              <div style="font-family:Georgia,'Times New Roman',serif;color:#d7e4ff;font-size:15px;line-height:1.6;margin-top:10px;">%s</div>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding:30px 30px 24px 30px;">
                              <div style="font-family:'Segoe UI',Tahoma,sans-serif;color:#3f4a59;font-size:14px;line-height:1.7;">Recipient: %s</div>
                              <div style="margin-top:16px;border-radius:14px;border:1px dashed #a6bfdc;background:linear-gradient(180deg,#f9fcff 0%%,#f2f7ff 100%%);padding:18px 20px;text-align:center;">
                                <div style="font-family:'Trebuchet MS','Segoe UI',sans-serif;color:#1f3f6d;font-size:12px;letter-spacing:2px;text-transform:uppercase;">%s</div>
                                <div style="font-family:'Consolas','Courier New',monospace;color:#0f2f56;font-size:40px;line-height:1.15;letter-spacing:10px;font-weight:700;margin-top:8px;">%s</div>
                                <div style="font-family:'Segoe UI',Tahoma,sans-serif;color:#5c6f86;font-size:13px;margin-top:8px;">Valid for 5 minutes. Do not share this code.</div>
                              </div>
                              <div style="margin-top:20px;padding:14px 16px;border-left:4px solid #194f90;background:#f7fbff;font-family:'Segoe UI',Tahoma,sans-serif;color:#4b5f77;font-size:13px;line-height:1.8;">
                                If this was not your action, ignore this email and review account security.
                              </div>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding:16px 30px 24px 30px;border-top:1px solid #edf2f8;background:#fbfdff;font-family:'Segoe UI',Tahoma,sans-serif;color:#8896a8;font-size:12px;line-height:1.7;">
                              This is an automated message, please do not reply.<br/>
                              Copyright (c) %d Universe Life
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </body>
                </html>
                """
                .formatted(
                        theme.subject,
                        theme.gradientStart,
                        theme.gradientMid,
                        theme.gradientEnd,
                        theme.title,
                        theme.subtitle,
                        targetEmail,
                        theme.badge,
                        captchaCode,
                        Year.now().getValue());
    }

    private record MailTheme(
            String subject,
            String title,
            String subtitle,
            String badge,
            String gradientStart,
            String gradientMid,
            String gradientEnd) {
    }
}


