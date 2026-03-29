const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, '../public')));

// Import routes
const authRoutes = require('../routes/auth').router;
const planRoutes = require('../routes/plans');
const membershipRoutes = require('../routes/memberships');
const contactRoutes = require('../routes/contacts');

// Use routes
app.use('/', authRoutes);
app.use('/', planRoutes);
app.use('/', membershipRoutes);
app.use('/', contactRoutes);

// Start the server
const HOST = process.env.HOST || '0.0.0.0';
const BROWSER_HOST = HOST === '0.0.0.0' ? 'localhost' : HOST;
app.listen(PORT, HOST, () => {
  console.log(`Server is running on http://${BROWSER_HOST}:${PORT}`);
  console.log(`Use http://${BROWSER_HOST}:${PORT} in browser (not http://0.0.0.0:${PORT})`);
});
