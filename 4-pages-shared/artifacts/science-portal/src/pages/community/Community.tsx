import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/StatusBadge";
import { mockData } from "@/data/mockData";
import { BookOpen, Users, FlaskConical, Calendar, Clock, UserCheck, Plus, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

const consultations = [
  { id: "CON001", topic: "Career Guidance in Chemistry", advisor: "Dr. Sara Ibrahim", status: "Scheduled", date: "2024-04-02" },
  { id: "CON002", topic: "Research Methodology", advisor: "Dr. Ahmed Farouk", status: "Pending", date: "2024-04-05" },
  { id: "CON003", topic: "Graduate School Applications", advisor: "Dr. Nadia Khalil", status: "Completed", date: "2024-03-20" },
];

const labReservations = [
  { id: "ELR001", lab: "Analytical Chemistry Lab", requester: "Nile Research Center", date: "2024-04-10", purpose: "Water Quality Analysis", status: "Confirmed" },
  { id: "ELR002", lab: "Microbiology Lab", requester: "Ministry of Health", date: "2024-04-15", purpose: "Food Safety Testing", status: "Pending" },
  { id: "ELR003", lab: "Physics Testing Lab", requester: "Engineering Co.", date: "2024-04-08", purpose: "Material Strength Testing", status: "Confirmed" },
];

export default function Community() {
  const [courseOpen, setCourseOpen] = useState(false);
  const [consultOpen, setConsultOpen] = useState(false);
  const [labOpen, setLabOpen] = useState(false);

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Community Services</h2>
          <p className="text-muted-foreground">Training courses, academic consultations, and laboratory services for the community.</p>
        </div>

        <Tabs defaultValue="courses">
          <TabsList className="grid w-full max-w-lg grid-cols-3">
            <TabsTrigger value="courses" data-testid="tab-courses">Training Courses</TabsTrigger>
            <TabsTrigger value="consultation" data-testid="tab-consultation">Consultations</TabsTrigger>
            <TabsTrigger value="labs" data-testid="tab-labs">Lab Services</TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Available Courses</h3>
              <Dialog open={courseOpen} onOpenChange={setCourseOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" data-testid="button-register-course"><Plus className="w-4 h-4 mr-2" /> Register</Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader><DialogTitle>Course Registration</DialogTitle></DialogHeader>
                  <div className="space-y-4 pt-2">
                    <div className="space-y-1">
                      <Label>Select Course</Label>
                      <Select>
                        <SelectTrigger data-testid="select-course"><SelectValue placeholder="Choose a course" /></SelectTrigger>
                        <SelectContent>
                          {mockData.trainings.map(t => <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label>Full Name</Label>
                        <Input data-testid="input-name" placeholder="Your name" />
                      </div>
                      <div className="space-y-1">
                        <Label>Email</Label>
                        <Input data-testid="input-email" type="email" placeholder="your@email.com" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label>Phone</Label>
                      <Input data-testid="input-phone" placeholder="+20 ..." />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <Button variant="outline" onClick={() => setCourseOpen(false)}>Cancel</Button>
                      <Button data-testid="button-submit" onClick={() => setCourseOpen(false)}>Register</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {mockData.trainings.map((course, i) => {
                const full = course.enrolled >= course.seats;
                return (
                  <motion.div key={course.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                    <Card data-testid={`card-course-${course.id}`} className="flex flex-col h-full">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                          <Badge variant={course.category === "AI Courses" ? "default" : "secondary"} className="text-xs mb-2">{course.category}</Badge>
                          <Badge variant="outline" className="text-xs">{course.level}</Badge>
                        </div>
                        <CardTitle className="text-sm leading-tight">{course.title}</CardTitle>
                        <CardDescription className="text-xs">{course.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="flex-1 space-y-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2"><UserCheck className="w-3.5 h-3.5" /><span>{course.instructor}</span></div>
                        <div className="flex items-center gap-2"><Clock className="w-3.5 h-3.5" /><span>{course.duration}</span></div>
                        <div className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /><span>Starts {course.startDate}</span></div>
                        <div className="mt-2">
                          <div className="flex justify-between text-xs mb-1">
                            <span>Enrollment</span>
                            <span>{course.enrolled}/{course.seats}</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                            <div className="h-full rounded-full bg-primary" style={{ width: `${(course.enrolled / course.seats) * 100}%` }} />
                          </div>
                        </div>
                      </CardContent>
                      <CardFooter className="pt-3">
                        <Button size="sm" className="w-full" disabled={full} data-testid={`button-enroll-${course.id}`}>
                          {full ? "Course Full" : "Enroll Now"}
                        </Button>
                      </CardFooter>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="consultation" className="mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Academic Consultation</h3>
              <Dialog open={consultOpen} onOpenChange={setConsultOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" data-testid="button-request-consultation"><Plus className="w-4 h-4 mr-2" /> Request</Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader><DialogTitle>Request Academic Consultation</DialogTitle></DialogHeader>
                  <div className="space-y-4 pt-2">
                    <div className="space-y-1">
                      <Label>Topic</Label>
                      <Input data-testid="input-topic" placeholder="What do you need guidance on?" />
                    </div>
                    <div className="space-y-1">
                      <Label>Preferred Advisor</Label>
                      <Select>
                        <SelectTrigger data-testid="select-advisor"><SelectValue placeholder="Select advisor" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sara">Dr. Sara Ibrahim — Chemistry</SelectItem>
                          <SelectItem value="ahmed">Dr. Ahmed Farouk — Physics</SelectItem>
                          <SelectItem value="nadia">Dr. Nadia Khalil — Mathematics</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label>Preferred Date</Label>
                      <Input data-testid="input-date" type="date" />
                    </div>
                    <div className="space-y-1">
                      <Label>Additional Notes</Label>
                      <Textarea data-testid="textarea-notes" placeholder="Briefly describe your situation..." rows={3} />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <Button variant="outline" onClick={() => setConsultOpen(false)}>Cancel</Button>
                      <Button data-testid="button-submit" onClick={() => setConsultOpen(false)}>Submit Request</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-3">
              {consultations.map((c, i) => (
                <motion.div key={c.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
                  <Card data-testid={`card-consultation-${c.id}`}>
                    <CardContent className="flex items-center justify-between py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <BookOpen className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{c.topic}</p>
                          <p className="text-xs text-muted-foreground">{c.advisor} • {c.date}</p>
                        </div>
                      </div>
                      <StatusBadge status={c.status} />
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="labs" className="mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">External Laboratory Services</h3>
              <Dialog open={labOpen} onOpenChange={setLabOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" data-testid="button-reserve-lab"><Plus className="w-4 h-4 mr-2" /> Reserve Lab</Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader><DialogTitle>External Lab Reservation</DialogTitle></DialogHeader>
                  <div className="space-y-4 pt-2">
                    <div className="space-y-1">
                      <Label>Laboratory</Label>
                      <Select>
                        <SelectTrigger data-testid="select-lab"><SelectValue placeholder="Select lab" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="chem">Analytical Chemistry Lab</SelectItem>
                          <SelectItem value="bio">Microbiology Lab</SelectItem>
                          <SelectItem value="phys">Physics Testing Lab</SelectItem>
                          <SelectItem value="env">Environmental Analysis Lab</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label>Organization Name</Label>
                      <Input data-testid="input-org" placeholder="Your organization" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label>Date</Label>
                        <Input data-testid="input-date" type="date" />
                      </div>
                      <div className="space-y-1">
                        <Label>Duration (days)</Label>
                        <Input data-testid="input-duration" type="number" min={1} max={30} defaultValue={1} />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label>Purpose</Label>
                      <Textarea data-testid="textarea-purpose" placeholder="Describe the research/testing purpose..." rows={3} />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <Button variant="outline" onClick={() => setLabOpen(false)}>Cancel</Button>
                      <Button data-testid="button-submit" onClick={() => setLabOpen(false)}>Submit Request</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-3 font-medium text-muted-foreground">ID</th>
                    <th className="text-left py-2 px-3 font-medium text-muted-foreground">Laboratory</th>
                    <th className="text-left py-2 px-3 font-medium text-muted-foreground">Requester</th>
                    <th className="text-left py-2 px-3 font-medium text-muted-foreground">Date</th>
                    <th className="text-left py-2 px-3 font-medium text-muted-foreground">Purpose</th>
                    <th className="text-left py-2 px-3 font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {labReservations.map((r, i) => (
                    <motion.tr key={r.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.07 }} data-testid={`row-lab-${r.id}`}>
                      <td className="py-3 px-3 font-mono text-xs">{r.id}</td>
                      <td className="py-3 px-3 font-medium">{r.lab}</td>
                      <td className="py-3 px-3 text-muted-foreground">{r.requester}</td>
                      <td className="py-3 px-3 text-muted-foreground">{r.date}</td>
                      <td className="py-3 px-3 text-muted-foreground">{r.purpose}</td>
                      <td className="py-3 px-3"><StatusBadge status={r.status} /></td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
