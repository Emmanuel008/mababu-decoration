package com.mababu.service;

import com.mababu.dto.GalleryImageDTO;
import com.mababu.entity.GalleryImage;
import com.mababu.repository.GalleryImageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class GalleryImageService {

    @Autowired
    private GalleryImageRepository galleryImageRepository;

    @Autowired
    private FileStorageService fileStorageService;

    public List<GalleryImageDTO> getAllImages() {
        return galleryImageRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public GalleryImageDTO getImageById(Long id) {
        GalleryImage image = galleryImageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Gallery image not found with id: " + id));
        return convertToDTO(image);
    }

    public GalleryImageDTO createImage(GalleryImageDTO dto) {
        GalleryImage image = convertToEntity(dto);
        GalleryImage saved = galleryImageRepository.save(image);
        return convertToDTO(saved);
    }

    public GalleryImageDTO updateImage(Long id, GalleryImageDTO dto) {
        GalleryImage image = galleryImageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Gallery image not found with id: " + id));
        
        image.setImageUrl(dto.getImageUrl());
        
        GalleryImage updated = galleryImageRepository.save(image);
        return convertToDTO(updated);
    }

    public void deleteImage(Long id) {
        GalleryImage image = galleryImageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Gallery image not found with id: " + id));
        
        // Delete the file from storage
        fileStorageService.deleteFile(image.getImageUrl());
        
        galleryImageRepository.deleteById(id);
    }

    private GalleryImageDTO convertToDTO(GalleryImage image) {
        return new GalleryImageDTO(
                image.getId(),
                image.getImageUrl(),
                image.getCreatedAt(),
                image.getUpdatedAt()
        );
    }

    private GalleryImage convertToEntity(GalleryImageDTO dto) {
        GalleryImage image = new GalleryImage();
        image.setImageUrl(dto.getImageUrl());
        return image;
    }
}

