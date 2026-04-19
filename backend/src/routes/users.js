const express = require('express');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const usersController = require('../controllers/usersController');

const router = express.Router();

router.get('/me', auth, usersController.getMyProfile);
router.get('/me/schema-check', auth, usersController.checkMySchemaCompliance);
router.put('/me/profile', auth, usersController.updateMyProfile);
router.get('/me/proposals', auth, usersController.getMyProposals);
router.post('/me/skills', auth, usersController.addSkill);
router.put('/me/skills/:skillId/level', auth, usersController.updateSkillLevel);
router.put('/me/portfolio/:itemId', auth, usersController.updatePortfolioItem);
router.get('/:id', auth, usersController.getProfileById);
router.put('/:id/verify', auth, requireRole('admin'), usersController.verifyUser);
router.post('/me/portfolio', auth, usersController.uploadPortfolio);

module.exports = router;