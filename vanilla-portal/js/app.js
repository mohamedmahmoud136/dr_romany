/* ============================================================
   SCIENCE SMART PORTAL — Core App Logic
   ============================================================ */

/* ---------- Theme ---------- */
function initTheme() {
  let saved = "light";
  try {
    saved = localStorage.getItem("portal_theme") || "light";
  } catch (e) {
    console.warn("localStorage unavailable (private mode?), using default theme");
  }
  document.documentElement.setAttribute("data-theme", saved);
  updateThemeIcon(saved);
}
function toggleTheme() {
  const cur = document.documentElement.getAttribute("data-theme");
  const next = cur === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem("portal_theme", next);
  } catch (e) {
    console.warn("localStorage unavailable (private mode?), theme change won't persist");
  }
  updateThemeIcon(next);
}
function updateThemeIcon(theme) {
  const icon = document.getElementById("themeIcon");
  if (icon) { icon.className = theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon"; }
}

/* ---------- Sidebar (mobile) ---------- */
function openSidebar() {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("sidebarOverlay").style.display = "block";
}
function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarOverlay").style.display = "none";
}

/* ---------- Navigation ---------- */
function showSection(id) {
  document.querySelectorAll(".page-section").forEach(s => s.classList.remove("active"));
  const target = document.getElementById("sec-" + id);
  if (target) target.classList.add("active");
  document.querySelectorAll(".nav-item").forEach(n => {
    n.classList.toggle("active", n.dataset.section === id);
  });
  closeSidebar();
  closeAllDropdowns();
}

/* ---------- Dropdowns ---------- */
function closeAllDropdowns() {
  document.querySelectorAll(".notif-dropdown, .user-dropdown").forEach(d => d.classList.remove("open"));
}
function toggleNotif() {
  const d = document.getElementById("notifDropdown");
  const was = d.classList.contains("open");
  closeAllDropdowns();
  if (!was) d.classList.add("open");
}
function toggleUserMenu() {
  const d = document.getElementById("userDropdown");
  const was = d.classList.contains("open");
  closeAllDropdowns();
  if (!was) d.classList.add("open");
}
document.addEventListener("click", e => {
  if (!e.target.closest(".notif-btn") && !e.target.closest("[onclick='toggleUserMenu()']")) {
    closeAllDropdowns();
  }
});

/* ---------- Modals ---------- */
function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add("open");
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove("open");
}
document.addEventListener("click", e => {
  if (e.target.classList.contains("modal-backdrop")) {
    e.target.classList.remove("open");
  }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal-backdrop.open").forEach(m => m.classList.remove("open"));
    closeAllDropdowns();
  }
});

/* ---------- Tabs ---------- */
function showTab(groupId, tabId) {
  const group = document.getElementById(groupId);
  if (!group) return;
  group.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
  group.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === tabId));
}

/* ---------- Helpers ---------- */
function badge(status) {
  const cls = status.replace(/\s+/g, "-");
  return `<span class="badge ${cls}">${status}</span>`;
}
function gpaClass(g) {
  return g >= 3.5 ? "gpa-high" : g >= 2.5 ? "gpa-medium" : "gpa-low";
}
function initials(name) {
  return name.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase();
}
function fmtProgress(enrolled, seats) {
  const pct = Math.round(enrolled/seats*100);
  const color = pct>=90?"red":pct>=70?"amber":"blue";
  return `<div style="margin-top:6px">
    <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-muted);margin-bottom:4px">
      <span>Enrollment</span><span>${enrolled}/${seats}</span>
    </div>
    <div class="progress"><div class="progress-bar ${color}" style="width:${pct}%"></div></div>
  </div>`;
}

/* ---------- Search filter ---------- */
function filterList(inputId, containerId, selector) {
  const q = document.getElementById(inputId).value.toLowerCase();
  document.querySelectorAll(`#${containerId} ${selector}`).forEach(el => {
    el.style.display = el.textContent.toLowerCase().includes(q) ? "" : "none";
  });
}
function filterTable(inputId, tbodyId) {
  const q = document.getElementById(inputId).value.toLowerCase();
  document.querySelectorAll(`#${tbodyId} tr`).forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(q) ? "" : "none";
  });
}

