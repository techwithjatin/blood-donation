import prisma from '../config/prisma.js';

/**
 * Helper to log admin actions
 */
const logActivity = async (adminId, action, targetType, targetId, details, req) => {
  try {
    const ip = req?.headers['x-forwarded-for'] || req?.socket?.remoteAddress || '127.0.0.1';
    await prisma.adminActivity.create({
      data: {
        adminId,
        action,
        targetType,
        targetId: targetId ? Number(targetId) : null,
        details,
        ipAddress: typeof ip === 'string' ? ip : String(ip),
      },
    });
  } catch (err) {
    console.warn('Failed to log admin activity:', err.message);
  }
};

/**
 * @desc    Get admin statistics overview
 * @route   GET /api/admin/stats
 * @access  Private (Admin)
 */
export const getAdminStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalDonors,
      totalRequesters,
      activeRequests,
      completedRequests,
      pendingVerifications,
      completedDonations,
      hospitalsCount,
      recentActivities,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'DONOR' } }),
      prisma.user.count({ where: { role: 'REQUESTER' } }),
      prisma.bloodRequest.count({ where: { status: { in: ['PENDING', 'MATCHED'] } } }),
      prisma.bloodRequest.count({ where: { status: 'FULFILLED' } }),
      prisma.user.count({ where: { isVerified: false, role: 'DONOR' } }),
      prisma.donation.count({ where: { status: 'COMPLETED' } }),
      prisma.hospital.count(),
      prisma.adminActivity.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: {
          admin: {
            select: { name: true, email: true },
          },
        },
      }),
    ]);

    // Blood group breakdown across registered donors
    const donorProfiles = await prisma.donorProfile.groupBy({
      by: ['bloodGroup'],
      _count: { bloodGroup: true },
    });

    const bloodGroupDistribution = donorProfiles.map((item) => ({
      bloodGroup: item.bloodGroup,
      count: item._count.bloodGroup,
    }));

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalDonors,
        totalRequesters,
        activeRequests,
        completedRequests,
        pendingVerifications,
        completedDonations,
        hospitalsCount,
        bloodGroupDistribution,
        recentActivities,
      },
    });
  } catch (error) {
    console.error('getAdminStats error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve admin stats',
    });
  }
};

/**
 * @desc    Get all users with search and filter
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
export const getAllUsers = async (req, res) => {
  try {
    const { role, status, search } = req.query;

    const whereClause = {};

    if (role) {
      whereClause.role = role.toUpperCase();
    }

    if (status) {
      whereClause.status = status.toUpperCase();
    }

    if (search && search.trim()) {
      whereClause.OR = [
        { name: { contains: search.trim() } },
        { email: { contains: search.trim() } },
        { phone: { contains: search.trim() } },
      ];
    }

    const users = await prisma.user.findMany({
      where: whereClause,
      include: {
        donorProfile: true,
        _count: {
          select: {
            bloodRequests: true,
            donations: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    const sanitizedUsers = users.map((u) => {
      const { password, ...safeUser } = u;
      return safeUser;
    });

    return res.status(200).json({
      success: true,
      users: sanitizedUsers,
    });
  } catch (error) {
    console.error('getAllUsers error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve users',
    });
  }
};

/**
 * @desc    Toggle user status (ACTIVE / SUSPENDED)
 * @route   PUT /api/admin/users/:id/status
 * @access  Private (Admin)
 */
export const toggleUserStatus = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    const { status } = req.body;

    if (!['ACTIVE', 'SUSPENDED'].includes(status?.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: 'Status must be ACTIVE or SUSPENDED',
      });
    }

    // Prevent admin from suspending themselves
    if (userId === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot suspend your own administrator account',
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { status: status.toUpperCase() },
      select: { id: true, name: true, email: true, status: true },
    });

    await logActivity(
      req.user.id,
      status.toUpperCase() === 'SUSPENDED' ? 'SUSPEND_USER' : 'ACTIVATE_USER',
      'User',
      userId,
      `Changed user ${updatedUser.email} status to ${updatedUser.status}`,
      req
    );

    return res.status(200).json({
      success: true,
      message: `User status changed to ${updatedUser.status}`,
      user: updatedUser,
    });
  } catch (error) {
    console.error('toggleUserStatus error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update user status',
    });
  }
};

