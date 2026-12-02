package com.cubetech.events.email;

import java.util.List;

import com.cubetech.events.registration.TicketView;

public record TicketEmail(String to, String subject, String intro, List<TicketView> tickets) {
}