/* ---------- Notifications ---------- */
function renderNotifications() {
  const unread = DATA.notifications.filter(n=>!n.read).length;
  const badge = document.getElementById("notifCount");
  if (badge) badge.textContent = unread;

  const icons = { info:"fa-circle-info", success:"fa-circle-check", warning:"fa-triangle-exclamation" };
  const html = DATA.notifications.map(n => `
    <div class="notif-item${n.read?"":" unread"}">
      <i class="fa-solid ${icons[n.type]||'fa-bell'} notif-icon ${n.type}"></i>
      <div>
        <div class="notif-title">${n.title}</div>
        <div class="notif-msg">${n.message}</div>
        <div class="notif-time">${n.time}</div>
      </div>
    </div>`).join("");

  const drop = document.getElementById("notifDropdown");
  if (drop) drop.innerHTML = `
    <div class="notif-header">
      <span>Notifications</span>
      <span class="badge blue">${unread} unread</span>
    </div>
    ${html}`;
}

/* ---------- Activity Feed ---------- */
function renderActivity(containerId, items) {
  const icons = { request:"fa-file-lines", complaint:"fa-triangle-exclamation", meeting:"fa-users", reservation:"fa-calendar-days", voting:"fa-vote-yea" };
  document.getElementById(containerId).innerHTML = items.map(a => `
    <div class="activity-item">
      <div class="activity-dot ${a.type}"><i class="fa-solid ${icons[a.type]||'fa-circle-dot'}"></i></div>
      <div style="flex:1;min-width:0">
        <div class="activity-text">${a.event}</div>
        <div class="activity-time">${a.user} · ${a.time}</div>
      </div>
    </div>`).join("");
}

/* ---------- Chart helpers (Chart.js) ---------- */
const CHART_COLORS = {
  blue:"#3b82f6", green:"#10b981", amber:"#f59e0b", red:"#ef4444", purple:"#8b5cf6", indigo:"#6366f1"
};
function chartDefaults() {
  return {
    plugins:{ legend:{ labels:{ color: getComputedStyle(document.documentElement).getPropertyValue("--text").trim(), font:{size:11} } } },
    scales:{
      x:{ ticks:{ color: getComputedStyle(document.documentElement).getPropertyValue("--text-muted").trim(), font:{size:11} }, grid:{ color:"rgba(128,128,128,0.1)" } },
      y:{ ticks:{ color: getComputedStyle(document.documentElement).getPropertyValue("--text-muted").trim(), font:{size:11} }, grid:{ color:"rgba(128,128,128,0.1)" } }
    },
    responsive:true, maintainAspectRatio:false
  };
}
function barChart(id, labels, datasets) {
  const ctx = document.getElementById(id);
  if (!ctx) return;
  new Chart(ctx, { type:"bar", data:{ labels, datasets }, options:{ ...chartDefaults(), plugins:{ legend:{ position:"top", labels:{color:getComputedStyle(document.documentElement).getPropertyValue("--text").trim(),font:{size:11},boxWidth:12} } } } });
}
function lineChart(id, labels, datasets) {
  const ctx = document.getElementById(id);
  if (!ctx) return;
  new Chart(ctx, { type:"line", data:{ labels, datasets }, options:{ ...chartDefaults(), elements:{point:{radius:3}}, plugins:{ legend:{ position:"top", labels:{color:getComputedStyle(document.documentElement).getPropertyValue("--text").trim(),font:{size:11},boxWidth:12} } } } });
}
function pieChart(id, labels, data, colors) {
  const ctx = document.getElementById(id);
  if (!ctx) return;
  new Chart(ctx, { type:"doughnut", data:{ labels, datasets:[{ data, backgroundColor:colors, borderWidth:2, borderColor:"var(--bg-card)" }] }, options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:"right", labels:{color:getComputedStyle(document.documentElement).getPropertyValue("--text").trim(),font:{size:11},boxWidth:12} } } } });
}
function areaChart(id, labels, datasets) {
  const ctx = document.getElementById(id);
  if (!ctx) return;
  new Chart(ctx, { type:"line", data:{ labels, datasets }, options:{ ...chartDefaults(), elements:{point:{radius:2}}, plugins:{ legend:{ position:"top", labels:{color:getComputedStyle(document.documentElement).getPropertyValue("--text").trim(),font:{size:11},boxWidth:12} } } } });
}

