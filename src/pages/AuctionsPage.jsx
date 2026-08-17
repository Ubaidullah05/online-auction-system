import React, { useState, useEffect } from 'react';
import API from '../services/api';
import AuctionCard from '../components/AuctionCard';

const AuctionsPage = () => {
  const [auctions, setAuctions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/categories')
      .then(res => setCategories(res.data))
      .catch(err => console.error('Failed to load categories:', err));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category !== 'all') params.append('category', category);
    if (sort) params.append('sort', sort);

    API.get(`/auctions?${params.toString()}`)
      .then(res => setAuctions(res.data))
      .catch(err => console.error('Failed to fetch auctions:', err))
      .finally(() => setLoading(false));
  }, [search, category, sort]);

  return (
    <div>
      <div style={{ backgroundColor: '#ecf0f1', padding: '40px 0', marginBottom: '40px' }}>
        <div className="container">
          <h1 style={{ fontSize: '32px', marginBottom: '10px' }}>Browse Auctions</h1>
          <p style={{ color: '#7f8c8d' }}>Explore wide range of items available for active bidding.</p>
        </div>
      </div>

      <div className="container">
        {/* Filter Bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          padding: '20px',
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
          marginBottom: '30px'
        }}>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <label style={{ fontWeight: 600, marginRight: '10px' }}>Category:</label>
              <select 
                value={category} 
                onChange={(e) => setCategory(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: '5px', border: '1px solid #ddd' }}
              >
                <option value="all">All Categories</option>
                {categories.map(cat => (
                  <option key={cat.category_id} value={cat.category_id}>{cat.category_name}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontWeight: 600, marginRight: '10px' }}>Sort By:</label>
              <select 
                value={sort} 
                onChange={(e) => setSort(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: '5px', border: '1px solid #ddd' }}
              >
                <option value="newest">Newest Listed</option>
                <option value="ending_soon">Ending Soon</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="most_bids">Most Bids</option>
              </select>
            </div>
          </div>

          <div style={{ position: 'relative' }}>
            <input 
              type="text" 
              placeholder="Search items..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                padding: '10px 15px',
                paddingRight: '35px',
                borderRadius: '5px',
                border: '1px solid #ddd',
                width: '260px'
              }}
            />
            <i className="fas fa-search" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#7f8c8d' }}></i>
          </div>
        </div>

        {/* Auction List */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>Loading auctions...</div>
        ) : auctions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', backgroundColor: 'white', borderRadius: '8px' }}>
            <h3>No auctions found</h3>
            <p style={{ color: '#7f8c8d', marginTop: '10px' }}>Try adjusting your category filter or search query.</p>
          </div>
        ) : (
          <div className="auction-grid">
            {auctions.map(auction => (
              <AuctionCard key={auction.auction_id} auction={auction} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuctionsPage;
