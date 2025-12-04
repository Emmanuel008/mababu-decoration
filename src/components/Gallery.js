import React, { useState, useEffect } from 'react';
import '../styles/Gallery.css';

const API_BASE_URL = 'http://localhost:8080/api';

// Fallback images if API fails - moved outside component to avoid dependency issues
const FALLBACK_IMAGES = [
  '/assets/img/deco.jpg',
  '/assets/img/deco2.jpg',
  '/assets/img/deco3.jpg',
  '/assets/img/mzee.webp',
  '/assets/img/mzee2.jpeg'
];

function Gallery() {

  const [galleryImages, setGalleryImages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGalleryImages = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/gallery`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) {
            setGalleryImages(data);
          } else {
            // Use fallback images if no images in database
            setGalleryImages(FALLBACK_IMAGES.map((img, idx) => ({
              id: idx,
              imageUrl: img,
              title: `Gallery Image ${idx + 1}`,
              description: ''
            })));
          }
        } else {
          setGalleryImages(FALLBACK_IMAGES.map((img, idx) => ({
            id: idx,
            imageUrl: img,
            title: `Gallery Image ${idx + 1}`,
            description: ''
          })));
        }
      } catch (error) {
        console.error('Failed to fetch gallery images:', error);
        setGalleryImages(FALLBACK_IMAGES.map((img, idx) => ({
          id: idx,
          imageUrl: img,
          title: `Gallery Image ${idx + 1}`,
          description: ''
        })));
      } finally {
        setLoading(false);
      }
    };

    fetchGalleryImages();
  }, []);

  return (
    <>
      <section className="gallery-hero">
        <div className="gallery-hero-container">
          <h1 className="gallery-hero-title">Gallery</h1>
          <p className="gallery-hero-description">
            Explore our collection of beautiful decorations and artworks
          </p>
        </div>
      </section>
      <section className="gallery">
        <div className="gallery-container">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p>Loading gallery...</p>
            </div>
          ) : (
          <div className="gallery-grid">
              {galleryImages.map((item) => (
                <div key={item.id} className="gallery-item">
                <img 
                    src={item.imageUrl} 
                    alt={item.title || `Gallery item ${item.id}`}
                  className="gallery-image"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
          )}
        </div>
      </section>
    </>
  );
}

export default Gallery;

