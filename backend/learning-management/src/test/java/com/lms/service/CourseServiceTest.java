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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("CourseService Unit Tests")
class CourseServiceTest {

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private EnrollmentRepository enrollmentRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private CourseService courseService;

    private Course mockCourse;
    private User mockAdmin;
    private User mockStudent;
    private CourseRequest courseRequest;

    @BeforeEach
    void setUp() {
        mockAdmin = new User();
        mockAdmin.setId(1L);
        mockAdmin.setUsername("adminuser");
        mockAdmin.setEmail("admin@gmail.com");
        mockAdmin.setRole(User.Role.ROLE_ADMIN);

        mockStudent = new User();
        mockStudent.setId(2L);
        mockStudent.setUsername("student");
        mockStudent.setEmail("student@gmail.com");
        mockStudent.setRole(User.Role.ROLE_USER);

        mockCourse = new Course();
        mockCourse.setId(1L);
        mockCourse.setTitle("Spring Boot Mastery");
        mockCourse.setCategory("Spring Boot");
        mockCourse.setInstructor("John Doe");
        mockCourse.setDuration("10 hours");
        mockCourse.setStatus("ACTIVE");
        mockCourse.setCreatedBy(mockAdmin);

        courseRequest = new CourseRequest();
        courseRequest.setTitle("Spring Boot Mastery");
        courseRequest.setCategory("Spring Boot");
        courseRequest.setInstructor("John Doe");
        courseRequest.setDuration("10 hours");
        courseRequest.setStatus("ACTIVE");
    }

    @Test
    @DisplayName("Get All Active Courses - Returns list of CourseResponse")
    void testGetAllActiveCourses_ReturnsListOfCourseResponse() {
        when(courseRepository.findAllActiveWithCreatedBy())
                .thenReturn(Arrays.asList(mockCourse));

        List<CourseResponse> result = courseService.getAllActiveCourses();

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Spring Boot Mastery", result.get(0).title());
        assertEquals("Spring Boot", result.get(0).category());
        verify(courseRepository, times(1)).findAllActiveWithCreatedBy();
    }

