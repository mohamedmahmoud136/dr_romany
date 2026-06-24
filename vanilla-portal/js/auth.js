/* ============================================================
   SCIENCE SMART PORTAL — Auth & Session
   ============================================================ */

const USERS = {
  student:  { name:"Ahmed Hassan",      role:"student",  details:"ID: 20210045 · Chemistry · Level 3" },
  faculty:  { name:"Dr. Sara Ibrahim",  role:"faculty",  details:"Chemistry Dept. · Associate Professor" },
  employee: { name:"Mohamed Ali",       role:"employee", details:"Administrative Staff · Faculty Affairs" },
  admin:    { name:"Dr. Khaled Omar",   role:"admin",    details:"Dean, Faculty of Science" },
  visitor:  { name:"Guest Visitor",     role:"visitor",  details:"Public Access" },
};

const ROLE_PAGES = {
  student:  "student.html",
  faculty:  "faculty.html",
  employee: "employee.html",
  admin:    "admin.html",
  visitor:  "visitor.html",
};

const Auth = {
  login(role) {
    const user = USERS[role];
    if (!user) return false;
    try {
      sessionStorage.setItem("portal_user", JSON.stringify(user));
    } catch (e) {
      console.warn("sessionStorage unavailable (private mode?), session won't persist");
    }
    return true;
  },
  logout() {
    sessionStorage.removeItem("portal_user");
    window.location.href = "index.html";
  },
  getUser() {
    const raw = sessionStorage.getItem("portal_user");
    return raw ? JSON.parse(raw) : null;
  },
  requireAuth() {
    const user = this.getUser();
    if (!user) {
      window.location.href = "index.html";
      return null;
    }
    return user;
  },
  initPage() {
    const user = this.requireAuth();
    if (!user) return null;
    this.populateSidebar(user);
    return user;
  },
  populateSidebar(user) {
    // Avatar initials
    const initials = user.name.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase();
    document.querySelectorAll(".sidebar-avatar-text").forEach(el => el.textContent = initials);
    document.querySelectorAll(".topbar-avatar-text").forEach(el => el.textContent = initials);
    document.querySelectorAll(".user-name-display").forEach(el => el.textContent = user.name);
    document.querySelectorAll(".user-detail-display").forEach(el => el.textContent = user.details);
    document.querySelectorAll(".user-role-badge").forEach(el => {
      el.textContent = { student:"Student", faculty:"Faculty Member", employee:"Employee", admin:"Administrator", visitor:"Visitor" }[user.role] || user.role;
      el.className = `role-badge ${user.role}`;
    });
    const portal = document.querySelector(".topbar-role-text");
    if (portal) portal.textContent = (user.role.charAt(0).toUpperCase()+user.role.slice(1)) + " Portal";
  }
};
