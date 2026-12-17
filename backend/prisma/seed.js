import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clean existing records in reverse dependency order
  await prisma.adminActivity.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.requestResponse.deleteMany();
  await prisma.donation.deleteMany();
  await prisma.bloodRequest.deleteMany();
  await prisma.donorProfile.deleteMany();
  await prisma.hospital.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing database records.');

  // Password hashes
  const salt = await bcrypt.genSalt(10);
  const adminPasswordHash = await bcrypt.hash('Admin@123', salt);
  const donorPasswordHash = await bcrypt.hash('Donor@123', salt);
  const requesterPasswordHash = await bcrypt.hash('Requester@123', salt);

  // 1. Create Hospitals
  const hospitals = await Promise.all([
    prisma.hospital.create({
      data: {
        name: 'City Care Hospital & Trauma Center',
        city: 'Mumbai',
        address: '102 Medical Enclave, Andheri West',
        phone: '+91 98200 11223',
        isVerified: true,
      },
    }),
    prisma.hospital.create({
      data: {
        name: 'Apex Super Specialty Hospital',
        city: 'New Delhi',
        address: '14 Ring Road, Saket',
        phone: '+91 98111 22334',
        isVerified: true,
      },
    }),
    prisma.hospital.create({
      data: {
        name: 'St. Jude Life Medical Center',
        city: 'Bangalore',
        address: '77 Bannerghatta Road, Koramangala',
        phone: '+91 98450 33445',
        isVerified: true,
      },
    }),
    prisma.hospital.create({
      data: {
        name: 'Metro Emergency General Hospital',
        city: 'Pune',
        address: '45 Shivaji Nagar',
        phone: '+91 98220 44556',
        isVerified: true,
      },
    }),
  ]);

  console.log(`🏥 Created ${hospitals.length} verified hospitals.`);

  // 2. Create Admin User
  const admin = await prisma.user.create({
    data: {
      name: 'System Administrator',
      email: 'admin@bloodfinder.org',
      password: adminPasswordHash,
      phone: '+91 90000 00001',
      role: 'ADMIN',
      isVerified: true,
      status: 'ACTIVE',
    },
  });

  console.log(`🛡️ Created Admin: ${admin.email}`);

  // 3. Create Donors with Profiles
  const donorSeeds = [
    {
      name: 'Rahul Sharma',
      email: 'rahul.donor@gmail.com',
      phone: '+91 98201 11001',
      bloodGroup: 'O-', // Universal donor
      city: 'Mumbai',
      state: 'Maharashtra',
      address: 'Bandra West, Mumbai',
      latitude: 19.0596,
      longitude: 72.8295,
      isAvailable: true,
      totalDonations: 6,
      medicalNotes: 'Fit, regular donor, no known allergies.',
    },
    {
      name: 'Priya Patel',
      email: 'priya.donor@gmail.com',
      phone: '+91 98202 22002',
      bloodGroup: 'O+',
      city: 'Mumbai',
      state: 'Maharashtra',
      address: 'Dadar, Mumbai',
      latitude: 19.0178,
      longitude: 72.8478,
      isAvailable: true,
      totalDonations: 4,
      medicalNotes: 'Hemoglobin 13.8 g/dL verified.',
    },
    {
      name: 'Amit Verma',
      email: 'amit.donor@gmail.com',
      phone: '+91 98112 33003',
      bloodGroup: 'A+',
      city: 'New Delhi',
      state: 'Delhi',
      address: 'Connaught Place, New Delhi',
      latitude: 28.6304,
      longitude: 77.2177,
      isAvailable: true,
      totalDonations: 3,
      medicalNotes: 'Eligible and verified donor.',
    },
    {
      name: 'Sneha Kulkarni',
      email: 'sneha.donor@gmail.com',
      phone: '+91 98223 44004',
      bloodGroup: 'B+',
      city: 'Pune',
      state: 'Maharashtra',
      address: 'Kothrud, Pune',
      latitude: 18.5074,
      longitude: 73.8077,
      isAvailable: true,
      totalDonations: 5,
      medicalNotes: 'Regular platelet and whole blood donor.',
    },
    {
      name: 'Vikram Rao',
      email: 'vikram.donor@gmail.com',
      phone: '+91 98451 55005',
      bloodGroup: 'AB+', // Universal plasma donor
      city: 'Bangalore',
      state: 'Karnataka',
      address: 'Indiranagar, Bangalore',
      latitude: 12.9784,
      longitude: 77.6408,
      isAvailable: false, // Currently resting post-donation
      totalDonations: 8,
      medicalNotes: 'Donated 3 weeks ago; available again next month.',
    },
    {
      name: 'Ananya Das',
      email: 'ananya.donor@gmail.com',
      phone: '+91 98311 66006',
      bloodGroup: 'A-',
      city: 'New Delhi',
      state: 'Delhi',
      address: 'Hauz Khas, New Delhi',
      latitude: 28.5494,
      longitude: 77.2001,
      isAvailable: true,
      totalDonations: 2,
      medicalNotes: 'Eligible; last donation 4 months ago.',
    },
    {
      name: 'Rohan Mehra',
      email: 'rohan.donor@gmail.com',
      phone: '+91 98203 77007',
      bloodGroup: 'B-',
      city: 'Mumbai',
      state: 'Maharashtra',
      address: 'Powai, Mumbai',
      latitude: 19.1176,
      longitude: 72.9060,
      isAvailable: true,
      totalDonations: 1,
      medicalNotes: 'Young healthy donor, registered last month.',
    },
  ];

  const createdDonors = [];
  for (const item of donorSeeds) {
    const user = await prisma.user.create({
      data: {
        name: item.name,
        email: item.email,
        password: donorPasswordHash,
        phone: item.phone,
        role: 'DONOR',
        isVerified: true,
        status: 'ACTIVE',
        donorProfile: {
          create: {
            bloodGroup: item.bloodGroup,
            city: item.city,
            state: item.state,
            address: item.address,
            latitude: item.latitude,
            longitude: item.longitude,
            isAvailable: item.isAvailable,
            totalDonations: item.totalDonations,
            medicalNotes: item.medicalNotes,
            lastDonationDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000), // 45 days ago
          },
        },
      },
      include: {
        donorProfile: true,
      },
    });
    createdDonors.push(user);
  }

  console.log(`🩸 Created ${createdDonors.length} donors with matching profiles.`);

  // 4. Create Requesters (Patients / Family Members)
  const requester1 = await prisma.user.create({
    data: {
      name: 'Deepak Joshi',
      email: 'deepak.requester@gmail.com',
      password: requesterPasswordHash,
      phone: '+91 98209 88111',
      role: 'REQUESTER',
      isVerified: true,
      status: 'ACTIVE',
    },
  });

  const requester2 = await prisma.user.create({
    data: {
      name: 'Kavita Sen',
      email: 'kavita.requester@gmail.com',
      password: requesterPasswordHash,
      phone: '+91 98119 88222',
      role: 'REQUESTER',
      isVerified: true,
      status: 'ACTIVE',
    },
  });

  console.log(`👥 Created 2 Requesters: ${requester1.email}, ${requester2.email}`);

  // 5. Create Emergency Blood Requests
  const request1 = await prisma.bloodRequest.create({
    data: {
      requesterId: requester1.id,
      patientName: 'Aarav Joshi',
      bloodGroup: 'O-',
      unitsRequired: 2,
      unitsFulfilled: 1,
      hospitalName: hospitals[0].name,
      hospitalAddress: hospitals[0].address,
      city: 'Mumbai',
      contactPhone: '+91 98209 88111',
      requiredDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      urgency: 'CRITICAL',
      status: 'MATCHED',
      notes: 'Emergency surgical procedure scheduled. Requires 2 units of O- blood.',
    },
  });

  const request2 = await prisma.bloodRequest.create({
    data: {
      requesterId: requester2.id,
      patientName: 'Sunita Sen',
      bloodGroup: 'A+',
      unitsRequired: 1,
      unitsFulfilled: 0,
      hospitalName: hospitals[1].name,
      hospitalAddress: hospitals[1].address,
      city: 'New Delhi',
      contactPhone: '+91 98119 88222',
      requiredDate: new Date(Date.now() + 48 * 60 * 60 * 1000), // In 2 days
      urgency: 'URGENT',
      status: 'PENDING',
      notes: 'Thalassemia regular transfusion requirement.',
    },
  });

  const request3 = await prisma.bloodRequest.create({
    data: {
      requesterId: requester1.id,
      patientName: 'Rajesh Joshi',
      bloodGroup: 'B+',
      unitsRequired: 1,
      unitsFulfilled: 1,
      hospitalName: hospitals[3].name,
      hospitalAddress: hospitals[3].address,
      city: 'Pune',
      contactPhone: '+91 98209 88111',
      requiredDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Past
      urgency: 'NORMAL',
      status: 'FULFILLED',
      notes: 'Elective orthopedic surgery transfusion completed.',
    },
  });

  console.log(`🚨 Created 3 Blood Requests with various urgency & statuses.`);

  // 6. Create Request Responses (with donor consent)
  const donorRahul = createdDonors.find((d) => d.email === 'rahul.donor@gmail.com');
  const response1 = await prisma.requestResponse.create({
    data: {
      requestId: request1.id,
      donorId: donorRahul.id,
      status: 'ACCEPTED',
      donorConsentToShareContact: true,
      message: 'I can reach City Care Hospital within 2 hours. Happy to donate.',
    },
  });

  // 7. Create Donation Record
  const donorSneha = createdDonors.find((d) => d.email === 'sneha.donor@gmail.com');
  await prisma.donation.create({
    data: {
      donorId: donorSneha.id,
      requestId: request3.id,
      bloodGroup: 'B+',
      units: 1,
      hospitalName: hospitals[3].name,
      status: 'COMPLETED',
      verifiedByAdmin: true,
      donationDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
  });

  // 8. Create In-App Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: requester1.id,
        title: 'Donor Accepted Your Request',
        message: 'Rahul Sharma accepted your request for Aarav Joshi at City Care Hospital.',
        type: 'ACCEPTANCE',
        isRead: false,
        link: '/requester/dashboard',
      },
      {
        userId: donorRahul.id,
        title: 'New Emergency Match Nearby',
        message: 'A critical emergency blood request for O- was posted in Mumbai.',
        type: 'REQUEST',
        isRead: true,
        link: '/donor/dashboard',
      },
      {
        userId: admin.id,
        title: 'New Emergency Request Submitted',
        message: 'Critical blood request #1 submitted for City Care Hospital & Trauma Center.',
        type: 'SYSTEM',
        isRead: false,
        link: '/admin/dashboard',
      },
    ],
  });

  // 9. Admin Activity Log
  await prisma.adminActivity.create({
    data: {
      adminId: admin.id,
      action: 'VERIFY_HOSPITAL',
      targetType: 'Hospital',
      targetId: hospitals[0].id,
      details: 'Verified accreditation and emergency contact for City Care Hospital.',
      ipAddress: '127.0.0.1',
    },
  });

  console.log('✅ Seed completed successfully!');
  console.log('----------------------------------------------------');
  console.log('Sample Accounts for Testing:');
  console.log('1. Admin:     admin@bloodfinder.org     | Password: Admin@123');
  console.log('2. Donor:     rahul.donor@gmail.com     | Password: Donor@123 (O-)');
  console.log('3. Donor:     priya.donor@gmail.com     | Password: Donor@123 (O+)');
  console.log('4. Donor:     amit.donor@gmail.com      | Password: Donor@123 (A+)');
  console.log('5. Requester: deepak.requester@gmail.com | Password: Requester@123');
  console.log('----------------------------------------------------');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

