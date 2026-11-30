/**
 * const mongoose = require('mongoose');

mongoose.connect('mongodb+srv://ma6898346_db:Z3VVkUBnMynXlPhR@cluster0.aargjtq.mongodb.net/');
const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  created_at: { type: Date, default: Date.now }
});

const Submission = mongoose.model('Submission', submissionSchema);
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
  app.post('/api/submit', async (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ message: 'Name and email are required.' });
  }
  try {
    const newSubmission = await Submission.create({ name, email });
    res.json({ id: newSubmission._id, name, email });
  } catch (err) {
    console.error('Insert error:', err);
    res.status(500).json({ message: 'Database error.' });
  }
});
            app.get('/api/submit', async (req, res) => {
  try {
    const submissions = await Submission.find().sort({ created_at: -1 });
    res.json(submissions);
  } catch (err) {
    console.error('Fetch error:', err);
    res.status(500).json({ message: 'Database error.' });
  }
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