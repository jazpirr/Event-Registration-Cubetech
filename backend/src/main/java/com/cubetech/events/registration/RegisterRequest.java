package com.cubetech.events.registration;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(

        @NotBlank(message = "Full name is required.")
        @Size(max = 100, message = "Full name must be 100 characters or fewer.")
        String fullName,

        @NotBlank(message = "Email is required.")
        @Size(max = 254, message = "Email is too long.")
        @Pattern(regexp = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$", message = "Enter a valid email address, e.g. juan@example.com.")
        String email,

        @NotBlank(message = "Mobile number is required.")
        @Pattern(regexp = "^09\\d{9}$", message = "Enter an 11-digit mobile number starting with 09, e.g. 09171234567.")
        String mobile,

        Boolean joinWaitlist) {
}
