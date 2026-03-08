import { Outlet, Link, useLocation, Navigate } from "react-router";
import { LayoutDashboard, FileText, Image as ImageIcon, Calendar, Settings, Users, MessageSquare, LogOut, Menu, X, Megaphone, BookOpen } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";

export default function AdminLayout() {
  const location = useLocation();
  const currentUser = useQuery(api.users.currentUser);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const navItems = [
    { path: "/panel", icon: LayoutDashboard, label: "Pulpit", exact: true },
    { path: "/panel/artykuly", icon: FileText, label: "Artykuły", exact: false },
    { path: "/panel/stories", icon: ImageIcon, label: "Relacje (Stories)", exact: false },
    { path: "/panel/wydarzenia", icon: Calendar, label: "Wydarzenia", exact: false },
    { path: "/panel/komentarze", icon: MessageSquare, label: "Komentarze", exact: false },
    { path: "/panel/uzytkownicy", icon: Users, label: "Użytkownicy", exact: false },
    { path: "/panel/reklama", icon: Megaphone, label: "Reklama", exact: false },
    { path: "/panel/nekrologi", icon: BookOpen, label: "Nekrologi", exact: false },
    { path: "/panel/ustawienia", icon: Settings, label: "Ustawienia", exact: false },
  ];

  if (currentUser === undefined) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  }

  if (currentUser === null) {
    return <Navigate to="/" replace />;
  }

  if (currentUser.role !== "admin" && currentUser.role !== "member") {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Menu Button */}
      <button 
        className="lg:hidden fixed top-4 left-4 z-[60] p-2 bg-slate-900 text-white rounded-lg shadow-lg"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`w-64 bg-slate-900 text-slate-300 flex flex-col fixed h-full z-50 transition-transform duration-300 ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-6 border-b border-slate-800 mt-12 lg:mt-0">
          <Link to="/" className="text-white font-black text-xl tracking-tight flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">LB</span>
            </div>
            Admin Panel
          </Link>
        </div>
        <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = item.exact 
              ? location.pathname === item.path 
              : location.pathname.startsWith(item.path);
              
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? "bg-primary text-white font-semibold shadow-lg shadow-primary/20 translate-x-1" 
                    : "hover:bg-slate-800 hover:text-white hover:translate-x-1 text-slate-400"
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? "text-white" : "text-slate-400 group-hover:text-white"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 hover:text-white transition-colors text-slate-400">
            <LogOut className="w-5 h-5" />
            Wróć do portalu
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 w-full bg-slate-50/50">
        <div className="p-4 lg:p-8 mt-16 lg:mt-0 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}