import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BookOpen, FileText, Calendar, AlertCircle, TrendingUp, Clock } from "lucide-react";
import { mockData } from "@/data/mockData";
import { motion } from "framer-motion";
import { RadialBarChart, RadialBar, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

const gpaData = [{ name: "GPA", value: 76, fill: "hsl(var(--chart-1))" }];
const gpaHistory = [
  { sem: "Sem 1", gpa: 3.2 }, { sem: "Sem 2", gpa: 3.5 },
  { sem: "Sem 3", gpa: 3.6 }, { sem: "Sem 4", gpa: 3.8 },
  { sem: "Sem 5", gpa: 3.8 },
];
const courses = [
  { name: "Organic Chemistry II", progress: 72, grade: "A-" },
  { name: "Physics Lab III", progress: 55, grade: "B+" },
  { name: "Mathematical Analysis", progress: 88, grade: "A" },
  { name: "Computer Science Intro", progress: 40, grade: "B" },
];
const upcoming = [
  { event: "Organic Chemistry Mid-term", date: "Mar 28", type: "exam" },
  { event: "Physics Lab Practical", date: "Mar 30", type: "lab" },
  { event: "Research Proposal Due", date: "Apr 2", type: "deadline" },
];

const fade = (i: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.08 } });

export default function StudentDashboard() {
  const recentRequests = mockData.requests.slice(0, 4);

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Student Dashboard</h2>
          <p className="text-muted-foreground text-sm">Welcome back, Ahmed Hassan — Semester 5, Chemistry</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Active Courses" value="4" icon={<BookOpen className="w-5 h-5" />} trend="This semester" color="blue" />
          <StatCard title="Pending Requests" value="2" icon={<FileText className="w-5 h-5" />} trend="1 awaiting" color="amber" trendDir="neutral" />
          <StatCard title="Upcoming Exams" value="3" icon={<Calendar className="w-5 h-5" />} trend="Next: Mar 28" color="indigo" />
          <StatCard title="Open Complaints" value="1" icon={<AlertCircle className="w-5 h-5" />} trend="Under review" color="red" />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {/* GPA trend */}
          <motion.div {...fade(1)} className="lg:col-span-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> GPA Trend</CardTitle>
                <CardDescription>Cumulative GPA across all semesters</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={160}>
                  <LineChart data={gpaHistory} margin={{ top: 4, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="sem" tick={{ fontSize: 11 }} />
                    <YAxis domain={[2.5, 4.0]} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v: any) => [v.toFixed(2), "GPA"]} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                    <Line type="monotone" dataKey="gpa" stroke="hsl(var(--chart-1))" strokeWidth={2.5} dot={{ r: 4, fill: "hsl(var(--chart-1))" }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Upcoming */}
          <motion.div {...fade(2)}>
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Clock className="w-4 h-4 text-primary" /> Upcoming</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {upcoming.map((u, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${u.type === "exam" ? "bg-red-500" : u.type === "lab" ? "bg-amber-500" : "bg-blue-500"}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{u.event}</p>
                      <p className="text-xs text-muted-foreground">{u.date}</p>
                    </div>
                    <Badge variant="outline" className="text-xs flex-shrink-0">{u.type}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* Course progress */}
          <motion.div {...fade(3)}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Course Progress</CardTitle>
                <CardDescription>Current semester course completion</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {courses.map((c, i) => (
                  <div key={i}>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-sm font-medium truncate flex-1 min-w-0 pr-3">{c.name}</span>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge variant="outline" className="text-xs">{c.grade}</Badge>
                        <span className="text-xs text-muted-foreground w-8 text-right">{c.progress}%</span>
                      </div>
                    </div>
                    <Progress value={c.progress} className="h-1.5" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent requests */}
          <motion.div {...fade(4)}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Recent Requests</CardTitle>
                <CardDescription>Your latest service requests</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {recentRequests.map((r, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="text-sm font-medium">{r.type}</p>
                      <p className="text-xs text-muted-foreground">{r.date}</p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
