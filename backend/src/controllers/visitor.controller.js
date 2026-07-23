const prisma = require('../config/db');

// Get all visitors log with filtering & pagination
const getAllVisitors = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const activeOnly = req.query.active === 'true';
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    const whereClause = {};

    if (req.user.role === 'TENANT') {
      whereClause.userId = req.user.id;
    }

    if (activeOnly) {
      whereClause.exitTime = null;
    }

    if (search) {
      whereClause.OR = [
        { visitorName: { contains: search } },
        { visitorPhone: { contains: search } },
        { relation: { contains: search } },
        { tenant: { name: { contains: search } } },
      ];
    }

    const [total, visitors] = await Promise.all([
      prisma.visitor.count({ where: whereClause }),
      prisma.visitor.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: { entryTime: 'desc' },
        include: {
          tenant: {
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
      data: visitors,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching visitors:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch visitor logs.' });
  }
};

// Create new visitor entry log
const createVisitorEntry = async (req, res) => {
  try {
    const { userId, visitorName, visitorPhone, relation, notes } = req.body;

    const tenantId = req.user.role === 'TENANT' ? req.user.id : parseInt(userId);

    if (!tenantId || !visitorName || !visitorPhone || !relation) {
      return res.status(400).json({
        success: false,
        message: 'Tenant, Visitor Name, Phone, and Relation are required fields.',
      });
    }

    const newVisitor = await prisma.visitor.create({
      data: {
        userId: tenantId,
        visitorName,
        visitorPhone,
        relation,
        entryTime: new Date(),
        notes,
      },
      include: {
        tenant: { select: { id: true, name: true, email: true } },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Visitor entry logged successfully',
      data: newVisitor,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to record visitor entry.' });
  }
};

// Mark visitor exit time
const markVisitorExit = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedVisitor = await prisma.visitor.update({
      where: { id: parseInt(id) },
      data: { exitTime: new Date() },
    });

    res.json({
      success: true,
      message: 'Visitor exit logged successfully',
      data: updatedVisitor,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to log visitor exit.' });
  }
};

module.exports = {
  getAllVisitors,
  createVisitorEntry,
  markVisitorExit,
};
