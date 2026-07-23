const prisma = require('../config/db');

// Get all tenants with search, pagination, and SQL join with active room allocations
const getAllTenants = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    const whereClause = {
      role: 'TENANT',
    };

    if (search) {
      whereClause.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    const [total, tenants] = await Promise.all([
      prisma.user.count({ where: whereClause }),
      prisma.user.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          emergencyContact: true,
          guardianName: true,
          idProofNumber: true,
          createdAt: true,
          allocations: {
            where: { status: 'ACTIVE' },
            include: {
              room: {
                select: { id: true, roomNumber: true, sharingType: true, monthlyRent: true },
              },
            },
          },
          payments: {
            orderBy: { dueDate: 'desc' },
            take: 1,
          },
        },
      }),
    ]);

    const formattedTenants = tenants.map((tenant) => {
      const activeAllocation = tenant.allocations[0] || null;
      const latestPayment = tenant.payments[0] || null;
      return {
        id: tenant.id,
        name: tenant.name,
        email: tenant.email,
        phone: tenant.phone,
        emergencyContact: tenant.emergencyContact,
        guardianName: tenant.guardianName,
        idProofNumber: tenant.idProofNumber,
        createdAt: tenant.createdAt,
        currentRoom: activeAllocation ? activeAllocation.room : null,
        bedNumber: activeAllocation ? activeAllocation.bedNumber : null,
        checkInDate: activeAllocation ? activeAllocation.checkInDate : null,
        latestPaymentStatus: latestPayment ? latestPayment.status : 'N/A',
      };
    });

    res.json({
      success: true,
      data: formattedTenants,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching tenants:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch tenants.' });
  }
};

// Get single tenant by ID
const getTenantById = async (req, res) => {
  try {
    const { id } = req.params;
    const tenant = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        emergencyContact: true,
        guardianName: true,
        idProofNumber: true,
        createdAt: true,
        allocations: {
          include: { room: true },
          orderBy: { checkInDate: 'desc' },
        },
        payments: {
          orderBy: { dueDate: 'desc' },
        },
        complaints: {
          orderBy: { createdAt: 'desc' },
        },
        visitors: {
          orderBy: { entryTime: 'desc' },
        },
      },
    });

    if (!tenant) {
      return res.status(404).json({ success: false, message: 'Tenant not found.' });
    }

    res.json({ success: true, data: tenant });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch tenant details.' });
  }
};

// Update tenant profile (Admin action)
const updateTenant = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, emergencyContact, guardianName, idProofNumber } = req.body;

    const updatedTenant = await prisma.user.update({
      where: { id: parseInt(id) },
      data: {
        name,
        phone,
        emergencyContact,
        guardianName,
        idProofNumber,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        emergencyContact: true,
        guardianName: true,
        idProofNumber: true,
      },
    });

    res.json({
      success: true,
      message: 'Tenant updated successfully',
      data: updatedTenant,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update tenant.' });
  }
};

// Delete tenant
const deleteTenant = async (req, res) => {
  try {
    const { id } = req.params;
    const tenantId = parseInt(id);

    const activeAllocations = await prisma.allocation.count({
      where: { userId: tenantId, status: 'ACTIVE' },
    });

    if (activeAllocations > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete tenant with active room allocation. Please check-out tenant first.',
      });
    }

    await prisma.user.delete({ where: { id: tenantId } });

    res.json({ success: true, message: 'Tenant record deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete tenant.' });
  }
};

module.exports = {
  getAllTenants,
  getTenantById,
  updateTenant,
  deleteTenant,
};
