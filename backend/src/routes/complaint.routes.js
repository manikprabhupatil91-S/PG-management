const express = require('express');
const router = express.Router();
const { getAllComplaints, createComplaint, updateComplaintStatus } = require('../controllers/complaint.controller');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');

router.get('/', verifyToken, getAllComplaints);
router.post('/', verifyToken, createComplaint);
router.put('/:id/status', verifyToken, isAdmin, updateComplaintStatus);

module.exports = router;
