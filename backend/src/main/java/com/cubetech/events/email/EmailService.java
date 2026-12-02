package com.cubetech.events.email;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.cubetech.events.registration.RegistrationStatus;
import com.cubetech.events.registration.TicketView;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.HtmlUtils;

@Service
public class EmailService {
    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final RestClient brevo = RestClient.create("https://api.brevo.com/v3");
    private final String apiKey;
    private final String fromEmail;
    private final String fromName;
    private final String frontendUrl;

    public EmailService(@Value("${app.mail.brevo-api-key}") String apiKey,
                        @Value("${app.mail.from}") String fromEmail,
                        @Value("${app.mail.from-name}") String fromName,
                        @Value("${app.frontend-url}") String frontendUrl) {
        this.apiKey = apiKey;
        this.fromEmail = fromEmail;
        this.fromName = fromName;
        this.frontendUrl = frontendUrl;
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void send(TicketEmail email) {
        if (apiKey.isBlank() || fromEmail.isBlank()) {
            log.info("Email not sent (BREVO_API_KEY or MAIL_FROM not set): {} -> {}", email.subject(), email.to());
            return;
        }

        List<Map<String, String>> attachments = new ArrayList<>();
        for (TicketView t : email.tickets()) {
            if (hasQr(t)) {
                attachments.add(Map.of("name", t.ticketCode() + ".png", "content", QrCodes.pngBase64(t.ticketCode())));
            }
        }

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("sender", Map.of("name", fromName, "email", fromEmail));
        body.put("to", List.of(Map.of("email", email.to())));
        body.put("subject", email.subject());
        body.put("htmlContent", html(email));
        if (!attachments.isEmpty()) {
            body.put("attachment", attachments);
        }

        try {
            brevo.post()
                    .uri("/smtp/email")
                    .header("api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .toBodilessEntity();
            log.info("Email sent: {} -> {}", email.subject(), email.to());
        } catch (Exception e) {
            log.warn("Email failed: {} -> {}: {}", email.subject(), email.to(), e.getMessage());
        }
    }

    private String html(TicketEmail email) {
        StringBuilder sb = new StringBuilder();
        sb.append("<div style=\"font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#1a1d2e\">");
        sb.append("<h2 style=\"color:#4f46e5\">Cebu Events</h2>");
        sb.append("<p>").append(esc(email.intro())).append("</p>");
        for (TicketView t : email.tickets()) {
            sb.append("<div style=\"border:1px solid #e4e6ef;border-radius:12px;padding:16px;margin:16px 0\">");
            sb.append("<h3 style=\"margin:0 0 8px\">").append(esc(t.eventTitle())).append("</h3>");
            sb.append("<div>").append(esc(t.dateLabel())).append(" &middot; ").append(esc(t.timeLabel())).append("</div>");
            sb.append("<div style=\"color:#646a85\">").append(esc(t.venue())).append("</div>");
            sb.append("<p>Name: <b>").append(esc(t.attendeeName())).append("</b><br>");
            sb.append("Status: <b>").append(statusText(t)).append("</b></p>");
            sb.append("<p style=\"font-size:22px;font-family:monospace;font-weight:bold;letter-spacing:1px\">")
                    .append(esc(t.ticketCode())).append("</p>");
            if (hasQr(t)) {
                sb.append("<p>Your QR code is attached as <b>").append(esc(t.ticketCode()))
                        .append(".png</b>. Show it at the door.</p>");
            }
            sb.append("<p><a href=\"").append(ticketLink(t, email.to()))
                    .append("\" style=\"background:#4f46e5;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none\">")
                    .append("Open my ticket</a></p>");
            sb.append("</div>");
        }
        sb.append("<p style=\"color:#646a85;font-size:13px\">You can also find your ticket on the website with your ticket code and this email address.</p>");
        sb.append("</div>");
        return sb.toString();
    }

    private String ticketLink(TicketView t, String to) {
        return frontendUrl + "/ticket?code=" + URLEncoder.encode(t.ticketCode(), StandardCharsets.UTF_8)
                + "&contact=" + URLEncoder.encode(to, StandardCharsets.UTF_8);
    }

    private static boolean hasQr(TicketView t) {
        return t.status() == RegistrationStatus.CONFIRMED || t.status() == RegistrationStatus.CHECKED_IN;
    }

    private static String statusText(TicketView t) {
        return switch (t.status()) {
            case CONFIRMED -> "Confirmed";
            case CHECKED_IN -> "Checked in";
            case WAITLISTED -> "Waitlisted (#" + t.waitlistPosition() + ") - not confirmed yet";
            case CANCELLED -> "Cancelled";
        };
    }

    private static String esc(String s) {
        return s == null ? "" : HtmlUtils.htmlEscape(s);
    }
}
