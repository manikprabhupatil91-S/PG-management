const prisma = require('../config/db');

// Get all complaints with filtering & pagination
const getAllComplaints = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status || '';
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    const whereClause = {};

    if (req.user.role === 'TENANT') {
      whereClause.userId = req.user.id;
    }

    if (status) {
      whereClause.status = status;
    }

    if (search) {
      whereClause.OR = [
        { title: { contains: search } },
        { category: { contains: search } },
        { description: { contains: search } },
        { tenant: { name: { contains: search } } },
      ];
    }

    const [total, complaints] = await Promise.all([
      prisma.complaint.count({ where: whereClause }),
      prisma.complaint.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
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
      data: complaints,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching complaints:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch complaints.' });
  }
};

// Log new complaint
const createComplaint = async (req, res) => {
  try {
    const { title, category, description, priority } = req.body;

    if (!title || !category || !description) {
      return res.status(400).json({ success: false, message: 'Title, category, and description are required.' });
    }

    const newComplaint = await prisma.complaint.create({
      data: {
        userId: req.user.id,
        title,
        category,
        description,
        priority: priority || 'MEDIUM',
        status: 'OPEN',
      },
      include: {
        tenant: { select: { id: true, name: true, email: true } },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: newComplaint,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit complaint.' });
  }
};

// Update complaint status & admin notes
const updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const complaintId = parseInt(id);
    const existing = await prisma.complaint.findUnique({ where: { id: complaintId } });

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Complaint ticket not found.' });
    }

    const updatedComplaint = await prisma.complaint.update({
      where: { id: complaintId },
      data: {
        status: status || existing.status,
        adminNotes: adminNotes !== undefined ? adminNotes : existing.adminNotes,
      },
      include: {
        tenant: { select: { id: true, name: true, email: true } },
      },
    });

    res.json({
      success: true,
      message: 'Complaint status updated successfully',
      data: updatedComplaint,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update complaint status.' });
  }
};

module.exports = {
  getAllComplaints,
  createComplaint,
  updateComplaintStatus,
};
