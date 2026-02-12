const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test routes
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend working! 🚀' });
});

// MongoDB Connection + Test
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected ✅'))
  .catch(err => console.error('MongoDB error ❌:', err.message));

app.get('/api/db-test', async (req, res) => {
  try {
    await mongoose.connection.db.admin().ping();
    res.json({ 
      connected: true, 
      message: 'MongoDB ready! 🎉',
      host: mongoose.connection.host 
    });
  } catch (error) {
    res.json({ connected: false, error: error.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
