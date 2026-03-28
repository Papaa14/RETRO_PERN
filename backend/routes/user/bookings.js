const router = require('express').Router();
const { Booking, Message, Gallery } = require('../../models');
const { protect, userOnly } = require('../../middleware/auth');
const { upload } = require('../../middleware/upload');

// POST /api/user/bookings  - create a booking
router.post('/', protect, userOnly, upload.single('reference_image'), async (req, res) => {
  const { gallery_id, notes, appointment_date } = req.body;
  const uploaded_image = req.file ? `uploads/${req.file.filename}` : null;
  try {
    const booking = await Booking.create({
      user_id: req.user.id,
      gallery_id: gallery_id || null,
      uploaded_image, notes, appointment_date,
    });
    await Message.create({ booking_id: booking.id, sender_id: req.user.id, content: 'Booking initiated' });
    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/user/bookings  - own bookings only
router.get('/', protect, userOnly, async (req, res) => {
  const bookings = await Booking.findAll({
    where: { user_id: req.user.id },
    include: [{ model: Gallery, as: 'galleryItem', attributes: ['id', 'file_path', 'title'] }],
    order: [['created_at', 'DESC']],
  });
  res.json(bookings);
});

// GET /api/user/bookings/:id  - single own booking
router.get('/:id', protect, userOnly, async (req, res) => {
  const booking = await Booking.findOne({
    where: { id: req.params.id, user_id: req.user.id },
    include: [{ model: Gallery, as: 'galleryItem', attributes: ['id', 'file_path', 'title'] }],
  });
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  res.json(booking);
});

module.exports = router;
