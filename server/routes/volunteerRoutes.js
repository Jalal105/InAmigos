/**
 * Volunteer Routes — Public API
 * POST /api/volunteers      → Register a new volunteer
 * GET  /api/volunteers/check-email → Check if email already registered
 */

const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Volunteer = require('../models/Volunteer');
const Campaign = require('../models/Campaign');
const auth = require('../middleware/auth');

/* ── Validation rules ── */
const volunteerValidation = [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Valid 10-digit mobile number required'),
  body('dob').isDate().withMessage('Valid date of birth required'),
  body('gender').notEmpty().withMessage('Gender is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('state').trim().notEmpty().withMessage('State is required'),
  body('pinCode').matches(/^\d{6}$/).withMessage('Valid 6-digit pin code required'),
  body('availability').isArray({ min: 1 }).withMessage('Availability is required'),
  body('hoursPerWeek').isInt({ min: 1, max: 40 }).withMessage('Hours per week must be 1–40'),
  body('causeAreas').isArray({ min: 1 }).withMessage('At least one cause area required'),
  body('languages').isArray({ min: 1 }).withMessage('At least one language required'),
  body('emergencyName').trim().notEmpty().withMessage('Emergency contact name required'),
  body('emergencyPhone').matches(/^[6-9]\d{9}$/).withMessage('Valid emergency contact number required'),
  body('agreedTerms').equals('true').withMessage('You must agree to the terms')
];

/* ── POST /api/volunteers ── */
router.post('/', volunteerValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, errors: errors.array() });
  }

  try {
    // Check for duplicate email
    const existing = await Volunteer.findOne({ email: req.body.email });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'This email is already registered as a volunteer.'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(req.body.password, 12);

    const volunteer = await Volunteer.create({
      ...req.body,
      password: hashedPassword,
      agreedTerms: req.body.agreedTerms === true || req.body.agreedTerms === 'true'
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for registering! We will reach out to you soon. 🤝',
      data: {
        id: volunteer._id,
        fullName: volunteer.fullName,
        email: volunteer.email,
        status: volunteer.status,
        registeredAt: volunteer.registeredAt
      }
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This email is already registered as a volunteer.'
      });
    }
    console.error('Volunteer registration error:', err);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

/* ── POST /api/volunteers/login ── */
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  try {
    const volunteer = await Volunteer.findOne({ email: email.toLowerCase() });
    if (!volunteer) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, volunteer.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Check status / access grant
    if (volunteer.status === 'pending') {
      return res.status(403).json({
        success: false,
        status: 'pending',
        message: 'Your registration is pending approval by the admin. Please wait for access to be granted.'
      });
    }

    if (volunteer.status === 'rejected') {
      return res.status(403).json({
        success: false,
        status: 'rejected',
        message: 'Your volunteer application has been rejected. Contact support for details.'
      });
    }

    // Block suspended or inactive volunteers
    if (volunteer.userStatus === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your volunteer account has been suspended. Please contact the administrator.'
      });
    }

    if (volunteer.userStatus === 'inactive') {
      return res.status(403).json({
        success: false,
        message: 'Your volunteer account is currently inactive.'
      });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: volunteer._id, email: volunteer.email, role: 'volunteer' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      token,
      volunteer: {
        id: volunteer._id,
        fullName: volunteer.fullName,
        email: volunteer.email,
        role: 'volunteer'
      }
    });
  } catch (err) {
    console.error('Volunteer login error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── GET /api/volunteers/check-email?email=... ── */
router.get('/check-email', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ success: false, message: 'Email required' });

  const exists = await Volunteer.exists({ email: email.toLowerCase() });
  res.json({ success: true, exists: !!exists });
});

/* ── GET /api/volunteers/profile ── */
router.get('/profile', auth, async (req, res) => {
  if (req.admin.role !== 'volunteer') {
    return res.status(403).json({ success: false, message: 'Access denied. Volunteer only.' });
  }

  try {
    const volunteer = await Volunteer.findById(req.admin.id)
      .populate('assignedCampaigns')
      .select('-password -__v');

    if (!volunteer) {
      return res.status(404).json({ success: false, message: 'Volunteer not found.' });
    }

    res.json({ success: true, data: volunteer });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── PUT /api/volunteers/profile ── */
router.put('/profile', auth, async (req, res) => {
  if (req.admin.role !== 'volunteer') {
    return res.status(403).json({ success: false, message: 'Access denied. Volunteer only.' });
  }

  const {
    phone,
    city,
    state,
    pinCode,
    availability,
    skills,
    occupation,
    languages
  } = req.body;

  try {
    const volunteer = await Volunteer.findById(req.admin.id);
    if (!volunteer) {
      return res.status(404).json({ success: false, message: 'Volunteer not found.' });
    }

    // Update allowed fields
    if (phone) volunteer.phone = phone;
    if (city) volunteer.city = city;
    if (state) volunteer.state = state;
    if (pinCode) volunteer.pinCode = pinCode;
    if (availability) volunteer.availability = availability;
    if (skills) volunteer.skills = skills;
    if (occupation) volunteer.occupation = occupation;
    if (languages) volunteer.languages = languages;

    await volunteer.save();

    res.json({ success: true, message: 'Profile updated successfully.', data: volunteer });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── POST /api/volunteers/complete-task ── */
router.post('/complete-task', auth, async (req, res) => {
  if (req.admin.role !== 'volunteer') {
    return res.status(403).json({ success: false, message: 'Access denied. Volunteer only.' });
  }

  const { task } = req.body;
  if (!task) {
    return res.status(400).json({ success: false, message: 'Task description required.' });
  }

  try {
    const volunteer = await Volunteer.findById(req.admin.id);
    if (!volunteer) {
      return res.status(404).json({ success: false, message: 'Volunteer not found.' });
    }

    volunteer.completedTasks.push(task);
    await volunteer.save();

    res.json({ success: true, message: 'Task marked as completed.', data: volunteer });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
