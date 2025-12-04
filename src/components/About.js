import React from 'react';
import '../styles/About.css';

function About() {
  return (
    <section className="about" id="about">
      <div className="about-container">
        <div className="about-content">
          <h1 className="about-title">
            <span className="about-title-yellow">Art You'll Love.</span>
            <span className="about-title-dark">Experiences You'll Remember.</span>
          </h1>
          <div className="about-separator"></div>
          <p className="about-description">
            Discover and collect unique artworks in Dar es Salaam, Tanzania, that bring beauty and meaning into your space. Unleash your inner artist in our fun, guided painting sessions, perfect for beginners and seasoned creators alike.
          </p>
          <div className="about-buttons">
            <button className="about-button about-button-primary">Buy Artwork</button>
            <button className="about-button about-button-secondary">Book a Session</button>
          </div>
          <div className="about-divider"></div>
          <div className="about-stats">
            <div className="about-stat-item">
              <div className="about-stat-number">500+</div>
              <div className="about-stat-description">Happy clients</div>
            </div>
            <div className="about-stat-item">
              <div className="about-stat-number">1000+</div>
              <div className="about-stat-description">Artworks Created</div>
            </div>
            <div className="about-stat-item">
              <div className="about-stat-number">8+</div>
              <div className="about-stat-description">Years of Excellence</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;

