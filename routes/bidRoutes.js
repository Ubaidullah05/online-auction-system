const express = require('express');
const router = express.Router();
const db = require('../db/database');
const { authenticateToken } = require('../middleware/authMiddleware');

// Place a Bid on an Auction
router.post('/auctions/:id/bids', authenticateToken, (req, res) => {
  const auctionId = req.params.id;
  const bidderId = req.user.user_id;
  const { bid_amount } = req.body;

  const parsedBid = parseFloat(bid_amount);
  if (isNaN(parsedBid) || parsedBid <= 0) {
    return res.status(400).json({ error: 'Bid amount must be a positive number.' });
  }

  // Fetch auction and seller info
  const query = `
    SELECT a.auction_id, a.status, a.end_time, a.current_bid, i.starting_bid, i.seller_id
    FROM Auctions a
    JOIN Items i ON a.item_id = i.item_id
    WHERE a.auction_id = ?
  `;

  db.get(query, [auctionId], (err, auction) => {
    if (err || !auction) {
      return res.status(404).json({ error: 'Auction not found.' });
    }

    // 1. Check status
    if (auction.status !== 'ACTIVE') {
      return res.status(400).json({ error: 'Auction is not active.' });
    }

    // 2. Check expiration
    const now = new Date();
    const endTime = new Date(auction.end_time);
    if (now >= endTime) {
      return res.status(400).json({ error: 'Auction has already ended.' });
    }

    // 3. Prevent seller from bidding on own item
    if (auction.seller_id === bidderId) {
      return res.status(403).json({ error: 'Sellers cannot bid on their own items.' });
    }

    // 4. Check bid amount > current_bid (or starting_bid if no current_bid)
    const minBidRequired = auction.current_bid !== null ? auction.current_bid : auction.starting_bid;
    if (parsedBid <= minBidRequired) {
      return res.status(400).json({
        error: `Bid amount must be higher than the current bid ($${minBidRequired.toFixed(2)}).`
      });
    }

    // Process Bid transaction
    db.serialize(() => {
      db.run(
        `INSERT INTO Bids (auction_id, bidder_id, bid_amount, bid_time) VALUES (?, ?, ?, CURRENT_TIMESTAMP)`,
        [auctionId, bidderId, parsedBid],
        function (err) {
          if (err) {
            console.error('Error recording bid:', err);
            return res.status(500).json({ error: 'Failed to record bid.' });
          }

          const bidId = this.lastID;

          // Update Auction current bid and highest bidder
          db.run(
            `UPDATE Auctions SET current_bid = ?, highest_bidder_id = ? WHERE auction_id = ?`,
            [parsedBid, bidderId, auctionId],
            function (err) {
              if (err) {
                console.error('Error updating auction bid:', err);
                return res.status(500).json({ error: 'Failed to update auction state.' });
              }

              res.status(201).json({
                message: 'Bid placed successfully!',
                bid_id: bidId,
                auction_id: auctionId,
                bid_amount: parsedBid
              });
            }
          );
        }
      );
    });
  });
});

// Get bids for specific auction
router.get('/auctions/:id/bids', (req, res) => {
  const auctionId = req.params.id;
  const query = `
    SELECT b.bid_id, b.bid_amount, b.bid_time, u.username AS bidder_username, b.bidder_id
    FROM Bids b
    JOIN Users u ON b.bidder_id = u.user_id
    WHERE b.auction_id = ?
    ORDER BY b.bid_time DESC
  `;

  db.all(query, [auctionId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch bids.' });
    }
    res.json(rows);
  });
});

module.exports = router;
