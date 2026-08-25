const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const { connectDB, sequelize } = require('./config/database');
const { Message, Conversation, User } = require('./models');

dotenv.config();

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors({
  origin: '*',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Socket.IO Integration
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Track connected users
const onlineUsers = new Map(); // userId -> socketId

io.on('connection', (socket) => {
  console.log(`⚡ Socket client connected: ${socket.id}`);

  // User authenticates/joins socket session
  socket.on('join_user', (userId) => {
    if (userId) {
      onlineUsers.set(String(userId), socket.id);
      io.emit('user_status_changed', { userId, isOnline: true });
      console.log(`👤 User ${userId} joined socket session.`);
    }
  });

  // Join conversation chat room
  socket.on('join_conversation', (conversationId) => {
    socket.join(`room_${conversationId}`);
    console.log(`💬 Socket ${socket.id} joined room_${conversationId}`);
  });

  // Real-time chat message broadcast
  socket.on('send_message', async (data) => {
    try {
      const { conversationId, senderId, receiverId, content, attachmentUrl } = data;
      
      const message = await Message.create({
        conversationId,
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

      // Update conversation timestamp
      await Conversation.update(
        { lastMessageAt: new Date() },
        { where: { id: conversationId } }
      );

      // Emit to room
      io.to(`room_${conversationId}`).emit('new_message', fullMessage);

      // Also notify receiver directly if online
      const receiverSocketId = onlineUsers.get(String(receiverId));
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('message_notification', {
          conversationId,
          message: fullMessage
        });
      }
    } catch (err) {
      console.error('Socket send_message error:', err);
    }
  });

  socket.on('disconnect', () => {
    for (let [uId, sId] of onlineUsers.entries()) {
      if (sId === socket.id) {
        onlineUsers.delete(uId);
        io.emit('user_status_changed', { userId: uId, isOnline: false });
        break;
      }
    }
    console.log(`⚡ Socket client disconnected: ${socket.id}`);
  });
});

// Mount API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/projects', require('./routes/jobRoutes'));
app.use('/api/proposals', require('./routes/proposalRoutes'));
app.use('/api/contracts', require('./routes/contractRoutes'));
app.use('/api/milestones', require('./routes/milestoneRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/freelancers', require('./routes/freelancerRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Freelance Marketplace API server running smoothly', time: new Date() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('API Error:', err.stack);
  res.status(500).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;

// Start Server and Database
const startServer = async () => {
  await connectDB();
  
  // Sync models with DB
  try {
    await sequelize.sync({ alter: false });
    console.log('✅ Sequelize models synchronized.');
  } catch (err) {
    console.warn('⚠️ Sequelize sync notice:', err.message);
  }

  server.listen(PORT, () => {
    console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
};

startServer();

module.exports = app;
