package com.mababu.service;

import com.mababu.dto.HeroImageDTO;
import com.mababu.entity.HeroImage;
import com.mababu.repository.HeroImageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class HeroImageService {

    @Autowired
    private HeroImageRepository heroImageRepository;

    @Autowired
    private FileStorageService fileStorageService;

    public List<HeroImageDTO> getAllImages() {
        return heroImageRepository.findAllByOrderByDisplayOrderAsc()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<HeroImageDTO> getActiveImages() {
        return heroImageRepository.findByIsActiveTrueOrderByDisplayOrderAsc()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public HeroImageDTO getImageById(Long id) {
        HeroImage image = heroImageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Hero image not found with id: " + id));
        return convertToDTO(image);
    }

    public HeroImageDTO createImage(HeroImageDTO dto) {
        HeroImage image = convertToEntity(dto);
        if (image.getDisplayOrder() == null) {
            Long maxOrder = heroImageRepository.findAll().stream()
                    .mapToLong(img -> img.getDisplayOrder() != null ? img.getDisplayOrder() : 0)
                    .max()
                    .orElse(0);
            image.setDisplayOrder((int)(maxOrder + 1));
        }
        HeroImage saved = heroImageRepository.save(image);
        return convertToDTO(saved);
    }

    public HeroImageDTO updateImage(Long id, HeroImageDTO dto) {
        HeroImage image = heroImageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Hero image not found with id: " + id));
        
        image.setImageUrl(dto.getImageUrl());
        image.setDisplayOrder(dto.getDisplayOrder());
        image.setIsActive(dto.getIsActive());
        
        HeroImage updated = heroImageRepository.save(image);
        return convertToDTO(updated);
    }

    public void deleteImage(Long id) {
        HeroImage image = heroImageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Hero image not found with id: " + id));
        
        // Delete the file from storage
        fileStorageService.deleteFile(image.getImageUrl());
        
        heroImageRepository.deleteById(id);
    }

    private HeroImageDTO convertToDTO(HeroImage image) {
        return new HeroImageDTO(
                image.getId(),
                image.getImageUrl(),
                image.getDisplayOrder(),
                image.getIsActive(),
                image.getCreatedAt(),
                image.getUpdatedAt()
        );
    }

    private HeroImage convertToEntity(HeroImageDTO dto) {
        HeroImage image = new HeroImage();
        image.setImageUrl(dto.getImageUrl());
        image.setDisplayOrder(dto.getDisplayOrder());
        image.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);
        return image;
    }
}

