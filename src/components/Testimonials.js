import React, { useState, useEffect } from 'react';
import '../styles/Testimonials.css';

const API_BASE_URL = 'http://localhost:8080/api';

// Fallback testimonials if API fails - moved outside component to avoid dependency issues
const FALLBACK_TESTIMONIALS = [
  {
    quote: "Ma'Babu Decorations transformed our home into a beautiful space. Their attention to detail and creative vision exceeded our expectations. Highly recommended!",
    name: "Sarah Johnson",
    role: "Homeowner",
    avatar: "/assets/img/mzee.webp"
  },
  {
    quote: "The team at Ma'Babu Decorations is incredibly talented and professional. They understood our style and brought our vision to life perfectly.",
    name: "Michael Gough",
    role: "Business Owner",
    avatar: "/assets/img/mzee2.jpeg"
  },
  {
    quote: "Outstanding service and beautiful work! Ma'Babu Decorations made our event space look absolutely stunning. We couldn't be happier.",
    name: "Emily Davis",
    role: "Event Coordinator",
    avatar: "/assets/img/deco.jpg"
  }
];

function Testimonials() {

  const [testimonials, setTestimonials] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/testimonials/active`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) {
            setTestimonials(data);
          } else {
            setTestimonials(FALLBACK_TESTIMONIALS);
          }
        } else {
          setTestimonials(FALLBACK_TESTIMONIALS);
        }
      } catch (error) {
        console.error('Failed to fetch testimonials:', error);
        setTestimonials(FALLBACK_TESTIMONIALS);
      }
    };

    fetchTestimonials();
  }, []);

  useEffect(() => {
    if (testimonials.length === 0) return;
    
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % testimonials.length);
        setTimeout(() => {
          setIsTransitioning(false);
        }, 50);
      }, 500); // Transition duration
    }, 5000); // Change testimonial every 5 seconds

    return () => clearInterval(interval);
  }, [testimonials.length]);

  // Ensure currentIndex is valid
  useEffect(() => {
    if (testimonials.length > 0 && currentIndex >= testimonials.length) {
      setCurrentIndex(0);
    }
  }, [testimonials.length, currentIndex]);

  const currentTestimonial = testimonials.length > 0 && currentIndex < testimonials.length 
    ? testimonials[currentIndex] 
    : null;

  // Don't render if no testimonials
  if (!currentTestimonial || testimonials.length === 0) {
    return null;
  }

  return (
    <section className="testimonials">
      <div className="testimonials-container">
        <h2 className="testimonials-title">What Our Clients Say</h2>
        <div className="testimonials-carousel">
          <figure className={`testimonial-item ${isTransitioning ? 'fade-out' : 'fade-in'}`}>
            <svg
              className="testimonial-icon"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
              viewBox="0 0 18 14"
            >
              <path d="M6 0H2a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4v1a3 3 0 0 1-3 3H2a1 1 0 0 0 0 2h1a5.006 5.006 0 0 0 5-5V2a2 2 0 0 0-2-2Zm10 0h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4v1a3 3 0 0 1-3 3h-1a1 1 0 0 0 0 2h1a5.006 5.006 0 0 0 5-5V2a2 2 0 0 0-2-2Z" />
            </svg>
            <blockquote className="testimonial-quote">
              <p className="testimonial-text">
                "{currentTestimonial.quote}"
              </p>
            </blockquote>
            <figcaption className="testimonial-author">
              <img 
                src={currentTestimonial.avatar} 
                alt={currentTestimonial.name || 'Customer'}
                className="testimonial-avatar"
              />
              <div className="testimonial-info">
                <cite className="testimonial-name">{currentTestimonial.name}</cite>
                <cite className="testimonial-role">{currentTestimonial.role}</cite>
              </div>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

export default Testimonials;

