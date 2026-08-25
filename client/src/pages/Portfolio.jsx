import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FolderGit2, Plus, ExternalLink, Trash2 } from 'lucide-react';

const Portfolio = () => {
  const { user } = useAuth();
  const [portfolioList, setPortfolioList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectUrl, setProjectUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [skillsUsed, setSkillsUsed] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPortfolio = async () => {
    try {
      const res = await API.get('/users/profile');
      if (res.data.success && res.data.user.freelancerProfile) {
        setPortfolioList(res.data.user.freelancerProfile.portfolioProjects || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const handleAddPortfolio = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await API.post('/freelancers/portfolio', {
        title,
        description,
        projectUrl,
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80',
        skillsUsed
      });

      if (res.data.success) {
        alert('Portfolio project added!');
        setModalOpen(false);
        setTitle('');
        setDescription('');
        setProjectUrl('');
        setImageUrl('');
        setSkillsUsed('');
        fetchPortfolio();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding portfolio item');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePortfolio = async (id) => {
    if (!window.confirm('Delete this portfolio project?')) return;
    try {
      await API.delete(`/freelancers/portfolio/${id}`);
      setPortfolioList(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      alert('Failed to delete item');
    }
  };

  return (
    <div className="space-y-6">
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Portfolio Showcase</h1>
          <p className="text-xs text-slate-400">Showcase your best completed projects to attract high-paying clients.</p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition flex items-center gap-1.5"
        >
          <Plus size={16} /> Add Portfolio Project
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Loading portfolio...</div>
      ) : portfolioList.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center border border-slate-800 space-y-3">
          <FolderGit2 size={48} className="mx-auto text-slate-600" />
          <h3 className="text-lg font-bold text-slate-200">No Portfolio Items Added</h3>
          <p className="text-xs text-slate-400">Adding portfolio items increases your Smart Match score by up to 10%!</p>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs"
          >
            Add First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolioList.map((item) => (
            <div key={item.id} className="glass-card rounded-2xl overflow-hidden border border-slate-800 flex flex-col justify-between">
              <div>
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-44 object-cover border-b border-slate-800"
                />
                <div className="p-5 space-y-2">
                  <h3 className="font-bold text-white text-base">{item.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">{item.description}</p>
                  {item.skillsUsed && (
                    <div className="text-[11px] text-indigo-400 font-semibold pt-1">
                      Skills: {item.skillsUsed}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 border-t border-slate-800 flex items-center justify-between">
                {item.projectUrl ? (
                  <a
                    href={item.projectUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:underline"
                  >
                    Live Demo <ExternalLink size={12} />
                  </a>
                ) : <span className="text-[11px] text-slate-500">No URL</span>}

                <button
                  onClick={() => handleDeletePortfolio(item.id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                  title="Delete Item"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-white">Add Portfolio Showcase Item</h3>
            <form onSubmit={handleAddPortfolio} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Project Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. E-Commerce Platform with Stripe Escrow"
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Project Image URL</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Live Project / GitHub URL</label>
                <input
                  type="url"
                  value={projectUrl}
                  onChange={(e) => setProjectUrl(e.target.value)}
                  placeholder="https://demo-app.com"
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Technologies / Skills Used</label>
                <input
                  type="text"
                  value={skillsUsed}
                  onChange={(e) => setSkillsUsed(e.target.value)}
                  placeholder="React.js, Node.js, Express, MySQL"
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Description</label>
                <textarea
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Key features built and technical achievements..."
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                >
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Portfolio;
