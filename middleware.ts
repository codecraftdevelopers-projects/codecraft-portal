import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const role = token?.role;
    const groupName = token?.groupName as string | undefined;
    const path = req.nextUrl.pathname;

    const isSuperAdmin = role === "SUPER_ADMIN";
    
    // Executives (CEO, CTO, COO)
    const isExecutive = 
      isSuperAdmin || 
      ["CEO", "CTO", "COO"].includes(role as string) || 
      [
        "Chief Executive Officer", 
        "Chief Technology Officer", 
        "Chief Operations Officer", 
        "Chief Operating Officer"
      ].includes(groupName || "");

    const isOfficeManager = role === "OFFICE_MANAGER" || groupName === "Office Manager";
    const isAccountant = role === "ACCOUNTANT" || groupName === "Finance Dept";
    const isSecretary = role === "SECRETARY" || groupName === "Secretariat";

    const canManageAnnouncements = isExecutive || isOfficeManager || isSecretary;

    // --- RULES ---

    // 1. FINANCE: Income & Expenses -> Admin, Execs, Office Manager, Accountant
    if (
      (path.startsWith("/office/expenses") || path.startsWith("/office/income")) && 
      !isOfficeManager && !isSuperAdmin && !isExecutive && !isAccountant
    ) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // 2. OFFICE: Inventory -> Admin, Execs, Office Manager
    if (path.startsWith("/office/inventory") && !isOfficeManager && !isSuperAdmin && !isExecutive) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // 3. ANNOUNCEMENTS -> Execs, Office Manager, Secretary
    if (path.startsWith("/admin/announcements") && !canManageAnnouncements) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // 4. SYSTEM ADMIN -> Super Admin Only
    if ((path.startsWith("/admin/users") || path.startsWith("/admin/groups")) && !isSuperAdmin) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // 5. GENERIC ADMIN
    if (path === "/admin" && !isSuperAdmin) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = { 
  matcher: [ 
    "/dashboard/:path*", "/admin/:path*", "/chat/:path*", "/files/:path*", 
    "/office/:path*" 
  ] 
};