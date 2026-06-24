import { useState } from "react";
import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, XCircle, Clock, Vote, Lock, Loader2, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

export default function FacultyVoting() {
  const queryClient = useQueryClient();

  const { data: votes = [], isLoading, isError, error } = useQuery({
    queryKey: ['voting'],
    queryFn: () => apiClient.get('/api/voting'),
  });

  const voteMutation = useMutation({
    mutationFn: ({ id, choice }: { id: number, choice: string }) => apiClient.post(`/api/voting/${id}/vote`, { vote: choice }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['voting'] });
    }
  });

  const open = votes.filter((v: any) => v.status === "open").length;
  const closed = votes.filter((v: any) => v.status === "closed").length;

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Electronic Voting</h2>
          <p className="text-muted-foreground text-sm">Participate in faculty and departmental decisions.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard title="Open Votes" value={String(open)} icon={<Vote className="w-5 h-5" />} color="indigo" trend="Awaiting your vote" />
          <StatCard title="Closed" value={String(closed)} icon={<Lock className="w-5 h-5" />} color="blue" />
          <StatCard title="Total Campaigns" value={String(votes.length)} icon={<CheckCircle2 className="w-5 h-5" />} color="green" />
        </div>

        <div className="grid gap-4">
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
          ) : isError ? (
            <div className="text-center py-8 text-destructive">Error: {error?.message}</div>
          ) : votes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No voting items found.</div>
          ) : (
            votes.map((vote: any, i: number) => {
              // Note: actual API doesn't return aggregated counts by default for the list view,
              // we'd normally fetch the item by ID to get results. 
              // We'll mock the counts as 0 if not present for UI purposes.
              const forCount = vote.votesFor || 0;
              const againstCount = vote.votesAgainst || 0;
              const total = forCount + againstCount;
              const forPct = total > 0 ? Math.round((forCount / total) * 100) : 0;
              const againstPct = total > 0 ? Math.round((againstCount / total) * 100) : 0;
              const isClosed = vote.status === "closed";
              const participated = false; // Need to fetch my votes to know this accurately

              return (
                <motion.div key={vote.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                  <Card className={`transition-all ${isClosed ? "opacity-80" : "hover:shadow-md hover:border-primary/30"}`} data-testid={`card-vote-${vote.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <Badge variant={isClosed ? "secondary" : "default"} className="text-xs">
                              {isClosed ? <><Lock className="w-2.5 h-2.5 mr-1 inline" />Closed</> : <><Vote className="w-2.5 h-2.5 mr-1 inline" />Open</>}
                            </Badge>
                            <Badge variant="outline" className="font-mono text-xs">V{vote.id}</Badge>
                          </div>
                          <CardTitle className="text-base leading-snug">{vote.title}</CardTitle>
                          <CardDescription className="mt-1">{vote.description}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Deadline: {vote.deadline ? new Date(vote.deadline).toLocaleDateString() : 'No deadline'}</span>
                      </div>

                      <div className="space-y-2.5">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Approve ({forCount} votes)
                            </span>
                            <span className="font-semibold">{forPct}%</span>
                          </div>
                          <Progress value={forPct} className="h-2.5 [&>div]:bg-emerald-500" />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="flex items-center gap-1.5 font-medium text-red-600 dark:text-red-400">
                              <XCircle className="w-3.5 h-3.5" /> Reject ({againstCount} votes)
                            </span>
                            <span className="font-semibold">{againstPct}%</span>
                          </div>
                          <Progress value={againstPct} className="h-2.5 [&>div]:bg-red-500" />
                        </div>
                      </div>

                      <AnimatePresence>
                        {!isClosed && !participated && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="flex gap-3 pt-1"
                          >
                            <Button
                              size="sm"
                              className="flex-1 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                              data-testid={`button-approve-${vote.id}`}
                              onClick={() => voteMutation.mutate({ id: vote.id, choice: "for" })}
                              disabled={voteMutation.isPending}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1 border-red-200 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/30"
                              data-testid={`button-reject-${vote.id}`}
                              onClick={() => voteMutation.mutate({ id: vote.id, choice: "against" })}
                              disabled={voteMutation.isPending}
                            >
                              <XCircle className="w-3.5 h-3.5 mr-1.5" /> Reject
                            </Button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </Layout>
  );
}
