const router = require('express').Router();
const { GroupChat, User } = require('../../models');
const { protect, adminOnly } = require('../../middleware/auth');

// GET /api/admin/group-chat
router.get('/', protect, adminOnly, async (req, res) => {
  const messages = await GroupChat.findAll({
    include: [{ model: User, as: 'sender', attributes: ['id', 'name'] }],
    order: [['created_at', 'ASC']],
    limit: parseInt(req.query.limit) || 100,
    offset: parseInt(req.query.offset) || 0,
  });
  res.json(messages);
});

// DELETE /api/admin/group-chat/:id  - delete any message
router.delete('/:id', protect, adminOnly, async (req, res) => {
  const message = await GroupChat.findByPk(req.params.id);
  if (!message) return res.status(404).json({ error: 'Not found' });
  await message.destroy();
  res.json({ message: 'Deleted' });
});

module.exports = router;
