const express = require('express');
const router = express.Router();
const db = require('../db/database');
const { authenticateToken } = require('../middleware/authMiddleware');

// Get Logged-in User Profile
router.get('/profile', authenticateToken, (req, res) => {
  const query = `
    SELECT user_id, username, email, full_name, address, phone_number, registration_date, user_type
    FROM Users
    WHERE user_id = ?
  `;
  db.get(query, [req.user.user_id], (err, user) => {
    if (err || !user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json(user);
  });
});

// Update Profile
router.put('/profile', authenticateToken, (req, res) => {
  const { full_name, address, phone_number, email } = req.body;
  const userId = req.user.user_id;

  const query = `
    UPDATE Users
    SET full_name = COALESCE(?, full_name),
        address = COALESCE(?, address),
        phone_number = COALESCE(?, phone_number),
        email = COALESCE(?, email)
    WHERE user_id = ?
  `;

  db.run(query, [full_name || null, address || null, phone_number || null, email || null, userId], function (err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'Email already exists for another user.' });
      }
      return res.status(500).json({ error: 'Failed to update profile.' });
    }

    db.get(`SELECT user_id, username, email, full_name, address, phone_number, user_type FROM Users WHERE user_id = ?`, [userId], (err, updatedUser) => {
      res.json({
        message: 'Profile updated successfully',
        user: updatedUser
      });
    });
  });
});

// Get Auctions listed by logged-in seller
router.get('/auctions', authenticateToken, (req, res) => {
  const sellerId = req.user.user_id;

  const query = `
    SELECT
      i.item_id,
      i.item_name,
      i.description,
      i.starting_bid,
      i.image_url,
      i.upload_date,
      a.auction_id,
      a.start_time,
      a.end_time,
      a.current_bid,
      a.highest_bidder_id,
      u_bidder.username AS highest_bidder_username,
      a.status AS auction_status,
      (SELECT COUNT(*) FROM Bids WHERE auction_id = a.auction_id) as total_bids
    FROM Items i
    LEFT JOIN Auctions a ON i.item_id = a.item_id
    LEFT JOIN Users u_bidder ON a.highest_bidder_id = u_bidder.user_id
    WHERE i.seller_id = ?
    ORDER BY i.item_id DESC
  `;

  db.all(query, [sellerId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch seller auctions.' });
    }
    res.json(rows);
  });
});

// Get Bids placed by logged-in bidder
router.get('/bids', authenticateToken, (req, res) => {
  const bidderId = req.user.user_id;

  const query = `
    SELECT
      b.bid_id,
      b.auction_id,
      b.bid_amount,
      b.bid_time,
      a.current_bid AS auction_current_bid,
      a.highest_bidder_id,
      a.status AS auction_status,
      a.end_time,
      i.item_id,
      i.item_name,
      i.image_url,
      (CASE WHEN a.highest_bidder_id = ? THEN 1 ELSE 0 END) AS is_highest_bidder
    FROM Bids b
    JOIN Auctions a ON b.auction_id = a.auction_id
    JOIN Items i ON a.item_id = i.item_id
    WHERE b.bidder_id = ?
    ORDER BY b.bid_time DESC
  `;

  db.all(query, [bidderId, bidderId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch bidder history.' });
    }
    res.json(rows);
  });
});

module.exports = router;
