// js/dashboard.js
// -----------------------------------------------------
// Populates the employee dashboard: stat cards, chart,
// and the recent leave requests table.
// -----------------------------------------------------

const employee = requireAuth(false); // must be logged in, non-admin page

if (employee) {
  renderSidebar("dashboard", employee);
  setupHamburger();
  setupDarkMode();

  document.getElementById("welcomeMsg").textContent = `Welcome, ${employee.name}! 👋`;
  document.getElementById("welcomeSub").textContent = `${employee.department} · ${employee.employeeId}`;

  loadDashboard();
}

async function loadDashboard() {
  try {
    const [balance, history] = await Promise.all([
      apiRequest(`/leaveBalance/${employee.employeeId}`),
      apiRequest(`/leaveHistory/${employee.employeeId}`),
    ]);

    const totalBalance =
      balance.casualLeaveRemaining + balance.medicalLeaveRemaining;
    const approved = history.filter((l) => l.status === "Approved").length;
    const pending = history.filter((l) => l.status === "Pending").length;

    // ---- Stat cards ----
    const cards = [
      { label: "Total Leave Balance", value: totalBalance, icon: "🗂️", bg: "bg-primary" },
      { label: "Casual Leave Remaining", value: balance.casualLeaveRemaining, icon: "☀️", bg: "bg-secondary" },
      { label: "Medical Leave Remaining", value: balance.medicalLeaveRemaining, icon: "🏥", bg: "bg-success" },
      { label: "Leave Requests", value: history.length, icon: "📨", bg: "bg-primary" },
      { label: "Approved Leaves", value: approved, icon: "✅", bg: "bg-success" },
      { label: "Pending Leaves", value: pending, icon: "⏳", bg: "bg-warning" },
    ];

    document.getElementById("statCards").innerHTML = cards
      .map(
        (c) => `
        <div class="stat-card">
          <div class="icon-badge ${c.bg}">${c.icon}</div>
          <div class="stat-label">${c.label}</div>
          <div class="stat-value">${c.value}</div>
        </div>`
      )
      .join("");

    // ---- Recent leave requests table (latest 5) ----
    const recent = history.slice(0, 5);
    const tbody = document.getElementById("recentLeavesBody");
    if (recent.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state">No leave requests yet. Apply for your first leave!</div></td></tr>`;
    } else {
      tbody.innerHTML = recent
        .map(
          (l) => `
          <tr>
            <td>#${l._id.slice(-6).toUpperCase()}</td>
            <td>${l.leaveType}</td>
            <td>${formatDate(l.fromDate)}</td>
            <td>${formatDate(l.toDate)}</td>
            <td>${l.numberOfDays}</td>
            <td><span class="badge badge-${l.status.toLowerCase()}">${l.status}</span></td>
          </tr>`
        )
        .join("");
    }

    // ---- Chart ----
    const ctx = document.getElementById("leaveChart").getContext("2d");
    new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: ["Casual Used", "Casual Remaining", "Medical Used", "Medical Remaining"],
        datasets: [
          {
            data: [
              balance.casualLeaveUsed,
              balance.casualLeaveRemaining,
              balance.medicalLeaveUsed,
              balance.medicalLeaveRemaining,
            ],
            backgroundColor: ["#4F46E5", "#c7d2fe", "#06B6D4", "#cffafe"],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: { legend: { position: "bottom" } },
      },
    });
  } catch (err) {
    showToast(err.message, "error");
  }
}
