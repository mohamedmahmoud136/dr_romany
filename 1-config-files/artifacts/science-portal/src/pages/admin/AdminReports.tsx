import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/StatCard";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { BarChart2, PieChartIcon, Users, FileText, AlertTriangle, Calendar, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

const fade = (i: number) => ({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.08 } });

export default function AdminReports() {
  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ['admin-reports-summary'],
    queryFn: () => apiClient.get('/api/admin/reports/summary'),
  });

  const { data: activity = [], isLoading: activityLoading } = useQuery({
    queryKey: ['admin-reports-activity'],
    queryFn: () => apiClient.get('/api/admin/reports/activity'),
  });

  const { data: requestsByType = [], isLoading: reqLoading } = useQuery({
    queryKey: ['admin-reports-requests-by-type'],
    queryFn: () => apiClient.get('/api/admin/reports/requests-by-type'),
  });

  const { data: complaintsByCategory = [], isLoading: cmpLoading } = useQuery({
    queryKey: ['admin-reports-complaints-by-category'],
    queryFn: () => apiClient.get('/api/admin/reports/complaints-by-category'),
  });

  const { data: students = [], isLoading: studentsLoading } = useQuery({
    queryKey: ['faculty-students-report'],
    queryFn: () => apiClient.get('/api/faculty/students'),
  });

  const isLoading = summaryLoading || activityLoading || reqLoading || cmpLoading || studentsLoading;

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const s = summary || { requests: {}, complaints: {}, reservations: {}, users: {}, meetings: {}, voting: {} };

  // Build chart data for requests
  const requestChartData = requestsByType.map((r: any) => ({
    name: r.type || "Unknown",
    value: Number(r.count)
  }));

  // Build chart data for complaints
  const complaintChartData = complaintsByCategory.map((c: any) => ({
    name: c.category || "Uncategorized",
    value: Number(c.count)
  }));

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Reports</h2>
          <p className="text-muted-foreground">Comprehensive faculty analytics and reporting.</p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Users" value={String(s.users?.total || 0)} icon={<Users className="w-5 h-5" />} trend={`${s.users?.active || 0} active`} color="blue" trendDir="up" />
          <StatCard title="Total Requests" value={String(s.requests?.total || 0)} icon={<FileText className="w-5 h-5" />} trend={`${s.requests?.pending || 0} pending`} color="amber" />
          <StatCard title="Total Complaints" value={String(s.complaints?.total || 0)} icon={<AlertTriangle className="w-5 h-5" />} trend={`${s.complaints?.pending || 0} pending`} color="red" />
          <StatCard title="Total Reservations" value={String(s.reservations?.total || 0)} icon={<Calendar className="w-5 h-5" />} trend={`${s.reservations?.confirmed || 0} confirmed`} color="green" trendDir="up" />
        </div>

        {/* Charts Row */}
        <div className="grid gap-4 md:grid-cols-3">
          <motion.div {...fade(1)} className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm"><BarChart2 className="w-4 h-4" /> Requests by Type</CardTitle>
              </CardHeader>
              <CardContent>
                {requestChartData.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">No request data yet</div>
                ) : (
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={requestChartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="value" name="Count" fill={COLORS[0]} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div {...fade(2)}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm"><PieChartIcon className="w-4 h-4" /> Complaints by Category</CardTitle>
              </CardHeader>
              <CardContent>
                {complaintChartData.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">No complaint data yet</div>
                ) : (
                  <>
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie data={complaintChartData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={4} dataKey="value">
                          {complaintChartData.map((_: any, index: number) => (
                            <Cell key={index} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-1 w-full">
                      {complaintChartData.map((d: any, i: number) => (
                        <div key={i} className="flex items-center gap-1.5 text-xs">
                          <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                          <span className="text-muted-foreground truncate">{d.name}</span>
                          <span className="ml-auto font-semibold text-foreground">{d.value}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Breakdowns */}
        <div className="grid gap-4 md:grid-cols-3">
          <motion.div {...fade(3)}>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">User Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Students</span><span className="font-medium">{s.users?.students || 0}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Faculty</span><span className="font-medium">{s.users?.faculty || 0}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Employees</span><span className="font-medium">{s.users?.employees || 0}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Admins</span><span className="font-medium">{s.users?.admins || 0}</span></div>
                <div className="border-t pt-2 flex justify-between"><span className="text-muted-foreground">Active</span><Badge variant="secondary" className="text-xs">{s.users?.active || 0}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Inactive</span><Badge variant="destructive" className="text-xs">{s.users?.inactive || 0}</Badge></div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div {...fade(4)}>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Meetings & Voting</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Total Meetings</span><span className="font-medium">{s.meetings?.total || 0}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Scheduled</span><Badge variant="secondary" className="text-xs">{s.meetings?.scheduled || 0}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Completed</span><Badge className="bg-green-100 text-green-800 text-xs">{s.meetings?.completed || 0}</Badge></div>
                <div className="border-t pt-2 flex justify-between"><span className="text-muted-foreground">Total Votes</span><span className="font-medium">{s.voting?.total || 0}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Open</span><Badge variant="secondary" className="text-xs">{s.voting?.open || 0}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Closed</span><Badge className="bg-gray-100 text-gray-800 text-xs">{s.voting?.closed || 0}</Badge></div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div {...fade(5)}>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Status Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Requests Approved</span><Badge className="bg-green-100 text-green-800 text-xs">{s.requests?.approved || 0}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Requests Rejected</span><Badge variant="destructive" className="text-xs">{s.requests?.rejected || 0}</Badge></div>
                <div className="border-t pt-2 flex justify-between"><span className="text-muted-foreground">Complaints Resolved</span><Badge className="bg-green-100 text-green-800 text-xs">{s.complaints?.resolved || 0}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Complaints Under Review</span><Badge variant="secondary" className="text-xs">{s.complaints?.under_review || 0}</Badge></div>
                <div className="border-t pt-2 flex justify-between"><span className="text-muted-foreground">Reservations Confirmed</span><Badge className="bg-green-100 text-green-800 text-xs">{s.reservations?.confirmed || 0}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Reservations Cancelled</span><Badge variant="destructive" className="text-xs">{s.reservations?.cancelled || 0}</Badge></div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Student Academic Report */}
        <motion.div {...fade(6)}>
          <Card>
            <CardHeader>
              <CardTitle>Student Academic Report</CardTitle>
              <CardDescription>Performance overview for all enrolled students</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Name</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Student Code</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Program</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Level</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">GPA</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Attendance</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s: any, i: number) => (
                      <tr key={i} className="border-b last:border-0 hover:bg-muted/30 transition-colors" data-testid={`row-student-${i}`}>
                        <td className="py-3 px-3 font-medium">{s.name}</td>
                        <td className="py-3 px-3 text-muted-foreground font-mono text-xs">{s.studentCode}</td>
                        <td className="py-3 px-3 text-muted-foreground">{s.program || "—"}</td>
                        <td className="py-3 px-3 text-muted-foreground">Year {s.level || "—"}</td>
                        <td className="py-3 px-3">{s.gpa || "—"}</td>
                        <td className="py-3 px-3">{s.attendancePercentage ? `${s.attendancePercentage}%` : "—"}</td>
                        <td className="py-3 px-3">
                          <Badge variant={s.status === "active" ? "secondary" : "destructive"} className="text-xs capitalize">{s.status || "active"}</Badge>
                        </td>
                      </tr>
                    ))}
                    {students.length === 0 && (
                      <tr><td colSpan={7} className="text-center py-8 text-muted-foreground">No students found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity Log */}
        <motion.div {...fade(7)}>
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity Log</CardTitle>
              <CardDescription>Last 50 system events</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-border max-h-[400px] overflow-y-auto">
                {activity.map((a: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 py-2.5">
                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 bg-blue-500" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{a.action} {a.entityType ? `(${a.entityType} #${a.entityId})` : ''}</p>
                      <p className="text-xs text-muted-foreground">{a.userName || 'System'}</p>
                    </div>
                    <span className="text-[11px] text-muted-foreground/70 flex-shrink-0 hidden sm:block">
                      {a.createdAt ? new Date(a.createdAt).toLocaleString() : ''}
                    </span>
                  </div>
                ))}
                {activity.length === 0 && (
                  <div className="text-sm text-muted-foreground text-center py-4">No activity recorded yet</div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}
