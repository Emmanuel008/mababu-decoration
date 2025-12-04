# Ma'Babu Decorations Backend

Spring Boot REST API for managing gallery and hero images.

## Prerequisites

- Java 17 or higher
- Maven 3.6+
- MySQL 8.0+

## Setup

1. **Create MySQL Database**

   The database will be created automatically on first run, or you can create it manually:
   ```sql
   CREATE DATABASE mababu_db;
   ```

2. **Update Database Credentials**

   Edit `src/main/resources/application.properties` if your MySQL credentials differ:
   ```properties
   spring.datasource.username=root
   spring.datasource.password=Emma@2025
   ```

3. **Build and Run**

   ```bash
   cd backend
   mvn clean install
   mvn spring-boot:run
   ```

   The API will be available at `http://localhost:8080`

## API Endpoints

### Gallery Images

- `GET /api/gallery` - Get all gallery images
- `GET /api/gallery/{id}` - Get gallery image by ID
- `POST /api/gallery` - Create new gallery image
- `PUT /api/gallery/{id}` - Update gallery image
- `DELETE /api/gallery/{id}` - Delete gallery image

### Hero Images

- `GET /api/hero` - Get all hero images
- `GET /api/hero/active` - Get active hero images only
- `GET /api/hero/{id}` - Get hero image by ID
- `POST /api/hero` - Create new hero image
- `PUT /api/hero/{id}` - Update hero image
- `DELETE /api/hero/{id}` - Delete hero image

## Request/Response Examples

### Create Gallery Image
```json
POST /api/gallery
{
  "imageUrl": "/assets/img/deco.jpg",
  "title": "Beautiful Decoration",
  "description": "A stunning piece of art"
}
```

### Create Hero Image
```json
POST /api/hero
{
  "imageUrl": "/assets/img/mzee.webp",
  "title": "Hero Image 1",
  "description": "Main hero image",
  "displayOrder": 1,
  "isActive": true
}
```

## Database Schema

### gallery_images
- `id` (BIGINT, Primary Key)
- `image_url` (VARCHAR)
- `title` (VARCHAR)
- `description` (VARCHAR)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### hero_images
- `id` (BIGINT, Primary Key)
- `image_url` (VARCHAR)
- `title` (VARCHAR)
- `description` (VARCHAR)
- `display_order` (INT)
- `is_active` (BOOLEAN)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## Frontend Integration

The React frontend should be running on `http://localhost:3000`. CORS is configured to allow requests from this origin.

Access the admin dashboard at: `http://localhost:3000/admin`

