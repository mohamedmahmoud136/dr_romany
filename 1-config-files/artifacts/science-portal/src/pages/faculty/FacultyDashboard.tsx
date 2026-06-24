import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, BookOpen, Calendar, TrendingUp, Vote, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

const fade = (i: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.08 } });

export default function FacultyDashboard() {
  const { data: stats, isLoading: isLoadingStats, isError } = useQuery({
    queryKey: ['faculty-stats'],
    queryFn: () => apiClient.get('/api/faculty/stats')
  });

  const { data: courses = [], isLoading: isLoadingCourses } = useQuery({
    queryKey: ['faculty-courses'],
    queryFn: () => apiClient.get('/api/courses')
  });

  const isLoading = isLoadingStats || isLoadingCourses;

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
          Failed to load dashboard data.
        </div>
      </Layout>
    );
  }

  const upcomingMeetings = stats?.recentMeetings || [];
  const activeVotingItems = stats?.activeVotingItems || [];
  
  const gradesDist = stats?.gradesDist || [];
  const attendanceDist = stats?.attendanceDist || [
    { name: ">90%", value: 0, fill: "hsl(var(--chart-3))" },
    { name: "<90%", value: 0, fill: "hsl(var(--chart-5))" }
  ];

  const totalStudents = courses.reduce((sum: number, course: any) => sum + Number(course.enrollmentCount || 0), 0);

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Faculty Dashboard</h2>
          <p className="text-muted-foreground text-sm">Welcome back</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="My Students" value={String(totalStudents)} icon={<Users className="w-5 h-5" />} trend="Active this term" color="blue" />
          <StatCard title="Active Courses" value={String(courses.length)} icon={<BookOpen className="w-5 h-5" />} trend="Semester 2" color="indigo" />
          <StatCard title="Upcoming Meetings" value={String(stats?.upcomingMeetings || 0)} icon={<Calendar className="w-5 h-5" />} trend={`${stats?.meetingsCount || 0} total`} color="purple" />
          <StatCard title="Pending Votes" value={String(stats?.pendingVotes || 0)} icon={<Vote className="w-5 h-5" />} trend={`${stats?.votingItemsCount || 0} open items`} color="amber" />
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
                      {attendanceDist.map((entry: any, i: number) => <Cell key={i} fill={entry.fill} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex gap-4 mt-1 text-xs">
                  {attendanceDist.map((d: any, i: number) => (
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
                <CardTitle className="text-sm">Active Voting Items</CardTitle>
                <CardDescription>Current open faculty votes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {activeVotingItems.map((v: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                    <div>
                      <p className="text-sm font-semibold">{v.title}</p>
                      <p className="text-xs text-muted-foreground">Deadline: {new Date(v.deadline).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right text-xs">
                      <p className="text-green-600 font-bold">{v.votesFor} For</p>
                      <p className="text-red-600 font-bold">{v.votesAgainst} Against</p>
                    </div>
                  </div>
                ))}
                {activeVotingItems.length === 0 && (
                  <div className="text-sm text-muted-foreground text-center py-4">No active voting items</div>
                )}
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
                {upcomingMeetings.map((m: any, i: number) => {
                  const d = new Date(m.date);
                  return (
                    <div key={i} className="flex gap-3 p-3 rounded-lg border bg-muted/20">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex flex-col items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-primary leading-tight">{d.getDate()}</span>
                        <span className="text-[10px] text-muted-foreground">{d.toLocaleString('default', { month: 'short' })}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-tight">{m.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{m.time} · {m.location}</p>
                      </div>
                    </div>
                  );
                })}
                {upcomingMeetings.length === 0 && (
                  <div className="text-sm text-muted-foreground text-center py-4">No upcoming meetings</div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
