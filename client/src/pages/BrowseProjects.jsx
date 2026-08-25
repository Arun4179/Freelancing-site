import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import API from '../services/api';
import { Search, Filter, Briefcase, Clock, DollarSign, ChevronRight, SlidersHorizontal } from 'lucide-react';

const BrowseProjects = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [projectType, setProjectType] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      if (projectType) params.append('projectType', projectType);
      if (experienceLevel) params.append('experienceLevel', experienceLevel);
      if (minBudget) params.append('minBudget', minBudget);
      if (maxBudget) params.append('maxBudget', maxBudget);

      const res = await API.get(`/projects?${params.toString()}`);
      if (res.data.success) {
        setJobs(res.data.jobs);
      }
    } catch (err) {
      console.error('Fetch Jobs error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [category, projectType, experienceLevel]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const categories = [
    'All Categories',
    'Web Development',
    'Mobile Development',
    'UI/UX Design',
    'Software Architecture',
    'Backend Development',
    'Cloud & DevOps'
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Explore Projects</h1>
        <p className="text-sm text-slate-400 mt-1">Discover verified freelance projects with guaranteed escrow budgets.</p>
      </div>

      {/* Main Grid: Filters Sidebar + Job Listings */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Filter Sidebar */}
        <div className="space-y-6">
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-semibold text-slate-200 text-sm flex items-center gap-2">
                <SlidersHorizontal size={16} className="text-indigo-400" /> Filters
              </h3>
              <button
                onClick={() => {
                  setSearch('');
                  setCategory('');
                  setProjectType('');
                  setExperienceLevel('');
                  setMinBudget('');
                  setMaxBudget('');
                  setSearchParams({});
                }}
                className="text-xs text-indigo-400 hover:underline"
              >
                Reset All
              </button>
            </div>

            {/* Category Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value === 'All Categories' ? '' : e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Project Type */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Project Type</label>
              <div className="space-y-2">
                {['', 'FIXED', 'HOURLY'].map(type => (
                  <label key={type} className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="projectType"
                      checked={projectType === type}
                      onChange={() => setProjectType(type)}
                      className="accent-indigo-500"
                    />
                    {type === '' ? 'All Types' : type === 'FIXED' ? 'Fixed Price' : 'Hourly Rate'}
                  </label>
                ))}
              </div>
            </div>

            {/* Experience Level */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Experience Level</label>
              <div className="space-y-2">
                {['', 'ENTRY', 'INTERMEDIATE', 'EXPERT'].map(exp => (
                  <label key={exp} className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="expLevel"
                      checked={experienceLevel === exp}
                      onChange={() => setExperienceLevel(exp)}
                      className="accent-indigo-500"
                    />
                    {exp === '' ? 'Any Experience' : exp}
                  </label>
                ))}
              </div>
            </div>

            {/* Budget Range */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Budget Range (₹)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minBudget}
                  onChange={(e) => setMinBudget(e.target.value)}
                  className="w-1/2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
                />
                <span className="text-slate-500 text-xs">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  className="w-1/2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>
              <button
                onClick={fetchJobs}
                className="w-full mt-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
              >
                Apply Range
              </button>
            </div>

          </div>
        </div>

        {/* Listings Section */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 p-2 rounded-2xl glass-card border border-slate-800">
            <Search size={18} className="text-indigo-400 ml-2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by keywords, skills, or job title..."
              className="w-full bg-transparent text-white placeholder-slate-500 focus:outline-none text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition"
            >
              Search
            </button>
          </form>

          {/* Results Info */}
          <div className="text-xs text-slate-400 font-medium px-1">
            Showing {jobs.length} open project opportunities
          </div>

          {/* Job Cards */}
          {loading ? (
            <div className="text-center py-16 text-slate-500">Loading open projects...</div>
          ) : jobs.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center border border-slate-800">
              <Briefcase size={40} className="mx-auto text-slate-600 mb-3" />
              <h3 className="text-lg font-bold text-slate-200">No Projects Found</h3>
              <p className="text-xs text-slate-400 mt-1">Try resetting your filter parameters or search terms.</p>
            </div>
          ) : (
            jobs.map((job) => (
              <div key={job.id} className="glass-card rounded-2xl p-6 border border-slate-800 hover:border-indigo-500/40 transition">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {job.category}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 text-slate-400 text-[11px] font-semibold">
                        {job.experienceLevel}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-white hover:text-indigo-400 transition">
                      <Link to={`/projects/${job.id}`}>{job.title}</Link>
                    </h2>

                    <div className="flex items-center gap-4 text-xs text-slate-400 mt-2">
                      <span>Posted by {job.client?.name || 'Client'}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><Clock size={13} /> Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>{(job.proposals || []).length} Proposals</span>
                    </div>
                  </div>

                  <div className="text-right sm:shrink-0">
                    <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Est. Budget</span>
                    <span className="text-2xl font-bold text-emerald-400">₹{Number(job.budget).toLocaleString()}</span>
                    <span className="block text-[11px] text-slate-400">{job.projectType === 'FIXED' ? 'Fixed Price' : 'Hourly'}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-400 line-clamp-3 mb-4 leading-relaxed">
                  {job.description}
                </p>

                {/* Skill Chips */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-800/80">
                  <div className="flex flex-wrap gap-1.5">
                    {(job.skills || []).map(s => (
                      <span key={s.id || s.name} className="px-2.5 py-1 rounded-lg bg-slate-900 text-slate-300 text-xs border border-slate-800">
                        {s.name}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={`/projects/${job.id}`}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md transition shrink-0"
                  >
                    View Details <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            ))
          )}

        </div>

      </div>

    </div>
  );
};

export default BrowseProjects;
