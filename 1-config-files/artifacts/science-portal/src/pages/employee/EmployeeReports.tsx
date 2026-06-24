import { useMemo } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { FileDown, FileText, BarChart2, TrendingUp, AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

const reportTypes = [
  { id: 1, title: "Monthly Activity Report", type: "Administrative", date: "2024-03-01", status: "Available" },
  { id: 2, title: "Reservation Usage Summary", type: "Facilities", date: "2024-03-01", status: "Available" },
  { id: 3, title: "Complaint Resolution Report", type: "Operations", date: "2024-02-01", status: "Available" },
  { id: 4, title: "Staff Attendance Summary", type: "HR", date: "2024-03-01", status: "Processing" },
];

export default function EmployeeReports() {
  const { data: requests = [], isLoading: loadingReq } = useQuery({
    queryKey: ['requests'],
    queryFn: () => apiClient.get('/api/requests'),
  });

  const { data: reservations = [], isLoading: loadingRes } = useQuery({
    queryKey: ['reservations'],
    queryFn: () => apiClient.get('/api/reservations'),
  });

  const chartData = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const data = months.map(m => ({ name: m, requests: 0, reservations: 0 }));

    requests.forEach((r: any) => {
      const date = new Date(r.createdAt);
      if (date.getFullYear() === new Date().getFullYear()) {
        data[date.getMonth()].requests++;
      }
    });

    reservations.forEach((r: any) => {
      const dateStr = r.date || r.createdAt;
      if (dateStr) {
        const date = new Date(dateStr);
        if (date.getFullYear() === new Date().getFullYear()) {
          data[date.getMonth()].reservations++;
        }
      }
    });

    return data;
  }, [requests, reservations]);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Reports</h2>
            <p className="text-muted-foreground">Access and download available reports.</p>
          </div>
          <div className="flex gap-2">
            <Select>
              <SelectTrigger className="w-36" data-testid="select-period">
                <SelectValue placeholder="Period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><BarChart2 className="w-4 h-4" /> Monthly Requests</CardTitle>
                <CardDescription>Request volume over the past 12 months</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingReq ? (
                  <div className="flex justify-center items-center h-[220px]">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                      <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                      <Bar dataKey="requests" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Reservations Trend</CardTitle>
                <CardDescription>Reservation trend over the past 12 months</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingRes ? (
                  <div className="flex justify-center items-center h-[220px]">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                      <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                      <Line type="monotone" dataKey="reservations" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Available Reports</CardTitle>
            <CardDescription>Download or view reports for your department</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {reportTypes.map((report, i) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-center justify-between p-4 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors"
                  data-testid={`card-report-${report.id}`}
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium text-sm">{report.title}</p>
                      <p className="text-xs text-muted-foreground">{report.type} • {report.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={report.status === "Available" ? "secondary" : "outline"}>{report.status}</Badge>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" data-testid={`button-pdf-${report.id}`} disabled={report.status !== "Available"}>
                        <FileDown className="w-3 h-3 mr-1" /> PDF
                      </Button>
                      <Button size="sm" variant="outline" data-testid={`button-excel-${report.id}`} disabled={report.status !== "Available"}>
                        <FileDown className="w-3 h-3 mr-1" /> Excel
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
