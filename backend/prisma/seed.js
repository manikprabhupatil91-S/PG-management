const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Database Seeding...');

  // Clean existing tables in order
  await prisma.complaint.deleteMany();
  await prisma.visitor.deleteMany();
  await prisma.rentPayment.deleteMany();
  await prisma.allocation.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();

  // Create Passwords
  const adminPassword = await bcrypt.hash('admin123', 10);
  const tenantPassword = await bcrypt.hash('tenant123', 10);

  // 1. Create Admin
  const admin = await prisma.user.create({
    data: {
      name: 'Hostel Manager (Admin)',
      email: 'admin@hostel.com',
      password: adminPassword,
      role: 'ADMIN',
      phone: '+91 9876543210',
    },
  });
  console.log('✅ Created Admin:', admin.email);

  // 2. Create Tenants
  const tenant1 = await prisma.user.create({
    data: {
      name: 'Rahul Sharma',
      email: 'rahul@gmail.com',
      password: tenantPassword,
      role: 'TENANT',
      phone: '+91 9812345678',
      emergencyContact: '+91 9812300000',
      guardianName: 'Ramesh Sharma',
      idProofNumber: 'AADH-1234-5678-9012',
    },
  });

  const tenant2 = await prisma.user.create({
    data: {
      name: 'Priya Patel',
      email: 'priya@gmail.com',
      password: tenantPassword,
      role: 'TENANT',
      phone: '+91 9823456789',
      emergencyContact: '+91 9823400000',
      guardianName: 'Suresh Patel',
      idProofNumber: 'AADH-2345-6789-0123',
    },
  });

  const tenant3 = await prisma.user.create({
    data: {
      name: 'Amit Verma',
      email: 'amit@gmail.com',
      password: tenantPassword,
      role: 'TENANT',
      phone: '+91 9834567890',
      emergencyContact: '+91 9834500000',
      guardianName: 'Mahesh Verma',
      idProofNumber: 'AADH-3456-7890-1234',
    },
  });

  const tenant4 = await prisma.user.create({
    data: {
      name: 'Sneha Reddy',
      email: 'sneha@gmail.com',
      password: tenantPassword,
      role: 'TENANT',
      phone: '+91 9845678901',
      emergencyContact: '+91 9845600000',
      guardianName: 'Venkat Reddy',
      idProofNumber: 'AADH-4567-8901-2345',
    },
  });

  console.log('✅ Created 4 Tenants');

  // 3. Create Rooms
  const room101 = await prisma.room.create({
    data: {
      roomNumber: '101',
      sharingType: 'Double Sharing',
      capacity: 2,
      monthlyRent: 8500,
      status: 'FULL',
      floor: 1,
      amenities: 'WiFi, AC, Attached Bath, Study Desk',
    },
  });

  const room102 = await prisma.room.create({
    data: {
      roomNumber: '102',
      sharingType: 'Single Room',
      capacity: 1,
      monthlyRent: 13000,
      status: 'AVAILABLE',
      floor: 1,
      amenities: 'WiFi, AC, Attached Bath, Balcony, TV',
    },
  });

  const room103 = await prisma.room.create({
    data: {
      roomNumber: '103',
      sharingType: 'Triple Sharing',
      capacity: 3,
      monthlyRent: 6500,
      status: 'AVAILABLE',
      floor: 1,
      amenities: 'WiFi, Geyser, Shared Bath, Storage Lockers',
    },
  });

  const room104 = await prisma.room.create({
    data: {
      roomNumber: '104',
      sharingType: 'Double Sharing',
      capacity: 2,
      monthlyRent: 8500,
      status: 'AVAILABLE',
      floor: 1,
      amenities: 'WiFi, AC, Attached Bath',
    },
  });

  const room201 = await prisma.room.create({
    data: {
      roomNumber: '201',
      sharingType: 'Single Deluxe',
      capacity: 1,
      monthlyRent: 15000,
      status: 'MAINTENANCE',
      floor: 2,
      amenities: 'WiFi, AC, Premium Bed, Fridge, Balcony',
    },
  });

  console.log('✅ Created 5 Rooms');

  // 4. Create Room Allocations
  await prisma.allocation.create({
    data: {
      userId: tenant1.id,
      roomId: room101.id,
      checkInDate: new Date('2026-01-10'),
      bedNumber: 1,
      status: 'ACTIVE',
      notes: 'Bed A near window',
    },
  });

  await prisma.allocation.create({
    data: {
      userId: tenant2.id,
      roomId: room101.id,
      checkInDate: new Date('2026-02-01'),
      bedNumber: 2,
      status: 'ACTIVE',
      notes: 'Bed B',
    },
  });

  await prisma.allocation.create({
    data: {
      userId: tenant3.id,
      roomId: room103.id,
      checkInDate: new Date('2026-03-15'),
      bedNumber: 1,
      status: 'ACTIVE',
      notes: 'Bed 1',
    },
  });

  console.log('✅ Created Allocations');

  // 5. Create Rent Payments & Pending Rent Alerts
  const now = new Date();
  const lastMonthDueDate = new Date(now.getFullYear(), now.getMonth() - 1, 5);
  const currentMonthDueDate = new Date(now.getFullYear(), now.getMonth(), 5);

  // Paid Payment for Rahul
  await prisma.rentPayment.create({
    data: {
      userId: tenant1.id,
      monthYear: 'June 2026',
      amount: 8500,
      dueDate: lastMonthDueDate,
      paidDate: new Date(now.getFullYear(), now.getMonth() - 1, 3),
      status: 'PAID',
      paymentMethod: 'UPI',
      transactionId: 'UPI-9988776655',
    },
  });

  // Pending Payment for Rahul (Current Month)
  await prisma.rentPayment.create({
    data: {
      userId: tenant1.id,
      monthYear: 'July 2026',
      amount: 8500,
      dueDate: currentMonthDueDate,
      status: 'PENDING',
      notes: 'Due by 5th July',
    },
  });

  // Overdue Payment for Priya Patel
  await prisma.rentPayment.create({
    data: {
      userId: tenant2.id,
      monthYear: 'June 2026',
      amount: 8500,
      dueDate: lastMonthDueDate,
      status: 'OVERDUE',
      notes: 'Second reminder sent to tenant',
    },
  });

  // Overdue Payment for Priya Patel (July)
  await prisma.rentPayment.create({
    data: {
      userId: tenant2.id,
      monthYear: 'July 2026',
      amount: 8500,
      dueDate: currentMonthDueDate,
      status: 'PENDING',
    },
  });

  // Paid Payment for Amit Verma
  await prisma.rentPayment.create({
    data: {
      userId: tenant3.id,
      monthYear: 'July 2026',
      amount: 6500,
      dueDate: currentMonthDueDate,
      paidDate: new Date(now.getFullYear(), now.getMonth(), 2),
      status: 'PAID',
      paymentMethod: 'Bank Transfer',
      transactionId: 'IMPS-1122334455',
    },
  });

  console.log('✅ Created Rent Payment Records');

  // 6. Create Visitors
  await prisma.visitor.create({
    data: {
      userId: tenant1.id,
      visitorName: 'Karan Sharma',
      visitorPhone: '+91 9988771122',
      relation: 'Brother',
      entryTime: new Date(Date.now() - 3 * 3600 * 1000), // 3 hours ago
      notes: 'Visiting for weekend study',
    },
  });

  await prisma.visitor.create({
    data: {
      userId: tenant2.id,
      visitorName: 'Suresh Patel',
      visitorPhone: '+91 9823400000',
      relation: 'Father',
      entryTime: new Date(Date.now() - 24 * 3600 * 1000), // yesterday
      exitTime: new Date(Date.now() - 22 * 3600 * 1000),
      notes: 'Delivered luggage',
    },
  });

  console.log('✅ Created Visitor Log');

  // 7. Create Complaints
  await prisma.complaint.create({
    data: {
      userId: tenant1.id,
      title: 'Bathroom Tap Leaking',
      category: 'Plumbing',
      description: 'The tap in Room 101 bathroom is continuously dripping water.',
      status: 'OPEN',
      priority: 'MEDIUM',
    },
  });

  await prisma.complaint.create({
    data: {
      userId: tenant2.id,
      title: 'WiFi Connection Intermittent',
      category: 'WiFi',
      description: 'WiFi signal drops frequently on the 1st floor near room 101.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      adminNotes: 'Assigned router technician for 1st floor AP check.',
    },
  });

  await prisma.complaint.create({
    data: {
      userId: tenant3.id,
      title: 'AC Filter Cleaning Request',
      category: 'Electrical',
      description: 'AC cooling is low, needs filter cleaning.',
      status: 'RESOLVED',
      priority: 'LOW',
      adminNotes: 'Technician cleaned filters on July 20.',
    },
  });

  console.log('✅ Created Complaints');
  console.log('🎉 Database Seeding Completed Successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
