/* jshint esversion: 6 */
/**
 * speakers.js — Loads speakers from assets/data/speakers.json; add/edit (with photo) and delete
 */

(function () {
  "use strict";

  let speakersList = [];
  let currentPage = 1;
  const pageSize = 8;
  let uploadedPhotoDataUrl = "";
  let editPhotoDataUrl = "";
  let editingSpeakerId = null;

  const grid = document.getElementById("speakerCardsGrid");
  const photoInput = document.getElementById("speakerPhoto");
  const editPhotoInput = document.getElementById("editSpeakerPhoto");

  /* ── Fetch & Render Speakers from JSON ── */
  function loadSpeakers() {
    fetch("assets/data/speakers.json")
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        speakersList = Array.isArray(data) ? data : [];
        renderSpeakers();
      })
      .catch(function () {
        if (grid) {
          grid.innerHTML =
            '<div class="empty-state" style="grid-column: 1 / -1"><i class="fa-solid fa-triangle-exclamation"></i><h4>Unable to load speakers.json</h4><p>Please serve the site over HTTP (e.g., Live Server or <code>python -m http.server</code>) to load JSON data.</p></div>';
        }
      });
  }

  function renderSpeakers() {
    if (!grid) return;
    const total = speakersList.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;

    const startIdx = (currentPage - 1) * pageSize;
    const pageItems = speakersList.slice(startIdx, startIdx + pageSize);

    grid.innerHTML = pageItems
      .map(function (s) {
        const imgHtml = s.photo
          ? '<img src="' + window.escHtml(s.photo) + '" alt="' + window.escHtml(s.name) + '" loading="lazy" />'
          : '<div class="speaker-card-img-placeholder"><i class="fa-solid fa-user-tie"></i></div>';

        return (
          '<div class="speaker-card" data-speaker-id="' + window.escHtml(s.id) + '">' +
          '<div class="speaker-card-img-wrapper">' + imgHtml + "</div>" +
          '<div class="speaker-card-body">' +
          '<div class="speaker-card-name">' + window.escHtml(s.name) + "</div>" +
          '<div class="speaker-card-org"><i class="fa-solid ' + window.escHtml(s.orgIcon || "fa-building-columns") + '"></i> ' + window.escHtml(s.organization) + "</div>" +
          '<span class="speaker-card-desig">' + window.escHtml(s.designation) + "</span>" +
          '<p class="speaker-card-bio">' + window.escHtml(s.bio) + "</p>" +
          "</div>" +
          '<div class="speaker-card-actions">' +
          '<button class="btn btn-sm btn-outline" onclick="editSpeaker(\'' + window.escHtml(s.id) + '\')"><i class="fa-solid fa-pen"></i> Edit</button>' +
          '<button class="btn btn-sm btn-danger" onclick="confirmSpeakerDelete(\'' + window.escHtml(s.id) + '\')"><i class="fa-solid fa-trash"></i> Delete</button>' +
          "</div></div>"
        );
      })
      .join("");

    renderPagination(total, totalPages, startIdx, pageItems.length);
  }

  function renderPagination(total, totalPages, startIdx, count) {
    const infoEl = document.getElementById("speakersPaginationInfo");
    const btnsEl = document.getElementById("speakersPaginationBtns");
    if (infoEl) {
      infoEl.textContent =
        total === 0
          ? "Showing 0 of 0 speakers"
          : "Showing " + (startIdx + 1) + "-" + (startIdx + count) + " of " + total + " speakers";
    }
    if (!btnsEl) return;

    let html =
      '<button class="page-btn" ' +
      (currentPage <= 1 ? "disabled" : 'onclick="goSpeakerPage(' + (currentPage - 1) + ')"') +
      ' aria-label="Previous page"><i class="fa-solid fa-chevron-left"></i></button>';

    for (let p = 1; p <= totalPages; p++) {
      html +=
        '<button class="page-btn ' +
        (p === currentPage ? "active" : "") +
        '" onclick="goSpeakerPage(' + p + ')">' + p + "</button>";
    }

    html +=
      '<button class="page-btn" ' +
      (currentPage >= totalPages ? "disabled" : 'onclick="goSpeakerPage(' + (currentPage + 1) + ')"') +
      ' aria-label="Next page"><i class="fa-solid fa-chevron-right"></i></button>';

    btnsEl.innerHTML = html;
  }

  window.goSpeakerPage = function (page) {
    currentPage = page;
    renderSpeakers();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ── Add Speaker Photo Preview ── */
  if (photoInput) {
    photoInput.addEventListener("change", function () {
      const file = this.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (e) {
        uploadedPhotoDataUrl = e.target.result;
        const preview = document.getElementById("photoPreview");
        if (preview) {
          preview.src = uploadedPhotoDataUrl;
          preview.style.display = "block";
        }
      };
      reader.readAsDataURL(file);
    });
  }

  /* ── Edit Speaker Photo Preview ── */
  if (editPhotoInput) {
    editPhotoInput.addEventListener("change", function () {
      const file = this.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (e) {
        editPhotoDataUrl = e.target.result;
        const preview = document.getElementById("editPhotoPreview");
        if (preview) {
          preview.src = editPhotoDataUrl;
          preview.style.display = "block";
        }
      };
      reader.readAsDataURL(file);
    });
  }

  /* ── Add Speaker Form ── */
  const addSpeakerForm = document.getElementById("addSpeakerForm");
  if (addSpeakerForm) {
    addSpeakerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("speakerName")?.value.trim();
      const org = document.getElementById("speakerOrg")?.value.trim();
      const desig = document.getElementById("speakerDesig")?.value.trim();
      const bio = document.getElementById("speakerBio")?.value.trim();

      if (!name || !org || !desig || !bio) {
        if (window.showToast) showToast("Please fill in all required fields.", "warning");
        return;
      }

      speakersList.unshift({
        id: "s" + Date.now(),
        name: name,
        organization: org,
        orgIcon: "fa-building-columns",
        designation: desig,
        bio: bio,
        photo: uploadedPhotoDataUrl || "",
      });

      renderSpeakers();
      uploadedPhotoDataUrl = "";
      const preview = document.getElementById("photoPreview");
      if (preview) {
        preview.src = "";
        preview.style.display = "none";
      }
      this.reset();
      closeModal("addSpeakerModal");
      if (window.showToast) showToast("Speaker added successfully.", "success");
    });
  }

  /* ── Edit Speaker Modal (Dynamic + Photo) ── */
  window.editSpeaker = function (id) {
    const s = speakersList.find(function (item) {
      return item.id === id;
    });
    if (!s) return;
    editingSpeakerId = id;
    editPhotoDataUrl = "";
    if (editPhotoInput) editPhotoInput.value = "";

    const nameInput = document.getElementById("editSpeakerName");
    const orgInput = document.getElementById("editSpeakerOrg");
    const desigInput = document.getElementById("editSpeakerDesig");
    const bioInput = document.getElementById("editSpeakerBio");
    const photoPreview = document.getElementById("editPhotoPreview");

    if (nameInput) nameInput.value = s.name;
    if (orgInput) orgInput.value = s.organization;
    if (desigInput) desigInput.value = s.designation;
    if (bioInput) bioInput.value = s.bio;
    if (photoPreview) {
      if (s.photo) {
        photoPreview.src = s.photo;
        photoPreview.style.display = "block";
      } else {
        photoPreview.src = "";
        photoPreview.style.display = "none";
      }
    }

    openModal("editSpeakerModal");
  };

  window.saveSpeakerEdit = function () {
    const s = speakersList.find(function (item) {
      return item.id === editingSpeakerId;
    });
    if (!s) return;

    const name = document.getElementById("editSpeakerName")?.value.trim();
    const org = document.getElementById("editSpeakerOrg")?.value.trim();
    const desig = document.getElementById("editSpeakerDesig")?.value.trim();
    const bio = document.getElementById("editSpeakerBio")?.value.trim();

    if (!name || !org || !desig || !bio) {
      if (window.showToast) showToast("Please fill in all fields.", "warning");
      return;
    }

    s.name = name;
    s.organization = org;
    s.designation = desig;
    s.bio = bio;
    if (editPhotoDataUrl) {
      s.photo = editPhotoDataUrl;
    }

    editPhotoDataUrl = "";
    renderSpeakers();
    closeModal("editSpeakerModal");
    if (window.showToast) showToast("Speaker updated successfully.", "success");
  };

  /* ── Delete Speaker ── */
  let pendingDeleteId = null;
  window.confirmSpeakerDelete = function (id) {
    pendingDeleteId = id;
    openModal("deleteModal");
  };

  const confirmBtn = document.getElementById("confirmDeleteBtn");
  if (confirmBtn) {
    confirmBtn.addEventListener("click", function () {
      speakersList = speakersList.filter(function (s) {
        return s.id !== pendingDeleteId;
      });
      renderSpeakers();
      closeModal("deleteModal");
      if (window.showToast) showToast("Speaker deleted.", "success");
    });
  }

  loadSpeakers();
})();