/* ============================================================
   RENDER FUNCTIONS
   ============================================================ */

/* --- Requests table --- */
function renderRequestsTable(tbodyId) {
  document.getElementById(tbodyId).innerHTML = DATA.requests.map(r => `
    <tr>
      <td class="mono">${r.id}</td>
      <td>${r.type}</td>
      <td>${badge(r.status)}</td>
      <td style="color:var(--text-muted)">${r.date}</td>
      <td style="color:var(--text-muted);font-size:12px">${r.notes}</td>
    </tr>`).join("");
}

/* --- Complaints list --- */
function renderComplaintsList(containerId, onClickFn) {
  document.getElementById(containerId).innerHTML = DATA.complaints.map(c => `
    <div class="list-item" onclick="${onClickFn}('${c.id}')">
      <div class="list-item-icon amber"><i class="fa-solid fa-triangle-exclamation"></i></div>
      <div class="list-item-body">
        <div class="list-item-title">${c.title}</div>
        <div class="list-item-sub">${c.category} · ${c.date}</div>
        <div class="list-item-meta" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c.description}</div>
      </div>
      <div class="list-item-right">${badge(c.status)}<i class="fa-solid fa-chevron-right"></i></div>
    </div>`).join("");
}

/* --- Reservations grid --- */
function renderReservationsGrid(containerId) {
  document.getElementById(containerId).innerHTML = DATA.reservations.map(r => `
    <div class="res-card ${r.status}">
      <div class="res-card-header">
        <div class="res-card-title">${r.type}</div>
        ${badge(r.status)}
      </div>
      <div class="res-card-body">
        <div class="res-info"><i class="fa-solid fa-calendar-days"></i>${r.date}</div>
        <div class="res-info"><i class="fa-solid fa-clock"></i>${r.timeSlot}</div>
        <div class="res-info"><i class="fa-solid fa-users"></i>Capacity: ${r.capacity}</div>
        <div class="res-info" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border)">${r.purpose}</div>
      </div>
    </div>`).join("");
}

/* --- Meetings list --- */
function renderMeetingsList(containerId) {
  document.getElementById(containerId).innerHTML = DATA.meetings.map((m,i) => `
    <div class="list-item" onclick="openMeetingDetail('${m.id}')">
      <div class="list-item-icon ${m.status==="Upcoming"?"indigo":"green"}">
        <i class="fa-solid fa-calendar-days"></i>
      </div>
      <div class="list-item-body">
        <div style="display:flex;align-items:center;gap:8px">
          <div class="list-item-title">${m.title}</div>
          ${badge(m.status)}
        </div>
        <div class="list-item-sub">${m.date} at ${m.time} · ${m.location}</div>
        <div class="list-item-meta">${m.agenda}</div>
      </div>
      <div class="list-item-right">
        ${m.hasMinutes?`<span class="badge outline"><i class="fa-solid fa-file-lines"></i> Minutes</span>`:""}
        <i class="fa-solid fa-chevron-right"></i>
      </div>
    </div>`).join("");
}

/* --- Meeting detail modal --- */
function openMeetingDetail(id) {
  const m = DATA.meetings.find(x=>x.id===id);
  if (!m) return;
  document.getElementById("meetingDetailTitle").textContent = m.title;
  document.getElementById("meetingDetailBody").innerHTML = `
    <div style="display:flex;gap:8px;align-items:center;margin-bottom:14px">
      ${badge(m.status)}
      <span class="badge outline" style="font-family:monospace;font-size:11px">${m.id}</span>
    </div>
    <div class="form-row">
      <div><div class="form-label">Date & Time</div><div style="font-size:13px;font-weight:600">${m.date} at ${m.time}</div></div>
      <div><div class="form-label">Location</div><div style="font-size:13px;font-weight:600">${m.location}</div></div>
    </div>
    <div style="margin-top:14px"><div class="form-label">Agenda</div><div style="font-size:13px">${m.agenda}</div></div>
    <div style="margin-top:14px">
      <div class="form-label">Attendees (${m.attendees.length})</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
        ${m.attendees.map(a=>`<span class="badge outline">${a}</span>`).join("")}
      </div>
    </div>
    ${m.hasMinutes?`<div style="margin-top:14px;padding:12px;border-radius:var(--radius);border:1px solid var(--border);display:flex;align-items:center;justify-content:space-between">
      <div style="display:flex;align-items:center;gap:8px">
        <i class="fa-solid fa-file-pdf" style="color:var(--primary)"></i>
        <div><div style="font-size:13px;font-weight:600">Meeting Minutes</div><div style="font-size:11px;color:var(--text-muted)">minutes_${m.id}.pdf</div></div>
      </div>
      <button class="btn btn-outline btn-sm">View</button>
    </div>`:""}
    ${!m.hasMinutes&&m.status==="Completed"?`<div style="margin-top:14px;border:2px dashed var(--border);border-radius:var(--radius);padding:20px;text-align:center">
      <i class="fa-solid fa-upload" style="font-size:24px;color:var(--text-light);margin-bottom:8px;display:block"></i>
      <p style="font-size:13px;color:var(--text-muted);margin-bottom:10px">Upload meeting minutes</p>
      <button class="btn btn-outline btn-sm">Upload PDF / Word</button>
    </div>`:""}`;
  openModal("meetingDetailModal");
}

