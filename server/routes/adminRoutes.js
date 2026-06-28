/**
 * Admin Routes — Protected API
 * POST   /api/admin/login              → Admin login (returns JWT)
 * GET    /api/admin/volunteers         → List all volunteers (paginated, filterable)
 * GET    /api/admin/volunteers/:id     → Get single volunteer
 * PATCH  /api/admin/volunteers/:id/status → Update volunteer status
 * GET    /api/admin/stats              → Dashboard stats
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');
const Admin = require('../models/Admin');
const Volunteer = require('../models/Volunteer');
const AuditLog = require('../models/AuditLog');
const Campaign = require('../models/Campaign');

/* ── POST /api/admin/signup ── */
router.post('/signup', async (req, res) => {
  const { name, email, password, adminSecret } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
  }

  // Optional simple secret key check to prevent unauthorized admin signups
  const systemSecret = process.env.ADMIN_SIGNUP_SECRET || 'InAmigosAdmin2026';
  if (adminSecret !== systemSecret) {
    return res.status(403).json({ success: false, message: 'Invalid Admin Registration Secret.' });
  }

  try {
    const existing = await Admin.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An admin with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const admin = await Admin.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'admin'
    });

    res.status(201).json({
      success: true,
      message: 'Admin account created successfully! 🔑',
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role }
    });
  } catch (err) {
    console.error('Admin signup error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── GET /api/admin/requests ── */
router.get('/requests', auth, async (req, res) => {
  // Only super-admin can manage other admin accounts
  if (req.admin.role !== 'super-admin') {
    return res.status(403).json({ success: false, message: 'Access denied. Only Super Admin can manage admin requests.' });
  }

  try {
    // Match admins who are not super-admin and whose approved status is not explicitly true
    const pendingAdmins = await Admin.find({ 
      role: 'admin', 
      approved: { $ne: true } 
    }).select('-password -__v');
    
    res.json({ success: true, data: pendingAdmins });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── PATCH /api/admin/requests/:id/approve ── */
router.patch('/requests/:id/approve', auth, async (req, res) => {
  if (req.admin.role !== 'super-admin') {
    return res.status(403).json({ success: false, message: 'Access denied. Only Super Admin can approve admin requests.' });
  }

  try {
    const admin = await Admin.findByIdAndUpdate(req.params.id, { approved: true }, { new: true }).select('-password -__v');
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin account not found.' });
    }
    res.json({ success: true, message: 'Admin account approved successfully.', data: admin });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── DELETE /api/admin/requests/:id ── */
router.delete('/requests/:id', auth, async (req, res) => {
  if (req.admin.role !== 'super-admin') {
    return res.status(403).json({ success: false, message: 'Access denied. Only Super Admin can reject admin requests.' });
  }

  try {
    const admin = await Admin.findByIdAndDelete(req.params.id);
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin account not found.' });
    }
    res.json({ success: true, message: 'Admin request rejected and account deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── POST /api/admin/login ── */
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  try {
    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    // Check if admin is approved by Super Admin (Super Admin bypasses this check)
    if (admin.role !== 'super-admin' && !admin.approved) {
      return res.status(403).json({
        success: false,
        message: 'Your admin account is pending approval by the Super Admin. Please wait for access to be granted.'
      });
    }

    // Block suspended or inactive admins
    if (admin.userStatus === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your administrator account has been suspended by the Super Admin.'
      });
    }

    if (admin.userStatus === 'inactive') {
      return res.status(403).json({
        success: false,
        message: 'Your administrator account is currently inactive.'
      });
    }

    const token = jwt.sign(
      { id: admin._id, email: admin.email, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      success: true,
      token,
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role }
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── GET /api/admin/volunteers ── */
router.get('/volunteers', auth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      search,
      sortBy = 'registeredAt',
      order = 'desc'
    } = req.query;

    const query = {};
    if (status && ['pending', 'approved', 'rejected'].includes(status)) {
      query.status = status;
    }
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } }
      ];
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const skip = (Number(page) - 1) * Number(limit);

    const [volunteers, total] = await Promise.all([
      Volunteer.find(query)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(Number(limit))
        .select('-__v'),
      Volunteer.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: volunteers,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (err) {
    console.error('Get volunteers error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── GET /api/admin/volunteers/:id ── */
router.get('/volunteers/:id', auth, async (req, res) => {
  try {
    const volunteer = await Volunteer.findById(req.params.id).select('-__v');
    if (!volunteer) {
      return res.status(404).json({ success: false, message: 'Volunteer not found.' });
    }
    res.json({ success: true, data: volunteer });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── PATCH /api/admin/volunteers/:id/status ── */
router.patch('/volunteers/:id/status', auth, async (req, res) => {
  const { status, adminNote } = req.body;
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status value.' });
  }

  try {
    const volunteer = await Volunteer.findByIdAndUpdate(
      req.params.id,
      { status, adminNote: adminNote || '' },
      { new: true, runValidators: false }
    ).select('-__v');

    if (!volunteer) {
      return res.status(404).json({ success: false, message: 'Volunteer not found.' });
    }

    res.json({ success: true, data: volunteer, message: `Volunteer ${status} successfully.` });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── GET /api/admin/stats ── */
/* ── GET /api/admin/stats ── */
router.get('/stats', auth, async (req, res) => {
  try {
    const [
      totalVolunteers,
      pendingVolunteers,
      approvedVolunteers,
      rejectedVolunteers,
      totalAdmins,
      pendingAdmins,
      activeVolunteers,
      suspendedVolunteers,
      activeAdmins,
      suspendedAdmins
    ] = await Promise.all([
      Volunteer.countDocuments(),
      Volunteer.countDocuments({ status: 'pending' }),
      Volunteer.countDocuments({ status: 'approved' }),
      Volunteer.countDocuments({ status: 'rejected' }),
      Admin.countDocuments(),
      Admin.countDocuments({ approved: false }),
      Volunteer.countDocuments({ userStatus: 'active' }),
      Volunteer.countDocuments({ userStatus: 'suspended' }),
      Admin.countDocuments({ userStatus: 'active' }),
      Admin.countDocuments({ userStatus: 'suspended' })
    ]);

    res.json({
      success: true,
      data: {
        totalUsers: totalVolunteers + totalAdmins,
        totalAdmins,
        totalVolunteers,
        pendingRequests: pendingVolunteers + pendingAdmins,
        activeUsers: activeVolunteers + activeAdmins,
        suspendedUsers: suspendedVolunteers + suspendedAdmins,
        volunteers: {
          total: totalVolunteers,
          pending: pendingVolunteers,
          approved: approvedVolunteers,
          rejected: rejectedVolunteers
        }
      }
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── GET /api/admin/all-users ── */
router.get('/all-users', auth, async (req, res) => {
  if (req.admin.role !== 'super-admin') {
    return res.status(403).json({ success: false, message: 'Only Super Admin can access all users list.' });
  }

  try {
    const [admins, volunteers] = await Promise.all([
      Admin.find({}).select('-password -__v'),
      Volunteer.find({}).select('-password -__v')
    ]);

    // Combine users and add type/role metadata
    const allUsers = [
      ...admins.map(a => ({ ...a.toObject(), userType: 'admin' })),
      ...volunteers.map(v => ({ ...v.toObject(), userType: 'volunteer' }))
    ];

    res.json({ success: true, data: allUsers });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── PATCH /api/admin/users/:id/status ── */
router.patch('/users/:id/status', auth, async (req, res) => {
  if (req.admin.role !== 'super-admin') {
    return res.status(403).json({ success: false, message: 'Only Super Admin can modify user statuses.' });
  }

  const { id } = req.params;
  const { userStatus } = req.body; // 'active' | 'suspended' | 'inactive'

  if (!['active', 'suspended', 'inactive'].includes(userStatus)) {
    return res.status(400).json({ success: false, message: 'Invalid status value.' });
  }

  try {
    let targetUser = await Admin.findById(id);
    let targetType = 'admin';

    if (targetUser) {
      targetUser.userStatus = userStatus;
      await targetUser.save();
    } else {
      targetUser = await Volunteer.findById(id);
      targetType = 'volunteer';
      if (targetUser) {
        targetUser.userStatus = userStatus;
        await targetUser.save();
      }
    }

    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Create Audit Log
    await AuditLog.create({
      action: 'update_status',
      performedBy: req.admin.email,
      targetUser: targetUser.email,
      targetType,
      details: `Status updated to ${userStatus}`
    });

    res.json({ success: true, message: `User status updated to ${userStatus} successfully.`, data: targetUser });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── PATCH /api/admin/users/:id/permissions ── */
router.patch('/users/:id/permissions', auth, async (req, res) => {
  if (req.admin.role !== 'super-admin') {
    return res.status(403).json({ success: false, message: 'Only Super Admin can update admin permissions.' });
  }

  const { id } = req.params;
  const { permissions } = req.body; // array of strings

  if (!Array.isArray(permissions)) {
    return res.status(400).json({ success: false, message: 'Permissions must be an array.' });
  }

  try {
    const admin = await Admin.findById(id);
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found.' });
    }

    admin.permissions = permissions;
    await admin.save();

    // Create Audit Log
    await AuditLog.create({
      action: 'update_permissions',
      performedBy: req.admin.email,
      targetUser: admin.email,
      targetType: 'admin',
      details: `Permissions updated to: ${permissions.join(', ')}`
    });

    res.json({ success: true, message: 'Admin permissions updated successfully.', data: admin });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── DELETE /api/admin/users/:id ── */
router.delete('/users/:id', auth, async (req, res) => {
  if (req.admin.role !== 'super-admin') {
    return res.status(403).json({ success: false, message: 'Only Super Admin can delete users.' });
  }

  const { id } = req.params;

  try {
    let targetUser = await Admin.findById(id);
    let targetType = 'admin';

    if (targetUser) {
      // Prevent deleting self
      if (targetUser.email === req.admin.email) {
        return res.status(400).json({ success: false, message: 'You cannot delete your own account.' });
      }
      await Admin.findByIdAndDelete(id);
    } else {
      targetUser = await Volunteer.findById(id);
      targetType = 'volunteer';
      if (targetUser) {
        await Volunteer.findByIdAndDelete(id);
      }
    }

    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Create Audit Log
    await AuditLog.create({
      action: 'delete_user',
      performedBy: req.admin.email,
      targetUser: targetUser.email,
      targetType,
      details: `Account deleted permanently.`
    });

    res.json({ success: true, message: 'User deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── GET /api/admin/audit-logs ── */
router.get('/audit-logs', auth, async (req, res) => {
  if (req.admin.role !== 'super-admin') {
    return res.status(403).json({ success: false, message: 'Only Super Admin can view audit logs.' });
  }

  try {
    const logs = await AuditLog.find({}).sort({ timestamp: -1 });
    res.json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── GET & POST /api/admin/campaigns ── */
router.get('/campaigns', auth, async (req, res) => {
  try {
    const campaigns = await Campaign.find({}).sort({ date: 1 });
    res.json({ success: true, data: campaigns });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.post('/campaigns', auth, async (req, res) => {
  const { name, description, type, status, date } = req.body;
  if (!name || !description || !type || !date) {
    return res.status(400).json({ success: false, message: 'Please fill in all campaign fields.' });
  }

  try {
    const campaign = await Campaign.create({ name, description, type, status, date });
    res.status(201).json({ success: true, message: 'Campaign created successfully.', data: campaign });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── PATCH /api/admin/volunteers/:id/assign ── */
router.patch('/volunteers/:id/assign', auth, async (req, res) => {
  const { id } = req.params;
  const { campaigns } = req.body; // array of campaign IDs

  if (!Array.isArray(campaigns)) {
    return res.status(400).json({ success: false, message: 'Campaigns must be an array of IDs.' });
  }

  try {
    const volunteer = await Volunteer.findById(id);
    if (!volunteer) {
      return res.status(404).json({ success: false, message: 'Volunteer not found.' });
    }

    volunteer.assignedCampaigns = campaigns;
    await volunteer.save();

    res.json({ success: true, message: 'Volunteer assigned to campaigns successfully.', data: volunteer });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/* ── PATCH /api/admin/volunteers/:id/user-status ── */
router.patch('/volunteers/:id/user-status', auth, async (req, res) => {
  const { id } = req.params;
  const { userStatus } = req.body; // 'active' | 'inactive'

  if (!['active', 'inactive'].includes(userStatus)) {
    return res.status(400).json({ success: false, message: 'Invalid status value.' });
  }

  try {
    const volunteer = await Volunteer.findById(id);
    if (!volunteer) {
      return res.status(404).json({ success: false, message: 'Volunteer not found.' });
    }

    volunteer.userStatus = userStatus;
    await volunteer.save();

    res.json({ success: true, message: `Volunteer status updated to ${userStatus}.`, data: volunteer });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
