import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, CheckCircle2, Clock, AlertCircle, Loader2, Send, Archive, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

const statusConfig: Record<string, { color: string; icon: any }> = {
  "published": { color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", icon: CheckCircle2 },
  "draft": { color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400", icon: Clock },
  "archived": { color: "bg-gray-100 text-gray-800 dark:bg-gray-800/30 dark:text-gray-400", icon: AlertCircle },
};

type StatusFilter = "all" | "draft" | "published" | "archived";

export default function AdminDecisions() {
  const [open, setOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<StatusFilter>("all");
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [implementationDate, setImplementationDate] = useState("");

  const queryClient = useQueryClient();

  const { data: decisions = [], isLoading, isError, error } = useQuery({
    queryKey: ['decisions'],
    queryFn: () => apiClient.get('/api/decisions'),
  });

  const createMutation = useMutation({
    mutationFn: (newDec: any) => apiClient.post('/api/decisions', newDec),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['decisions'] });
      setOpen(false);
      setTitle("");
      setDescription("");
      setImplementationDate("");
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiClient.patch(`/api/decisions/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['decisions'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/api/decisions/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['decisions'] });
      setDeleteOpen(false);
      setDeleteTarget(null);
    }
  });

  const filtered = activeTab === "all"
    ? decisions
    : decisions.filter((d: any) => d.status === activeTab);

  const tabs: { key: StatusFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: decisions.length },
    { key: "draft", label: "Draft", count: decisions.filter((d: any) => d.status === "draft").length },
    { key: "published", label: "Published", count: decisions.filter((d: any) => d.status === "published").length },
    { key: "archived", label: "Archived", count: decisions.filter((d: any) => d.status === "archived").length },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Decision Management</h2>
            <p className="text-muted-foreground">Issue and track official faculty decisions.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-decision"><Plus className="w-4 h-4 mr-2" /> New Decision</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Issue New Decision</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                {createMutation.isError && (
                  <div className="p-3 bg-destructive/10 text-destructive text-sm rounded flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    {createMutation.error?.message}
                  </div>
                )}
                <div className="space-y-1">
                  <Label>Decision Title</Label>
                  <Input value={title} onChange={e => setTitle(e.target.value)} data-testid="input-title" placeholder="Enter decision title..." />
                </div>
                <div className="space-y-1">
                  <Label>Description</Label>
                  <Textarea value={description} onChange={e => setDescription(e.target.value)} data-testid="textarea-description" placeholder="Full description of the decision..." rows={3} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Issued By</Label>
                    <Input disabled value="Admin (Current User)" data-testid="input-issued-by" />
                  </div>
                  <div className="space-y-1">
                    <Label>Implementation Date</Label>
                    <Input value={implementationDate} onChange={e => setImplementationDate(e.target.value)} data-testid="input-impl-date" type="date" />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setOpen(false)} disabled={createMutation.isPending}>Cancel</Button>
                  <Button 
                    data-testid="button-submit" 
                    disabled={createMutation.isPending || !title}
                    onClick={() => createMutation.mutate({ title, description, implementationDate })}
                  >
                    {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Issue Decision
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Status Tabs */}
        <div className="flex gap-1">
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

        <div className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
          ) : isError ? (
            <div className="text-center py-8 text-destructive">Error: {error?.message}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No decisions found.</div>
          ) : (
            filtered.map((decision: any, i: number) => {
              const config = statusConfig[decision.status] || statusConfig["draft"];
              const Icon = config.icon;
              return (
                <motion.div
                  key={decision.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card data-testid={`card-decision-${decision.id}`} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-5 pb-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-sm">{decision.title}</h3>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{decision.description}</p>
                          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                            <span className="font-mono">D{decision.id}</span>
                            <span>•</span>
                            <span>Issued: {new Date(decision.createdAt).toLocaleDateString()}</span>
                            {decision.implementationDate && (
                              <>
                                <span>•</span>
                                <span>Implementation: {new Date(decision.implementationDate).toLocaleDateString()}</span>
                              </>
                            )}
                            <span>•</span>
                            <span>By User ID: {decision.issuedBy}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${config.color}`}>
                            <Icon className="w-3 h-3" />
                            {decision.status}
                          </span>
                          {decision.status === "draft" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-green-600 border-green-200 hover:bg-green-50 dark:hover:bg-green-950 h-8"
                              disabled={updateStatusMutation.isPending}
                              onClick={() => updateStatusMutation.mutate({ id: decision.id, status: 'published' })}
                            >
                              <Send className="w-3.5 h-3.5 mr-1" /> Publish
                            </Button>
                          )}
                          {decision.status === "published" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-gray-600 border-gray-200 hover:bg-gray-50 dark:hover:bg-gray-950 h-8"
                              disabled={updateStatusMutation.isPending}
                              onClick={() => updateStatusMutation.mutate({ id: decision.id, status: 'archived' })}
                            >
                              <Archive className="w-3.5 h-3.5 mr-1" /> Archive
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive h-8 w-8 p-0"
                            onClick={() => { setDeleteTarget(decision); setDeleteOpen(true); }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Decision</DialogTitle>
              <DialogDescription>
                Are you sure you want to permanently delete "{deleteTarget?.title}"? This cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
              <Button
                variant="destructive"
                disabled={deleteMutation.isPending}
                onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              >
                {deleteMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
