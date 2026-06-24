import { useState } from "react";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/StatusBadge";
import { Timeline } from "@/components/Timeline";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/StatCard";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import { Plus, Search, ChevronRight, AlertCircle, Clock, CheckCircle2, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { useAuth } from "@/contexts/AuthContext";

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"];

const analyticsData = [
  { name: "Academic", value: 3 },
  { name: "Facilities", value: 3 },
  { name: "Equipment", value: 1 },
  { name: "IT", value: 1 },
];

export default function Complaints() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  
  const [newComplaint, setNewComplaint] = useState({ category: '', title: '', description: '' });

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => apiClient.get('/api/complaints')
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient.post('/api/complaints', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      setOpen(false);
      setNewComplaint({ category: '', title: '', description: '' });
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: number, status: string }) => apiClient.patch(`/api/complaints/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      setSelected(null);
    }
  });

  if (user?.role === 'faculty') {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-muted-foreground mt-2">Faculty do not have access to complaints.</p>
        </div>
      </Layout>
    );
  }

  const filtered = complaints.filter((c: any) => {
    const title = c.title?.toLowerCase() || "";
    const category = c.category?.toLowerCase() || "";
    const matchSearch = title.includes(search.toLowerCase()) || category.includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || c.status.toLowerCase() === statusFilter.toLowerCase();
    return matchSearch && matchStatus;
  });

  const pending = complaints.filter((c: any) => c.status === "pending").length;
  const underReview = complaints.filter((c: any) => c.status === "under_review").length;
  const resolved = complaints.filter((c: any) => c.status === "resolved").length;

  const actualAnalyticsData = analyticsData.map(d => ({
    ...d,
    value: complaints.filter((c: any) => c.category?.toLowerCase() === d.name.toLowerCase()).length
  }));

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Complaints</h2>
            <p className="text-muted-foreground">Submit and track complaints through the portal.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-complaint"><Plus className="w-4 h-4 mr-2" /> File Complaint</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Submit a Complaint</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <Label>Category</Label>
                  <Select value={newComplaint.category} onValueChange={(val) => setNewComplaint({...newComplaint, category: val})}>
                    <SelectTrigger data-testid="select-category"><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="academic">Academic</SelectItem>
                      <SelectItem value="facilities">Facilities</SelectItem>
                      <SelectItem value="it">IT / Technical</SelectItem>
                      <SelectItem value="equipment">Equipment</SelectItem>
                      <SelectItem value="safety">Safety</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Subject</Label>
                  <Input data-testid="input-subject" placeholder="Brief description of your complaint" value={newComplaint.title} onChange={e => setNewComplaint({...newComplaint, title: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <Label>Details</Label>
                  <Textarea data-testid="textarea-details" placeholder="Provide full details..." rows={4} value={newComplaint.description} onChange={e => setNewComplaint({...newComplaint, description: e.target.value})} />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button data-testid="button-submit" onClick={() => createMutation.mutate(newComplaint)} disabled={createMutation.isPending}>Submit</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <StatCard title="Pending" value={String(pending)} icon={<Clock className="w-5 h-5" />} color="amber" />
          <StatCard title="Under Review" value={String(underReview)} icon={<AlertCircle className="w-5 h-5" />} color="blue" />
          <StatCard title="Resolved" value={String(resolved)} icon={<CheckCircle2 className="w-5 h-5" />} color="green" />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2 space-y-3">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input data-testid="input-search" placeholder="Search complaints..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Under Review">Under Review</SelectItem>
                  <SelectItem value="Resolved">Resolved</SelectItem>
                  <SelectItem value="Closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {filtered.map((complaint: any, i: number) => (
              <motion.div key={complaint.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="cursor-pointer hover:shadow-md transition-shadow" data-testid={`card-complaint-${complaint.id}`} onClick={() => setSelected(complaint)}>
                  <CardContent className="flex items-center justify-between py-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{complaint.title}</span>
                        <Badge variant="outline" className="text-xs">{complaint.category}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{complaint.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">{new Date(complaint.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-3 ml-4">
                      <StatusBadge status={complaint.status} />
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">By Category</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={actualAnalyticsData} cx="50%" cy="45%" outerRadius={70} paddingAngle={4} dataKey="value">
                    {actualAnalyticsData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend iconSize={10} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Dialog open={!!selected} onOpenChange={v => !v && setSelected(null)}>
          <DialogContent className="max-w-lg">
            {selected && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                    {selected.title}
                    <StatusBadge status={selected.status} />
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="outline">{selected.category}</Badge>
                    <span>•</span>
                    <span>{new Date(selected.createdAt).toLocaleString()}</span>
                    <span>•</span>
                    <span className="font-mono text-xs">#{selected.id}</span>
                  </div>
                  <p className="text-sm">{selected.description}</p>
                  <div>
                    <h4 className="font-semibold text-sm mb-3">Status Timeline</h4>
                    <Timeline events={selected.timeline || [{ status: selected.status, date: selected.createdAt, note: 'Initial submission' }]} />
                  </div>
                  {user?.role === 'admin' && (
                    <div className="flex gap-2 justify-end mt-4 pt-4 border-t">
                      <Button variant="outline" className="text-red-600" onClick={() => updateMutation.mutate({ id: selected.id, status: 'closed' })}>Close</Button>
                      <Button onClick={() => updateMutation.mutate({ id: selected.id, status: 'resolved' })}>Resolve</Button>
                    </div>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
