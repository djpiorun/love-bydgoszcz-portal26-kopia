import { Outlet, Link, useLocation, Navigate } from "react-router";
import { LayoutDashboard, FileText, Image as ImageIcon, Calendar, Settings, Users, MessageSquare, LogOut, Menu, X, Megaphone, BookOpen, Zap, ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";

export default function AdminLayout() {
  const location = useLocation();
  const currentUser = useQuery(api.users.currentUser);
  const { signOut } = useAuthActions();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const navItems = [
    { path: "/panel", icon: LayoutDashboard, label: "Pulpit", exact: true },
    { path: "/panel/artykuly", icon: FileText, label: "Artykuły", exact: false },
    { path: "/panel/aktualizacje", icon: Zap, label: "Aktualizacje", exact: false },
    { path: "/panel/stories", icon: ImageIcon, label: "Relacje", exact: false },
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

  const handleSignOut = async () => {
    await signOut();
    window.location.href = "/";
  };

  const sidebarWidth = isCollapsed ? "w-16" : "w-56";
  const mainMargin = isCollapsed ? "lg:ml-16" : "lg:ml-56";

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Menu Button */}
      <button 
        className="lg:hidden fixed top-3 left-3 z-[60] p-2 bg-slate-900 text-white rounded-lg shadow-lg"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`${sidebarWidth} bg-slate-900 text-slate-300 flex flex-col fixed h-full z-50 transition-all duration-300 ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        
        {/* Header */}
        <div className={`flex items-center border-b border-slate-800 mt-10 lg:mt-0 ${isCollapsed ? "justify-center p-3" : "justify-between px-4 py-3"}`}>
          {!isCollapsed && (
            <Link to="/" className="text-white font-black text-base tracking-tight flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 bg-primary rounded-md flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-bold">LB</span>
              </div>
              <span className="truncate">Admin</span>
            </Link>
          )}
          {isCollapsed && (
            <Link to="/" className="w-7 h-7 bg-primary rounded-md flex items-center justify-center">
              <span className="text-white text-xs font-bold">LB</span>
            </Link>
          )}
          {/* Collapse toggle — desktop only */}
          <button
            onClick={() => setIsCollapsed(c => !c)}
            className="hidden lg:flex items-center justify-center w-6 h-6 rounded-md hover:bg-slate-700 text-slate-400 hover:text-white transition-colors flex-shrink-0"
            title={isCollapsed ? "Rozwiń panel" : "Zwiń panel"}
          >
            {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Admin profile */}
        {!isCollapsed && (
          <div className="px-3 py-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              {currentUser.image ? (
                <img src={currentUser.image} alt={currentUser.name || "Admin"} className="w-8 h-8 rounded-full object-cover border-2 border-slate-700 flex-shrink-0" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary/20 border-2 border-slate-700 flex items-center justify-center text-primary font-bold text-xs flex-shrink-0">
                  {(currentUser.name || currentUser.email || "A").charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-white text-xs font-semibold truncate">{currentUser.name || "Administrator"}</p>
                <p className="text-slate-400 text-[10px] truncate">{currentUser.email || ""}</p>
              </div>
            </div>
          </div>
        )}

        {isCollapsed && (
          <div className="flex justify-center py-2 border-b border-slate-800">
            {currentUser.image ? (
              <img src={currentUser.image} alt="" className="w-7 h-7 rounded-full object-cover border-2 border-slate-700" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-primary/20 border-2 border-slate-700 flex items-center justify-center text-primary font-bold text-xs">
                {(currentUser.name || currentUser.email || "A").charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        )}

        <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = item.exact 
              ? location.pathname === item.path 
              : location.pathname.startsWith(item.path);
              
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                title={isCollapsed ? item.label : undefined}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition-all duration-150 ${isCollapsed ? "justify-center" : ""} ${
                  isActive 
                    ? "bg-primary text-white font-semibold shadow-md shadow-primary/20" 
                    : "hover:bg-slate-800 hover:text-white text-slate-400"
                }`}
              >
                <item.icon className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                {!isCollapsed && <span className="text-sm truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className={`p-2 border-t border-slate-800 space-y-0.5 ${isCollapsed ? "flex flex-col items-center" : ""}`}>
          <Link
            to="/"
            title={isCollapsed ? "Wróć do portalu" : undefined}
            className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors text-slate-400 ${isCollapsed ? "justify-center w-full" : ""}`}
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span className="text-sm">Wróć do portalu</span>}
          </Link>
          <button
            onClick={handleSignOut}
            title={isCollapsed ? "Wyloguj się" : undefined}
            className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-red-900/40 hover:text-red-400 transition-colors text-slate-500 ${isCollapsed ? "justify-center w-full" : "w-full text-left"}`}
          >
            <LogOut className="w-4 h-4 rotate-180 flex-shrink-0" />
            {!isCollapsed && <span className="text-sm">Wyloguj się</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 ${mainMargin} w-full bg-slate-50/50 transition-all duration-300`}>
        <div className="p-4 lg:p-6 mt-14 lg:mt-0 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}