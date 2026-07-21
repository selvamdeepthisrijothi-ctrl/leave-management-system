// js/balance.js
// -----------------------------------------------------
// Leave Balance page: fetches balance and animates progress bars.
// -----------------------------------------------------

const balanceEmployee = requireAuth(false);

if (balanceEmployee) {
  renderSidebar("balance", balanceEmployee);
  setupHamburger();
  setupDarkMode();
  loadBalance();
}

async function loadBalance() {
  try {
    const b = await apiRequest(`/leaveBalance/${balanceEmployee.employeeId}`);

    document.getElementById("clTotal").textContent = b.casualLeaveTotal;
    document.getElementById("clUsed").textContent = b.casualLeaveUsed;
    document.getElementById("clRemaining").textContent = b.casualLeaveRemaining;

    document.getElementById("mlTotal").textContent = b.medicalLeaveTotal;
    document.getElementById("mlUsed").textContent = b.medicalLeaveUsed;
    document.getElementById("mlRemaining").textContent = b.medicalLeaveRemaining;

    // small timeout so the CSS transition animates on load
    setTimeout(() => {
      document.getElementById("clProgress").style.width =
        (b.casualLeaveUsed / b.casualLeaveTotal) * 100 + "%";
      document.getElementById("mlProgress").style.width =
        (b.medicalLeaveUsed / b.medicalLeaveTotal) * 100 + "%";
    }, 100);
  } catch (err) {
    showToast(err.message, "error");
  }
}
