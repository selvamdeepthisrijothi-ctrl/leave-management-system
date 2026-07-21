// js/history.js
// -----------------------------------------------------
// Leave History page: fetch, search, sort, paginate,
// view full reason in a modal, and print the table.
// -----------------------------------------------------

const historyEmployee = requireAuth(false);

let allLeaves = [];
let filteredLeaves = [];
let currentSort = { key: null, dir: 1 };
let currentPage = 1;
const PAGE_SIZE = 5;

if (historyEmployee) {
  renderSidebar("history", historyEmployee);
  setupHamburger();
  setupDarkMode();
  loadHistory();
}

async function loadHistory() {
  try {
    allLeaves = await apiRequest(`/leaveHistory/${historyEmployee.employeeId}`);
    filteredLeaves = [...allLeaves];
    renderTable();
  } catch (err) {
    showToast(err.message, "error");
  }
}

// ---- Search ----
document.getElementById("searchInput").addEventListener("input", (e) => {
  const term = e.target.value.toLowerCase();
  filteredLeaves = allLeaves.filter(
    (l) => l.reason.toLowerCase().includes(term) || l.leaveType.toLowerCase().includes(term)
  );
  currentPage = 1;
  renderTable();
});

// ---- Sort ----
document.querySelectorAll("th[data-sort]").forEach((th) => {
  th.style.cursor = "pointer";
  th.addEventListener("click", () => {
    const key = th.dataset.sort;
    currentSort.dir = currentSort.key === key ? -currentSort.dir : 1;
    currentSort.key = key;
    filteredLeaves.sort((a, b) => {
      if (a[key] < b[key]) return -1 * currentSort.dir;
      if (a[key] > b[key]) return 1 * currentSort.dir;
      return 0;
    });
    renderTable();
  });
});

// ---- Render table + pagination ----
function renderTable() {
  const tbody = document.getElementById("historyBody");

  if (filteredLeaves.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state">No leave applications found.</div></td></tr>`;
    document.getElementById("pagination").innerHTML = "";
    return;
  }

  const totalPages = Math.ceil(filteredLeaves.length / PAGE_SIZE);
  currentPage = Math.min(currentPage, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filteredLeaves.slice(start, start + PAGE_SIZE);

  tbody.innerHTML = pageItems
    .map((l) => {
      const shortReason = l.reason.length > 28 ? l.reason.slice(0, 28) + "…" : l.reason;
      return `
      <tr>
        <td>#${l._id.slice(-6).toUpperCase()}</td>
        <td>${l.leaveType}</td>
        <td>${formatDate(l.fromDate)}</td>
        <td>${formatDate(l.toDate)}</td>
        <td>${l.numberOfDays}</td>
        <td>
          <span>${shortReason}</span>
          ${l.reason.length > 28 ? `<button class="btn btn-outline btn-sm" onclick="viewReason('${l._id}')" style="margin-left:6px;">View</button>` : ""}
        </td>
        <td><span class="badge badge-${l.status.toLowerCase()}">${l.status}</span></td>
        <td>
          ${l.status === "Pending" ? `<span class="helper-text">Awaiting approval</span>` : `<span class="helper-text">${l.status}</span>`}
        </td>
      </tr>`;
    })
    .join("");

  // Pagination controls
  const pag = document.getElementById("pagination");
  let html = "";
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="btn btn-sm ${i === currentPage ? "btn-primary" : "btn-outline"}" onclick="goToPage(${i})">${i}</button>`;
  }
  pag.innerHTML = html;
}

function goToPage(p) {
  currentPage = p;
  renderTable();
}

function viewReason(id) {
  const leave = allLeaves.find((l) => l._id === id);
  document.getElementById("viewModalText").textContent = leave.reason;
  document.getElementById("viewModal").classList.add("open");
}
document.getElementById("closeViewModal").addEventListener("click", () => {
  document.getElementById("viewModal").classList.remove("open");
});

// ---- Print ----
document.getElementById("printBtn").addEventListener("click", () => window.print());
