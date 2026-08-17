import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer>
      <div className="container">
        <div className="footer-content">
          <div className="footer-logo">
            <Link to="/" className="logo">Auction<span>Hub</span></Link>
            <p style={{ color: '#bdc3c7', fontSize: '14px', marginTop: '10px' }}>
              Your trusted platform for online auctions. Buy and sell rare items, vintage collectibles, electronics, and fashion securely.
            </p>
            <div className="social-icons">
              <a href="#facebook"><i className="fab fa-facebook-f"></i></a>
              <a href="#twitter"><i className="fab fa-twitter"></i></a>
              <a href="#instagram"><i className="fab fa-instagram"></i></a>
              <a href="#linkedin"><i className="fab fa-linkedin-in"></i></a>
            </div>
          </div>
          <div className="footer-links">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/auctions">Browse Auctions</Link></li>
              <li><Link to="/categories">Categories</Link></li>
              <li><Link to="/register">Create Account</Link></li>
            </ul>
          </div>
          <div className="footer-contact">
            <h4>Contact Us</h4>
            <p><i className="fas fa-envelope"></i> support@auctionhub.com</p>
            <p><i className="fas fa-phone"></i> +1 (800) 555-AUCTION</p>
            <p><i className="fas fa-map-marker-alt"></i> 123 Tech Plaza, Suite 400</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} AuctionHub. All rights reserved. Built with React & Node.js.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
