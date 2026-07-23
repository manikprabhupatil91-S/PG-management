const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_hostel_pg_key_2026_interview_demo';

// Login User (Admin or Tenant)
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        allocations: {
          where: { status: 'ACTIVE' },
          include: { room: true },
        },
      },
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Omit password from response
    const { password: _, ...userData } = user;

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userData,
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

// Register New Tenant (Admin action or direct registration)
const registerTenant = async (req, res) => {
  try {
    const { name, email, password, phone, emergencyContact, guardianName, idProofNumber } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newTenant = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'TENANT',
        phone,
        emergencyContact,
        guardianName,
        idProofNumber,
      },
    });

    const { password: _, ...userData } = newTenant;

    res.status(201).json({
      success: true,
      message: 'Tenant registered successfully',
      tenant: userData,
    });
  } catch (error) {
    console.error('Register Tenant Error:', error);
    res.status(500).json({ success: false, message: 'Failed to register tenant.' });
  }
};

// Get current logged-in user profile
const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        allocations: {
          where: { status: 'ACTIVE' },
          include: { room: true },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const { password, ...userData } = user;
    res.json({ success: true, user: userData });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching user details.' });
  }
};

module.exports = {
  login,
  registerTenant,
  getMe,
};