/* --- Voting items --- */
function renderVotingItems(containerId) {
  document.getElementById(containerId).innerHTML = DATA.votingItems.map(v => {
    const total = v.votesFor + v.votesAgainst;
    const forPct = Math.round(v.votesFor/total*100);
    const againstPct = 100-forPct;
    const closed = v.status === "Closed";
    return `<div class="vote-card">
      <div class="vote-meta">
        <div style="display:flex;gap:8px;align-items:center">
          ${badge(v.status)}
          <span style="font-size:11px;color:var(--text-muted)">Deadline: ${v.deadline}</span>
        </div>
        <span style="font-size:12px;color:var(--text-muted)">Voters: <strong>${v.totalVoters}</strong></span>
      </div>
      <div class="vote-title">${v.title}</div>
      <div class="vote-desc">${v.description}</div>
      <div class="vote-progress">
        <div class="vote-progress-label">
          <span>For: <strong>${v.votesFor}</strong> (${forPct}%)</span>
          <span>Against: <strong>${v.votesAgainst}</strong> (${againstPct}%)</span>
        </div>
        <div class="progress">
          <div class="progress-bar green" style="width:${forPct}%"></div>
        </div>
      </div>
      ${!closed?`<div class="vote-actions">
        <button class="btn btn-success btn-sm" onclick="castVote('${v.id}','for')"><i class="fa-solid fa-thumbs-up"></i> Vote For</button>
        <button class="btn btn-danger btn-sm" onclick="castVote('${v.id}','against')"><i class="fa-solid fa-thumbs-down"></i> Vote Against</button>
        <button class="btn btn-outline btn-sm" onclick="castVote('${v.id}','abstain')">Abstain</button>
      </div>`:`<div style="font-size:12px;color:var(--text-muted);margin-top:8px"><i class="fa-solid fa-lock"></i> Voting closed</div>`}
    </div>`;
  }).join("");
}
function castVote(id, type) {
  alert(`Vote "${type}" registered for item ${id}.`);
}

/* --- Students grid --- */
function renderStudentsGrid(containerId) {
  document.getElementById(containerId).innerHTML = DATA.students.map(s => `
    <div class="card" style="cursor:pointer;transition:box-shadow 0.15s,transform 0.15s" onclick="openStudentDetail('${s.id}')"
         onmouseenter="this.style.boxShadow='var(--shadow-md)';this.style.transform='translateY(-2px)'"
         onmouseleave="this.style.boxShadow='var(--shadow)';this.style.transform='translateY(0)'">
      <div class="card-body" style="padding:16px">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:12px">
          <div style="width:44px;height:44px;border-radius:50%;background:var(--primary-light);display:flex;align-items:center;justify-content:center;font-weight:700;color:var(--primary);font-size:14px">${initials(s.name)}</div>
          ${badge(s.status)}
        </div>
        <div style="font-size:14px;font-weight:700;color:var(--text)">${s.name}</div>
        <div style="font-size:12px;color:var(--text-muted);margin-top:3px">${s.program} · Level ${s.level}</div>
        <div style="font-size:11px;font-family:monospace;color:var(--text-light);margin-top:3px">${s.id}</div>
        <div style="display:flex;justify-content:space-between;margin-top:12px;padding-top:10px;border-top:1px solid var(--border)">
          <div><div style="font-size:10px;color:var(--text-muted)">GPA</div><div class="${gpaClass(s.gpa)}" style="font-size:16px">${s.gpa}</div></div>
          <div><div style="font-size:10px;color:var(--text-muted)">Attendance</div><div style="font-size:13px;font-weight:600;color:var(--text)">${s.attendance}</div></div>
        </div>
      </div>
    </div>`).join("");
}

