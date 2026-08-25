const { sequelize } = require('../config/database');
const User = require('./User');
const ClientProfile = require('./ClientProfile');
const FreelancerProfile = require('./FreelancerProfile');
const Skill = require('./Skill');
const FreelancerSkill = require('./FreelancerSkill');
const PortfolioProject = require('./PortfolioProject');
const JobPost = require('./JobPost');
const JobSkill = require('./JobSkill');
const Proposal = require('./Proposal');
const Contract = require('./Contract');
const Milestone = require('./Milestone');
const Payment = require('./Payment');
const Conversation = require('./Conversation');
const Message = require('./Message');
const Review = require('./Review');
const Notification = require('./Notification');

// User & Profile Associations
User.hasOne(ClientProfile, { foreignKey: 'userId', as: 'clientProfile', onDelete: 'CASCADE' });
ClientProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(FreelancerProfile, { foreignKey: 'userId', as: 'freelancerProfile', onDelete: 'CASCADE' });
FreelancerProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Freelancer Skills & Portfolio
FreelancerProfile.hasMany(FreelancerSkill, { foreignKey: 'freelancerProfileId', as: 'freelancerSkills', onDelete: 'CASCADE' });
FreelancerSkill.belongsTo(FreelancerProfile, { foreignKey: 'freelancerProfileId' });

Skill.hasMany(FreelancerSkill, { foreignKey: 'skillId' });
FreelancerSkill.belongsTo(Skill, { foreignKey: 'skillId', as: 'skill' });

FreelancerProfile.belongsToMany(Skill, { through: FreelancerSkill, foreignKey: 'freelancerProfileId', as: 'skills' });
Skill.belongsToMany(FreelancerProfile, { through: FreelancerSkill, foreignKey: 'skillId' });

FreelancerProfile.hasMany(PortfolioProject, { foreignKey: 'freelancerProfileId', as: 'portfolioProjects', onDelete: 'CASCADE' });
PortfolioProject.belongsTo(FreelancerProfile, { foreignKey: 'freelancerProfileId' });

// Job Posts & Job Skills
User.hasMany(JobPost, { foreignKey: 'clientId', as: 'postedJobs', onDelete: 'CASCADE' });
JobPost.belongsTo(User, { foreignKey: 'clientId', as: 'client' });

JobPost.hasMany(JobSkill, { foreignKey: 'jobPostId', as: 'jobSkills', onDelete: 'CASCADE' });
JobSkill.belongsTo(JobPost, { foreignKey: 'jobPostId' });

Skill.hasMany(JobSkill, { foreignKey: 'skillId' });
JobSkill.belongsTo(Skill, { foreignKey: 'skillId', as: 'skill' });

JobPost.belongsToMany(Skill, { through: JobSkill, foreignKey: 'jobPostId', as: 'skills' });
Skill.belongsToMany(JobPost, { through: JobSkill, foreignKey: 'skillId' });

// Proposals
JobPost.hasMany(Proposal, { foreignKey: 'jobPostId', as: 'proposals', onDelete: 'CASCADE' });
Proposal.belongsTo(JobPost, { foreignKey: 'jobPostId', as: 'jobPost' });

User.hasMany(Proposal, { foreignKey: 'freelancerId', as: 'proposals', onDelete: 'CASCADE' });
Proposal.belongsTo(User, { foreignKey: 'freelancerId', as: 'freelancer' });

// Contracts
Proposal.hasOne(Contract, { foreignKey: 'proposalId', as: 'contract' });
Contract.belongsTo(Proposal, { foreignKey: 'proposalId' });

JobPost.hasMany(Contract, { foreignKey: 'jobPostId', as: 'contracts' });
Contract.belongsTo(JobPost, { foreignKey: 'jobPostId', as: 'jobPost' });

User.hasMany(Contract, { foreignKey: 'clientId', as: 'clientContracts' });
User.hasMany(Contract, { foreignKey: 'freelancerId', as: 'freelancerContracts' });
Contract.belongsTo(User, { foreignKey: 'clientId', as: 'client' });
Contract.belongsTo(User, { foreignKey: 'freelancerId', as: 'freelancer' });

// Milestones
Contract.hasMany(Milestone, { foreignKey: 'contractId', as: 'milestones', onDelete: 'CASCADE' });
Milestone.belongsTo(Contract, { foreignKey: 'contractId', as: 'contract' });

// Payments
Milestone.hasMany(Payment, { foreignKey: 'milestoneId', as: 'payments' });
Payment.belongsTo(Milestone, { foreignKey: 'milestoneId', as: 'milestone' });

Contract.hasMany(Payment, { foreignKey: 'contractId', as: 'payments' });
Payment.belongsTo(Contract, { foreignKey: 'contractId', as: 'contract' });

User.hasMany(Payment, { foreignKey: 'userId', as: 'payments' });
Payment.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Messages & Conversations
User.hasMany(Conversation, { foreignKey: 'clientId', as: 'clientConversations' });
User.hasMany(Conversation, { foreignKey: 'freelancerId', as: 'freelancerConversations' });
Conversation.belongsTo(User, { foreignKey: 'clientId', as: 'client' });
Conversation.belongsTo(User, { foreignKey: 'freelancerId', as: 'freelancer' });
Conversation.belongsTo(JobPost, { foreignKey: 'jobPostId', as: 'jobPost' });

Conversation.hasMany(Message, { foreignKey: 'conversationId', as: 'messages', onDelete: 'CASCADE' });
Message.belongsTo(Conversation, { foreignKey: 'conversationId' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });
Message.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

// Reviews
Contract.hasMany(Review, { foreignKey: 'contractId', as: 'reviews' });
Review.belongsTo(Contract, { foreignKey: 'contractId' });

User.hasMany(Review, { foreignKey: 'reviewerId', as: 'givenReviews' });
User.hasMany(Review, { foreignKey: 'revieweeId', as: 'receivedReviews' });
Review.belongsTo(User, { foreignKey: 'reviewerId', as: 'reviewer' });
Review.belongsTo(User, { foreignKey: 'revieweeId', as: 'reviewee' });

// Notifications
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
  sequelize,
  User,
  ClientProfile,
  FreelancerProfile,
  Skill,
  FreelancerSkill,
  PortfolioProject,
  JobPost,
  JobSkill,
  Proposal,
  Contract,
  Milestone,
  Payment,
  Conversation,
  Message,
  Review,
  Notification
};
