const router = require('express').Router();
const { Gallery, GalleryLike, User } = require('../../models');
const { protect, userOnly } = require('../../middleware/auth');

// GET /api/user/gallery  - anyone can browse
router.get('/', async (req, res) => {
  const items = await Gallery.findAll({
    include: [
      { model: User, as: 'uploader', attributes: ['id', 'name'] },
      { model: GalleryLike, as: 'likes', attributes: [] },
    ],
    attributes: {
      include: [[Gallery.sequelize.fn('COUNT', Gallery.sequelize.col('likes.id')), 'likeCount']],
    },
    group: ['Gallery.id', 'uploader.id'],
    order: [['created_at', 'DESC']],
  });
  res.json(items);
});

// GET /api/user/gallery/:id  - single item for booking reference
router.get('/:id', async (req, res) => {
  const item = await Gallery.findByPk(req.params.id, {
    include: [{ model: User, as: 'uploader', attributes: ['id', 'name'] }],
  });
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

// POST /api/user/gallery/:id/like
router.post('/:id/like', protect, userOnly, async (req, res) => {
  try {
    await GalleryLike.findOrCreate({ where: { gallery_id: req.params.id, user_id: req.user.id } });
    const count = await GalleryLike.count({ where: { gallery_id: req.params.id } });
    res.json({ likes: count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/user/gallery/:id/like
router.delete('/:id/like', protect, userOnly, async (req, res) => {
  await GalleryLike.destroy({ where: { gallery_id: req.params.id, user_id: req.user.id } });
  const count = await GalleryLike.count({ where: { gallery_id: req.params.id } });
  res.json({ likes: count });
});

module.exports = router;
