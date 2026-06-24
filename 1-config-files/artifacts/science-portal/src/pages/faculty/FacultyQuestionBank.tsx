import { useState, useRef } from "react";
import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Upload, FileText, BookOpen, Search, Trash2, Download, Plus, AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";

const difficultyColors: Record<string, string> = {
  easy: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800",
  medium: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800",
  hard: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800",
};

export default function FacultyQuestionBank() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const [course, setCourse] = useState("");
  const [questionType, setQuestionType] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [questionText, setQuestionText] = useState("");

  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const { data: questions = [], isLoading, isError, error } = useQuery({
    queryKey: ['question-bank'],
    queryFn: () => apiClient.get('/api/question-bank'),
  });

  const createMutation = useMutation({
    mutationFn: (newQ: any) => apiClient.post('/api/question-bank', newQ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['question-bank'] });
      setOpen(false);
      setCourse("");
      setQuestionType("");
      setDifficulty("");
      setQuestionText("");
      toast({ title: "Success", description: "Question created successfully" });
    }
  });

  const bulkUploadMutation = useMutation({
    mutationFn: (questions: any[]) => apiClient.post('/api/question-bank/bulk', questions),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['question-bank'] });
      setOpen(false);
      toast({ title: "Success", description: `Uploaded successfully` });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message || "Failed to bulk upload questions", variant: "destructive" });
    }
  });

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        const questionsArray = Array.isArray(json) ? json : [json];
        bulkUploadMutation.mutate(questionsArray);
      } catch (err) {
        toast({ title: "Error", description: "Invalid JSON format", variant: "destructive" });
      }
    };
    reader.readAsText(file);
  };

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/api/question-bank/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['question-bank'] });
    }
  });

  const filtered = questions.filter((q: any) =>
    q.subject.toLowerCase().includes(search.toLowerCase()) ||
    q.questionText.toLowerCase().includes(search.toLowerCase())
  );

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
                {(createMutation.isError || bulkUploadMutation.isError) && (
                  <div className="p-3 bg-destructive/10 text-destructive text-sm rounded flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    {createMutation.error?.message || bulkUploadMutation.error?.message}
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label>Course / Subject</Label>
                  <Input value={course} onChange={e => setCourse(e.target.value)} placeholder="e.g. Organic Chemistry II" />
                </div>
                <div className="space-y-1.5">
                  <Label>Question Type</Label>
                  <Select value={questionType} onValueChange={setQuestionType}>
                    <SelectTrigger data-testid="select-type" className="h-9"><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mcq">Multiple Choice (MCQ)</SelectItem>
                      <SelectItem value="essay">Essay</SelectItem>
                      <SelectItem value="true_false">True / False</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Difficulty</Label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger data-testid="select-difficulty" className="h-9"><SelectValue placeholder="Select difficulty" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Question Text</Label>
                  <Input value={questionText} onChange={e => setQuestionText(e.target.value)} placeholder="Type the question..." />
                </div>
                <div
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${dragOver ? "border-primary bg-primary/5" : "border-border"} cursor-pointer relative overflow-hidden`}
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={e => {
                    e.preventDefault();
                    setDragOver(false);
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      handleFileUpload(e.dataTransfer.files[0]);
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="dropzone"
                >
                  <input
                    type="file"
                    accept=".json"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileUpload(e.target.files[0]);
                      }
                    }}
                  />
                  {bulkUploadMutation.isPending ? (
                    <div className="flex flex-col items-center justify-center">
                      <Loader2 className="w-8 h-8 mx-auto mb-3 text-muted-foreground animate-spin" />
                      <p className="text-sm font-medium">Uploading...</p>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 mx-auto mb-3 text-muted-foreground pointer-events-none" />
                      <p className="text-sm font-medium pointer-events-none">Or drop file here to bulk upload</p>
                      <p className="text-xs text-muted-foreground mt-1 pointer-events-none">Supported: .json</p>
                      <Button variant="outline" size="sm" className="mt-3 pointer-events-none" data-testid="button-browse">Browse JSON File</Button>
                    </>
                  )}
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setOpen(false)} disabled={createMutation.isPending}>Cancel</Button>
                  <Button 
                    data-testid="button-submit" 
                    disabled={createMutation.isPending || !course || !questionType || !questionText}
                    onClick={() => createMutation.mutate({ subject: course, questionType, difficulty: difficulty || 'medium', questionText })}
                  >
                    {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Upload
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard title="Total Questions" value={String(questions.length)} icon={<FileText className="w-5 h-5" />} color="blue" trend="Across all courses" />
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
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
          ) : isError ? (
            <div className="text-center py-8 text-destructive">Error: {error?.message}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <FileText className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p>No questions found.</p>
            </div>
          ) : (
            filtered.map((q: any, i: number) => (
              <motion.div key={q.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                <Card className="hover:shadow-md transition-all hover:border-primary/30" data-testid={`card-qb-${q.id}`}>
                  <CardContent className="flex items-center justify-between py-4 px-5">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-semibold text-sm">{q.subject}</span>
                          <Badge variant="outline" className="text-xs uppercase">{q.questionType}</Badge>
                          {q.difficulty && (
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold capitalize border ${difficultyColors[q.difficulty] || ''}`}>
                              {q.difficulty}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate max-w-lg">{q.questionText}</p>
                        <p className="text-xs text-muted-foreground mt-1">Added {new Date(q.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                      <Button size="sm" variant="ghost" className="h-8 text-muted-foreground hover:text-destructive" data-testid={`button-delete-${q.id}`} onClick={() => deleteMutation.mutate(q.id)} disabled={deleteMutation.isPending}>
                        {deleteMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}
