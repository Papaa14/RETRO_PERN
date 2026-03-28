const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const News = sequelize.define('News', {
  title: { type: DataTypes.STRING(255), allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: false },
  image: { type: DataTypes.TEXT },
  author_id: { type: DataTypes.INTEGER, allowNull: true },
}, {
  tableName: 'news',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [{ fields: ['author_id'] }, { fields: ['created_at'] }],
});

News.associate = (models) => {
  News.belongsTo(models.User, { foreignKey: 'author_id', as: 'author' });
};

module.exports = News;
