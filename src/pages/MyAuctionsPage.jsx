import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';

const MyAuctionsPage = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMyAuctions = () => {
    API.get('/user/auctions')
      .then(res => setAuctions(res.data))
      .catch(err => {
        console.error('Failed to load seller auctions:', err);
        setError('Failed to load your auctions.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMyAuctions();
  }, []);

  const handleCloseAuction = async (auctionId) => {
    if (!window.confirm('Are you sure you want to close this auction early?')) return;

    try {
      await API.post(`/auctions/${auctionId}/close`);
      fetchMyAuctions();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to close auction.');
    }
  };

  return (
    <div className="container">
      <div className="profile-layout">
        <aside className="profile-sidebar">
          <ul>
            <li><Link to="/profile"><i className="fas fa-user-circle"></i> Profile Info</Link></li>
            <li><Link to="/my-auctions" className="active"><i className="fas fa-gavel"></i> My Auctions</Link></li>
            <li><Link to="/my-bids"><i className="fas fa-history"></i> My Bids</Link></li>
            <li><Link to="/payments"><i className="fas fa-credit-card"></i> Payments</Link></li>
          </ul>
        </aside>

        <main className="profile-content">
          <h2>
            My Listed Auctions
            <Link to="/create-auction" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '14px' }}>
              + Create New
            </Link>
          </h2>

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>Loading your auctions...</div>
          ) : auctions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <p style={{ color: '#7f8c8d', marginBottom: '15px' }}>You haven't created any auction listings yet.</p>
              <Link to="/create-auction" className="btn btn-primary">List Your First Item</Link>
            </div>
          ) : (
            <table className="auction-table">
              <thead>
                <tr>
                  <th>Item Name</th>
                  <th>Current Bid</th>
                  <th>Highest Bidder</th>
                  <th>Status</th>
                  <th>Ends On</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {auctions.map(item => {
                  const currentPrice = item.current_bid !== null ? item.current_bid : item.starting_bid;
                  const isClosed = item.auction_status === 'CLOSED';
                  return (
                    <tr key={item.item_id}>
                      <td style={{ fontWeight: '600' }}>
                        <Link to={`/auctions/${item.auction_id}`} style={{ color: '#2c3e50' }}>{item.item_name}</Link>
                      </td>
                      <td style={{ color: '#2ecc71', fontWeight: '600' }}>${parseFloat(currentPrice).toFixed(2)}</td>
                      <td>{item.highest_bidder_username || <span style={{ color: '#7f8c8d' }}>No Bids</span>}</td>
                      <td>
                        <span className={`status-badge ${isClosed ? 'status-closed' : 'status-active'}`}>
                          {item.auction_status}
                        </span>
                      </td>
                      <td style={{ fontSize: '13px', color: '#7f8c8d' }}>
                        {item.end_time ? new Date(item.end_time).toLocaleDateString() : 'N/A'}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <Link to={`/auctions/${item.auction_id}`} style={{ color: '#3498db' }}>View</Link>
                          {!isClosed && (
                            <button 
                              onClick={() => handleCloseAuction(item.auction_id)}
                              style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontSize: '14px' }}
                            >
                              Close
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </main>
      </div>
    </div>
  );
};

export default MyAuctionsPage;
