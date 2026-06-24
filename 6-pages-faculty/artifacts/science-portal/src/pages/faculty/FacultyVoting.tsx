import { useState } from "react";
import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, XCircle, Clock, Vote, Lock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { mockData } from "@/data/mockData";

export default function FacultyVoting() {
  const [votes, setVotes] = useState(mockData.votingItems);
  const [myVotes, setMyVotes] = useState<Record<string, "for" | "against">>({});

  const castVote = (id: string, choice: "for" | "against") => {
    if (myVotes[id]) return;
    setMyVotes(prev => ({ ...prev, [id]: choice }));
    setVotes(prev => prev.map(v => v.id === id
      ? { ...v, votesFor: choice === "for" ? v.votesFor + 1 : v.votesFor, votesAgainst: choice === "against" ? v.votesAgainst + 1 : v.votesAgainst }
      : v
    ));
  };

  const open = votes.filter(v => v.status === "Open").length;
  const closed = votes.filter(v => v.status === "Closed").length;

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
          <StatCard title="Your Votes Cast" value={String(Object.keys(myVotes).length)} icon={<CheckCircle2 className="w-5 h-5" />} color="green" />
        </div>

        <div className="grid gap-4">
          {votes.map((vote, i) => {
            const total = vote.votesFor + vote.votesAgainst;
            const forPct = total > 0 ? Math.round((vote.votesFor / total) * 100) : 0;
            const againstPct = total > 0 ? Math.round((vote.votesAgainst / total) * 100) : 0;
            const isClosed = vote.status === "Closed";
            const myVote = myVotes[vote.id];
            const participated = !!myVote;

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
                          <Badge variant="outline" className="font-mono text-xs">{vote.id}</Badge>
                          {participated && (
                            <Badge variant="outline" className={`text-xs ${myVote === "for" ? "border-emerald-200 text-emerald-700 dark:text-emerald-400" : "border-red-200 text-red-700 dark:text-red-400"}`}>
                              You voted: {myVote === "for" ? "Approved" : "Rejected"}
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-base leading-snug">{vote.title}</CardTitle>
                        <CardDescription className="mt-1">{vote.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Deadline: {vote.deadline}</span>
                      <span>·</span>
                      <span>{vote.totalVoters} eligible voters</span>
                    </div>

                    <div className="space-y-2.5">
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve ({vote.votesFor} votes)
                          </span>
                          <span className="font-semibold">{forPct}%</span>
                        </div>
                        <Progress value={forPct} className="h-2.5 [&>div]:bg-emerald-500" />
                      </div>
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="flex items-center gap-1.5 font-medium text-red-600 dark:text-red-400">
                            <XCircle className="w-3.5 h-3.5" /> Reject ({vote.votesAgainst} votes)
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
                            onClick={() => castVote(vote.id, "for")}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 border-red-200 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/30"
                            data-testid={`button-reject-${vote.id}`}
                            onClick={() => castVote(vote.id, "against")}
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
          })}
        </div>
      </div>
    </Layout>
  );
}
