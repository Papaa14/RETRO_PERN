const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Message = sequelize.define('Message', {
  booking_id: { type: DataTypes.INTEGER, allowNull: false },
  sender_id: { type: DataTypes.INTEGER, allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: false },
}, {
  tableName: 'messages',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [{ fields: ['booking_id'] }, { fields: ['sender_id'] }],
});

Message.associate = (models) => {
  Message.belongsTo(models.Booking, { foreignKey: 'booking_id' });
  Message.belongsTo(models.User, { foreignKey: 'sender_id', as: 'sender' });
};

module.exports = Message;
