const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const db = require('./db/database');
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const auctionRoutes = require('./routes/auctionRoutes');
const bidRoutes = require('./routes/bidRoutes');
const userRoutes = require('./routes/userRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve compiled React frontend if built
const reactDistPath = path.join(__dirname, '../react-frontend/dist');
app.use(express.static(reactDistPath));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/auctions', auctionRoutes);
app.use('/api', bidRoutes);
app.use('/api/user', userRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/upload', uploadRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Online Auction Backend API is running.' });
});

// Periodic background worker to auto-close expired auctions
function checkExpiredAuctions() {
  const query = `
    SELECT a.auction_id, a.item_id, a.current_bid, a.highest_bidder_id, i.seller_id
    FROM Auctions a
    JOIN Items i ON a.item_id = i.item_id
    WHERE a.status = 'ACTIVE' AND datetime(a.end_time) <= datetime('now')
  `;

  db.all(query, [], (err, expiredAuctions) => {
    if (!err && expiredAuctions && expiredAuctions.length > 0) {
      expiredAuctions.forEach(auction => {
        db.run(`UPDATE Auctions SET status = 'CLOSED' WHERE auction_id = ?`, [auction.auction_id], function (err) {
          if (!err) {
            console.log(`Auto-closed expired auction ID: ${auction.auction_id}`);
            if (auction.highest_bidder_id) {
              db.run(
                `INSERT OR IGNORE INTO Payments (auction_id, buyer_id, seller_id, amount, status) VALUES (?, ?, ?, ?, 'PENDING')`,
                [auction.auction_id, auction.highest_bidder_id, auction.seller_id, auction.current_bid]
              );
            }
          }
        });
      });
    }
  });
}

// Run check every 30 seconds
setInterval(checkExpiredAuctions, 30000);

// Fallback to React frontend index.html for SPA client-side routing
app.get('*', (req, res) => {
  res.sendFile(path.join(reactDistPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(` Online Auction Full-Stack App running on port ${PORT}`);
  console.log(` Web App & API URL: http://localhost:${PORT}`);
  console.log(` Health check: http://localhost:${PORT}/api/health`);
  console.log(`==================================================`);
});
