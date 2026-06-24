import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { mockData } from "@/data/mockData";

const statusConfig: Record<string, { color: string; icon: any }> = {
  "Implemented": { color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", icon: CheckCircle2 },
  "In Progress": { color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400", icon: Clock },
  "Pending": { color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400", icon: AlertCircle },
};

export default function AdminDecisions() {
  const [open, setOpen] = useState(false);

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
                <div className="space-y-1">
                  <Label>Decision Title</Label>
                  <Input data-testid="input-title" placeholder="Enter decision title..." />
                </div>
                <div className="space-y-1">
                  <Label>Description</Label>
                  <Textarea data-testid="textarea-description" placeholder="Full description of the decision..." rows={3} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Issued By</Label>
                    <Input data-testid="input-issued-by" placeholder="Issuing authority" />
                  </div>
                  <div className="space-y-1">
                    <Label>Implementation Date</Label>
                    <Input data-testid="input-impl-date" type="date" />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button data-testid="button-submit" onClick={() => setOpen(false)}>Issue Decision</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-4">
          {mockData.decisions.map((decision, i) => {
            const config = statusConfig[decision.status] || statusConfig["Pending"];
            const Icon = config.icon;
            return (
              <motion.div
                key={decision.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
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
                          <span className="font-mono">{decision.id}</span>
                          <span>•</span>
                          <span>Issued: {decision.date}</span>
                          <span>•</span>
                          <span>Implementation: {decision.implementationDate}</span>
                          <span>•</span>
                          <span>By: {decision.issuedBy}</span>
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
                          <Icon className="w-3 h-3" />
                          {decision.status}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
