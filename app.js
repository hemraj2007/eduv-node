const express = require('express');
const { errors } = require('celebrate');
const ConnectDB = require('./config/db');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Serve static files (uploads folder)
app.use(express.static("uploads"));

// Routes
app.use(require('./routes/index'));

// Celebrate error handler
app.use(errors());

// Use Render’s PORT or fallback to local 3000
const PORT = process.env.PORT || 3000;

// Start server only after DB connection
ConnectDB()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`✅ Server running on http://0.0.0.0:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Failed to connect to DB", err);
    process.exit(1); // exit if DB connection fails
  });
