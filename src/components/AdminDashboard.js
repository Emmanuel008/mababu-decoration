import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import '../styles/AdminDashboard.css';

const API_BASE_URL = 'http://localhost:8080/api';

function AdminDashboard() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('gallery');
  const [galleryImages, setGalleryImages] = useState([]);
  const [heroImages, setHeroImages] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [galleryForm, setGalleryForm] = useState({
    file: null
  });
  const [heroForm, setHeroForm] = useState({
    file: null,
    displayOrder: 0,
    isActive: true
  });
  const [testimonialForm, setTestimonialForm] = useState({
    quote: '',
    name: '',
    role: '',
    file: null,
    isActive: true
  });
  const [editingId, setEditingId] = useState(null);

  // Process chart data
  const chartData = useMemo(() => {
    // Combine all items with their dates
    const allItems = [
      ...heroImages.map(item => ({ type: 'Hero', date: item.createdAt })),
      ...galleryImages.map(item => ({ type: 'Gallery', date: item.createdAt })),
      ...testimonials.map(item => ({ type: 'Testimonial', date: item.createdAt }))
    ];

    // Sort by date
    allItems.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateA - dateB;
    });

    // Group by date and calculate cumulative counts
    const dateMap = new Map();
    let heroCount = 0;
    let galleryCount = 0;
    let testimonialCount = 0;

    allItems.forEach(item => {
      const date = new Date(item.date);
      const dateKey = date.toISOString().split('T')[0]; // YYYY-MM-DD format
      
      if (!dateMap.has(dateKey)) {
        dateMap.set(dateKey, { date: dateKey, Hero: heroCount, Gallery: galleryCount, Testimonial: testimonialCount });
      }

      if (item.type === 'Hero') heroCount++;
      if (item.type === 'Gallery') galleryCount++;
      if (item.type === 'Testimonial') testimonialCount++;

      const entry = dateMap.get(dateKey);
      entry.Hero = heroCount;
      entry.Gallery = galleryCount;
      entry.Testimonial = testimonialCount;
    });

    // Convert to array and format dates
    const data = Array.from(dateMap.values()).map(item => ({
      ...item,
      date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }));

    // If no data, return at least one point with current counts
    if (data.length === 0) {
      return [{
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        Hero: heroImages.length,
        Gallery: galleryImages.length,
        Testimonial: testimonials.length
      }];
    }

    return data;
  }, [heroImages, galleryImages, testimonials]);

  const fetchGalleryImages = useCallback(async () => {
    try {
      setFetching(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/gallery`);
      if (response.ok) {
        const data = await response.json();
        setGalleryImages(data || []);
      } else {
        throw new Error('Failed to fetch gallery images');
      }
    } catch (err) {
      setError('Failed to fetch gallery images. Make sure the backend is running.');
      console.error(err);
    } finally {
      setFetching(false);
    }
  }, []);

  const fetchHeroImages = useCallback(async () => {
    try {
      setFetching(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/hero`);
      if (response.ok) {
        const data = await response.json();
        setHeroImages(data || []);
      } else {
        throw new Error('Failed to fetch hero images');
      }
    } catch (err) {
      setError('Failed to fetch hero images. Make sure the backend is running.');
      console.error(err);
    } finally {
      setFetching(false);
    }
  }, []);

  const fetchTestimonials = useCallback(async () => {
    try {
      setFetching(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/testimonials`);
      if (response.ok) {
        const data = await response.json();
        setTestimonials(data || []);
      } else {
        throw new Error('Failed to fetch testimonials');
      }
    } catch (err) {
      setError('Failed to fetch testimonials. Make sure the backend is running.');
      console.error(err);
    } finally {
      setFetching(false);
    }
  }, []);

  // Fetch data on component mount
  useEffect(() => {
    fetchGalleryImages();
    fetchHeroImages();
    fetchTestimonials();
  }, [fetchGalleryImages, fetchHeroImages, fetchTestimonials]);

  // Auto-hide success/error messages
  useEffect(() => {
    if (success || error) {
      const timer = setTimeout(() => {
        setSuccess(null);
        setError(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [success, error]);

  const handleGallerySubmit = async (e) => {
    e.preventDefault();
    if (!galleryForm.file && !editingId) {
      setError('Please select an image file');
      return;
    }

    try {
      setLoading(true);
      
      if (editingId) {
        // For updates, we still need to handle file upload if a new file is selected
        const formData = new FormData();
        if (galleryForm.file) {
          formData.append('file', galleryForm.file);
        }

        const response = await fetch(`${API_BASE_URL}/gallery/${editingId}`, {
          method: 'PUT',
          body: formData,
        });

        if (response.ok) {
          await fetchGalleryImages();
          setGalleryForm({ file: null });
          setEditingId(null);
          setShowAddForm(false);
          setError(null);
          setSuccess('Gallery image updated successfully!');
        } else {
          setError('Failed to update gallery image');
        }
      } else {
        // For new uploads
        const formData = new FormData();
        formData.append('file', galleryForm.file);

        const response = await fetch(`${API_BASE_URL}/gallery`, {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          await fetchGalleryImages();
          setGalleryForm({ file: null });
          setEditingId(null);
          setShowAddForm(false);
          setError(null);
          setSuccess('Gallery image added successfully!');
        } else {
          setError('Failed to save gallery image');
        }
      }
    } catch (err) {
      setError('Failed to save gallery image');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleHeroSubmit = async (e) => {
    e.preventDefault();
    if (!heroForm.file && !editingId) {
      setError('Please select an image file');
      return;
    }

    try {
      setLoading(true);
      
      if (editingId) {
        // For updates
        const formData = new FormData();
        if (heroForm.file) {
          formData.append('file', heroForm.file);
        }
        formData.append('displayOrder', heroForm.displayOrder);
        formData.append('isActive', heroForm.isActive);

        const response = await fetch(`${API_BASE_URL}/hero/${editingId}`, {
          method: 'PUT',
          body: formData,
        });

        if (response.ok) {
          await fetchHeroImages();
          setHeroForm({ file: null, displayOrder: 0, isActive: true });
          setEditingId(null);
          setShowAddForm(false);
          setError(null);
          setSuccess('Hero image updated successfully!');
        } else {
          setError('Failed to update hero image');
        }
      } else {
        // For new uploads
        const formData = new FormData();
        formData.append('file', heroForm.file);
        formData.append('displayOrder', heroForm.displayOrder);
        formData.append('isActive', heroForm.isActive);

        const response = await fetch(`${API_BASE_URL}/hero`, {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          await fetchHeroImages();
          setHeroForm({ file: null, displayOrder: 0, isActive: true });
          setEditingId(null);
          setShowAddForm(false);
          setError(null);
          setSuccess('Hero image added successfully!');
        } else {
          setError('Failed to save hero image');
        }
      }
    } catch (err) {
      setError('Failed to save hero image');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item, type) => {
    if (type === 'gallery') {
      setGalleryForm({
        file: null
      });
      setEditingId(item.id);
      setShowAddForm(true);
    } else if (type === 'hero') {
      setHeroForm({
        file: null,
        displayOrder: item.displayOrder,
        isActive: item.isActive
      });
      setEditingId(item.id);
      setShowAddForm(true);
    } else if (type === 'testimonials') {
      setTestimonialForm({
        quote: item.quote,
        name: item.name,
        role: item.role,
        file: null,
        isActive: item.isActive
      });
      setEditingId(item.id);
      setShowAddForm(true);
    }
  };

  const handleDelete = async (id, type) => {
    if (!window.confirm('Are you sure you want to delete this image?')) {
      return;
    }

    try {
      setLoading(true);
      const endpoint = type === 'gallery' ? 'gallery' : 'hero';
      const response = await fetch(`${API_BASE_URL}/${endpoint}/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        if (type === 'gallery') {
          await fetchGalleryImages();
        } else if (type === 'hero') {
          await fetchHeroImages();
        } else if (type === 'testimonials') {
          await fetchTestimonials();
        }
        setError(null);
        setSuccess('Item deleted successfully!');
      } else {
        setError('Failed to delete item');
      }
    } catch (err) {
      setError('Failed to delete image');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTestimonialSubmit = async (e) => {
    e.preventDefault();
    if (!testimonialForm.file && !editingId) {
      setError('Please select an avatar image file');
      return;
    }

    try {
      setLoading(true);
      
      const formData = new FormData();
      if (testimonialForm.file) {
        formData.append('file', testimonialForm.file);
      }
      formData.append('quote', testimonialForm.quote);
      formData.append('name', testimonialForm.name);
      formData.append('role', testimonialForm.role);
      formData.append('isActive', testimonialForm.isActive);

      const url = editingId 
        ? `${API_BASE_URL}/testimonials/${editingId}`
        : `${API_BASE_URL}/testimonials`;
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        body: formData,
      });

      if (response.ok) {
        await fetchTestimonials();
        setTestimonialForm({ 
          quote: '', 
          name: '', 
          role: '', 
          file: null, 
          isActive: true 
        });
        setEditingId(null);
        setShowAddForm(false);
        setError(null);
        setSuccess(editingId ? 'Testimonial updated successfully!' : 'Testimonial added successfully!');
      } else {
        const errorData = await response.json().catch(() => ({}));
        setError(errorData.message || 'Failed to save testimonial');
      }
    } catch (err) {
      setError('Failed to save testimonial');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setGalleryForm({ file: null });
    setHeroForm({ 
      file: null, 
      displayOrder: 0, 
      isActive: true 
    });
    setTestimonialForm({ 
      quote: '', 
      name: '', 
      role: '', 
      file: null, 
      isActive: true 
    });
    setEditingId(null);
    setShowAddForm(false);
  };

  const handleAddClick = () => {
    handleCancel();
    setShowAddForm(true);
  };

  const getCurrentData = () => {
    switch (activeSection) {
      case 'gallery':
        return { data: galleryImages || [], title: 'Gallery Management', name: 'Gallery' };
      case 'hero':
        return { data: heroImages || [], title: 'Hero Images Management', name: 'Hero Images' };
      case 'testimonials':
        return { data: testimonials || [], title: 'Testimonials Management', name: 'Testimonials' };
      default:
        return { data: [], title: 'Dashboard', name: 'Items' };
    }
  };

  const { data: currentData, title: sectionTitle, name: sectionName } = getCurrentData();

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <img src="/assets/img/logo.jpeg" alt="Ma'Babu Decorations Logo" className="sidebar-logo-img" />
          </div>
        </div>
        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeSection === 'dashboard' ? 'active' : ''}`}
            onClick={() => {
              setActiveSection('dashboard');
              setShowAddForm(false);
              handleCancel();
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Dashboard</span>
          </button>
          <button 
            className={`nav-item ${activeSection === 'gallery' ? 'active' : ''}`}
            onClick={() => {
              setActiveSection('gallery');
              setShowAddForm(false);
              handleCancel();
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Gallery</span>
          </button>
          <button 
            className={`nav-item ${activeSection === 'hero' ? 'active' : ''}`}
            onClick={() => {
              setActiveSection('hero');
              setShowAddForm(false);
              handleCancel();
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 19.5C4 18.837 4.26339 18.2011 4.73223 17.7322C5.20107 17.2634 5.83696 17 6.5 17H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M17 21L20 18L17 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M6.5 17C5.83696 17 5.20107 16.7366 4.73223 16.2678C4.26339 15.7989 4 15.163 4 14.5V6.5C4 5.83696 4.26339 5.20107 4.73223 4.73223C5.20107 4.26339 5.83696 4 6.5 4H14.5C15.163 4 15.7989 4.26339 16.2678 4.73223C16.7366 5.20107 17 5.83696 17 6.5V14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Hero Images</span>
          </button>
          <button 
            className={`nav-item ${activeSection === 'testimonials' ? 'active' : ''}`}
            onClick={() => {
              setActiveSection('testimonials');
              setShowAddForm(false);
              handleCancel();
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Testimonials</span>
          </button>
          <button className="nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Users</span>
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="admin-main">
        {/* Top Header */}
        <div className="admin-top-header">
          <button className="back-button" onClick={() => navigate('/')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back to Dashboard
          </button>
          <h1 className="page-title">{activeSection === 'dashboard' ? 'Dashboard' : sectionTitle}</h1>
        </div>

        {/* Messages */}
        {error && (
          <div className="admin-error">
            <span>⚠️</span> {error}
          </div>
        )}

        {success && (
          <div className="admin-success">
            <span>✓</span> {success}
          </div>
        )}

        {/* Content Card */}
        <div className="admin-content-card">
          {activeSection !== 'dashboard' && (
            <div className="content-header">
              <h2 className="content-title">
                | All {sectionName} ({currentData.length})
              </h2>
              <button className="add-button" onClick={handleAddClick}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 5V19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Add {sectionName}
              </button>
            </div>
          )}

          {/* Modal Popup for Add/Edit Form */}
          {showAddForm && activeSection !== 'dashboard' && (
            <div className="admin-modal-overlay" onClick={handleCancel}>
              <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                <div className="admin-modal-header">
                  <h3>{editingId ? 'Edit' : 'Add'} {sectionName}</h3>
                  <button className="admin-modal-close" onClick={handleCancel}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
                <div className="admin-modal-body">
              {activeSection === 'gallery' ? (
                <form onSubmit={handleGallerySubmit} className="admin-form" encType="multipart/form-data">
                  <div className="form-group">
                    <label>Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setGalleryForm({ ...galleryForm, file: e.target.files[0] })}
                      required={!editingId}
                    />
                    {editingId && <p className="form-hint">Leave empty to keep current image</p>}
                  </div>
                  <div className="form-actions">
                    <button type="submit" disabled={loading}>
                      {editingId ? 'Update' : 'Add'} Image
                    </button>
                    <button type="button" onClick={handleCancel}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : activeSection === 'hero' ? (
                <form onSubmit={handleHeroSubmit} className="admin-form" encType="multipart/form-data">
                  <div className="form-group">
                    <label>Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setHeroForm({ ...heroForm, file: e.target.files[0] })}
                      required={!editingId}
                    />
                    {editingId && <p className="form-hint">Leave empty to keep current image</p>}
                  </div>
                  <div className="form-group">
                    <label>Display Order</label>
                    <input
                      type="number"
                      value={heroForm.displayOrder}
                      onChange={(e) => setHeroForm({ ...heroForm, displayOrder: parseInt(e.target.value) || 0 })}
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>
                      <input
                        type="checkbox"
                        checked={heroForm.isActive}
                        onChange={(e) => setHeroForm({ ...heroForm, isActive: e.target.checked })}
                      />
                      Active
                    </label>
                  </div>
                  <div className="form-actions">
                    <button type="submit" disabled={loading}>
                      {editingId ? 'Update' : 'Add'} Image
                    </button>
                    <button type="button" onClick={handleCancel}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleTestimonialSubmit} className="admin-form" encType="multipart/form-data">
                  <div className="form-group">
                    <label>Quote</label>
                    <textarea
                      value={testimonialForm.quote}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, quote: e.target.value })}
                      required
                      rows="4"
                      placeholder="Customer testimonial quote..."
                    />
                  </div>
                  <div className="form-group">
                    <label>Name</label>
                    <input
                      type="text"
                      value={testimonialForm.name}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value })}
                      required
                      placeholder="Customer Name"
                    />
                  </div>
                  <div className="form-group">
                    <label>Role</label>
                    <input
                      type="text"
                      value={testimonialForm.role}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, role: e.target.value })}
                      required
                      placeholder="Customer Role (e.g., Homeowner, Business Owner)"
                    />
                  </div>
                  <div className="form-group">
                    <label>Avatar Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, file: e.target.files[0] })}
                      required={!editingId}
                    />
                    {editingId && <p className="form-hint">Leave empty to keep current avatar</p>}
                  </div>
                  <div className="form-group">
                    <label>
                      <input
                        type="checkbox"
                        checked={testimonialForm.isActive}
                        onChange={(e) => setTestimonialForm({ ...testimonialForm, isActive: e.target.checked })}
                      />
                      Active
                    </label>
                  </div>
                  <div className="form-actions">
                    <button type="submit" disabled={loading}>
                      {editingId ? 'Update' : 'Add'} Testimonial
                    </button>
                    <button type="button" onClick={handleCancel}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}
                </div>
              </div>
            </div>
          )}

          {/* Dashboard View */}
          {activeSection === 'dashboard' ? (
            <>
              <div className="dashboard-stats">
                <div className="stat-card">
                  <div className="stat-icon hero-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M4 19.5C4 18.837 4.26339 18.2011 4.73223 17.7322C5.20107 17.2634 5.83696 17 6.5 17H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M17 21L20 18L17 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M6.5 17C5.83696 17 5.20107 16.7366 4.73223 16.2678C4.26339 15.7989 4 15.163 4 14.5V6.5C4 5.83696 4.26339 5.20107 4.73223 4.73223C5.20107 4.26339 5.83696 4 6.5 4H14.5C15.163 4 15.7989 4.26339 16.2678 4.73223C16.7366 5.20107 17 5.83696 17 6.5V14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div className="stat-content">
                    <h3 className="stat-number">{heroImages.length}</h3>
                    <p className="stat-label">Hero Images</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon gallery-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div className="stat-content">
                    <h3 className="stat-number">{galleryImages.length}</h3>
                    <p className="stat-label">Gallery Images</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon testimonials-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div className="stat-content">
                    <h3 className="stat-number">{testimonials.length}</h3>
                    <p className="stat-label">Testimonials</p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Empty State or Grid */}
              {fetching ? (
                <div className="admin-loading-state">
                  <p>Loading...</p>
                </div>
              ) : currentData.length === 0 ? (
                <div className="admin-empty-state">
                  <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="#ccc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M14 2V8H20" stroke="#ccc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <p>No {sectionName.toLowerCase()} uploaded yet. Create your first {sectionName.toLowerCase()} above!</p>
                </div>
              ) : (
            <div className="admin-list">
              {currentData.map((item) => (
                <div key={item.id} className="admin-list-item">
                  <div className="admin-list-item-content">
                    {activeSection === 'testimonials' ? (
                      <>
                        <div className="admin-list-item-main">
                          <div className="admin-list-item-image">
                            {item.avatar && (
                              <img src={item.avatar} alt={item.name || 'Avatar'} className="list-avatar" />
                            )}
                          </div>
                          <div className="admin-list-item-info">
                            <h3 className="admin-list-item-title">{item.name || 'Unknown'}</h3>
                            {item.role && <p className="admin-list-item-subtitle">{item.role}</p>}
                            {item.quote && <p className="admin-list-item-description">"{item.quote}"</p>}
                          </div>
                        </div>
                        <div className="admin-list-item-meta">
                          <span className={`status-badge ${item.isActive ? 'active' : 'inactive'}`}>
                            {item.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="admin-list-item-main">
                          <div className="admin-list-item-image">
                            {item.imageUrl && (
                              <img
                                src={item.imageUrl}
                                alt={activeSection === 'hero' ? 'Hero item' : `Gallery item ${item.id}`}
                                className="list-image"
                              />
                            )}
                          </div>
                          <div className="admin-list-item-info">
                            {activeSection === 'hero' && (
                              <>
                                <div className="admin-list-item-meta-inline">
                                  <span>Display Order: {item.displayOrder || 0}</span>
                                  <span className={`status-badge ${item.isActive ? 'active' : 'inactive'}`}>
                                    {item.isActive ? 'Active' : 'Inactive'}
                                  </span>
                                </div>
                              </>
                            )}
                            {activeSection === 'gallery' && (
                              <p className="admin-list-item-id">ID: {item.id}</p>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="admin-list-item-actions">
                    <button onClick={() => handleEdit(item, activeSection)} className="list-action-btn edit-btn">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(item.id, activeSection)} className="list-action-btn delete-btn">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
              )}
            </>
          )}
        </div>

        {/* Trends Chart - Full Width */}
        {activeSection === 'dashboard' && (
          <div className="dashboard-chart-container">
            <h3 className="chart-title">Content Trends Over Time</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis 
                  dataKey="date" 
                  stroke="#666"
                  style={{ fontSize: '0.75rem' }}
                />
                <YAxis 
                  stroke="#666"
                  style={{ fontSize: '0.75rem' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #e0e0e0',
                    borderRadius: '6px',
                    fontSize: '0.85rem'
                  }}
                />
                <Legend 
                  wrapperStyle={{ fontSize: '0.85rem', paddingTop: '1rem' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="Hero" 
                  stroke="#667eea" 
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="Gallery" 
                  stroke="#f5576c" 
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="Testimonial" 
                  stroke="#00f2fe" 
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
