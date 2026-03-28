const User = require('./User');
const Gallery = require('./Gallery');
const GalleryLike = require('./GalleryLike');
const Booking = require('./Booking');
const Message = require('./Message');
const News = require('./News');
const GroupChat = require('./GroupChat');

const models = { User, Gallery, GalleryLike, Booking, Message, News, GroupChat };

Object.values(models).forEach((model) => {
  if (model.associate) model.associate(models);
});

module.exports = models;
