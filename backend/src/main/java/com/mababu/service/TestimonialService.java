package com.mababu.service;

import com.mababu.dto.TestimonialDTO;
import com.mababu.entity.Testimonial;
import com.mababu.repository.TestimonialRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TestimonialService {

    @Autowired
    private TestimonialRepository testimonialRepository;

    @Autowired
    private FileStorageService fileStorageService;

    public List<TestimonialDTO> getAllTestimonials() {
        return testimonialRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<TestimonialDTO> getActiveTestimonials() {
        return testimonialRepository.findByIsActiveTrueOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public TestimonialDTO getTestimonialById(Long id) {
        Testimonial testimonial = testimonialRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Testimonial not found with id: " + id));
        return convertToDTO(testimonial);
    }

    public TestimonialDTO createTestimonial(TestimonialDTO dto) {
        Testimonial testimonial = convertToEntity(dto);
        Testimonial saved = testimonialRepository.save(testimonial);
        return convertToDTO(saved);
    }

    public TestimonialDTO updateTestimonial(Long id, TestimonialDTO dto) {
        Testimonial testimonial = testimonialRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Testimonial not found with id: " + id));
        
        testimonial.setQuote(dto.getQuote());
        testimonial.setName(dto.getName());
        testimonial.setRole(dto.getRole());
        testimonial.setAvatar(dto.getAvatar());
        testimonial.setIsActive(dto.getIsActive());
        
        Testimonial updated = testimonialRepository.save(testimonial);
        return convertToDTO(updated);
    }

    public void deleteTestimonial(Long id) {
        Testimonial testimonial = testimonialRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Testimonial not found with id: " + id));
        
        // Delete the file from storage
        fileStorageService.deleteFile(testimonial.getAvatar());
        
        testimonialRepository.deleteById(id);
    }

    private TestimonialDTO convertToDTO(Testimonial testimonial) {
        return new TestimonialDTO(
                testimonial.getId(),
                testimonial.getQuote(),
                testimonial.getName(),
                testimonial.getRole(),
                testimonial.getAvatar(),
                testimonial.getIsActive(),
                testimonial.getCreatedAt(),
                testimonial.getUpdatedAt()
        );
    }

    private Testimonial convertToEntity(TestimonialDTO dto) {
        Testimonial testimonial = new Testimonial();
        testimonial.setQuote(dto.getQuote());
        testimonial.setName(dto.getName());
        testimonial.setRole(dto.getRole());
        testimonial.setAvatar(dto.getAvatar());
        testimonial.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);
        return testimonial;
    }
}

