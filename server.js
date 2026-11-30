/**
 * Simple Node.js backend for the responsive form app.
 * - Express server
 * - SQLite database (via sqlite3)
 * - POST /api/submit to store user data
 *   GET /api/submit to retrieve all stored rows
 * - Language-agnostic; stores name and email.
 * - Uses parameterized queries to help prevent SQL injection.
 */

 const express = require('express');
 const bodyParser = require('body-parser');
 const sqlite3 = require('sqlite3').verbose();
 const path = require('path');
 const app = express();
 const PORT = process.env.PORT || 3000;

// Middleware
 app.use(bodyParser.json());
 app.use(bodyParser.urlencoded({ extended: true }));

// Database setup (create if not exists, use absolute path for stability)
 const dbPath = path.resolve(__dirname,  'app.db');
 const db = new sqlite3.Database(dbPath, (err) => {
   if (err) {
     console.error('Failed to open database:', err);
     process.exit(1);
   }
   console.log('Connected to SQLite database.');
 });

// Create table if not exists
 db.run(`
   CREATE TABLE IF NOT EXISTS submissions (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     name TEXT NOT NULL,
     email TEXT NOT NULL,
     created_at DATETIME DEFAULT CURRENT_TIMESTAMP
   )
 `, (err) => {
   if (err) {
     console.error('Error creating table:', err);
   } else {
     console.log('Submissions table ready.');
   }
 });

// POST /api/submit – store a new entry
 app.post('/api/submit', (req, res) => {
   const { name, email } = req.body;
   if (!name || !email) {
     return res.status(400).json({ message: 'Name and email are required.' });
   }
   const sql = 'INSERT INTO submissions (name, email) VALUES (?, ?)';
   db.run(sql, [name, email], function (err) {
     if (err) {
       console.error('Insert error:', err);
       return res.status(500).json({ message: 'Database error.' });
     }
     // Return the newly created id
     res.json({ id: this.lastID, name, email });
   });
 });

// GET /api/submit – retrieve all submissions (most recent first)
 app.get('/api/submit', (req, res) => {
   const sql = 'SELECT id, name, email, created_at FROM submissions ORDER BY created_at DESC';
   db.all(sql, [], (err, rows) => {
     if (err) {
       console.error('Select error:', err);
       return res.status(500).json({ message: 'Database error.' });
     }
     res.json(rows);
   });
 });

// Serve static files from the www directory (frontend)
 app.use(express.static(path.join(__dirname, 'www')));

// Catch-all – return index.html for SPA-like navigation
 app.get('/', (req, res) => {
   res.sendFile(path.join(__dirname, 'www', 'index.html'));
 });

// Start server
 app.listen(PORT, () => {} );
   console.log("Server Listening on http://localhost:"+PORT);