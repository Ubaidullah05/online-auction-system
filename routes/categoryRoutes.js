const express = require('express');
const router = express.Router();
const db = require('../db/database');
const { authenticateToken } = require('../middleware/authMiddleware');

// Get all categories with count of items
router.get('/', (req, res) => {
  const query = `
    SELECT c.category_id, c.category_name, c.description, COUNT(i.item_id) as item_count
    FROM Categories c
    LEFT JOIN Items i ON c.category_id = i.category_id
    GROUP BY c.category_id
    ORDER BY c.category_name ASC
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch categories.' });
    }
    res.json(rows);
  });
});

// Add Category (Admin)
router.post('/', authenticateToken, (req, res) => {
  const { category_name, description } = req.body;
  if (!category_name) {
    return res.status(400).json({ error: 'Category name is required.' });
  }

  const query = `INSERT INTO Categories (category_name, description) VALUES (?, ?)`;
  db.run(query, [category_name, description || null], function (err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'Category name already exists.' });
      }
      return res.status(500).json({ error: 'Failed to create category.' });
    }

    res.status(201).json({
      message: 'Category created successfully',
      category_id: this.lastID,
      category_name,
      description
    });
  });
});

module.exports = router;
