const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const roomRoutes = require('./routes/room.routes');
const tenantRoutes = require('./routes/tenant.routes');
const allocationRoutes = require('./routes/allocation.routes');
const paymentRoutes = require('./routes/payment.routes');
const visitorRoutes = require('./routes/visitor.routes');
const complaintRoutes = require('./routes/complaint.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/allocations', allocationRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/visitors', visitorRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health Check
app.get('/', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'Hostel/PG Management System API',
    version: '1.0.0',
    documentation: 'REST API endpoints available under /api/*',
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint not found.' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  res.status(500).json({ success: false, message: 'Internal Server Error.' });
});

app.listen(PORT, () => {
  console.log(`🚀 Hostel/PG Management API Server running on port http://localhost:${PORT}`);
});
