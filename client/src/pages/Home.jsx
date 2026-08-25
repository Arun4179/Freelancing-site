import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import RatingStars from '../components/RatingStars';
import MatchBadge from '../components/MatchBadge';
import { Search, ArrowRight, ShieldCheck, Zap, Award, Sparkles, CheckCircle2, Users, DollarSign, Briefcase } from 'lucide-react';

const Home = () => {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [topFreelancers, setTopFreelancers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jobsRes, freelancersRes] = await Promise.all([
          API.get('/projects?limit=4'),
          API.get('/freelancers?limit=4')
        ]);
        if (jobsRes.data.success) setFeaturedJobs(jobsRes.data.jobs.slice(0, 3));
        if (freelancersRes.data.success) setTopFreelancers(freelancersRes.data.freelancers.slice(0, 3));
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/projects?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="space-y-20 pb-20">
      
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.25),rgba(255,255,255,0))]"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-6 shadow-lg">
            <Sparkles size={14} className="text-amber-400 animate-pulse" />
            <span>Next-Gen Freelance Marketplace with Escrow & Smart Matching</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight">
            Hire Top Vetted Talent or Find Your Next <span className="gradient-text">Dream Project</span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Connect with top developers, designers, and specialists. Escrow milestone funding ensures secure, transparent payouts every time.
          </p>

          {/* Search Box */}
          <form onSubmit={handleSearch} className="mt-10 max-w-2xl mx-auto">
            <div className="p-2 rounded-2xl glass-panel border border-slate-700/80 shadow-2xl flex items-center gap-2">
              <div className="flex items-center gap-2 pl-3 text-slate-400 flex-1">
                <Search size={20} className="text-indigo-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects by skill (e.g. React, Node.js, UI/UX)..."
                  className="w-full bg-transparent text-white placeholder-slate-500 focus:outline-none text-sm sm:text-base"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition"
              >
                Search
              </button>
            </div>
          </form>

          {/* Key Skill Badges */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
            <span className="font-semibold text-slate-500">Popular:</span>
            {['React.js', 'Node.js', 'MySQL', 'Tailwind CSS', 'UI/UX Design', 'TypeScript', 'REST APIs'].map((skill) => (
              <Link
                key={skill}
                to={`/projects?category=${encodeURIComponent(skill)}`}
                className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:text-indigo-300 transition"
              >
                {skill}
              </Link>
            ))}
          </div>

          {/* Stats Cards */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {[
              { label: 'Escrow Payouts', value: '₹1.5M+', icon: DollarSign },
              { label: 'Active Projects', value: '1,200+', icon: Briefcase },
              { label: 'Verified Talent', value: '8,500+', icon: Users },
              { label: 'Client Rating', value: '4.95 / 5', icon: Award },
            ].map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div key={i} className="p-4 rounded-2xl glass-card text-center border border-slate-800">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto mb-2">
                    <Icon size={18} />
                  </div>
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-slate-400">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Recent Opportunities</h2>
            <p className="text-sm text-slate-400">Apply to verified projects with funded milestones</p>
          </div>
          <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-400 hover:text-indigo-300">
            View All Projects <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredJobs.map((job) => (
            <div key={job.id} className="glass-card rounded-2xl p-6 flex flex-col justify-between border border-slate-800 transition">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {job.category}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">{job.projectType}</span>
                </div>

                <h3 className="text-lg font-bold text-slate-100 hover:text-indigo-400 transition line-clamp-1 mb-2">
                  <Link to={`/projects/${job.id}`}>{job.title}</Link>
                </h3>

                <p className="text-xs text-slate-400 line-clamp-3 mb-4 leading-relaxed">
                  {job.description}
                </p>

                {/* Skill Badges */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {(job.skills || []).map((s) => (
                    <span key={s.id || s.name} className="px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 text-[11px] font-medium border border-slate-800">
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Budget</span>
                  <span className="text-lg font-bold text-emerald-400">₹{Number(job.budget).toLocaleString()}</span>
                </div>
                <Link
                  to={`/projects/${job.id}`}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
                >
                  Apply Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top Freelancers Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Top Rated Freelancers</h2>
            <p className="text-sm text-slate-400">Smart algorithm matched experts ready for hire</p>
          </div>
          <Link to="/freelancers" className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-400 hover:text-indigo-300">
            Browse All Freelancers <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {topFreelancers.map((freelancer) => {
            const profile = freelancer.freelancerProfile || {};
            return (
              <div key={freelancer.id} className="glass-card rounded-2xl p-6 flex flex-col justify-between border border-slate-800 transition">
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={freelancer.avatar}
                        alt={freelancer.name}
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-indigo-500/30"
                      />
                      <div>
                        <h4 className="font-bold text-slate-100 text-base">{freelancer.name}</h4>
                        <p className="text-xs text-indigo-400 font-medium">{profile.title}</p>
                      </div>
                    </div>
                    <MatchBadge percentage={freelancer.matchScore || 94} />
                  </div>

                  <div className="mb-3">
                    <RatingStars rating={profile.averageRating || 5.0} count={12} />
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                    {profile.bio}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {(profile.skills || []).map((s) => (
                      <span key={s.id || s.name} className="px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 text-[11px] border border-slate-800">
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Hourly Rate</span>
                    <span className="text-base font-bold text-slate-200">₹{profile.hourlyRate}/hr</span>
                  </div>
                  <Link
                    to={`/freelancers/${freelancer.id}`}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
                  >
                    View Profile
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Workflow Escrow Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl glass-panel border border-indigo-500/20 relative overflow-hidden">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold text-white">How Milestone Payments Work</h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Never worry about unpaid work or unfulfilled contracts. Funds are safely held in escrow until deliverables are approved.
            </p>

            <div className="mt-8 space-y-4">
              {[
                { step: '1', title: 'Contract Creation', desc: 'Client accepts proposal and sets up project milestone budgets.' },
                { step: '2', title: 'Fund Escrow', desc: 'Client deposits milestone amount into secure escrow.' },
                { step: '3', title: 'Work & Submit', desc: 'Freelancer completes work and submits work proof for review.' },
                { step: '4', title: 'Approve & Release', desc: 'Client reviews deliverables and releases payout instantly.' },
              ].map((item) => (
                <div key={item.step} className="flex items-start gap-4 p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-md shadow-indigo-600/30">
                    {item.step}
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-200 text-sm">{item.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
