import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Clock, Calendar, CheckCircle2, Activity } from "lucide-react";
import { mockData } from "@/data/mockData";
import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const typeColors: Record<string, string> = {
  request: "bg-blue-500", complaint: "bg-red-500", meeting: "bg-purple-500",
  reservation: "bg-amber-500", voting: "bg-indigo-500", course: "bg-emerald-500",
  system: "bg-slate-400", academic: "bg-teal-500",
};

const fade = (i: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.08 } });

export default function EmployeeDashboard() {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Employee Dashboard</h2>
          <p className="text-muted-foreground text-sm">Welcome back, Mohamed Ali — Administration Office</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Pending Requests" value="3" icon={<FileText className="w-5 h-5" />} trend="Submitted by you" color="amber" />
          <StatCard title="Tasks Overdue" value="2" icon={<Clock className="w-5 h-5" />} trend="Needs attention" color="red" trendDir="down" />
          <StatCard title="Reservations Today" value="4" icon={<Calendar className="w-5 h-5" />} trend="Confirmed" color="blue" />
          <StatCard title="Resolved Issues" value="12" icon={<CheckCircle2 className="w-5 h-5" />} trend="This month" color="green" trendDir="up" />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <motion.div {...fade(1)} className="lg:col-span-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Activity className="w-4 h-4 text-primary" /> Monthly Activity</CardTitle>
                <CardDescription>Service requests and reservations trend</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={mockData.chartData.slice(-6)} margin={{ top: 4, right: 8, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="reqGrad2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                    <Area type="monotone" dataKey="requests" name="Requests" stroke="hsl(var(--chart-1))" fill="url(#reqGrad2)" strokeWidth={2} />
                    <Area type="monotone" dataKey="reservations" name="Reservations" stroke="hsl(var(--chart-2))" fill="none" strokeWidth={2} strokeDasharray="4 2" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div {...fade(2)}>
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Pending Approvals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {mockData.approvals.filter(a => a.status === "Pending").slice(0, 4).map((a, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-lg border bg-muted/20 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{a.requester}</p>
                      <p className="text-xs text-muted-foreground">{a.type}</p>
                    </div>
                    <Badge variant="outline" className={`text-xs flex-shrink-0 ml-2 ${a.priority === "High" ? "border-red-200 text-red-600 dark:text-red-400" : ""}`}>
                      {a.priority}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div {...fade(3)}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Recent Portal Activity</CardTitle>
              <CardDescription>Latest events across the faculty portal</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-border">
                {mockData.activities.slice(0, 7).map((a, i) => (
                  <div key={i} className="flex items-center gap-3 py-3">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${typeColors[a.type] || "bg-muted-foreground"}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{a.event}</p>
                      <p className="text-xs text-muted-foreground">{a.user}</p>
                    </div>
                    <span className="text-xs text-muted-foreground flex-shrink-0 hidden sm:block">{a.time}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}
