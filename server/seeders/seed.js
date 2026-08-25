const { connectDB, sequelize } = require('../config/database');
const {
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
} = require('../models');
const bcrypt = require('bcryptjs');

const seedData = async () => {
  try {
    await connectDB();
    await sequelize.sync({ force: true });
    console.log('🧹 Database tables reset for seeding...');

    // 1. Seed Skills
    const skillNames = [
      'React.js', 'Node.js', 'Express.js', 'MySQL', 'Tailwind CSS',
      'TypeScript', 'Python', 'UI/UX Design', 'Next.js', 'MongoDB',
      'Docker', 'GraphQL', 'Stripe Integration', 'REST APIs'
    ];

    const skillRecords = [];
    for (const name of skillNames) {
      const s = await Skill.create({ name, category: 'Software Development' });
      skillRecords.push(s);
    }
    console.log(`✅ Seeded ${skillRecords.length} skills.`);

    // Password hash for demo users
    const salt = await bcrypt.genSalt(10);
    const defaultPasswordHash = await bcrypt.hash('password123', salt);

    // 2. Seed Clients
    const client1 = await User.create({
      name: 'Sarah Connor',
      email: 'client@example.com',
      password: defaultPasswordHash,
      role: 'CLIENT',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      bio: 'VP of Product at Cyberdyne Tech Labs.',
      phone: '+1 (555) 234-5678'
    });

    const clientProfile1 = await ClientProfile.create({
      userId: client1.id,
      companyName: 'Cyberdyne Tech Labs',
      website: 'https://cyberdyne-labs.com',
      industry: 'Enterprise Software',
      totalSpent: 12500.00,
      totalProjectsPosted: 4,
      rating: 4.9
    });

    const client2 = await User.create({
      name: 'Michael Scott',
      email: 'michael@dunder.com',
      password: defaultPasswordHash,
      role: 'CLIENT',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
      bio: 'Regional Manager looking for custom web tools.',
      phone: '+1 (555) 987-6543'
    });

    await ClientProfile.create({
      userId: client2.id,
      companyName: 'Dunder Mifflin Paper Co.',
      website: 'https://dundermifflin.com',
      industry: 'Paper & Printing',
      totalSpent: 4500.00,
      totalProjectsPosted: 2,
      rating: 5.0
    });

    console.log('✅ Seeded Client accounts.');

    // 3. Seed Freelancers
    const freelancer1 = await User.create({
      name: 'Alex Morgan',
      email: 'freelancer@example.com',
      password: defaultPasswordHash,
      role: 'FREELANCER',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      bio: 'Full Stack React & Node.js Engineer with 6+ years experience building scalable Web Apps.',
      phone: '+1 (555) 111-2222'
    });

    const fProfile1 = await FreelancerProfile.create({
      userId: freelancer1.id,
      title: 'Senior Full Stack Web Developer',
      bio: 'Passionate about crafting fast, modern React frontend interfaces with resilient Node/Express microservices and MySQL backends.',
      hourlyRate: 45.00,
      experienceLevel: 'EXPERT',
      availabilityStatus: 'AVAILABLE',
      location: 'San Francisco, CA (Remote)',
      githubUrl: 'https://github.com/alexmorgan-dev',
      linkedinUrl: 'https://linkedin.com/in/alexmorgandev',
      portfolioUrl: 'https://alexmorgan.dev',
      totalEarnings: 18500.00,
      averageRating: 4.95,
      profileCompletion: 100
    });

    // Assign skills to Freelancer 1 (React, Node, Express, MySQL, Tailwind)
    const f1SkillNames = ['React.js', 'Node.js', 'Express.js', 'MySQL', 'Tailwind CSS', 'TypeScript'];
    for (const name of f1SkillNames) {
      const s = skillRecords.find(item => item.name === name);
      if (s) {
        await FreelancerSkill.create({ freelancerProfileId: fProfile1.id, skillId: s.id, experienceYears: 5 });
      }
    }

    // Add Portfolios for Freelancer 1
    await PortfolioProject.create({
      freelancerProfileId: fProfile1.id,
      title: 'SaaS Analytics Dashboard',
      description: 'Built a real-time data visualization platform processing over 1M events daily.',
      projectUrl: 'https://demo-saas-dashboard.example.com',
      imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80',
      skillsUsed: 'React, Node.js, Tailwind CSS, MySQL'
    });

    await PortfolioProject.create({
      freelancerProfileId: fProfile1.id,
      title: 'Global E-Commerce Marketplace',
      description: 'Full stack online shopping experience with Stripe escrow payments and instant notifications.',
      projectUrl: 'https://demo-shop.example.com',
      imageUrl: 'https://images.unsplash.com/photo-1557821552-17105176677c?w=600&auto=format&fit=crop&q=80',
      skillsUsed: 'React.js, Express.js, Stripe, MySQL'
    });

    const freelancer2 = await User.create({
      name: 'David Kim',
      email: 'david@example.com',
      password: defaultPasswordHash,
      role: 'FREELANCER',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      bio: 'UI/UX Specialist & Frontend Engineer focused on responsive Tailwind & Next.js builds.',
      phone: '+1 (555) 333-4444'
    });

    const fProfile2 = await FreelancerProfile.create({
      userId: freelancer2.id,
      title: 'UI/UX & React Frontend Engineer',
      bio: 'Specialized in creating pixel-perfect web application UIs and interactive design systems.',
      hourlyRate: 40.00,
      experienceLevel: 'INTERMEDIATE',
      availabilityStatus: 'AVAILABLE',
      location: 'Austin, TX',
      githubUrl: 'https://github.com/davidkim-ui',
      portfolioUrl: 'https://davidkim.design',
      totalEarnings: 9400.00,
      averageRating: 4.8,
      profileCompletion: 95
    });

    const f2SkillNames = ['React.js', 'Tailwind CSS', 'UI/UX Design', 'TypeScript', 'Next.js'];
    for (const name of f2SkillNames) {
      const s = skillRecords.find(item => item.name === name);
      if (s) {
        await FreelancerSkill.create({ freelancerProfileId: fProfile2.id, skillId: s.id, experienceYears: 3 });
      }
    }

    console.log('✅ Seeded Freelancer accounts and portfolios.');

    // 4. Seed Job Posts
    const job1 = await JobPost.create({
      clientId: client1.id,
      title: 'Full Stack E-Commerce Web Application Development',
      description: 'We are seeking an experienced Full Stack Developer to build a full-featured freelancing/e-commerce marketplace application. Must support JWT authentication, proposal submissions, escrow milestone payments, and real-time chat.',
      category: 'Web Development',
      projectType: 'FIXED',
      budget: 10000.00,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      experienceLevel: 'EXPERT',
      status: 'OPEN',
      attachments: JSON.stringify(['https://example.com/spec-doc.pdf'])
    });

    const j1Skills = ['React.js', 'Node.js', 'Express.js', 'MySQL', 'Tailwind CSS'];
    for (const name of j1Skills) {
      const s = skillRecords.find(item => item.name === name);
      if (s) await JobSkill.create({ jobPostId: job1.id, skillId: s.id });
    }

    const job2 = await JobPost.create({
      clientId: client2.id,
      title: 'Custom Client Portal & Inventory Dashboard',
      description: 'Looking for a UI designer and React developer to revamp our customer portal interface with interactive analytics and order tracking.',
      category: 'UI/UX Design',
      projectType: 'FIXED',
      budget: 4500.00,
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      experienceLevel: 'INTERMEDIATE',
      status: 'OPEN'
    });

    const j2Skills = ['React.js', 'Tailwind CSS', 'UI/UX Design'];
    for (const name of j2Skills) {
      const s = skillRecords.find(item => item.name === name);
      if (s) await JobSkill.create({ jobPostId: job2.id, skillId: s.id });
    }

    console.log('✅ Seeded Job Posts.');

    // 5. Seed Proposals
    const proposal1 = await Proposal.create({
      jobPostId: job1.id,
      freelancerId: freelancer1.id,
      coverLetter: 'Hi Sarah, I would love to build your Full Stack Marketplace application! I have extensive experience with React, Node.js, Express, MySQL, Socket.IO, and Razorpay integration. I can deliver all 4 milestones within 15 days.',
      proposedPrice: 10000.00,
      estimatedDays: 15,
      relevantExperience: 'Built 3 similar SaaS marketplaces with live escrow and Socket.IO chat.',
      status: 'ACCEPTED'
    });

    const proposal2 = await Proposal.create({
      jobPostId: job1.id,
      freelancerId: freelancer2.id,
      coverLetter: 'Hello! I can craft a sleek, high-performing Tailwind CSS React UI for your platform.',
      proposedPrice: 9500.00,
      estimatedDays: 18,
      relevantExperience: 'Senior frontend developer specializing in responsive React applications.',
      status: 'REJECTED'
    });

    // Update job1 status to IN_PROGRESS
    job1.status = 'IN_PROGRESS';
    await job1.save();

    console.log('✅ Seeded Proposals.');

    // 6. Seed Active Contract & Milestones for proposal1
    const contract1 = await Contract.create({
      jobPostId: job1.id,
      proposalId: proposal1.id,
      clientId: client1.id,
      freelancerId: freelancer1.id,
      totalAmount: 10000.00,
      status: 'ACTIVE',
      startDate: new Date()
    });

    const m1 = await Milestone.create({
      contractId: contract1.id,
      title: 'Milestone 1: UI Design & Design System',
      description: 'Responsive React layouts, navigation, and dashboard components.',
      amount: 2000.00,
      deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      status: 'APPROVED',
      submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      approvedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
    });

    const m2 = await Milestone.create({
      contractId: contract1.id,
      title: 'Milestone 2: Frontend & Auth Implementation',
      description: 'JWT Auth, Role Dashboards, and Project Listings pages.',
      amount: 3000.00,
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      status: 'FUNDED'
    });

    const m3 = await Milestone.create({
      contractId: contract1.id,
      title: 'Milestone 3: Backend REST APIs & MySQL Models',
      description: 'Express controllers, Sequelize ORM setup, and endpoint testing.',
      amount: 3000.00,
      deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      status: 'PENDING'
    });

    const m4 = await Milestone.create({
      contractId: contract1.id,
      title: 'Milestone 4: Socket.IO Chat & Escrow Payment',
      description: 'Real-time messaging, Razorpay escrow verification, and reviews.',
      amount: 2000.00,
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      status: 'PENDING'
    });

    // Seed Payment for M1 (Released) and M2 (Funded)
    await Payment.create({
      contractId: contract1.id,
      milestoneId: m1.id,
      userId: client1.id,
      paymentId: 'pay_demo_m1_released',
      amount: 2000.00,
      currency: 'INR',
      status: 'RELEASED'
    });

    await Payment.create({
      contractId: contract1.id,
      milestoneId: m2.id,
      userId: client1.id,
      paymentId: 'pay_demo_m2_funded',
      amount: 3000.00,
      currency: 'INR',
      status: 'FUNDED'
    });

    console.log('✅ Seeded Contract, Milestones, and Payments.');

    // 7. Seed Conversation & Messages
    const conversation1 = await Conversation.create({
      jobPostId: job1.id,
      clientId: client1.id,
      freelancerId: freelancer1.id,
      lastMessageAt: new Date()
    });

    await Message.create({
      conversationId: conversation1.id,
      senderId: client1.id,
      receiverId: freelancer1.id,
      content: 'Hi Alex! Welcome to the project. I have funded Milestone 2 in escrow.',
      isRead: true
    });

    await Message.create({
      conversationId: conversation1.id,
      senderId: freelancer1.id,
      receiverId: client1.id,
      content: 'Thank you Sarah! I am proceeding with the frontend components and JWT auth integration now.',
      isRead: true
    });

    console.log('✅ Seeded Messages and Chat history.');

    // 8. Seed Reviews
    await Review.create({
      contractId: contract1.id,
      reviewerId: client1.id,
      revieweeId: freelancer1.id,
      overallRating: 5,
      communicationRating: 5,
      qualityRating: 5,
      professionalismRating: 5,
      comment: 'Alex is an incredible full stack developer! Delivered Milestone 1 ahead of schedule with top-tier code quality.'
    });

    // 9. Seed Notifications
    await Notification.create({
      userId: freelancer1.id,
      title: 'Proposal Accepted!',
      message: 'Sarah Connor accepted your proposal for Full Stack E-Commerce Web Application Development!',
      link: `/contracts/${contract1.id}`
    });

    await Notification.create({
      userId: freelancer1.id,
      title: 'Milestone Funded',
      message: 'Milestone 2 (₹3,000) was funded in escrow by Sarah Connor.',
      link: `/contracts/${contract1.id}`
    });

    console.log('🎉 Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
