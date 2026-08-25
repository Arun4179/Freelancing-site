import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { MessageSquare, Send, Paperclip, User, Circle } from 'lucide-react';

const Messages = () => {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [searchParams] = useSearchParams();
  const targetUserId = searchParams.get('userId');

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      const res = await API.get('/messages/conversations');
      if (res.data.success) {
        setConversations(res.data.conversations);

        // If targetUserId specified in query, auto select or start conversation
        if (targetUserId && res.data.conversations.length > 0) {
          const match = res.data.conversations.find(c =>
            c.clientId === parseInt(targetUserId) || c.freelancerId === parseInt(targetUserId)
          );
          if (match) setSelectedConversation(match);
        } else if (res.data.conversations.length > 0 && !selectedConversation) {
          setSelectedConversation(res.data.conversations[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, [targetUserId]);

  // Fetch messages when conversation changes
  useEffect(() => {
    if (!selectedConversation) return;

    const fetchMsg = async () => {
      try {
        const res = await API.get(`/messages/${selectedConversation.id}`);
        if (res.data.success) {
          setMessages(res.data.messages);
          scrollToBottom();
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchMsg();

    // Join Socket Room
    if (socket) {
      socket.emit('join_conversation', selectedConversation.id);
    }
  }, [selectedConversation, socket]);

  // Listen for real-time Socket messages
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (msg) => {
      if (selectedConversation && msg.conversationId === selectedConversation.id) {
        setMessages(prev => [...prev, msg]);
        scrollToBottom();
      }
      // Refresh conversation list order
      fetchConversations();
    };

    socket.on('new_message', handleNewMessage);

    return () => {
      socket.off('new_message', handleNewMessage);
    };
  }, [socket, selectedConversation]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const content = inputText;
    setInputText('');

    if (selectedConversation) {
      const receiver = user.id === selectedConversation.clientId ? selectedConversation.freelancer : selectedConversation.client;

      if (socket) {
        socket.emit('send_message', {
          conversationId: selectedConversation.id,
          senderId: user.id,
          receiverId: receiver.id,
          content
        });
      } else {
        try {
          const res = await API.post('/messages', {
            receiverId: receiver.id,
            content
          });
          if (res.data.success) {
            setMessages(prev => [...prev, res.data.message]);
            scrollToBottom();
          }
        } catch (err) {
          console.error(err);
        }
      }
    } else if (targetUserId) {
      // Initiate new conversation
      try {
        const res = await API.post('/messages', {
          receiverId: parseInt(targetUserId),
          content
        });
        if (res.data.success) {
          fetchConversations();
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const getOtherUser = (conv) => {
    return user.id === conv.clientId ? conv.freelancer : conv.client;
  };

  return (
    <div className="h-[calc(100vh-8rem)] glass-panel rounded-3xl border border-slate-800 flex overflow-hidden">
      
      {/* Left Conversations Sidebar */}
      <div className="w-80 border-r border-slate-800 flex flex-col bg-slate-950/60 shrink-0">
        <div className="p-4 border-b border-slate-800">
          <h2 className="font-bold text-slate-100 text-base flex items-center gap-2">
            <MessageSquare size={18} className="text-indigo-400" /> Messages & Chat
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60">
          {loading ? (
            <div className="text-center py-10 text-slate-500 text-xs">Loading chats...</div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">No active conversations yet</div>
          ) : (
            conversations.map((conv) => {
              const other = getOtherUser(conv);
              const isSelected = selectedConversation?.id === conv.id;
              const isOnline = onlineUsers.has(String(other?.id));

              return (
                <div
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv)}
                  className={`p-4 flex items-center gap-3 cursor-pointer transition ${
                    isSelected ? 'bg-indigo-600/20 border-l-4 border-indigo-500' : 'hover:bg-slate-900/60'
                  }`}
                >
                  <div className="relative">
                    <img src={other?.avatar} alt={other?.name} className="w-10 h-10 rounded-xl object-cover" />
                    <Circle size={10} className={`absolute -bottom-0.5 -right-0.5 fill-current ${isOnline ? 'text-emerald-400' : 'text-slate-600'}`} />
                  </div>

                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-slate-200 text-xs truncate">{other?.name}</h4>
                      <span className="text-[10px] text-slate-500">
                        {new Date(conv.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {conv.messages && conv.messages[0] ? conv.messages[0].content : 'Tap to start conversation...'}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Chat Room Area */}
      <div className="flex-1 flex flex-col bg-slate-900/40">
        
        {selectedConversation ? (
          <>
            {/* Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between glass-panel">
              <div className="flex items-center gap-3">
                <img
                  src={getOtherUser(selectedConversation)?.avatar}
                  alt="Avatar"
                  className="w-9 h-9 rounded-xl object-cover"
                />
                <div>
                  <h3 className="font-bold text-white text-sm">{getOtherUser(selectedConversation)?.name}</h3>
                  <span className="text-[10px] text-emerald-400 font-semibold">
                    {onlineUsers.has(String(getOtherUser(selectedConversation)?.id)) ? 'Online' : 'Offline'}
                  </span>
                </div>
              </div>

              {selectedConversation.jobPost && (
                <span className="text-xs text-indigo-300 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 font-semibold">
                  Project: {selectedConversation.jobPost.title}
                </span>
              )}
            </div>

            {/* Messages Scroll View */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.map((msg) => {
                const isMe = msg.senderId === user.id;

                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-md p-3.5 rounded-2xl text-xs leading-relaxed ${
                      isMe
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-none shadow-md'
                        : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-none'
                    }`}>
                      <p>{msg.content}</p>
                      <span className={`block text-[9px] mt-1 text-right ${isMe ? 'text-indigo-200' : 'text-slate-500'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} className="p-4 border-t border-slate-800 flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your message here..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition shadow-lg shadow-indigo-600/20"
              >
                <Send size={16} />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 space-y-2 p-6">
            <MessageSquare size={48} className="text-slate-600" />
            <h3 className="text-base font-bold text-slate-300">Select a Conversation</h3>
            <p className="text-xs text-slate-500">Pick a chat from the left panel to message clients or freelancers in real time.</p>
          </div>
        )}

      </div>

    </div>
  );
};

export default Messages;
