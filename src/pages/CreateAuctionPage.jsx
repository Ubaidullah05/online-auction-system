import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

const CreateAuctionPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [itemName, setItemName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [startingBid, setStartingBid] = useState('');
  const [endTime, setEndTime] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    API.get('/categories')
      .then(res => {
        setCategories(res.data);
        if (res.data.length > 0) setCategoryId(res.data[0].category_id);
      })
      .catch(err => console.error('Failed to load categories:', err));

    // Preset default end time to 3 days from now formatted for datetime-local
    const defaultEnd = new Date();
    defaultEnd.setDate(defaultEnd.getDate() + 3);
    setEndTime(defaultEnd.toISOString().slice(0, 16));
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);
    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    try {
      const res = await API.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImageUrl(res.data.image_url);
    } catch (err) {
      console.error('Image upload failed:', err);
      setError('Image upload failed. You can paste an image URL instead.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError('You must be logged in as a seller to create an auction.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await API.post('/auctions', {
        item_name: itemName,
        category_id: categoryId,
        starting_bid: startingBid,
        end_time: endTime,
        description,
        image_url: imageUrl
      });

      navigate(`/auctions/${res.data.auction_id}`);
    } catch (err) {
      console.error('Failed to create auction:', err);
      setError(err.response?.data?.error || 'Failed to list item for auction.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-container" style={{ maxWidth: '750px', margin: '40px auto' }}>
        <div className="auth-header">
          <h1>List Item for Auction</h1>
          <p>Fill in item details to launch your auction listing.</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Item Name *</label>
            <input 
              type="text" 
              placeholder="e.g. Vintage Camera, Smart Watch" 
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              required 
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category *</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                {categories.map(cat => (
                  <option key={cat.category_id} value={cat.category_id}>{cat.category_name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Starting Bid ($) *</label>
              <input 
                type="number" 
                step="0.01" 
                placeholder="0.00" 
                value={startingBid}
                onChange={(e) => setStartingBid(e.target.value)}
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label>Auction End Date & Time *</label>
            <input 
              type="datetime-local" 
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required 
            />
          </div>

          <div className="form-group">
            <label>Item Description *</label>
            <textarea 
              rows="5" 
              placeholder="Provide a detailed description of item condition, specifications, and accessories..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            ></textarea>
          </div>

          <div className="form-group">
            <label>Item Image (Upload File or Enter Image URL)</label>
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center', marginBottom: '10px' }}>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload} 
                style={{ display: 'none' }} 
                id="file-input"
              />
              <label htmlFor="file-input" className="btn btn-outline" style={{ cursor: 'pointer', margin: 0 }}>
                <i className="fas fa-upload" style={{ marginRight: '8px' }}></i>
                {uploading ? 'Uploading...' : 'Choose Image File'}
              </label>
              {imageUrl && <span style={{ color: '#2ecc71', fontWeight: 600 }}><i className="fas fa-check-circle"></i> Image attached</span>}
            </div>
            <input 
              type="url" 
              placeholder="Or paste image URL (e.g. https://images.unsplash.com/...)" 
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={submitting || uploading}>
              {submitting ? 'Creating Listing...' : 'List Item Now'}
            </button>
            <button type="button" onClick={() => navigate('/my-auctions')} className="btn btn-outline" style={{ flex: 1 }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateAuctionPage;
