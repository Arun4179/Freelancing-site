import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, Briefcase, DollarSign, MapPin, Globe, Github, Linkedin, Save, Sparkles } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState('');

  // Role details
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('');

  const [title, setTitle] = useState('');
  const [hourlyRate, setHourlyRate] = useState('35');
  const [experienceLevel, setExperienceLevel] = useState('INTERMEDIATE');
  const [availabilityStatus, setAvailabilityStatus] = useState('AVAILABLE');
  const [location, setLocation] = useState('Remote');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [skillsText, setSkillsText] = useState('React.js, Node.js, Express.js, MySQL, Tailwind CSS');

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setBio(user.bio || '');
      setPhone(user.phone || '');
      setAvatar(user.avatar || '');

      if (user.role === 'CLIENT' && user.clientProfile) {
        setCompanyName(user.clientProfile.companyName || '');
        setIndustry(user.clientProfile.industry || '');
      }

      if (user.role === 'FREELANCER' && user.freelancerProfile) {
        const fp = user.freelancerProfile;
        setTitle(fp.title || '');
        setHourlyRate(fp.hourlyRate || '35');
        setExperienceLevel(fp.experienceLevel || 'INTERMEDIATE');
        setAvailabilityStatus(fp.availabilityStatus || 'AVAILABLE');
        setLocation(fp.location || 'Remote');
        setGithubUrl(fp.githubUrl || '');
        setLinkedinUrl(fp.linkedinUrl || '');
        if (fp.skills && fp.skills.length > 0) {
          setSkillsText(fp.skills.map(s => s.name).join(', '));
        }
      }
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const skillsArray = skillsText.split(',').map(s => s.trim()).filter(Boolean);

      await updateProfile({
        name,
        bio,
        phone,
        avatar,
        clientData: user.role === 'CLIENT' ? { companyName, industry } : undefined,
        freelancerData: user.role === 'FREELANCER' ? {
          title,
          hourlyRate: parseFloat(hourlyRate),
          experienceLevel,
          availabilityStatus,
          location,
          githubUrl,
          linkedinUrl
        } : undefined,
        skills: user.role === 'FREELANCER' ? skillsArray : undefined
      });

      setMessage('Profile updated successfully!');
    } catch (err) {
      setMessage('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      <div className="flex items-center gap-3">
        <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-2xl object-cover ring-2 ring-indigo-500/30" />
        <div>
          <h1 className="text-2xl font-extrabold text-white">Edit Profile</h1>
          <p className="text-xs text-slate-400">Update your account bio, skills, and contact information.</p>
        </div>
      </div>

      {message && (
        <div className={`p-3 rounded-xl text-xs font-semibold ${
          message.includes('success') ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
        }`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        
        {/* Base Profile Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Avatar Image URL</label>
          <input
            type="url"
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
          />
        </div>

        {/* Client Specific Profile */}
        {user.role === 'CLIENT' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Company / Organization Name</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Industry</label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Freelancer Specific Profile */}
        {user.role === 'FREELANCER' && (
          <div className="space-y-4 pt-2 border-t border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Professional Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Full Stack Web & Mobile Developer"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Hourly Rate (₹/hr)</label>
                <input
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Experience Level</label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none"
                >
                  <option value="ENTRY">Entry Level</option>
                  <option value="INTERMEDIATE">Intermediate Level</option>
                  <option value="EXPERT">Expert Level</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Availability</label>
                <select
                  value={availabilityStatus}
                  onChange={(e) => setAvailabilityStatus(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none"
                >
                  <option value="AVAILABLE">Available Now</option>
                  <option value="BUSY">Busy / Fully Booked</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Skills (Comma Separated)</label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="React.js, Node.js, Express, MySQL, Tailwind CSS"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">About / Bio</label>
          <textarea
            rows="4"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Write a concise overview of your technical background..."
            className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none"
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-xl shadow-indigo-600/30 transition flex items-center justify-center gap-2"
        >
          <Save size={16} /> {saving ? 'Saving Profile...' : 'Save Profile Changes'}
        </button>

      </form>
    </div>
  );
};

export default Profile;
