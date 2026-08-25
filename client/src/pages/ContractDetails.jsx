import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import RatingStars from '../components/RatingStars';
import { Briefcase, CheckCircle2, Clock, DollarSign, Lock, Send, Star, ShieldCheck, AlertCircle, ArrowLeft, MessageSquare, Plus } from 'lucide-react';

const ContractDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [fundingMilestone, setFundingMilestone] = useState(null);
  const [submittingMilestone, setSubmittingMilestone] = useState(null);
  const [workNotes, setWorkNotes] = useState('');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [newMilestoneModalOpen, setNewMilestoneModalOpen] = useState(false);

  // New Milestone state
  const [msTitle, setMsTitle] = useState('');
  const [msDescription, setMsDescription] = useState('');
  const [msAmount, setMsAmount] = useState('');

  // Review Form state
  const [overallRating, setOverallRating] = useState(5);
  const [commRating, setCommRating] = useState(5);
  const [qualRating, setQualRating] = useState(5);
  const [profRating, setProfRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const [processing, setProcessing] = useState(false);

  const fetchContract = async () => {
    try {
      const res = await API.get(`/contracts/${id}`);
      if (res.data.success) {
        setContract(res.data.contract);
      }
    } catch (err) {
      console.error('Fetch contract details error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContract();
  }, [id]);

  const isClient = user?.id === contract?.clientId;
  const isFreelancer = user?.id === contract?.freelancerId;

  // 1. Fund Milestone (Razorpay / Simulated Checkout)
  const handleFundMilestone = async (milestone) => {
    setProcessing(true);
    try {
      // Step A: Create payment order
      const orderRes = await API.post('/payments/create-order', {
        milestoneId: milestone.id,
        contractId: contract.id,
        amount: milestone.amount
      });

      if (orderRes.data.success) {
        // Step B: Verify Payment (Simulated / Razorpay signature)
        const verifyRes = await API.post('/payments/verify', {
          razorpayOrderId: orderRes.data.orderId,
          razorpayPaymentId: `pay_${Date.now()}`,
          razorpaySignature: 'verified_sig',
          milestoneId: milestone.id,
          contractId: contract.id,
          amount: milestone.amount
        });

        if (verifyRes.data.success) {
          alert(`Milestone '${milestone.title}' (₹${milestone.amount}) funded in escrow!`);
          setFundingMilestone(null);
          fetchContract();
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Payment funding failed');
    } finally {
      setProcessing(false);
    }
  };

  // 2. Submit Milestone Work
  const handleSubmitWork = async (e) => {
    e.preventDefault();
    if (!submittingMilestone) return;

    setProcessing(true);
    try {
      const res = await API.put(`/milestones/${submittingMilestone.id}/submit`, {
        submissionNotes: workNotes
      });

      if (res.data.success) {
        alert('Work submitted for client review!');
        setSubmittingMilestone(null);
        setWorkNotes('');
        fetchContract();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Work submission failed');
    } finally {
      setProcessing(false);
    }
  };

  // 3. Approve Milestone & Release Funds
  const handleApproveMilestone = async (milestoneId) => {
    if (!window.confirm('Approve work and release milestone funds to the freelancer?')) return;

    setProcessing(true);
    try {
      const res = await API.put(`/milestones/${milestoneId}/approve`);
      if (res.data.success) {
        alert('Milestone approved! Funds released to freelancer.');
        fetchContract();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Approval failed');
    } finally {
      setProcessing(false);
    }
  };

  // 4. Create New Milestone
  const handleCreateMilestone = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      const res = await API.post('/milestones', {
        contractId: contract.id,
        title: msTitle,
        description: msDescription,
        amount: parseFloat(msAmount)
      });

      if (res.data.success) {
        alert('New milestone created!');
        setNewMilestoneModalOpen(false);
        setMsTitle('');
        setMsDescription('');
        setMsAmount('');
        fetchContract();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create milestone');
    } finally {
      setProcessing(false);
    }
  };

  // 5. Submit Review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      const res = await API.post('/reviews', {
        contractId: contract.id,
        overallRating,
        communicationRating: commRating,
        qualityRating: qualRating,
        professionalismRating: profRating,
        comment: reviewComment
      });

      if (res.data.success) {
        alert('Review submitted successfully!');
        setReviewModalOpen(false);
        fetchContract();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Review submission failed');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-slate-500">Loading contract workspace...</div>;
  if (!contract) return <div className="text-center py-20 text-slate-400">Contract not found</div>;

  const otherUser = isClient ? contract.freelancer : contract.client;

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-6">
      
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                contract.status === 'ACTIVE' ? 'bg-sky-500/20 text-sky-300' : 'bg-emerald-500/20 text-emerald-300'
              }`}>
                {contract.status}
              </span>
              <span className="text-xs text-slate-400 font-semibold">Contract #{contract.id}</span>
            </div>

            <h1 className="text-2xl font-bold text-white">{contract.jobPost?.title || 'Contract Agreement'}</h1>
            <p className="text-xs text-slate-400 mt-1">
              Started {new Date(contract.startDate).toLocaleDateString()}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={`/messages?userId=${otherUser?.id}`}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition flex items-center gap-2"
            >
              <MessageSquare size={16} /> Chat with {isClient ? 'Freelancer' : 'Client'}
            </Link>
            {isClient && (
              <button
                onClick={() => setNewMilestoneModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition flex items-center gap-1.5"
              >
                <Plus size={16} /> Add Milestone
              </button>
            )}
          </div>
        </div>

        {/* Counterparty details card */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={otherUser?.avatar} alt={otherUser?.name} className="w-12 h-12 rounded-xl object-cover" />
            <div>
              <span className="text-[10px] text-slate-500 font-semibold uppercase">{isClient ? 'Hired Freelancer' : 'Client'}</span>
              <h4 className="font-bold text-white text-sm">{otherUser?.name}</h4>
              <p className="text-xs text-slate-400">{otherUser?.email}</p>
            </div>
          </div>

          <div className="text-right">
            <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Total Contract Budget</span>
            <span className="text-2xl font-extrabold text-emerald-400">₹{Number(contract.totalAmount).toLocaleString()}</span>
          </div>
        </div>

      </div>

      {/* Milestone Escrow Workflow Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldCheck size={20} className="text-emerald-400" /> Milestone Escrow Lifecycle
          </h2>
          <span className="text-xs text-slate-400">{(contract.milestones || []).length} Milestones</span>
        </div>

        <div className="space-y-4">
          {(contract.milestones || []).map((ms, index) => {
            const isFunded = ms.status === 'FUNDED' || ms.status === 'IN_PROGRESS' || ms.status === 'SUBMITTED' || ms.status === 'APPROVED' || ms.status === 'RELEASED';
            const isSubmitted = ms.status === 'SUBMITTED' || ms.status === 'APPROVED' || ms.status === 'RELEASED';
            const isApproved = ms.status === 'APPROVED' || ms.status === 'RELEASED';

            return (
              <div key={ms.id} className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-6 h-6 rounded-lg bg-indigo-600/30 text-indigo-300 text-xs font-bold flex items-center justify-center">
                        {index + 1}
                      </span>
                      <h3 className="font-bold text-slate-100 text-base">{ms.title}</h3>
                    </div>
                    <p className="text-xs text-slate-400">{ms.description || 'Milestone deliverables'}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xl font-extrabold text-emerald-400">₹{Number(ms.amount).toLocaleString()}</span>
                    <span className={`block text-[10px] font-bold uppercase tracking-wider mt-0.5 ${
                      isApproved ? 'text-emerald-400' :
                      isSubmitted ? 'text-amber-400' :
                      isFunded ? 'text-sky-400' : 'text-slate-500'
                    }`}>
                      Status: {ms.status}
                    </span>
                  </div>
                </div>

                {/* Progress Pipeline */}
                <div className="grid grid-cols-4 gap-2 pt-2">
                  {[
                    { label: 'Created', done: true },
                    { label: 'Escrow Funded', done: isFunded },
                    { label: 'Work Submitted', done: isSubmitted },
                    { label: 'Payment Released', done: isApproved },
                  ].map((step, i) => (
                    <div key={i} className="text-center">
                      <div className={`h-1.5 rounded-full mb-1 ${step.done ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
                      <span className={`text-[10px] font-semibold ${step.done ? 'text-slate-200' : 'text-slate-600'}`}>{step.label}</span>
                    </div>
                  ))}
                </div>

                {ms.submissionNotes && (
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
                    <strong className="block text-[10px] text-amber-400 uppercase tracking-wider mb-1">Submitted Deliverable Notes:</strong>
                    {ms.submissionNotes}
                  </div>
                )}

                {/* Action Buttons for this Milestone */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-end gap-3">
                  {/* CLIENT Action: Fund Milestone */}
                  {isClient && ms.status === 'PENDING' && (
                    <button
                      onClick={() => handleFundMilestone(ms)}
                      disabled={processing}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-semibold text-xs shadow-lg transition flex items-center gap-1.5"
                    >
                      <Lock size={14} /> Fund Milestone Escrow (₹{Number(ms.amount).toLocaleString()})
                    </button>
                  )}

                  {/* FREELANCER Action: Submit Work */}
                  {isFreelancer && (ms.status === 'FUNDED' || ms.status === 'IN_PROGRESS') && (
                    <button
                      onClick={() => setSubmittingMilestone(ms)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-xs shadow-lg transition flex items-center gap-1.5"
                    >
                      <Send size={14} /> Submit Completed Deliverables
                    </button>
                  )}

                  {/* CLIENT Action: Approve Work */}
                  {isClient && ms.status === 'SUBMITTED' && (
                    <button
                      onClick={() => handleApproveMilestone(ms.id)}
                      disabled={processing}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-xs shadow-lg transition flex items-center gap-1.5"
                    >
                      <CheckCircle2 size={14} /> Approve Work & Release Payment
                    </button>
                  )}

                  {isApproved && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                      <CheckCircle2 size={14} /> Escrow Funds Released
                    </span>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Review Section */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-800 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-white text-base">Ratings & Feedback</h3>
          <p className="text-xs text-slate-400">Rate your experience after contract completion.</p>
        </div>
        <button
          onClick={() => setReviewModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 font-semibold text-xs transition flex items-center gap-1.5"
        >
          <Star size={14} /> Leave Rating & Review
        </button>
      </div>

      {/* SUBMIT WORK MODAL */}
      {submittingMilestone && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-white">Submit Work for '{submittingMilestone.title}'</h3>
            <form onSubmit={handleSubmitWork} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Deliverable Notes & Links *</label>
                <textarea
                  rows="5"
                  required
                  value={workNotes}
                  onChange={(e) => setWorkNotes(e.target.value)}
                  placeholder="Provide project download links, GitHub repository PRs, or completion notes..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSubmittingMilestone(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                >
                  Submit Deliverable
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE MILESTONE MODAL */}
      {newMilestoneModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-white">Add New Milestone</h3>
            <form onSubmit={handleCreateMilestone} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Milestone Title *</label>
                <input
                  type="text"
                  required
                  value={msTitle}
                  onChange={(e) => setMsTitle(e.target.value)}
                  placeholder="e.g. Milestone 2: Backend API & Database"
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Amount (₹) *</label>
                <input
                  type="number"
                  required
                  value={msAmount}
                  onChange={(e) => setMsAmount(e.target.value)}
                  placeholder="3000"
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Description</label>
                <textarea
                  rows="3"
                  value={msDescription}
                  onChange={(e) => setMsDescription(e.target.value)}
                  placeholder="Details of deliverables for this milestone..."
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setNewMilestoneModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                >
                  Create Milestone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REVIEW MODAL */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-white">Submit Rating & Review</h3>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Overall Rating (1 to 5 Stars)</label>
                <select
                  value={overallRating}
                  onChange={(e) => setOverallRating(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none"
                >
                  <option value="5">⭐⭐⭐⭐⭐ 5 Stars (Exceptional)</option>
                  <option value="4">⭐⭐⭐⭐ 4 Stars (Good)</option>
                  <option value="3">⭐⭐⭐ 3 Stars (Average)</option>
                  <option value="2">⭐⭐ 2 Stars (Below Expectations)</option>
                  <option value="1">⭐ 1 Star (Poor)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Review Comments</label>
                <textarea
                  rows="4"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share feedback on code quality, communication, and professionalism..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className="px-5 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ContractDetails;
