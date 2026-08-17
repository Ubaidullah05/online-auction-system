import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { user, updateUserProfile } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setEmail(user.email || '');
      setAddress(user.address || '');
      setPhoneNumber(user.phone_number || '');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const res = await API.put('/user/profile', {
        full_name: fullName,
        email,
        address,
        phone_number: phoneNumber
      });
      setMessage(res.data.message || 'Profile updated successfully!');
      if (res.data.user) {
        updateUserProfile(res.data.user);
      }
    } catch (err) {
      console.error('Failed to update profile:', err);
      setError(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return <div className="container" style={{ padding: '80px', textAlign: 'center' }}>Please login to view profile.</div>;

  return (
    <div className="container">
      <div className="profile-layout">
        <aside className="profile-sidebar">
          <ul>
            <li><Link to="/profile" className="active"><i className="fas fa-user-circle"></i> Profile Info</Link></li>
            <li><Link to="/my-auctions"><i className="fas fa-gavel"></i> My Auctions</Link></li>
            <li><Link to="/my-bids"><i className="fas fa-history"></i> My Bids</Link></li>
            <li><Link to="/payments"><i className="fas fa-credit-card"></i> Payments</Link></li>
          </ul>
        </aside>

        <main className="profile-content">
          <h2>Profile Details</h2>

          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit} style={{ maxWidth: '600px' }}>
            <div className="form-group">
              <label>Username</label>
              <input type="text" value={user.username} disabled style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }} />
              <small style={{ color: '#7f8c8d' }}>Username cannot be changed.</small>
            </div>

            <div className="form-group">
              <label>Account Role</label>
              <input type="text" value={user.user_type} disabled style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }} />
            </div>

            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                placeholder="Enter full name" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input 
                type="email" 
                placeholder="Enter email address" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Phone Number</label>
                <input 
                  type="text" 
                  placeholder="e.g. +1 555-0192" 
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Address</label>
                <input 
                  type="text" 
                  placeholder="e.g. 123 Main St, NY" 
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving} style={{ marginTop: '10px' }}>
              {saving ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </form>
        </main>
      </div>
    </div>
  );
};

export default ProfilePage;
