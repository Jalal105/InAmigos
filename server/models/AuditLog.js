const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      enum: ['approve_admin', 'reject_admin', 'approve_volunteer', 'reject_volunteer', 'update_status', 'update_permissions', 'delete_user']
    },
    performedBy: {
      type: String, // email of the admin/super-admin
      required: true
    },
    targetUser: {
      type: String, // email of the target user
      required: true
    },
    targetType: {
      type: String,
      required: true,
      enum: ['admin', 'volunteer']
    },
    details: {
      type: String,
      default: ''
    }
  },
  { timestamps: { createdAt: 'timestamp', updatedAt: false } }
);

module.exports = mongoose.model('AuditLog', AuditLogSchema);
