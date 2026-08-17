const express = require('express');
const router = express.Router();
const db = require('../db/database');
const { authenticateToken } = require('../middleware/authMiddleware');

// Get payments for logged-in user (as buyer or seller)
router.get('/', authenticateToken, (req, res) => {
  const userId = req.user.user_id;

  const query = `
    SELECT
      p.payment_id,
      p.auction_id,
      p.amount,
      p.payment_date,
      p.status,
      i.item_name,
      i.image_url,
      u_buyer.username AS buyer_username,
      u_seller.username AS seller_username,
      CASE WHEN p.buyer_id = ? THEN 'BUYER' ELSE 'SELLER' END AS user_role
    FROM Payments p
    JOIN Auctions a ON p.auction_id = a.auction_id
    JOIN Items i ON a.item_id = i.item_id
    JOIN Users u_buyer ON p.buyer_id = u_buyer.user_id
    JOIN Users u_seller ON p.seller_id = u_seller.user_id
    WHERE p.buyer_id = ? OR p.seller_id = ?
    ORDER BY p.payment_date DESC
  `;

  db.all(query, [userId, userId, userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch payments.' });
    }
    res.json(rows);
  });
});

// Process a payment (Simulate payment completion)
router.post('/:id/process', authenticateToken, (req, res) => {
  const paymentId = req.params.id;
  const userId = req.user.user_id;

  db.get(`SELECT * FROM Payments WHERE payment_id = ? AND buyer_id = ?`, [paymentId, userId], (err, payment) => {
    if (err || !payment) {
      return res.status(404).json({ error: 'Payment record not found or unauthorized.' });
    }

    if (payment.status === 'COMPLETED') {
      return res.status(400).json({ error: 'Payment is already completed.' });
    }

    db.run(
      `UPDATE Payments SET status = 'COMPLETED', payment_date = CURRENT_TIMESTAMP WHERE payment_id = ?`,
      [paymentId],
      function (err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to process payment.' });
        }
        res.json({ message: 'Payment completed successfully!', payment_id: paymentId, status: 'COMPLETED' });
      }
    );
  });
});

module.exports = router;
