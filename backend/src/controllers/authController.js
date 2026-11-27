import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Helper to sign JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, targetCompany, targetRole } = req.body;

    // Basic input validation
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid full name',
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email address',
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    // Check if user already exists
    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists',
      });
    }

    // Create user in MongoDB
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      targetCompany: typeof targetCompany === 'string' ? targetCompany.trim() : '',
      targetRole: typeof targetRole === 'string' ? targetRole.trim() : '',
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Query user and explicitly select password field
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current logged in user profile
 * @route   GET /api/auth/me
 * @access  Private (Protected by JWT)
 */
export const getMe = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized',
      });
    }

    return res.status(200).json({
      success: true,
      user: req.user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update authenticated user profile
 * @route   PUT /api/auth/profile
 * @access  Private (Protected by JWT)
 */
export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const {
      name,
      phone,
      avatarUrl,
      role,
      college,
      degree,
      batch,
      cgpa,
      targetCompany,
      targetRole,
      secondaryTargets,
      github,
      linkedin,
      leetcode,
      bio,
    } = req.body;

    // Validate and update explicitly approved fields only
    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim() || name.length > 100) {
        return res.status(400).json({ success: false, message: 'Invalid name (1-100 characters required)' });
      }
      user.name = name.trim();
    }

    if (phone !== undefined) {
      if (typeof phone === 'string' && phone.length <= 30) {
        user.phone = phone.trim();
      }
    }

    if (avatarUrl !== undefined) {
      user.avatarUrl = typeof avatarUrl === 'string' ? avatarUrl.trim() : null;
    }

    if (role !== undefined) {
      if (typeof role === 'string' && role.length <= 100) {
        user.role = role.trim();
      }
    }

    if (college !== undefined) {
      if (typeof college === 'string' && college.length <= 150) {
        user.college = college.trim();
      }
    }

    if (degree !== undefined) {
      if (typeof degree === 'string' && degree.length <= 150) {
        user.degree = degree.trim();
      }
    }

    if (batch !== undefined) {
      if (typeof batch === 'string' && batch.length <= 50) {
        user.batch = batch.trim();
      }
    }

    if (cgpa !== undefined) {
      if (typeof cgpa === 'string' && cgpa.length <= 20) {
        user.cgpa = cgpa.trim();
      }
    }

    if (targetCompany !== undefined) {
      if (typeof targetCompany === 'string' && targetCompany.length <= 100) {
        user.targetCompany = targetCompany.trim();
      }
    }

    if (targetRole !== undefined) {
      if (typeof targetRole === 'string' && targetRole.length <= 100) {
        user.targetRole = targetRole.trim();
      }
    }

    if (Array.isArray(secondaryTargets)) {
      user.secondaryTargets = secondaryTargets.slice(0, 10).map((t) => String(t).trim()).filter(Boolean);
    }

    if (github !== undefined) {
      if (typeof github === 'string' && github.length <= 200) {
        user.github = github.trim();
      }
    }

    if (linkedin !== undefined) {
      if (typeof linkedin === 'string' && linkedin.length <= 200) {
        user.linkedin = linkedin.trim();
      }
    }

    if (leetcode !== undefined) {
      if (typeof leetcode === 'string' && leetcode.length <= 200) {
        user.leetcode = leetcode.trim();
      }
    }

    if (bio !== undefined) {
      if (typeof bio === 'string' && bio.length <= 500) {
        user.bio = bio.trim();
      }
    }

    // Save updated user to MongoDB (password remains untouched)
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};
