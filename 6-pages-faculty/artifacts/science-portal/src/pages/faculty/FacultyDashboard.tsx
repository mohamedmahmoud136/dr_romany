import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, BookOpen, CheckCircle, Calendar, TrendingUp, Vote } from "lucide-react";
import { mockData } from "@/data/mockData";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["hsl(var(--chart-3))", "hsl(var(--chart-5))"];
const attendanceDist = [
  { name: ">90%", value: 5, fill: COLORS[0] },
  { name: "<90%", value: 2, fill: COLORS[1] },
];
const gradesDist = [
  { grade: "A+", count: 4 }, { grade: "A", count: 8 }, { grade: "A-", count: 6 },
  { grade: "B+", count: 7 }, { grade: "B", count: 5 }, { grade: "B-", count: 3 },
  { grade: "C", count: 2 },
];

const fade = (i: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.08 } });

export default function FacultyDashboard() {
  const upcomingMeetings = mockData.meetings.filter(m => m.status === "Upcoming");
  const pendingVotes = mockData.votingItems.filter(v => v.status === "Open");

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Faculty Dashboard</h2>
          <p className="text-muted-foreground text-sm">Welcome back, Dr. Sara Ibrahim — Chemistry Department</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="My Students" value="35" icon={<Users className="w-5 h-5" />} trend="Active this term" color="blue" />
          <StatCard title="Active Courses" value="4" icon={<BookOpen className="w-5 h-5" />} trend="Semester 2" color="indigo" />
          <StatCard title="Upcoming Meetings" value={String(upcomingMeetings.length)} icon={<Calendar className="w-5 h-5" />} trend="This week" color="purple" />
          <StatCard title="Open Votes" value={String(pendingVotes.length)} icon={<Vote className="w-5 h-5" />} trend="Pending your vote" color="amber" />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <motion.div {...fade(1)} className="lg:col-span-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> Grade Distribution</CardTitle>
                <CardDescription>Students across all courses this semester</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={gradesDist} margin={{ top: 4, right: 8, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="grade" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                    <Bar dataKey="count" name="Students" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div {...fade(2)}>
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Attendance Summary</CardTitle>
                <CardDescription>Student attendance rate</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center pt-2">
                <ResponsiveContainer width="100%" height={130}>
                  <PieChart>
                    <Pie data={attendanceDist} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={4} dataKey="value">
                      {attendanceDist.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex gap-4 mt-1 text-xs">
                  {attendanceDist.map((d, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.fill }} />
                      <span className="text-muted-foreground">{d.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <motion.div {...fade(3)}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">At-Risk Students</CardTitle>
                <CardDescription>Students requiring academic attention</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {mockData.students.filter(s => s.status === "At Risk").map((s, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center text-xs font-bold text-red-600 dark:text-red-400">
                        {s.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{s.name}</p>
                        <p className="text-xs text-muted-foreground">{s.program} • Level {s.level}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-red-600 dark:text-red-400">GPA {s.gpa}</p>
                      <p className="text-xs text-muted-foreground">{s.attendance} attend.</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div {...fade(4)}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Upcoming Meetings</CardTitle>
                <CardDescription>Scheduled faculty meetings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {upcomingMeetings.map((m, i) => (
                  <div key={i} className="flex gap-3 p-3 rounded-lg border bg-muted/20">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex flex-col items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-primary leading-tight">{m.date.split("-")[2]}</span>
                      <span className="text-[10px] text-muted-foreground">Mar</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-tight">{m.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{m.time} · {m.location}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{m.attendees.length} attendees</p>
                    </div>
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
