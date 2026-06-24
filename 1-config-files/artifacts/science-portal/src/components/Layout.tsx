import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { NotificationPanel } from "./NotificationPanel";
import {
  LogOut, Menu, UserCircle, LayoutDashboard, FileText,
  AlertCircle, Calendar, Users, Vote, BookOpen, BarChart2,
  FlaskConical, Settings, ChevronRight, Globe, Moon, Sun, GraduationCap
} from "lucide-react";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "./ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { motion, AnimatePresence } from "framer-motion";

interface NavItem {
  label: string;
  path: string;
  icon: ReactNode;
}

function getNavItems(role: string): NavItem[] {
  const base: NavItem[] = [
    { label: "Dashboard", path: `/${role}/dashboard`, icon: <LayoutDashboard className="w-4 h-4" /> },
  ];

  if (role === "student") {
    return [
      ...base,
      { label: "My Requests", path: "/student/requests", icon: <FileText className="w-4 h-4" /> },
      { label: "Complaints", path: "/student/complaints", icon: <AlertCircle className="w-4 h-4" /> },
      { label: "Reservations", path: "/student/reservations", icon: <Calendar className="w-4 h-4" /> },
      { label: "My Profile", path: "/student/profile", icon: <UserCircle className="w-4 h-4" /> },
      { label: "Community", path: "/community", icon: <Globe className="w-4 h-4" /> },
    ];
  }

  if (role === "faculty") {
    return [
      ...base,
      { label: "Meetings", path: "/faculty/meetings", icon: <Calendar className="w-4 h-4" /> },
      { label: "Voting", path: "/faculty/voting", icon: <Vote className="w-4 h-4" /> },
      { label: "Question Bank", path: "/faculty/question-bank", icon: <BookOpen className="w-4 h-4" /> },
      { label: "Student Follow-up", path: "/faculty/students", icon: <Users className="w-4 h-4" /> },
      { label: "My Profile", path: "/faculty/profile", icon: <UserCircle className="w-4 h-4" /> },
      { label: "Complaints", path: "/complaints", icon: <AlertCircle className="w-4 h-4" /> },
      { label: "Community", path: "/community", icon: <Globe className="w-4 h-4" /> },
    ];
  }

  if (role === "employee") {
    return [
      ...base,
      { label: "Requests", path: "/employee/requests", icon: <FileText className="w-4 h-4" /> },
      { label: "Reservations", path: "/employee/reservations", icon: <Calendar className="w-4 h-4" /> },
      { label: "Complaints", path: "/employee/complaints", icon: <AlertCircle className="w-4 h-4" /> },
      { label: "Reports", path: "/employee/reports", icon: <BarChart2 className="w-4 h-4" /> },
      { label: "My Profile", path: "/employee/profile", icon: <UserCircle className="w-4 h-4" /> },
      { label: "Community", path: "/community", icon: <Globe className="w-4 h-4" /> },
    ];
  }

  if (role === "admin") {
    return [
      ...base,
      { label: "Approvals", path: "/admin/approvals", icon: <FileText className="w-4 h-4" /> },
      { label: "Decisions", path: "/admin/decisions", icon: <Vote className="w-4 h-4" /> },
      { label: "Reports", path: "/admin/reports", icon: <BarChart2 className="w-4 h-4" /> },
      { label: "System", path: "/admin/system", icon: <Settings className="w-4 h-4" /> },
      { label: "Complaints", path: "/complaints", icon: <AlertCircle className="w-4 h-4" /> },
      { label: "Reservations", path: "/reservations", icon: <Calendar className="w-4 h-4" /> },
      { label: "Meetings", path: "/meetings", icon: <Users className="w-4 h-4" /> },
      { label: "Community", path: "/community", icon: <Globe className="w-4 h-4" /> },
    ];
  }

  return [
    { label: "Dashboard", path: "/dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: "Community", path: "/community", icon: <Globe className="w-4 h-4" /> },
  ];
}

const roleColors: Record<string, string> = {
  student: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  faculty: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  employee: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  admin: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const roleLabels: Record<string, string> = {
  student: "Student",
  faculty: "Faculty Member",
  employee: "Employee",
  admin: "Administrator",
};

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();

  const navItems = user ? getNavItems(user.role) : getNavItems("public");

  const handleLogout = () => {
    logout();
    setLocation("/login");
    onNavigate?.();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden bg-white shadow-sm border border-border">
            <img src="/Logo.jpg" alt="Science Portal Logo" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-sm leading-tight text-sidebar-foreground">Science Smart Portal</h2>
            <p className="text-xs text-muted-foreground leading-tight mt-0.5">Faculty of Science</p>
          </div>
        </div>
      </div>

      {user && (
        <div className="p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-primary">
                {user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-sidebar-foreground truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
          </div>
          <div className="mt-2">
            <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${roleColors[user.role] || ""}`}>
              {roleLabels[user.role] || user.role}
            </span>
          </div>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {navItems.map(item => {
          const active = location === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors group
                ${active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
              data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <span className={`flex-shrink-0 ${active ? "opacity-100" : "opacity-60 group-hover:opacity-100"}`}>
                {item.icon}
              </span>
              <span className="flex-1">{item.label}</span>
              {active && <ChevronRight className="w-3 h-3 opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {user && (
        <div className="p-3 border-t border-sidebar-border">
          <button
            onClick={handleLogout}
            data-testid="button-logout"
            className="flex items-center gap-3 px-3 py-2 w-full text-sm rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [darkMode, setDarkMode] = useState(() => document.documentElement.classList.contains("dark"));
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  const toggleDark = () => {
    document.documentElement.classList.toggle("dark");
    setDarkMode(prev => !prev);
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-sidebar flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-14 border-b border-border flex items-center justify-between px-4 bg-card flex-shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile menu */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden h-8 w-8" data-testid="button-mobile-menu">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0 bg-sidebar border-r border-sidebar-border">
                <SidebarContent onNavigate={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>
              <div className="hidden md:flex items-center gap-1 text-sm text-muted-foreground">
                <GraduationCap className="w-4 h-4" />
                <span className="capitalize font-medium text-foreground">{user?.role || "Public"} Portal</span>
              </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={toggleDark}
              data-testid="button-toggle-dark"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            {user ? (
              <>
                <NotificationPanel />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 rounded-full p-0" data-testid="button-user-menu">
                      <div className="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">
                          {user?.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase() || "?"}
                        </span>
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <div className="px-3 py-2">
                      <p className="font-semibold text-sm">{user?.name}</p>
                      <p className="text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer" data-testid="dropdown-logout">
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button asChild size="sm" className="h-8 ml-2">
                <Link href="/login">Sign in</Link>
              </Button>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-auto p-5">
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
