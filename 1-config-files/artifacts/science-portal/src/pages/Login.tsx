import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useLocation } from "wouter";
import { Role } from "@/contexts/AuthContext";
import { FlaskConical, GraduationCap, Users, Shield, Briefcase, Globe, ChevronRight, Eye, EyeOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const roles: { value: Role; label: string; desc: string; icon: any; color: string }[] = [
  { value: "student",  label: "Student",       desc: "Enroll, track, submit requests", icon: GraduationCap, color: "text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800" },
  { value: "faculty",  label: "Faculty Member", desc: "Courses, meetings, evaluations",  icon: Users,         color: "text-purple-600 bg-purple-50 dark:text-purple-400 dark:bg-purple-950/50 border-purple-200 dark:border-purple-800" },
  { value: "employee", label: "Employee",       desc: "Administration & services",       icon: Briefcase,     color: "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800" },
  { value: "admin",    label: "Administrator",  desc: "Full system management",          icon: Shield,        color: "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/50 border-red-200 dark:border-red-800" },
];

export default function Login() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const [role, setRole] = useState<Role>("student");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const dashboardMap: Record<Role, string> = {
    student: "/student/dashboard",
    faculty: "/faculty/dashboard",
    employee: "/employee/dashboard",
    admin: "/admin/dashboard",
  };

  const handleRoleChange = (newRole: Role) => {
    setRole(newRole);
    setErrorMsg(null);
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const formData = new FormData(e.currentTarget);
      const identifier = formData.get("identifier") as string;
      const password = formData.get("password") as string;
      
      if (!identifier || !password) {
        setErrorMsg("Email or password is incorrect.");
        setLoading(false);
        return;
      }
      
      const returnedUser = await login(identifier, password);
      
      if (returnedUser.role !== role) {
        setErrorMsg("These credentials do not match the selected role. Please choose the correct role.");
        localStorage.removeItem('auth_token');
        setLoading(false);
        return;
      }

      setLocation(dashboardMap[role]);
    } catch (err: any) {
      console.error("Login failed", err);
      // If it's a 4xx error or validation error, show wrong credentials
      const status = err?.status ?? err?.response?.status;
      if (status === 400 || status === 401 || status === 404) {
        setErrorMsg("Email or password is incorrect.");
      } else {
        // Network or server error
        setErrorMsg("Could not connect to the server. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const selected = roles.find(r => r.value === role)!;

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex w-[42%] bg-[hsl(215_56%_22%)] relative flex-col justify-between p-12 overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/5" />
        <div className="absolute top-1/2 -right-32 w-80 h-80 rounded-full bg-white/5" />
        <div className="absolute -bottom-20 left-1/4 w-64 h-64 rounded-full bg-white/5" />
        <div className="absolute top-1/3 left-1/3 w-48 h-48 rounded-full bg-white/[0.04]" />

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden bg-white shadow-sm border border-white/20">
              <img src="/Logo.jpg" alt="Science Portal Logo" className="w-full h-full object-contain" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">Science Smart Portal</span>
          </div>
        </div>

        {/* Main copy */}
        <div className="relative z-10 space-y-6">
          <div>
            <h1 className="text-4xl font-bold text-white leading-tight tracking-tight">
              Faculty of Science
            </h1>
            <p className="text-white/60 text-lg mt-1 font-medium">New Valley University</p>
          </div>
          <p className="text-white/50 text-sm leading-relaxed max-w-xs">
            Your unified portal for academic services, administrative workflows, reservations, community programs, and more.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              { n: "1,200+", l: "Students" },
              { n: "80+",    l: "Faculty" },
              { n: "15+",    l: "Labs" },
              { n: "500+",   l: "Services / Year" },
            ].map(s => (
              <div key={s.l} className="bg-white/[0.07] rounded-xl p-3 border border-white/10">
                <p className="text-white font-bold text-xl">{s.n}</p>
                <p className="text-white/50 text-xs mt-0.5">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-white/30 text-xs">© {new Date().getFullYear()} New Valley University. All rights reserved.</p>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <FlaskConical className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <p className="font-bold text-sm leading-tight">Science Smart Portal</p>
              <p className="text-xs text-muted-foreground">New Valley University</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight">Sign in to your account</h2>
            <p className="text-muted-foreground text-sm mt-1">Select your role and enter your credentials</p>
          </div>

          {/* Role selector */}
          <div className="mb-6">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2 block">Select Role</Label>
            <div className="grid grid-cols-1 gap-2">
              {roles.map(r => {
                const Icon = r.icon;
                const isActive = role === r.value;
                return (
                  <button
                    key={r.value}
                    type="button"
                    data-testid={`role-${r.value}`}
                    onClick={() => handleRoleChange(r.value)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all duration-150",
                      isActive
                        ? "border-primary bg-primary/5 dark:bg-primary/10 shadow-sm"
                        : "border-border hover:border-border/80 hover:bg-muted/40"
                    )}
                  >
                    <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border", r.color)}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-sm font-semibold", isActive ? "text-primary" : "text-foreground")}>{r.label}</p>
                      <p className="text-xs text-muted-foreground">{r.desc}</p>
                    </div>
                    <AnimatePresence>
                      {isActive && (
                        <motion.div key="check" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}>
                          <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                            <ChevronRight className="w-3 h-3 text-primary-foreground" />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="identifier" className="text-sm font-medium">Email or ID</Label>
              <Input
                id="identifier"
                name="identifier"
                data-testid="input-identifier"
                placeholder={role === "student" ? "e.g. 20210045" : "Enter your email or ID"}
                className="h-10"
                onChange={() => setErrorMsg(null)}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                <button type="button" className="text-xs text-primary hover:underline">Forgot password?</button>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  data-testid="input-password"
                  type={showPass ? "text" : "password"}
                  placeholder="Enter your password"
                  className="h-10 pr-10"
                  onChange={() => setErrorMsg(null)}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="bg-destructive/15 text-destructive text-sm font-semibold px-4 py-3 rounded-lg border border-destructive/20 text-center"
                >
                  {errorMsg}
                </motion.div>
              )}
            </AnimatePresence>

            <Button
              type="submit"
              data-testid="button-login"
              className="w-full h-10 mt-2 font-semibold"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8z" />
                  </svg>
                  Signing in…
                </span>
              ) : (
                <>Sign in as {selected.label}</>
              )}
            </Button>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-6">
            <a href="/dashboard" className="text-foreground font-medium hover:underline text-sm mb-4 inline-block">Continue as guest</a>
            <br/>
            For access, contact IT Support at{" "}
            <a href="mailto:it@sci.nvu.edu" className="text-primary hover:underline">it@sci.nvu.edu</a>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
