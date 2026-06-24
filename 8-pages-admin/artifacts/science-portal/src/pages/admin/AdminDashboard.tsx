import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Users, FileText, CheckCircle2, TrendingUp, AlertCircle, Server } from "lucide-react";
import { mockData } from "@/data/mockData";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";

const PIE_COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-5))"];
const complaintDist = [
  { name: "Academic", value: 35 }, { name: "Facilities", value: 28 },
  { name: "IT", value: 18 }, { name: "Equipment", value: 19 },
];
const typeColors: Record<string, string> = {
  request: "bg-blue-500", complaint: "bg-red-500", meeting: "bg-purple-500",
  reservation: "bg-amber-500", voting: "bg-indigo-500", system: "bg-slate-400",
  course: "bg-emerald-500", academic: "bg-teal-500",
};

const fade = (i: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.07 } });

export default function AdminDashboard() {
  const pending = mockData.approvals.filter(a => a.status === "Pending").length;

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Admin Dashboard</h2>
          <p className="text-muted-foreground text-sm">System overview and administrative control center</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="System Health" value="99.9%" icon={<Server className="w-5 h-5" />} trend="All systems normal" color="green" trendDir="up" />
          <StatCard title="Active Users" value="1,204" icon={<Users className="w-5 h-5" />} trend="+12 today" color="blue" trendDir="up" />
          <StatCard title="Open Complaints" value={String(mockData.complaints.filter(c => c.status === "Pending").length)} icon={<AlertCircle className="w-5 h-5" />} trend="Needs review" color="red" />
          <StatCard title="Pending Approvals" value={String(pending)} icon={<CheckCircle2 className="w-5 h-5" />} trend="Awaiting action" color="amber" />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <motion.div {...fade(1)} className="lg:col-span-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> Portal Activity — Last 6 Months</CardTitle>
                <CardDescription>Requests, complaints, and reservations overview</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={mockData.chartData.slice(-6)} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                    <Legend iconSize={10} />
                    <Bar dataKey="requests" name="Requests" fill="hsl(var(--chart-1))" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="complaints" name="Complaints" fill="hsl(var(--chart-5))" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="reservations" name="Reservations" fill="hsl(var(--chart-3))" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div {...fade(2)}>
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Complaints by Category</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={150}>
                  <PieChart>
                    <Pie data={complaintDist} cx="50%" cy="50%" innerRadius={38} outerRadius={60} paddingAngle={4} dataKey="value">
                      {complaintDist.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-1 w-full">
                  {complaintDist.map((d, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-xs">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-muted-foreground truncate">{d.name}</span>
                      <span className="ml-auto font-semibold text-foreground">{d.value}%</span>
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
                <CardTitle className="text-sm">Pending Approvals</CardTitle>
                <CardDescription>Requests awaiting admin action</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {mockData.approvals.filter(a => a.status === "Pending").map((a, i) => (
                  <div key={i} className="flex items-center justify-between py-2.5 px-3 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                        {a.requester.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-tight">{a.requester}</p>
                        <p className="text-xs text-muted-foreground">{a.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={`text-xs ${a.priority === "High" ? "border-red-200 text-red-600 dark:text-red-400" : ""}`}>
                        {a.priority}
                      </Badge>
                      <StatusBadge status={a.status} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div {...fade(4)}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Recent Activity Feed</CardTitle>
                <CardDescription>Live portal events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="divide-y divide-border">
                  {mockData.activities.slice(0, 8).map((a, i) => (
                    <div key={i} className="flex items-center gap-3 py-2.5">
                      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${typeColors[a.type] || "bg-muted-foreground"}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate">{a.event}</p>
                        <p className="text-xs text-muted-foreground">{a.user}</p>
                      </div>
                      <span className="text-[11px] text-muted-foreground/70 flex-shrink-0 hidden sm:block">{a.time.split(",")[0]}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
