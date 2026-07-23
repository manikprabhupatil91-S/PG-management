const express = require('express');
const router = express.Router();
const { getAllPayments, getPendingAlerts, recordPayment, createRentBill } = require('../controllers/payment.controller');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');

router.get('/', verifyToken, getAllPayments);
router.get('/pending-alerts', verifyToken, isAdmin, getPendingAlerts);
router.post('/record/:id', verifyToken, isAdmin, recordPayment);
router.post('/create-bill', verifyToken, isAdmin, createRentBill);

module.exports = router;
