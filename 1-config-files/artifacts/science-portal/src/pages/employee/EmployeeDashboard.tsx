import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Clock, Calendar, CheckCircle2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

const fade = (i: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.08 } });

export default function EmployeeDashboard() {
  const { data: stats, isLoading, isError } = useQuery({
    queryKey: ['employee-stats'],
    queryFn: () => apiClient.get('/api/employee/stats')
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
          <h2 className="text-2xl font-bold tracking-tight">Employee Dashboard</h2>
          <p className="text-muted-foreground text-sm">Welcome back</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Pending Requests" value={String(stats?.pendingRequests || 0)} icon={<FileText className="w-5 h-5" />} trend={`${stats?.requestsCount || 0} total`} color="amber" />
          <StatCard title="Pending Complaints" value={String(stats?.pendingComplaints || 0)} icon={<Clock className="w-5 h-5" />} trend={`${stats?.complaintsCount || 0} total`} color="red" />
          <StatCard title="Total Reservations" value={String(stats?.reservationsCount || 0)} icon={<Calendar className="w-5 h-5" />} trend="All time" color="blue" />
          <StatCard title="Resolved Issues" value="12" icon={<CheckCircle2 className="w-5 h-5" />} trend="This month" color="green" trendDir="up" />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <motion.div {...fade(1)}>
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Recent Requests</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {recentRequests.map((r: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-lg border bg-muted/20 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{r.type}</p>
                      <p className="text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                ))}
                {recentRequests.length === 0 && (
                  <div className="text-sm text-muted-foreground text-center py-4">No recent requests</div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div {...fade(2)}>
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Recent Complaints</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {recentComplaints.map((c: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-lg border bg-muted/20 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{c.title}</p>
                      <p className="text-xs text-muted-foreground">{new Date(c.createdAt).toLocaleDateString()}</p>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                ))}
                {recentComplaints.length === 0 && (
                  <div className="text-sm text-muted-foreground text-center py-4">No recent complaints</div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
