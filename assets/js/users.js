/* jshint esversion: 6 */
/**
 * users.js — Loads users from assets/data/users.json; search, role filter, add/view/edit/delete
 */

(function () {
  "use strict";

  const searchInput = document.getElementById("userSearch");
  const roleFilter = document.getElementById("roleFilter");
  const tableBody = document.getElementById("usersTableBody");
  let usersList = [];
  let currentPage = 1;
  const pageSize = 8;

  const roleClassMap = {
    Admin: "badge-primary",
    Reviewer: "badge-warning",
    User: "badge-info",
  };

  /* ── Fetch & Render Users from JSON ── */
  function loadUsers() {
    fetch("assets/data/users.json")
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        usersList = Array.isArray(data) ? data : [];
        renderUsers();
      })
      .catch(function () {
        if (tableBody) {
          tableBody.innerHTML =
            '<tr><td colspan="7"><div class="empty-state" style="padding: var(--space-xl)"><i class="fa-solid fa-triangle-exclamation"></i><h4>Unable to load users.json</h4><p>Please serve the site over HTTP (e.g., Live Server or <code>python -m http.server</code>) to load JSON data.</p></div></td></tr>';
        }
      });
  }

  function renderUsers() {
    if (!tableBody) return;
    tableBody.innerHTML = usersList
      .map(function (u, index) {
        const roleBadge = roleClassMap[u.role] || "badge-info";
        const statusBadge =
          u.status === "Active" ? "badge-success" : "badge-muted";
        const avatarStyle = u.avatarGradient
          ? ' style="background: ' + u.avatarGradient + '"'
          : "";
        return (
          '<tr class="user-row" data-user-id="' + window.escHtml(u.id) + '">' +
          "<td>" + (index + 1) + "</td>" +
          '<td><div class="user-cell"><div class="user-cell-avatar"' + avatarStyle + ">" +
          window.escHtml(u.initials) +
          '</div><div><div class="user-cell-name">' +
          window.escHtml(u.name) +
          "</div></div></div></td>" +
          "<td>" + window.escHtml(u.email) + "</td>" +
          '<td><span class="badge ' + roleBadge + ' user-role">' +
          window.escHtml(u.role) +
          "</span></td>" +
          "<td>" + window.escHtml(u.joined) + "</td>" +
          '<td><span class="badge ' + statusBadge + '">' +
          window.escHtml(u.status) +
          "</span></td>" +
          '<td><div class="table-actions">' +
          '<button class="btn btn-sm btn-outline" onclick="viewUser(\'' + window.escHtml(u.id) + '\')" title="View user" aria-label="View user"><i class="fa-solid fa-eye"></i></button>' +
          '<button class="btn btn-sm btn-ghost" onclick="editUser(\'' + window.escHtml(u.id) + '\')" title="Edit user" aria-label="Edit user"><i class="fa-solid fa-pen"></i></button>' +
          '<button class="btn btn-sm btn-danger" onclick="confirmDelete(\'' + window.escHtml(u.id) + '\')" title="Delete user" aria-label="Delete user"><i class="fa-solid fa-trash"></i></button>' +
          "</div></td></tr>"
        );
      })
      .join("");

    updateStats();
    applyFilters();
  }

  function updateStats() {
    const total = usersList.length;
    const active = usersList.filter(function (u) {
      return u.status === "Active";
    }).length;
    const reviewers = usersList.filter(function (u) {
      return u.role === "Reviewer";
    }).length;
    const admins = usersList.filter(function (u) {
      return u.role === "Admin";
    }).length;

    const setStat = function (id, val) {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setStat("statTotalUsers", total);
    setStat("statActiveUsers", active);
    setStat("statReviewers", reviewers);
    setStat("statAdmins", admins);
  }

  /* ── Combined Search, Role Filter & Pagination ── */
  function applyFilters() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    const roleVal = (roleFilter?.value || "").trim().toLowerCase();
    const allRows = Array.from(document.querySelectorAll(".user-row"));
    const matchedRows = [];

    allRows.forEach(function (row) {
      const text = row.textContent.toLowerCase();
      const role = (row.querySelector(".user-role")?.textContent || "")
        .trim()
        .toLowerCase();
      const match = (!query || text.includes(query)) && (!roleVal || role === roleVal);
      if (match) matchedRows.push(row);
      row.style.display = "none";
    });

    const total = matchedRows.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;

    const startIdx = (currentPage - 1) * pageSize;
    const pageRows = matchedRows.slice(startIdx, startIdx + pageSize);
    pageRows.forEach(function (row) {
      row.style.display = "";
    });

    const infoEl = document.getElementById("usersPaginationInfo");
    if (infoEl) {
      infoEl.textContent =
        total === 0
          ? "Showing 0 of 0 users"
          : "Showing " + (startIdx + 1) + "-" + (startIdx + pageRows.length) + " of " + total + " users";
    }
    renderUserPagination(totalPages);
    updateEmptyState(total);
  }

  function renderUserPagination(totalPages) {
    const btnsEl = document.getElementById("usersPaginationBtns");
    if (!btnsEl) return;
    let html =
      '<button class="page-btn" ' +
      (currentPage <= 1 ? "disabled" : 'onclick="goUserPage(' + (currentPage - 1) + ')"') +
      ' aria-label="Previous page"><i class="fa-solid fa-chevron-left"></i></button>';
    for (let p = 1; p <= totalPages; p++) {
      html +=
        '<button class="page-btn ' +
        (p === currentPage ? "active" : "") +
        '" onclick="goUserPage(' + p + ')">' + p + "</button>";
    }
    html +=
      '<button class="page-btn" ' +
      (currentPage >= totalPages ? "disabled" : 'onclick="goUserPage(' + (currentPage + 1) + ')"') +
      ' aria-label="Next page"><i class="fa-solid fa-chevron-right"></i></button>';
    btnsEl.innerHTML = html;
  }

  window.goUserPage = function (page) {
    currentPage = page;
    applyFilters();
  };

  function updateEmptyState(count) {
    let emptyRow = document.getElementById("usersEmptyRow");
    if (count === 0 && tableBody && usersList.length > 0) {
      if (!emptyRow) {
        emptyRow = document.createElement("tr");
        emptyRow.id = "usersEmptyRow";
        emptyRow.innerHTML =
          '<td colspan="7"><div class="empty-state" style="padding: var(--space-xl)"><i class="fa-solid fa-users-slash"></i><h4>No matching users found</h4><p>Try adjusting your search or role filter.</p></div></td>';
        tableBody.appendChild(emptyRow);
      }
      emptyRow.style.display = "";
    } else if (emptyRow) {
      emptyRow.style.display = "none";
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      currentPage = 1;
      applyFilters();
    });
  }
  if (roleFilter) {
    roleFilter.addEventListener("change", function () {
      currentPage = 1;
      applyFilters();
    });
  }

  /* ── View User Details ── */
  window.viewUser = function (userId) {
    const u = usersList.find(function (item) {
      return item.id === userId;
    });
    if (!u) return;

    const avatarEl = document.getElementById("viewUserAvatar");
    const nameEl = document.getElementById("viewUserName");
    const emailEl = document.getElementById("viewUserEmail");
    const roleEl = document.getElementById("viewUserRole");
    const joinedEl = document.getElementById("viewUserJoined");
    const statusEl = document.getElementById("viewUserStatus");

    if (avatarEl) avatarEl.textContent = u.initials;
    if (nameEl) nameEl.textContent = u.name;
    if (emailEl) emailEl.textContent = u.email;
    if (roleEl) {
      roleEl.textContent = u.role;
      roleEl.className = "badge " + (roleClassMap[u.role] || "badge-info");
    }
    if (joinedEl) joinedEl.textContent = u.joined;
    if (statusEl) {
      statusEl.textContent = u.status;
      statusEl.className =
        "badge " + (u.status === "Active" ? "badge-success" : "badge-muted");
    }

    openModal("viewUserModal");
  };

  /* ── Edit User Details ── */
  let editingUserId = null;
  window.editUser = function (userId) {
    const u = usersList.find(function (item) {
      return item.id === userId;
    });
    if (!u) return;
    editingUserId = userId;

    const nameInput = document.getElementById("editUserName");
    const emailInput = document.getElementById("editUserEmail");
    const roleSelect = document.getElementById("editUserRole");
    const statusSelect = document.getElementById("editUserStatus");

    if (nameInput) nameInput.value = u.name;
    if (emailInput) emailInput.value = u.email;
    if (roleSelect) roleSelect.value = u.role;
    if (statusSelect) statusSelect.value = u.status;

    openModal("editUserModal");
  };

  window.saveUserEdit = function () {
    const u = usersList.find(function (item) {
      return item.id === editingUserId;
    });
    if (!u) return;

    const name = document.getElementById("editUserName")?.value.trim();
    const email = document.getElementById("editUserEmail")?.value.trim();
    const role = document.getElementById("editUserRole")?.value;
    const status = document.getElementById("editUserStatus")?.value;

    if (!name || !email) {
      if (window.showToast) showToast("Name and email are required.", "warning");
      return;
    }

    u.name = name;
    u.email = email;
    u.role = role;
    u.status = status;
    u.initials = name
      .split(/\s+/)
      .map(function (w) {
        return w.charAt(0).toUpperCase();
      })
      .slice(0, 2)
      .join("");

    renderUsers();
    closeModal("editUserModal");
    if (window.showToast) showToast("User updated successfully.", "success");
  };

  /* ── Add User Form ── */
  const addUserForm = document.getElementById("addUserForm");
  if (addUserForm) {
    addUserForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("newUserName")?.value.trim();
      const email = document.getElementById("newUserEmail")?.value.trim();
      const role = document.getElementById("newUserRole")?.value;
      const password = document.getElementById("newUserPassword")?.value;

      if (!name || !email || !role || !password) {
        if (window.showToast) showToast("Please fill in all required fields.", "warning");
        return;
      }

      const initials = name
        .split(/\s+/)
        .map(function (w) {
          return w.charAt(0).toUpperCase();
        })
        .slice(0, 2)
        .join("");
      const today = new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      usersList.unshift({
        id: "u" + Date.now(),
        name: name,
        initials: initials,
        email: email,
        role: role,
        joined: today,
        status: "Active",
      });

      renderUsers();
      addUserForm.reset();
      closeModal("addUserModal");
      if (window.showToast) showToast("User added successfully.", "success");
    });
  }

  /* ── Delete Confirmation ── */
  let pendingDeleteId = null;
  window.confirmDelete = function (userId) {
    pendingDeleteId = userId;
    openModal("deleteModal");
  };

  const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
  if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener("click", function () {
      usersList = usersList.filter(function (u) {
        return u.id !== pendingDeleteId;
      });
      renderUsers();
      closeModal("deleteModal");
      if (window.showToast) showToast("User deleted successfully.", "success");
    });
  }

  loadUsers();
})();
