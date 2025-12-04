# Ma'Babu Decorations - Full Stack Setup Guide

This project consists of a React frontend and a Spring Boot backend.

## Prerequisites

- Node.js 14+ and npm
- Java 17+
- Maven 3.6+
- MySQL 8.0+

## Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Ensure MySQL is running** with the following credentials:
   - Username: `root`
   - Password: `Emma@2025`
   - The database `mababu_db` will be created automatically

3. **Build and run the Spring Boot application:**
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```

   The backend API will be available at `http://localhost:8080`

## Frontend Setup

1. **Install dependencies** (if not already done):
   ```bash
   npm install
   ```

2. **Start the React development server:**
   ```bash
   npm start
   ```

   The frontend will be available at `http://localhost:3000`

## Access Points

- **Frontend:** http://localhost:3000
- **Admin Dashboard:** http://localhost:3000/admin
- **Backend API:** http://localhost:8080/api

## Admin Dashboard Features

The admin dashboard (`/admin`) allows you to:

1. **Manage Gallery Images:**
   - Add new gallery images
   - Edit existing images
   - Delete images
   - View all gallery images

2. **Manage Hero Images:**
   - Add new hero images
   - Edit existing images
   - Set display order
   - Activate/deactivate images
   - Delete images

## API Endpoints

### Gallery Images
- `GET /api/gallery` - Get all gallery images
- `POST /api/gallery` - Create new gallery image
- `PUT /api/gallery/{id}` - Update gallery image
- `DELETE /api/gallery/{id}` - Delete gallery image

### Hero Images
- `GET /api/hero` - Get all hero images
- `GET /api/hero/active` - Get active hero images (used by frontend)
- `POST /api/hero` - Create new hero image
- `PUT /api/hero/{id}` - Update hero image
- `DELETE /api/hero/{id}` - Delete hero image

## Example API Requests

### Create Gallery Image
```bash
curl -X POST http://localhost:8080/api/gallery \
  -H "Content-Type: application/json" \
  -d '{
    "imageUrl": "/assets/img/deco.jpg",
    "title": "Beautiful Decoration",
    "description": "A stunning piece of art"
  }'
```

### Create Hero Image
```bash
curl -X POST http://localhost:8080/api/hero \
  -H "Content-Type: application/json" \
  -d '{
    "imageUrl": "/assets/img/mzee.webp",
    "title": "Hero Image 1",
    "description": "Main hero image",
    "displayOrder": 1,
    "isActive": true
  }'
```

## Troubleshooting

1. **Backend won't start:**
   - Check MySQL is running
   - Verify database credentials in `backend/src/main/resources/application.properties`
   - Check if port 8080 is available

2. **Frontend can't connect to backend:**
   - Ensure backend is running on port 8080
   - Check CORS configuration in backend
   - Verify API_BASE_URL in React components

3. **Database connection errors:**
   - Verify MySQL credentials
   - Ensure MySQL server is running
   - Check if database `mababu_db` exists or can be created

## Notes

- The frontend components (Hero and Gallery) will fall back to static images if the backend is unavailable
- Images should be placed in `/public/assets/img/` directory
- The admin dashboard requires the backend to be running

