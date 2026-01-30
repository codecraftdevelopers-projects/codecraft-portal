"use client";

import Sidebar from "@/components/Sidebar";
import { useState, useEffect } from "react";
import axios from "axios";
import { useSession } from "next-auth/react";
import { 
  Briefcase, Calendar, Plus, Trash2, Users, User, 
  Loader2, CheckCircle, Clock, Paperclip, Edit, MessageSquare
} from "lucide-react";

export default function ProjectsPage() {
  const { data: session } = useSession();
  
  // PRIVILEGE CHECK
  const role = session?.user?.role;
  const groupName = (session?.user as any)?.groupName;
  const canManage = role === "SUPER_ADMIN" || 
                    ["CEO", "CTO", "COO"].includes(role as string) || 
                    ["Chief Executive Officer", "Chief Technology Officer", "Chief Operations Officer", "Chief Operating Officer"].includes(groupName);

  // Data State
  const [projects, setProjects] = useState([]);
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Form Data (Create)
  const [formData, setFormData] = useState({
    name: "", description: "", status: "PENDING", dueDate: "",
    assignmentType: "GROUP", assignmentId: ""
  });

  // Form Data (Update)
  const [updateData, setUpdateData] = useState({ id: "", status: "", remarks: "" });
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (session) fetchData();
  }, [session]);

  const fetchData = async () => {
    try {
      // 1. Projects
      const projRes = await axios.get("/api/projects");
      setProjects(projRes.data);

      // 2. Groups (For Create Form - only if needed)
      if (canManage) {
        const groupRes = await axios.get("/api/admin/groups");
        setGroups(groupRes.data);
        
        try {
          const userRes = await axios.get("/api/admin/users");
          setUsers(userRes.data);
        } catch (e) {
          setUsers([]);
        }
      }
    } catch (error) {
      console.error("Dashboard Load Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const sendData = async (fileData: string | null = null, fileName: string | null = null) => {
      try {
        await axios.post("/api/projects", { ...formData, fileData, fileName });
        setIsModalOpen(false);
        setFormData({ name: "", description: "", status: "PENDING", dueDate: "", assignmentType: "GROUP", assignmentId: "" });
        setSelectedFile(null);
        fetchData();
      } catch (error) {
        alert("Failed to create project");
      } finally {
        setSubmitting(false);
      }
    };

    if (selectedFile) {
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);
      reader.onload = () => sendData(reader.result as string, selectedFile.name);
    } else {
      sendData();
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.patch("/api/projects", updateData);
      setIsUpdateModalOpen(false);
      fetchData();
    } catch (error) {
      alert("Failed to update project");
    } finally {
      setSubmitting(false);
    }
  };

  const openUpdateModal = (project: any) => {
    setUpdateData({
      id: project.id,
      status: project.status,
      remarks: project.remarks || ""
    });
    setIsUpdateModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this project?")) return;
    try {
      await axios.delete("/api/projects", { data: { id } });
      fetchData();
    } catch (error) {
      alert("Failed to delete project");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED": return "bg-green-100 text-green-700 border-green-200";
      case "IN_PROGRESS": return "bg-blue-100 text-blue-700 border-blue-200";
      default: return "bg-amber-100 text-amber-700 border-amber-200";
    }
  };

  const inputClass = "w-full bg-white border border-slate-300 text-slate-900 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-400";
  const labelClass = "block text-sm font-bold text-slate-700 mb-1.5";

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="ml-64 w-full p-8 md:p-12">
        
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              {canManage ? "Project Management" : "My Projects & Tasks"}
            </h1>
            <p className="text-slate-500 mt-1">
              {canManage ? "Track deadlines, assignments, and attachments." : "View assigned tasks and update progress."}
            </p>
          </div>
          {canManage && (
            <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-lg font-bold shadow-lg shadow-slate-900/20 transition-all">
              <Plus className="w-5 h-5" /> New Project
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 text-slate-300 animate-spin"/></div>
        ) : projects.length === 0 ? (
          <div className="text-center p-20 bg-white rounded-xl border border-dashed border-slate-300">
            <Briefcase className="w-12 h-12 text-slate-200 mx-auto mb-3" />
            <h3 className="text-slate-900 font-bold text-lg">No projects active</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {projects.map((p: any) => (
              <div key={p.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-6 flex flex-col h-full">
                
                <div className="flex justify-between items-start mb-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold border ${getStatusColor(p.status)} flex items-center gap-1`}>
                    {p.status === "COMPLETED" ? <CheckCircle className="w-3 h-3"/> : <Clock className="w-3 h-3"/>}
                    {p.status.replace("_", " ")}
                  </span>
                  
                  {/* Actions: Delete (Admin) or Edit (Staff) */}
                  <div className="flex gap-2">
                    {canManage ? (
                      <button onClick={() => handleDelete(p.id)} className="text-slate-400 hover:text-red-500 transition-colors" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <button onClick={() => openUpdateModal(p)} className="text-slate-400 hover:text-blue-600 transition-colors" title="Update Progress">
                        <Edit className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-2">{p.name}</h3>
                <p className="text-slate-600 text-sm mb-4 line-clamp-3 flex-1">{p.description || "No description provided."}</p>

                {/* Remarks Section */}
                {p.remarks && (
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mb-4 text-xs text-slate-600">
                    <span className="font-bold text-slate-800 block mb-1 flex items-center gap-1"><MessageSquare className="w-3 h-3"/> Latest Remark:</span>
                    {p.remarks}
                  </div>
                )}

                {p.files?.length > 0 && (
                  <div className="mb-4">
                    <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-medium border border-slate-200">
                      <Paperclip className="w-3 h-3" /> {p.files.length} Attachment
                    </span>
                  </div>
                )}

                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    {p.group ? (
                      <>
                        <div className="p-1.5 bg-blue-50 text-blue-600 rounded"><Users className="w-4 h-4" /></div>
                        <span className="text-slate-700 font-medium">{p.group.name}</span>
                      </>
                    ) : (
                      <>
                        <div className="p-1.5 bg-purple-50 text-purple-600 rounded"><User className="w-4 h-4" /></div>
                        <span className="text-slate-700 font-medium">{p.assignedUser?.name || "Unassigned"}</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Calendar className="w-4 h-4" />
                    <span>Due: {p.dueDate ? new Date(p.dueDate).toLocaleDateString() : "No Deadline"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* CREATE MODAL (ADMIN ONLY) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 bg-slate-50">
              <h2 className="text-xl font-bold text-slate-900">Create New Project</h2>
            </div>
            <div className="p-6 overflow-y-auto custom-scrollbar">
              <form onSubmit={handleCreate} className="space-y-5">
                <div><label className={labelClass}>Project Name</label><input required className={inputClass} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
                <div><label className={labelClass}>Description</label><textarea className={`${inputClass} resize-none`} rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Status</label>
                    <select className={inputClass} value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                      <option value="PENDING">Pending</option><option value="IN_PROGRESS">In Progress</option><option value="COMPLETED">Completed</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Due Date</label>
                    <input type="date" className={inputClass} value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} />
                  </div>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <label className={labelClass}>Assign To</label>
                  <div className="flex gap-4 mb-4">
                    <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="assignType" checked={formData.assignmentType === "GROUP"} onChange={() => setFormData({...formData, assignmentType: "GROUP", assignmentId: ""})} className="accent-slate-900 w-4 h-4" /><span className="text-sm font-medium text-slate-700">Group</span></label>
                    <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="assignType" checked={formData.assignmentType === "USER"} onChange={() => setFormData({...formData, assignmentType: "USER", assignmentId: ""})} className="accent-slate-900 w-4 h-4" /><span className="text-sm font-medium text-slate-700">Person</span></label>
                  </div>
                  <select className={inputClass} value={formData.assignmentId} onChange={e => setFormData({...formData, assignmentId: e.target.value})} required>
                    <option value="">-- Select --</option>
                    {formData.assignmentType === "GROUP" ? groups.map((g: any) => <option key={g.id} value={g.id}>{g.name}</option>) : users.map((u: any) => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
                  </select>
                </div>
                <div><label className={labelClass}>Attach Brief (Optional)</label><input type="file" onChange={handleFileChange} className="block w-full text-sm text-slate-500" /></div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors">Cancel</button>
                  <button type="submit" disabled={submitting} className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition-colors">{submitting ? <Loader2 className="w-5 h-5 animate-spin"/> : "Create Project"}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* UPDATE MODAL (STAFF ONLY) */}
      {isUpdateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-200">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50">
              <h2 className="text-xl font-bold text-slate-900">Update Progress</h2>
              <p className="text-xs text-slate-500 mt-1">Keep the team informed.</p>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-5">
              <div>
                <label className={labelClass}>Status Update</label>
                <select className={inputClass} value={updateData.status} onChange={e => setUpdateData({...updateData, status: e.target.value})}>
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Remarks / Notes</label>
                <textarea className={`${inputClass} resize-none`} rows={4} value={updateData.remarks} onChange={e => setUpdateData({...updateData, remarks: e.target.value})} placeholder="e.g. Completed initial draft, waiting for review..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsUpdateModalOpen(false)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors">Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors">{submitting ? <Loader2 className="w-5 h-5 animate-spin"/> : "Save Update"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}