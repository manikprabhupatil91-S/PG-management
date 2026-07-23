const express = require('express');
const router = express.Router();
const { getAllVisitors, createVisitorEntry, markVisitorExit } = require('../controllers/visitor.controller');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');

router.get('/', verifyToken, getAllVisitors);
router.post('/entry', verifyToken, createVisitorEntry);
router.put('/exit/:id', verifyToken, markVisitorExit);

module.exports = router;
