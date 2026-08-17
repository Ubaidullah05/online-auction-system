import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';

const categoryIcons = {
  'Electronics': 'fa-laptop-code',
  'Fashion': 'fa-tshirt',
  'Home & Garden': 'fa-couch',
  'Collectibles': 'fa-gem'
};

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/categories')
      .then(res => setCategories(res.data))
      .catch(err => console.error('Error loading categories:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div style={{ backgroundColor: '#ecf0f1', padding: '40px 0', marginBottom: '40px' }}>
        <div className="container">
          <h1 style={{ fontSize: '32px', marginBottom: '10px' }}>Auction Categories</h1>
          <p style={{ color: '#7f8c8d' }}>Discover items by browsing through our specialized auction categories.</p>
        </div>
      </div>

      <div className="container">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>Loading categories...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '30px', marginBottom: '60px' }}>
            {categories.map(cat => {
              const icon = categoryIcons[cat.category_name] || 'fa-boxes';
              return (
                <div key={cat.category_id} style={{
                  backgroundColor: 'white',
                  borderRadius: '10px',
                  padding: '30px',
                  textAlign: 'center',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                  transition: 'transform 0.3s ease'
                }}>
                  <div style={{
                    width: '70px',
                    height: '70px',
                    backgroundColor: '#eaf2f8',
                    color: '#3498db',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 20px',
                    fontSize: '28px'
                  }}>
                    <i className={`fas ${icon}`}></i>
                  </div>
                  <h3 style={{ fontSize: '20px', marginBottom: '10px', color: '#2c3e50' }}>{cat.category_name}</h3>
                  <p style={{ color: '#7f8c8d', fontSize: '14px', marginBottom: '20px', minHeight: '40px' }}>
                    {cat.description || 'Explore items listed in this category.'}
                  </p>
                  <span className="status-badge status-active" style={{ marginBottom: '20px' }}>
                    {cat.item_count || 0} Listed Items
                  </span>
                  <div style={{ marginTop: '15px' }}>
                    <Link to={`/auctions?category=${cat.category_id}`} className="btn btn-outline" style={{ width: '100%' }}>
                      Explore Category
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoriesPage;
