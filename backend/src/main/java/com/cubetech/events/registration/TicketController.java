package com.cubetech.events.registration;

import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TicketController {
    private final RegistrationService service;

    public TicketController(RegistrationService service) {
        this.service = service;
    }

    @PostMapping("/api/events/{eventId}/register")
    @ResponseStatus(HttpStatus.CREATED)
    public TicketView register(@PathVariable Long eventId, @Valid @RequestBody RegisterRequest request) {
        return service.register(eventId, request);
    }

    @PostMapping("/api/tickets/lookup")
    public TicketView lookup(@Valid @RequestBody TicketLookupRequest request) {
        return service.lookup(request);
    }

    @PostMapping("/api/tickets/cancel")
    public TicketView cancel(@Valid @RequestBody TicketLookupRequest request) {
        return service.cancelOwn(request);
    }

    public record EmailTicketsRequest(
            @NotBlank(message = "Email is required.")
            @Pattern(regexp = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$", message = "Enter a valid email address.")
            String email) {
    }

    @PostMapping("/api/tickets/email")
    public Map<String, String> emailTickets(@Valid @RequestBody EmailTicketsRequest request) {
        service.emailMyTickets(request.email());
        return Map.of("message", "If that email has tickets for upcoming events, we sent them to your inbox.");
    }
}
