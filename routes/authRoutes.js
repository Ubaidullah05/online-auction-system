const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');
const { JWT_SECRET, authenticateToken } = require('../middleware/authMiddleware');

// Register User
router.post('/register', async (req, res) => {
  const { username, password, email, full_name, address, phone_number, user_type } = req.body;

  if (!username || !password || !email) {
    return res.status(400).json({ error: 'Username, email, and password are required.' });
  }

  const role = user_type && ['BIDDER', 'SELLER', 'ADMIN'].includes(user_type) ? user_type : 'BIDDER';

  try {
    const password_hash = await bcrypt.hash(password, 10);

    const query = `
      INSERT INTO Users (username, password_hash, email, full_name, address, phone_number, user_type)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(query, [username, password_hash, email, full_name || null, address || null, phone_number || null, role], function (err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(409).json({ error: 'Username or Email already exists.' });
        }
        return res.status(500).json({ error: 'Failed to register user.' });
      }

      const userId = this.lastID;
      const token = jwt.sign(
        { user_id: userId, username, email, user_type: role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        message: 'Registration successful',
        token,
        user: {
          user_id: userId,
          username,
          email,
          full_name,
          user_type: role
        }
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error during registration.' });
  }
});

// Login User
router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const query = `SELECT * FROM Users WHERE username = ? OR email = ?`;

  db.get(query, [username, username], async (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error.' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const token = jwt.sign(
      { user_id: user.user_id, username: user.username, email: user.email, user_type: user.user_type },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        user_type: user.user_type,
        address: user.address,
        phone_number: user.phone_number
      }
    });
  });
});

// Get Current User Profile
router.get('/me', authenticateToken, (req, res) => {
  const query = `SELECT user_id, username, email, full_name, address, phone_number, registration_date, user_type FROM Users WHERE user_id = ?`;
  db.get(query, [req.user.user_id], (err, user) => {
    if (err || !user) {
      return res.status(44).json({ error: 'User not found.' });
    }
    res.json(user);
  });
});

module.exports = router;
