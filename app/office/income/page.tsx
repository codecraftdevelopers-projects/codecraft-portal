"use client";

import Sidebar from "@/components/Sidebar";
import { useState, useEffect } from "react";
import axios from "axios";
import { Plus, Trash2, DollarSign, Loader2, X } from "lucide-react";
import { useSession } from "next-auth/react";

export default function IncomePage() {
  const { data: session } = useSession();
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ source: "", amount: "", category: "Client Payment", date: new Date().toISOString().split('T')[0] });
  const [submitting, setSubmitting] = useState(false);

  // Check if user can add (Admin/Accountant/Office Mgr)
  const role = session?.user?.role;
  const groupName = (session?.user as any)?.groupName;
  const canEdit = role === "SUPER_ADMIN" || role === "ACCOUNTANT" || role === "OFFICE_MANAGER" || ["Finance Dept", "Office Manager"].includes(groupName);

  useEffect(() => { fetchIncome(); }, []);

  const fetchIncome = async () => {
    try {
      const res = await axios.get("/api/office/income");
      setIncomes(res.data);
    } catch (e) {
      console.error("Failed to load income");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post("/api/office/income", formData);
      setIsModalOpen(false);
      setFormData({ source: "", amount: "", category: "Client Payment", date: new Date().toISOString().split('T')[0] });
      fetchIncome();
    } catch (e) {
      alert("Failed to log income");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if(!confirm("Delete record?")) return;
    try {
      await axios.delete("/api/office/income", { data: { id } });
      fetchIncome();
    } catch (e) {
      alert("Failed to delete");
    }
  };

  const inputClass = "w-full bg-white border border-slate-300 text-slate-900 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder:text-slate-400 text-sm";
  const labelClass = "block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5";

  // Calculate Total
  const totalIncome = incomes.reduce((sum, item: any) => sum + item.amount, 0);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="ml-64 w-full p-8 md:p-12">
        
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Income & Revenue</h1>
            <p className="text-slate-500 mt-1">Track company earnings and client payments.</p>
          </div>
          {canEdit && (
            <button 
              onClick={() => setIsModalOpen(true)} 
              className="flex gap-2 items-center bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg font-bold shadow-lg shadow-green-600/20 transition-all"
            >
              <Plus className="w-5 h-5" /> Log Income
            </button>
          )}
        </div>

        {/* SUMMARY CARD */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-8 flex items-center gap-4 max-w-sm">
          <div className="p-4 bg-green-50 text-green-600 rounded-xl">
            <DollarSign className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wide">Total Revenue</p>
            <h2 className="text-3xl font-bold text-slate-900">${totalIncome.toLocaleString()}</h2>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-slate-300 animate-spin"/></div>
          ) : incomes.length === 0 ? (
            <div className="p-12 text-center">
              <DollarSign className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <h3 className="text-slate-900 font-medium">No income recorded</h3>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-4">Source / Client</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Amount</th>
                  {canEdit && <th className="p-4 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {incomes.map((item: any) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-medium text-slate-800">{item.source}</td>
                    <td className="p-4 text-sm text-slate-600">
                      <span className="inline-flex px-2 py-1 bg-green-50 text-green-700 text-xs font-bold rounded border border-green-100">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-slate-500">{new Date(item.date).toLocaleDateString()}</td>
                    <td className="p-4 font-bold text-slate-900">${item.amount.toLocaleString()}</td>
                    {canEdit && (
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => handleDelete(item.id)} 
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4"/>
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-200">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">Log Income</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className={labelClass}>Source / Client Name</label>
                <input required placeholder="e.g. Acme Corp Retainer" className={inputClass} value={formData.source} onChange={e => setFormData({...formData, source: e.target.value})} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Amount ($)</label>
                  <input required type="number" placeholder="0.00" className={inputClass} value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} />
                </div>
                <div>
                  <label className={labelClass}>Date Received</label>
                  <input type="date" className={inputClass} value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                </div>
              </div>

              <div>
                <label className={labelClass}>Category</label>
                <select className={inputClass} value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                  <option>Client Payment</option>
                  <option>Project Fee</option>
                  <option>Retainer</option>
                  <option>Investment</option>
                  <option>Refund</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors">Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors flex justify-center items-center gap-2">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin"/> : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}