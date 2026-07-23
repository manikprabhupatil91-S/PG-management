const prisma = require('../config/db');

// Get all rent payments with search, pagination, and status filter
const getAllPayments = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status || '';
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    const whereClause = {};

    // Filter by tenant if logged in user is TENANT
    if (req.user.role === 'TENANT') {
      whereClause.userId = req.user.id;
    }

    if (status) {
      whereClause.status = status;
    }

    if (search) {
      whereClause.OR = [
        { monthYear: { contains: search } },
        { user: { name: { contains: search } } },
        { user: { email: { contains: search } } },
        { transactionId: { contains: search } },
      ];
    }

    const [total, payments] = await Promise.all([
      prisma.rentPayment.count({ where: whereClause }),
      prisma.rentPayment.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: { dueDate: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              allocations: {
                where: { status: 'ACTIVE' },
                include: { room: true },
              },
            },
          },
        },
      }),
    ]);

    res.json({
      success: true,
      data: payments,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch rent payments.' });
  }
};

// Pending Rent Alerts endpoint
const getPendingAlerts = async (req, res) => {
  try {
    const pendingPayments = await prisma.rentPayment.findMany({
      where: {
        status: { in: ['PENDING', 'OVERDUE'] },
      },
      orderBy: { dueDate: 'asc' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            allocations: {
              where: { status: 'ACTIVE' },
              include: { room: true },
            },
          },
        },
      },
    });

    const totalPendingAmount = pendingPayments.reduce((sum, p) => sum + p.amount, 0);

    res.json({
      success: true,
      count: pendingPayments.length,
      totalPendingAmount,
      data: pendingPayments,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch pending rent alerts.' });
  }
};

// Record/Update Payment status (e.g. mark as PAID)
const recordPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentMethod, transactionId, amount, status, notes } = req.body;

    const paymentId = parseInt(id);
    const existing = await prisma.rentPayment.findUnique({ where: { id: paymentId } });

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Rent payment record not found.' });
    }

    const updatedPayment = await prisma.rentPayment.update({
      where: { id: paymentId },
      data: {
        status: status || 'PAID',
        paymentMethod: paymentMethod || 'Cash',
        transactionId: transactionId || `TXN-${Date.now()}`,
        amount: amount !== undefined ? parseFloat(amount) : existing.amount,
        paidDate: status === 'PAID' || !status ? new Date() : existing.paidDate,
        notes: notes !== undefined ? notes : existing.notes,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    res.json({
      success: true,
      message: 'Rent payment recorded successfully',
      data: updatedPayment,
    });
  } catch (error) {
    console.error('Record payment error:', error);
    res.status(500).json({ success: false, message: 'Failed to record rent payment.' });
  }
};

// Admin manually creates rent bill for tenant
const createRentBill = async (req, res) => {
  try {
    const { userId, monthYear, amount, dueDate, notes } = req.body;

    if (!userId || !monthYear || !amount || !dueDate) {
      return res.status(400).json({ success: false, message: 'User ID, Month/Year, Amount, and Due Date are required.' });
    }

    const newBill = await prisma.rentPayment.create({
      data: {
        userId: parseInt(userId),
        monthYear,
        amount: parseFloat(amount),
        dueDate: new Date(dueDate),
        status: 'PENDING',
        notes: notes || 'Monthly rent invoice',
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Rent bill generated successfully',
      data: newBill,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create rent bill.' });
  }
};

module.exports = {
  getAllPayments,
  getPendingAlerts,
  recordPayment,
  createRentBill,
};
