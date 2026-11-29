package com.cubetech.events.registration;

import java.time.Instant;

import com.cubetech.events.auth.StaffUser;
import com.cubetech.events.common.ApiException;
import com.cubetech.events.event.Event;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "registrations")
public class Registration {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id")
    private Event event;

    @Column(name = "full_name")
    private String fullName;

    private String email;
    private String mobile;

    @Column(name = "ticket_code")
    private String ticketCode;

    @Enumerated(EnumType.STRING)
    private RegistrationStatus status;

    @Column(name = "registered_at")
    private Instant registeredAt;

    @Column(name = "checked_in_at")
    private Instant checkedInAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "checked_in_by")
    private StaffUser checkedInBy;

    @Column(name = "cancelled_at")
    private Instant cancelledAt;

    @Column(name = "check_in_undone_at")
    private Instant checkInUndoneAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "check_in_undone_by")
    private StaffUser checkInUndoneBy;

    protected Registration() {
    }

    public Registration(Event event, String fullName, String email, String mobile, String ticketCode,
                        RegistrationStatus status) {
        this.event = event;
        this.fullName = fullName;
        this.email = email;
        this.mobile = mobile;
        this.ticketCode = ticketCode;
        this.status = status;
        this.registeredAt = Instant.now();
    }

    public void checkIn(StaffUser by) {
        this.status = RegistrationStatus.CHECKED_IN;
        this.checkedInAt = Instant.now();
        this.checkedInBy = by;
    }

    public void undoCheckIn(StaffUser by) {
        if (status != RegistrationStatus.CHECKED_IN) {
            throw ApiException.conflict("NOT_CHECKED_IN", "This ticket is not checked in.");
        }
        this.status = RegistrationStatus.CONFIRMED;
        this.checkedInAt = null;
        this.checkedInBy = null;
        this.checkInUndoneAt = Instant.now();
        this.checkInUndoneBy = by;
    }

    public void cancel() {
        if (status == RegistrationStatus.CHECKED_IN) {
            throw ApiException.conflict("ALREADY_CHECKED_IN", "Checked-in registrations cannot be cancelled.");
        }
        if (status == RegistrationStatus.CANCELLED) {
            throw ApiException.conflict("ALREADY_CANCELLED", "This registration is already cancelled.");
        }
        this.status = RegistrationStatus.CANCELLED;
        this.cancelledAt = Instant.now();
    }

    public void promoteFromWaitlist() {
        this.status = RegistrationStatus.CONFIRMED;
    }

    public Long getId() {
        return id;
    }

    public Event getEvent() {
        return event;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getMobile() {
        return mobile;
    }

    public String getTicketCode() {
        return ticketCode;
    }

    public RegistrationStatus getStatus() {
        return status;
    }

    public Instant getRegisteredAt() {
        return registeredAt;
    }

    public Instant getCheckedInAt() {
        return checkedInAt;
    }

    public StaffUser getCheckedInBy() {
        return checkedInBy;
    }

    public Instant getCancelledAt() {
        return cancelledAt;
    }

    public Instant getCheckInUndoneAt() {
        return checkInUndoneAt;
    }

    public StaffUser getCheckInUndoneBy() {
        return checkInUndoneBy;
    }
}