function openStudentDetail(id) {
  const s = DATA.students.find(x=>x.id===id);
  if (!s) return;
  const modal = document.getElementById("studentDetailModal");
  if (!modal) return;
  document.getElementById("studentDetailBody").innerHTML = `
    <div style="text-align:center;padding:0 0 16px">
      <div style="width:60px;height:60px;border-radius:50%;background:var(--primary-light);display:flex;align-items:center;justify-content:center;font-weight:700;color:var(--primary);font-size:20px;margin:0 auto 10px">${initials(s.name)}</div>
      <div style="font-size:17px;font-weight:700">${s.name}</div>
      <div style="font-size:12px;color:var(--text-muted)">${s.email}</div>
      <div style="margin-top:8px">${badge(s.status)}</div>
    </div>
    <div class="info-grid" style="grid-template-columns:1fr 1fr;gap:12px;margin-top:12px">
      ${[["Student ID",s.id],["Program",s.program],["Level","Year "+s.level],["GPA",s.gpa],["Attendance",s.attendance]].map(([l,v])=>`
        <div style="background:var(--bg-muted);border-radius:var(--radius);padding:12px;border:1px solid var(--border)">
          <div style="font-size:11px;color:var(--text-muted)">${l}</div>
          <div style="font-size:14px;font-weight:700;margin-top:3px;color:${l==="GPA"?`hsl(${parseFloat(v)>=3.5?142:parseFloat(v)>=2.5?38:0},70%,45%)`:"var(--text)"}">${v}</div>
        </div>`).join("")}
    </div>`;
  document.getElementById("studentDetailModal").querySelector(".modal-title").textContent = s.name;
  openModal("studentDetailModal");
}

/* --- Question bank list --- */
function renderQuestionBank(containerId) {
  const diffColor = {Easy:"green",Medium:"amber",Hard:"red"};
  document.getElementById(containerId).innerHTML = DATA.questionBank.map(q => `
    <div class="list-item">
      <div class="list-item-icon blue"><i class="fa-solid fa-file-lines"></i></div>
      <div class="list-item-body">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <div class="list-item-title">${q.topic}</div>
          <span class="badge outline">${q.type}</span>
          <span class="badge ${diffColor[q.difficulty]||"blue"}">${q.difficulty}</span>
        </div>
        <div class="list-item-sub">${q.course} · ${q.count} questions · ${q.date}</div>
      </div>
      <div class="list-item-right">
        <button class="btn btn-outline btn-sm"><i class="fa-solid fa-download"></i></button>
        <button class="btn btn-ghost btn-sm" style="color:#ef4444"><i class="fa-solid fa-trash"></i></button>
      </div>
    </div>`).join("");
}

/* --- Approvals table --- */
function renderApprovalsTable(tbodyId) {
  document.getElementById(tbodyId).innerHTML = DATA.approvals.map(a => `
    <tr>
      <td class="mono">${a.id}</td>
      <td style="font-weight:600">${a.requester}</td>
      <td>${a.type}</td>
      <td>${a.submitted}</td>
      <td>${badge(a.priority)}</td>
      <td>${badge(a.status)}</td>
      <td>
        ${a.status==="Pending"?`
          <button class="btn btn-xs btn-success" onclick="approveItem('${a.id}')">Approve</button>
          <button class="btn btn-xs btn-danger" onclick="rejectItem('${a.id}')">Reject</button>
        `:`<span style="font-size:11px;color:var(--text-muted)">–</span>`}
      </td>
    </tr>`).join("");
}
function approveItem(id) { alert("Approved: " + id); }
function rejectItem(id)  { alert("Rejected: " + id); }

