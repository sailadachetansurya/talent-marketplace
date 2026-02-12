const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const projectsController = require('../controllers/projectsController');

router.get('/nearby', projectsController.getNearbyProjects);
router.get('/search', projectsController.searchProjects);
router.get('/my-projects', auth, projectsController.getMyProjects);
router.get('/:id', projectsController.getProjectById);
router.post('/', auth, projectsController.createProject);

module.exports = router;
