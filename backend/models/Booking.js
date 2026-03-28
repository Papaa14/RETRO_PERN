const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Booking = sequelize.define('Booking', {
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  gallery_id: { type: DataTypes.INTEGER, allowNull: true },
  uploaded_image: { type: DataTypes.TEXT, allowNull: true },
  notes: { type: DataTypes.TEXT },
  appointment_date: { type: DataTypes.DATE },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'cancelled', 'completed'),
    defaultValue: 'pending',
  },
}, {
  tableName: 'bookings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [
    { fields: ['user_id'] },
    { fields: ['status'] },
    { fields: ['appointment_date'] },
  ],
});

Booking.associate = (models) => {
  Booking.belongsTo(models.User, { foreignKey: 'user_id', as: 'client' });
  Booking.belongsTo(models.Gallery, { foreignKey: 'gallery_id', as: 'galleryItem' });
  Booking.hasMany(models.Message, { foreignKey: 'booking_id', as: 'messages' });
};

module.exports = Booking;
