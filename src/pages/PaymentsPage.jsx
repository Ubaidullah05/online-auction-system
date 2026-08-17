import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';

const PaymentsPage = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [message, setMessage] = useState(null);

  const fetchPayments = () => {
    API.get('/payments')
      .then(res => setPayments(res.data))
      .catch(err => console.error('Failed to load payments:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handlePayNow = async (paymentId) => {
    setProcessingId(paymentId);
    setMessage(null);
    try {
      const res = await API.post(`/payments/${paymentId}/process`);
      setMessage(res.data.message || 'Payment completed successfully!');
      fetchPayments();
    } catch (err) {
      alert(err.response?.data?.error || 'Payment failed.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="container">
      <div className="profile-layout">
        <aside className="profile-sidebar">
          <ul>
            <li><Link to="/profile"><i className="fas fa-user-circle"></i> Profile Info</Link></li>
            <li><Link to="/my-auctions"><i className="fas fa-gavel"></i> My Auctions</Link></li>
            <li><Link to="/my-bids"><i className="fas fa-history"></i> My Bids</Link></li>
            <li><Link to="/payments" className="active"><i className="fas fa-credit-card"></i> Payments</Link></li>
          </ul>
        </aside>

        <main className="profile-content">
          <h2>Payment Transactions</h2>

          {message && <div className="alert alert-success">{message}</div>}

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>Loading payment records...</div>
          ) : payments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <p style={{ color: '#7f8c8d' }}>No payment records found.</p>
            </div>
          ) : (
            <table className="auction-table">
              <thead>
                <tr>
                  <th>Auction Item</th>
                  <th>Role</th>
                  <th>Amount</th>
                  <th>Buyer / Seller</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(pay => (
                  <tr key={pay.payment_id}>
                    <td style={{ fontWeight: '600' }}>
                      <Link to={`/auctions/${pay.auction_id}`} style={{ color: '#2c3e50' }}>{pay.item_name}</Link>
                    </td>
                    <td>
                      <span className="status-badge" style={{ backgroundColor: pay.user_role === 'BUYER' ? '#eaf2f8' : '#fef9e7', color: '#2c3e50' }}>
                        {pay.user_role}
                      </span>
                    </td>
                    <td style={{ fontWeight: '600', color: '#2ecc71' }}>${parseFloat(pay.amount).toFixed(2)}</td>
                    <td>{pay.user_role === 'BUYER' ? `Seller: ${pay.seller_username}` : `Buyer: ${pay.buyer_username}`}</td>
                    <td>
                      <span className={`status-badge ${pay.status === 'COMPLETED' ? 'status-completed' : 'status-pending'}`}>
                        {pay.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '13px', color: '#7f8c8d' }}>
                      {new Date(pay.payment_date).toLocaleDateString()}
                    </td>
                    <td>
                      {pay.user_role === 'BUYER' && pay.status === 'PENDING' ? (
                        <button 
                          onClick={() => handlePayNow(pay.payment_id)}
                          className="btn btn-secondary"
                          disabled={processingId === pay.payment_id}
                          style={{ padding: '6px 14px', fontSize: '12px' }}
                        >
                          {processingId === pay.payment_id ? 'Processing...' : 'Pay Now'}
                        </button>
                      ) : (
                        <span style={{ color: '#7f8c8d', fontSize: '13px' }}>N/A</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </main>
      </div>
    </div>
  );
};

export default PaymentsPage;
