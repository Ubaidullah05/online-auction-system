import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';

const MyBidsPage = () => {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    API.get('/user/bids')
      .then(res => setBids(res.data))
      .catch(err => {
        console.error('Failed to load bidder history:', err);
        setError('Failed to load your bids.');
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container">
      <div className="profile-layout">
        <aside className="profile-sidebar">
          <ul>
            <li><Link to="/profile"><i className="fas fa-user-circle"></i> Profile Info</Link></li>
            <li><Link to="/my-auctions"><i className="fas fa-gavel"></i> My Auctions</Link></li>
            <li><Link to="/my-bids" className="active"><i className="fas fa-history"></i> My Bids</Link></li>
            <li><Link to="/payments"><i className="fas fa-credit-card"></i> Payments</Link></li>
          </ul>
        </aside>

        <main className="profile-content">
          <h2>My Bidding History</h2>

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>Loading your bids...</div>
          ) : bids.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <p style={{ color: '#7f8c8d', marginBottom: '15px' }}>You haven't placed any bids yet.</p>
              <Link to="/auctions" className="btn btn-primary">Browse Active Auctions</Link>
            </div>
          ) : (
            <table className="auction-table">
              <thead>
                <tr>
                  <th>Auction Item</th>
                  <th>Your Bid</th>
                  <th>Auction Current Price</th>
                  <th>Status</th>
                  <th>Bid Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bids.map(bid => {
                  const isWinning = bid.is_highest_bidder === 1;
                  const isClosed = bid.auction_status === 'CLOSED';
                  return (
                    <tr key={bid.bid_id}>
                      <td style={{ fontWeight: '600' }}>
                        <Link to={`/auctions/${bid.auction_id}`} style={{ color: '#2c3e50' }}>{bid.item_name}</Link>
                      </td>
                      <td style={{ fontWeight: '600', color: '#3498db' }}>${parseFloat(bid.bid_amount).toFixed(2)}</td>
                      <td style={{ fontWeight: '600', color: '#2ecc71' }}>${parseFloat(bid.auction_current_bid).toFixed(2)}</td>
                      <td>
                        {isClosed ? (
                          isWinning ? (
                            <span className="status-badge status-completed">Won Auction</span>
                          ) : (
                            <span className="status-badge status-closed">Auction Closed</span>
                          )
                        ) : isWinning ? (
                          <span className="status-badge status-active">Highest Bidder</span>
                        ) : (
                          <span className="status-badge status-closed" style={{ backgroundColor: '#ffebe6', color: '#bf2600' }}>Outbid</span>
                        )}
                      </td>
                      <td style={{ fontSize: '13px', color: '#7f8c8d' }}>
                        {new Date(bid.bid_time).toLocaleString()}
                      </td>
                      <td>
                        <Link to={`/auctions/${bid.auction_id}`} style={{ color: '#3498db', fontSize: '14px' }}>View</Link>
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

export default MyBidsPage;
