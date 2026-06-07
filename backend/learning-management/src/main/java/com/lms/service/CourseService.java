package com.lms.service;

import com.lms.dto.CourseRequest;
import com.lms.dto.CourseResponse;
import com.lms.dto.EnrollmentResponse;
import com.lms.exception.ResourceNotFoundException;
import com.lms.model.Course;
import com.lms.model.Enrollment;
import com.lms.model.User;
import com.lms.repository.CourseRepository;
import com.lms.repository.EnrollmentRepository;
import com.lms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CourseService {

    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<CourseResponse> getAllActiveCourses() {
        List<CourseResponse> courses = courseRepository.findAllActiveWithCreatedBy()
                .stream()
                .map(CourseResponse::from)
                .toList();
        log.info("Active courses fetched | count={}", courses.size());
        return courses;
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> getAllCourses() {
        List<CourseResponse> courses = courseRepository.findAllWithCreatedBy()
                .stream()
                .map(CourseResponse::from)
                .toList();
        log.info("All courses fetched | count={}", courses.size());
        return courses;
    }

    @Transactional(readOnly = true)
    public Page<CourseResponse> searchCourses(String keyword, int page, int size) {
        Page<CourseResponse> result = courseRepository.searchCourses(keyword, PageRequest.of(page, size))
                .map(CourseResponse::from);
        log.info("Course search completed | keyword='{}' totalResults={}", keyword, result.getTotalElements());
        return result;
    }

    @Transactional(readOnly = true)
    public CourseResponse getCourseById(Long id) {
        Course course = courseRepository.findByIdWithCreatedBy(id)
                .orElseThrow(() -> {
                    log.warn("Course not found | courseId={}", id);
                    return new ResourceNotFoundException("Course", "id", id);
                });
        log.info("Course fetched | courseId={} title='{}'", id, course.getTitle());
        return CourseResponse.from(course);
    }

    public CourseResponse createCourse(CourseRequest request, String creatorEmail) {
        log.info("Course creation initiated | title='{}' createdBy={}", request.getTitle(), creatorEmail);

        User creator = userRepository.findByEmail(creatorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Course course = new Course();
        course.setTitle(request.getTitle());
        course.setDescription(request.getDescription());
        course.setCategory(request.getCategory());
        course.setDuration(request.getDuration());
        course.setInstructor(request.getInstructor());
        course.setStatus(request.getStatus() != null ? request.getStatus() : "ACTIVE");
        course.setCreatedBy(creator);

        Course saved = courseRepository.save(course);
        saved.setCreatedBy(creator);

        log.info("Course created successfully | courseId={} title='{}' category={} status={} createdBy={}",
                saved.getId(), saved.getTitle(), saved.getCategory(), saved.getStatus(), creatorEmail);
        return CourseResponse.from(saved);
    }

    public CourseResponse updateCourse(Long id, CourseRequest request) {
        log.info("Course update initiated | courseId={} newTitle='{}'", id, request.getTitle());

        Course existing = courseRepository.findByIdWithCreatedBy(id)
                .orElseThrow(() -> {
                    log.warn("Course update failed | reason=not-found | courseId={}", id);
                    return new ResourceNotFoundException("Course", "id", id);
                });

        existing.setTitle(request.getTitle());
        existing.setDescription(request.getDescription());
        existing.setCategory(request.getCategory());
        existing.setDuration(request.getDuration());
        existing.setInstructor(request.getInstructor());
        if (request.getStatus() != null) {
            existing.setStatus(request.getStatus());
        }

        Course updated = courseRepository.save(existing);
        log.info("Course updated successfully | courseId={} title='{}' status={}",
                updated.getId(), updated.getTitle(), updated.getStatus());
        return CourseResponse.from(updated);
    }

    public void deleteCourse(Long id) {
        log.info("Course deletion initiated | courseId={}", id);

        Course course = courseRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("Course deletion failed | reason=not-found | courseId={}", id);
                    return new ResourceNotFoundException("Course", "id", id);
                });

        courseRepository.delete(course);
        log.info("Course deleted successfully | courseId={} title='{}'", id, course.getTitle());
    }

    public EnrollmentResponse enrollUser(Long courseId, String userEmail) {
        log.info("Enrollment initiated | courseId={} userEmail={}", courseId, userEmail);

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", courseId));

        if (enrollmentRepository.existsByUserIdAndCourseId(user.getId(), courseId)) {
            log.warn("Enrollment failed | reason=already-enrolled | userId={} courseId={}", user.getId(), courseId);
            throw new RuntimeException("You are already enrolled in this course");
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setUser(user);
        enrollment.setCourse(course);

        Enrollment saved = enrollmentRepository.save(enrollment);
        log.info("Enrollment successful | enrollmentId={} userId={} courseId={} courseTitle='{}'",
                saved.getId(), user.getId(), courseId, course.getTitle());
        return EnrollmentResponse.from(saved);
    }

    public EnrollmentResponse markComplete(Long courseId, String userEmail) {
        log.info("Mark complete initiated | courseId={} userEmail={}", courseId, userEmail);

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Enrollment enrollment = enrollmentRepository
                .findByUserIdAndCourseId(user.getId(), courseId)
                .orElseThrow(() -> {
                    log.warn("Mark complete failed | reason=enrollment-not-found | userId={} courseId={}",
                            user.getId(), courseId);
                    return new ResourceNotFoundException("Enrollment not found — enroll first");
                });

        enrollment.setStatus("COMPLETED");
        Enrollment updated = enrollmentRepository.save(enrollment);
        log.info("Course marked completed | enrollmentId={} userId={} courseId={} courseTitle='{}'",
                updated.getId(), user.getId(), courseId, enrollment.getCourse().getTitle());
        return EnrollmentResponse.from(updated);
    }

    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getUserEnrollments(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<EnrollmentResponse> enrollments = enrollmentRepository.findByUserIdWithCourse(user.getId())
                .stream()
                .map(EnrollmentResponse::from)
                .toList();

        log.info("Enrollments fetched | userId={} total={}", user.getId(), enrollments.size());
        return enrollments;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCourses",     courseRepository.count());
        stats.put("activeCourses",    courseRepository.countByStatus("ACTIVE"));
        stats.put("inactiveCourses",  courseRepository.countByStatus("INACTIVE"));
        stats.put("totalUsers",       userRepository.count());
        stats.put("totalEnrollments", enrollmentRepository.count());

        log.info("Dashboard stats | totalCourses={} activeCourses={} totalUsers={} totalEnrollments={}",
                stats.get("totalCourses"), stats.get("activeCourses"),
                stats.get("totalUsers"), stats.get("totalEnrollments"));
        return stats;
    }
}