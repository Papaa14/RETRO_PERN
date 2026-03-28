const router = require('express').Router();
const { Gallery, GalleryLike, User } = require('../../models');
const { protect, adminOnly } = require('../../middleware/auth');
const { validate } = require('../../middleware/validate');
const { galleryRules, idParam } = require('../../middleware/validators');
const { upload, validateImageSize } = require('../../middleware/upload');

router.post('/', protect, adminOnly, upload.single('file'), validateImageSize, galleryRules, validate, async (req, res) => {
  const { title, description } = req.body;
  const { filename, mimetype, size } = req.file;
  const file_type = mimetype.startsWith('image/') ? 'image' : 'video';
  try {
    const item = await Gallery.create({ title, description, file_path: `uploads/${filename}`, file_type, file_size: size, uploaded_by: req.user.id });
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.get('/', protect, adminOnly, async (req, res) => {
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

router.delete('/:id', protect, adminOnly, idParam('id'), validate, async (req, res) => {
  const item = await Gallery.findByPk(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Not found' });
  await item.destroy();
  res.json({ success: true, message: 'Deleted' });
});

module.exports = router;
