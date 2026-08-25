import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import RatingStars from '../components/RatingStars';
import MatchBadge from '../components/MatchBadge';
import { Search, UserCheck, Award, Briefcase, MapPin, DollarSign, MessageSquare, ChevronRight, SlidersHorizontal } from 'lucide-react';

const BrowseFreelancers = () => {
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [search, setSearch] = useState('');
  const [experience, setExperience] = useState('');
  const [availability, setAvailability] = useState('');
  const [minRate, setMinRate] = useState('');
  const [maxRate, setMaxRate] = useState('');

  const fetchFreelancers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (experience) params.append('experience', experience);
      if (availability) params.append('availability', availability);
      if (minRate) params.append('minRate', minRate);
      if (maxRate) params.append('maxRate', maxRate);

      const res = await API.get(`/freelancers?${params.toString()}`);
      if (res.data.success) {
        setFreelancers(res.data.freelancers);
      }
    } catch (err) {
      console.error('Fetch Freelancers error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFreelancers();
  }, [experience, availability]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchFreelancers();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Hire Top Freelance Talent</h1>
        <p className="text-sm text-slate-400 mt-1">Browse vetted developers, designers, and experts with AI match recommendations.</p>
      </div>

      {/* Grid: Filters + Freelancer Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Filters */}
        <div className="space-y-6">
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-semibold text-slate-200 text-sm flex items-center gap-2">
                <SlidersHorizontal size={16} className="text-indigo-400" /> Filters
              </h3>
              <button
                onClick={() => {
                  setSearch('');
                  setExperience('');
                  setAvailability('');
                  setMinRate('');
                  setMaxRate('');
                }}
                className="text-xs text-indigo-400 hover:underline"
              >
                Reset All
              </button>
            </div>

            {/* Experience */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Experience Level</label>
              <div className="space-y-2">
                {['', 'ENTRY', 'INTERMEDIATE', 'EXPERT'].map(exp => (
                  <label key={exp} className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="freelancerExp"
                      checked={experience === exp}
                      onChange={() => setExperience(exp)}
                      className="accent-indigo-500"
                    />
                    {exp === '' ? 'All Experience Levels' : exp}
                  </label>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Availability</label>
              <div className="space-y-2">
                {['', 'AVAILABLE', 'BUSY'].map(status => (
                  <label key={status} className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="availStatus"
                      checked={availability === status}
                      onChange={() => setAvailability(status)}
                      className="accent-indigo-500"
                    />
                    {status === '' ? 'All Statuses' : status === 'AVAILABLE' ? 'Available Now' : 'Busy'}
                  </label>
                ))}
              </div>
            </div>

            {/* Hourly Rate */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Hourly Rate (₹/hr)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minRate}
                  onChange={(e) => setMinRate(e.target.value)}
                  className="w-1/2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
                />
                <span className="text-slate-500 text-xs">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxRate}
                  onChange={(e) => setMaxRate(e.target.value)}
                  className="w-1/2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>
              <button
                onClick={fetchFreelancers}
                className="w-full mt-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
              >
                Filter Rate
              </button>
            </div>

          </div>
        </div>

        {/* Freelancer Cards List */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 p-2 rounded-2xl glass-card border border-slate-800">
            <Search size={18} className="text-indigo-400 ml-2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search freelancers by name, skill (e.g., React, Express, MySQL)..."
              className="w-full bg-transparent text-white placeholder-slate-500 focus:outline-none text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition"
            >
              Search
            </button>
          </form>

          <div className="text-xs text-slate-400 font-medium px-1">
            Showing {freelancers.length} available talent matches
          </div>

          {loading ? (
            <div className="text-center py-16 text-slate-500">Loading freelancers...</div>
          ) : freelancers.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center border border-slate-800">
              <UserCheck size={40} className="mx-auto text-slate-600 mb-3" />
              <h3 className="text-lg font-bold text-slate-200">No Freelancers Found</h3>
              <p className="text-xs text-slate-400 mt-1">Try broadening your search query or filters.</p>
            </div>
          ) : (
            freelancers.map((freelancer) => {
              const profile = freelancer.freelancerProfile || {};
              return (
                <div key={freelancer.id} className="glass-card rounded-2xl p-6 border border-slate-800 hover:border-indigo-500/40 transition">
                  <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-4">
                    
                    <div className="flex items-start gap-4">
                      <img
                        src={freelancer.avatar}
                        alt={freelancer.name}
                        className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500/30 shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-lg font-bold text-white hover:text-indigo-400 transition">
                            <Link to={`/freelancers/${freelancer.id}`}>{freelancer.name}</Link>
                          </h2>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase">
                            {profile.experienceLevel}
                          </span>
                        </div>

                        <p className="text-xs font-semibold text-indigo-400 mt-0.5">{profile.title}</p>
                        
                        <div className="flex items-center gap-3 text-xs text-slate-400 mt-2">
                          <RatingStars rating={profile.averageRating || 5.0} count={8} size={14} />
                          <span>•</span>
                          <span className="flex items-center gap-1"><MapPin size={12} /> {profile.location || 'Remote'}</span>
                          <span>•</span>
                          <span className="text-emerald-400 font-semibold">₹{profile.hourlyRate}/hr</span>
                        </div>
                      </div>
                    </div>

                    <MatchBadge percentage={freelancer.matchScore || 92} />
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                    {profile.bio}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-800/80">
                    <div className="flex flex-wrap gap-1.5">
                      {(profile.skills || []).map(s => (
                        <span key={s.id || s.name} className="px-2.5 py-1 rounded-lg bg-slate-900 text-slate-300 text-xs border border-slate-800">
                          {s.name}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        to={`/messages?userId=${freelancer.id}`}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
                        title="Chat with Freelancer"
                      >
                        <MessageSquare size={16} />
                      </Link>
                      <Link
                        to={`/freelancers/${freelancer.id}`}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition"
                      >
                        View Profile <ChevronRight size={14} />
                      </Link>
                    </div>
                  </div>

                </div>
              );
            })
          )}

        </div>

      </div>

    </div>
  );
};

export default BrowseFreelancers;
