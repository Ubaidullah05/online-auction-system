const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'auction.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to connect to SQLite database:', err);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

// Enable foreign key constraints
db.run('PRAGMA foreign_keys = ON');

function initDb() {
  db.serialize(async () => {
    // 1. Users Table
    db.run(`
      CREATE TABLE IF NOT EXISTS Users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        full_name TEXT,
        address TEXT,
        phone_number TEXT,
        registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        user_type TEXT CHECK (user_type IN ('BIDDER', 'SELLER', 'ADMIN')) DEFAULT 'BIDDER'
      )
    `);

    // 2. Categories Table
    db.run(`
      CREATE TABLE IF NOT EXISTS Categories (
        category_id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_name TEXT UNIQUE NOT NULL,
        description TEXT
      )
    `);

    // 3. Items Table
    db.run(`
      CREATE TABLE IF NOT EXISTS Items (
        item_id INTEGER PRIMARY KEY AUTOINCREMENT,
        item_name TEXT NOT NULL,
        description TEXT,
        starting_bid REAL NOT NULL,
        seller_id INTEGER NOT NULL,
        category_id INTEGER,
        upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        image_url TEXT,
        FOREIGN KEY (seller_id) REFERENCES Users(user_id),
        FOREIGN KEY (category_id) REFERENCES Categories(category_id)
      )
    `);

    // 4. Auctions Table
    db.run(`
      CREATE TABLE IF NOT EXISTS Auctions (
        auction_id INTEGER PRIMARY KEY AUTOINCREMENT,
        item_id INTEGER UNIQUE NOT NULL,
        start_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        end_time DATETIME NOT NULL,
        current_bid REAL,
        highest_bidder_id INTEGER,
        status TEXT CHECK (status IN ('ACTIVE', 'CLOSED', 'CANCELLED')) DEFAULT 'ACTIVE',
        FOREIGN KEY (item_id) REFERENCES Items(item_id),
        FOREIGN KEY (highest_bidder_id) REFERENCES Users(user_id)
      )
    `);

    // 5. Bids Table
    db.run(`
      CREATE TABLE IF NOT EXISTS Bids (
        bid_id INTEGER PRIMARY KEY AUTOINCREMENT,
        auction_id INTEGER NOT NULL,
        bidder_id INTEGER NOT NULL,
        bid_amount REAL NOT NULL,
        bid_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (auction_id) REFERENCES Auctions(auction_id),
        FOREIGN KEY (bidder_id) REFERENCES Users(user_id)
      )
    `);

    // 6. Payments Table
    db.run(`
      CREATE TABLE IF NOT EXISTS Payments (
        payment_id INTEGER PRIMARY KEY AUTOINCREMENT,
        auction_id INTEGER UNIQUE NOT NULL,
        buyer_id INTEGER NOT NULL,
        seller_id INTEGER NOT NULL,
        amount REAL NOT NULL,
        payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED')) DEFAULT 'PENDING',
        FOREIGN KEY (auction_id) REFERENCES Auctions(auction_id),
        FOREIGN KEY (buyer_id) REFERENCES Users(user_id),
        FOREIGN KEY (seller_id) REFERENCES Users(user_id)
      )
    `);

    // 7. Reviews Table
    db.run(`
      CREATE TABLE IF NOT EXISTS Reviews (
        review_id INTEGER PRIMARY KEY AUTOINCREMENT,
        auction_id INTEGER NOT NULL,
        reviewer_id INTEGER NOT NULL,
        reviewed_user_id INTEGER NOT NULL,
        rating INTEGER CHECK (rating BETWEEN 1 AND 5) NOT NULL,
        comment_text TEXT,
        review_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (auction_id) REFERENCES Auctions(auction_id),
        FOREIGN KEY (reviewer_id) REFERENCES Users(user_id),
        FOREIGN KEY (reviewed_user_id) REFERENCES Users(user_id)
      )
    `);

    // Seed Data if empty
    seedData();
  });
}

