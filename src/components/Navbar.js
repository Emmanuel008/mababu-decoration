import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../styles/Navbar.css';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleAboutClick = (e) => {
    e.preventDefault();
    setIsMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const aboutSection = document.getElementById('about');
        if (aboutSection) {
          aboutSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      const aboutSection = document.getElementById('about');
      if (aboutSection) {
        aboutSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleServicesClick = (e) => {
    e.preventDefault();
    setIsMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const servicesSection = document.getElementById('services');
        if (servicesSection) {
          servicesSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      const servicesSection = document.getElementById('services');
      if (servicesSection) {
        servicesSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleContactClick = () => {
    setIsMenuOpen(false);
    navigate('/contact');
  };

  const handleGalleryClick = () => {
    setIsMenuOpen(false);
    navigate('/gallery');
  };

  const handleLinkClick = () => {
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" onClick={handleLinkClick}>
          <img src="/assets/img/logo.jpeg" alt="Nias Nyalada Logo" className="navbar-logo" />
        </Link>
      </div>
      
      <button className="navbar-toggle" onClick={toggleMenu} aria-label="Toggle menu">
        <span className={`navbar-toggle-icon ${isMenuOpen ? 'open' : ''}`}>
          <span></span>
          <span></span>
          <span></span>
        </span>
      </button>
      
      <div className={`navbar-links ${isMenuOpen ? 'open' : ''}`}>
        <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`} onClick={handleLinkClick}>Home</Link>
        <a href="#about" className="nav-link" onClick={handleAboutClick}>About</a>
        <a href="#services" className="nav-link" onClick={handleServicesClick}>Services</a>
        <Link to="/gallery" className={`nav-link ${isActive('/gallery') ? 'active' : ''}`} onClick={handleGalleryClick}>Gallery</Link>
        <button className="cta-button-mobile" onClick={handleContactClick}>Contact us</button>
      </div>
      
      <button className="cta-button" onClick={handleContactClick}>Contact us</button>
    </nav>
  );
}

export default Navbar;

