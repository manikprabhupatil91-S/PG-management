const express = require('express');
const router = express.Router();
const { checkIn, checkOut, getAllocationHistory } = require('../controllers/allocation.controller');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');

router.post('/check-in', verifyToken, isAdmin, checkIn);
router.post('/check-out/:allocationId', verifyToken, isAdmin, checkOut);
router.get('/history', verifyToken, getAllocationHistory);

module.exports = router;
