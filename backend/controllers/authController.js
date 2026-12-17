import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import { generateToken } from '../utils/jwt.js';
import { validateRegistrationInput, isValidEmail } from '../utils/validators.js';

/**
 * @desc    Register a new user (Donor or Requester)
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res) => {
  try {
    const { name, email, password, phone, role, bloodGroup, city, state, address } = req.body;

    // 1. Validation
    const validation = validateRegistrationInput(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors.join(' '),
        errors: validation.errors,
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userRole = role ? role.toUpperCase() : 'REQUESTER';

    // Prevent direct admin registration through public register endpoint
    if (userRole === 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Admin accounts cannot be registered publicly.',
      });
    }

    // 2. Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists. Please log in.',
      });
    }

    // 3. Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password.trim(), salt);

    // 4. Create user with transaction (and donorProfile if DONOR)
    const newUser = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          name: name.trim(),
          email: normalizedEmail,
          password: hashedPassword,
          phone: phone.trim(),
          role: userRole,
          isVerified: false,
          status: 'ACTIVE',
        },
      });

      // If Donor, create associated DonorProfile
      if (userRole === 'DONOR') {
        await tx.donorProfile.create({
          data: {
            userId: createdUser.id,
            bloodGroup: bloodGroup.toUpperCase(),
            city: city.trim(),
            state: state ? state.trim() : null,
            address: address ? address.trim() : null,
            isAvailable: true,
          },
        });
      }

      // Create welcome notification
      await tx.notification.create({
        data: {
          userId: createdUser.id,
          title: 'Welcome to Blood Donation & Emergency Finder',
          message:
            userRole === 'DONOR'
              ? 'Thank you for registering as a life saver. Keep your availability updated.'
              : 'Welcome. You can create urgent blood requests whenever assistance is needed.',
          type: 'SYSTEM',
        },
      });

      return tx.user.findUnique({
        where: { id: createdUser.id },
        include: { donorProfile: true },
      });
    });

    // 5. Generate Token
    const token = generateToken({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });

    const { password: _, ...userSafe } = newUser;

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to the network.',
      token,
      user: userSafe,
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during registration. Please try again.',
    });
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email address and password.',
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        donorProfile: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.',
      });
    }

    // Check account status
    if (user.status === 'SUSPENDED') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact the administrator.',
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Generate Token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    const { password: _, ...userSafe } = user;

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: userSafe,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during login. Please try again.',
    });
  }
};

/**
 * @desc    Get current logged in user
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        donorProfile: true,
        _count: {
          select: {
            notifications: { where: { isRead: false } },
            bloodRequests: true,
            donations: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found',
      });
    }

    const { password, ...userSafe } = user;
    return res.status(200).json({
      success: true,
      user: userSafe,
    });
  } catch (error) {
    console.error('getMe error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching user profile',
    });
  }
};

/**
 * @desc    Update user profile & donor availability
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res) => {
  try {
    const { name, phone, city, state, address, isAvailable, medicalNotes } = req.body;
    const userId = req.user.id;

    // Update User table
    const updatedUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: {
          name: name ? name.trim() : undefined,
          phone: phone ? phone.trim() : undefined,
        },
      });

      // If Donor, update DonorProfile
      if (req.user.role === 'DONOR') {
        await tx.donorProfile.update({
          where: { userId },
          data: {
            city: city ? city.trim() : undefined,
            state: state !== undefined ? state?.trim() : undefined,
            address: address !== undefined ? address?.trim() : undefined,
            isAvailable: typeof isAvailable === 'boolean' ? isAvailable : undefined,
            medicalNotes: medicalNotes !== undefined ? medicalNotes?.trim() : undefined,
          },
        });
      }

      return tx.user.findUnique({
        where: { id: userId },
        include: { donorProfile: true },
      });
    });

    const { password, ...userSafe } = updatedUser;

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: userSafe,
    });
  } catch (error) {
    console.error('updateProfile error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update profile',
    });
  }
};

