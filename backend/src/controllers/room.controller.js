const prisma = require('../config/db');

// Get all rooms with Search, Filtering & Pagination
const getAllRooms = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const status = req.query.status || '';
    const skip = (page - 1) * limit;

    const whereClause = {};

    if (search) {
      whereClause.OR = [
        { roomNumber: { contains: search } },
        { sharingType: { contains: search } },
        { amenities: { contains: search } },
      ];
    }

    if (status) {
      whereClause.status = status;
    }

    const [total, rooms] = await Promise.all([
      prisma.room.count({ where: whereClause }),
      prisma.room.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: { roomNumber: 'asc' },
        include: {
          allocations: {
            where: { status: 'ACTIVE' },
            include: {
              user: {
                select: { id: true, name: true, email: true, phone: true },
              },
            },
          },
        },
      }),
    ]);

    // Format rooms with computed occupied bed count
    const formattedRooms = rooms.map((room) => ({
      ...room,
      occupiedBeds: room.allocations.length,
      availableBeds: room.capacity - room.allocations.length,
    }));

    res.json({
      success: true,
      data: formattedRooms,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching rooms:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch rooms.' });
  }
};

// Get single room by ID
const getRoomById = async (req, res) => {
  try {
    const { id } = req.params;
    const room = await prisma.room.findUnique({
      where: { id: parseInt(id) },
      include: {
        allocations: {
          where: { status: 'ACTIVE' },
          include: {
            user: { select: { id: true, name: true, email: true, phone: true } },
          },
        },
      },
    });

    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found.' });
    }

    res.json({
      success: true,
      data: {
        ...room,
        occupiedBeds: room.allocations.length,
        availableBeds: room.capacity - room.allocations.length,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch room details.' });
  }
};

// Create Room (Admin only)
const createRoom = async (req, res) => {
  try {
    const { roomNumber, sharingType, capacity, monthlyRent, floor, amenities, status } = req.body;

    if (!roomNumber || !capacity || !monthlyRent) {
      return res.status(400).json({ success: false, message: 'Room number, capacity, and monthly rent are required.' });
    }

    const existingRoom = await prisma.room.findUnique({ where: { roomNumber } });
    if (existingRoom) {
      return res.status(400).json({ success: false, message: `Room ${roomNumber} already exists.` });
    }

    const newRoom = await prisma.room.create({
      data: {
        roomNumber,
        sharingType: sharingType || 'Double Sharing',
        capacity: parseInt(capacity),
        monthlyRent: parseFloat(monthlyRent),
        floor: parseInt(floor) || 1,
        amenities: amenities || 'WiFi, AC, Attached Bath',
        status: status || 'AVAILABLE',
      },
    });

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: newRoom,
    });
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({ success: false, message: 'Failed to create room.' });
  }
};

// Update Room
const updateRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const { roomNumber, sharingType, capacity, monthlyRent, floor, amenities, status } = req.body;

    const roomId = parseInt(id);
    const existingRoom = await prisma.room.findUnique({ where: { id: roomId } });

    if (!existingRoom) {
      return res.status(404).json({ success: false, message: 'Room not found.' });
    }

    const updatedRoom = await prisma.room.update({
      where: { id: roomId },
      data: {
        roomNumber: roomNumber !== undefined ? roomNumber : existingRoom.roomNumber,
        sharingType: sharingType !== undefined ? sharingType : existingRoom.sharingType,
        capacity: capacity !== undefined ? parseInt(capacity) : existingRoom.capacity,
        monthlyRent: monthlyRent !== undefined ? parseFloat(monthlyRent) : existingRoom.monthlyRent,
        floor: floor !== undefined ? parseInt(floor) : existingRoom.floor,
        amenities: amenities !== undefined ? amenities : existingRoom.amenities,
        status: status !== undefined ? status : existingRoom.status,
      },
    });

    res.json({
      success: true,
      message: 'Room updated successfully',
      data: updatedRoom,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update room.' });
  }
};

// Delete Room
const deleteRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const roomId = parseInt(id);

    const activeAllocations = await prisma.allocation.count({
      where: { roomId, status: 'ACTIVE' },
    });

    if (activeAllocations > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete room with active occupants. Please check-out occupants first.',
      });
    }

    await prisma.room.delete({ where: { id: roomId } });

    res.json({ success: true, message: 'Room deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete room.' });
  }
};

module.exports = {
  getAllRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
};
