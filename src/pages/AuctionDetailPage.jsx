import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

const AuctionDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [bidAmount, setBidAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const fetchAuctionDetails = () => {
    API.get(`/auctions/${id}`)
      .then(res => {
        setAuction(res.data);
        setBids(res.data.bids || []);
        // Preset default suggested bid: current bid + 10 or starting bid + 10
        const curBid = res.data.current_bid !== null ? res.data.current_bid : res.data.starting_bid;
        setBidAmount((parseFloat(curBid) + 10).toFixed(2));
      })
      .catch(err => {
        console.error('Failed to load auction detail:', err);
        setError('Failed to load auction details.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAuctionDetails();
  }, [id]);

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    setMessage(null);
    setError(null);

    if (!user) {
      setError('Please login to place a bid.');
      return;
    }

    if (user.user_id === auction.seller_id) {
      setError('You cannot bid on your own item!');
      return;
    }

    setSubmitting(true);
    try {
      const res = await API.post(`/auctions/${id}/bids`, { bid_amount: bidAmount });
      setMessage(res.data.message || 'Bid placed successfully!');
      fetchAuctionDetails(); // Reload new highest bid and history
    } catch (err) {
      console.error('Bid error:', err);
      setError(err.response?.data?.error || 'Failed to place bid.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="container" style={{ padding: '80px', textAlign: 'center' }}>Loading auction details...</div>;
  }

  if (!auction) {
    return (
      <div className="container" style={{ padding: '80px', textAlign: 'center' }}>
        <h2>Auction Not Found</h2>
        <p style={{ marginTop: '10px' }}><Link to="/auctions" className="btn btn-primary">Back to Auctions</Link></p>
      </div>
    );
  }

  const currentPrice = auction.current_bid !== null ? auction.current_bid : auction.starting_bid;
  const isEnded = new Date(auction.end_time) <= new Date() || auction.status === 'CLOSED';

  return (
    <div className="container" style={{ marginTop: '40px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '50px', marginBottom: '50px' }}>
        {/* Gallery */}
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
          <img 
            src={auction.image_url || 'https://via.placeholder.com/600x400?text=No+Image'} 
            alt={auction.item_name}
            style={{ width: '100%', borderRadius: '8px', objectFit: 'cover', maxHeight: '450px' }}
            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop'; }}
          />
        </div>

        {/* Info & Bidding */}
        <div>
          <span className="category-tag" style={{ position: 'static', display: 'inline-block', marginBottom: '15px' }}>
            {auction.category_name || 'General'}
          </span>
          <h1 style={{ fontSize: '32px', marginBottom: '15px', color: '#2c3e50' }}>{auction.item_name}</h1>
          
          <div style={{ display: 'flex', gap: '20px', color: '#7f8c8d', fontSize: '14px', marginBottom: '25px' }}>
            <span><i className="fas fa-tag" style={{ color: '#3498db', marginRight: '5px' }}></i> ID: #{auction.auction_id}</span>
            <span><i className="fas fa-user" style={{ color: '#3498db', marginRight: '5px' }}></i> Seller: {auction.seller_username}</span>
            <span><i className="fas fa-clock" style={{ color: '#3498db', marginRight: '5px' }}></i> Ends: {new Date(auction.end_time).toLocaleString()}</span>
          </div>

          <div className="bid-section" style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '15px', borderBottom: '1px solid #ddd' }}>
              <div>
                <span style={{ color: '#7f8c8d', fontSize: '14px', display: 'block' }}>Current Highest Bid</span>
                <span style={{ fontSize: '36px', fontWeight: '700', color: '#2ecc71' }}>${parseFloat(currentPrice).toFixed(2)}</span>
              </div>
              <div>
                <span style={{ color: '#7f8c8d', fontSize: '14px', display: 'block' }}>Starting Price</span>
                <span style={{ fontSize: '18px', fontWeight: '600' }}>${parseFloat(auction.starting_bid).toFixed(2)}</span>
              </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}
            {message && <div className="alert alert-success">{message}</div>}

            {isEnded ? (
              <div className="alert alert-danger" style={{ textAlign: 'center', fontWeight: '600' }}>
                This auction has ended. {auction.highest_bidder_username ? `Won by ${auction.highest_bidder_username} for $${parseFloat(currentPrice).toFixed(2)}!` : 'No bids placed.'}
              </div>
            ) : user ? (
              user.user_id === auction.seller_id ? (
                <div className="alert alert-danger">You are the seller of this auction. You cannot place bids on your own item.</div>
              ) : (
                <form onSubmit={handlePlaceBid} style={{ display: 'flex', gap: '15px' }}>
                  <input 
                    type="number" 
                    step="0.01"
                    min={parseFloat(currentPrice) + 0.01}
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    placeholder="Enter bid amount ($)"
                    required
                    style={{ flex: 1, padding: '12px 15px', border: '1px solid #ddd', borderRadius: '5px', fontSize: '16px' }}
                  />
                  <button type="submit" className="btn btn-secondary" disabled={submitting} style={{ flex: 1 }}>
                    {submitting ? 'Placing Bid...' : 'Place Bid Now'}
                  </button>
                </form>
              )
            ) : (
              <div style={{ textAlign: 'center', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                <p>Want to place a bid?</p>
                <Link to="/login" className="btn btn-primary" style={{ marginTop: '10px' }}>Login to Bid</Link>
              </div>
            )}
          </div>

          <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px' }}>
            <h4 style={{ marginBottom: '8px', color: '#2c3e50' }}>Seller Guarantee & Policy</h4>
            <p style={{ color: '#7f8c8d', fontSize: '14px' }}>
              All bids are binding. Seller guarantees condition as described in listing. Buyer protection applied upon payment completion.
            </p>
          </div>
        </div>
      </div>

      {/* Description & Bid History */}
      <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', marginBottom: '60px' }}>
        <h3 style={{ marginBottom: '15px', fontSize: '22px' }}>Item Description</h3>
        <p style={{ color: '#555', lineHeight: '1.8', whiteSpace: 'pre-line', marginBottom: '40px' }}>
          {auction.item_description || 'No detailed description provided by seller.'}
        </p>

        <h3 style={{ marginBottom: '20px', fontSize: '22px' }}>Bid History ({bids.length})</h3>
        {bids.length === 0 ? (
          <p style={{ color: '#7f8c8d' }}>No bids placed yet. Be the first to place a bid!</p>
        ) : (
          <table className="auction-table">
            <thead>
              <tr>
                <th>Bidder</th>
                <th>Bid Amount</th>
                <th>Bid Time</th>
              </tr>
            </thead>
            <tbody>
              {bids.map((bid, idx) => (
                <tr key={bid.bid_id || idx}>
                  <td style={{ fontWeight: idx === 0 ? '700' : '400' }}>
                    {bid.bidder_username} {idx === 0 && <span className="status-badge status-active" style={{ marginLeft: '10px' }}>Highest Bidder</span>}
                  </td>
                  <td style={{ fontWeight: '600', color: '#2ecc71' }}>${parseFloat(bid.bid_amount).toFixed(2)}</td>
                  <td style={{ color: '#7f8c8d', fontSize: '14px' }}>{new Date(bid.bid_time).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AuctionDetailPage;
