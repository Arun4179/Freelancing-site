const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const JobSkill = sequelize.define('JobSkill', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  jobPostId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  skillId: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  timestamps: true,
  tableName: 'job_skills'
});

module.exports = JobSkill;
