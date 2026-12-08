const express = require('express');
const router = express.Router();
const {
    sendRequest,
    getRequests,
    updateRequestStatus,
    getRequestById,
    markComplete,
    getNotifications,
    markSessionRead
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, sendRequest);
router.get('/', protect, getRequests);
router.get('/notifications', protect, getNotifications);
router.get('/:id', protect, getRequestById);
router.put('/:id', protect, updateRequestStatus);
router.post('/:id/complete', protect, markComplete);
router.post('/:id/read', protect, markSessionRead);

module.exports = router;
