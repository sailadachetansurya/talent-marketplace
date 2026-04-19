const express = require('express');
const auth = require('../middleware/auth');
const skillsController = require('../controllers/skillsController');

const router = express.Router();

router.get('/me', auth, skillsController.getMySkills);
router.post('/', auth, skillsController.createOrUpdateSkill);
router.put('/:skillId/level', auth, skillsController.updateSkillLevel);

module.exports = router;
