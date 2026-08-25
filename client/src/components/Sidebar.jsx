import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  PlusCircle,
  FolderKanban,
  FileText,
  Briefcase,
  MessageSquare,
  CreditCard,
  UserCheck,
  FolderGit2,
  DollarSign,
  Star,
  Settings
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const isActive = (path) => location.pathname === path;

  const clientLinks = [
    { label: 'Dashboard', path: '/client/dashboard', icon: LayoutDashboard },
    { label: 'Post New Project', path: '/create-project', icon: PlusCircle },
    { label: 'My Projects', path: '/my-projects', icon: FolderKanban },
    { label: 'Find Freelancers', path: '/freelancers', icon: UserCheck },
    { label: 'Contracts', path: '/contracts', icon: Briefcase },
    { label: 'Messages', path: '/messages', icon: MessageSquare },
    { label: 'Payments', path: '/payments', icon: CreditCard },
    { label: 'Profile', path: '/profile', icon: Settings },
  ];

  const freelancerLinks = [
    { label: 'Dashboard', path: '/freelancer/dashboard', icon: LayoutDashboard },
    { label: 'Find Projects', path: '/projects', icon: FolderKanban },
    { label: 'My Proposals', path: '/my-proposals', icon: FileText },
    { label: 'Active Contracts', path: '/contracts', icon: Briefcase },
    { label: 'Portfolio Showcase', path: '/portfolio', icon: FolderGit2 },
    { label: 'Messages', path: '/messages', icon: MessageSquare },
    { label: 'Earnings & Escrow', path: '/payments', icon: DollarSign },
    { label: 'Profile', path: '/profile', icon: Settings },
  ];

  const navLinks = user.role === 'CLIENT' ? clientLinks : freelancerLinks;

  return (
    <aside className="w-64 glass-panel border-r border-slate-800/80 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between hidden md:flex">
      <div>
        {/* User Card */}
        <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-3 mb-6">
          <img
            src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
            alt={user.name}
            className="w-10 h-10 rounded-xl object-cover ring-2 ring-indigo-500/30"
          />
          <div className="overflow-hidden">
            <h4 className="text-sm font-semibold text-slate-100 truncate">{user.name}</h4>
            <span className="inline-block px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-bold text-[10px] uppercase">
              {user.role}
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition ${
                  active
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon size={18} className={active ? 'text-white' : 'text-slate-400'} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer info card */}
      <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/20 text-xs text-indigo-300 text-center">
        <p className="font-semibold">WorkSphere Security</p>
        <p className="text-[11px] text-slate-400 mt-0.5">Escrow protected milestone payments</p>
      </div>
    </aside>
  );
};

export default Sidebar;