/**
 * @desc    Verify or Unverify user profile
 * @route   PUT /api/admin/users/:id/verify
 * @access  Private (Admin)
 */
export const toggleUserVerification = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    const { isVerified } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { isVerified: Boolean(isVerified) },
      select: { id: true, name: true, email: true, isVerified: true },
    });

    await logActivity(
      req.user.id,
      updatedUser.isVerified ? 'VERIFY_USER' : 'UNVERIFY_USER',
      'User',
      userId,
      `Set isVerified to ${updatedUser.isVerified} for ${updatedUser.email}`,
      req
    );

    return res.status(200).json({
      success: true,
      message: `User verification updated to ${updatedUser.isVerified}`,
      user: updatedUser,
    });
  } catch (error) {
    console.error('toggleUserVerification error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update user verification',
    });
  }
};

/**
 * @desc    Get all emergency blood requests for admin review
 * @route   GET /api/admin/requests
 * @access  Private (Admin)
 */
export const getAdminRequests = async (req, res) => {
  try {
    const requests = await prisma.bloodRequest.findMany({
      include: {
        requester: {
          select: { id: true, name: true, email: true, phone: true },
        },
        responses: {
          include: {
            donor: {
              select: { id: true, name: true, phone: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return res.status(200).json({
      success: true,
      requests,
    });
  } catch (error) {
    console.error('getAdminRequests error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve requests',
    });
  }
};

/**
 * @desc    Get all hospitals
 * @route   GET /api/admin/hospitals
 * @access  Public (or Admin)
 */
export const getHospitals = async (req, res) => {
  try {
    const hospitals = await prisma.hospital.findMany({
      orderBy: { name: 'asc' },
    });

    return res.status(200).json({
      success: true,
      hospitals,
    });
  } catch (error) {
    console.error('getHospitals error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve hospitals',
    });
  }
};

/**
 * @desc    Add new hospital
 * @route   POST /api/admin/hospitals
 * @access  Private (Admin)
 */
export const addHospital = async (req, res) => {
  try {
    const { name, city, address, phone } = req.body;

    if (!name || !city || !address || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name, city, address, and phone are all required for hospital registration.',
      });
    }

    const hospital = await prisma.hospital.create({
      data: {
        name: name.trim(),
        city: city.trim(),
        address: address.trim(),
        phone: phone.trim(),
        isVerified: true,
      },
    });

    await logActivity(
      req.user.id,
      'CREATE_HOSPITAL',
      'Hospital',
      hospital.id,
      `Registered new hospital: ${hospital.name} in ${hospital.city}`,
      req
    );

    return res.status(201).json({
      success: true,
      message: 'Hospital registered successfully',
      hospital,
    });
  } catch (error) {
    console.error('addHospital error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to register hospital',
    });
  }
};

/**
 * @desc    Toggle hospital verification
 * @route   PUT /api/admin/hospitals/:id/verify
 * @access  Private (Admin)
 */
export const toggleHospitalVerification = async (req, res) => {
  try {
    const hospitalId = Number(req.params.id);
    const { isVerified } = req.body;

    const hospital = await prisma.hospital.update({
      where: { id: hospitalId },
      data: { isVerified: Boolean(isVerified) },
    });

    await logActivity(
      req.user.id,
      hospital.isVerified ? 'VERIFY_HOSPITAL' : 'UNVERIFY_HOSPITAL',
      'Hospital',
      hospital.id,
      `Updated hospital verification for ${hospital.name} to ${hospital.isVerified}`,
      req
    );

    return res.status(200).json({
      success: true,
      message: `Hospital verification updated to ${hospital.isVerified}`,
      hospital,
    });
  } catch (error) {
    console.error('toggleHospitalVerification error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update hospital verification',
    });
  }
};

