const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const JobPost = sequelize.define('JobPost', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  clientId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Web Development'
  },
  projectType: {
    type: DataTypes.ENUM('FIXED', 'HOURLY'),
    defaultValue: 'FIXED'
  },
  budget: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  deadline: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  experienceLevel: {
    type: DataTypes.ENUM('ENTRY', 'INTERMEDIATE', 'EXPERT'),
    defaultValue: 'INTERMEDIATE'
  },
  status: {
    type: DataTypes.ENUM('OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'),
    defaultValue: 'OPEN'
  },
  attachments: {
    type: DataTypes.TEXT, // Store JSON array string of attachments/urls
    allowNull: true
  }
}, {
  timestamps: true,
  tableName: 'job_posts'
});

module.exports = JobPost;
