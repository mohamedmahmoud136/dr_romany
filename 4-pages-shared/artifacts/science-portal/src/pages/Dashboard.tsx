import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Activity, FileText, Calendar, Clock, Users, BookOpen, FlaskConical, GraduationCap, Phone, Mail, MapPin } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

const departments = [
  { name: "Chemistry", icon: FlaskConical, color: "text-blue-500", members: 24 },
  { name: "Physics", icon: Activity, color: "text-purple-500", members: 18 },
  { name: "Mathematics", icon: BookOpen, color: "text-green-500", members: 20 },
  { name: "Biology", icon: GraduationCap, color: "text-amber-500", members: 16 },
];

export default function Dashboard() {
  const { data: stats } = useQuery({
    queryKey: ['public-stats'],
    queryFn: () => apiClient.get('/api/public/stats')
  });

  const { data: decisions = [] } = useQuery({
    queryKey: ['public-decisions'],
    queryFn: () => apiClient.get('/api/public/decisions')
  });

  return (
    <Layout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="rounded-2xl bg-gradient-to-br from-[hsl(215_30%_22%)] to-[hsl(270_56%_30%)] p-6 text-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-blue-200 text-sm font-medium mb-1">Welcome to</p>
                <h2 className="text-2xl font-bold">Science Smart Portal</h2>
                <p className="text-blue-100/80 text-sm mt-1">Faculty of Science · New Valley University</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button size="sm" variant="secondary" data-testid="button-community">Community Services</Button>
                <Button size="sm" variant="outline" className="border-white/30 text-white hover:bg-white/10" data-testid="button-courses">Browse Courses</Button>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Active Courses" value={String(stats?.coursesCount || 0)} icon={<BookOpen className="w-5 h-5" />} color="blue" trend="Community training" />
          <StatCard title="Faculty Members" value={String(stats?.facultyCount || 0)} icon={<Users className="w-5 h-5" />} color="indigo" />
          <StatCard title="Upcoming Events" value="5" icon={<Calendar className="w-5 h-5" />} color="purple" />
          <StatCard title="Open Lab Slots" value="12" icon={<FlaskConical className="w-5 h-5" />} color="green" trend="Available this week" />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2 space-y-4">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Activity className="w-4 h-4 text-primary" /> Portal Activity
                  </CardTitle>
                  <CardDescription>Requests & reservations over the past year</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                      Activity charts will be available in V2
                    </div>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">Recent Announcements</CardTitle>
                    <Button variant="ghost" size="sm" className="text-xs h-7">View All</Button>
                  </div>
                </CardHeader>
                <CardContent className="divide-y divide-border">
                  {decisions.map((d: any, i: number) => (
                    <motion.div key={d.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.06 }} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3" data-testid={`card-announcement-${d.id}`}>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-medium leading-snug">{d.title}</p>
                        </div>
                        <p className="text-xs text-muted-foreground">{new Date(d.createdAt).toLocaleDateString()}</p>
                      </div>
                      <Badge variant="secondary" className="text-xs flex-shrink-0">Decision</Badge>
                    </motion.div>
                  ))}
                  {decisions.length === 0 && (
                    <div className="text-center py-4 text-sm text-muted-foreground">No recent announcements</div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="space-y-4">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Departments</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {departments.map((d, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        <d.icon className={`w-4 h-4 ${d.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{d.name}</p>
                        <p className="text-xs text-muted-foreground">{d.members} faculty</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { icon: Phone, label: "+20 92 600 2000" },
                    { icon: Mail, label: "sci@nvu.edu.eg" },
                    { icon: MapPin, label: "New Valley, Egypt" },
                    { icon: Clock, label: "Sun–Thu, 8AM–4PM" },
                  ].map((c, i) => (
                    <div key={i} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                      <c.icon className="w-4 h-4 flex-shrink-0" />
                      <span className="text-xs">{c.label}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
