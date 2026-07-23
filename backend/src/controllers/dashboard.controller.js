const prisma = require('../config/db');

// Get Dashboard Summary and Occupancy Statistics
const getDashboardStats = async (req, res) => {
  try {
    const isTenant = req.user.role === 'TENANT';

    if (isTenant) {
      // Tenant-specific dashboard stats
      const tenantId = req.user.id;

      const [activeAllocation, pendingPayments, openComplaints, visitors] = await Promise.all([
        prisma.allocation.findFirst({
          where: { userId: tenantId, status: 'ACTIVE' },
          include: { room: true },
        }),
        prisma.rentPayment.findMany({
          where: { userId: tenantId, status: { in: ['PENDING', 'OVERDUE'] } },
        }),
        prisma.complaint.count({
          where: { userId: tenantId, status: { in: ['OPEN', 'IN_PROGRESS'] } },
        }),
        prisma.visitor.count({
          where: { userId: tenantId, exitTime: null },
        }),
      ]);

      const totalDue = pendingPayments.reduce((sum, p) => sum + p.amount, 0);

      return res.json({
        success: true,
        role: 'TENANT',
        data: {
          currentRoom: activeAllocation ? activeAllocation.room : null,
          checkInDate: activeAllocation ? activeAllocation.checkInDate : null,
          pendingRentAmount: totalDue,
          pendingRentCount: pendingPayments.length,
          openComplaintsCount: openComplaints,
          activeVisitorsCount: visitors,
        },
      });
    }

    // Admin Dashboard Statistics
    const [
      totalRooms,
      rooms,
      totalTenants,
      allocations,
      pendingPayments,
      openComplaints,
      activeVisitors,
      recentPayments,
    ] = await Promise.all([
      prisma.room.count(),
      prisma.room.findMany({
        include: {
          allocations: { where: { status: 'ACTIVE' } },
        },
      }),
      prisma.user.count({ where: { role: 'TENANT' } }),
      prisma.allocation.count({ where: { status: 'ACTIVE' } }),
      prisma.rentPayment.findMany({
        where: { status: { in: ['PENDING', 'OVERDUE'] } },
        select: { amount: true, status: true },
      }),
      prisma.complaint.count({
        where: { status: { in: ['OPEN', 'IN_PROGRESS'] } },
      }),
      prisma.visitor.count({
        where: { exitTime: null },
      }),
      prisma.rentPayment.findMany({
        take: 5,
        orderBy: { updatedAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } },
        },
      }),
    ]);

    // Compute total capacity vs occupied beds
    let totalCapacity = 0;
    let occupiedBeds = 0;

    rooms.forEach((r) => {
      totalCapacity += r.capacity;
      occupiedBeds += r.allocations.length;
    });

    const occupancyRate = totalCapacity > 0 ? ((occupiedBeds / totalCapacity) * 100).toFixed(1) : 0;

    const totalPendingAmount = pendingPayments.reduce((sum, p) => sum + p.amount, 0);
    const overdueCount = pendingPayments.filter((p) => p.status === 'OVERDUE').length;

    // Room Status breakdown
    const availableRoomsCount = rooms.filter((r) => r.status === 'AVAILABLE').length;
    const fullRoomsCount = rooms.filter((r) => r.status === 'FULL').length;
    const maintenanceRoomsCount = rooms.filter((r) => r.status === 'MAINTENANCE').length;

    res.json({
      success: true,
      role: 'ADMIN',
      data: {
        totalRooms,
        availableRoomsCount,
        fullRoomsCount,
        maintenanceRoomsCount,
        totalCapacity,
        occupiedBeds,
        vacantBeds: totalCapacity - occupiedBeds,
        occupancyRate: parseFloat(occupancyRate),
        totalTenants,
        activeAllocations: allocations,
        pendingRentAmount: totalPendingAmount,
        pendingRentCount: pendingPayments.length,
        overdueRentCount: overdueCount,
        openComplaintsCount: openComplaints,
        activeVisitorsCount: activeVisitors,
        recentPayments,
      },
    });
  } catch (error) {
    console.error('Error in dashboard stats:', error);
    res.status(500).json({ success: false, message: 'Failed to compute dashboard statistics.' });
  }
};

module.exports = {
  getDashboardStats,
};
