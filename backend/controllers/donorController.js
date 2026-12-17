import prisma from '../config/prisma.js';
import { getCompatibleDonorGroups, isDonorCompatible } from '../services/matchingService.js';

/**
 * @desc    Search donors based on blood group, compatibility, and city
 * @route   GET /api/donors
 * @access  Public
 */
export const searchDonors = async (req, res) => {
  try {
    const { bloodGroup, city, availableOnly = 'true', exactMatch = 'false' } = req.query;

    const whereClause = {
      user: {
        status: 'ACTIVE',
      },
    };

    // Availability filter
    if (availableOnly === 'true') {
      whereClause.isAvailable = true;
    }

    // City filter (case-insensitive substring)
    if (city && city.trim()) {
      whereClause.city = {
        contains: city.trim(),
      };
    }

    // Blood group filter (exact vs compatible)
    if (bloodGroup && bloodGroup.trim()) {
      const normalizedGroup = bloodGroup.trim().toUpperCase();
      if (exactMatch === 'true') {
        whereClause.bloodGroup = normalizedGroup;
      } else {
        const compatibleGroups = getCompatibleDonorGroups(normalizedGroup);
        whereClause.bloodGroup = {
          in: compatibleGroups,
        };
      }
    }

    const donors = await prisma.donorProfile.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            isVerified: true,
            role: true,
            createdAt: true,
          },
        },
      },
      orderBy: [
        { isAvailable: 'desc' },
        { totalDonations: 'desc' },
        { updatedAt: 'desc' },
      ],
    });

    // Format safe response (protect phone/email until consent is provided)
    const formattedDonors = donors.map((d) => ({
      id: d.id,
      userId: d.userId,
      name: d.user.name,
      isVerified: d.user.isVerified,
      bloodGroup: d.bloodGroup,
      city: d.city,
      state: d.state,
      isAvailable: d.isAvailable,
      totalDonations: d.totalDonations,
      lastDonationDate: d.lastDonationDate,
      registeredSince: d.createdAt,
    }));

    return res.status(200).json({
      success: true,
      count: formattedDonors.length,
      donors: formattedDonors,
      disclaimer:
        'Preliminary compatibility discovery only. Cross-matching and final eligibility must be verified by certified blood-bank professionals.',
    });
  } catch (error) {
    console.error('searchDonors error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to search donors',
    });
  }
};

/**
 * @desc    Get donor profile of logged-in user
 * @route   GET /api/donors/profile
 * @access  Private (Donor)
 */
export const getDonorProfile = async (req, res) => {
  try {
    const profile = await prisma.donorProfile.findUnique({
      where: { userId: req.user.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            isVerified: true,
          },
        },
      },
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found',
      });
    }

    return res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    console.error('getDonorProfile error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get donor profile',
    });
  }
};

/**
 * @desc    Toggle donor availability status
 * @route   PUT /api/donors/availability
 * @access  Private (Donor)
 */
export const toggleAvailability = async (req, res) => {
  try {
    const donorProfile = await prisma.donorProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!donorProfile) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found',
      });
    }

    const newStatus =
      req.body.isAvailable !== undefined ? Boolean(req.body.isAvailable) : !donorProfile.isAvailable;

    const updated = await prisma.donorProfile.update({
      where: { userId: req.user.id },
      data: { isAvailable: newStatus },
    });

    return res.status(200).json({
      success: true,
      message: `Availability updated to ${newStatus ? 'AVAILABLE' : 'UNAVAILABLE'}`,
      isAvailable: updated.isAvailable,
    });
  } catch (error) {
    console.error('toggleAvailability error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update availability',
    });
  }
};

/**
 * @desc    Get incoming blood requests matching donor's blood group
 * @route   GET /api/donors/requests
 * @access  Private (Donor)
 */
export const getIncomingRequests = async (req, res) => {
  try {
    const donor = await prisma.donorProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found',
      });
    }

    // Find all active blood requests
    const activeRequests = await prisma.bloodRequest.findMany({
      where: {
        status: { in: ['PENDING', 'MATCHED'] },
      },
      include: {
        requester: {
          select: {
            name: true,
            phone: true,
          },
        },
        responses: {
          where: { donorId: req.user.id },
        },
      },
      orderBy: [
        { urgency: 'asc' }, // CRITICAL first (or sort custom below)
        { requiredDate: 'asc' },
      ],
    });

    // Filter requests where donor's bloodGroup is compatible with the patient's bloodGroup
    const matchingRequests = activeRequests
      .filter((reqItem) => isDonorCompatible(donor.bloodGroup, reqItem.bloodGroup))
      .map((reqItem) => ({
        id: reqItem.id,
        patientName: reqItem.patientName,
        bloodGroup: reqItem.bloodGroup,
        unitsRequired: reqItem.unitsRequired,
        unitsFulfilled: reqItem.unitsFulfilled,
        hospitalName: reqItem.hospitalName,
        hospitalAddress: reqItem.hospitalAddress,
        city: reqItem.city,
        contactPhone: reqItem.contactPhone,
        requiredDate: reqItem.requiredDate,
        urgency: reqItem.urgency,
        status: reqItem.status,
        notes: reqItem.notes,
        createdAt: reqItem.createdAt,
        myResponse: reqItem.responses.length > 0 ? reqItem.responses[0] : null,
      }));

    return res.status(200).json({
      success: true,
      count: matchingRequests.length,
      requests: matchingRequests,
    });
  } catch (error) {
    console.error('getIncomingRequests error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve matching requests',
    });
  }
};

