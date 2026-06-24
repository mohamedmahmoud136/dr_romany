import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BookOpen, FileText, Calendar, AlertCircle, TrendingUp, Clock, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { useAuth } from "@/contexts/AuthContext";

// Data fetched from API

const fade = (i: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.08 } });

export default function StudentDashboard() {
  const { user } = useAuth();
  
  const { data: courses = [], isLoading: isLoadingCourses } = useQuery({
    queryKey: ['student-courses'],
    queryFn: () => apiClient.get('/api/student/courses')
  });

  const { data: stats, isLoading: isLoadingStats, isError } = useQuery({
    queryKey: ['student-stats'],
    queryFn: () => apiClient.get('/api/student/stats')
  });

  const isLoading = isLoadingCourses || isLoadingStats;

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

  const recentRequests = stats?.recentRequests || [];
  const recentComplaints = stats?.recentComplaints || [];

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Student Dashboard</h2>
          <p className="text-muted-foreground text-sm">Welcome back, {user?.name}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Active Courses" value={String(courses.length || 0)} icon={<BookOpen className="w-5 h-5" />} trend="This semester" color="blue" />
          <StatCard title="Pending Requests" value={String(stats?.pendingRequests || 0)} icon={<FileText className="w-5 h-5" />} trend={`${stats?.requestsCount || 0} total`} color="amber" trendDir="neutral" />
          <StatCard title="Upcoming Exams" value="3" icon={<Calendar className="w-5 h-5" />} trend="Next: Mar 28" color="indigo" />
          <StatCard title="Open Complaints" value={String(stats?.pendingComplaints || 0)} icon={<AlertCircle className="w-5 h-5" />} trend={`${stats?.complaintsCount || 0} total`} color="red" />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <motion.div {...fade(1)} className="lg:col-span-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> Grades Overview</CardTitle>
                <CardDescription>Your grades in currently enrolled courses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto pt-4">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left pb-2 font-medium text-muted-foreground">Course</th>
                        <th className="text-center pb-2 font-medium text-muted-foreground">Credits</th>
                        <th className="text-right pb-2 font-medium text-muted-foreground">Grade Points</th>
                      </tr>
                    </thead>
                    <tbody>
                      {courses.filter((c: any) => c.gradePoints !== null).map((c: any, i: number) => (
                        <tr key={i} className="border-b last:border-0">
                          <td className="py-3 font-medium">{c.code} - {c.name}</td>
                          <td className="py-3 text-center">{c.creditHours}</td>
                          <td className="py-3 text-right font-bold">{Number(c.gradePoints).toFixed(2)}</td>
                        </tr>
                      ))}
                      {courses.filter((c: any) => c.gradePoints !== null).length === 0 && (
                         <tr><td colSpan={3} className="py-4 text-center text-muted-foreground">No grades available yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div {...fade(2)}>
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Clock className="w-4 h-4 text-primary" /> Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2 flex-wrap pb-1">
                  <Badge>Student</Badge>
                  <Badge variant="secondary">{user?.profile?.level || "Unknown Level"}</Badge>
                  <Badge variant="outline">{user?.profile?.program || "General"}</Badge>
                </div>
                <div className="py-4 text-center border rounded-lg bg-muted/20">
                  <p className="text-sm text-muted-foreground">Exam schedule will be available soon</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <motion.div {...fade(3)}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Course Progress</CardTitle>
                <CardDescription>Current semester course completion</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {courses.length === 0 ? (
                  <div className="text-sm text-muted-foreground text-center py-4">No enrolled courses</div>
                ) : (
                  courses.map((c: any, i: number) => {
                    const att = c.attendancePercentage ? Number(c.attendancePercentage) : 0;
                    return (
                      <div key={i}>
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-sm font-medium truncate flex-1 min-w-0 pr-3">{c.code} - {c.name}</span>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {c.grade && <Badge variant="outline" className="text-xs">{c.grade}</Badge>}
                            <span className="text-xs text-muted-foreground w-12 text-right">{att}% att.</span>
                          </div>
                        </div>
                        <Progress value={att} className="h-1.5" />
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div {...fade(4)}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Academic Summary</CardTitle>
                <CardDescription>Key profile metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "GPA", value: user?.profile?.gpa || "N/A" },
                    { label: "Level", value: user?.profile?.level || "N/A" },
                    { label: "Attendance", value: user?.profile?.attendancePercentage ? `${user?.profile?.attendancePercentage}%` : "N/A" },
                    { label: "Status", value: user?.profile?.status || "Active" },
                  ].map(item => (
                    <div key={item.label} className="p-3 rounded-xl bg-muted/40 border">
                      <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                      <p className="font-bold text-base">{item.value}</p>
                    </div>
                  ))}
                </div>
                <div className="pt-2">
                  <p className="text-sm font-medium mb-3">Recent Requests & Complaints</p>
                  {recentRequests.map((r: any, i: number) => (
                    <div key={`req-${i}`} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div>
                        <p className="text-sm font-medium">{r.type}</p>
                        <p className="text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</p>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>
                  ))}
                  {recentComplaints.map((c: any, i: number) => (
                    <div key={`com-${i}`} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div>
                        <p className="text-sm font-medium">{c.title}</p>
                        <p className="text-xs text-muted-foreground">{new Date(c.createdAt).toLocaleDateString()}</p>
                      </div>
                      <StatusBadge status={c.status} />
                    </div>
                  ))}
                  {recentRequests.length === 0 && recentComplaints.length === 0 && (
                    <div className="text-sm text-muted-foreground text-center py-4">No recent activity</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
