import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Complaints from "@/pages/Complaints";
import Reservations from "@/pages/Reservations";
import Meetings from "@/pages/Meetings";
import Reports from "@/pages/Reports";
import Community from "@/pages/community/Community";

// Student
import StudentDashboard from "@/pages/student/StudentDashboard";
import StudentRequests from "@/pages/student/StudentRequests";
import StudentComplaints from "@/pages/student/StudentComplaints";
import StudentReservations from "@/pages/student/StudentReservations";
import StudentProfile from "@/pages/student/StudentProfile";

// Faculty
import FacultyDashboard from "@/pages/faculty/FacultyDashboard";
import FacultyMeetings from "@/pages/faculty/FacultyMeetings";
import FacultyVoting from "@/pages/faculty/FacultyVoting";
import FacultyQuestionBank from "@/pages/faculty/FacultyQuestionBank";
import FacultyStudents from "@/pages/faculty/FacultyStudents";
import FacultyProfile from "@/pages/faculty/FacultyProfile";

// Employee
import EmployeeDashboard from "@/pages/employee/EmployeeDashboard";
import EmployeeRequests from "@/pages/employee/EmployeeRequests";
import EmployeeReservations from "@/pages/employee/EmployeeReservations";
import EmployeeComplaints from "@/pages/employee/EmployeeComplaints";
import EmployeeReports from "@/pages/employee/EmployeeReports";
import EmployeeProfile from "@/pages/employee/EmployeeProfile";

// Admin
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminApprovals from "@/pages/admin/AdminApprovals";
import AdminDecisions from "@/pages/admin/AdminDecisions";
import AdminReports from "@/pages/admin/AdminReports";
import AdminSystem from "@/pages/admin/AdminSystem";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, allowedRoles }: { component: React.ComponentType; allowedRoles?: string[] }) {
  const { user } = useAuth();
  if (!user) return <Redirect to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const homeMap: Record<string, string> = {
      student: "/student/dashboard",
      faculty: "/faculty/dashboard",
      employee: "/employee/dashboard",
      admin: "/admin/dashboard",
    };
    return <Redirect to={homeMap[user.role] || "/dashboard"} />;
  }
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <Redirect to="/dashboard" />} />
      <Route path="/login" component={Login} />

      {/* Shared pages */}
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/complaints" component={() => <ProtectedRoute component={Complaints} />} />
      <Route path="/reservations" component={() => <ProtectedRoute component={Reservations} />} />
      <Route path="/meetings" component={() => <ProtectedRoute component={Meetings} />} />
      <Route path="/reports" component={() => <ProtectedRoute component={Reports} />} />
      <Route path="/community" component={Community} />

      {/* Student routes */}
      <Route path="/student/dashboard" component={() => <ProtectedRoute component={StudentDashboard} allowedRoles={["student"]} />} />
      <Route path="/student/requests" component={() => <ProtectedRoute component={StudentRequests} allowedRoles={["student"]} />} />
      <Route path="/student/complaints" component={() => <ProtectedRoute component={StudentComplaints} allowedRoles={["student"]} />} />
      <Route path="/student/reservations" component={() => <ProtectedRoute component={StudentReservations} allowedRoles={["student"]} />} />
      <Route path="/student/profile" component={() => <ProtectedRoute component={StudentProfile} allowedRoles={["student"]} />} />

      {/* Faculty routes */}
      <Route path="/faculty/dashboard" component={() => <ProtectedRoute component={FacultyDashboard} allowedRoles={["faculty"]} />} />
      <Route path="/faculty/meetings" component={() => <ProtectedRoute component={FacultyMeetings} allowedRoles={["faculty"]} />} />
      <Route path="/faculty/voting" component={() => <ProtectedRoute component={FacultyVoting} allowedRoles={["faculty"]} />} />
      <Route path="/faculty/question-bank" component={() => <ProtectedRoute component={FacultyQuestionBank} allowedRoles={["faculty"]} />} />
      <Route path="/faculty/students" component={() => <ProtectedRoute component={FacultyStudents} allowedRoles={["faculty"]} />} />
      <Route path="/faculty/profile" component={() => <ProtectedRoute component={FacultyProfile} allowedRoles={["faculty"]} />} />

      {/* Employee routes */}
      <Route path="/employee/dashboard" component={() => <ProtectedRoute component={EmployeeDashboard} allowedRoles={["employee"]} />} />
      <Route path="/employee/requests" component={() => <ProtectedRoute component={EmployeeRequests} allowedRoles={["employee"]} />} />
      <Route path="/employee/reservations" component={() => <ProtectedRoute component={EmployeeReservations} allowedRoles={["employee"]} />} />
      <Route path="/employee/complaints" component={() => <ProtectedRoute component={EmployeeComplaints} allowedRoles={["employee"]} />} />
      <Route path="/employee/reports" component={() => <ProtectedRoute component={EmployeeReports} allowedRoles={["employee"]} />} />
      <Route path="/employee/profile" component={() => <ProtectedRoute component={EmployeeProfile} allowedRoles={["employee"]} />} />

      {/* Admin routes */}
      <Route path="/admin/dashboard" component={() => <ProtectedRoute component={AdminDashboard} allowedRoles={["admin"]} />} />
      <Route path="/admin/approvals" component={() => <ProtectedRoute component={AdminApprovals} allowedRoles={["admin"]} />} />
      <Route path="/admin/decisions" component={() => <ProtectedRoute component={AdminDecisions} allowedRoles={["admin"]} />} />
      <Route path="/admin/reports" component={() => <ProtectedRoute component={AdminReports} allowedRoles={["admin"]} />} />
      <Route path="/admin/system" component={() => <ProtectedRoute component={AdminSystem} allowedRoles={["admin"]} />} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL?.replace(/\/$/, "") || ""}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
