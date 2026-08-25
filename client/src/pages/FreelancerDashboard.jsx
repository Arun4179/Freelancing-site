import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import RatingStars from '../components/RatingStars';
import {
  FileText,
  Briefcase,
  CheckCircle2,
  DollarSign,
  Star,
  Search,
  FolderGit2,
  MessageSquare,
  User,
  ArrowRight,
  TrendingUp,
  Award,
  Sparkles
} from 'lucide-react';

const FreelancerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalApplications: 0,
    activeContracts: 0,
    completedProjects: 0,
    totalEarnings: 0,
    averageRating: 5.0,
    profileCompletion: 85
  });
  const [myProposals, setMyProposals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [proposalsRes, contractsRes] = await Promise.all([
          API.get('/proposals/my'),
          API.get('/contracts')
        ]);

        if (proposalsRes.data.success) {
          const props = proposalsRes.data.proposals;
          setMyProposals(props.slice(0, 5));
          
          const contracts = contractsRes.data.success ? contractsRes.data.contracts : [];
          const active = contracts.filter(c => c.status === 'ACTIVE').length;
          const completed = contracts.filter(c => c.status === 'COMPLETED').length;
          const profile = user?.freelancerProfile || {};

          setStats({
            totalApplications: props.length,
            activeContracts: active,
            completedProjects: completed,
            totalEarnings: profile.totalEarnings || 0,
            averageRating: profile.averageRating || 5.0,
            profileCompletion: profile.profileCompletion || 85
          });
        }
      } catch (err) {
        console.error('Freelancer Dashboard Error:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) fetchDashboard();
  }, [user]);

  const actionButtons = [
    { label: 'Find Projects', path: '/projects', icon: Search, bg: 'from-indigo-600 to-purple-600' },
    { label: 'My Proposals', path: '/my-proposals', icon: FileText, bg: 'from-sky-600 to-indigo-600' },
    { label: 'Active Contracts', path: '/contracts', icon: Briefcase, bg: 'from-purple-600 to-pink-600' },
    { label: 'Portfolio', path: '/portfolio', icon: FolderGit2, bg: 'from-emerald-600 to-teal-600' },
    { label: 'Messages', path: '/messages', icon: MessageSquare, bg: 'from-amber-600 to-orange-600' },
    { label: 'Earnings', path: '/payments', icon: DollarSign, bg: 'from-slate-700 to-slate-800' },
  ];

  return (
    <div className="space-y-8">
      
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-indigo-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">Freelancer Workspace</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Welcome back, {user?.name}!</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">Submit proposals, deliver active milestones, and track your growing income.</p>
        </div>

        <Link
          to="/projects"
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 text-white font-semibold text-sm shadow-xl shadow-indigo-600/30 transition flex items-center gap-2 shrink-0"
        >
          <Search size={18} /> Find New Projects
        </Link>
      </div>

      {/* Profile Completion Bar */}
      <div className="p-5 rounded-2xl glass-card border border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Sparkles size={14} className="text-amber-400" /> Profile Completeness Status
          </span>
          <span className="text-xs font-bold text-indigo-400">{stats.profileCompletion}%</span>
        </div>
        <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
          <div
            className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${stats.profileCompletion}%` }}
          ></div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Applications', value: stats.totalApplications, icon: FileText, color: 'text-indigo-400' },
          { label: 'Active Contracts', value: stats.activeContracts, icon: Briefcase, color: 'text-sky-400' },
          { label: 'Completed', value: stats.completedProjects, icon: CheckCircle2, color: 'text-emerald-400' },
          { label: 'Total Earnings', value: `₹${Number(stats.totalEarnings).toLocaleString()}`, icon: DollarSign, color: 'text-purple-400' },
          { label: 'Average Rating', value: Number(stats.averageRating).toFixed(1), icon: Star, color: 'text-amber-400' },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="glass-card p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">{item.label}</span>
                <Icon size={18} className={item.color} />
              </div>
              <div className="text-2xl font-bold text-white mt-3">{item.value}</div>
            </div>
          );
        })}
      </div>

      {/* Quick Action Navigation */}
      <div>
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Quick Shortcuts</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {actionButtons.map((btn) => {
            const Icon = btn.icon;
            return (
              <Link
                key={btn.label}
                to={btn.path}
                className={`p-4 rounded-2xl bg-gradient-to-br ${btn.bg} text-white font-semibold text-xs flex flex-col items-center justify-center text-center gap-2 shadow-lg hover:scale-105 transition-transform`}
              >
                <Icon size={20} />
                <span>{btn.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Submitted Proposals */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-800">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
          <h3 className="font-bold text-slate-100 text-lg flex items-center gap-2">
            <FileText size={20} className="text-indigo-400" /> Submitted Proposals
          </h3>
          <Link to="/my-proposals" className="text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1">
            View All <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8 text-slate-500">Loading proposals...</div>
        ) : myProposals.length === 0 ? (
          <div className="text-center py-10 text-slate-500 space-y-3">
            <p>You haven't submitted any proposals yet.</p>
            <Link to="/projects" className="inline-block px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold">
              Browse Open Jobs
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {myProposals.map((prop) => (
              <div key={prop.id} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-slate-100 text-sm hover:text-indigo-400 transition">
                    <Link to={`/projects/${prop.jobPostId}`}>{prop.jobPost?.title || 'Job Opportunity'}</Link>
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">{prop.coverLetter}</p>
                </div>

                <div className="text-right shrink-0">
                  <span className="block text-xs font-bold text-emerald-400">₹{Number(prop.proposedPrice).toLocaleString()}</span>
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold mt-1 uppercase ${
                    prop.status === 'ACCEPTED' ? 'bg-emerald-500/20 text-emerald-300' :
                    prop.status === 'REJECTED' ? 'bg-rose-500/20 text-rose-300' :
                    'bg-amber-500/20 text-amber-300'
                  }`}>
                    {prop.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default FreelancerDashboard;
