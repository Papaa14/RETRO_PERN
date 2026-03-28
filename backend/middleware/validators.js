const { body, param } = require('express-validator');

exports.registerRules = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
];

exports.loginRules = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
];

exports.updateProfileRules = [
  body('name').notEmpty().withMessage('Name cannot be empty'),
  body('email').notEmpty().isEmail().withMessage('Valid email required'),
];

exports.changePasswordRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').notEmpty().isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
];

exports.bookingRules = [
  body('appointment_date').notEmpty().isISO8601().withMessage('Valid appointment date required'),
  body('notes').optional().isString().withMessage('Notes must be a string'),
  body('gallery_id').optional({ nullable: true }).isInt({ min: 1 }).withMessage('Invalid gallery ID'),
];

exports.bookingStatusRules = [
  body('status')
    .isIn(['pending', 'confirmed', 'cancelled', 'completed'])
    .withMessage('Status must be pending, confirmed, cancelled or completed'),
];

exports.newsRules = [
  body('title').notEmpty().withMessage('Title is required'),
  body('content').notEmpty().withMessage('Content is required'),
];

exports.galleryRules = [
  body('title').optional().isString().withMessage('Title must be a string'),
  body('description').optional().isString().withMessage('Description must be a string'),
];

exports.messageRules = [
  body('content').notEmpty().withMessage('Message content is required'),
];

exports.groupChatRules = [
  body('content').optional().isString().withMessage('Content must be a string'),
];

exports.roleRules = [
  body('role').isIn(['user', 'admin']).withMessage('Role must be user or admin'),
];

exports.idParam = (name = 'id') => [
  param(name).isInt({ min: 1 }).withMessage(`Invalid ${name}`),
];
