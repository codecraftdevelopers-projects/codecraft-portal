"use client";

import Sidebar from "@/components/Sidebar";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { 
  FileText, MessageSquare, Users, Clock, Layers, Megaphone, Upload, 
  Loader2, CheckCircle, Paperclip, PenTool, Camera, Receipt, User
} from "lucide-react";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  // Data States
  const [stats, setStats] = useState({ users: 0, messages: 0, files: 0, groups: 0 });
  const [announcements, setAnnouncements] = useState([]);
  const [groups, setGroups] = useState([]); 
  const [users, setUsers] = useState([]); // For person selector
  const [myProjects, setMyProjects] = useState([]); 
  
  // UI States
  const [loadingData, setLoadingData] = useState(true);
  
  // Upload State
  const [uploadData, setUploadData] = useState({ 
    name: "", 
    visibilityType: "PUBLIC", // PUBLIC, GROUP, USER
    targetId: "" 
  });
  const [uploading, setUploading] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState(""); 

  // --- ROLE LOGIC ---
  const role = session?.user?.role;
  const groupName = (session?.user as any)?.groupName;
  const isSuperAdmin = role === "SUPER_ADMIN";
  
  const isExecutive = 
    ["CEO", "CTO", "COO"].includes(role as string) || 
    ["Chief Executive Officer", "Chief Technology Officer", "Chief Operations Officer", "Chief Operating Officer"].includes(groupName);

  const isOfficeManager = role === "OFFICE_MANAGER" || groupName === "Office Manager";
  const isAccountant = role === "ACCOUNTANT" || groupName === "Finance Dept";
  const isCreative = ["GRAPHIC_DESIGNER", "SOCIAL_MEDIA_MARKETER", "CONTENT_CREATOR"].includes(role as string) || ["Graphic Designers", "Social Media Team", "Content Team"].includes(groupName);

  const canViewConfidentialStats = isSuperAdmin || isExecutive || isOfficeManager;

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");

    if (status === "authenticated") {
      const fetchData = async () => {
        try {
          const [statsRes, annRes, groupRes, projRes, userRes] = await Promise.all([
            axios.get("/api/dashboard/stats"),
            axios.get("/api/announcements"),
            axios.get("/api/admin/groups"),
            axios.get("/api/projects"),
            axios.get("/api/admin/users") // Everyone can see list of users to share files
          ]);
          setStats(statsRes.data);
          setAnnouncements(annRes.data);
          setGroups(groupRes.data);
          setMyProjects(projRes.data);
          setUsers(userRes.data);
        } catch (error) {
          console.error("Dashboard fetch error", error);
        } finally {
          setLoadingData(false);
        }
      };
      fetchData();
    }
  }, [status, session, router]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!uploadData.name) return;
    setUploading(true);
    try {
      await axios.post("/api/files", uploadData);
      alert("File uploaded successfully");
      setUploadData({ name: "", visibilityType: "PUBLIC", targetId: "" });
      setSelectedFileName(""); 
      const res = await axios.get("/api/dashboard/stats");
      setStats(res.data);
    } catch(e) {
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 4 * 1024 * 1024) { alert("File too large (Max 4MB)"); return; }
      
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        // We inject the fileData directly into the uploadData state for submission
        setUploadData(prev => ({ ...prev, fileData: reader.result }));
        setSelectedFileName(file.name);
      };
    }
  };

  if (status === "loading") {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
      </div>
    );
  }

  const displayRole = isSuperAdmin ? "Super Admin" : (groupName || role?.replace("_", " ") || "Staff");
  const today = new Date().toLocaleDateString("en-US", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const inputClass = "w-full bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 block p-3 outline-none transition-all";
  const labelClass = "block mb-1.5 text-xs font-bold text-slate-500 uppercase tracking-wide";

  let gridCols = 'md:grid-cols-2'; 
  if (canViewConfidentialStats) gridCols = 'md:grid-cols-4'; 
  else if (isCreative || isAccountant) gridCols = 'md:grid-cols-3'; 

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="ml-64 w-full p-8 md:p-12">
        
        <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
            <p className="text-slate-500 mt-1 flex items-center gap-2 text-sm"><Clock className="w-4 h-4" /> {today}</p>
          </div>
          <div className="flex items-center gap-3 bg-white p-2 rounded-full shadow-sm border border-slate-200 px-4">
            <div className={`w-3 h-3 rounded-full ${isSuperAdmin ? 'bg-red-500' : 'bg-blue-500'}`}></div>
            <span className="text-sm font-semibold text-slate-700 uppercase tracking-wider text-xs">{displayRole}</span>
          </div>
        </header>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 mb-8 shadow-sm relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Welcome back, {session?.user?.name}!</h2>
            <p className="text-slate-500 max-w-xl">You are logged into the Codecraft Internal Portal.</p>
          </div>
          <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-blue-50 to-transparent pointer-events-none"></div>
        </div>

        <div className={`grid grid-cols-1 gap-6 mb-8 ${gridCols}`}>
          <StatCard icon={<MessageSquare className="w-6 h-6" />} color="text-purple-600 bg-purple-50" count={stats.messages} label="Messages Sent" loading={loadingData} />
          <StatCard icon={<FileText className="w-6 h-6" />} color="text-green-600 bg-green-50" count={stats.files} label="Files Uploaded" loading={loadingData} />
          
          {isCreative && <StatCard icon={<PenTool className="w-6 h-6" />} color="text-indigo-600 bg-indigo-50" count={myProjects.length} label="My Tasks" loading={loadingData} onClick={() => router.push('/admin/projects')} />}
          {isAccountant && <StatCard icon={<Receipt className="w-6 h-6" />} color="text-emerald-600 bg-emerald-50" count={"Manage"} label="Office Expenses" loading={loadingData} onClick={() => router.push('/office/expenses')} />}
          
          {canViewConfidentialStats && (
            <>
              <StatCard icon={<Users className="w-6 h-6" />} color="text-blue-600 bg-blue-50" count={stats.users} label="Total Staff" loading={loadingData} />
              <StatCard icon={<Layers className="w-6 h-6" />} color="text-orange-600 bg-orange-50" count={stats.groups} label="Active Groups" loading={loadingData} />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* UPLOAD FORM */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit sticky top-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Upload className="w-5 h-5" /></div>
                <div><h3 className="font-bold text-slate-800">Upload File</h3><p className="text-xs text-slate-500">Share securely</p></div>
              </div>

              <form onSubmit={handleUpload} className="space-y-4">
                <div><label className={labelClass}>Document Name</label><input required value={uploadData.name} onChange={e => setUploadData({...uploadData, name: e.target.value})} className={inputClass} placeholder="e.g. Policy Document" /></div>
                
                {/* VISIBILITY SELECTOR */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <label className={labelClass}>Share With</label>
                  <div className="flex gap-2 mb-3 overflow-x-auto">
                    {['PUBLIC', 'GROUP', 'USER'].map((type) => (
                      <button 
                        key={type} type="button"
                        onClick={() => setUploadData({...uploadData, visibilityType: type, targetId: ""})}
                        className={`px-3 py-1.5 rounded text-[10px] font-bold transition-all ${uploadData.visibilityType === type ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-300'}`}
                      >
                        {type === 'USER' ? 'Person' : type}
                      </button>
                    ))}
                  </div>

                  {uploadData.visibilityType === 'GROUP' && (
                    <select className={inputClass} value={uploadData.targetId} onChange={e => setUploadData({...uploadData, targetId: e.target.value})}>
                      <option value="">-- Select Group --</option>
                      {groups.map((g: any) => (<option key={g.id} value={g.id}>{g.name}</option>))}
                    </select>
                  )}

                  {uploadData.visibilityType === 'USER' && (
                    <select className={inputClass} value={uploadData.targetId} onChange={e => setUploadData({...uploadData, targetId: e.target.value})}>
                      <option value="">-- Select Staff --</option>
                      {users.map((u: any) => (<option key={u.id} value={u.id}>{u.name} ({u.role})</option>))}
                    </select>
                  )}
                </div>

                <div className="pt-2">
                  <label className={`flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-lg cursor-pointer transition-colors group ${selectedFileName ? 'border-green-400 bg-green-50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100'}`}>
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      {selectedFileName ? (
                        <><CheckCircle className="w-5 h-5 text-green-500 mb-1" /><p className="text-xs text-green-700 font-medium px-4 text-center truncate max-w-[200px]">{selectedFileName}</p></>
                      ) : (
                        <><Paperclip className="w-5 h-5 text-slate-400 mb-1 group-hover:text-blue-500 transition-colors" /><p className="text-xs text-slate-500">Click to attach file</p></>
                      )}
                    </div>
                    <input type="file" className="hidden" onChange={handleFileChange} /> 
                  </label>
                </div>

                <button disabled={uploading} className="w-full bg-slate-900 text-white font-bold py-3 rounded-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-2">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin"/> : "Upload File"}
                </button>
              </form>
            </div>
          </div>

          {/* ANNOUNCEMENTS */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 text-lg"><Megaphone className="w-5 h-5 text-blue-500" /> Latest Announcements</h3>
            {loadingData ? <div className="flex justify-center p-10"><Loader2 className="animate-spin text-slate-300"/></div> : announcements.length === 0 ? (
               <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-400">No announcements yet.</div>
            ) : (
              announcements.map((ann: any) => (
                <div key={ann.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 transition-colors">
                  <h4 className="font-bold text-slate-900 text-lg mb-2">{ann.title}</h4>
                  <p className="text-slate-600 leading-relaxed text-sm">{ann.content}</p>
                  <p className="text-xs text-slate-400 mt-4 pt-4 border-t border-slate-50 flex items-center gap-1"><Clock className="w-3 h-3" /> Posted on {new Date(ann.createdAt).toLocaleDateString()}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, color, count, label, loading, onClick }: any) {
  return (
    <div onClick={onClick} className={`bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all ${onClick ? 'cursor-pointer hover:border-indigo-300' : ''}`}>
      <div className="flex items-center justify-between mb-4"><div className={`p-3 rounded-lg ${color}`}>{icon}</div></div>
      <h3 className="text-2xl font-bold text-slate-900">{loading ? <span className="animate-pulse bg-slate-200 rounded h-8 w-12 block"></span> : count}</h3>
      <p className="text-slate-500 text-sm mt-1">{label}</p>
    </div>
  );
}