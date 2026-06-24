import { useState } from "react";
import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Users, TrendingUp, AlertTriangle, Search, Mail, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

const gpaColor = (gpa: string) => {
  if (!gpa) return "text-gray-500";
  const n = parseFloat(gpa);
  if (n >= 3.5) return "text-emerald-600 dark:text-emerald-400";
  if (n >= 3.0) return "text-blue-600 dark:text-blue-400";
  if (n >= 2.5) return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
};

export default function FacultyStudents() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<any | null>(null);

  const { data: students = [], isLoading, isError } = useQuery({
    queryKey: ['faculty-students'],
    queryFn: () => apiClient.get('/api/faculty/students')
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (isError) {
    return (
      <Layout>
        <div className="text-center text-red-500 py-10">
          Failed to load students.
        </div>
      </Layout>
    );
  }

  const filtered = students.filter((s: any) => {
    const matchSearch = s.name?.toLowerCase().includes(search.toLowerCase()) || s.studentCode?.includes(search) || s.program?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || (filter === "active" && s.status === "active") || (filter === "at-risk" && s.status === "at_risk");
    return matchSearch && matchFilter;
  });

  const atRisk = students.filter((s: any) => s.status === "at_risk").length;
  const active = students.filter((s: any) => s.status === "active").length;
  
  const gpaStudents = students.filter((s: any) => s.gpa);
  const avgGPA = gpaStudents.length > 0 ? (gpaStudents.reduce((acc: number, st: any) => acc + parseFloat(st.gpa), 0) / gpaStudents.length).toFixed(2) : "0.00";

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Student Follow-up</h2>
          <p className="text-muted-foreground text-sm">Monitor student academic performance and attendance.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard title="Active Students" value={String(active)} icon={<Users className="w-5 h-5" />} color="green" trend="This term" />
          <StatCard title="Average GPA" value={avgGPA} icon={<TrendingUp className="w-5 h-5" />} color="blue" trend="Class average" />
          <StatCard title="At Risk" value={String(atRisk)} icon={<AlertTriangle className="w-5 h-5" />} color="red" trend="Need attention" />
        </div>

        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input data-testid="input-search" placeholder="Search by name, ID, or program…" value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-9" />
          </div>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-36 h-9" data-testid="select-filter"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Students</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="at-risk">At Risk</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((s: any, i: number) => (
            <motion.div key={s.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <Card
                className={`cursor-pointer hover:shadow-md transition-all hover:border-primary/30 ${s.status === "at_risk" ? "border-l-4 border-l-red-400" : ""}`}
                data-testid={`card-student-${s.id}`}
                onClick={() => setSelected(s)}
              >
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${s.status === "at_risk" ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400" : "bg-primary/10 text-primary"}`}>
                      {s.name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2) || "?"}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{s.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{s.studentCode || '-'}</p>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Program</span>
                      <span className="font-medium">{s.program || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Level</span>
                      <span className="font-medium">Year {s.level || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">GPA</span>
                      <span className={`font-bold ${gpaColor(s.gpa)}`}>{s.gpa || '-'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Attendance</span>
                      <span className="font-medium">{s.attendancePercentage ? `${s.attendancePercentage}%` : '-'}</span>
                    </div>
                    <Progress value={s.attendancePercentage ? parseFloat(s.attendancePercentage) : 0} className="h-1 mt-1" />
                  </div>
                  <div className="mt-3">
                    <StatusBadge status={s.status} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {filtered.length === 0 && (
             <div className="col-span-full text-center text-muted-foreground py-10">No students found.</div>
          )}
        </div>

        <Dialog open={!!selected} onOpenChange={v => !v && setSelected(null)}>
          <DialogContent className="max-w-md">
            {selected && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    {selected.name}
                    <StatusBadge status={selected.status} />
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Student Code", value: selected.studentCode || '-' },
                      { label: "Program", value: selected.program || '-' },
                      { label: "Level", value: selected.level ? `Year ${selected.level}` : '-' },
                      { label: "GPA", value: selected.gpa || '-' },
                      { label: "Attendance", value: selected.attendancePercentage ? `${selected.attendancePercentage}%` : '-' },
                      { label: "Email", value: selected.email },
                    ].map(f => (
                      <div key={f.label} className="p-3 rounded-xl bg-muted/40 border">
                        <p className="text-xs text-muted-foreground mb-1">{f.label}</p>
                        <p className="text-sm font-semibold truncate" title={f.value}>{f.value}</p>
                      </div>
                    ))}
                  </div>
                  {selected.status === "at_risk" && (
                    <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 text-sm">
                      <p className="font-semibold text-red-700 dark:text-red-400 mb-1">⚠ Academic Intervention Required</p>
                      <p className="text-xs text-muted-foreground">This student's GPA and/or attendance are below the minimum threshold. Consider scheduling a counseling session.</p>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1" data-testid="button-email">
                      <Mail className="w-4 h-4 mr-2" /> Email Student
                    </Button>
                    <Button className="flex-1" onClick={() => setSelected(null)} data-testid="button-close">Close</Button>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