    @Test
    @DisplayName("Get All Active Courses - Returns empty list when no courses")
    void testGetAllActiveCourses_ReturnsEmptyList() {
        when(courseRepository.findAllActiveWithCreatedBy()).thenReturn(List.of());

        List<CourseResponse> result = courseService.getAllActiveCourses();

        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("Get Course By ID - Success returns CourseResponse")
    void testGetCourseById_Success() {
        when(courseRepository.findByIdWithCreatedBy(1L))
                .thenReturn(Optional.of(mockCourse));

        CourseResponse result = courseService.getCourseById(1L);

        assertNotNull(result);
        assertEquals(1L, result.id());
        assertEquals("Spring Boot Mastery", result.title());
        assertEquals("John Doe", result.instructor());
    }

    @Test
    @DisplayName("Get Course By ID - Not found throws ResourceNotFoundException")
    void testGetCourseById_NotFound_ThrowsException() {
        when(courseRepository.findByIdWithCreatedBy(99L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> courseService.getCourseById(99L));

        assertTrue(exception.getMessage().contains("Course"));
    }

    @Test
    @DisplayName("Create Course - Success returns CourseResponse")
    void testCreateCourse_Success() {
        when(userRepository.findByEmail("admin@gmail.com"))
                .thenReturn(Optional.of(mockAdmin));
        when(courseRepository.save(any(Course.class))).thenReturn(mockCourse);

        CourseResponse result = courseService.createCourse(courseRequest, "admin@gmail.com");

        assertNotNull(result);
        assertEquals("Spring Boot Mastery", result.title());
        assertEquals("adminuser", result.createdByUsername());
        verify(courseRepository, times(1)).save(any(Course.class));
    }

    @Test
    @DisplayName("Create Course - User not found throws ResourceNotFoundException")
    void testCreateCourse_UserNotFound_ThrowsException() {
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> courseService.createCourse(courseRequest, "unknown@gmail.com"));

        verify(courseRepository, never()).save(any());
    }

    @Test
    @DisplayName("Update Course - Success returns updated CourseResponse")
    void testUpdateCourse_Success() {
        courseRequest.setTitle("Advanced Spring Boot");
        courseRequest.setInstructor("Jane Smith");

        when(courseRepository.findByIdWithCreatedBy(1L))
                .thenReturn(Optional.of(mockCourse));
        when(courseRepository.save(any(Course.class))).thenReturn(mockCourse);

        CourseResponse result = courseService.updateCourse(1L, courseRequest);

        assertNotNull(result);
        verify(courseRepository, times(1)).save(any(Course.class));
    }

    @Test
    @DisplayName("Update Course - Course not found throws ResourceNotFoundException")
    void testUpdateCourse_CourseNotFound_ThrowsException() {
        when(courseRepository.findByIdWithCreatedBy(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> courseService.updateCourse(99L, courseRequest));

        verify(courseRepository, never()).save(any());
    }

    @Test
    @DisplayName("Delete Course - Success deletes course")
    void testDeleteCourse_Success() {
        when(courseRepository.findById(1L)).thenReturn(Optional.of(mockCourse));
        doNothing().when(courseRepository).delete(any(Course.class));

        assertDoesNotThrow(() -> courseService.deleteCourse(1L));

        verify(courseRepository, times(1)).delete(mockCourse);
    }

    @Test
    @DisplayName("Delete Course - Not found throws ResourceNotFoundException")
    void testDeleteCourse_NotFound_ThrowsException() {
        when(courseRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> courseService.deleteCourse(99L));

        verify(courseRepository, never()).delete(any());
    }

    @Test
    @DisplayName("Enroll User - Success returns EnrollmentResponse")
    void testEnrollUser_Success() {
        when(userRepository.findByEmail("student@gmail.com"))
                .thenReturn(Optional.of(mockStudent));
        when(courseRepository.findById(1L)).thenReturn(Optional.of(mockCourse));
        when(enrollmentRepository.existsByUserIdAndCourseId(2L, 1L)).thenReturn(false);
        when(enrollmentRepository.save(any(Enrollment.class))).thenAnswer(invocation -> {
            Enrollment e = invocation.getArgument(0);
            e.setUser(mockStudent);
            e.setCourse(mockCourse);
            return e;
        });

        EnrollmentResponse result = courseService.enrollUser(1L, "student@gmail.com");

        assertNotNull(result);
        assertEquals("ENROLLED", result.status());
        assertEquals("Spring Boot Mastery", result.courseTitle());
        verify(enrollmentRepository, times(1)).save(any(Enrollment.class));
    }

    @Test
    @DisplayName("Enroll User - Already enrolled throws RuntimeException")
    void testEnrollUser_AlreadyEnrolled_ThrowsException() {
        when(userRepository.findByEmail("student@gmail.com"))
                .thenReturn(Optional.of(mockStudent));
        when(courseRepository.findById(1L)).thenReturn(Optional.of(mockCourse));
        when(enrollmentRepository.existsByUserIdAndCourseId(2L, 1L)).thenReturn(true);

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> courseService.enrollUser(1L, "student@gmail.com"));

        assertTrue(exception.getMessage().contains("already enrolled"));
        verify(enrollmentRepository, never()).save(any());
    }

    @Test
    @DisplayName("Mark Complete - Success updates enrollment status")
    void testMarkComplete_Success() {
        Enrollment enrollment = new Enrollment();
        enrollment.setId(1L);
        enrollment.setUser(mockStudent);
        enrollment.setCourse(mockCourse);
        enrollment.setStatus("ENROLLED");

        when(userRepository.findByEmail("student@gmail.com"))
                .thenReturn(Optional.of(mockStudent));
        when(enrollmentRepository.findByUserIdAndCourseId(2L, 1L))
                .thenReturn(Optional.of(enrollment));
        when(enrollmentRepository.save(any(Enrollment.class))).thenAnswer(invocation -> {
            Enrollment e = invocation.getArgument(0);
            return e;
        });

        EnrollmentResponse result = courseService.markComplete(1L, "student@gmail.com");

        assertNotNull(result);
        assertEquals("COMPLETED", result.status());
        verify(enrollmentRepository, times(1)).save(any(Enrollment.class));
    }

    @Test
    @DisplayName("Mark Complete - Enrollment not found throws ResourceNotFoundException")
    void testMarkComplete_EnrollmentNotFound_ThrowsException() {
        when(userRepository.findByEmail("student@gmail.com"))
                .thenReturn(Optional.of(mockStudent));
        when(enrollmentRepository.findByUserIdAndCourseId(2L, 1L))
                .thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> courseService.markComplete(1L, "student@gmail.com"));
    }

    @Test
    @DisplayName("Get Dashboard Stats - Returns correct stats map")
    void testGetDashboardStats_ReturnsCorrectStats() {
        when(courseRepository.count()).thenReturn(10L);
        when(courseRepository.countByStatus("ACTIVE")).thenReturn(8L);
        when(courseRepository.countByStatus("INACTIVE")).thenReturn(2L);
        when(userRepository.count()).thenReturn(50L);
        when(enrollmentRepository.count()).thenReturn(120L);

        Map<String, Object> stats = courseService.getDashboardStats();

        assertNotNull(stats);
        assertEquals(10L, stats.get("totalCourses"));
        assertEquals(8L, stats.get("activeCourses"));
        assertEquals(2L, stats.get("inactiveCourses"));
        assertEquals(50L, stats.get("totalUsers"));
        assertEquals(120L, stats.get("totalEnrollments"));
    }
}