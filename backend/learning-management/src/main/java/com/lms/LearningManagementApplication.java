package com.lms;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class LearningManagementApplication {

	public static void main(String[] args) {
		SpringApplication.run(LearningManagementApplication.class, args);
		System.out.println("\n✅ LMS Backend started!");
		System.out.println("📋 Swagger UI → http://localhost:8080/swagger-ui.html");
		System.out.println("🔗 API Base   → http://localhost:8080/api\n");
	}
}
