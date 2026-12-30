/* jshint esversion: 6 */
/**
 * announcements.js — Loads announcements from assets/data/announcements.json; publish, edit, delete
 */

(function () {
  "use strict";

  let announcementsList = [];
  let editingAnnId = null;
  const listEl = document.getElementById("announcementList");

  const badgeMap = {
    Normal: "badge-info",
    Important: "badge-warning",
    Urgent: "badge-danger",
  };

  /* ── Fetch & Render Announcements from JSON ── */
  function loadAnnouncements() {
    fetch("assets/data/announcements.json")
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        announcementsList = Array.isArray(data) ? data : [];
        renderAnnouncements();
      })
      .catch(function () {
        if (listEl) {
          listEl.innerHTML =
            '<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><h4>Unable to load announcements.json</h4><p>Please serve the site over HTTP (e.g., Live Server or <code>python -m http.server</code>) to load JSON data.</p></div>';
        }
      });
  }

  function renderAnnouncements() {
    if (!listEl) return;
    listEl.innerHTML = announcementsList
      .map(function (a) {
        return (
          '<div class="announcement-card" data-ann-id="' + window.escHtml(a.id) + '">' +
          '<div class="announcement-card-header">' +
          '<h4 class="announcement-card-title">' + window.escHtml(a.title) + "</h4>" +
          '<span class="announcement-card-date"><i class="fa-regular fa-calendar"></i> ' + window.escHtml(a.date) + "</span>" +
          "</div>" +
          '<p class="announcement-card-msg">' + window.escHtml(a.message) + "</p>" +
          '<div class="announcement-card-footer">' +
          '<span class="badge ' + (badgeMap[a.priority] || "badge-info") + '">' + window.escHtml(a.priority) + "</span>" +
          '<div style="display: flex; gap: var(--space-sm)">' +
          '<button class="btn btn-sm btn-ghost" onclick="editAnnouncement(\'' + window.escHtml(a.id) + '\')"><i class="fa-solid fa-pen"></i> Edit</button>' +
          '<button class="btn btn-sm btn-ghost" onclick="deleteAnnouncement(\'' + window.escHtml(a.id) + '\')"><i class="fa-solid fa-trash"></i> Delete</button>' +
          "</div></div></div>"
        );
      })
      .join("");

    updateCount();
  }

  function updateCount() {
    const countEl = document.getElementById("annCount");
    const total = announcementsList.length;
    if (countEl) {
      countEl.textContent = total + (total === 1 ? " announcement" : " announcements");
    }
  }

  function formatDisplayDate(rawDate) {
    const dateObj = rawDate ? new Date(rawDate + "T00:00:00") : new Date();
    if (isNaN(dateObj.getTime())) {
      return new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
    return dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  /* ── Publish Form ── */
  const publishForm = document.getElementById("publishForm");
  if (publishForm) {
    publishForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const title = document.getElementById("announcementTitle")?.value.trim();
      const msg = document.getElementById("announcementMsg")?.value.trim();
      const rawDate = document.getElementById("announcementDate")?.value;
      const priority = document.getElementById("announcementPriority")?.value || "Normal";

      if (!title || !msg) {
        if (window.showToast) showToast("Please fill in all required fields.", "warning");
        return;
      }

      announcementsList.unshift({
        id: "ann-" + Date.now(),
        title: title,
        date: formatDisplayDate(rawDate),
        priority: priority,
        message: msg,
      });

      renderAnnouncements();
      publishForm.reset();
      if (window.showToast) showToast("Announcement published.", "success");
    });
  }

  /* ── Edit Announcement ── */
  window.editAnnouncement = function (id) {
    const a = announcementsList.find(function (item) {
      return item.id === id;
    });
    if (!a) return;
    editingAnnId = id;

    const titleInput = document.getElementById("editAnnTitle");
    const msgInput = document.getElementById("editAnnMsg");
    if (titleInput) titleInput.value = a.title;
    if (msgInput) msgInput.value = a.message;

    openModal("editAnnModal");
  };

  window.saveAnnouncementEdit = function () {
    const a = announcementsList.find(function (item) {
      return item.id === editingAnnId;
    });
    if (!a) return;

    const title = document.getElementById("editAnnTitle")?.value.trim();
    const msg = document.getElementById("editAnnMsg")?.value.trim();
    if (!title || !msg) {
      if (window.showToast) showToast("Title and message cannot be empty.", "warning");
      return;
    }

    a.title = title;
    a.message = msg;
    renderAnnouncements();
    closeModal("editAnnModal");
    if (window.showToast) showToast("Announcement updated.", "success");
  };

  /* ── Delete Announcement ── */
  window.deleteAnnouncement = function (id) {
    announcementsList = announcementsList.filter(function (a) {
      return a.id !== id;
    });
    renderAnnouncements();
    if (window.showToast) showToast("Announcement deleted.", "success");
  };

  loadAnnouncements();
})();
