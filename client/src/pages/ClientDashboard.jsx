import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  FileText,
  DollarSign,
  PlusCircle,
  UserCheck,
  MessageSquare,
  CreditCard,
  User,
  ArrowRight,
  TrendingUp,
  Briefcase
} from 'lucide-react';

const ClientDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    pendingProposals: 0,
    totalSpent: 0
  });
  const [recentProjects, setRecentProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [jobsRes, contractsRes] = await Promise.all([
          API.get('/projects'),
          API.get('/contracts')
        ]);

        if (jobsRes.data.success) {
          const clientJobs = jobsRes.data.jobs.filter(j => j.clientId === user.id);
          const totalProjects = clientJobs.length;
          const activeProjects = clientJobs.filter(j => j.status === 'IN_PROGRESS' || j.status === 'OPEN').length;
          const completedProjects = clientJobs.filter(j => j.status === 'COMPLETED').length;
          
          let pendingProposalsCount = 0;
          clientJobs.forEach(j => {
            if (j.proposals) pendingProposalsCount += j.proposals.length;
          });

          setRecentProjects(clientJobs.slice(0, 5));

          const profileSpent = user.clientProfile?.totalSpent || 0;

          setStats({
            totalProjects,
            activeProjects,
            completedProjects,
            pendingProposals: pendingProposalsCount,
            totalSpent: profileSpent
          });
        }
      } catch (err) {
        console.error('Client Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) fetchDashboard();
  }, [user]);

  const actionButtons = [
    { label: 'Post Project', path: '/create-project', icon: PlusCircle, bg: 'from-indigo-600 to-purple-600' },
    { label: 'Find Freelancers', path: '/freelancers', icon: UserCheck, bg: 'from-sky-600 to-indigo-600' },
    { label: 'My Projects', path: '/my-projects', icon: FolderKanban, bg: 'from-purple-600 to-pink-600' },
    { label: 'Messages', path: '/messages', icon: MessageSquare, bg: 'from-emerald-600 to-teal-600' },
    { label: 'Payments', path: '/payments', icon: CreditCard, bg: 'from-amber-600 to-orange-600' },
    { label: 'Profile', path: '/profile', icon: User, bg: 'from-slate-700 to-slate-800' },
  ];

  return (
    <div className="space-y-8">
      
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-indigo-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Client Portal</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Welcome back, {user?.name}!</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">Manage your active listings, inspect proposals, and release milestone funds.</p>
        </div>

        <Link
          to="/create-project"
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 text-white font-semibold text-sm shadow-xl shadow-indigo-600/30 transition flex items-center gap-2 shrink-0"
        >
          <PlusCircle size={18} /> Post New Project
        </Link>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Projects', value: stats.totalProjects, icon: FolderKanban, color: 'text-indigo-400' },
          { label: 'Active Projects', value: stats.activeProjects, icon: Clock, color: 'text-sky-400' },
          { label: 'Completed', value: stats.completedProjects, icon: CheckCircle2, color: 'text-emerald-400' },
          { label: 'Pending Proposals', value: stats.pendingProposals, icon: FileText, color: 'text-amber-400' },
          { label: 'Total Spending', value: `₹${Number(stats.totalSpent).toLocaleString()}`, icon: DollarSign, color: 'text-purple-400' },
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

      {/* Quick Actions Shortcuts Bar */}
      <div>
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Quick Navigation Actions</h3>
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

      {/* Recent Projects Table */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-800">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
          <h3 className="font-bold text-slate-100 text-lg flex items-center gap-2">
            <Briefcase size={20} className="text-indigo-400" /> Recent Posted Projects
          </h3>
          <Link to="/my-projects" className="text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1">
            View All <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8 text-slate-500">Loading projects...</div>
        ) : recentProjects.length === 0 ? (
          <div className="text-center py-10 text-slate-500 space-y-3">
            <p>You haven't posted any projects yet.</p>
            <Link to="/create-project" className="inline-block px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold">
              Create Your First Project
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Budget</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Proposals</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {recentProjects.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-900/50 transition">
                    <td className="py-3.5 px-4 font-semibold text-slate-100">{job.title}</td>
                    <td className="py-3.5 px-4 text-slate-400 text-xs">{job.category}</td>
                    <td className="py-3.5 px-4 font-bold text-emerald-400 text-xs">₹{Number(job.budget).toLocaleString()}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        job.status === 'OPEN' ? 'bg-emerald-500/20 text-emerald-300' :
                        job.status === 'IN_PROGRESS' ? 'bg-sky-500/20 text-sky-300' :
                        'bg-purple-500/20 text-purple-300'
                      }`}>
                        {job.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-300 font-semibold">
                      {(job.proposals || []).length} Proposals
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/projects/${job.id}`}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 text-xs font-semibold border border-slate-700 transition"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default ClientDashboard;
