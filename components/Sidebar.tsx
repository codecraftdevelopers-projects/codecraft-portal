"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, MessageSquare, FolderOpen, Users, PieChart, LogOut, 
  Layers, Briefcase, Megaphone, Loader2, Package, Receipt, DollarSign
} from "lucide-react";
import clsx from "clsx";

export default function Sidebar() {
  const { data: session, status } = useSession(); 
  const role = session?.user?.role;
  const groupName = (session?.user as any)?.groupName;
  const pathname = usePathname();

  // --- 1. ROLE DEFINITIONS ---
  const isSuperAdmin = role === "SUPER_ADMIN";
  
  const isExecutive = 
    ["CEO", "CTO", "COO"].includes(role as string) || 
    ["Chief Executive Officer", "Chief Technology Officer", "Chief Operations Officer", "Chief Operating Officer"].includes(groupName);

  const isOfficeManager = role === "OFFICE_MANAGER" || groupName === "Office Manager";
  const isAccountant = role === "ACCOUNTANT" || groupName === "Finance Dept";
  const isSecretary = role === "SECRETARY" || groupName === "Secretariat";

  // --- 2. PERMISSION VARIABLES (Fixes the ReferenceError) ---
  
  // Who can manage Announcements?
  const canManageAnnouncements = isSuperAdmin || isExecutive || isOfficeManager || isSecretary;
  
  // Who can see Inventory?
  const canViewInventory = isSuperAdmin || isExecutive || isOfficeManager;

  // Who can see Expenses & Income?
  const canViewFinance = isSuperAdmin || isExecutive || isOfficeManager || isAccountant;

  // Should we show the "Administration" header?
  const showAdminSection = canViewInventory || canViewFinance;

  // Display Text
  const displayRole = isSuperAdmin 
    ? "Super Admin" 
    : (groupName || role?.replace("_", " ") || "Staff");

  // --- 3. HELPER FUNCTIONS ---
  const isActive = (path: string) => pathname === path;

  const getLinkClasses = (path: string) => {
    return clsx(
      "group flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 mb-1 mx-2",
      isActive(path)
        ? "bg-blue-600 text-white shadow-md shadow-blue-900/20 font-medium" 
        : "text-slate-400 hover:bg-slate-800 hover:text-white font-medium"
    );
  };

  if (status === "loading") {
    return (
      <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900 border-r border-slate-800 flex flex-col z-50 items-center justify-center">
        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
      </aside>
    );
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900 border-r border-slate-800 flex flex-col z-50 shadow-xl">
      
      {/* Header */}
      <div className="h-20 flex items-center px-6 border-b border-slate-800/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
             <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div className="flex flex-col justify-center">
            <h1 className="text-white font-bold text-lg leading-tight tracking-tight">Codecraft</h1>
            <span className="text-[10px] text-blue-400 font-semibold uppercase tracking-wider">Internal Portal</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 overflow-y-auto custom-scrollbar flex flex-col gap-1">
        
        <div className="px-6 mb-2 mt-2">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Menu</p>
        </div>

        <Link href="/dashboard" className={getLinkClasses("/dashboard")}>
          <LayoutDashboard className="w-5 h-5 shrink-0" />
          <span className="text-sm">Dashboard</span>
        </Link>
        <Link href="/chat" className={getLinkClasses("/chat")}>
          <MessageSquare className="w-5 h-5 shrink-0" />
          <span className="text-sm">Team Chat</span>
        </Link>
        <Link href="/files" className={getLinkClasses("/files")}>
          <FolderOpen className="w-5 h-5 shrink-0" />
          <span className="text-sm">Files & Docs</span>
        </Link>

        {/* WORKSPACE */}
        <div className="my-4 border-t border-slate-800/50 mx-4" />
        <div className="px-6 mb-2">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Workspace</p>
        </div>
        <Link href="/admin/projects" className={getLinkClasses("/admin/projects")}>
          <Briefcase className="w-5 h-5 shrink-0" />
          <span className="text-sm">Projects & Tasks</span>
        </Link>

        {/* OFFICE & FINANCE */}
        {showAdminSection && (
          <>
            <div className="my-4 border-t border-slate-800/50 mx-4" />
            <div className="px-6 mb-2">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Administration</p>
            </div>
            
            {canViewInventory && (
              <Link href="/office/inventory" className={getLinkClasses("/office/inventory")}>
                <Package className="w-5 h-5 shrink-0" />
                <span className="text-sm">Inventory</span>
              </Link>
            )}
            
            {canViewFinance && (
              <>
                <Link href="/office/income" className={getLinkClasses("/office/income")}>
                  <DollarSign className="w-5 h-5 shrink-0" />
                  <span className="text-sm">Income & Revenue</span>
                </Link>
                <Link href="/office/expenses" className={getLinkClasses("/office/expenses")}>
                  <Receipt className="w-5 h-5 shrink-0" />
                  <span className="text-sm">Expenses</span>
                </Link>
              </>
            )}
          </>
        )}

        {/* SYSTEM ADMIN */}
        {isSuperAdmin && (
          <>
            <div className="my-4 border-t border-slate-800/50 mx-4" />
            <div className="px-6 mb-2">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">System</p>
            </div>
            <Link href="/admin/users" className={getLinkClasses("/admin/users")}>
              <Users className="w-5 h-5 shrink-0" />
              <span className="text-sm">Staff Users</span>
            </Link>
            <Link href="/admin/groups" className={getLinkClasses("/admin/groups")}>
              <Layers className="w-5 h-5 shrink-0" />
              <span className="text-sm">Groups</span>
            </Link>
          </>
        )}

        {/* ANNOUNCEMENTS */}
        {canManageAnnouncements && (
          <>
            <div className="my-4 border-t border-slate-800/50 mx-4" />
            <Link href="/admin/announcements" className={getLinkClasses("/admin/announcements")}>
              <Megaphone className="w-5 h-5 shrink-0" />
              <span className="text-sm">Announcements</span>
            </Link>
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="p-4 bg-slate-950 border-t border-slate-800">
        <div className="flex items-center gap-3 mb-4 px-1">
          <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-xs text-white font-bold border border-slate-600 shrink-0">
            {session?.user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="flex flex-col overflow-hidden">
            <p className="text-sm font-semibold text-white truncate w-36">{session?.user?.name || "Loading..."}</p>
            <p className="text-[10px] text-slate-400 bg-slate-800/80 px-1.5 py-0.5 rounded self-start border border-slate-700/50 mt-0.5 truncate max-w-[140px]">
              {displayRole}
            </p>
          </div>
        </div>
        <button onClick={() => signOut({ callbackUrl: "/login" })} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-900 text-red-400 hover:bg-red-500 hover:text-white border border-slate-800 hover:border-red-500 transition-all duration-200 group">
          <LogOut className="w-4 h-4 group-hover:stroke-current" />
          <span className="text-xs font-bold uppercase tracking-wide">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}