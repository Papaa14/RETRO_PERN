const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Gallery = sequelize.define('Gallery', {
  title: { type: DataTypes.STRING(200) },
  description: { type: DataTypes.TEXT },
  file_path: { type: DataTypes.TEXT, allowNull: false },
  file_type: {
    type: DataTypes.ENUM('image', 'video'),
    allowNull: false,
  },
  file_size: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isValidSize(value) {
        if (this.file_type === 'image' && value < 200 * 1024)
          throw new Error('Image must be at least 200KB');
        if (this.file_type === 'video' && value > 10 * 1024 * 1024)
          throw new Error('Video must not exceed 10MB');
      },
    },
  },
  uploaded_by: { type: DataTypes.INTEGER, allowNull: true },
}, {
  tableName: 'gallery',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [{ fields: ['file_type'] }, { fields: ['uploaded_by'] }],
});

Gallery.associate = (models) => {
  Gallery.belongsTo(models.User, { foreignKey: 'uploaded_by', as: 'uploader' });
  Gallery.hasMany(models.GalleryLike, { foreignKey: 'gallery_id', as: 'likes' });
  Gallery.hasMany(models.Booking, { foreignKey: 'gallery_id' });
};

module.exports = Gallery;
