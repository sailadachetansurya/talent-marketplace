const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

connectDB()
  .then(() => console.log('MongoDB connected ✅'))
  .catch(err => console.error('MongoDB error ❌:', err.message));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));

app.get('/api/test', (req, res) => res.json({ message: 'Backend ready!' }));

module.exports = app;
