// js/admin.js
// -----------------------------------------------------
// Admin panel: view all leave requests + employees,
// approve/reject/delete leaves, search & filter.
// -----------------------------------------------------

const adminEmployee = requireAuth(true); // must be admin

let adminLeaves = [];
let adminEmployees = [];

if (adminEmployee) {
  renderSidebar("admin", adminEmployee);
  setupHamburger();
  setupDarkMode();
  document.getElementById("adminWelcome").textContent = `Logged in as ${adminEmployee.name}`;
  loadAdminData();
}

async function loadAdminData() {
  try {
    const [leaves, employees] = await Promise.all([
      apiRequest("/leaves"),
      apiRequest("/employees"),
    ]);
    adminLeaves = leaves;
    adminEmployees = employees;

    renderStatCards();
    renderLeavesTable();
    renderEmployeesTable();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderStatCards() {
  const pending = adminLeaves.filter((l) => l.status === "Pending").length;
  const approved = adminLeaves.filter((l) => l.status === "Approved").length;
  const rejected = adminLeaves.filter((l) => l.status === "Rejected").length;

  const cards = [
    { label: "Total Employees", value: adminEmployees.length, icon: "👥", bg: "bg-primary" },
    { label: "Total Requests", value: adminLeaves.length, icon: "📨", bg: "bg-secondary" },
    { label: "Pending", value: pending, icon: "⏳", bg: "bg-warning" },
    { label: "Approved", value: approved, icon: "✅", bg: "bg-success" },
    { label: "Rejected", value: rejected, icon: "❌", bg: "bg-danger" },
  ];

  document.getElementById("adminStatCards").innerHTML = cards
    .map(
      (c) => `
      <div class="stat-card">
        <div class="icon-badge ${c.bg}">${c.icon}</div>
        <div class="stat-label">${c.label}</div>
        <div class="stat-value">${c.value}</div>
      </div>`
    )
    .join("");
}

function getFilteredLeaves() {
  const search = document.getElementById("empSearch").value.toLowerCase();
  const type = document.getElementById("typeFilter").value;
  const status = document.getElementById("statusFilter").value;

  return adminLeaves.filter((l) => {
    const matchesSearch =
      !search ||
      l.employeeName.toLowerCase().includes(search) ||
      l.employeeId.toLowerCase().includes(search);
    const matchesType = !type || l.leaveType === type;
    const matchesStatus = !status || l.status === status;
    return matchesSearch && matchesType && matchesStatus;
  });
}

function renderLeavesTable() {
  const filtered = getFilteredLeaves();
  const tbody = document.getElementById("adminLeavesBody");

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state">No leave requests match your filters.</div></td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (l) => `
      <tr>
        <td>#${l._id.slice(-6).toUpperCase()}</td>
        <td>${l.employeeName}<br/><span class="helper-text">${l.employeeId}</span></td>
        <td>${l.leaveType}</td>
        <td>${formatDate(l.fromDate)}</td>
        <td>${formatDate(l.toDate)}</td>
        <td>${l.numberOfDays}</td>
        <td><span class="badge badge-${l.status.toLowerCase()}">${l.status}</span></td>
        <td>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${
              l.status === "Pending"
                ? `<button class="btn btn-success btn-sm" onclick="handleApprove('${l._id}')">Approve</button>
                   <button class="btn btn-danger btn-sm" onclick="handleReject('${l._id}')">Reject</button>`
                : ""
            }
            <button class="btn btn-outline btn-sm" onclick="handleDelete('${l._id}')">Delete</button>
          </div>
        </td>
      </tr>`
    )
    .join("");
}

function renderEmployeesTable() {
  const tbody = document.getElementById("employeesBody");
  if (adminEmployees.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state">No employees found.</div></td></tr>`;
    return;
  }
  tbody.innerHTML = adminEmployees
    .map(
      (e) => `
      <tr>
        <td>${e.employeeId}</td>
        <td>${e.name}</td>
        <td>${e.department}</td>
        <td>${e.email}</td>
        <td>${e.casualLeaveUsed}/${e.casualLeaveTotal}</td>
        <td>${e.medicalLeaveUsed}/${e.medicalLeaveTotal}</td>
      </tr>`
    )
    .join("");
}

// ---- Actions ----
async function handleApprove(id) {
  try {
    await apiRequest(`/approveLeave/${id}`, { method: "PUT" });
    showToast("Leave approved", "success");
    await loadAdminData();
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function handleReject(id) {
  const confirmed = await confirmDialog("Reject Leave", "Are you sure you want to reject this leave request?");
  if (!confirmed) return;
  try {
    await apiRequest(`/rejectLeave/${id}`, { method: "PUT" });
    showToast("Leave rejected", "warning");
    await loadAdminData();
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function handleDelete(id) {
  const confirmed = await confirmDialog("Delete Leave", "This will permanently delete the leave record. Continue?");
  if (!confirmed) return;
  try {
    await apiRequest(`/leave/${id}`, { method: "DELETE" });
    showToast("Leave deleted", "success");
    await loadAdminData();
  } catch (err) {
    showToast(err.message, "error");
  }
}

// ---- Filters ----
document.getElementById("empSearch").addEventListener("input", renderLeavesTable);
document.getElementById("typeFilter").addEventListener("change", renderLeavesTable);
document.getElementById("statusFilter").addEventListener("change", renderLeavesTable);
