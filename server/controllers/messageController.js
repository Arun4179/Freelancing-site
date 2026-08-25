const { Conversation, Message, User, JobPost } = require('../models');
const { Op } = require('sequelize');

// @desc    Get user conversations list
// @route   GET /api/messages/conversations
// @access  Private
const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    const conversations = await Conversation.findAll({
      where: {
        [Op.or]: [{ clientId: userId }, { freelancerId: userId }]
      },
      include: [
        { model: User, as: 'client', attributes: ['id', 'name', 'avatar'] },
        { model: User, as: 'freelancer', attributes: ['id', 'name', 'avatar'] },
        { model: JobPost, as: 'jobPost', attributes: ['id', 'title'] },
        { 
          model: Message, 
          as: 'messages',
          limit: 1,
          order: [['createdAt', 'DESC']],
          include: [{ model: User, as: 'sender', attributes: ['id', 'name'] }]
        }
      ],
      order: [['lastMessageAt', 'DESC']]
    });

    res.json({ success: true, count: conversations.length, conversations });
  } catch (error) {
    console.error('Get Conversations Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Get messages for a conversation or start new conversation
// @route   GET /api/messages/:conversationId
// @access  Private
const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const conversation = await Conversation.findByPk(conversationId, {
      include: [
        { model: User, as: 'client', attributes: ['id', 'name', 'avatar'] },
        { model: User, as: 'freelancer', attributes: ['id', 'name', 'avatar'] },
        { model: JobPost, as: 'jobPost', attributes: ['id', 'title'] }
      ]
    });

    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    if (conversation.clientId !== req.user.id && conversation.freelancerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const messages = await Message.findAll({
      where: { conversationId },
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name', 'avatar'] },
        { model: User, as: 'receiver', attributes: ['id', 'name', 'avatar'] }
      ],
      order: [['createdAt', 'ASC']]
    });

    // Mark unread messages as read
    await Message.update(
      { isRead: true },
      { where: { conversationId, receiverId: req.user.id, isRead: false } }
    );

    res.json({ success: true, conversation, messages });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Send a new message or initiate conversation
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { receiverId, jobPostId, content, attachmentUrl } = req.body;

    if (!receiverId || !content) {
      return res.status(400).json({ message: 'Receiver ID and content are required' });
    }

    const senderId = req.user.id;
    const clientId = req.user.role === 'CLIENT' ? senderId : receiverId;
    const freelancerId = req.user.role === 'FREELANCER' ? senderId : receiverId;

    let conversation = await Conversation.findOne({
      where: { clientId, freelancerId }
    });

    if (!conversation) {
      conversation = await Conversation.create({
        clientId,
        freelancerId,
        jobPostId: jobPostId || null,
        lastMessageAt: new Date()
      });
    } else {
      conversation.lastMessageAt = new Date();
      await conversation.save();
    }

    const message = await Message.create({
      conversationId: conversation.id,
      senderId,
      receiverId,
      content,
      attachmentUrl: attachmentUrl || null
    });

    const fullMessage = await Message.findByPk(message.id, {
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name', 'avatar'] },
        { model: User, as: 'receiver', attributes: ['id', 'name', 'avatar'] }
      ]
    });

    res.status(201).json({ success: true, conversationId: conversation.id, message: fullMessage });
  } catch (error) {
    console.error('Send Message Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

module.exports = {
  getConversations,
  getMessages,
  sendMessage
};
