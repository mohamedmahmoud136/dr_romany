export type RequestStatus = "Pending" | "Approved" | "Rejected";
export type ComplaintStatus = "Pending" | "Under Review" | "Resolved" | "Closed";
export type ReservationStatus = "Confirmed" | "Pending" | "Cancelled";

export const mockData = {
  requests: [
    { id: "R001", type: "Enrollment Certificate", status: "Pending" as RequestStatus, date: "2024-03-15", notes: "Need for visa application" },
    { id: "R002", type: "Grade Statement", status: "Approved" as RequestStatus, date: "2024-03-12", notes: "Semester 5 grades" },
    { id: "R003", type: "Course Withdrawal", status: "Rejected" as RequestStatus, date: "2024-03-08", notes: "Organic Chemistry II" },
    { id: "R004", type: "Study Postponement", status: "Pending" as RequestStatus, date: "2024-03-20", notes: "Medical reasons" },
    { id: "R005", type: "Subject Excuse", status: "Approved" as RequestStatus, date: "2024-03-05", notes: "Physics Lab exam" },
    { id: "R006", type: "Enrollment Certificate", status: "Approved" as RequestStatus, date: "2024-02-28", notes: "For scholarship application" },
    { id: "R007", type: "Grade Statement", status: "Pending" as RequestStatus, date: "2024-03-22", notes: "All semesters" },
    { id: "R008", type: "Course Withdrawal", status: "Approved" as RequestStatus, date: "2024-02-20", notes: "Mathematics III" },
  ],

  complaints: [
    { id: "C001", title: "Schedule Conflict in Labs", status: "Pending" as ComplaintStatus, date: "2024-03-14", category: "Academic", description: "Chemistry and Physics labs are scheduled at the same time on Tuesdays.", timeline: [{ date: "2024-03-14", event: "Complaint submitted", actor: "Ahmed Hassan" }, { date: "2024-03-15", event: "Assigned to academic advisor", actor: "System" }] },
    { id: "C002", title: "Exam Room Overcrowding", status: "Under Review" as ComplaintStatus, date: "2024-03-10", category: "Facilities", description: "The exam room was significantly overcrowded during mid-term exams.", timeline: [{ date: "2024-03-10", event: "Complaint submitted", actor: "Student" }, { date: "2024-03-11", event: "Under review by Dean's office", actor: "Admin" }] },
    { id: "C003", title: "Delayed Grade Posting", status: "Resolved" as ComplaintStatus, date: "2024-02-25", category: "Academic", description: "Grades for Organic Chemistry were not posted within the required timeframe.", timeline: [{ date: "2024-02-25", event: "Complaint submitted", actor: "Student" }, { date: "2024-02-28", event: "Resolved — grades posted", actor: "Prof. Ali" }] },
    { id: "C004", title: "Library Access Hours", status: "Closed" as ComplaintStatus, date: "2024-02-18", category: "Facilities", description: "Library closes too early during final exam week.", timeline: [{ date: "2024-02-18", event: "Complaint submitted", actor: "Student" }, { date: "2024-02-22", event: "Hours extended for exam period", actor: "Admin" }] },
    { id: "C005", title: "Broken Lab Equipment", status: "Under Review" as ComplaintStatus, date: "2024-03-18", category: "Equipment", description: "Several microscopes in Lab 3 are not functioning properly.", timeline: [{ date: "2024-03-18", event: "Complaint submitted", actor: "Dr. Sara Ibrahim" }] },
    { id: "C006", title: "Parking Shortage", status: "Pending" as ComplaintStatus, date: "2024-03-20", category: "Facilities", description: "Insufficient parking spaces near the science building.", timeline: [{ date: "2024-03-20", event: "Complaint submitted", actor: "Mohamed Ali" }] },
    { id: "C007", title: "Wi-Fi Connectivity Issues", status: "Resolved" as ComplaintStatus, date: "2024-03-01", category: "IT", description: "Wi-Fi in lecture halls 4 and 5 frequently disconnects.", timeline: [{ date: "2024-03-01", event: "Complaint submitted", actor: "Student" }, { date: "2024-03-05", event: "IT team replaced router", actor: "IT Dept." }] },
    { id: "C008", title: "Air Conditioning Malfunction", status: "Pending" as ComplaintStatus, date: "2024-03-21", category: "Facilities", description: "AC units in Building B are not functioning in hot weather.", timeline: [{ date: "2024-03-21", event: "Complaint submitted", actor: "Student" }] },
  ],

  reservations: [
    { id: "RES01", type: "Chemistry Lab A", date: "2024-03-25", timeSlot: "09:00 - 11:00", status: "Confirmed" as ReservationStatus, purpose: "Undergraduate Lab Practical", capacity: 30 },
    { id: "RES02", type: "Computer Lab 2", date: "2024-03-26", timeSlot: "14:00 - 16:00", status: "Pending" as ReservationStatus, purpose: "Programming Workshop", capacity: 25 },
    { id: "RES03", type: "Physics Lab B", date: "2024-03-28", timeSlot: "10:00 - 12:00", status: "Confirmed" as ReservationStatus, purpose: "Optics Experiment", capacity: 20 },
    { id: "RES04", type: "Seminar Room 1", date: "2024-04-01", timeSlot: "11:00 - 13:00", status: "Pending" as ReservationStatus, purpose: "Department Seminar", capacity: 50 },
    { id: "RES05", type: "Biology Lab", date: "2024-03-30", timeSlot: "08:00 - 10:00", status: "Cancelled" as ReservationStatus, purpose: "Microbiology Practical", capacity: 24 },
    { id: "RES06", type: "Conference Hall", date: "2024-04-05", timeSlot: "09:00 - 17:00", status: "Confirmed" as ReservationStatus, purpose: "Annual Science Day", capacity: 200 },
  ],

  meetings: [
    { id: "M001", title: "Department Council Meeting", date: "2024-03-28", time: "10:00", location: "Conference Room A", attendees: ["Dr. Sara Ibrahim", "Dr. Ahmed Farouk", "Dr. Nadia Khalil", "Dr. Yasser Mostafa"], agenda: "Curriculum review for 2024-2025 academic year", status: "Upcoming", hasMinutes: false },
    { id: "M002", title: "Research Committee Meeting", date: "2024-03-20", time: "14:00", location: "Dean's Office", attendees: ["Dr. Khaled Omar", "Dr. Sara Ibrahim", "Dr. Ahmed Farouk"], agenda: "Review of submitted research proposals Q1 2024", status: "Completed", hasMinutes: true },
    { id: "M003", title: "Student Affairs Meeting", date: "2024-03-15", time: "11:00", location: "Lecture Hall 1", attendees: ["Dr. Khaled Omar", "Prof. Hassan Ali", "Student Representatives"], agenda: "Review of academic performance and support programs", status: "Completed", hasMinutes: true },
    { id: "M004", title: "Lab Safety Review", date: "2024-04-02", time: "09:00", location: "Chemistry Lab A", attendees: ["Lab Manager", "Safety Officer", "Department Heads"], agenda: "Annual lab safety audit and equipment review", status: "Upcoming", hasMinutes: false },
    { id: "M005", title: "Academic Calendar Planning", date: "2024-04-10", time: "13:00", location: "Conference Room B", attendees: ["Admin Team", "Department Heads"], agenda: "Planning for 2024-2025 academic calendar", status: "Upcoming", hasMinutes: false },
  ],

  votingItems: [
    { id: "V001", title: "Approve New Curriculum for Computer Science Track", description: "Proposed changes to CS track to include AI and ML courses in year 3.", status: "Open", votesFor: 8, votesAgainst: 2, totalVoters: 12, deadline: "2024-03-30" },
    { id: "V002", title: "Approve Research Grant Application — Quantum Computing", description: "Faculty grant application for quantum computing research lab equipment.", status: "Open", votesFor: 10, votesAgainst: 1, totalVoters: 12, deadline: "2024-03-28" },
    { id: "V003", title: "Reject Proposed Change to Exam Schedules", description: "Proposal to shift all final exams to morning slots was put to a vote.", status: "Closed", votesFor: 4, votesAgainst: 8, totalVoters: 12, deadline: "2024-03-10" },
    { id: "V004", title: "Approve New Lab Policy — Open Access Hours", description: "Allow students extended lab access on weekends with supervisor supervision.", status: "Open", votesFor: 6, votesAgainst: 3, totalVoters: 12, deadline: "2024-04-01" },
  ],

  students: [
    { id: "20210045", name: "Ahmed Hassan", gpa: "3.8", attendance: "95%", level: 3, program: "Chemistry", status: "Active", email: "ahmed.hassan@sci.nvu.edu" },
    { id: "20210082", name: "Fatima Al-Zahra", gpa: "3.6", attendance: "92%", level: 3, program: "Physics", status: "Active", email: "fatima.z@sci.nvu.edu" },
    { id: "20210103", name: "Omar Sayed", gpa: "2.9", attendance: "78%", level: 3, program: "Chemistry", status: "At Risk", email: "omar.sayed@sci.nvu.edu" },
    { id: "20220011", name: "Layla Mostafa", gpa: "4.0", attendance: "98%", level: 2, program: "Biology", status: "Active", email: "layla.mostafa@sci.nvu.edu" },
    { id: "20220045", name: "Karim Ashraf", gpa: "3.2", attendance: "85%", level: 2, program: "Mathematics", status: "Active", email: "karim.a@sci.nvu.edu" },
    { id: "20230010", name: "Nour Ibrahim", gpa: "3.5", attendance: "90%", level: 1, program: "Chemistry", status: "Active", email: "nour.i@sci.nvu.edu" },
    { id: "20230065", name: "Hassan Gamal", gpa: "2.5", attendance: "70%", level: 1, program: "Physics", status: "At Risk", email: "hassan.g@sci.nvu.edu" },
    { id: "20210150", name: "Mona Farid", gpa: "3.9", attendance: "97%", level: 3, program: "Biology", status: "Active", email: "mona.f@sci.nvu.edu" },
  ],

  notifications: [
    { id: "N001", title: "New Request Submitted", message: "Your enrollment certificate request has been received.", time: "2 hours ago", read: false, type: "info" },
    { id: "N002", title: "Request Approved", message: "Your grade statement request R002 has been approved.", time: "1 day ago", read: false, type: "success" },
    { id: "N003", title: "Meeting Scheduled", message: "Department Council Meeting on March 28 at 10:00 AM.", time: "2 days ago", read: true, type: "info" },
    { id: "N004", title: "Complaint Update", message: "Your complaint C002 is now under review.", time: "3 days ago", read: true, type: "warning" },
    { id: "N005", title: "Reservation Confirmed", message: "Chemistry Lab A reservation confirmed for March 25.", time: "4 days ago", read: true, type: "success" },
    { id: "N006", title: "Voting Reminder", message: "You have pending votes. Deadline: March 30.", time: "5 days ago", read: false, type: "warning" },
    { id: "N007", title: "New Announcement", message: "Science Day registration is now open — April 5th.", time: "1 week ago", read: true, type: "info" },
  ],

  activities: [
    { id: "A001", event: "Request R007 submitted", user: "Ahmed Hassan", time: "Today, 09:15 AM", type: "request" },
    { id: "A002", event: "Complaint C008 filed", user: "Student Group", time: "Today, 08:45 AM", type: "complaint" },
    { id: "A003", event: "Meeting M001 confirmed", user: "Dr. Khaled Omar", time: "Yesterday, 04:30 PM", type: "meeting" },
    { id: "A004", event: "Reservation RES02 pending approval", user: "Mohamed Ali", time: "Yesterday, 02:00 PM", type: "reservation" },
    { id: "A005", event: "Vote V002 cast by Dr. Sara Ibrahim", user: "Dr. Sara Ibrahim", time: "Yesterday, 11:00 AM", type: "voting" },
    { id: "A006", event: "Request R006 approved", user: "Admin System", time: "2 days ago", type: "request" },
    { id: "A007", event: "Complaint C007 resolved", user: "IT Department", time: "3 days ago", type: "complaint" },
    { id: "A008", event: "New course added: Advanced AI", user: "Dr. Yasser Mostafa", time: "3 days ago", type: "course" },
    { id: "A009", event: "Lab safety checklist updated", user: "Lab Manager", time: "4 days ago", type: "system" },
    { id: "A010", event: "Student Layla Mostafa earned Dean's List", user: "Academic Records", time: "5 days ago", type: "academic" },
  ],

  chartData: [
    { month: "Apr", requests: 32, complaints: 8, reservations: 14 },
    { month: "May", requests: 45, complaints: 12, reservations: 22 },
    { month: "Jun", requests: 28, complaints: 6, reservations: 18 },
    { month: "Jul", requests: 15, complaints: 4, reservations: 8 },
    { month: "Aug", requests: 10, complaints: 3, reservations: 5 },
    { month: "Sep", requests: 55, complaints: 18, reservations: 35 },
    { month: "Oct", requests: 62, complaints: 22, reservations: 40 },
    { month: "Nov", requests: 48, complaints: 14, reservations: 28 },
    { month: "Dec", requests: 30, complaints: 9, reservations: 20 },
    { month: "Jan", requests: 42, complaints: 11, reservations: 25 },
    { month: "Feb", requests: 51, complaints: 16, reservations: 32 },
    { month: "Mar", requests: 67, complaints: 20, reservations: 45 },
  ],

  trainings: [
    { id: "T001", title: "Introduction to Machine Learning", category: "AI Courses", instructor: "Dr. Yasser Mostafa", duration: "8 weeks", seats: 30, enrolled: 24, startDate: "2024-04-15", level: "Beginner", description: "A comprehensive introduction to ML concepts including supervised and unsupervised learning." },
    { id: "T002", title: "Deep Learning with Python", category: "AI Courses", instructor: "Dr. Nadia Khalil", duration: "10 weeks", seats: 25, enrolled: 25, startDate: "2024-04-20", level: "Intermediate", description: "Hands-on deep learning using TensorFlow and PyTorch." },
    { id: "T003", title: "Web Development with React", category: "Programming Courses", instructor: "Eng. Tarek Hassan", duration: "6 weeks", seats: 35, enrolled: 18, startDate: "2024-04-10", level: "Beginner", description: "Build modern web applications using React, TypeScript, and REST APIs." },
    { id: "T004", title: "Data Structures & Algorithms", category: "Programming Courses", instructor: "Dr. Ahmed Farouk", duration: "8 weeks", seats: 40, enrolled: 32, startDate: "2024-04-08", level: "Intermediate", description: "Essential CS fundamentals covering arrays, trees, graphs, and algorithm complexity." },
    { id: "T005", title: "Computer Vision", category: "AI Courses", instructor: "Dr. Sara Ibrahim", duration: "12 weeks", seats: 20, enrolled: 15, startDate: "2024-05-01", level: "Advanced", description: "Advanced course on image processing and neural networks for vision tasks." },
  ],

  approvals: [
    { id: "AP001", requester: "Ahmed Hassan", type: "Enrollment Certificate", submitted: "2024-03-22", priority: "Normal", status: "Pending" },
    { id: "AP002", requester: "Omar Sayed", type: "Study Postponement", submitted: "2024-03-20", priority: "High", status: "Pending" },
    { id: "AP003", requester: "Layla Mostafa", type: "Subject Excuse", submitted: "2024-03-19", priority: "Normal", status: "Pending" },
    { id: "AP004", requester: "Karim Ashraf", type: "Grade Statement", submitted: "2024-03-18", priority: "Low", status: "Pending" },
    { id: "AP005", requester: "Nour Ibrahim", type: "Course Withdrawal", submitted: "2024-03-17", priority: "High", status: "Pending" },
    { id: "AP006", requester: "Hassan Gamal", type: "Enrollment Certificate", submitted: "2024-03-16", priority: "Normal", status: "Approved" },
    { id: "AP007", requester: "Mona Farid", type: "Grade Statement", submitted: "2024-03-15", priority: "Low", status: "Rejected" },
  ],

  decisions: [
    { id: "D001", title: "Extend Library Hours During Finals", status: "Implemented", date: "2024-03-01", issuedBy: "Dr. Khaled Omar", implementationDate: "2024-03-10", description: "Library to remain open until midnight during final exam weeks." },
    { id: "D002", title: "New Lab Safety Protocol", status: "In Progress", date: "2024-03-10", issuedBy: "Dr. Khaled Omar", implementationDate: "2024-04-01", description: "All labs must complete updated safety checklist before each session." },
    { id: "D003", title: "Revised Grading Policy", status: "Pending", date: "2024-03-15", issuedBy: "Academic Council", implementationDate: "2024-09-01", description: "GPA calculation to use weighted average system from next academic year." },
    { id: "D004", title: "Online Registration System Upgrade", status: "Implemented", date: "2024-02-20", issuedBy: "IT Committee", implementationDate: "2024-03-01", description: "Student portal upgraded with new course registration module." },
    { id: "D005", title: "Research Grant Allocation Q1", status: "In Progress", date: "2024-03-05", issuedBy: "Research Committee", implementationDate: "2024-03-31", description: "Allocation of EGP 500,000 for approved research projects in Q1 2024." },
  ],
};
