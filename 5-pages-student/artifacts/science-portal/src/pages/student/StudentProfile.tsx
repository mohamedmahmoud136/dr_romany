import { Layout } from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { GraduationCap, Mail, Phone, BookOpen, Award, Edit2, Camera } from "lucide-react";
import { motion } from "framer-motion";

const courses = [
  { name: "Organic Chemistry II", credits: 3, grade: "A-" },
  { name: "Physics Lab III", credits: 2, grade: "B+" },
  { name: "Mathematical Analysis", credits: 4, grade: "A" },
  { name: "Computer Science Intro", credits: 3, grade: "B" },
];

export default function StudentProfile() {
  const { user } = useAuth();

  return (
    <Layout>
      <div className="space-y-6 max-w-4xl">
        <div className="flex justify-between items-start flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">My Profile</h2>
            <p className="text-muted-foreground text-sm">View and manage your academic profile.</p>
          </div>
          <Button variant="outline" size="sm" data-testid="button-edit-profile">
            <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
          </Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-[hsl(215_56%_22%)] to-[hsl(215_56%_32%)]" />
            <CardContent className="pt-0">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-10 pb-2">
                <div className="relative">
                  <div className="w-20 h-20 rounded-2xl bg-white dark:bg-card border-4 border-background shadow-md flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary">
                      {user?.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <button className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow">
                    <Camera className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex-1 pb-1">
                  <h3 className="text-xl font-bold">{user?.name}</h3>
                  <p className="text-muted-foreground text-sm">{user?.details}</p>
                </div>
                <div className="flex gap-2 flex-wrap pb-1">
                  <Badge>Student</Badge>
                  <Badge variant="secondary">Year 3</Badge>
                  <Badge variant="outline">Chemistry</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid gap-4 md:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-primary" /> Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Full Name</Label>
                  <Input data-testid="input-name" defaultValue={user?.name} className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Student ID</Label>
                  <Input data-testid="input-student-id" defaultValue="20210045" disabled className="h-9 bg-muted/50" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Email</Label>
                  <Input data-testid="input-email" defaultValue="ahmed.hassan@sci.nvu.edu" type="email" className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Phone</Label>
                  <Input data-testid="input-phone" defaultValue="+20 100 123 4567" type="tel" className="h-9" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Award className="w-4 h-4 text-primary" /> Academic Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "GPA", value: "3.80" },
                    { label: "Level", value: "Year 3" },
                    { label: "Attendance", value: "95%" },
                    { label: "Credits", value: "87 / 120" },
                  ].map(item => (
                    <div key={item.label} className="p-3 rounded-xl bg-muted/40 border">
                      <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                      <p className="font-bold text-base">{item.value}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-muted-foreground">Degree Progress</span>
                    <span className="font-semibold">72.5%</span>
                  </div>
                  <Progress value={72.5} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" /> Current Semester Courses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Course</th>
                      <th className="text-center py-2 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Credits</th>
                      <th className="text-center py-2 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((c, i) => (
                      <tr key={i} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="py-3 px-3 font-medium">{c.name}</td>
                        <td className="py-3 px-3 text-center text-muted-foreground">{c.credits}</td>
                        <td className="py-3 px-3 text-center">
                          <Badge variant={c.grade.startsWith("A") ? "default" : "secondary"} className="text-xs">{c.grade}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" data-testid="button-cancel">Cancel</Button>
          <Button data-testid="button-save">Save Changes</Button>
        </div>
      </div>
    </Layout>
  );
}
