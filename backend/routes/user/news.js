const router = require('express').Router();
const { News, User } = require('../../models');

// GET /api/user/news
router.get('/', async (req, res) => {
  const news = await News.findAll({
    include: [{ model: User, as: 'author', attributes: ['id', 'name'] }],
    order: [['created_at', 'DESC']],
  });
  res.json(news);
});

// GET /api/user/news/:id
router.get('/:id', async (req, res) => {
  const item = await News.findByPk(req.params.id, {
    include: [{ model: User, as: 'author', attributes: ['id', 'name'] }],
  });
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

module.exports = router;
