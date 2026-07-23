const express = require('express');
const router = express.Router();
const { login, registerTenant, getMe } = require('../controllers/auth.controller');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');

router.post('/login', login);
router.post('/register', registerTenant);
router.get('/me', verifyToken, getMe);

module.exports = router;
