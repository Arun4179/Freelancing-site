const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Conversation = sequelize.define('Conversation', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  jobPostId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  clientId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  freelancerId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  lastMessageAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: true,
  tableName: 'conversations'
});

module.exports = Conversation;
