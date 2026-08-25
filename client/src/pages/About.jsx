import React from 'react';
import { ShieldCheck, Zap, Lock, Code, Award, CheckCircle2 } from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-5xl mx-auto space-y-16 py-12 px-4 sm:px-6">
      
      {/* Hero */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span>Transparent Escrow & Smart Matching</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">About WorkSphere</h1>
        <p className="text-slate-400 text-base max-w-2xl mx-auto leading-relaxed">
          The next-generation freelancing marketplace platform designed for seamless hiring, instant real-time messaging, and guaranteed escrow milestone payments.
        </p>
      </div>

      {/* 3 Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
            <Lock size={20} />
          </div>
          <h3 className="text-lg font-bold text-white">Escrow Payment Protection</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Funds are deposited into secure escrow before work begins. Payments are only released once clients inspect and approve completed milestones.
          </p>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-600/20 text-purple-400 flex items-center justify-center">
            <Zap size={20} />
          </div>
          <h3 className="text-lg font-bold text-white">Smart Match Recommendation</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Our automated recommendation engine evaluates skill overlap, rating score, experience level, and availability to match the best talent for every job.
          </p>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-600/20 text-sky-400 flex items-center justify-center">
            <Code size={20} />
          </div>
          <h3 className="text-lg font-bold text-white">Real-Time Socket.IO Chat</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Communicate effortlessly with instant messaging, online/offline presence indicators, and direct project context links.
          </p>
        </div>
      </div>

      {/* Tech Stack */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
        <h2 className="text-2xl font-bold text-white text-center">Built on Modern Enterprise Stack</h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          {[
            { title: 'Frontend', desc: 'React 18 + Vite + Tailwind CSS' },
            { title: 'Backend API', desc: 'Node.js + Express.js REST API' },
            { title: 'Database', desc: 'MySQL + Sequelize ORM' },
            { title: 'Real-Time', desc: 'Socket.IO Client & Server' },
          ].map((item, i) => (
            <div key={i} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <h4 className="font-bold text-indigo-400 text-sm">{item.title}</h4>
              <p className="text-xs text-slate-300 mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default About;
