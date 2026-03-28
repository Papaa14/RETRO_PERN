const router = require('express').Router();
const { Booking, Message, Gallery, User } = require('../../models');
const { protect, adminOnly } = require('../../middleware/auth');
const { validate } = require('../../middleware/validate');
const { bookingStatusRules, messageRules, idParam } = require('../../middleware/validators');

router.get('/', protect, adminOnly, async (req, res) => {
  const bookings = await Booking.findAll({
    include: [
      { model: User, as: 'client', attributes: ['id', 'name', 'email'] },
      { model: Gallery, as: 'galleryItem', attributes: ['id', 'file_path', 'title'] },
    ],
    order: [['appointment_date', 'ASC']],
  });
  res.json(bookings);
});

router.get('/:id', protect, adminOnly, idParam('id'), validate, async (req, res) => {
  const booking = await Booking.findByPk(req.params.id, {
    include: [
      { model: User, as: 'client', attributes: ['id', 'name', 'email'] },
      { model: Gallery, as: 'galleryItem', attributes: ['id', 'file_path', 'title'] },
      { model: Message, as: 'messages', include: [{ model: User, as: 'sender', attributes: ['id', 'name'] }] },
    ],
  });
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  res.json(booking);
});

router.patch('/:id/status', protect, adminOnly, idParam('id'), bookingStatusRules, validate, async (req, res) => {
  const booking = await Booking.findByPk(req.params.id);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  await booking.update({ status: req.body.status });
  res.json(booking);
});

router.post('/:id/messages', protect, adminOnly, idParam('id'), messageRules, validate, async (req, res) => {
  const booking = await Booking.findByPk(req.params.id);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  const message = await Message.create({ booking_id: booking.id, sender_id: req.user.id, content: req.body.content });
  res.status(201).json(message);
});

module.exports = router;
