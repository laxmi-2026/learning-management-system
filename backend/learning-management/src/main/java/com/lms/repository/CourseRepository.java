package com.lms.repository;

import com.lms.model.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {

    List<Course> findByStatus(String status);

    List<Course> findByCategory(String category);

    // Search by title or description, case-insensitive
    @Query("SELECT c FROM Course c WHERE " +
            "LOWER(c.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.category) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.instructor) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Course> searchCourses(@Param("keyword") String keyword, Pageable pageable);

    long countByStatus(String status);

    // Fetches createdBy User in the same query — no lazy load proxy issue
    @Query("SELECT c FROM Course c LEFT JOIN FETCH c.createdBy")
    List<Course> findAllWithCreatedBy();

    @Query("SELECT c FROM Course c LEFT JOIN FETCH c.createdBy WHERE c.status = 'ACTIVE'")
    List<Course> findAllActiveWithCreatedBy();

    @Query("SELECT c FROM Course c LEFT JOIN FETCH c.createdBy WHERE c.id = :id")
    Optional<Course> findByIdWithCreatedBy(@Param("id") Long id);


}
