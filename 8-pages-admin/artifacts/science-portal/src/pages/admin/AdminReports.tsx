import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { FileDown, BarChart2, PieChartIcon, TrendingUp, Search } from "lucide-react";
import { motion } from "framer-motion";
import { mockData } from "@/data/mockData";

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"];

const categoryData = [
  { name: "Academic", value: 35 },
  { name: "Facilities", value: 28 },
  { name: "IT", value: 18 },
  { name: "Equipment", value: 19 },
];

const studentReports = [
  { name: "Ahmed Hassan", level: 3, gpa: "3.8", attendance: "95%", status: "Active" },
  { name: "Fatima Al-Zahra", level: 3, gpa: "3.6", attendance: "92%", status: "Active" },
  { name: "Omar Sayed", level: 3, gpa: "2.9", attendance: "78%", status: "At Risk" },
  { name: "Layla Mostafa", level: 2, gpa: "4.0", attendance: "98%", status: "Active" },
  { name: "Karim Ashraf", level: 2, gpa: "3.2", attendance: "85%", status: "Active" },
  { name: "Hassan Gamal", level: 1, gpa: "2.5", attendance: "70%", status: "At Risk" },
];

export default function AdminReports() {
  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Reports</h2>
            <p className="text-muted-foreground">Comprehensive faculty analytics and reporting.</p>
          </div>
          <div className="flex gap-2">
            <Select>
              <SelectTrigger className="w-36" data-testid="select-period">
                <SelectValue placeholder="Period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="semester">This Semester</SelectItem>
                <SelectItem value="year">Academic Year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" data-testid="button-export-pdf">
              <FileDown className="w-4 h-4 mr-2" /> PDF
            </Button>
            <Button variant="outline" data-testid="button-export-excel">
              <FileDown className="w-4 h-4 mr-2" /> Excel
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm"><BarChart2 className="w-4 h-4" /> Monthly Activity Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={mockData.chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="requests" name="Requests" fill={COLORS[0]} radius={[3, 3, 0, 0]} />
                    <Bar dataKey="complaints" name="Complaints" fill={COLORS[1]} radius={[3, 3, 0, 0]} />
                    <Bar dataKey="reservations" name="Reservations" fill={COLORS[2]} radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm"><PieChartIcon className="w-4 h-4" /> Complaints by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="45%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                      {categoryData.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend iconSize={10} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Student Academic Report</CardTitle>
                  <CardDescription>Performance overview for all enrolled students</CardDescription>
                </div>
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input data-testid="input-search" className="pl-8 h-8 w-44 text-sm" placeholder="Search students..." />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Name</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Level</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">GPA</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Attendance</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentReports.map((s, i) => (
                      <tr key={i} className="border-b last:border-0 hover:bg-muted/30 transition-colors" data-testid={`row-student-${i}`}>
                        <td className="py-3 px-3 font-medium">{s.name}</td>
                        <td className="py-3 px-3 text-muted-foreground">Year {s.level}</td>
                        <td className="py-3 px-3">{s.gpa}</td>
                        <td className="py-3 px-3">{s.attendance}</td>
                        <td className="py-3 px-3">
                          <Badge variant={s.status === "Active" ? "secondary" : "destructive"} className="text-xs">{s.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}
