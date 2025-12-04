package com.mababu.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path fileStorageLocation;

    public FileStorageService() {
        // Store files in public/assets/img directory (relative to project root)
        // Backend is in /backend, so we go up one level to project root, then to public/assets/img
        Path storagePath;
        try {
            String projectRoot = System.getProperty("user.dir");
            if (projectRoot.endsWith("backend")) {
                projectRoot = projectRoot.substring(0, projectRoot.length() - 7); // Remove "backend"
            }
            storagePath = Paths.get(projectRoot, "public", "assets", "img")
                    .toAbsolutePath().normalize();
            
            Files.createDirectories(storagePath);
            System.out.println("File storage location: " + storagePath);
        } catch (Exception ex) {
            System.err.println("Error creating file storage directory: " + ex.getMessage());
            // Fallback to a temp directory if main directory fails
            try {
                storagePath = Paths.get(System.getProperty("java.io.tmpdir"), "mababu_uploads")
                        .toAbsolutePath().normalize();
                Files.createDirectories(storagePath);
                System.out.println("Using fallback file storage location: " + storagePath);
            } catch (Exception e) {
                throw new RuntimeException("Could not create the directory where the uploaded files will be stored.", e);
            }
        }
        this.fileStorageLocation = storagePath;
    }

    public String storeFile(MultipartFile file) {
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || originalFilename.isEmpty()) {
            throw new RuntimeException("File name is empty");
        }

        try {
            // Generate unique filename
            String fileExtension = "";
            int lastDotIndex = originalFilename.lastIndexOf('.');
            if (lastDotIndex > 0) {
                fileExtension = originalFilename.substring(lastDotIndex);
            }
            String fileName = UUID.randomUUID().toString() + fileExtension;

            // Copy file to the target location
            Path targetLocation = this.fileStorageLocation.resolve(fileName);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            // Return the URL path
            return "/assets/img/" + fileName;
        } catch (IOException ex) {
            throw new RuntimeException("Could not store file " + originalFilename + ". Please try again!", ex);
        }
    }

    public boolean deleteFile(String fileUrl) {
        try {
            if (fileUrl == null || !fileUrl.startsWith("/assets/img/")) {
                return false;
            }
            String fileName = fileUrl.substring("/assets/img/".length());
            Path filePath = this.fileStorageLocation.resolve(fileName).normalize();
            
            if (Files.exists(filePath)) {
                Files.delete(filePath);
                return true;
            }
            return false;
        } catch (IOException ex) {
            return false;
        }
    }
}

