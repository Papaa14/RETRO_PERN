'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('users', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(100), allowNull: false },
      email: { type: Sequelize.STRING(150), allowNull: false, unique: true },
      password_hash: { type: Sequelize.TEXT, allowNull: false },
      role: { type: Sequelize.ENUM('user', 'admin'), defaultValue: 'user' },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('users', ['email']);
    await queryInterface.addIndex('users', ['role']);

    await queryInterface.createTable('gallery', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      title: { type: Sequelize.STRING(200) },
      description: { type: Sequelize.TEXT },
      file_path: { type: Sequelize.TEXT, allowNull: false },
      file_type: { type: Sequelize.ENUM('image', 'video'), allowNull: false },
      file_size: { type: Sequelize.INTEGER, allowNull: false },
      uploaded_by: {
        type: Sequelize.INTEGER,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
      },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('gallery', ['file_type']);
    await queryInterface.addIndex('gallery', ['uploaded_by']);

    await queryInterface.createTable('gallery_likes', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      gallery_id: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'gallery', key: 'id' }, onDelete: 'CASCADE',
      },
      user_id: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'users', key: 'id' }, onDelete: 'CASCADE',
      },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('gallery_likes', ['gallery_id', 'user_id'], { unique: true });

    await queryInterface.createTable('bookings', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      user_id: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'users', key: 'id' }, onDelete: 'CASCADE',
      },
      gallery_id: {
        type: Sequelize.INTEGER,
        references: { model: 'gallery', key: 'id' }, onDelete: 'SET NULL',
      },
      uploaded_image: { type: Sequelize.TEXT },
      notes: { type: Sequelize.TEXT },
      appointment_date: { type: Sequelize.DATE },
      status: {
        type: Sequelize.ENUM('pending', 'confirmed', 'cancelled', 'completed'),
        defaultValue: 'pending',
      },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('bookings', ['user_id']);
    await queryInterface.addIndex('bookings', ['status']);
    await queryInterface.addIndex('bookings', ['appointment_date']);

    await queryInterface.createTable('messages', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      booking_id: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'bookings', key: 'id' }, onDelete: 'CASCADE',
      },
      sender_id: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'users', key: 'id' }, onDelete: 'CASCADE',
      },
      content: { type: Sequelize.TEXT, allowNull: false },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('messages', ['booking_id']);
    await queryInterface.addIndex('messages', ['sender_id']);

    await queryInterface.createTable('news', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      title: { type: Sequelize.STRING(255), allowNull: false },
      content: { type: Sequelize.TEXT, allowNull: false },
      image: { type: Sequelize.TEXT },
      author_id: {
        type: Sequelize.INTEGER,
        references: { model: 'users', key: 'id' }, onDelete: 'SET NULL',
      },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE },
    });
    await queryInterface.addIndex('news', ['author_id']);
    await queryInterface.addIndex('news', ['created_at']);

    await queryInterface.createTable('group_chat', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      user_id: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'users', key: 'id' }, onDelete: 'CASCADE',
      },
      content: { type: Sequelize.TEXT },
      image_path: { type: Sequelize.TEXT },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('group_chat', ['user_id']);
    await queryInterface.addIndex('group_chat', ['created_at']);
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('group_chat');
    await queryInterface.dropTable('news');
    await queryInterface.dropTable('messages');
    await queryInterface.dropTable('bookings');
    await queryInterface.dropTable('gallery_likes');
    await queryInterface.dropTable('gallery');
    await queryInterface.dropTable('users');
  },
};
