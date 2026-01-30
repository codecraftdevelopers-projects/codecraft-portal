"use client";

import Sidebar from "@/components/Sidebar";
import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { 
  FileText, Search, Loader2, File, Shield, Eye, Trash2, Users, AlertTriangle, User
} from "lucide-react";

export default function FilesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [files, setFiles] = useState([]);
  const [filteredFiles, setFilteredFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL"); 
  
  const [deleteModal, setDeleteModal] = useState<{id: string, name: string} | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const role = session?.user?.role;
  const groupName = (session?.user as any)?.groupName;
  
  const canDelete = role === "SUPER_ADMIN" || 
                    ["CEO", "CTO", "COO"].includes(role as string) || 
                    ["Chief Executive Officer", "Chief Technology Officer", "Chief Operations Officer", "Chief Operating Officer"].includes(groupName);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") fetchFiles();
  }, [status]);

  const fetchFiles = async () => {
    try {
      const res = await axios.get("/api/files");
      if (Array.isArray(res.data)) {
        setFiles(res.data);
        setFilteredFiles(res.data);
      } else {
        setFiles([]);
        setFilteredFiles([]);
      }
    } catch (error) {
      console.error("Failed to load files");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!files) return;
    let result = files;
    if (search) result = result.filter((f: any) => f?.name?.toLowerCase().includes(search.toLowerCase()));
    if (filter === "PUBLIC") result = result.filter((f: any) => f?.isPublic);
    else if (filter === "GROUP") result = result.filter((f: any) => f?.groupId);
    else if (filter === "PRIVATE") result = result.filter((f: any) => f?.allowedUserId);
    setFilteredFiles(result);
  }, [search, filter, files]);

  const confirmDelete = async () => {
    if (!deleteModal) return;
    setIsDeleting(true);
    try {
      await axios.delete("/api/files", { data: { id: deleteModal.id } });
      const updated = files.filter((f: any) => f.id !== deleteModal.id);
      setFiles(updated);
      setDeleteModal(null); 
    } catch (error) {
      alert("Failed to delete file");
    } finally {
      setIsDeleting(false);
    }
  };

  if (status === "loading" || (status === "authenticated" && loading)) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="ml-64 w-full p-8 md:p-12">
        <div className="flex justify-between items-center mb-8">
          <div><h1 className="text-3xl font-bold text-slate-900">Files & Documents</h1><p className="text-slate-500 mt-1">Access company resources.</p></div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input className="w-full bg-white border border-slate-300 text-slate-900 pl-10 pr-4 py-2.5 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Search files..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex bg-slate-100 p-1 rounded-lg">
            {["ALL", "PUBLIC", "GROUP", "PRIVATE"].map((tab) => (
              <button key={tab} onClick={() => setFilter(tab)} className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${filter === tab ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>{tab === "ALL" ? "All" : tab === "PRIVATE" ? "Private" : tab}</button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {filteredFiles.length === 0 ? (
            <div className="text-center p-12"><File className="w-12 h-12 text-slate-200 mx-auto mb-3" /><h3 className="text-slate-900 font-bold">No files found</h3></div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="p-4 font-semibold">Name</th>
                  <th className="p-4 font-semibold">Uploaded By</th>
                  <th className="p-4 font-semibold">Date</th>
                  <th className="p-4 font-semibold">Visibility</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFiles.map((file: any) => (
                  <tr key={file.id} onClick={() => router.push(`/files/${file.id}`)} className="hover:bg-slate-50/80 transition-colors cursor-pointer group">
                    <td className="p-4"><div className="flex items-center gap-3"><div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><FileText className="w-5 h-5" /></div><span className="font-medium text-slate-800 text-sm">{file.name}</span></div></td>
                    <td className="p-4 text-sm text-slate-600">{file.uploader?.name || "Unknown"}</td>
                    <td className="p-4 text-sm text-slate-500">{new Date(file.createdAt).toLocaleDateString()}</td>
                    <td className="p-4">
                      {file.isPublic ? (
                        <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 text-[10px] font-bold px-2 py-1 rounded-full border border-green-200"><Users className="w-3 h-3" /> Public</span>
                      ) : file.allowedUserId ? (
                        <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 text-[10px] font-bold px-2 py-1 rounded-full border border-purple-200"><User className="w-3 h-3" /> Private: {file.allowedUser?.name || "User"}</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-1 rounded-full border border-blue-200"><Shield className="w-3 h-3" /> Group: {file.group?.name}</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={(e) => { e.stopPropagation(); router.push(`/files/${file.id}`); }} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Eye className="w-4 h-4" /></button>
                        {canDelete && <button onClick={(e) => { e.stopPropagation(); setDeleteModal({ id: file.id, name: file.name }); }} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-2xl p-6 border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Delete File?</h3>
            <div className="flex gap-3">
              <button onClick={() => setDeleteModal(null)} className="flex-1 px-4 py-2 bg-slate-100 rounded-lg">Cancel</button>
              <button onClick={confirmDelete} disabled={isDeleting} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg">{isDeleting ? <Loader2 className="w-4 h-4 animate-spin"/> : "Delete"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}