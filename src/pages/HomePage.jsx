import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import AuctionCard from '../components/AuctionCard';

const HomePage = () => {
  const [featuredAuctions, setFeaturedAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/auctions?status=ACTIVE')
      .then(res => {
        setFeaturedAuctions(res.data.slice(0, 6));
      })
      .catch(err => console.error('Failed to load auctions:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <h1>Find Unique & Valuable Items</h1>
          <p>Bid on thousands of unique collectibles, vintage gear, electronics, and rare finds in real-time online auctions.</p>
          <div className="hero-btns">
            <Link to="/auctions" className="btn btn-primary">Browse Auctions</Link>
            <Link to="/register" className="btn btn-secondary">Start Selling</Link>
          </div>
        </div>
      </section>

      {/* Featured Auctions */}
      <section className="featured-auctions">
        <div className="container">
          <h2 className="section-title">Featured Auctions</h2>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>Loading active auctions...</div>
          ) : (
            <div className="auction-grid">
              {featuredAuctions.map(auction => (
                <AuctionCard key={auction.auction_id} auction={auction} />
              ))}
            </div>
          )}
          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <Link to="/auctions" className="btn btn-outline">View All Auctions</Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <div className="steps-grid">
            <div className="step">
              <i className="fas fa-user-plus"></i>
              <h3>1. Create Account</h3>
              <p>Sign up in seconds as a bidder or seller to access thousands of active auctions.</p>
            </div>
            <div className="step">
              <i className="fas fa-search-dollar"></i>
              <h3>2. Find & Bid</h3>
              <p>Explore items by category, place competitive bids, and track items in real time.</p>
            </div>
            <div className="step">
              <i className="fas fa-trophy"></i>
              <h3>3. Win & Pay</h3>
              <p>Be the highest bidder when the timer ends to win the item and pay securely online.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
