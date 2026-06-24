import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatCard } from "@/components/StatCard";
import { CheckCircle2, XCircle, Clock, Search, Loader2, FileText, AlertTriangle, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

const typeIcons: Record<string, any> = {
  request: FileText,
  complaint: AlertTriangle,
  reservation: Calendar,
};

const typeColors: Record<string, string> = {
  request: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  complaint: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  reservation: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  under_review: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  resolved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  closed: "bg-gray-100 text-gray-800 dark:bg-gray-800/30 dark:text-gray-400",
  confirmed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

type TabFilter = "all" | "request" | "complaint" | "reservation";

export default function AdminApprovals() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<TabFilter>("all");
  const queryClient = useQueryClient();

  const { data: approvals = [], isLoading, isError } = useQuery({
    queryKey: ['admin-approvals'],
    queryFn: () => apiClient.get('/api/admin/approvals'),
  });

  const updateRequestStatus = useMutation({
    mutationFn: ({ id, status }: { id: number, status: string }) =>
      apiClient.patch(`/api/requests/${id}/status`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-approvals'] }),
  });

  const updateComplaintStatus = useMutation({
    mutationFn: ({ id, status }: { id: number, status: string }) =>
      apiClient.patch(`/api/complaints/${id}/status`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-approvals'] }),
  });

  const updateReservationStatus = useMutation({
    mutationFn: ({ id, status }: { id: number, status: string }) =>
      apiClient.patch(`/api/reservations/${id}/status`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-approvals'] }),
  });

  const handleApprove = (item: any) => {
    if (item.itemType === 'request') updateRequestStatus.mutate({ id: item.id, status: 'approved' });
    else if (item.itemType === 'complaint') updateComplaintStatus.mutate({ id: item.id, status: 'resolved' });
    else if (item.itemType === 'reservation') updateReservationStatus.mutate({ id: item.id, status: 'confirmed' });
  };

  const handleReject = (item: any) => {
    if (item.itemType === 'request') updateRequestStatus.mutate({ id: item.id, status: 'rejected' });
    else if (item.itemType === 'complaint') updateComplaintStatus.mutate({ id: item.id, status: 'closed' });
    else if (item.itemType === 'reservation') updateReservationStatus.mutate({ id: item.id, status: 'cancelled' });
  };

  const isPending = (item: any) => item.status === 'pending';
  const isMutating = updateRequestStatus.isPending || updateComplaintStatus.isPending || updateReservationStatus.isPending;

  const filtered = approvals.filter((a: any) => {
    const matchesTab = activeTab === "all" || a.itemType === activeTab;
    const matchesSearch = (a.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (a.userName || "").toLowerCase().includes(search.toLowerCase()) ||
      (a.description || "").toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const pendingCount = approvals.filter((a: any) => isPending(a)).length;
  const approvedCount = approvals.filter((a: any) => ['approved', 'confirmed', 'resolved'].includes(a.status)).length;
  const rejectedCount = approvals.filter((a: any) => ['rejected', 'cancelled', 'closed'].includes(a.status)).length;

  const tabs: { key: TabFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: approvals.length },
    { key: "request", label: "Requests", count: approvals.filter((a: any) => a.itemType === "request").length },
    { key: "complaint", label: "Complaints", count: approvals.filter((a: any) => a.itemType === "complaint").length },
    { key: "reservation", label: "Reservations", count: approvals.filter((a: any) => a.itemType === "reservation").length },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Approvals Management</h2>
          <p className="text-muted-foreground">Review and process pending approval requests, complaints, and reservations.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <StatCard title="Pending" value={String(pendingCount)} icon={<Clock className="w-5 h-5" />} trend="Awaiting action" color="amber" />
          <StatCard title="Approved / Resolved" value={String(approvedCount)} icon={<CheckCircle2 className="w-5 h-5" />} trend="This cycle" color="green" trendDir="up" />
          <StatCard title="Rejected / Closed" value={String(rejectedCount)} icon={<XCircle className="w-5 h-5" />} trend="This cycle" color="red" />
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
            <div className="flex gap-1 mt-3">
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    activeTab === tab.key
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/50 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
            ) : isError ? (
              <div className="text-center py-8 text-destructive">Failed to load approvals</div>
            ) : (
              <div className="space-y-2">
                <AnimatePresence>
                  {filtered.map((item: any, i: number) => {
                    const TypeIcon = typeIcons[item.itemType] || FileText;
                    return (
                      <motion.div
                        key={`${item.itemType}-${item.id}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ delay: i * 0.03 }}
                        className="flex items-center justify-between p-4 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors"
                        data-testid={`card-approval-${item.itemType}-${item.id}`}
                      >
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <TypeIcon className="w-4 h-4 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <Badge variant="outline" className={`text-[10px] px-1.5 py-0 capitalize ${typeColors[item.itemType]}`}>
                                {item.itemType}
                              </Badge>
                              <p className="font-medium text-sm truncate">{item.title}</p>
                            </div>
                            <p className="text-xs text-muted-foreground truncate">
                              {item.userName || `User #${item.userId}`}
                              {item.description ? ` — ${item.description}` : ""}
                              {item.createdAt ? ` • ${new Date(item.createdAt).toLocaleDateString()}` : ""}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                          <Badge variant="outline" className={`capitalize text-xs ${statusColors[item.status] || ''}`}>
                            {(item.status || "").replace(/_/g, " ")}
                          </Badge>
                          {isPending(item) && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-green-600 border-green-200 hover:bg-green-50 dark:hover:bg-green-950"
                                disabled={isMutating}
                                onClick={() => handleApprove(item)}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-destructive border-destructive/20 hover:bg-destructive/5"
                                disabled={isMutating}
                                onClick={() => handleReject(item)}
                              >
                                <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
                              </Button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                {filtered.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground text-sm">No matching items found.</div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
