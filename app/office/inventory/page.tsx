"use client";

import Sidebar from "@/components/Sidebar";
import { useState, useEffect } from "react";
import axios from "axios";
import { Plus, Trash2, Package, Search, Loader2, X } from "lucide-react";

export default function InventoryPage() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", category: "Electronics", status: "Available", serialNumber: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchAssets(); }, []);

  const fetchAssets = async () => {
    try {
      const res = await axios.get("/api/office/inventory");
      setAssets(res.data);
    } catch (error) {
      console.error("Failed to load assets");
    } finally { 
      setLoading(false); 
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post("/api/office/inventory", formData);
      setIsModalOpen(false);
      setFormData({ name: "", category: "Electronics", status: "Available", serialNumber: "" });
      fetchAssets();
    } catch (error) {
      alert("Failed to add asset");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if(!confirm("Delete asset?")) return;
    try {
      await axios.delete("/api/office/inventory", { data: { id } });
      fetchAssets();
    } catch (error) {
      alert("Failed to delete asset");
    }
  };

  // High Readability Input Style
  const inputClass = "w-full bg-white border border-slate-300 text-slate-900 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder:text-slate-400 text-sm";
  const labelClass = "block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5";

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="ml-64 w-full p-8 md:p-12">
        
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Inventory & Assets</h1>
            <p className="text-slate-500 mt-1">Manage office equipment and furniture.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)} 
            className="flex gap-2 items-center bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-lg font-bold shadow-lg shadow-slate-900/20 transition-all"
          >
            <Plus className="w-5 h-5" /> Add Asset
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-slate-300 animate-spin"/></div>
          ) : assets.length === 0 ? (
            <div className="p-12 text-center">
              <Package className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <h3 className="text-slate-900 font-medium">No assets recorded</h3>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-4">Item Name</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Serial No.</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assets.map((item: any) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-medium text-slate-800">{item.name}</td>
                    <td className="p-4 text-sm text-slate-600">{item.category}</td>
                    <td className="p-4 text-sm font-mono text-slate-500">{item.serialNumber || "-"}</td>
                    <td className="p-4">
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold border ${
                        item.status === 'Available' ? 'bg-green-50 text-green-700 border-green-200' : 
                        item.status === 'In Use' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => handleDelete(item.id)} 
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4"/>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {/* ADD ASSET MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-200">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">Add New Asset</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className={labelClass}>Item Name</label>
                <input required placeholder="e.g. MacBook Pro M2" className={inputClass} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              
              <div>
                <label className={labelClass}>Serial Number</label>
                <input placeholder="e.g. SN-12345678" className={inputClass} value={formData.serialNumber} onChange={e => setFormData({...formData, serialNumber: e.target.value})} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Category</label>
                  <select className={inputClass} value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                    <option>Electronics</option>
                    <option>Furniture</option>
                    <option>Stationery</option>
                    <option>Vehicle</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Status</label>
                  <select className={inputClass} value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    <option>Available</option>
                    <option>In Use</option>
                    <option>Maintenance</option>
                    <option>Retired</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors">Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition-colors flex justify-center items-center gap-2">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin"/> : "Save Asset"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}