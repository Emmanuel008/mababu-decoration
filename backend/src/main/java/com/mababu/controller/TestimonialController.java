package com.mababu.controller;

import com.mababu.dto.TestimonialDTO;
import com.mababu.service.TestimonialService;
import com.mababu.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/testimonials")
@CrossOrigin(origins = "http://localhost:3000")
public class TestimonialController {

    @Autowired
    private TestimonialService testimonialService;

    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping
    public ResponseEntity<List<TestimonialDTO>> getAllTestimonials() {
        List<TestimonialDTO> testimonials = testimonialService.getAllTestimonials();
        return ResponseEntity.ok(testimonials);
    }

    @GetMapping("/active")
    public ResponseEntity<List<TestimonialDTO>> getActiveTestimonials() {
        List<TestimonialDTO> testimonials = testimonialService.getActiveTestimonials();
        return ResponseEntity.ok(testimonials);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TestimonialDTO> getTestimonialById(@PathVariable Long id) {
        try {
            TestimonialDTO testimonial = testimonialService.getTestimonialById(id);
            return ResponseEntity.ok(testimonial);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<TestimonialDTO> createTestimonial(
            @RequestParam("file") MultipartFile file,
            @RequestParam("quote") String quote,
            @RequestParam("name") String name,
            @RequestParam("role") String role,
            @RequestParam(value = "isActive", defaultValue = "true") Boolean isActive) {
        try {
            String avatarUrl = fileStorageService.storeFile(file);
            TestimonialDTO dto = new TestimonialDTO();
            dto.setQuote(quote);
            dto.setName(name);
            dto.setRole(role);
            dto.setAvatar(avatarUrl);
            dto.setIsActive(isActive);
            TestimonialDTO created = testimonialService.createTestimonial(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping(value = "/{id}", consumes = "multipart/form-data")
    public ResponseEntity<TestimonialDTO> updateTestimonial(
            @PathVariable Long id,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam("quote") String quote,
            @RequestParam("name") String name,
            @RequestParam("role") String role,
            @RequestParam(value = "isActive", required = false) Boolean isActive) {
        try {
            TestimonialDTO existing = testimonialService.getTestimonialById(id);
            TestimonialDTO dto = new TestimonialDTO();
            
            if (file != null && !file.isEmpty()) {
                // Delete old file and store new one
                fileStorageService.deleteFile(existing.getAvatar());
                String avatarUrl = fileStorageService.storeFile(file);
                dto.setAvatar(avatarUrl);
            } else {
                // Keep existing avatar
                dto.setAvatar(existing.getAvatar());
            }
            
            dto.setQuote(quote);
            dto.setName(name);
            dto.setRole(role);
            dto.setIsActive(isActive != null ? isActive : existing.getIsActive());
            
            TestimonialDTO updated = testimonialService.updateTestimonial(id, dto);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTestimonial(@PathVariable Long id) {
        try {
            testimonialService.deleteTestimonial(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}

