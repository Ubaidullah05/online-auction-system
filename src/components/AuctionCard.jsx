import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const AuctionCard = ({ auction }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [isEnded, setIsEnded] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(auction.end_time) - new Date();
      if (difference <= 0) {
        setTimeLeft('Auction Ended');
        setIsEnded(true);
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h ${minutes}m`);
      } else {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [auction.end_time]);

  const currentPrice = auction.current_bid !== null ? auction.current_bid : auction.starting_bid;

  return (
    <div className="auction-card">
      <div className="auction-img">
        <img 
          src={auction.image_url || 'https://via.placeholder.com/300x200?text=No+Image'} 
          alt={auction.item_name}
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop'; }}
        />
        <span className="category-tag">{auction.category_name || 'General'}</span>
      </div>
      <div className="auction-content">
        <h3>{auction.item_name}</h3>
        <p className="current-bid">
          Current Bid: <span>${parseFloat(currentPrice).toFixed(2)}</span>
        </p>
        <p className="time-left">
          Time Left: <span style={{ color: isEnded ? '#e74c3c' : '#2ecc71' }}>{timeLeft}</span>
        </p>
        <Link to={`/auctions/${auction.auction_id}`} className="btn btn-primary">
          {isEnded ? 'View Result' : 'Place Bid'}
        </Link>
      </div>
    </div>
  );
};

export default AuctionCard;
