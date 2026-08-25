const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const FreelancerProfile = sequelize.define('FreelancerProfile', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true
  },
  title: {
    type: DataTypes.STRING,
    defaultValue: 'Professional Freelancer'
  },
  bio: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  hourlyRate: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 25.00
  },
  experienceLevel: {
    type: DataTypes.ENUM('ENTRY', 'INTERMEDIATE', 'EXPERT'),
    defaultValue: 'INTERMEDIATE'
  },
  availabilityStatus: {
    type: DataTypes.ENUM('AVAILABLE', 'BUSY', 'NOT_AVAILABLE'),
    defaultValue: 'AVAILABLE'
  },
  location: {
    type: DataTypes.STRING,
    defaultValue: 'Remote'
  },
  githubUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  linkedinUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  portfolioUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  totalEarnings: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00
  },
  averageRating: {
    type: DataTypes.FLOAT,
    defaultValue: 5.0
  },
  profileCompletion: {
    type: DataTypes.INTEGER,
    defaultValue: 70
  }
}, {
  timestamps: true,
  tableName: 'freelancer_profiles'
});

module.exports = FreelancerProfile;
