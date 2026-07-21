// js/profile.js
// -----------------------------------------------------
// Profile page: shows employee details, allows editing
// email/phone via PUT /api/profile/:employeeId
// -----------------------------------------------------

const profileEmployee = requireAuth(false);

if (profileEmployee) {
  renderSidebar("profile", profileEmployee);
  setupHamburger();
  setupDarkMode();
  fillProfile(profileEmployee);
}

function fillProfile(emp) {
  document.getElementById("profileName").textContent = emp.name;
  document.getElementById("profileDept").textContent = `${emp.department} Department`;
  document.getElementById("profilePhoto").src =
    emp.photo || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(emp.name)}`;

  document.getElementById("pEmployeeId").value = emp.employeeId;
  document.getElementById("pName").value = emp.name;
  document.getElementById("pEmail").value = emp.email;
  document.getElementById("pPhone").value = emp.phone || "";
}

document.getElementById("profileForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("pEmail").value.trim();
  const phone = document.getElementById("pPhone").value.trim();

  if (!email) {
    showToast("Email cannot be empty", "error");
    return;
  }

  try {
    const data = await apiRequest(`/profile/${profileEmployee.employeeId}`, {
      method: "PUT",
      body: { email, phone, photo: profileEmployee.photo || "" },
    });

    // Update local session with the fresh data
    const updated = { ...profileEmployee, email: data.employee.email, phone: data.employee.phone };
    saveSession(getToken(), updated);

    showToast("Profile updated successfully!", "success");
  } catch (err) {
    showToast(err.message, "error");
  }
});
