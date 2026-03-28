const router = require('express').Router();
const { News, User } = require('../../models');
const { protect, adminOnly } = require('../../middleware/auth');
const { validate } = require('../../middleware/validate');
const { newsRules, idParam } = require('../../middleware/validators');
const { upload } = require('../../middleware/upload');

router.get('/', protect, adminOnly, async (req, res) => {
  const news = await News.findAll({
    include: [{ model: User, as: 'author', attributes: ['id', 'name'] }],
    order: [['created_at', 'DESC']],
  });
  res.json(news);
});

router.post('/', protect, adminOnly, upload.single('image'), newsRules, validate, async (req, res) => {
  const { title, content } = req.body;
  const image = req.file ? `uploads/${req.file.filename}` : null;
  const item = await News.create({ title, content, image, author_id: req.user.id });
  res.status(201).json(item);
});

router.put('/:id', protect, adminOnly, upload.single('image'), idParam('id'), newsRules, validate, async (req, res) => {
  const item = await News.findByPk(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Not found' });
  const image = req.file ? `uploads/${req.file.filename}` : item.image;
  await item.update({ ...req.body, image });
  res.json(item);
});

router.delete('/:id', protect, adminOnly, idParam('id'), validate, async (req, res) => {
  await News.destroy({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Deleted' });
});

module.exports = router;
