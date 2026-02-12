const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.register);
router.post('/login', authController.login);

// Test GET route
router.get('/', (req, res) => {
    res.json({ message: 'Auth routes working' });
});

module.exports = router;
