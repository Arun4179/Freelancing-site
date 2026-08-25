const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const FreelancerSkill = sequelize.define('FreelancerSkill', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  freelancerProfileId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  skillId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  experienceYears: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  }
}, {
  timestamps: true,
  tableName: 'freelancer_skills'
});

module.exports = FreelancerSkill;
