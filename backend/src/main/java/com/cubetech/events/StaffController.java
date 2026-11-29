package com.cubetech.events;

import java.nio.charset.StandardCharsets;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

import com.cubetech.events.auth.JwtService;
import com.cubetech.events.event.EventRequest;
import com.cubetech.events.event.EventService;
import com.cubetech.events.event.EventView;
import com.cubetech.events.registration.AttendeeRow;
import com.cubetech.events.registration.CheckinResult;
import com.cubetech.events.registration.RegistrationService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/staff")
public class StaffController {
    private final EventService events;
    private final RegistrationService registrations;

    public StaffController(EventService events, RegistrationService registrations) {
        this.events = events;
        this.registrations = registrations;
    }

    public record CheckinRequest(@NotBlank(message = "Enter a ticket code.") String ticketCode) {
    }

    @GetMapping("/events")
    public List<EventView> listEvents() {
        return events.listAll();
    }

    @GetMapping("/dashboard")
    public List<EventView> dashboard() {
        return events.dashboard();
    }

    @GetMapping("/events/{id}")
    public EventView getEvent(@PathVariable Long id) {
        return events.get(id);
    }

    @PostMapping("/events")
    @ResponseStatus(HttpStatus.CREATED)
    public EventView createEvent(@Valid @RequestBody EventRequest request) {
        return events.create(request);
    }

    @PutMapping("/events/{id}")
    public EventView updateEvent(@PathVariable Long id, @Valid @RequestBody EventRequest request) {
        return events.update(id, request);
    }

    @GetMapping("/events/{id}/registrations")
    public List<AttendeeRow> attendees(@PathVariable Long id, @RequestParam(required = false) String q) {
        return registrations.attendees(id, q);
    }

    @GetMapping("/events/{id}/registrations.csv")
    public ResponseEntity<byte[]> exportCsv(@PathVariable Long id) {
        String title = events.get(id).title();
        byte[] csv = CsvExport.toCsv(registrations.attendees(id, null)).getBytes(StandardCharsets.UTF_8);
        String filename = title.replaceAll("[^A-Za-z0-9]+", "-") + "-attendees.csv";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(csv);
    }

    @PostMapping("/events/{id}/waitlist/promote")
    public AttendeeRow promote(@PathVariable Long id) {
        return registrations.promoteNext(id);
    }

    @PostMapping("/registrations/{id}/cancel")
    public AttendeeRow cancel(@PathVariable Long id) {
        return registrations.cancelByStaff(id);
    }

    @PostMapping("/events/{id}/check-in")
    public CheckinResult checkIn(@PathVariable Long id, @Valid @RequestBody CheckinRequest request,
                                 @AuthenticationPrincipal Jwt jwt) {
        return registrations.checkIn(id, request.ticketCode(), JwtService.staffId(jwt));
    }

    @PostMapping("/registrations/{id}/undo-check-in")
    public AttendeeRow undoCheckIn(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        return registrations.undoCheckIn(id, JwtService.staffId(jwt));
    }
}
