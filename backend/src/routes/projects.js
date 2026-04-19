const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const { upload, uploadPortfolioFiles } = require('../middleware/upload');
const projectsController = require('../controllers/projectsController');

router.get('/nearby', projectsController.getNearbyProjects);
router.get('/search', projectsController.searchProjects);
router.get('/my-projects', auth, projectsController.getMyProjects);
router.post('/:id/proposals/quick', auth, projectsController.submitQuickProposal);
router.post('/:id/proposals', auth, requireRole('talent', 'admin'), upload.array('portfolio', 5), uploadPortfolioFiles, projectsController.submitProposal);
router.put('/:id/proposals/:proposalId/status', auth, projectsController.updateProposalStatus);
router.get('/:id/proposals', auth, projectsController.getProjectProposals);
router.put('/:id/accept', auth, requireRole('admin'), projectsController.acceptProject);
router.put('/:id/assign/:talentId', auth, projectsController.assignTalent);
router.put('/:id/assign-override/:talentId', auth, requireRole('admin'), projectsController.assignTalentOverride);
router.get('/:id', projectsController.getProjectById);
router.post('/', auth, projectsController.createProject);

module.exports = router;
