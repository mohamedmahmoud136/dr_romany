import { Layout } from "@/components/Layout";
import { DataTable } from "@/components/DataTable";
import { StatusBadge } from "@/components/StatusBadge";
import { StatCard } from "@/components/StatCard";
import { RequestForm } from "@/components/RequestForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, FileText, CheckCircle2, Clock, XCircle, AlertCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

export default function StudentRequests() {
  const [open, setOpen] = useState(false);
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
    }
  });

  const approved = requests.filter((r: any) => r.status === "approved").length;
  const pending = requests.filter((r: any) => r.status === "pending").length;
  const rejected = requests.filter((r: any) => r.status === "rejected").length;

  const columns = [
    { key: "id", header: "ID", render: (val: string) => <span className="font-mono text-xs text-muted-foreground">{val}</span> },
    { key: "type", header: "Request Type", render: (val: string) => <span className="font-medium capitalize">{val}</span> },
    { key: "createdAt", header: "Date Submitted", render: (val: string) => <span className="text-muted-foreground">{new Date(val).toLocaleDateString()}</span> },
    { key: "notes", header: "Notes", render: (val: string) => <span className="text-muted-foreground text-xs truncate max-w-[180px] block">{val || "-"}</span> },
    { key: "status", header: "Status", render: (val: string) => <StatusBadge status={val} /> },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Electronic Requests</h2>
            <p className="text-muted-foreground text-sm">Submit and track your academic service requests.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-request"><Plus className="w-4 h-4 mr-2" /> New Request</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Submit New Request</DialogTitle>
              </DialogHeader>
              <RequestForm 
                onSubmit={(data) => createMutation.mutate(data)} 
                isPending={createMutation.isPending} 
                onCancel={() => setOpen(false)} 
              />
            </DialogContent>
          </Dialog>
        </div>

        {createMutation.isError && (
          <div className="p-4 rounded-md bg-destructive/10 text-destructive text-sm flex items-center">
            <AlertCircle className="w-4 h-4 mr-2" />
            {createMutation.error?.message || "Failed to create request"}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard title="Approved" value={String(approved)} icon={<CheckCircle2 className="w-5 h-5" />} color="green" trend="Completed" />
          <StatCard title="Pending" value={String(pending)} icon={<Clock className="w-5 h-5" />} color="amber" trend="Awaiting review" />
          <StatCard title="Rejected" value={String(rejected)} icon={<XCircle className="w-5 h-5" />} color="red" trend="See notes" />
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" /> Request History
              </CardTitle>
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
