import { useState } from "react";
import { Layout } from "@/components/Layout";
import { DataTable } from "@/components/DataTable";
import { StatusBadge } from "@/components/StatusBadge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, FileText, Clock, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { StatCard } from "@/components/StatCard";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

export default function EmployeeRequests() {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState("");
  const [notes, setNotes] = useState("");
  
  const queryClient = useQueryClient();

  const { data: requests = [], isLoading, isError, error } = useQuery({
    queryKey: ['requests'],
    queryFn: () => apiClient.get('/api/requests'),
  });

  const createMutation = useMutation({
    mutationFn: (newReq: any) => apiClient.post('/api/requests', newReq),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requests'] });
      setOpen(false);
      setType("");
      setNotes("");
    }
  });

  const columns = [
    { key: "id", header: "ID" },
    { key: "type", header: "Type", render: (val: string) => <span className="capitalize">{val}</span> },
    { key: "notes", header: "Description", render: (val: string) => <span className="truncate max-w-[200px] block">{val || "-"}</span> },
    { key: "createdAt", header: "Date", render: (val: string) => new Date(val).toLocaleDateString() },
    { key: "priority", header: "Priority", render: (val: string) => {
      const colors: Record<string, string> = { High: "destructive", Normal: "secondary", Low: "outline" };
      return <Badge variant={(colors[val || "Normal"] as any) || "secondary"}>{val || "Normal"}</Badge>;
    }},
    { key: "status", header: "Status", render: (val: string) => <StatusBadge status={val} /> },
  ];

  const approved = requests.filter((r: any) => r.status === "approved").length;
  const pending = requests.filter((r: any) => r.status === "pending").length;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Administrative Requests</h2>
            <p className="text-muted-foreground">Submit and manage administrative service requests.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-request"><Plus className="w-4 h-4 mr-2" /> New Request</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Submit Administrative Request</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                {createMutation.isError && (
                  <div className="p-3 bg-destructive/10 text-destructive text-sm rounded flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    {createMutation.error?.message}
                  </div>
                )}
                <div className="space-y-1">
                  <Label>Request Type</Label>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger data-testid="select-request-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="doc">Document Processing</SelectItem>
                      <SelectItem value="admin">Administrative Request</SelectItem>
                      <SelectItem value="equipment">Equipment Request</SelectItem>
                      <SelectItem value="it">IT Support Request</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Priority</Label>
                  <Select defaultValue="normal">
                    <SelectTrigger data-testid="select-priority">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Description</Label>
                  <Textarea value={notes} onChange={e => setNotes(e.target.value)} data-testid="textarea-description" placeholder="Describe your request..." rows={3} />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setOpen(false)} disabled={createMutation.isPending}>Cancel</Button>
                  <Button data-testid="button-submit" onClick={() => createMutation.mutate({ type, notes })} disabled={createMutation.isPending || !type}>
                    {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Submit Request
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <StatCard title="Pending Requests" value={String(pending)} icon={<Clock className="w-5 h-5" />} color="amber" />
          <StatCard title="Approved" value={String(approved)} icon={<CheckCircle2 className="w-5 h-5" />} color="green" />
          <StatCard title="Total Submitted" value={String(requests.length)} icon={<FileText className="w-5 h-5" />} color="blue" />
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Card>
            <CardHeader>
              <CardTitle>Request History</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8 text-muted-foreground"><Loader2 className="w-6 h-6 animate-spin" /></div>
              ) : isError ? (
                <div className="text-center py-8 text-destructive text-sm">Error loading requests: {error?.message}</div>
              ) : requests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">No requests found. Create your first request above!</div>
              ) : (
                <DataTable columns={columns} data={requests} />
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}
