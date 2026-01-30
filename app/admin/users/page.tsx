"use client";
import Sidebar from "@/components/Sidebar";
import { useState, useEffect } from "react";
import axios from "axios";
import { 
  Plus, Trash2, Loader2, X, 
  Copy, Check, Key, Phone, AlertTriangle, RefreshCw
} from "lucide-react";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]); 
  const [loading, setLoading] = useState(true);
  
  // Modals States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  
  // Custom Action Modals
  const [deleteModal, setDeleteModal] = useState<{id: string, name: string} | null>(null);
  const [resetModal, setResetModal] = useState<{id: string, name: string} | null>(null);
  
  const [submitting, setSubmitting] = useState(false); // For create/delete actions

  // Data
  const [formData, setFormData] = useState({
    name: "", email: "", role: "INTERN", groupId: "", phoneNumber: "" 
  });
  
  const [generatedInfo, setGeneratedInfo] = useState({ password: "", email: "" });
  const [copied, setCopied] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const [usersRes, groupsRes] = await Promise.all([
      axios.get("/api/admin/users"),
      axios.get("/api/admin/groups")
    ]);
    setUsers(usersRes.data);
    setGroups(groupsRes.data);
    setLoading(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await axios.post("/api/admin/users", formData);
      setIsCreateModalOpen(false);
      setGeneratedInfo({ password: res.data.generatedPassword, email: res.data.email });
      setIsSuccessModalOpen(true);
      setFormData({ name: "", email: "", role: "INTERN", groupId: "", phoneNumber: "" });
      fetchData(); 
    } catch (error) {
      alert("Error creating user.");
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteModal) return;
    setSubmitting(true);
    try {
      await axios.delete("/api/admin/users", { data: { id: deleteModal.id } });
      setDeleteModal(null);
      fetchData();
    } catch (error) {
      alert("Failed to delete user");
    } finally {
      setSubmitting(false);
    }
  };

  const confirmReset = async () => {
    if (!resetModal) return;
    setSubmitting(true);
    try {
      const res = await axios.post("/api/admin/users/reset-password", { userId: resetModal.id });
      setResetModal(null);
      setGeneratedInfo({ password: res.data.newPassword, email: `Reset for ${resetModal.name}` });
      setIsSuccessModalOpen(true);
    } catch (e) {
      alert("Failed to reset password");
    } finally {
      setSubmitting(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedInfo.password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const inputClass = "w-full bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 block p-3 outline-none transition-all";
  const labelClass = "block mb-1.5 text-sm font-semibold text-slate-700";

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="ml-64 w-full p-8 md:p-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Staff Management</h1>
            <p className="text-slate-500 mt-1">Create users, generate credentials, and assign roles.</p>
          </div>
          <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm transition-all">
            <Plus className="w-5 h-5" /> Add New Staff
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-slate-400" /></div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="p-4">Name / Phone</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Assigned Group</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user: any) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4">
                      <div className="font-medium text-slate-800">{user.name}</div>
                      {user.phoneNumber && (
                        <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                          <Phone className="w-3 h-3" /> {user.phoneNumber}
                        </div>
                      )}
                    </td>
                    <td className="p-4 text-slate-600 text-sm">{user.email}</td>
                    <td className="p-4">
                      {user.group ? (
                        <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                          {user.group.name}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs italic">No Group</span>
                      )}
                    </td>
                    <td className="p-4 text-right flex justify-end gap-2">
                      <button 
                        onClick={() => setResetModal({ id: user.id, name: user.name || "User" })}
                        className="text-slate-400 hover:text-amber-600 p-2 hover:bg-amber-50 rounded transition-colors"
                        title="Reset Password"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setDeleteModal({ id: user.id, name: user.name || "User" })}
                        className="text-slate-400 hover:text-red-600 p-2 hover:bg-red-50 rounded transition-colors"
                        title="Delete User"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {/* CREATE USER MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-xl shadow-2xl overflow-hidden">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-lg text-slate-800">Add Staff Member</h3>
              <button onClick={() => setIsCreateModalOpen(false)}><X className="w-5 h-5 text-slate-400 hover:text-slate-600" /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div><label className={labelClass}>Full Name</label><input required className={inputClass} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="John Doe" /></div>
              <div><label className={labelClass}>Email Address</label><input required type="email" className={inputClass} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="john@codecraft.dev" /></div>
              <div><label className={labelClass}>Phone Number</label><input required type="tel" className={inputClass} value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} placeholder="+234..." /></div>
              <div>
                <label className={labelClass}>Assign to Group</label>
                <div className="relative">
                  <select className={inputClass} value={formData.groupId} onChange={(e) => setFormData({...formData, groupId: e.target.value})}>
                    <option value="">-- Select a Group --</option>
                    {groups.map((g: any) => (<option key={g.id} value={g.id}>{g.name}</option>))}
                  </select>
                </div>
              </div>
              <button disabled={submitting} className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg flex justify-center items-center gap-2 transition-all">
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create & Generate Password"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {deleteModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-4 text-red-600">
              <div className="p-3 bg-red-100 rounded-full"><AlertTriangle className="w-6 h-6" /></div>
              <h3 className="text-lg font-bold text-slate-900">Delete User?</h3>
            </div>
            <p className="text-slate-600 mb-6">Are you sure you want to delete <span className="font-bold text-slate-900">{deleteModal.name}</span>? This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteModal(null)} className="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors">Cancel</button>
              <button onClick={confirmDelete} disabled={submitting} className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors flex justify-center items-center gap-2">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin"/> : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM RESET MODAL */}
      {resetModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-4 text-amber-600">
              <div className="p-3 bg-amber-100 rounded-full"><Key className="w-6 h-6" /></div>
              <h3 className="text-lg font-bold text-slate-900">Reset Password?</h3>
            </div>
            <p className="text-slate-600 mb-6">This will invalidate the current password for <span className="font-bold text-slate-900">{resetModal.name}</span> and generate a new one.</p>
            <div className="flex gap-3">
              <button onClick={() => setResetModal(null)} className="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors">Cancel</button>
              <button onClick={confirmReset} disabled={submitting} className="flex-1 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg transition-colors flex justify-center items-center gap-2">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin"/> : "Reset Now"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUCCESS / PASSWORD COPY MODAL */}
      {isSuccessModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in zoom-in-95 duration-200">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"><Check className="w-6 h-6 text-green-600" /></div>
            <h3 className="text-xl font-bold text-slate-900 mb-1">Success!</h3>
            <p className="text-sm text-slate-500 mb-6">{generatedInfo.email}</p>
            <div className="bg-slate-100 p-4 rounded-xl mb-6 relative group border border-slate-200">
              <p className="text-xs text-slate-400 uppercase font-bold mb-1 tracking-wider">New Password</p>
              <p className="text-2xl font-mono font-bold text-slate-800 tracking-wider select-all">{generatedInfo.password}</p>
              <button onClick={copyToClipboard} className="absolute top-2 right-2 p-2 bg-white rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-blue-600 transition-all">
                {copied ? <Check className="w-4 h-4 text-green-500"/> : <Copy className="w-4 h-4"/>}
              </button>
            </div>
            <button onClick={() => setIsSuccessModalOpen(false)} className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-all">Done</button>
          </div>
        </div>
      )}
    </div>
  );
}