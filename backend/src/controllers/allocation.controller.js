const prisma = require('../config/db');

// Allocate Room / Check-in Student
const checkIn = async (req, res) => {
  try {
    const { userId, roomId, bedNumber, notes, generatePayment = true } = req.body;

    if (!userId || !roomId) {
      return res.status(400).json({ success: false, message: 'Tenant ID and Room ID are required.' });
    }

    const tenantId = parseInt(userId);
    const targetRoomId = parseInt(roomId);

    // Verify Tenant exists
    const tenant = await prisma.user.findUnique({ where: { id: tenantId } });
    if (!tenant || tenant.role !== 'TENANT') {
      return res.status(404).json({ success: false, message: 'Valid tenant not found.' });
    }

    // Check if tenant already has an active allocation
    const existingAllocation = await prisma.allocation.findFirst({
      where: { userId: tenantId, status: 'ACTIVE' },
    });

    if (existingAllocation) {
      return res.status(400).json({
        success: false,
        message: 'Tenant is already allocated to a room. Please check-out first.',
      });
    }

    // Check Room capacity and status
    const room = await prisma.room.findUnique({
      where: { id: targetRoomId },
      include: {
        allocations: { where: { status: 'ACTIVE' } },
      },
    });

    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found.' });
    }

    if (room.status === 'MAINTENANCE') {
      return res.status(400).json({ success: false, message: 'Room is currently under maintenance.' });
    }

    if (room.allocations.length >= room.capacity) {
      return res.status(400).json({ success: false, message: 'Room is already full.' });
    }

    // Create Allocation record
    const newAllocation = await prisma.allocation.create({
      data: {
        userId: tenantId,
        roomId: targetRoomId,
        bedNumber: parseInt(bedNumber) || room.allocations.length + 1,
        checkInDate: new Date(),
        status: 'ACTIVE',
        notes: notes || 'Checked in via Admin',
      },
      include: {
        room: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    // Update Room status to FULL if capacity reached
    const newOccupantCount = room.allocations.length + 1;
    if (newOccupantCount >= room.capacity) {
      await prisma.room.update({
        where: { id: targetRoomId },
        data: { status: 'FULL' },
      });
    }

    // Optionally generate current month Rent Payment record
    if (generatePayment) {
      const now = new Date();
      const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const monthYear = `${monthNames[now.getMonth()]} ${now.getFullYear()}`;
      const dueDate = new Date(now.getFullYear(), now.getMonth(), 5);

      await prisma.rentPayment.create({
        data: {
          userId: tenantId,
          monthYear,
          amount: room.monthlyRent,
          dueDate,
          status: 'PENDING',
          notes: 'Auto-generated on room check-in',
        },
      });
    }

    res.status(201).json({
      success: true,
      message: `Tenant ${tenant.name} checked into Room ${room.roomNumber} successfully.`,
      data: newAllocation,
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ success: false, message: 'Failed to process room check-in.' });
  }
};

// Check-out Student
const checkOut = async (req, res) => {
  try {
    const { allocationId } = req.params;
    const { notes } = req.body;

    const allocId = parseInt(allocationId);

    const allocation = await prisma.allocation.findUnique({
      where: { id: allocId },
      include: { room: true, user: true },
    });

    if (!allocation || allocation.status !== 'ACTIVE') {
      return res.status(404).json({ success: false, message: 'Active allocation record not found.' });
    }

    // Update allocation to CHECKED_OUT
    const updatedAllocation = await prisma.allocation.update({
      where: { id: allocId },
      data: {
        status: 'CHECKED_OUT',
        checkOutDate: new Date(),
        notes: notes ? `${allocation.notes || ''} | Out: ${notes}` : allocation.notes,
      },
    });

    // Update Room status to AVAILABLE if room was FULL
    if (allocation.room.status === 'FULL') {
      await prisma.room.update({
        where: { id: allocation.roomId },
        data: { status: 'AVAILABLE' },
      });
    }

    res.json({
      success: true,
      message: `Tenant ${allocation.user.name} checked out from Room ${allocation.room.roomNumber} successfully.`,
      data: updatedAllocation,
    });
  } catch (error) {
    console.error('Check-out error:', error);
    res.status(500).json({ success: false, message: 'Failed to process check-out.' });
  }
};

// Get all allocation logs
const getAllocationHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status || '';
    const skip = (page - 1) * limit;

    const whereClause = {};
    if (status) whereClause.status = status;

    const [total, allocations] = await Promise.all([
      prisma.allocation.count({ where: whereClause }),
      prisma.allocation.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: { checkInDate: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true, phone: true } },
          room: { select: { id: true, roomNumber: true, sharingType: true, monthlyRent: true } },
        },
      }),
    ]);

    res.json({
      success: true,
      data: allocations,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch allocation history.' });
  }
};

module.exports = {
  checkIn,
  checkOut,
  getAllocationHistory,
};
