import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, ShieldCheck, Zap, Lock, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 pt-16 pb-8 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-900">
          
          {/* Col 1 */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                <Briefcase size={18} />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">WorkSphere</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              The premier full-stack freelancing platform powered by smart matching, transparent escrow milestones, and real-time collaboration.
            </p>
            <div className="flex items-center gap-4 text-slate-400 pt-2">
              <span className="flex items-center gap-1 text-xs"><ShieldCheck size={14} className="text-emerald-400" /> Escrow Protected</span>
              <span className="flex items-center gap-1 text-xs"><Zap size={14} className="text-amber-400" /> Instant Match</span>
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-4">For Clients</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/create-project" className="hover:text-indigo-400 transition">Post a Job</Link></li>
              <li><Link to="/freelancers" className="hover:text-indigo-400 transition">Browse Top Talent</Link></li>
              <li><Link to="/client/dashboard" className="hover:text-indigo-400 transition">Client Dashboard</Link></li>
              <li><Link to="/about" className="hover:text-indigo-400 transition">Escrow Payment Guarantee</Link></li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-4">For Freelancers</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/projects" className="hover:text-indigo-400 transition">Search Projects</Link></li>
              <li><Link to="/freelancer/dashboard" className="hover:text-indigo-400 transition">Freelancer Dashboard</Link></li>
              <li><Link to="/profile" className="hover:text-indigo-400 transition">Build Portfolio</Link></li>
              <li><Link to="/register" className="hover:text-indigo-400 transition">Join as Freelancer</Link></li>
            </ul>
          </div>

          {/* Col 4 */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-4">Technology Stack</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              Built with React.js, Express.js, MySQL, Sequelize ORM, Socket.IO, JWT Auth, & Razorpay Escrow.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
              <Lock size={13} className="text-indigo-400" /> 256-Bit SSL Encrypted
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} WorkSphere Freelancing Platform. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Designed for high performance <Heart size={12} className="text-rose-500 fill-rose-500" />
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
