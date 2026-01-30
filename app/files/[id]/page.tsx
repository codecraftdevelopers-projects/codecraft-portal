"use client";

import Sidebar from "@/components/Sidebar";
import { useState, useEffect, use } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, Calendar, Download, FileText, Shield, User, 
  Loader2, Share2, Users, AlertTriangle
} from "lucide-react";

export default function FileViewer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [file, setFile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (!id) return;
    const fetchFile = async () => {
      try {
        const res = await axios.get(`/api/files/${id}`);
        setFile(res.data);
      } catch (err: any) {
        setError(err.response?.data?.error || "Failed to load file");
      } finally {
        setLoading(false);
      }
    };
    fetchFile();
  }, [id]);

  if (loading) return <div className="flex h-screen items-center justify-center bg-slate-50"><Loader2 className="w-10 h-10 text-blue-600 animate-spin" /></div>;

  if (error) {
    return (
      <div className="flex h-screen bg-slate-50">
        <Sidebar />
        <main className="ml-64 w-full p-12 flex flex-col items-center justify-center">
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center max-w-md shadow-sm">
            <Shield className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">Access Denied</h2>
            <p className="text-slate-500 mb-6">{error}</p>
            <button onClick={() => router.back()} className="px-6 py-2 bg-slate-900 text-white rounded-lg font-bold text-sm">Go Back</button>
          </div>
        </main>
      </div>
    );
  }

  // Determine if it's an image or PDF based on Base64 header
  const isImage = file.url.startsWith("data:image");
  const isPDF = file.url.startsWith("data:application/pdf");

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="ml-64 w-full p-6 md:p-8 flex flex-col h-screen overflow-hidden">
        
        {/* Navigation */}
        <div className="flex items-center justify-between mb-6 shrink-0">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-medium transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Files
          </button>
          <a 
            href={file.url} 
            download={file.name} // Trigger download
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold shadow-sm hover:bg-blue-700 shadow-blue-500/20"
          >
            <Download className="w-4 h-4" /> Download File
          </a>
        </div>

        {/* Viewer Content */}
        <div className="flex flex-1 gap-6 overflow-hidden h-full pb-4">
          
          {/* PREVIEW AREA */}
          <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col items-center justify-center overflow-hidden relative">
            {isImage ? (
              <img src={file.url} alt={file.name} className="max-w-full max-h-full object-contain" />
            ) : isPDF ? (
              <iframe src={file.url} className="w-full h-full border-0" title={file.name} />
            ) : (
              <div className="text-center p-8">
                <FileText className="w-24 h-24 text-slate-300 mb-4 mx-auto" />
                <h3 className="text-lg font-bold text-slate-700">Preview Not Available</h3>
                <p className="text-slate-500 text-sm mt-2">This file type cannot be previewed. Please download it.</p>
              </div>
            )}
          </div>

          {/* SIDEBAR METADATA */}
          <div className="w-80 bg-white border border-slate-200 rounded-xl shadow-sm p-6 overflow-y-auto shrink-0">
            <h2 className="font-bold text-slate-900 text-lg mb-6 break-words">{file.name}</h2>
            
            <div className="space-y-6">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><User className="w-4 h-4" /></div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Uploaded By</p>
                  <p className="text-sm font-medium text-slate-900">{file.uploader?.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-green-50 text-green-600 rounded-lg"><Calendar className="w-4 h-4" /></div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Date Uploaded</p>
                  <p className="text-sm font-medium text-slate-900">{new Date(file.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                  {file.isPublic ? <Users className="w-4 h-4"/> : <Shield className="w-4 h-4"/>}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Visibility</p>
                  {file.isPublic ? (
                    <span className="inline-flex items-center px-2 py-1 rounded bg-green-100 text-green-700 text-xs font-bold mt-1">Public to All</span>
                  ) : (
                    <div className="mt-1">
                      <span className="inline-flex items-center px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-bold">Restricted Group</span>
                      {file.group && <p className="text-xs text-slate-600 mt-1">Group: <span className="font-medium">{file.group.name}</span></p>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}