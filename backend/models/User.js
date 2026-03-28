const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: { notEmpty: true },
  },
  email: {
    type: DataTypes.STRING(150),
    allowNull: false,
    unique: true,
    validate: { isEmail: true },
  },
  password_hash: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM('user', 'admin'),
    defaultValue: 'user',
  },
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [{ fields: ['email'] }, { fields: ['role'] }],
});

User.prototype.validatePassword = function (password) {
  return bcrypt.compare(password, this.password_hash);
};

User.associate = (models) => {
  User.hasMany(models.Booking, { foreignKey: 'user_id' });
  User.hasMany(models.Message, { foreignKey: 'sender_id' });
  User.hasMany(models.GroupChat, { foreignKey: 'user_id' });
  User.hasMany(models.News, { foreignKey: 'author_id' });
  User.hasMany(models.GalleryLike, { foreignKey: 'user_id' });
};

module.exports = User;