function seedData() {
  db.get("SELECT COUNT(*) as count FROM Categories", async (err, row) => {
    if (row && row.count === 0) {
      console.log('Seeding initial data...');

      // Categories
      const categories = [
        ['Electronics', 'Gadgets, smartphones, laptops, cameras and electronic equipment.'],
        ['Fashion', 'Clothing, shoes, watches, jewelry and accessories.'],
        ['Home & Garden', 'Furniture, appliances, tools, and home decor items.'],
        ['Collectibles', 'Antiques, artwork, coins, vintage memorabilia and rare items.']
      ];

      const stmtCat = db.prepare("INSERT INTO Categories (category_name, description) VALUES (?, ?)");
      categories.forEach(cat => stmtCat.run(cat[0], cat[1]));
      stmtCat.finalize();

      // Seed Users
      const passHash = await bcrypt.hash('password123', 10);
      
      db.run(
        `INSERT INTO Users (username, password_hash, email, full_name, user_type) VALUES (?, ?, ?, ?, ?)`,
        ['seller1', passHash, 'seller1@auction.com', 'Sarah Seller', 'SELLER'],
        function (err) {
          const sellerId = this.lastID;

          db.run(
            `INSERT INTO Users (username, password_hash, email, full_name, user_type) VALUES (?, ?, ?, ?, ?)`,
            ['bidder1', passHash, 'bidder1@auction.com', 'Bob Bidder', 'BIDDER'],
            function (err) {
              const bidder1Id = this.lastID;

              db.run(
                `INSERT INTO Users (username, password_hash, email, full_name, user_type) VALUES (?, ?, ?, ?, ?)`,
                ['bidder2', passHash, 'bidder2@auction.com', 'Alice Bidder', 'BIDDER'],
                function (err) {
                  const bidder2Id = this.lastID;

                  // Seed Demo Auctions
                  const now = new Date();
                  const in3Days = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString();
                  const in5Days = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString();
                  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

                  const items = [
                    {
                      name: 'Vintage Leica M3 Camera (1954)',
                      desc: 'Classic vintage 35mm rangefinder camera in mint working condition with original leather case.',
                      start_bid: 450.00,
                      seller_id: sellerId,
                      cat_id: 4,
                      img: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop',
                      end: in3Days,
                      current_bid: 520.00,
                      highest_bidder: bidder1Id
                    },
                    {
                      name: 'Smart Watch Series 7 Stainless Steel',
                      desc: 'Brand new unopened smart watch with GPS + Cellular 45mm, graphite stainless steel case.',
                      start_bid: 299.00,
                      seller_id: sellerId,
                      cat_id: 1,
                      img: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&auto=format&fit=crop',
                      end: in5Days,
                      current_bid: 340.00,
                      highest_bidder: bidder2Id
                    },
                    {
                      name: 'Luxury Leather Chronograph Watch',
                      desc: 'Handcrafted automatic chronograph movement with sapphire crystal glass and genuine Italian leather strap.',
                      start_bid: 150.00,
                      seller_id: sellerId,
                      cat_id: 2,
                      img: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&auto=format&fit=crop',
                      end: in7Days,
                      current_bid: 150.00,
                      highest_bidder: null
                    }
                  ];

                  items.forEach(item => {
                    db.run(
                      `INSERT INTO Items (item_name, description, starting_bid, seller_id, category_id, image_url) VALUES (?, ?, ?, ?, ?, ?)`,
                      [item.name, item.desc, item.start_bid, item.seller_id, item.cat_id, item.img],
                      function (err) {
                        if (!err) {
                          const itemId = this.lastID;
                          db.run(
                            `INSERT INTO Auctions (item_id, start_time, end_time, current_bid, highest_bidder_id, status) VALUES (?, CURRENT_TIMESTAMP, ?, ?, ?, 'ACTIVE')`,
                            [itemId, item.end, item.current_bid, item.highest_bidder],
                            function (err) {
                              if (!err && item.highest_bidder) {
                                const auctionId = this.lastID;
                                db.run(
                                  `INSERT INTO Bids (auction_id, bidder_id, bid_amount, bid_time) VALUES (?, ?, ?, CURRENT_TIMESTAMP)`,
                                  [auctionId, item.highest_bidder, item.current_bid]
                                );
                              }
                            }
                          );
                        }
                      }
                    );
                  });
                  console.log('Seed data created successfully!');
                }
              );
            }
          );
        }
      );
    }
  });
}

initDb();

module.exports = db;
