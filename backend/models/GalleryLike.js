const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const GalleryLike = sequelize.define('GalleryLike', {
  gallery_id: { type: DataTypes.INTEGER, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
}, {
  tableName: 'gallery_likes',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [
    { unique: true, fields: ['gallery_id', 'user_id'] },
    { fields: ['gallery_id'] },
    { fields: ['user_id'] },
  ],
});

GalleryLike.associate = (models) => {
  GalleryLike.belongsTo(models.Gallery, { foreignKey: 'gallery_id' });
  GalleryLike.belongsTo(models.User, { foreignKey: 'user_id' });
};

module.exports = GalleryLike;
