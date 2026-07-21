// js/common.js
// -----------------------------------------------------
// Shared helpers used across every page:
// - API_BASE + apiRequest() wrapper (adds auth token)
// - Toast notifications
// - Loading spinner
// - Sidebar active-link highlighting + mobile toggle
// - Auth guard (redirects to login if not logged in)
// - Dark mode toggle
// -----------------------------------------------------

const API_BASE = "http://localhost:5000/api";

// ---------- Local storage helpers ----------
function getToken() { return localStorage.getItem("lms_token"); }
function getEmployee() {
  const data = localStorage.getItem("lms_employee");
  return data ? JSON.parse(data) : null;
}
function saveSession(token, employee) {
  localStorage.setItem("lms_token", token);
  localStorage.setItem("lms_employee", JSON.stringify(employee));
}
function clearSession() {
  localStorage.removeItem("lms_token");
  localStorage.removeItem("lms_employee");
}

// ---------- Auth guard ----------
// Call this at the top of every protected page.
// adminRequired = true means the page is admin-only.
function requireAuth(adminRequired = false) {
  const token = getToken();
  const employee = getEmployee();
  if (!token || !employee) {
    window.location.href = "login.html";
    return null;
  }
  if (adminRequired && !employee.isAdmin) {
    window.location.href = "dashboard.html";
    return null;
  }
  return employee;
}

// ---------- API wrapper ----------
async function apiRequest(path, { method = "GET", body = null } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token;

  showSpinner();
  try {
    const res = await fetch(API_BASE + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : null,
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.message || "Something went wrong");
    }
    return data;
  } finally {
    hideSpinner();
  }
}

// ---------- Spinner ----------
function showSpinner() {
  const el = document.getElementById("spinner-overlay");
  if (el) el.classList.add("open");
}
function hideSpinner() {
  const el = document.getElementById("spinner-overlay");
  if (el) el.classList.remove("open");
}

// ---------- Toast ----------
function showToast(message, type = "primary") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// ---------- Sidebar (build + highlight + mobile toggle) ----------
function renderSidebar(activePage, employee) {
  const mount = document.getElementById("sidebar-mount");
  if (!mount) return;

  const isAdmin = employee && employee.isAdmin;

  const links = isAdmin
    ? [
        { href: "admin.html", label: "Admin Dashboard", icon: "🛡️", page: "admin" },
      ]
    : [
        { href: "dashboard.html", label: "Dashboard", icon: "📊", page: "dashboard" },
        { href: "applyLeave.html", label: "Apply Leave", icon: "📝", page: "applyLeave" },
        { href: "history.html", label: "Leave History", icon: "📜", page: "history" },
        { href: "balance.html", label: "Leave Balance", icon: "📈", page: "balance" },
        { href: "profile.html", label: "Profile", icon: "👤", page: "profile" },
      ];

  mount.innerHTML = `
    <div class="brand"><span class="dot"></span> LeaveMS</div>
    <nav>
      ${links
        .map(
          (l) =>
            `<a href="${l.href}" class="${l.page === activePage ? "active" : ""}">
              <span>${l.icon}</span> ${l.label}
            </a>`
        )
        .join("")}
    </nav>
    <button class="logout-btn" id="logoutBtn">🚪 Logout</button>
  `;

  document.getElementById("logoutBtn").addEventListener("click", () => {
    clearSession();
    window.location.href = "login.html";
  });
}

function setupHamburger() {
  const btn = document.getElementById("hamburgerBtn");
  const sidebar = document.getElementById("sidebar-mount")?.closest(".sidebar");
  if (!btn || !sidebar) return;
  btn.addEventListener("click", () => sidebar.classList.toggle("open"));
}

// ---------- Dark mode ----------
function setupDarkMode() {
  const btn = document.getElementById("darkModeBtn");
  if (localStorage.getItem("lms_dark") === "1") {
    document.body.classList.add("dark");
  }
  if (!btn) return;
  btn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("lms_dark", document.body.classList.contains("dark") ? "1" : "0");
  });
}

// ---------- Confirmation modal ----------
// Returns a Promise<boolean> resolved true if user confirms.
function confirmDialog(title, message) {
  return new Promise((resolve) => {
    let overlay = document.getElementById("confirm-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "confirm-overlay";
      overlay.className = "modal-overlay";
      overlay.innerHTML = `
        <div class="modal-box">
          <h3 id="confirm-title"></h3>
          <p id="confirm-message"></p>
          <div class="modal-actions">
            <button class="btn btn-outline" id="confirm-cancel">Cancel</button>
            <button class="btn btn-danger" id="confirm-ok">Confirm</button>
          </div>
        </div>`;
      document.body.appendChild(overlay);
    }
    overlay.querySelector("#confirm-title").textContent = title;
    overlay.querySelector("#confirm-message").textContent = message;
    overlay.classList.add("open");

    const cleanup = (result) => {
      overlay.classList.remove("open");
      resolve(result);
    };
    overlay.querySelector("#confirm-ok").onclick = () => cleanup(true);
    overlay.querySelector("#confirm-cancel").onclick = () => cleanup(false);
  });
}

// ---------- Date formatting ----------
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
