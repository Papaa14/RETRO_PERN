const router = require('express').Router();
const { Message, Booking, User } = require('../../models');
const { protect, userOnly } = require('../../middleware/auth');
const { validate } = require('../../middleware/validate');
const { messageRules, idParam } = require('../../middleware/validators');

router.get('/:bookingId', protect, userOnly, idParam('bookingId'), validate, async (req, res) => {
  const booking = await Booking.findOne({ where: { id: req.params.bookingId, user_id: req.user.id } });
  if (!booking) return res.status(403).json({ success: false, message: 'Forbidden' });
  const messages = await Message.findAll({
    where: { booking_id: req.params.bookingId },
    include: [{ model: User, as: 'sender', attributes: ['id', 'name'] }],
    order: [['created_at', 'ASC']],
  });
  res.json(messages);
});

router.post('/:bookingId', protect, userOnly, idParam('bookingId'), messageRules, validate, async (req, res) => {
  try {
    const booking = await Booking.findOne({ where: { id: req.params.bookingId, user_id: req.user.id } });
    if (!booking) return res.status(403).json({ success: false, message: 'Forbidden' });
    const message = await Message.create({ booking_id: booking.id, sender_id: req.user.id, content: req.body.content });
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
