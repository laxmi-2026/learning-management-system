package com.lms.dto;

import com.lms.model.Course;
import java.time.LocalDateTime;

public record CourseResponse(
        Long id,
        String title,
        String description,
        String category,
        String duration,
        String instructor,
        String status,
        LocalDateTime createdAt,
        String createdByUsername
) {
    public static CourseResponse from(Course course) {
        return new CourseResponse(
                course.getId(),
                course.getTitle(),
                course.getDescription(),
                course.getCategory(),
                course.getDuration(),
                course.getInstructor(),
                course.getStatus(),
                course.getCreatedAt(),
                course.getCreatedBy() != null
                        ? course.getCreatedBy().getUsername()
                        : null
        );
    }
}