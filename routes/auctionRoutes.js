const express = require('express');
const router = express.Router();
const db = require('../db/database');
const { authenticateToken } = require('../middleware/authMiddleware');

// Get all auctions (with search, category filter, sort)
router.get('/', (req, res) => {
  const { search, category, status, sort } = req.query;

  let query = `
    SELECT
      a.auction_id,
      a.item_id,
      i.item_name,
      i.description AS item_description,
      i.starting_bid,
      i.seller_id,
      u_seller.username AS seller_username,
      i.category_id,
      c.category_name,
      i.image_url,
      a.start_time,
      a.end_time,
      a.current_bid,
      a.highest_bidder_id,
      u_bidder.username AS highest_bidder_username,
      a.status,
      (SELECT COUNT(*) FROM Bids WHERE auction_id = a.auction_id) as total_bids
    FROM Auctions a
    JOIN Items i ON a.item_id = i.item_id
    LEFT JOIN Users u_seller ON i.seller_id = u_seller.user_id
    LEFT JOIN Categories c ON i.category_id = c.category_id
    LEFT JOIN Users u_bidder ON a.highest_bidder_id = u_bidder.user_id
    WHERE 1=1
  `;

  const params = [];

  if (status) {
    query += ` AND a.status = ?`;
    params.push(status.toUpperCase());
  } else {
    // Default to active auctions if not specified
    query += ` AND a.status = 'ACTIVE'`;
  }

  if (category && category !== 'all') {
    if (!isNaN(category)) {
      query += ` AND i.category_id = ?`;
      params.push(parseInt(category));
    } else {
      query += ` AND LOWER(c.category_name) = ?`;
      params.push(category.toLowerCase());
    }
  }

  if (search) {
    query += ` AND (LOWER(i.item_name) LIKE ? OR LOWER(i.description) LIKE ?)`;
    params.push(`%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`);
  }

  if (sort === 'ending_soon') {
    query += ` ORDER BY a.end_time ASC`;
  } else if (sort === 'price_low') {
    query += ` ORDER BY COALESCE(a.current_bid, i.starting_bid) ASC`;
  } else if (sort === 'price_high') {
    query += ` ORDER BY COALESCE(a.current_bid, i.starting_bid) DESC`;
  } else if (sort === 'most_bids') {
    query += ` ORDER BY total_bids DESC`;
  } else {
    query += ` ORDER BY a.auction_id DESC`;
  }

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Error fetching auctions:', err);
      return res.status(500).json({ error: 'Failed to fetch auctions.' });
    }
    res.json(rows);
  });
});

// Get single auction details with bid history
router.get('/:id', (req, res) => {
  const auctionId = req.params.id;

  const auctionQuery = `
    SELECT
      a.auction_id,
      a.item_id,
      i.item_name,
      i.description AS item_description,
      i.starting_bid,
      i.seller_id,
      u_seller.username AS seller_username,
      u_seller.email AS seller_email,
      i.category_id,
      c.category_name,
      i.image_url,
      a.start_time,
      a.end_time,
      a.current_bid,
      a.highest_bidder_id,
      u_bidder.username AS highest_bidder_username,
      a.status
    FROM Auctions a
    JOIN Items i ON a.item_id = i.item_id
    LEFT JOIN Users u_seller ON i.seller_id = u_seller.user_id
    LEFT JOIN Categories c ON i.category_id = c.category_id
    LEFT JOIN Users u_bidder ON a.highest_bidder_id = u_bidder.user_id
    WHERE a.auction_id = ?
  `;

  db.get(auctionQuery, [auctionId], (err, auction) => {
    if (err || !auction) {
      return res.status(404).json({ error: 'Auction not found.' });
    }

    const bidsQuery = `
      SELECT b.bid_id, b.bid_amount, b.bid_time, u.username AS bidder_username, b.bidder_id
      FROM Bids b
      JOIN Users u ON b.bidder_id = u.user_id
      WHERE b.auction_id = ?
      ORDER BY b.bid_time DESC
    `;

    db.all(bidsQuery, [auctionId], (err, bids) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch bids.' });
      }

      res.json({
        ...auction,
        bids: bids || []
      });
    });
  });
});

// Create new Item and start Auction (Seller)
router.post('/', authenticateToken, (req, res) => {
  const { item_name, description, starting_bid, category_id, image_url, end_time } = req.body;
  const seller_id = req.user.user_id;

  if (!item_name || !starting_bid || !category_id || !end_time) {
    return res.status(400).json({ error: 'Item name, starting bid, category, and end time are required.' });
  }

  const parsedStartingBid = parseFloat(starting_bid);
  if (isNaN(parsedStartingBid) || parsedStartingBid <= 0) {
    return res.status(400).json({ error: 'Starting bid must be a positive number.' });
  }

  db.run(
    `INSERT INTO Items (item_name, description, starting_bid, seller_id, category_id, image_url) VALUES (?, ?, ?, ?, ?, ?)`,
    [item_name, description || '', parsedStartingBid, seller_id, category_id, image_url || null],
    function (err) {
      if (err) {
        console.error('Error inserting item:', err);
        return res.status(500).json({ error: 'Failed to create item.' });
      }

      const itemId = this.lastID;

      db.run(
        `INSERT INTO Auctions (item_id, start_time, end_time, current_bid, status) VALUES (?, CURRENT_TIMESTAMP, ?, ?, 'ACTIVE')`,
        [itemId, end_time, parsedStartingBid],
        function (err) {
          if (err) {
            console.error('Error inserting auction:', err);
            return res.status(500).json({ error: 'Failed to start auction.' });
          }

          res.status(201).json({
            message: 'Auction created successfully',
            item_id: itemId,
            auction_id: this.lastID
          });
        }
      );
    }
  );
});

// Close Auction (Manual or Triggered)
router.post('/:id/close', authenticateToken, (req, res) => {
  const auctionId = req.params.id;

  db.get(`SELECT a.*, i.seller_id FROM Auctions a JOIN Items i ON a.item_id = i.item_id WHERE a.auction_id = ?`, [auctionId], (err, auction) => {
    if (err || !auction) {
      return res.status(404).json({ error: 'Auction not found.' });
    }

    if (auction.status === 'CLOSED') {
      return res.status(400).json({ error: 'Auction is already closed.' });
    }

    db.run(`UPDATE Auctions SET status = 'CLOSED' WHERE auction_id = ?`, [auctionId], function (err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to close auction.' });
      }

      // If there was a highest bidder, create Payment record
      if (auction.highest_bidder_id) {
        db.run(
          `INSERT INTO Payments (auction_id, buyer_id, seller_id, amount, status) VALUES (?, ?, ?, ?, 'PENDING')`,
          [auctionId, auction.highest_bidder_id, auction.seller_id, auction.current_bid]
        );
      }

      res.json({ message: 'Auction closed successfully.' });
    });
  });
});

module.exports = router;
