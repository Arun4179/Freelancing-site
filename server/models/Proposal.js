const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Proposal = sequelize.define('Proposal', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  jobPostId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  freelancerId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  coverLetter: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  proposedPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  estimatedDays: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 7
  },
  relevantExperience: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'),
    defaultValue: 'PENDING'
  }
}, {
  timestamps: true,
  tableName: 'proposals'
});

module.exports = Proposal;