/* --- Decisions list --- */
function renderDecisionsList(containerId) {
  const colors = {Implemented:"green","In Progress":"amber",Pending:"blue"};
  document.getElementById(containerId).innerHTML = DATA.decisions.map(d => `
    <div class="list-item">
      <div class="list-item-icon ${colors[d.status]||"blue"}">
        <i class="fa-solid fa-gavel"></i>
      </div>
      <div class="list-item-body">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <div class="list-item-title">${d.title}</div>
          ${badge(d.status)}
        </div>
        <div class="list-item-sub">Issued by ${d.issuedBy} on ${d.date}</div>
        <div class="list-item-meta">${d.description}</div>
      </div>
      <div class="list-item-right" style="font-size:11px;color:var(--text-muted)">Impl: ${d.implementationDate}</div>
    </div>`).join("");
}

/* --- Training courses --- */
function renderTrainingCourses(containerId) {
  document.getElementById(containerId).innerHTML = DATA.trainings.map(t => {
    const full = t.enrolled >= t.seats;
    return `<div class="card" style="display:flex;flex-direction:column;height:100%">
      <div class="card-body" style="flex:1">
        <div style="display:flex;justify-content:space-between;margin-bottom:8px">
          <span class="badge blue">${t.category}</span>
          <span class="badge outline">${t.level}</span>
        </div>
        <div style="font-size:14px;font-weight:700;color:var(--text);margin-bottom:6px">${t.title}</div>
        <div style="font-size:12px;color:var(--text-muted);margin-bottom:12px">${t.description}</div>
        <div style="font-size:12px;color:var(--text-muted);display:flex;flex-direction:column;gap:5px">
          <div><i class="fa-solid fa-user-tie" style="width:14px"></i> ${t.instructor}</div>
          <div><i class="fa-solid fa-clock" style="width:14px"></i> ${t.duration}</div>
          <div><i class="fa-solid fa-calendar-days" style="width:14px"></i> Starts ${t.startDate}</div>
        </div>
        ${fmtProgress(t.enrolled, t.seats)}
      </div>
      <div style="padding:12px 16px;border-top:1px solid var(--border)">
        <button class="btn btn-primary btn-sm w-full" ${full?"disabled":""}>${full?"Course Full":"Enroll Now"}</button>
      </div>
    </div>`;
  }).join("");
}

/* --- Community consultations --- */
function renderConsultations(containerId) {
  document.getElementById(containerId).innerHTML = DATA.consultations.map(c => `
    <div class="list-item">
      <div class="list-item-icon blue"><i class="fa-solid fa-book-open"></i></div>
      <div class="list-item-body">
        <div class="list-item-title">${c.topic}</div>
        <div class="list-item-sub">${c.advisor} · ${c.date}</div>
      </div>
      ${badge(c.status)}
    </div>`).join("");
}

/* --- Community lab reservations --- */
function renderLabReservations(tbodyId) {
  document.getElementById(tbodyId).innerHTML = DATA.labReservations.map(r => `
    <tr>
      <td class="mono">${r.id}</td>
      <td style="font-weight:600">${r.lab}</td>
      <td>${r.requester}</td>
      <td>${r.date}</td>
      <td style="color:var(--text-muted)">${r.purpose}</td>
      <td>${badge(r.status)}</td>
    </tr>`).join("");
}

/* --- Announcement feed --- */
function renderAnnouncements(containerId) {
  document.getElementById(containerId).innerHTML = DATA.announcements.map(a => `
    <div class="annc-item">
      <div style="display:flex;gap:8px;align-items:flex-start;flex:1;min-width:0">
        ${a.urgent?`<div class="annc-dot" style="margin-top:5px"></div>`:""}
        <div>
          <div class="annc-title">${a.title}</div>
          <div class="annc-date">${a.date}</div>
        </div>
      </div>
      <span class="badge outline" style="flex-shrink:0">${a.category}</span>
    </div>`).join("");
}

/* ============================================================
   CHART INITIALIZATION PER ROLE
   ============================================================ */

function initStudentCharts() {
  lineChart("studentGpaChart",
    ["Sem 1","Sem 2","Sem 3","Sem 4","Sem 5","Sem 6"],
    [{ label:"GPA", data:[3.2,3.4,3.6,3.5,3.7,3.8], borderColor:CHART_COLORS.blue, backgroundColor:"rgba(59,130,246,0.1)", fill:true, tension:0.4 }]
  );
}

