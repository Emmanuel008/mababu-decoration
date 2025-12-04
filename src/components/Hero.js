import React, { useState, useEffect } from 'react';
import '../styles/Hero.css';

const API_BASE_URL = 'http://localhost:8080/api';

// Fallback images if API fails - moved outside component to avoid dependency issues
const FALLBACK_IMAGES = [
  '/assets/img/ma1.jpeg',
  '/assets/img/ma2.jpeg',
  '/assets/img/ma3.jpeg',
  '/assets/img/ma4.jpeg'
];

function Hero() {
  const [heroImages, setHeroImages] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Fetch hero images from backend
  useEffect(() => {
    const fetchHeroImages = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/hero/active`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) {
            setHeroImages(data.map(img => img.imageUrl));
          } else {
            setHeroImages(FALLBACK_IMAGES);
          }
        } else {
          setHeroImages(FALLBACK_IMAGES);
        }
      } catch (error) {
        console.error('Failed to fetch hero images:', error);
        setHeroImages(FALLBACK_IMAGES);
      }
    };

    fetchHeroImages();
  }, []);

  const images = heroImages.length > 0 ? heroImages : FALLBACK_IMAGES;

  useEffect(() => {
    if (images.length === 0) return;
    
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
        setTimeout(() => {
          setIsTransitioning(false);
        }, 50);
      }, 800); // Transition duration
    }, 5000); // Change image every 5 seconds

    return () => clearInterval(interval);
  }, [images.length]);

  const currentImage = images[currentImageIndex];

  return (
    <section className="hero">
      <div className="hero-carousel">
        {/* Blurred background images on left and right */}
        <div 
          className="hero-blur-left"
          style={{
            backgroundImage: `url('${currentImage}')`,
          }}
        />
        <div 
          className="hero-blur-right"
          style={{
            backgroundImage: `url('${currentImage}')`,
          }}
        />
        
        {/* Main hero slides */}
        {images.map((image, index) => (
          <div
            key={index}
            className={`hero-slide ${index === currentImageIndex ? 'active' : ''} ${isTransitioning && index === currentImageIndex ? 'slide-out' : ''}`}
            style={{
              backgroundImage: `url('${image}')`,
            }}
          />
        ))}
      </div>
    </section>
  );
}

export default Hero;

