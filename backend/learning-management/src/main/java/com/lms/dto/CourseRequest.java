package com.lms.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class CourseRequest {

    @NotBlank(message = "Title is required")
    private String title;

    private String description;
    private String category;
    private String duration;
    private String instructor;
    private String status;
}
