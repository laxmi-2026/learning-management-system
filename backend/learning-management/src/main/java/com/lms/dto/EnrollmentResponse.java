package com.lms.dto;

import com.lms.model.Enrollment;
import java.time.LocalDateTime;

public record EnrollmentResponse(
        Long id,
        Long courseId,
        String courseTitle,
        String courseCategory,
        String courseInstructor,
        String courseDuration,
        String username,
        String status,
        LocalDateTime enrolledAt
) {
    public static EnrollmentResponse from(Enrollment e) {
        return new EnrollmentResponse(
                e.getId(),
                e.getCourse().getId(),
                e.getCourse().getTitle(),
                e.getCourse().getCategory(),
                e.getCourse().getInstructor(),
                e.getCourse().getDuration(),
                e.getUser().getUsername(),
                e.getStatus(),
                e.getEnrolledAt()
        );
    }
}