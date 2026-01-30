"use client";

import Sidebar from "@/components/Sidebar";
import { useState, useEffect } from "react";
import axios from "axios";
import { useSession } from "next-auth/react";
import { 
  Megaphone, Plus, Trash2, Calendar, Loader2, AlertTriangle, X 
} from "lucide-react";

export default function AdminAnnouncements() {
  const { data: session } = useSession();
  
  // PRIVILEGE LOGIC (Includes Office Manager)
  const role = session?.user?.role;
  const groupName = (session?.user as any)?.groupName;
  
  const canManage = 
    role === "SUPER_ADMIN" || 
    ["CEO", "CTO", "COO", "OFFICE_MANAGER"].includes(role as string) || 
    [
      "Chief Executive Officer", 
      "Chief Technology Officer", 
      "Chief Operations Officer", 
      "Chief Operating Officer",
      "Office Manager"
    ].includes(groupName);

  // Data State
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ title: "", content: "" });

  // Delete Modal State
  const [deleteModal, setDeleteModal] = useState<{id: string, title: string} | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch Data
  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const res = await axios.get("/api/announcements");
      setAnnouncements(res.data);
    } catch (error) {
      console.error("Failed to fetch announcements");
    } finally {
      setLoading(false);
    }
  };

  // Create Handler
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.content) return;

    setSubmitting(true);
    try {
      await axios.post("/api/announcements", formData);
      setIsModalOpen(false);
      setFormData({ title: "", content: "" });
      fetchAnnouncements();
    } catch (error) {
      alert("Failed to create announcement");
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Handler
  const confirmDelete = async () => {
    if (!deleteModal) return;
    setIsDeleting(true);
    try {
      await axios.delete("/api/announcements", { data: { id: deleteModal.id } });
      setDeleteModal(null);
      fetchAnnouncements();
    } catch (error) {
      alert("Failed to delete announcement");
    } finally {
      setIsDeleting(false);
    }
  };

  // Styles
  const inputClass = "w-full bg-white border border-slate-300 text-slate-900 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder:text-slate-400";
  const labelClass = "block text-sm font-bold text-slate-700 mb-1.5";

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="ml-64 w-full p-8 md:p-12">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Announcements</h1>
            <p className="text-slate-500 mt-1">Broadcast company-wide news and updates.</p>
          </div>
          {canManage && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-lg font-bold shadow-lg shadow-slate-900/20 transition-all"
            >
              <Plus className="w-5 h-5" /> New Post
            </button>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 text-slate-300 animate-spin"/></div>
        ) : announcements.length === 0 ? (
          <div className="text-center p-20 bg-white rounded-xl border border-dashed border-slate-300">
            <Megaphone className="w-12 h-12 text-slate-200 mx-auto mb-3" />
            <h3 className="text-slate-900 font-bold text-lg">No announcements</h3>
            <p className="text-slate-500">Post an update to see it here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 max-w-4xl">
            {announcements.map((ann: any) => (
              <div key={ann.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all relative group">
                
                {/* Delete Button */}
                {canManage && (
                  <button 
                    onClick={() => setDeleteModal({ id: ann.id, title: ann.title })}
                    className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-100 lg:opacity-0 group-hover:opacity-100"
                    title="Delete Announcement"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}

                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-md border border-blue-100 flex items-center gap-1">
                    <Megaphone className="w-3 h-3" /> General
                  </span>
                  <span className="text-slate-400 text-xs flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {new Date(ann.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-2">{ann.title}</h3>
                <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{ann.content}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* CREATE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-200">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h3 className="font-bold text-lg text-slate-900">New Announcement</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreate} className="p-6 space-y-5">
              <div>
                <label className={labelClass}>Title / Headline</label>
                <input 
                  required 
                  className={inputClass} 
                  value={formData.title} 
                  onChange={e => setFormData({...formData, title: e.target.value})} 
                  placeholder="e.g. Office Closed on Friday" 
                />
              </div>
              
              <div>
                <label className={labelClass}>Content</label>
                <textarea 
                  required 
                  className={`${inputClass} resize-none`} 
                  rows={5} 
                  value={formData.content} 
                  onChange={e => setFormData({...formData, content: e.target.value})} 
                  placeholder="Write your message here..." 
                />
              </div>

              <button 
                type="submit" 
                disabled={submitting} 
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition-colors flex justify-center items-center gap-2"
              >
                {submitting ? <Loader2 className="w-5 h-5 animate-spin"/> : "Post Announcement"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-4 text-red-600">
              <div className="p-3 bg-red-100 rounded-full"><AlertTriangle className="w-6 h-6" /></div>
              <h3 className="text-lg font-bold text-slate-900">Delete Post?</h3>
            </div>
            <p className="text-slate-600 mb-6 text-sm">
              Are you sure you want to delete <strong className="text-slate-900">{deleteModal.title}</strong>? 
              This will remove it from everyone's dashboard.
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
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors flex justify-center items-center gap-2"
              >
                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin"/> : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}