function initFacultyCharts() {
  barChart("facultyGradeChart",
    ["A (90-100)","B (80-89)","C (70-79)","D (60-69)","F (<60)"],
    [{ label:"Students", data:[8,12,10,5,2], backgroundColor:[CHART_COLORS.green,CHART_COLORS.blue,CHART_COLORS.amber,CHART_COLORS.red,"#94a3b8"], borderRadius:6 }]
  );
  pieChart("facultyAttendanceChart",
    ["Present","Absent","Excused"],
    [78,14,8],
    [CHART_COLORS.green,CHART_COLORS.red,CHART_COLORS.amber]
  );
}

function initEmployeeCharts() {
  areaChart("empActivityChart",
    DATA.chartData.map(d=>d.month),
    [
      { label:"Requests", data:DATA.chartData.map(d=>d.requests), borderColor:CHART_COLORS.blue, backgroundColor:"rgba(59,130,246,0.12)", fill:true, tension:0.4 },
      { label:"Reservations", data:DATA.chartData.map(d=>d.reservations), borderColor:CHART_COLORS.green, backgroundColor:"rgba(16,185,129,0.12)", fill:true, tension:0.4 }
    ]
  );
}

function initAdminCharts() {
  barChart("adminBarChart",
    DATA.chartData.map(d=>d.month),
    [
      { label:"Requests",     data:DATA.chartData.map(d=>d.requests),     backgroundColor:CHART_COLORS.blue,   borderRadius:5 },
      { label:"Complaints",   data:DATA.chartData.map(d=>d.complaints),   backgroundColor:CHART_COLORS.red,    borderRadius:5 },
      { label:"Reservations", data:DATA.chartData.map(d=>d.reservations), backgroundColor:CHART_COLORS.green,  borderRadius:5 },
    ]
  );
  pieChart("adminPieChart",
    ["Requests","Complaints","Reservations","Meetings"],
    [67,20,45,5],
    [CHART_COLORS.blue,CHART_COLORS.red,CHART_COLORS.green,CHART_COLORS.purple]
  );
}

function initVisitorCharts() {
  areaChart("visitorAreaChart",
    DATA.chartData.map(d=>d.month),
    [{ label:"Portal Activity", data:DATA.chartData.map(d=>d.requests), borderColor:CHART_COLORS.blue, backgroundColor:"rgba(59,130,246,0.15)", fill:true, tension:0.4 }]
  );
}

function initEmployeeReportsCharts() {
  barChart("empReportBarChart",
    DATA.chartData.slice(-6).map(d=>d.month),
    [{ label:"Requests", data:DATA.chartData.slice(-6).map(d=>d.requests), backgroundColor:CHART_COLORS.blue, borderRadius:5 }]
  );
  lineChart("empReportLineChart",
    DATA.chartData.slice(-6).map(d=>d.month),
    [{ label:"Reservations", data:DATA.chartData.slice(-6).map(d=>d.reservations), borderColor:CHART_COLORS.green, tension:0.4 }]
  );
}

function initAdminReportsCharts() {
  barChart("adminReportBarChart",
    DATA.chartData.slice(-6).map(d=>d.month),
    [
      { label:"Requests",   data:DATA.chartData.slice(-6).map(d=>d.requests),   backgroundColor:CHART_COLORS.blue,  borderRadius:5 },
      { label:"Complaints", data:DATA.chartData.slice(-6).map(d=>d.complaints), backgroundColor:CHART_COLORS.red,   borderRadius:5 },
    ]
  );
  pieChart("adminReportPieChart",
    ["Approved","Pending","Rejected"],
    [45,22,10],
    [CHART_COLORS.green,CHART_COLORS.amber,CHART_COLORS.red]
  );
}

/* --- Upload zone drag support --- */
function initUploadZone(zoneId) {
  const zone = document.getElementById(zoneId);
  if (!zone) return;
  zone.addEventListener("dragover", e => { e.preventDefault(); zone.classList.add("dragover"); });
  zone.addEventListener("dragleave", () => zone.classList.remove("dragover"));
  zone.addEventListener("drop", e => { e.preventDefault(); zone.classList.remove("dragover"); alert("File dropped! (Demo — no actual upload)"); });
}
