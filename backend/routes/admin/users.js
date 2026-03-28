const router = require('express').Router();
const { User } = require('../../models');
const { protect, adminOnly } = require('../../middleware/auth');
const { validate } = require('../../middleware/validate');
const { roleRules, idParam } = require('../../middleware/validators');

router.get('/', protect, adminOnly, async (req, res) => {
  const users = await User.findAll({
    attributes: ['id', 'name', 'email', 'role', 'created_at'],
    order: [['created_at', 'DESC']],
  });
  res.json(users);
});

router.patch('/:id/role', protect, adminOnly, idParam('id'), roleRules, validate, async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  await user.update({ role: req.body.role });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
});

router.delete('/:id', protect, adminOnly, idParam('id'), validate, async (req, res) => {
  await User.destroy({ where: { id: req.params.id } });
  res.json({ success: true, message: 'User deleted' });
});

module.exports = router;
