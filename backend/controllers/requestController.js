import prisma from '../config/prisma.js';
import { isValidBloodGroup } from '../utils/validators.js';
import { getCompatibleDonorGroups } from '../services/matchingService.js';

/**
 * @desc    Create a new emergency blood request
 * @route   POST /api/requests
 * @access  Private (Requester, Admin)
 */
export const createRequest = async (req, res) => {
  try {
    const {
      patientName,
      bloodGroup,
      unitsRequired,
      hospitalName,
      hospitalAddress,
      city,
      contactPhone,
      requiredDate,
      urgency = 'NORMAL',
      notes,
    } = req.body;

    // Validation
    if (!patientName || !bloodGroup || !unitsRequired || !hospitalName || !city || !contactPhone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: patient name, blood group, units, hospital, city, and contact phone.',
      });
    }

    const normalizedBloodGroup = bloodGroup.trim().toUpperCase();
    if (!isValidBloodGroup(normalizedBloodGroup)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blood group specified.',
      });
    }

    const parsedUnits = parseInt(unitsRequired, 10);
    if (isNaN(parsedUnits) || parsedUnits <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Units required must be at least 1.',
      });
    }

    const normalizedUrgency = ['CRITICAL', 'URGENT', 'NORMAL'].includes(urgency?.toUpperCase())
      ? urgency.toUpperCase()
      : 'NORMAL';

    const parsedDate = requiredDate ? new Date(requiredDate) : new Date(Date.now() + 24 * 60 * 60 * 1000);

    // Create Blood Request
    const request = await prisma.bloodRequest.create({
      data: {
        requesterId: req.user.id,
        patientName: patientName.trim(),
        bloodGroup: normalizedBloodGroup,
        unitsRequired: parsedUnits,
        unitsFulfilled: 0,
        hospitalName: hospitalName.trim(),
        hospitalAddress: hospitalAddress ? hospitalAddress.trim() : null,
        city: city.trim(),
        contactPhone: contactPhone.trim(),
        requiredDate: parsedDate,
        urgency: normalizedUrgency,
        status: 'PENDING',
        notes: notes ? notes.trim() : null,
      },
    });

    // Notify matching available donors in background
    try {
      const compatibleGroups = getCompatibleDonorGroups(normalizedBloodGroup);
      const matchingDonors = await prisma.donorProfile.findMany({
        where: {
          bloodGroup: { in: compatibleGroups },
          city: { contains: city.trim() },
          isAvailable: true,
          user: { status: 'ACTIVE' },
        },
        select: { userId: true },
      });

      if (matchingDonors.length > 0) {
        const notificationsData = matchingDonors.map((d) => ({
          userId: d.userId,
          title: `Emergency: ${normalizedBloodGroup} Blood Needed in ${city.trim()}`,
          message: `${normalizedUrgency} request: ${patientName.trim()} needs ${parsedUnits} unit(s) of ${normalizedBloodGroup} at ${hospitalName.trim()}.`,
          type: 'REQUEST',
          link: '/donor/dashboard',
        }));

        await prisma.notification.createMany({
          data: notificationsData,
        });
      }
    } catch (notifErr) {
      console.warn('Background donor notification warning:', notifErr.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Emergency blood request created successfully! Matching donors have been alerted.',
      request,
    });
  } catch (error) {
    console.error('createRequest error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create blood request',
    });
  }
};

/**
 * @desc    Get all public / emergency requests with filters
 * @route   GET /api/requests
 * @access  Public
 */
