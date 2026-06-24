import { useState } from "react";
import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Upload, FileText, BookOpen, Search, Trash2, Download, Plus, Filter } from "lucide-react";
import { motion } from "framer-motion";

const questions = [
  { id: "QB001", course: "Organic Chemistry II", type: "MCQ", difficulty: "Hard", topic: "Reaction Mechanisms", date: "2024-03-15", count: 25 },
  { id: "QB002", course: "Physics Lab III", type: "Essay", difficulty: "Medium", topic: "Wave Optics", date: "2024-03-10", count: 10 },
  { id: "QB003", course: "Mathematical Analysis", type: "MCQ", difficulty: "Medium", topic: "Integration", date: "2024-03-08", count: 40 },
  { id: "QB004", course: "Organic Chemistry II", type: "Problem", difficulty: "Hard", topic: "Stereochemistry", date: "2024-03-01", count: 15 },
  { id: "QB005", course: "Computer Science Intro", type: "MCQ", difficulty: "Easy", topic: "Data Types", date: "2024-02-25", count: 30 },
];

const difficultyColors: Record<string, string> = {
  Easy: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800",
  Medium: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800",
  Hard: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800",
};

export default function FacultyQuestionBank() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const filtered = questions.filter(q =>
    q.course.toLowerCase().includes(search.toLowerCase()) ||
    q.topic.toLowerCase().includes(search.toLowerCase())
  );

  const totalQuestions = questions.reduce((sum, q) => sum + q.count, 0);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Question Bank</h2>
            <p className="text-muted-foreground text-sm">Upload and manage exam question repositories.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-upload"><Upload className="w-4 h-4 mr-2" /> Upload Questions</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>Upload Question Document</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <Label>Course</Label>
                  <Select>
                    <SelectTrigger data-testid="select-course" className="h-9"><SelectValue placeholder="Select course" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="org-chem">Organic Chemistry II</SelectItem>
                      <SelectItem value="phys-lab">Physics Lab III</SelectItem>
                      <SelectItem value="math">Mathematical Analysis</SelectItem>
                      <SelectItem value="cs">Computer Science Intro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Question Type</Label>
                  <Select>
                    <SelectTrigger data-testid="select-type" className="h-9"><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mcq">Multiple Choice (MCQ)</SelectItem>
                      <SelectItem value="essay">Essay</SelectItem>
                      <SelectItem value="problem">Problem Solving</SelectItem>
                      <SelectItem value="true-false">True / False</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Difficulty</Label>
                  <Select>
                    <SelectTrigger data-testid="select-difficulty" className="h-9"><SelectValue placeholder="Select difficulty" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${dragOver ? "border-primary bg-primary/5" : "border-border"}`}
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={() => setDragOver(false)}
                  data-testid="dropzone"
                >
                  <Upload className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm font-medium">Drop file here or click to browse</p>
                  <p className="text-xs text-muted-foreground mt-1">Supported: .pdf, .docx — max 20MB</p>
                  <Button variant="outline" size="sm" className="mt-3" data-testid="button-browse">Browse</Button>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button data-testid="button-submit" onClick={() => setOpen(false)}>Upload</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard title="Total Questions" value={String(totalQuestions)} icon={<FileText className="w-5 h-5" />} color="blue" trend="Across all courses" />
          <StatCard title="Question Sets" value={String(questions.length)} icon={<BookOpen className="w-5 h-5" />} color="purple" />
          <StatCard title="Courses Covered" value="4" icon={<Plus className="w-5 h-5" />} color="indigo" />
        </div>

        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input data-testid="input-search" placeholder="Search by course or topic…" value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-9" />
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map((q, i) => (
            <motion.div key={q.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <Card className="hover:shadow-md transition-all hover:border-primary/30" data-testid={`card-qb-${q.id}`}>
                <CardContent className="flex items-center justify-between py-4 px-5">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-semibold text-sm">{q.topic}</span>
                        <Badge variant="outline" className="text-xs">{q.type}</Badge>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${difficultyColors[q.difficulty]}`}>
                          {q.difficulty}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">{q.course} · {q.count} questions · Added {q.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                    <Button size="sm" variant="outline" className="h-8" data-testid={`button-download-${q.id}`}>
                      <Download className="w-3.5 h-3.5 mr-1" /> Download
                    </Button>
                    <Button size="sm" variant="ghost" className="h-8 text-muted-foreground hover:text-destructive" data-testid={`button-delete-${q.id}`}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <FileText className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p>No question sets found.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