/**
 * @desc    Accept or reject an emergency blood request
 * @route   POST /api/donors/respond
 * @access  Private (Donor)
 */
export const respondToRequest = async (req, res) => {
  try {
    const { requestId, status, donorConsentToShareContact = true, message } = req.body;

    if (!requestId || !status) {
      return res.status(400).json({
        success: false,
        message: 'Request ID and response status are required',
      });
    }

    const normalizedStatus = status.toUpperCase();
    if (!['ACCEPTED', 'REJECTED'].includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be ACCEPTED or REJECTED',
      });
    }

    const bloodReq = await prisma.bloodRequest.findUnique({
      where: { id: Number(requestId) },
      include: { requester: true },
    });

    if (!bloodReq) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found',
      });
    }

    // Upsert response
    const responseRecord = await prisma.requestResponse.upsert({
      where: {
        requestId_donorId: {
          requestId: Number(requestId),
          donorId: req.user.id,
        },
      },
      update: {
        status: normalizedStatus,
        donorConsentToShareContact: Boolean(donorConsentToShareContact),
        message: message ? message.trim() : null,
      },
      create: {
        requestId: Number(requestId),
        donorId: req.user.id,
        status: normalizedStatus,
        donorConsentToShareContact: Boolean(donorConsentToShareContact),
        message: message ? message.trim() : null,
      },
    });

    // If accepted, update BloodRequest status to MATCHED if still PENDING
    if (normalizedStatus === 'ACCEPTED' && bloodReq.status === 'PENDING') {
      await prisma.bloodRequest.update({
        where: { id: Number(requestId) },
        data: { status: 'MATCHED' },
      });
    }

    // Create notification for requester
    const donorUser = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { donorProfile: true },
    });

    const contactNotice = donorConsentToShareContact
      ? ` Contact: ${donorUser.phone}`
      : ' (Contact shared via in-app dashboard)';

    await prisma.notification.create({
      data: {
        userId: bloodReq.requesterId,
        title:
          normalizedStatus === 'ACCEPTED'
            ? 'Emergency Request Accepted!'
            : 'Donor Declined Request',
        message:
          normalizedStatus === 'ACCEPTED'
            ? `Donor ${donorUser.name} (${donorUser.donorProfile?.bloodGroup}) has accepted your blood request for ${bloodReq.patientName}.${contactNotice}`
            : `A donor was unable to fulfill your request for ${bloodReq.patientName}.`,
        type: normalizedStatus === 'ACCEPTED' ? 'ACCEPTANCE' : 'REJECTION',
        link: '/requester/dashboard',
      },
    });

    return res.status(200).json({
      success: true,
      message: `You have successfully ${normalizedStatus.toLowerCase()} the request.`,
      response: responseRecord,
    });
  } catch (error) {
    console.error('respondToRequest error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit response to blood request',
    });
  }
};

/**
 * @desc    Get donor donation history
 * @route   GET /api/donors/history
 * @access  Private (Donor)
 */
export const getDonationHistory = async (req, res) => {
  try {
    const donations = await prisma.donation.findMany({
      where: { donorId: req.user.id },
      include: {
        request: {
          select: {
            patientName: true,
            city: true,
          },
        },
      },
      orderBy: { donationDate: 'desc' },
    });

    return res.status(200).json({
      success: true,
      donations,
    });
  } catch (error) {
    console.error('getDonationHistory error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve donation history',
    });
  }
};

/**
 * @desc    Log a new completed donation
 * @route   POST /api/donors/history
 * @access  Private (Donor)
 */
export const logDonation = async (req, res) => {
  try {
    const { hospitalName, units = 1, donationDate, requestId } = req.body;

    if (!hospitalName || !hospitalName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Hospital name is required',
      });
    }

    const donorProfile = await prisma.donorProfile.findUnique({
      where: { userId: req.user.id },
    });

    const parsedUnits = Number(units) || 1;
    const parsedDate = donationDate ? new Date(donationDate) : new Date();

    const result = await prisma.$transaction(async (tx) => {
      const donation = await tx.donation.create({
        data: {
          donorId: req.user.id,
          requestId: requestId ? Number(requestId) : null,
          bloodGroup: donorProfile.bloodGroup,
          units: parsedUnits,
          hospitalName: hospitalName.trim(),
          donationDate: parsedDate,
          status: 'COMPLETED',
          verifiedByAdmin: false,
        },
      });

      // Update donor total donations and last donation date
      await tx.donorProfile.update({
        where: { userId: req.user.id },
        data: {
          totalDonations: { increment: parsedUnits },
          lastDonationDate: parsedDate,
        },
      });

      // If linked to request, update request fulfilled units
      if (requestId) {
        await tx.bloodRequest.update({
          where: { id: Number(requestId) },
          data: {
            unitsFulfilled: { increment: parsedUnits },
          },
        });
      }

      return donation;
    });

    return res.status(201).json({
      success: true,
      message: 'Donation logged successfully! Thank you for saving lives.',
      donation: result,
    });
  } catch (error) {
    console.error('logDonation error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to log donation record',
    });
  }
};

