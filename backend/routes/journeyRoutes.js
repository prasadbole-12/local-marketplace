const express = require('express');
const router = express.Router();
const { getJourney, addJourneyStep, updateJourneyStep, deleteJourneyStep } = require('../controllers/journeyController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/:productId', getJourney);
router.post('/:productId/steps', protect, authorize('seller', 'admin'), upload.array('media', 4), addJourneyStep);
router.put('/:productId/steps/:stepId', protect, authorize('seller', 'admin'), updateJourneyStep);
router.delete('/:productId/steps/:stepId', protect, authorize('seller', 'admin'), deleteJourneyStep);

module.exports = router;
