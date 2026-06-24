import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, CheckCircle2, AlertCircle, Server, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

const PIE_COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-5))"];

const fade = (i: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.07 } });

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => apiClient.get('/api/admin/stats')
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery({
    queryKey: ['admin-recent-activity'],
    queryFn: () => apiClient.get('/api/admin/recent-activity')
  });

  const { data: complaintsByCategory = [], isLoading: cmpLoading } = useQuery({
    queryKey: ['admin-complaints-by-category'],
    queryFn: () => apiClient.get('/api/admin/reports/complaints-by-category')
  });

  if (statsLoading || activityLoading || cmpLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const pending = stats?.pendingRequests || 0;
  const activeUsers = stats?.totalUsers || 0;
  const openComplaints = stats?.pendingComplaints || 0;

  const complaintDist = complaintsByCategory.map((c: any) => ({
    name: c.category || "Uncategorized",
    value: Number(c.count)
  }));

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Admin Dashboard</h2>
          <p className="text-muted-foreground text-sm">System overview and administrative control center</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="System Health" value="99.9%" icon={<Server className="w-5 h-5" />} trend="All systems normal" color="green" trendDir="up" />
          <StatCard title="Total Users" value={String(activeUsers)} icon={<Users className="w-5 h-5" />} trend="Registered" color="blue" trendDir="up" />
          <StatCard title="Open Complaints" value={String(openComplaints)} icon={<AlertCircle className="w-5 h-5" />} trend="Needs review" color="red" />
          <StatCard title="Pending Approvals" value={String(pending)} icon={<CheckCircle2 className="w-5 h-5" />} trend="Awaiting action" color="amber" />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <motion.div {...fade(1)} className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Recent Activity Feed</CardTitle>
                <CardDescription>Live portal events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="divide-y divide-border">
                  {recentActivity?.map((a: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 py-2.5">
                      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 bg-blue-500" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate">{a.action} {a.entityType ? `(${a.entityType})` : ''}</p>
                        <p className="text-xs text-muted-foreground">{a.user?.name || 'System'}</p>
                      </div>
                      <span className="text-[11px] text-muted-foreground/70 flex-shrink-0 hidden sm:block">
                        {new Date(a.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  {!recentActivity?.length && (
                    <div className="text-sm text-muted-foreground text-center py-4">No recent activity</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div {...fade(2)}>
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Complaints by Category</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center">
                {complaintDist.length === 0 ? (
                  <div className="text-sm text-muted-foreground text-center py-8">No complaints yet</div>
                ) : (
                  <>
                    <ResponsiveContainer width="100%" height={150}>
                      <PieChart>
                        <Pie data={complaintDist} cx="50%" cy="50%" innerRadius={38} outerRadius={60} paddingAngle={4} dataKey="value">
                          {complaintDist.map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-1 w-full">
                      {complaintDist.map((d: any, i: number) => (
                        <div key={i} className="flex items-center gap-1.5 text-xs">
                          <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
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
      </div>
    </Layout>
  );
}
