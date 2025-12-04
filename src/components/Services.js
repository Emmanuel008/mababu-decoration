import React from 'react';
import '../styles/Services.css';

function Services() {
  const services = [
    {
      title: 'Paint and Sip Events',
      description: 'Join our popular paint-and-sip events where you can unleash your creativity while enjoying refreshments in a relaxed, social atmosphere.',
      image: '/assets/img/mzee.webp' // Placeholder - you can replace with actual image
    },
    {
      title: 'Custom Art Commissions',
      description: 'Commission a unique piece of art tailored to your preferences. Our talented artists can create portraits, landscapes, abstracts, and more.',
      image: '/assets/img/mzee.webp' // Placeholder - you can replace with actual image
    },
    {
      title: 'Art Supplies',
      description: 'We offer a curated selection of high-quality art supplies for artists of all levels. From paints and brushes to canvases and more.',
      image: '/assets/img/mzee.webp' // Placeholder - you can replace with actual image
    },
    {
      title: 'Buy Paintings',
      description: 'Discover and purchase original artwork created by our talented artists. From contemporary pieces to traditional styles, find the perfect addition to your collection.',
      image: '/assets/img/mzee.webp' // Placeholder - you can replace with actual image
    }
  ];

  return (
    <section id="services" className="services">
      <div className="services-container">
        <div className="services-header">
          <h2 className="services-title">Our Services</h2>
          <div className="services-underline"></div>
          <p className="services-description">
            Discover our comprehensive range of artistic services designed to inspire creativity and bring your artistic vision to life.
          </p>
        </div>
        <div className="services-grid">
          {services.map((service, index) => (
            <div key={index} className="service-card">
              <div className="service-image">
                <img src={service.image} alt={service.title} />
              </div>
              <div className="service-content">
                <h3 className="service-title">{service.title}</h3>
                <p className="service-description">{service.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Services;

