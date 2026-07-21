// js/apply.js
// -----------------------------------------------------
// Handles the "Apply Leave" form: pre-fills employee info,
// auto-calculates total days, validates, and submits.
// -----------------------------------------------------

const applyEmployee = requireAuth(false);

if (applyEmployee) {
  renderSidebar("applyLeave", applyEmployee);
  setupHamburger();
  setupDarkMode();

  document.getElementById("employeeName").value = applyEmployee.name;
  document.getElementById("employeeIdField").value = applyEmployee.employeeId;
  document.getElementById("department").value = applyEmployee.department;
}

const fromDateInput = document.getElementById("fromDate");
const toDateInput = document.getElementById("toDate");
const totalDaysInput = document.getElementById("totalDays");

// ---- Auto-calculate total leave days whenever dates change ----
function updateTotalDays() {
  const from = fromDateInput.value;
  const to = toDateInput.value;
  document.getElementById("toDateError").textContent = "";

  if (from && to) {
    const diff = (new Date(to) - new Date(from)) / (1000 * 60 * 60 * 24) + 1;
    if (diff < 1) {
      document.getElementById("toDateError").textContent = "End date cannot be before start date";
      totalDaysInput.value = 0;
    } else {
      totalDaysInput.value = diff;
    }
  } else {
    totalDaysInput.value = 0;
  }
}
fromDateInput.addEventListener("change", updateTotalDays);
toDateInput.addEventListener("change", updateTotalDays);

// ---- Form submission ----
document.getElementById("applyLeaveForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  // clear old errors
  ["leaveTypeError", "fromDateError", "toDateError", "reasonError"].forEach(
    (id) => (document.getElementById(id).textContent = "")
  );

  const leaveType = document.getElementById("leaveType").value;
  const fromDate = fromDateInput.value;
  const toDate = toDateInput.value;
  const reason = document.getElementById("reason").value.trim();

  let valid = true;
  if (!leaveType) {
    document.getElementById("leaveTypeError").textContent = "Please select a leave type";
    valid = false;
  }
  if (!fromDate) {
    document.getElementById("fromDateError").textContent = "Start date is required";
    valid = false;
  }
  if (!toDate) {
    document.getElementById("toDateError").textContent = "End date is required";
    valid = false;
  }
  if (fromDate && toDate && new Date(toDate) < new Date(fromDate)) {
    document.getElementById("toDateError").textContent = "End date cannot be before start date";
    valid = false;
  }
  if (!reason) {
    document.getElementById("reasonError").textContent = "Please provide a reason";
    valid = false;
  }
  if (!valid) return;

  try {
    await apiRequest("/applyLeave", {
      method: "POST",
      body: {
        employeeId: applyEmployee.employeeId,
        employeeName: applyEmployee.name,
        department: applyEmployee.department,
        leaveType,
        fromDate,
        toDate,
        reason,
      },
    });

    showToast("Leave application submitted successfully!", "success");
    setTimeout(() => (window.location.href = "history.html"), 700);
  } catch (err) {
    showToast(err.message, "error");
  }
});
