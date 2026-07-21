// js/login.js
// -----------------------------------------------------
// Handles the login form: validation + calling POST /api/login
// -----------------------------------------------------

// If already logged in, skip straight to the right dashboard
(function redirectIfLoggedIn() {
  const employee = getEmployee();
  if (getToken() && employee) {
    window.location.href = employee.isAdmin ? "admin.html" : "dashboard.html";
  }
})();

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const employeeId = document.getElementById("employeeId").value.trim();
  const password = document.getElementById("password").value;

  document.getElementById("employeeIdError").textContent = "";
  document.getElementById("passwordError").textContent = "";

  // ---- Simple validation ----
  let valid = true;
  if (!employeeId) {
    document.getElementById("employeeIdError").textContent = "Employee ID is required";
    valid = false;
  }
  if (!password) {
    document.getElementById("passwordError").textContent = "Password is required";
    valid = false;
  }
  if (!valid) return;

  try {
    const data = await apiRequest("/login", {
      method: "POST",
      body: { employeeId, password },
    });

    saveSession(data.token, data.employee);
    showToast(`Welcome back, ${data.employee.name}!`, "success");

    setTimeout(() => {
      window.location.href = data.employee.isAdmin ? "admin.html" : "dashboard.html";
    }, 500);
  } catch (err) {
    showToast(err.message, "error");
  }
});
