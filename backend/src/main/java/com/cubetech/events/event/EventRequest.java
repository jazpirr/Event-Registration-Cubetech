package com.cubetech.events.event;

import java.time.LocalDate;
import java.time.LocalTime;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record EventRequest(
        @NotBlank(message = "Title is required.") @Size(max = 150) String title,
        @Size(max = 2000) String description,
        @NotBlank(message = "Venue is required.") @Size(max = 200) String venue,
        @NotNull(message = "Date is required.") LocalDate date,
        @NotNull(message = "Start time is required.") LocalTime startTime,
        @NotNull(message = "End time is required.") LocalTime endTime,
        @NotNull(message = "Capacity is required.") @Min(value = 1, message = "Capacity must be at least 1.") Integer capacity,
        @NotNull(message = "Status is required.") EventStatus status) {
}
