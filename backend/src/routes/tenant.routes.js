const express = require('express');
const router = express.Router();
const { getAllTenants, getTenantById, updateTenant, deleteTenant } = require('../controllers/tenant.controller');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');

router.get('/', verifyToken, isAdmin, getAllTenants);
router.get('/:id', verifyToken, getTenantById);
router.put('/:id', verifyToken, isAdmin, updateTenant);
router.delete('/:id', verifyToken, isAdmin, deleteTenant);

module.exports = router;
