package com.cubetech.events.registration;

import jakarta.validation.constraints.NotBlank;

public record TicketLookupRequest(
        @NotBlank(message = "Ticket code is required.") String ticketCode,
        @NotBlank(message = "Email or mobile number is required.") String contact) {
}
