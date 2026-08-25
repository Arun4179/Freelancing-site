import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { CreditCard, DollarSign, ShieldCheck, CheckCircle2 } from 'lucide-react';

const PaymentsHistory = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const res = await API.get('/payments');
        if (res.data.success) {
          setPayments(res.data.payments);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, []);

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-2xl font-extrabold text-white">Payment & Escrow Transactions</h1>
        <p className="text-xs text-slate-400">Escrow milestones and payout verification ledger.</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Loading payment history...</div>
      ) : payments.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center border border-slate-800 space-y-3">
          <CreditCard size={48} className="mx-auto text-slate-600" />
          <h3 className="text-lg font-bold text-slate-200">No Payment Records Yet</h3>
          <p className="text-xs text-slate-400">Payment records are created when milestones are funded or released in escrow.</p>
        </div>
      ) : (
        <div className="glass-panel rounded-3xl p-6 border border-slate-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Contract / Milestone</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-900/50 transition">
                    <td className="py-3.5 px-4 font-mono text-xs text-indigo-300">{p.paymentId}</td>
                    <td className="py-3.5 px-4 text-slate-200 text-xs font-semibold">
                      Contract #{p.contractId} - Milestone #{p.milestoneId}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-400">₹{Number(p.amount).toLocaleString()}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        p.status === 'RELEASED' ? 'bg-emerald-500/20 text-emerald-300' :
                        p.status === 'FUNDED' ? 'bg-sky-500/20 text-sky-300' :
                        'bg-amber-500/20 text-amber-300'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right text-xs text-slate-400">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default PaymentsHistory;
