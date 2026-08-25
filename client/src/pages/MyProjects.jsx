import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { FolderKanban, PlusCircle, Clock, FileText, ChevronRight, CheckCircle2 } from 'lucide-react';

const MyProjects = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyJobs = async () => {
      try {
        const res = await API.get('/projects');
        if (res.data.success) {
          setJobs(res.data.jobs);
        }
      } catch (err) {
        console.error('Fetch my jobs error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyJobs();
  }, []);

  return (
    <div className="space-y-6">
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">My Projects</h1>
          <p className="text-xs text-slate-400">View and manage all project posts you have published.</p>
        </div>

        <Link
          to="/create-project"
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition flex items-center gap-1.5"
        >
          <PlusCircle size={16} /> Post Project
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Loading your projects...</div>
      ) : jobs.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center border border-slate-800 space-y-4">
          <FolderKanban size={48} className="mx-auto text-slate-600" />
          <h3 className="text-lg font-bold text-slate-200">No Projects Posted Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">Post your first project to receive proposals and hire top freelancers.</p>
          <Link to="/create-project" className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs">
            Post New Project
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job.id} className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    job.status === 'OPEN' ? 'bg-emerald-500/20 text-emerald-300' :
                    job.status === 'IN_PROGRESS' ? 'bg-sky-500/20 text-sky-300' :
                    'bg-purple-500/20 text-purple-300'
                  }`}>
                    {job.status}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">{job.category}</span>
                </div>

                <h3 className="text-lg font-bold text-white hover:text-indigo-400 transition">
                  <Link to={`/projects/${job.id}`}>{job.title}</Link>
                </h3>

                <div className="flex items-center gap-4 text-xs text-slate-400 mt-2">
                  <span>Budget: <strong className="text-emerald-400">₹{Number(job.budget).toLocaleString()}</strong></span>
                  <span>•</span>
                  <span>{(job.proposals || []).length} Proposals Received</span>
                  <span>•</span>
                  <span>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={`/projects/${job.id}/proposals`}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md transition"
                >
                  View Proposals ({(job.proposals || []).length})
                </Link>
                <Link
                  to={`/projects/${job.id}`}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
                  title="Project Details"
                >
                  <ChevronRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default MyProjects;
