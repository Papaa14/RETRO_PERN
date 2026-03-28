const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const GroupChat = sequelize.define('GroupChat', {
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  content: { type: DataTypes.TEXT },
  image_path: { type: DataTypes.TEXT },
}, {
  tableName: 'group_chat',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [{ fields: ['user_id'] }, { fields: ['created_at'] }],
  validate: {
    contentOrImage() {
      if (!this.content && !this.image_path)
        throw new Error('Either content or image_path is required');
    },
  },
});

GroupChat.associate = (models) => {
  GroupChat.belongsTo(models.User, { foreignKey: 'user_id', as: 'sender' });
};

module.exports = GroupChat;
