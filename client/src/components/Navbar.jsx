import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';
import { Briefcase, MessageSquare, User, LogOut, ChevronDown, PlusCircle, Search, Layers, ShieldCheck, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-sky-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                <Briefcase size={20} />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight gradient-text">WorkSphere</span>
                <span className="block text-[10px] text-slate-400 font-semibold tracking-widest uppercase -mt-1">Marketplace</span>
              </div>
            </Link>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center gap-1 text-sm font-medium">
              <Link
                to="/projects"
                className={`px-3.5 py-2 rounded-xl transition ${
                  isActive('/projects')
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                Find Projects
              </Link>
              <Link
                to="/freelancers"
                className={`px-3.5 py-2 rounded-xl transition ${
                  isActive('/freelancers')
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                Hire Freelancers
              </Link>
              <Link
                to="/about"
                className={`px-3.5 py-2 rounded-xl transition ${
                  isActive('/about')
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                How It Works
              </Link>
            </div>
          </div>

          {/* Right Action Items */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                {/* Role specific quick action button */}
                {user.role === 'CLIENT' ? (
                  <Link
                    to="/create-project"
                    className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-sm shadow-lg shadow-indigo-600/25 hover:opacity-95 transition"
                  >
                    <PlusCircle size={16} /> Post Project
                  </Link>
                ) : (
                  <Link
                    to="/projects"
                    className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 text-slate-200 border border-slate-700 hover:border-slate-600 text-sm font-medium transition"
                  >
                    <Search size={16} /> Browse Jobs
                  </Link>
                )}

                {/* Messages Icon */}
                <Link
                  to="/messages"
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition relative"
                  title="Messages"
                >
                  <MessageSquare size={20} />
                </Link>

                {/* Notifications Dropdown */}
                <NotificationDropdown />

                {/* Profile Menu Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-800 transition"
                  >
                    <img
                      src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                      alt={user.name}
                      className="w-9 h-9 rounded-xl object-cover ring-2 ring-indigo-500/30"
                    />
                    <div className="hidden lg:block text-left">
                      <span className="block text-xs font-semibold text-slate-200 leading-tight">{user.name}</span>
                      <span className="block text-[10px] text-indigo-400 font-bold uppercase tracking-wider">
                        {user.role}
                      </span>
                    </div>
                    <ChevronDown size={14} className="text-slate-400 hidden lg:block" />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-3 w-56 glass-panel rounded-2xl p-2 shadow-2xl z-50 border border-slate-800">
                      <div className="p-3 border-b border-slate-800 mb-1">
                        <p className="text-xs font-semibold text-slate-100">{user.name}</p>
                        <p className="text-[11px] text-slate-400">{user.email}</p>
                      </div>

                      <Link
                        to={user.role === 'CLIENT' ? '/client/dashboard' : '/freelancer/dashboard'}
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:bg-indigo-600/20 hover:text-indigo-300 transition"
                      >
                        <LayoutDashboard size={16} /> Dashboard
                      </Link>

                      <Link
                        to="/contracts"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:bg-indigo-600/20 hover:text-indigo-300 transition"
                      >
                        <Briefcase size={16} /> My Contracts
                      </Link>

                      <Link
                        to="/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:bg-indigo-600/20 hover:text-indigo-300 transition"
                      >
                        <User size={16} /> Edit Profile
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-400 hover:bg-rose-500/10 transition mt-1"
                      >
                        <LogOut size={16} /> Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-slate-300 hover:text-white font-medium text-sm transition"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
