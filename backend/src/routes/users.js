const express = require('express');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const { upload, uploadPortfolioFiles } = require('../middleware/upload');
const usersController = require('../controllers/usersController');

const router = express.Router();

router.get('/me', auth, usersController.getMyProfile);
router.get('/:id', auth, usersController.getProfileById);
router.put('/:id/verify', auth, requireRole('admin'), usersController.verifyUser);
router.post('/me/portfolio', auth, upload.array('portfolio', 6), uploadPortfolioFiles, usersController.uploadPortfolio);

module.exports = router;