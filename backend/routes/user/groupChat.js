const router = require('express').Router();
const { GroupChat, User } = require('../../models');
const { protect, userOnly } = require('../../middleware/auth');
const { validate } = require('../../middleware/validate');
const { groupChatRules, idParam } = require('../../middleware/validators');
const { upload } = require('../../middleware/upload');

router.get('/', protect, userOnly, async (req, res) => {
  const messages = await GroupChat.findAll({
    include: [{ model: User, as: 'sender', attributes: ['id', 'name'] }],
    order: [['created_at', 'ASC']],
    limit: parseInt(req.query.limit) || 50,
    offset: parseInt(req.query.offset) || 0,
  });
  res.json(messages);
});

router.post('/', protect, userOnly, upload.single('image'), groupChatRules, validate, async (req, res) => {
  const { content } = req.body;
  const image_path = req.file ? `uploads/${req.file.filename}` : null;
  try {
    const message = await GroupChat.create({ user_id: req.user.id, content, image_path });
    res.status(201).json(message);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/:id', protect, userOnly, idParam('id'), validate, async (req, res) => {
  const message = await GroupChat.findOne({ where: { id: req.params.id, user_id: req.user.id } });
  if (!message) return res.status(404).json({ success: false, message: 'Not found or not yours' });
  await message.destroy();
  res.json({ success: true, message: 'Deleted' });
});

module.exports = router;
