package com.mababu.controller;

import com.mababu.dto.GalleryImageDTO;
import com.mababu.service.GalleryImageService;
import com.mababu.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/gallery")
@CrossOrigin(origins = "http://localhost:3000")
public class GalleryImageController {

    @Autowired
    private GalleryImageService galleryImageService;

    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping
    public ResponseEntity<List<GalleryImageDTO>> getAllImages() {
        List<GalleryImageDTO> images = galleryImageService.getAllImages();
        return ResponseEntity.ok(images);
    }

    @GetMapping("/{id}")
    public ResponseEntity<GalleryImageDTO> getImageById(@PathVariable Long id) {
        try {
            GalleryImageDTO image = galleryImageService.getImageById(id);
            return ResponseEntity.ok(image);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<GalleryImageDTO> createImage(@RequestParam("file") MultipartFile file) {
        try {
            String imageUrl = fileStorageService.storeFile(file);
            GalleryImageDTO dto = new GalleryImageDTO();
            dto.setImageUrl(imageUrl);
            GalleryImageDTO created = galleryImageService.createImage(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping(value = "/{id}", consumes = "multipart/form-data")
    public ResponseEntity<GalleryImageDTO> updateImage(
            @PathVariable Long id,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        try {
            GalleryImageDTO dto = new GalleryImageDTO();
            if (file != null && !file.isEmpty()) {
                // Delete old file and store new one
                GalleryImageDTO existing = galleryImageService.getImageById(id);
                fileStorageService.deleteFile(existing.getImageUrl());
                String imageUrl = fileStorageService.storeFile(file);
                dto.setImageUrl(imageUrl);
            } else {
                // Keep existing image
                GalleryImageDTO existing = galleryImageService.getImageById(id);
                dto.setImageUrl(existing.getImageUrl());
            }
            GalleryImageDTO updated = galleryImageService.updateImage(id, dto);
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
            galleryImageService.deleteImage(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}