export const getAllRequests = async (req, res) => {
  try {
    const { bloodGroup, city, urgency, status } = req.query;

    const whereClause = {};

    if (status) {
      whereClause.status = status.toUpperCase();
    } else {
      whereClause.status = { in: ['PENDING', 'MATCHED'] };
    }

    if (bloodGroup) {
      whereClause.bloodGroup = bloodGroup.trim().toUpperCase();
    }

    if (city) {
      whereClause.city = { contains: city.trim() };
    }

    if (urgency) {
      whereClause.urgency = urgency.toUpperCase();
    }

    const requests = await prisma.bloodRequest.findMany({
      where: whereClause,
      include: {
        requester: {
          select: {
            name: true,
            isVerified: true,
          },
        },
        _count: {
          select: { responses: { where: { status: 'ACCEPTED' } } },
        },
      },
      orderBy: [
        { urgency: 'asc' },
        { requiredDate: 'asc' },
        { createdAt: 'desc' },
      ],
    });

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error('getAllRequests error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch blood requests',
    });
  }
};

/**
 * @desc    Get current user's submitted blood requests
 * @route   GET /api/requests/my
 * @access  Private (Requester, Admin)
 */
export const getMyRequests = async (req, res) => {
  try {
    const requests = await prisma.bloodRequest.findMany({
      where: { requesterId: req.user.id },
      include: {
        responses: {
          include: {
            donor: {
              select: {
                id: true,
                name: true,
                phone: true,
                donorProfile: {
                  select: {
                    bloodGroup: true,
                    city: true,
                    totalDonations: true,
                  },
                },
              },
            },
          },
        },
        donations: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Sanitize phone number in responses: only reveal donor's phone if donorConsentToShareContact is true!
    const sanitizedRequests = requests.map((reqItem) => ({
      ...reqItem,
      responses: reqItem.responses.map((resp) => ({
        id: resp.id,
        status: resp.status,
        donorConsentToShareContact: resp.donorConsentToShareContact,
        message: resp.message,
        createdAt: resp.createdAt,
        donor: {
          id: resp.donor.id,
          name: resp.donor.name,
          phone: resp.donorConsentToShareContact ? resp.donor.phone : 'Protected (Pending Consent)',
          bloodGroup: resp.donor.donorProfile?.bloodGroup,
          city: resp.donor.donorProfile?.city,
          totalDonations: resp.donor.donorProfile?.totalDonations,
        },
      })),
    }));

    return res.status(200).json({
      success: true,
      requests: sanitizedRequests,
    });
  } catch (error) {
    console.error('getMyRequests error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve your requests',
    });
  }
};

/**
 * @desc    Get single request by ID
 * @route   GET /api/requests/:id
 * @access  Public
 */
export const getRequestById = async (req, res) => {
  try {
    const requestId = Number(req.params.id);
    if (isNaN(requestId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request ID parameter',
      });
    }

    const request = await prisma.bloodRequest.findUnique({
      where: { id: requestId },
      include: {
        requester: {
          select: {
            id: true,
            name: true,
            isVerified: true,
          },
        },
      },
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found',
      });
    }

    return res.status(200).json({
      success: true,
      request,
    });
  } catch (error) {
    console.error('getRequestById error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve request details',
    });
  }
};

/**
 * @desc    Update request status (e.g. FULFILLED, CANCELLED)
 * @route   PUT /api/requests/:id/status
 * @access  Private (Owner Requester or Admin)
 */
export const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const requestId = Number(req.params.id);

    const validStatuses = ['PENDING', 'MATCHED', 'FULFILLED', 'CANCELLED'];
    if (!status || !validStatuses.includes(status.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const bloodReq = await prisma.bloodRequest.findUnique({
      where: { id: requestId },
    });

    if (!bloodReq) {
      return res.status(404).json({
        success: false,
        message: 'Request not found',
      });
    }

    // Check authorization: must be owner requester or admin
    if (bloodReq.requesterId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to modify this request',
      });
    }

    const updated = await prisma.bloodRequest.update({
      where: { id: requestId },
      data: { status: status.toUpperCase() },
    });

    return res.status(200).json({
      success: true,
      message: `Request status updated to ${updated.status}`,
      request: updated,
    });
  } catch (error) {
    console.error('updateRequestStatus error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update request status',
    });
  }
};
