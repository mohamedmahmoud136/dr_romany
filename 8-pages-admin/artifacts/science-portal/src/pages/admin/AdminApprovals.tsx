import { useState } from "react";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { StatCard } from "@/components/StatCard";
import { CheckCircle2, XCircle, Clock, Search, Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { mockData } from "@/data/mockData";

export default function AdminApprovals() {
  const [approvals, setApprovals] = useState(mockData.approvals);
  const [search, setSearch] = useState("");

  const handle = (id: string, action: "Approved" | "Rejected") => {
    setApprovals(prev => prev.map(a => a.id === id ? { ...a, status: action } : a));
  };

  const filtered = approvals.filter(a =>
    a.requester.toLowerCase().includes(search.toLowerCase()) ||
    a.type.toLowerCase().includes(search.toLowerCase())
  );

  const pending = approvals.filter(a => a.status === "Pending").length;
  const approved = approvals.filter(a => a.status === "Approved").length;
  const rejected = approvals.filter(a => a.status === "Rejected").length;

  const priorityColor: Record<string, string> = { High: "text-destructive", Normal: "text-foreground", Low: "text-muted-foreground" };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Approvals Management</h2>
          <p className="text-muted-foreground">Review and process pending approval requests.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <StatCard title="Pending Approvals" value={String(pending)} icon={<Clock className="w-5 h-5" />} trend="Awaiting action" color="amber" />
          <StatCard title="Approved" value={String(approved)} icon={<CheckCircle2 className="w-5 h-5" />} trend="This cycle" color="green" trendDir="up" />
          <StatCard title="Rejected" value={String(rejected)} icon={<XCircle className="w-5 h-5" />} trend="This cycle" color="red" />
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Approval Queue</CardTitle>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input
                    data-testid="input-search"
                    className="pl-8 h-8 w-48 text-sm"
                    placeholder="Search..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <AnimatePresence>
                {filtered.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between p-4 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors"
                    data-testid={`card-approval-${item.id}`}
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                        {item.requester.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm">{item.requester}</p>
                        <p className="text-xs text-muted-foreground">{item.type} • {item.submitted}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 ml-4">
                      <span className={`text-xs font-medium ${priorityColor[item.priority]}`}>{item.priority}</span>
                      <StatusBadge status={item.status} />
                      {item.status === "Pending" && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-green-600 border-green-200 hover:bg-green-50 dark:hover:bg-green-950"
                            data-testid={`button-approve-${item.id}`}
                            onClick={() => handle(item.id, "Approved")}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-destructive border-destructive/20 hover:bg-destructive/5"
                            data-testid={`button-reject-${item.id}`}
                            onClick={() => handle(item.id, "Rejected")}
                          >
                            <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {filtered.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-sm">No matching requests found.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
