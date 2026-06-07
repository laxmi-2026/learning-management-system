package com.lms.controller;

import com.lms.dto.CourseRequest;
import com.lms.dto.CourseResponse;
import com.lms.dto.EnrollmentResponse;
import com.lms.service.CourseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courses")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Course Management", description = "APIs for managing LMS courses")
@SecurityRequirement(name = "bearerAuth")
public class CourseController {

    private final CourseService courseService;

    @Operation(summary = "Get all active courses — any authenticated user")
    @GetMapping
    public ResponseEntity<List<CourseResponse>> getAllCourses(Principal principal) {
        log.info("GET /api/courses | requestedBy={}", principal.getName());
        return ResponseEntity.ok(courseService.getAllActiveCourses());
    }

    @Operation(summary = "Get all courses including inactive — admin only")
    @GetMapping("/all")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<CourseResponse>> getAllCoursesAdmin(Principal principal) {
        log.info("GET /api/courses/all | requestedBy={}", principal.getName());
        return ResponseEntity.ok(courseService.getAllCourses());
    }

    @Operation(summary = "Search courses by title, category or instructor")
    @GetMapping("/search")
    public ResponseEntity<?> searchCourses(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Principal principal) {
        log.info("GET /api/courses/search | keyword='{}' page={} size={} requestedBy={}", keyword, page, size, principal.getName());
        return ResponseEntity.ok(courseService.searchCourses(keyword, page, size));
    }

    @Operation(summary = "Get course by ID")
    @GetMapping("/{id}")
    public ResponseEntity<CourseResponse> getCourseById(@PathVariable Long id, Principal principal) {
        log.info("GET /api/courses/{} | requestedBy={}", id, principal.getName());
        return ResponseEntity.ok(courseService.getCourseById(id));
    }

    @Operation(summary = "Create new course — admin only")
    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<CourseResponse> createCourse(@Valid @RequestBody CourseRequest request,
                                                       Principal principal) {
        log.info("POST /api/courses | title='{}' requestedBy={}", request.getTitle(), principal.getName());
        return new ResponseEntity<>(courseService.createCourse(request, principal.getName()), HttpStatus.CREATED);
    }

    @Operation(summary = "Update course — admin only")
    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<CourseResponse> updateCourse(@PathVariable Long id,
                                                       @Valid @RequestBody CourseRequest request,
                                                       Principal principal) {
        log.info("PUT /api/courses/{} | newTitle='{}' requestedBy={}", id, request.getTitle(), principal.getName());
        return ResponseEntity.ok(courseService.updateCourse(id, request));
    }

    @Operation(summary = "Delete course — admin only")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Map<String, String>> deleteCourse(@PathVariable Long id, Principal principal) {
        log.info("DELETE /api/courses/{} | requestedBy={}", id, principal.getName());
        courseService.deleteCourse(id);
        return ResponseEntity.ok(Map.of("message", "Course deleted successfully"));
    }

    @Operation(summary = "Enroll in a course — any authenticated user")
    @PostMapping("/{id}/enroll")
    public ResponseEntity<EnrollmentResponse> enroll(@PathVariable Long id, Principal principal) {
        log.info("POST /api/courses/{}/enroll | requestedBy={}", id, principal.getName());
        return new ResponseEntity<>(courseService.enrollUser(id, principal.getName()), HttpStatus.CREATED);
    }

    @Operation(summary = "Mark course as completed")
    @PutMapping("/{id}/complete")
    public ResponseEntity<EnrollmentResponse> complete(@PathVariable Long id, Principal principal) {
        log.info("PUT /api/courses/{}/complete | requestedBy={}", id, principal.getName());
        return ResponseEntity.ok(courseService.markComplete(id, principal.getName()));
    }

    @Operation(summary = "Get my enrolled courses")
    @GetMapping("/my-courses")
    public ResponseEntity<List<EnrollmentResponse>> myCourses(Principal principal) {
        log.info("GET /api/courses/my-courses | requestedBy={}", principal.getName());
        return ResponseEntity.ok(courseService.getUserEnrollments(principal.getName()));
    }

    @Operation(summary = "Dashboard statistics — admin only")
    @GetMapping("/stats")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Map<String, Object>> getStats(Principal principal) {
        log.info("GET /api/courses/stats | requestedBy={}", principal.getName());
        return ResponseEntity.ok(courseService.getDashboardStats());
    }
}