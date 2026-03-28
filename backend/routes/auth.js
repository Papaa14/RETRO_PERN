const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { registerRules, loginRules,updateProfileRules,changePasswordRules } = require('../middleware/validators');

router.post('/register', registerRules, validate, async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password_hash });
    res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.post('/login', loginRules, validate, async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ where: { email } });
    if (!user || !(await user.validatePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/me', protect, async (req, res) => {
  const user = await User.findByPk(req.user.id, {
    attributes: ['id', 'name', 'email', 'role', 'created_at'],
  });
  res.json(user);
});
// Update profile (name / email)
router.put('/profile', protect, updateProfileRules, validate, async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await User.findByPk(req.user.id);
    if (email && email !== user.email) {
      const exists = await User.findOne({ where: { email } });
      if (exists) return res.status(400).json({ success: false, message: 'Email already in use' });
    }
     if (name && name !== user.name) {
      const exists = await User.findOne({ where: { name } });
      if (exists) return res.status(400).json({ success: false, message: 'Username already in use' });
    }
    await user.update({ ...(name && { name }), ...(email && { email }) });
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Change password (must know current password)
router.put('/password', protect, changePasswordRules, validate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!(await user.validatePassword(currentPassword)))
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    await user.update({ password_hash: await bcrypt.hash(newPassword, 10) });
    res.json({ success: true, message: 'Password updated Successdully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Forgot password — returns a short-lived token (wire up email later)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    // Always respond the same to avoid user enumeration
    if (!user) return res.json({ success: true, message: 'If that email exists, a reset token was issued' });
    const resetToken = jwt.sign({ id: user.id, purpose: 'reset' }, process.env.JWT_SECRET, { expiresIn: '15m' });
    // TODO: send resetToken via email — for now returned directly for testing
    res.json({ success: true, message: 'Reset token issued', resetToken });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Reset password using token from forgot-password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!newPassword || newPassword.length < 8)
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.purpose !== 'reset')
      return res.status(400).json({ success: false, message: 'Invalid reset token' });
    const user = await User.findByPk(payload.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    await user.update({ password_hash: await bcrypt.hash(newPassword, 10) });
    res.json({ success: true, message: 'Password reset successful' });
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Reset token expired' : err.message;
    res.status(400).json({ success: false, message });
  }
});

module.exports = router;
