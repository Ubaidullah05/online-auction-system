import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header>
      <nav className="navbar">
        <div className="container">
          <Link to="/" className="logo">Auction<span>Hub</span></Link>
          <ul className="nav-links">
            <li>
              <NavLink to="/" className={({ isActive }) => isActive ? "active" : ""}>Home</NavLink>
            </li>
            <li>
              <NavLink to="/auctions" className={({ isActive }) => isActive ? "active" : ""}>Auctions</NavLink>
            </li>
            <li>
              <NavLink to="/categories" className={({ isActive }) => isActive ? "active" : ""}>Categories</NavLink>
            </li>

            {user ? (
              <li 
                onMouseEnter={() => setDropdownOpen(true)}
                onMouseLeave={() => setDropdownOpen(false)}
              >
                <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <i className="fas fa-user-circle"></i>
                  <span>{user.username}</span>
                  <i className="fas fa-chevron-down" style={{ fontSize: '12px' }}></i>
                </Link>
                {dropdownOpen && (
                  <ul className="user-dropdown">
                    {user.user_type === 'SELLER' && (
                      <li><Link to="/create-auction">+ Create Auction</Link></li>
                    )}
                    <li><Link to="/my-auctions">My Auctions</Link></li>
                    <li><Link to="/my-bids">My Bids</Link></li>
                    <li><Link to="/payments">Payments</Link></li>
                    <li><Link to="/profile">Profile Info</Link></li>
                    <li><button onClick={handleLogout}>Logout</button></li>
                  </ul>
                )}
              </li>
            ) : (
              <>
                <li>
                  <NavLink to="/login" className={({ isActive }) => isActive ? "active" : ""}>Login</NavLink>
                </li>
                <li>
                  <NavLink to="/register" className={({ isActive }) => isActive ? "active" : ""}>Register</NavLink>
                </li>
              </>
            )}
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
