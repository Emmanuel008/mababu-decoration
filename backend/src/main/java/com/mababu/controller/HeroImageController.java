package com.mababu.controller;

import com.mababu.dto.HeroImageDTO;
import com.mababu.service.HeroImageService;
import com.mababu.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/hero")
@CrossOrigin(origins = "http://localhost:3000")
public class HeroImageController {

    @Autowired
    private HeroImageService heroImageService;

    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping
    public ResponseEntity<List<HeroImageDTO>> getAllImages() {
        List<HeroImageDTO> images = heroImageService.getAllImages();
        return ResponseEntity.ok(images);
    }

    @GetMapping("/active")
    public ResponseEntity<List<HeroImageDTO>> getActiveImages() {
        List<HeroImageDTO> images = heroImageService.getActiveImages();
        return ResponseEntity.ok(images);
    }

    @GetMapping("/{id}")
    public ResponseEntity<HeroImageDTO> getImageById(@PathVariable Long id) {
        try {
            HeroImageDTO image = heroImageService.getImageById(id);
            return ResponseEntity.ok(image);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<HeroImageDTO> createImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "displayOrder", defaultValue = "0") Integer displayOrder,
            @RequestParam(value = "isActive", defaultValue = "true") Boolean isActive) {
        try {
            String imageUrl = fileStorageService.storeFile(file);
            HeroImageDTO dto = new HeroImageDTO();
            dto.setImageUrl(imageUrl);
            dto.setDisplayOrder(displayOrder);
            dto.setIsActive(isActive);
            HeroImageDTO created = heroImageService.createImage(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping(value = "/{id}", consumes = "multipart/form-data")
    public ResponseEntity<HeroImageDTO> updateImage(
            @PathVariable Long id,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "displayOrder", required = false) Integer displayOrder,
            @RequestParam(value = "isActive", required = false) Boolean isActive) {
        try {
            HeroImageDTO existing = heroImageService.getImageById(id);
            HeroImageDTO dto = new HeroImageDTO();
            
            if (file != null && !file.isEmpty()) {
                // Delete old file and store new one
                fileStorageService.deleteFile(existing.getImageUrl());
                String imageUrl = fileStorageService.storeFile(file);
                dto.setImageUrl(imageUrl);
            } else {
                // Keep existing image
                dto.setImageUrl(existing.getImageUrl());
            }
            
            dto.setDisplayOrder(displayOrder != null ? displayOrder : existing.getDisplayOrder());
            dto.setIsActive(isActive != null ? isActive : existing.getIsActive());
            
            HeroImageDTO updated = heroImageService.updateImage(id, dto);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteImage(@PathVariable Long id) {
        try {
            heroImageService.deleteImage(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}

