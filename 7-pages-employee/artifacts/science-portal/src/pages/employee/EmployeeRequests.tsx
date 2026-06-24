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
import { Plus, FileText, Clock, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { StatCard } from "@/components/StatCard";

const adminRequests = [
  { id: "AR001", type: "Document Processing", description: "Official seal on faculty report", status: "Approved", date: "2024-03-18", priority: "Normal" },
  { id: "AR002", type: "Administrative Request", description: "Equipment procurement approval", status: "Pending", date: "2024-03-20", priority: "High" },
  { id: "AR003", type: "Document Processing", description: "Annual audit documentation", status: "Pending", date: "2024-03-22", priority: "Normal" },
  { id: "AR004", type: "Administrative Request", description: "Staff training session booking", status: "Approved", date: "2024-03-10", priority: "Low" },
  { id: "AR005", type: "Document Processing", description: "Budget report finalization", status: "Rejected", date: "2024-03-05", priority: "High" },
  { id: "AR006", type: "Administrative Request", description: "Visitor access badge request", status: "Approved", date: "2024-03-01", priority: "Normal" },
];

export default function EmployeeRequests() {
  const [open, setOpen] = useState(false);

  const columns = [
    { key: "id", header: "ID" },
    { key: "type", header: "Type" },
    { key: "description", header: "Description" },
    { key: "date", header: "Date" },
    { key: "priority", header: "Priority", render: (val: string) => {
      const colors: Record<string, string> = { High: "destructive", Normal: "secondary", Low: "outline" };
      return <Badge variant={(colors[val] as any) || "secondary"}>{val}</Badge>;
    }},
    { key: "status", header: "Status", render: (val: string) => <StatusBadge status={val} /> },
  ];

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
                <div className="space-y-1">
                  <Label>Request Type</Label>
                  <Select>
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
                  <Select>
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
                  <Textarea data-testid="textarea-description" placeholder="Describe your request..." rows={3} />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button data-testid="button-submit" onClick={() => setOpen(false)}>Submit Request</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <StatCard title="Pending Requests" value="2" icon={<Clock className="w-5 h-5" />} color="amber" />
          <StatCard title="Approved" value="3" icon={<CheckCircle2 className="w-5 h-5" />} color="green" />
          <StatCard title="Total Submitted" value="6" icon={<FileText className="w-5 h-5" />} color="blue" />
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Card>
            <CardHeader>
              <CardTitle>Request History</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable columns={columns} data={adminRequests} />
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}
