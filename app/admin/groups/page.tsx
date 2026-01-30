"use client";

import Sidebar from "@/components/Sidebar";
import { useState, useEffect } from "react";
import axios from "axios";
import { 
  Plus, Trash2, Layers, Users, Loader2, Folder, 
  AlertTriangle, X, Search 
} from "lucide-react";

export default function AdminGroups() {
  const [groups, setGroups] = useState([]);
  const [form, setForm] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(false); // Creating state
  const [fetching, setFetching] = useState(true); // Loading list state
  
  // Custom Modal States
  const [deleteModal, setDeleteModal] = useState<{id: string, name: string} | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => { 
    fetchGroups(); 
  }, []);

  const fetchGroups = async () => {
    try {
      const res = await axios.get("/api/admin/groups");
      setGroups(res.data);
    } catch (error) {
      console.error("Failed to fetch groups");
    } finally {
      setFetching(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    setLoading(true);
    try {
      await axios.post("/api/admin/groups", form);
      setForm({ name: "", description: "" }); // Reset form
      fetchGroups(); // Refresh list
    } catch(err: any) {
      const msg = err.response?.data?.error || "Error creating group";
      alert(msg); // You can replace this with a toast notification later
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteModal) return;
    setIsDeleting(true);
    try {
      await axios.delete("/api/admin/groups", { data: { id: deleteModal.id } });
      setDeleteModal(null); // Close modal
      fetchGroups(); // Refresh list
    } catch (error) {
      alert("Failed to delete group.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Reusable Styles
  const inputClass = "w-full bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 block p-3 outline-none transition-all";
  const labelClass = "block mb-1.5 text-xs font-bold text-slate-500 uppercase tracking-wide";

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      
      <main className="ml-64 w-full p-8 md:p-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Group Management</h1>
          <p className="text-slate-500 mt-2">Organize your staff into functional departments (e.g., Marketing, Engineering).</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Create Form (Takes 4/12 columns) */}
          <div className="lg:col-span-4 h-fit">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden sticky top-8">
              <div className="bg-slate-50/80 p-5 border-b border-slate-200 backdrop-blur-sm">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-blue-600" /> Create New Group
                </h3>
              </div>
              
              <form onSubmit={handleCreate} className="p-6 space-y-5">
                <div>
                  <label className={labelClass}>Group Name</label>
                  <input 
                    required
                    value={form.name}
                    onChange={e => setForm({...form, name: e.target.value})}
                    className={inputClass}
                    placeholder="e.g. Graphic Designers"
                  />
                </div>
                
                <div>
                  <label className={labelClass}>Description</label>
                  <textarea 
                    value={form.description}
                    onChange={e => setForm({...form, description: e.target.value})}
                    className={`${inputClass} resize-none`}
                    placeholder="Brief description of responsibilities..."
                    rows={4}
                  />
                </div>

                <button 
                  disabled={loading} 
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-bold shadow-md shadow-blue-500/20 transition-all flex justify-center items-center gap-2 disabled:opacity-70"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : "Create Group"}
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT COLUMN: Group Table (Takes 8/12 columns) */}
          <div className="lg:col-span-8">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              {fetching ? (
                <div className="flex justify-center p-12">
                  <Loader2 className="w-8 h-8 text-slate-400 animate-spin"/>
                </div>
              ) : groups.length === 0 ? (
                <div className="text-center p-12">
                  <Folder className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-slate-900 font-medium">No groups found</h3>
                  <p className="text-slate-500 text-sm mt-1">Create your first department.</p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                      <th className="p-4 font-semibold">Group Name</th>
                      <th className="p-4 font-semibold">Description</th>
                      <th className="p-4 font-semibold text-center">Members</th>
                      <th className="p-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {groups.map((g: any) => (
                      <tr key={g.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                              <Layers className="w-4 h-4" />
                            </div>
                            <span className="font-semibold text-slate-800">{g.name}</span>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-slate-600 max-w-xs truncate">
                          {g.description || <span className="text-slate-400 italic">No description</span>}
                        </td>
                        <td className="p-4 text-center">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                            <Users className="w-3 h-3" />
                            {g._count?.users || 0}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button 
                            onClick={() => setDeleteModal({ id: g.id, name: g.name })} 
                            className="text-slate-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Group"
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
          </div>
        </div>
      </main>

      {/* CUSTOM DELETE MODAL */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-xl shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-4 text-red-600">
              <div className="p-3 bg-red-100 rounded-full">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Delete Group?</h3>
            </div>
            
            <p className="text-slate-600 mb-6 leading-relaxed">
              Are you sure you want to delete <span className="font-bold text-slate-900">{deleteModal.name}</span>? 
              <br />
              <span className="text-sm text-red-500 block mt-2">
                Warning: Users in this group will be unassigned.
              </span>
            </p>

            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteModal(null)}
                className="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors flex justify-center gap-2 items-center"
              >
                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin"/> : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}