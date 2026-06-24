import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { FileDown, TrendingUp, BarChart2, Filter, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Reports() {
  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Reports</h2>
            <p className="text-muted-foreground">Faculty-wide statistics and performance reports.</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <div className="flex gap-2 items-center">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Select>
                <SelectTrigger className="w-36 h-8 text-sm" data-testid="select-period">
                  <SelectValue placeholder="Period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                  <SelectItem value="year">Academic Year</SelectItem>
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="w-36 h-8 text-sm" data-testid="select-type">
                  <SelectValue placeholder="Report Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="requests">Requests</SelectItem>
                  <SelectItem value="complaints">Complaints</SelectItem>
                  <SelectItem value="reservations">Reservations</SelectItem>
                  <SelectItem value="all">All Types</SelectItem>
                </SelectContent>
              </Select>
              <Input type="date" className="h-8 text-sm w-36" data-testid="input-date-from" />
            </div>
            <Button variant="outline" size="sm" data-testid="button-export-pdf">
              <FileDown className="w-4 h-4 mr-1.5" /> PDF
            </Button>
            <Button variant="outline" size="sm" data-testid="button-export-excel">
              <FileDown className="w-4 h-4 mr-1.5" /> Excel
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm"><BarChart2 className="w-4 h-4" /> Requests & Complaints</CardTitle>
                <CardDescription>Monthly comparison — 12 months</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-sm border-2 border-dashed rounded-md bg-muted/20">
                    <AlertCircle className="w-6 h-6 mb-2 text-muted-foreground/50" />
                    <span>Activity charts will be available in V2</span>
                  </div>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm"><TrendingUp className="w-4 h-4" /> Reservations Trend</CardTitle>
                <CardDescription>Facility usage over 12 months</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-sm border-2 border-dashed rounded-md bg-muted/20">
                    <AlertCircle className="w-6 h-6 mb-2 text-muted-foreground/50" />
                    <span>Activity charts will be available in V2</span>
                  </div>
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
                  <CardTitle>Detailed Activity Table</CardTitle>
                  <CardDescription>Complete record of all portal activities</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center h-48 text-muted-foreground text-sm border-2 border-dashed rounded-md bg-muted/20">
                <AlertCircle className="w-6 h-6 mb-2 text-muted-foreground/50" />
                <span>Detailed reporting will be available in V2</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}
