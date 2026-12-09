
/* =========================================
   MASTERMIND x CLOUD SERVER
   Complete Application Script
   Developer: MASTERMIND
========================================= */

"use strict";

/* =====================================
   APP CONFIGURATION
===================================== */

const APP = {
  name: "MASTERMIND x CLOUD SERVER",
  developer: "MASTERMIND"
};

const STORAGE_KEYS = {
  folders: "mastermind_cloud_folders",
  theme: "mastermind_cloud_theme"
};

const AVAILABLE_THEMES = [
  "midnight", "light", "oled", "slate",
  "ocean", "sky", "arctic", "royal",
  "purple", "galaxy", "lavender", "neon",
  "forest", "emerald", "mint", "earth",
  "sunset", "rose", "cherry", "gold",
  "coffee", "cyber", "crimson"
];

/* =====================================
   APPLICATION STATE
===================================== */

const state = {
  folders: [],
  media: [],
  searchQuery: "",
  mediaSearchQuery: "",
  mediaFilter: "all",
  mediaSort: "newest",
  selectedMediaIds: [],
  currentPage: "Dashboard"
};

/* =====================================
   DOM ELEMENTS
===================================== */

const elements = {
  sidebar: document.getElementById("sidebar"),
  menuButton: document.getElementById("menuButton"),

  uploadButton: document.getElementById("uploadButton"),
  fileInput: document.getElementById("fileInput"),

  createFolderButton: document.getElementById("createFolderButton"),
  folderGrid: document.getElementById("folderGrid"),
  mediaGrid: document.getElementById("mediaGrid"),

  searchInput: document.getElementById("searchInput"),
  themeSelect: document.getElementById("themeSelect"),

  mediaSearchInput: document.getElementById("mediaSearchInput"),
  mediaFilter: document.getElementById("mediaFilter"),
  mediaSort: document.getElementById("mediaSort"),
  mediaResultCount: document.getElementById("mediaResultCount"),

  selectAllMedia: document.getElementById("selectAllMedia"),
  selectedMediaCount: document.getElementById("selectedMediaCount"),
  downloadSelectedButton: document.getElementById("downloadSelectedButton"),
  removeSelectedButton: document.getElementById("removeSelectedButton"),

  totalFiles: document.getElementById("totalFiles"),
  totalVideos: document.getElementById("totalVideos"),
  totalPhotos: document.getElementById("totalPhotos"),
  totalFolders: document.getElementById("totalFolders"),

  storageUsed: document.getElementById("storageUsed"),
  storageProgress: document.getElementById("storageProgress"),
  storageRemaining: document.getElementById("storageRemaining"),

  videoModal: document.getElementById("videoModal"),
  mainVideoPlayer: document.getElementById("mainVideoPlayer"),
  videoTitle: document.getElementById("videoTitle"),
  closeVideoButton: document.getElementById("closeVideoButton"),
  videoQualitySelect: document.getElementById("videoQualitySelect"),
  qualityStatus: document.getElementById("qualityStatus"),

  playbackSpeedSelect: document.getElementById("playbackSpeedSelect"),
  fullscreenButton: document.getElementById("fullscreenButton"),
  currentVideoTime: document.getElementById("currentVideoTime"),
  totalVideoDuration: document.getElementById("totalVideoDuration"),

  videoProgress: document.getElementById("videoProgress"),
  muteButton: document.getElementById("muteButton"),
  volumeSlider: document.getElementById("volumeSlider"),
  volumeValue: document.getElementById("volumeValue"),

  fileInfoModal: document.getElementById("fileInfoModal"),
  closeFileInfoButton: document.getElementById("closeFileInfoButton"),
  fileInfoIcon: document.getElementById("fileInfoIcon"),
  fileInfoName: document.getElementById("fileInfoName"),
  fileInfoType: document.getElementById("fileInfoType"),
  fileInfoSize: document.getElementById("fileInfoSize"),
  fileInfoModified: document.getElementById("fileInfoModified"),
  downloadFileButton: document.getElementById("downloadFileButton"),

  shareModal: document.getElementById("shareModal"),
  closeShareButton: document.getElementById("closeShareButton"),
  shareFileName: document.getElementById("shareFileName"),
  shareStatus: document.getElementById("shareStatus"),
  copyShareLinkButton: document.getElementById("copyShareLinkButton")
};

/* =====================================
   GENERAL HELPERS
===================================== */

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return entities[character];
  });
}

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 Bytes";
  }

  const units = ["Bytes", "KB", "MB", "GB", "TB"];

  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
}

function formatVideoTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "00:00";
  }

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  const mm = String(minutes).padStart(2, "0");
  const ss = String(remainingSeconds).padStart(2, "0");

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${mm}:${ss}`;
  }

  return `${mm}:${ss}`;
}

function createId() {
  return globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/* =====================================
   THEME SYSTEM
===================================== */

function applyTheme(theme) {
  const selectedTheme = AVAILABLE_THEMES.includes(theme)
    ? theme
    : "midnight";

  document.body.dataset.theme = selectedTheme;

  if (elements.themeSelect) {
    elements.themeSelect.value = selectedTheme;
  }

  try {
    localStorage.setItem(STORAGE_KEYS.theme, selectedTheme);
  } catch (error) {
    console.warn("Theme save error:", error);
  }
}

function setupThemeSelector() {
  let savedTheme = "midnight";

  try {
    savedTheme =
      localStorage.getItem(STORAGE_KEYS.theme) || "midnight";
  } catch (error) {
    console.warn("Theme loading error:", error);
  }

  applyTheme(savedTheme);

  elements.themeSelect?.addEventListener("change", event => {
    applyTheme(event.target.value);
  });
}

/* =====================================
   FOLDER STORAGE
===================================== */

function saveFolders() {
  try {
    localStorage.setItem(
      STORAGE_KEYS.folders,
      JSON.stringify(state.folders)
    );
  } catch (error) {
    console.error("Folder save error:", error);
    alert("Could not save folders in this browser.");
  }
}

function loadFolders() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.folders);
    const parsed = saved ? JSON.parse(saved) : [];

    state.folders = Array.isArray(parsed)
      ? parsed.filter(folder =>
          folder &&
          typeof folder.id === "string" &&
          typeof folder.name === "string"
        )
      : [];
  } catch (error) {
    console.error("Folder loading error:", error);
    state.folders = [];
  }
}

/* =====================================
   SIDEBAR
===================================== */

function toggleSidebar() {
  elements.sidebar?.classList.toggle("open");
}

function closeSidebar() {
  elements.sidebar?.classList.remove("open");
}

/* =====================================
   NAVIGATION HELPERS
===================================== */

function getDashboardSections() {
  const mainContent = document.querySelector(".main-content");

  if (!mainContent) return [];

  const selectors = [
    ".premium-welcome",
    ".premium-stats",
    ".premium-storage",
    ".quick-actions-section",
    ".activity-section",
    ".content-section"
  ];

  const sections = [];

  selectors.forEach(selector => {
    mainContent.querySelectorAll(selector).forEach(section => {
      if (!sections.includes(section)) {
        sections.push(section);
      }
    });
  });

  return sections;
}

function getNavigationPagePanel() {
  const mainContent = document.querySelector(".main-content");

  if (!mainContent) return null;

  let panel = document.getElementById("navigationPagePanel");

  if (!panel) {
    panel = document.createElement("section");
    panel.id = "navigationPagePanel";
    panel.className = "navigation-page-view";

    const footer = mainContent.querySelector(".footer");

    if (footer) {
      mainContent.insertBefore(panel, footer);
    } else {
      mainContent.appendChild(panel);
    }
  }

  return panel;
}

function getSectionByText(text) {
  const sections = document.querySelectorAll(".content-section");

  return Array.from(sections).find(section =>
    section.textContent.toLowerCase().includes(text.toLowerCase())
  ) || null;
}

function showDashboardSections() {
  getDashboardSections().forEach(section => {
    section.style.display = "";
  });

  const panel = getNavigationPagePanel();

  if (panel) {
    panel.style.display = "none";
    panel.innerHTML = "";
  }
}

function showOnlySection(section) {
  const panel = getNavigationPagePanel();

  getDashboardSections().forEach(item => {
    item.style.display = item === section ? "" : "none";
  });

  if (panel) {
    panel.style.display = "none";
    panel.innerHTML = "";
  }
}

function createPageHeading(title, description) {
  return `
    <div class="navigation-page-heading">
      <span>MASTERMIND WORKSPACE</span>
      <h1>${escapeHTML(title)}</h1>
      <p>${escapeHTML(description)}</p>
    </div>
  `;
}

function createInfoCard(icon, title, description) {
  return `
    <div class="navigation-info-card">
      <div class="navigation-info-icon">${icon}</div>
      <h3>${escapeHTML(title)}</h3>
      <p>${escapeHTML(description)}</p>
    </div>
  `;
}

/* =====================================
   NAVIGATION PAGE RENDERING
===================================== */

function renderNavigationPage(page) {
  const panel = getNavigationPagePanel();

  if (!panel) return;

  const sections = getDashboardSections();

  const folderSection =
    document.getElementById("folderGrid")?.closest(".content-section") ||
    getSectionByText("Folders");

  const mediaSection =
    document.getElementById("mediaGrid")?.closest(".content-section") ||
    getSectionByText("Media");

  if (page === "Dashboard") {
    showDashboardSections();
    return;
  }

  if (page === "All Files") {
    if (mediaSection) {
      showOnlySection(mediaSection);
    } else {
      showPageMessage(
        "All Files",
        "Your media library.",
        "No media library section was found in the current HTML."
      );
    }

    return;
  }

  if (page === "Folders") {
    if (folderSection) {
      showOnlySection(folderSection);
    } else {
      showPageMessage(
        "Folders",
        "Manage your folders.",
        "The folder section could not be found in the current HTML."
      );
    }

    return;
  }

  // Hide dashboard sections for custom pages.
  sections.forEach(section => {
    section.style.display = "none";
  });

  panel.style.display = "block";

  if (page === "Recent") {
    panel.innerHTML = `
      ${createPageHeading(
        "Recent Files",
        "Your recently selected files."
      )}

      <div class="navigation-page-content">
        <p class="navigation-page-description">
          Recently selected files are shown below.
        </p>

        <div id="recentMediaGrid" class="navigation-media-placeholder"></div>
      </div>
    `;

    const recentGrid = panel.querySelector("#recentMediaGrid");

    if (recentGrid) {
      recentGrid.innerHTML = renderMediaCardsHTML(
        [...state.media].sort(
          (a, b) => b.lastModified - a.lastModified
        )
      );
    }

    return;
  }

  if (page === "Shared Files") {
    panel.innerHTML = `
      ${createPageHeading(
        "Shared Files",
        "Manage your shared file workspace."
      )}

      ${createInfoCard(
        "🔗",
        "Cloud Sharing Not Connected",
        "Permanent public share links require a cloud storage backend and server-side sharing system."
      )}

      <div class="navigation-page-content">
        <h3>Available Feature</h3>
        <p>
          Open All Files and click the Share button on a file
          to view its current sharing status.
        </p>

        <button
          type="button"
          class="primary-button"
          id="goToAllFilesButton"
        >
          Browse All Files →
        </button>
      </div>
    `;

    panel.querySelector("#goToAllFilesButton")
      ?.addEventListener("click", () => navigateToPage("All Files"));

    return;
  }

  if (page === "Trash") {
    panel.innerHTML = `
      ${createPageHeading(
        "Trash",
        "Review your deleted files area."
      )}

      ${createInfoCard(
        "🗑️",
        "Trash Is Not Available Yet",
        "The current version permanently removes selected media from the local workspace. A recoverable Trash system has not been implemented."
      )}
    `;

    return;
  }

  if (page === "Themes") {
    panel.innerHTML = `
      ${createPageHeading(
        "Themes",
        "Customize the appearance of your workspace."
      )}

      <div class="navigation-page-content">
        <h3>Choose Your Theme</h3>
        <p>
          Select from 23 available themes. Your theme preference
          is saved in this browser.
        </p>

        <button
          type="button"
          class="primary-button"
          id="openThemeSelectorButton"
        >
          Open Theme Selector →
        </button>
      </div>
    `;

    panel.querySelector("#openThemeSelectorButton")
      ?.addEventListener("click", () => {
        elements.themeSelect?.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });

        elements.themeSelect?.focus();
      });

    return;
  }

  if (page === "Settings") {
    panel.innerHTML = `
      ${createPageHeading(
        "Settings",
        "Manage your workspace preferences."
      )}

      <div class="navigation-page-content">
        <h3>Appearance</h3>
        <p>
          Current theme:
          <strong>${escapeHTML(document.body.dataset.theme || "midnight")}</strong>
        </p>

        <button
          type="button"
          class="primary-button"
          id="settingsThemeButton"
        >
          Change Theme
        </button>
      </div>

      <div class="navigation-page-content">
        <h3>Workspace Mode</h3>
        <p>
          Local Browser Mode. Folder names and theme preferences
          are stored in this browser. Selected media files are temporary.
          Files are not uploaded to a cloud server.
        </p>
      </div>

      <div class="navigation-page-content">
        <h3>About</h3>
        <p>
          <strong>${escapeHTML(APP.name)}</strong><br>
          Developer: ${escapeHTML(APP.developer)}<br>
          Version: 1.0 — Local Frontend Edition
        </p>
      </div>
    `;

    panel.querySelector("#settingsThemeButton")
      ?.addEventListener("click", () => {
        navigateToPage("Themes");
      });

    return;
  }

  showPageMessage(
    "Page Not Found",
    "This workspace page is not available.",
    "Please choose another menu item."
  );
}

function showPageMessage(title, description, message) {
  const panel = getNavigationPagePanel();

  if (!panel) return;

  getDashboardSections().forEach(section => {
    section.style.display = "none";
  });

  panel.style.display = "block";

  panel.innerHTML = `
    ${createPageHeading(title, description)}
    ${createInfoCard("ℹ️", title, message)}
  `;
}

function navigateToPage(page) {
  const validPages = [
    "Dashboard",
    "All Files",
    "Folders",
    "Shared Files",
    "Recent",
    "Trash",
    "Themes",
    "Settings"
  ];

  if (!validPages.includes(page)) return;

  state.currentPage = page;

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle(
      "active",
      link.dataset.page === page
    );
  });

  renderNavigationPage(page);

  closeSidebar();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function setupNavigation() {
  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      navigateToPage(link.dataset.page);
    });
  });

  navigateToPage("Dashboard");
}

/* =====================================
   FOLDER MANAGEMENT
===================================== */

function createFolder() {
  const name = prompt("Enter your new folder name:");

  if (!name || !name.trim()) return;

  const cleanName = name.trim();

  const duplicate = state.folders.some(folder =>
    folder.name.toLowerCase() === cleanName.toLowerCase()
  );

  if (duplicate) {
    alert("A folder with this name already exists!");
    return;
  }

  state.folders.unshift({
    id: createId(),
    name: cleanName,
    createdAt: new Date().toISOString()
  });

  saveFolders();
  renderFolders();
  updateStatistics();
}

function renameFolder(id) {
  const folder = state.folders.find(item => item.id === id);

  if (!folder) return;

  const newName = prompt(
    "Enter the new folder name:",
    folder.name
  );

  if (!newName || !newName.trim()) return;

  const cleanName = newName.trim();

  const duplicate = state.folders.some(item =>
    item.id !== id &&
    item.name.toLowerCase() === cleanName.toLowerCase()
  );

  if (duplicate) {
    alert("A folder with this name already exists!");
    return;
  }

  folder.name = cleanName;

  saveFolders();
  renderFolders();
}

function deleteFolder(id) {
  const folder = state.folders.find(item => item.id === id);

  if (!folder) return;

  if (!confirm(`Are you sure you want to delete "${folder.name}"?`)) {
    return;
  }

  state.folders = state.folders.filter(item => item.id !== id);

  saveFolders();
  renderFolders();
  updateStatistics();
}

function renderFolders() {
  if (!elements.folderGrid) return;

  const query = state.searchQuery.trim().toLowerCase();

  const filteredFolders = state.folders.filter(folder =>
    folder.name.toLowerCase().includes(query)
  );

  if (filteredFolders.length === 0) {
    elements.folderGrid.innerHTML = query
      ? `<div class="empty-state">
           <span>🔎</span>
           No folders found for "${escapeHTML(query)}".
         </div>`
      : `<div class="empty-state">
           <span>📂</span>
           No folders yet. Create your first folder!
         </div>`;

    return;
  }

  elements.folderGrid.innerHTML = filteredFolders.map(folder => `
    <article class="folder-card">
      <div class="folder-card-top">
        <span class="folder-icon">📁</span>
      </div>

      <h3>${escapeHTML(folder.name)}</h3>
      <p>Created folder</p>

      <div class="folder-actions">
        <button
          class="folder-action rename-action"
          data-action="rename"
          data-id="${escapeHTML(folder.id)}"
          type="button"
        >Rename</button>

        <button
          class="folder-action delete-action"
          data-action="delete"
          data-id="${escapeHTML(folder.id)}"
          type="button"
        >Delete</button>
      </div>
    </article>
  `).join("");
}

function setupFolderActions() {
  elements.folderGrid?.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;

    if (button.dataset.action === "rename") {
      renameFolder(id);
    }

    if (button.dataset.action === "delete") {
      deleteFolder(id);
    }
  });
}

function setupSearch() {
  elements.searchInput?.addEventListener("input", event => {
    state.searchQuery = event.target.value;
    renderFolders();
  });
}

/* =====================================
   MEDIA HELPERS
===================================== */

function getFileType(file) {
  if (file.type.startsWith("image/")) return "photo";
  if (file.type.startsWith("video/")) return "video";
  return "file";
}

function getFileIcon(type) {
  if (type === "photo") return "🖼️";
  if (type === "video") return "🎬";
  return "📄";
}

/* =====================================
   MEDIA SEARCH AND SORTING
===================================== */

function getFilteredMedia() {
  const query = state.mediaSearchQuery.trim().toLowerCase();

  const filteredMedia = state.media.filter(file => {
    const matchesName = file.name.toLowerCase().includes(query);

    const matchesType =
      state.mediaFilter === "all" ||
      file.type === state.mediaFilter;

    return matchesName && matchesType;
  });

  const sortedMedia = [...filteredMedia];

  switch (state.mediaSort) {
    case "newest":
      sortedMedia.sort((a, b) => b.lastModified - a.lastModified);
      break;

    case "oldest":
      sortedMedia.sort((a, b) => a.lastModified - b.lastModified);
      break;

    case "name-asc":
      sortedMedia.sort((a, b) =>
        a.name.localeCompare(b.name, undefined, {
          numeric: true,
          sensitivity: "base"
        })
      );
      break;

    case "name-desc":
      sortedMedia.sort((a, b) =>
        b.name.localeCompare(a.name, undefined, {
          numeric: true,
          sensitivity: "base"
        })
      );
      break;

    case "largest":
      sortedMedia.sort((a, b) => b.size - a.size);
      break;

    case "smallest":
      sortedMedia.sort((a, b) => a.size - b.size);
      break;

    default:
      sortedMedia.sort((a, b) => b.lastModified - a.lastModified);
  }

  return sortedMedia;
}

function setupMediaSearchAndFilter() {
  elements.mediaSearchInput?.addEventListener("input", event => {
    state.mediaSearchQuery = event.target.value;
    renderMedia();
  });

  elements.mediaFilter?.addEventListener("change", event => {
    state.mediaFilter = event.target.value;
    renderMedia();
  });

  elements.mediaSort?.addEventListener("change", event => {
    state.mediaSort = event.target.value;
    renderMedia();
  });
}

/* =====================================
   BULK SELECTION
===================================== */

function getSelectedMedia() {
  return state.media.filter(file =>
    state.selectedMediaIds.includes(file.id)
  );
}

function updateBulkSelectionUI() {
  const visibleMedia = getFilteredMedia();
  const selectedCount = state.selectedMediaIds.length;

  if (elements.selectedMediaCount) {
    elements.selectedMediaCount.textContent =
      `${selectedCount} ${selectedCount === 1 ? "file" : "files"} selected`;
  }

  if (elements.downloadSelectedButton) {
    elements.downloadSelectedButton.disabled = selectedCount === 0;
  }

  if (elements.removeSelectedButton) {
    elements.removeSelectedButton.disabled = selectedCount === 0;
  }

  if (elements.selectAllMedia) {
    const visibleSelectedCount = visibleMedia.filter(file =>
      state.selectedMediaIds.includes(file.id)
    ).length;

    elements.selectAllMedia.checked =
      visibleMedia.length > 0 &&
      visibleSelectedCount === visibleMedia.length;

    elements.selectAllMedia.indeterminate =
      visibleSelectedCount > 0 &&
      visibleSelectedCount < visibleMedia.length;

    elements.selectAllMedia.disabled = visibleMedia.length === 0;
  }
}

function toggleMediaSelection(id, isSelected) {
  const exists = state.media.some(file => file.id === id);

  if (!exists) return;

  if (isSelected) {
    if (!state.selectedMediaIds.includes(id)) {
      state.selectedMediaIds.push(id);
    }
  } else {
    state.selectedMediaIds =
      state.selectedMediaIds.filter(selectedId => selectedId !== id);
  }

  updateBulkSelectionUI();
}

function toggleSelectAllVisible() {
  const visibleMedia = getFilteredMedia();
  const shouldSelect = elements.selectAllMedia.checked;

  visibleMedia.forEach(file => {
    const alreadySelected = state.selectedMediaIds.includes(file.id);

    if (shouldSelect && !alreadySelected) {
      state.selectedMediaIds.push(file.id);
    }

    if (!shouldSelect && alreadySelected) {
      state.selectedMediaIds =
        state.selectedMediaIds.filter(id => id !== file.id);
    }
  });

  renderMedia();
}

function downloadSelectedFiles() {
  const selectedFiles = getSelectedMedia();

  if (selectedFiles.length === 0) return;

  selectedFiles.forEach(file => {
    if (!file.downloadUrl) return;

    const link = document.createElement("a");

    link.href = file.downloadUrl;
    link.download = file.name;
    link.style.display = "none";

    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  if (selectedFiles.length > 1) {
    alert(
      "Download requests sent. Your browser may ask permission to download multiple files."
    );
  }
}

function revokeFileUrls(file) {
  if (file.previewUrl) {
    URL.revokeObjectURL(file.previewUrl);
  }

  if (file.downloadUrl) {
    URL.revokeObjectURL(file.downloadUrl);
  }
}

function removeSelectedFiles() {
  const selectedFiles = getSelectedMedia();

  if (selectedFiles.length === 0) return;

  const confirmed = confirm(
    `Remove ${selectedFiles.length} selected file(s) from this page?`
  );

  if (!confirmed) return;

  selectedFiles.forEach(revokeFileUrls);

  const selectedIds = new Set(state.selectedMediaIds);

  state.media = state.media.filter(file =>
    !selectedIds.has(file.id)
  );

  state.selectedMediaIds = [];

  renderMedia();
  updateStatistics();
}

function setupBulkActions() {
  elements.selectAllMedia?.addEventListener(
    "change",
    toggleSelectAllVisible
  );

  elements.downloadSelectedButton?.addEventListener(
    "click",
    downloadSelectedFiles
  );

  elements.removeSelectedButton?.addEventListener(
    "click",
    removeSelectedFiles
  );

  elements.mediaGrid?.addEventListener("change", event => {
    const checkbox = event.target.closest("[data-select-media]");

    if (!checkbox) return;

    toggleMediaSelection(
      checkbox.dataset.selectMedia,
      checkbox.checked
    );
  });
}

/* =====================================
   SHARE SYSTEM
===================================== */

function closeShareModal() {
  if (!elements.shareModal) return;

  elements.shareModal.style.display = "none";
  elements.shareModal.setAttribute("aria-hidden", "true");

  document.body.classList.remove("share-modal-open");
}

function openShareModal(file) {
  if (!file || !elements.shareModal) return;

  if (elements.shareFileName) {
    elements.shareFileName.textContent = file.name;
  }

  if (elements.shareStatus) {
    elements.shareStatus.textContent =
      "Permanent share link is not available yet. Cloud storage and backend setup are required.";
  }

  if (elements.copyShareLinkButton) {
    elements.copyShareLinkButton.disabled = true;
  }

  elements.shareModal.style.display = "flex";
  elements.shareModal.setAttribute("aria-hidden", "false");

  document.body.classList.add("share-modal-open");
}

function setupMediaSharing() {
  elements.closeShareButton?.addEventListener(
    "click",
    closeShareModal
  );

  elements.shareModal?.addEventListener("click", event => {
    if (event.target === elements.shareModal) {
      closeShareModal();
    }
  });

  elements.mediaGrid?.addEventListener("click", event => {
    const shareButton = event.target.closest("[data-share-id]");

    if (!shareButton) return;

    event.stopPropagation();

    const file = state.media.find(
      item => item.id === shareButton.dataset.shareId
    );

    if (file) openShareModal(file);
  });

  document.addEventListener("keydown", event => {
    if (
      event.key === "Escape" &&
      elements.shareModal?.style.display === "flex"
    ) {
      closeShareModal();
    }
  });
}

/* =====================================
   VIDEO QUALITY STATUS
===================================== */

function setQualityStatus(active) {
  if (!elements.qualityStatus) return;

  const statusText = elements.qualityStatus.querySelector(
    ".quality-status-text"
  );

  const statusLabel = elements.qualityStatus.querySelector(
    ".quality-status-label"
  );

  elements.qualityStatus.classList.toggle("is-ready", !active);

  if (statusText) {
    statusText.textContent = active
      ? "Current Quality: Original"
      : "Player Status: Ready";
  }

  if (statusLabel) {
    statusLabel.textContent = active ? "ACTIVE" : "READY";
  }
}

/* =====================================
   VIDEO CONTROL RESET
===================================== */

function resetVideoQuality() {
  if (elements.videoQualitySelect) {
    elements.videoQualitySelect.value = "original";
  }
}

function resetPlaybackSpeed() {
  if (elements.playbackSpeedSelect) {
    elements.playbackSpeedSelect.value = "1";
  }

  if (elements.mainVideoPlayer) {
    elements.mainVideoPlayer.playbackRate = 1;
  }
}

function resetVideoTime() {
  if (elements.currentVideoTime) {
    elements.currentVideoTime.textContent = "00:00";
  }

  if (elements.totalVideoDuration) {
    elements.totalVideoDuration.textContent = "00:00";
  }

  if (elements.videoProgress) {
    elements.videoProgress.value = "0";
  }
}

/* =====================================
   VIDEO PROGRESS AND TIME
===================================== */

function updateVideoTime() {
  const player = elements.mainVideoPlayer;

  if (!player) return;

  const currentTime = player.currentTime;
  const duration = player.duration;

  if (elements.currentVideoTime) {
    elements.currentVideoTime.textContent =
      formatVideoTime(currentTime);
  }

  if (elements.totalVideoDuration) {
    elements.totalVideoDuration.textContent =
      formatVideoTime(duration);
  }

  if (elements.videoProgress) {
    if (Number.isFinite(duration) && duration > 0) {
      const progress = (currentTime / duration) * 100;

      elements.videoProgress.value = String(
        Math.min(100, Math.max(0, progress))
      );
    } else {
      elements.videoProgress.value = "0";
    }
  }
}

function seekVideo() {
  const player = elements.mainVideoPlayer;
  const progress = elements.videoProgress;

  if (!player || !progress) return;

  const duration = player.duration;

  if (!Number.isFinite(duration) || duration <= 0) return;

  const percentage = Number(progress.value) / 100;

  player.currentTime = duration * percentage;

  updateVideoTime();
}

/* =====================================
   VOLUME AND MUTE
===================================== */

function updateVolumeUI() {
  const player = elements.mainVideoPlayer;

  if (!player) return;

  const volume = player.volume;
  const isMuted = player.muted || volume === 0;

  if (elements.volumeSlider) {
    elements.volumeSlider.value = String(volume);
  }

  if (elements.volumeValue) {
    const displayedVolume = isMuted
      ? 0
      : Math.round(volume * 100);

    elements.volumeValue.textContent = `${displayedVolume}%`;
  }

  if (elements.muteButton) {
    elements.muteButton.textContent = isMuted
      ? "🔇 Unmute"
      : "🔊 Mute";

    elements.muteButton.setAttribute(
      "aria-pressed",
      String(isMuted)
    );

    elements.muteButton.setAttribute(
      "aria-label",
      isMuted ? "Unmute video" : "Mute video"
    );
  }
}

function changeVolume() {
  const player = elements.mainVideoPlayer;
  const slider = elements.volumeSlider;

  if (!player || !slider) return;

  const newVolume = Math.min(
    1,
    Math.max(0, Number(slider.value))
  );

  player.volume = newVolume;
  player.muted = newVolume === 0;

  updateVolumeUI();
}

function toggleMute() {
  const player = elements.mainVideoPlayer;

  if (!player) return;

  if (player.muted || player.volume === 0) {
    if (player.volume === 0) {
      player.volume = 0.5;
    }

    player.muted = false;
  } else {
    player.muted = true;
  }

  updateVolumeUI();
}

/* =====================================
   FULLSCREEN
===================================== */

function updateFullscreenButton() {
  if (!elements.fullscreenButton) return;

  const isFullscreen =
    document.fullscreenElement === elements.mainVideoPlayer;

  elements.fullscreenButton.textContent = isFullscreen
    ? "⛶ Exit Fullscreen"
    : "⛶ Fullscreen";

  elements.fullscreenButton.setAttribute(
    "aria-pressed",
    String(isFullscreen)
  );
}

async function toggleFullscreen() {
  const player = elements.mainVideoPlayer;

  if (!player) return;

  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }

    if (player.requestFullscreen) {
      await player.requestFullscreen();
      return;
    }

    if (player.webkitEnterFullscreen) {
      player.webkitEnterFullscreen();
      return;
    }

    alert("Fullscreen is not supported by this browser.");
  } catch (error) {
    console.error("Fullscreen error:", error);
    alert("Could not change fullscreen mode. Please try again.");
  }
}

/* =====================================
   VIDEO PLAYER CLOSE
===================================== */

function closeVideoPlayer() {
  if (!elements.videoModal) return;

  if (document.fullscreenElement) {
    document.exitFullscreen().catch(error => {
      console.log("Could not exit fullscreen:", error);
    });
  }

  elements.mainVideoPlayer?.pause();

  if (elements.mainVideoPlayer) {
    elements.mainVideoPlayer.removeAttribute("src");
    elements.mainVideoPlayer.load();
  }

  resetVideoQuality();
  resetPlaybackSpeed();
  resetVideoTime();

  setQualityStatus(false);
  updateVolumeUI();

  elements.videoModal.style.display = "none";
  elements.videoModal.setAttribute("aria-hidden", "true");

  document.body.classList.remove("video-modal-open");

  updateFullscreenButton();
}

/* =====================================
   VIDEO PLAYER OPEN
===================================== */

function openVideoPlayer(file) {
  if (
    !file ||
    !file.previewUrl ||
    !elements.videoModal ||
    !elements.mainVideoPlayer
  ) {
    return;
  }

  resetVideoQuality();
  resetPlaybackSpeed();
  resetVideoTime();

  if (elements.videoTitle) {
    elements.videoTitle.textContent = file.name;
  }

  elements.mainVideoPlayer.src = file.previewUrl;

  elements.videoModal.style.display = "flex";
  elements.videoModal.setAttribute("aria-hidden", "false");

  document.body.classList.add("video-modal-open");

  setQualityStatus(true);
  updateFullscreenButton();
  updateVolumeUI();

  elements.mainVideoPlayer.load();

  const playAttempt = elements.mainVideoPlayer.play();

  if (playAttempt && typeof playAttempt.catch === "function") {
    playAttempt.catch(error => {
      console.log("Video playback needs user interaction:", error);
    });
  }
}

/* =====================================
   FILE INFORMATION
===================================== */

function closeFileInfo() {
  if (!elements.fileInfoModal) return;

  elements.fileInfoModal.style.display = "none";
  elements.fileInfoModal.setAttribute("aria-hidden", "true");

  if (elements.downloadFileButton) {
    elements.downloadFileButton.removeAttribute("href");

    elements.downloadFileButton.setAttribute(
      "aria-disabled",
      "true"
    );
  }

  document.body.classList.remove("file-info-modal-open");
}

function openFileInfo(file) {
  if (!file || !elements.fileInfoModal) return;

  if (elements.fileInfoIcon) {
    elements.fileInfoIcon.textContent = getFileIcon(file.type);
  }

  if (elements.fileInfoName) {
    elements.fileInfoName.textContent = file.name;
  }

  if (elements.fileInfoType) {
    elements.fileInfoType.textContent = file.mimeType || "Unknown";
  }

  if (elements.fileInfoSize) {
    elements.fileInfoSize.textContent = formatFileSize(file.size);
  }

  if (elements.fileInfoModified) {
    const modifiedDate = file.lastModified
      ? new Date(file.lastModified).toLocaleString()
      : "Unknown";

    elements.fileInfoModified.textContent = modifiedDate;
  }

  if (elements.downloadFileButton) {
    elements.downloadFileButton.href = file.downloadUrl;
    elements.downloadFileButton.download = file.name;

    elements.downloadFileButton.setAttribute(
      "aria-disabled",
      "false"
    );
  }

  elements.fileInfoModal.style.display = "flex";
  elements.fileInfoModal.setAttribute("aria-hidden", "false");

  document.body.classList.add("file-info-modal-open");
}

function setupFileInfo() {
  elements.closeFileInfoButton?.addEventListener(
    "click",
    closeFileInfo
  );

  elements.fileInfoModal?.addEventListener("click", event => {
    if (event.target === elements.fileInfoModal) {
      closeFileInfo();
    }
  });

  elements.downloadFileButton?.addEventListener("click", event => {
    if (!elements.downloadFileButton.href) {
      event.preventDefault();
    }
  });

  elements.mediaGrid?.addEventListener("click", event => {
    const infoButton = event.target.closest("[data-info-id]");

    if (!infoButton) return;

    event.stopPropagation();

    const file = state.media.find(
      item => item.id === infoButton.dataset.infoId
    );

    if (file) openFileInfo(file);
  });
}

/* =====================================
   VIDEO PLAYER SETUP
===================================== */

function setupVideoPlayer() {
  const player = elements.mainVideoPlayer;

  elements.videoModal?.addEventListener("click", event => {
    if (event.target === elements.videoModal) {
      closeVideoPlayer();
    }
  });

  elements.closeVideoButton?.addEventListener(
    "click",
    closeVideoPlayer
  );

  elements.playbackSpeedSelect?.addEventListener("change", () => {
    if (!player) return;

    const selectedSpeed =
      Number(elements.playbackSpeedSelect.value);

    const allowedSpeeds = [
      0.5, 0.75, 1, 1.25, 1.5, 2
    ];

    if (allowedSpeeds.includes(selectedSpeed)) {
      player.playbackRate = selectedSpeed;
    } else {
      resetPlaybackSpeed();
    }
  });

  player?.addEventListener("loadedmetadata", updateVideoTime);
  player?.addEventListener("timeupdate", updateVideoTime);
  player?.addEventListener("durationchange", updateVideoTime);
  player?.addEventListener("ended", updateVideoTime);

  elements.videoProgress?.addEventListener("input", seekVideo);
  elements.volumeSlider?.addEventListener("input", changeVolume);
  elements.muteButton?.addEventListener("click", toggleMute);

  player?.addEventListener("volumechange", updateVolumeUI);

  elements.fullscreenButton?.addEventListener(
    "click",
    toggleFullscreen
  );

  document.addEventListener(
    "fullscreenchange",
    updateFullscreenButton
  );

  elements.videoQualitySelect?.addEventListener("change", () => {
    if (elements.videoQualitySelect.value !== "original") {
      resetVideoQuality();

      alert(
        "Additional video qualities will be available after cloud video processing is connected."
      );
    }
  });

  document.addEventListener("keydown", event => {
    const isPlayerOpen =
      elements.videoModal?.style.display === "flex";

    const isFileInfoOpen =
      elements.fileInfoModal?.style.display === "flex";

    if (isFileInfoOpen && event.key === "Escape") {
      closeFileInfo();
      return;
    }

    if (!isPlayerOpen) return;

    if (event.key === "Escape") {
      if (!document.fullscreenElement) {
        closeVideoPlayer();
      }

      return;
    }

    if (event.ctrlKey || event.altKey || event.metaKey) {
      return;
    }

    const target = event.target;

    const isTyping =
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement ||
      target?.isContentEditable;

    const isOtherControl =
      target instanceof HTMLButtonElement ||
      target instanceof HTMLAnchorElement;

    if (isTyping || isOtherControl) return;

    if (event.code === "Space") {
      event.preventDefault();

      if (!player) return;

      if (player.paused) {
        const playAttempt = player.play();

        if (
          playAttempt &&
          typeof playAttempt.catch === "function"
        ) {
          playAttempt.catch(error => {
            console.log("Playback needs user interaction:", error);
          });
        }
      } else {
        player.pause();
      }
    }

    if (event.key.toLowerCase() === "f") {
      event.preventDefault();
      toggleFullscreen();
    }
  });

  elements.mediaGrid?.addEventListener("click", event => {
    if (event.target.closest("button, a, input, label")) {
      return;
    }

    const card = event.target.closest("[data-media-id]");

    if (!card) return;

    const file = state.media.find(
      item => item.id === card.dataset.mediaId
    );

    if (file && file.type === "video") {
      openVideoPlayer(file);
    }
  });

  elements.mediaGrid?.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    if (event.target.closest("input, button, a, label")) {
      return;
    }

    const card = event.target.closest("[data-media-id]");

    if (!card) return;

    event.preventDefault();

    const file = state.media.find(
      item => item.id === card.dataset.mediaId
    );

    if (file && file.type === "video") {
      openVideoPlayer(file);
    }
  });
}

/* =====================================
   MEDIA CARD HTML
===================================== */

function renderMediaCardsHTML(mediaList) {
  if (!mediaList.length) {
    return `
      <div class="empty-state">
        <span>📂</span>
        No files available.
      </div>
    `;
  }

  return mediaList.map(file => {
    let preview = getFileIcon(file.type);

    if (file.type === "photo" && file.previewUrl) {
      preview = `
        <img
          src="${escapeHTML(file.previewUrl)}"
          alt="${escapeHTML(file.name)}"
          style="
            width:100%;
            height:100%;
            object-fit:cover;
            display:block;
          "
        >
      `;
    }

    if (file.type === "video" && file.previewUrl) {
      preview = `
        <video
          src="${escapeHTML(file.previewUrl)}"
          muted
          playsinline
          preload="metadata"
          style="
            width:100%;
            height:100%;
            object-fit:cover;
            display:block;
          "
        ></video>

        <span style="
          position:absolute;
          left:50%;
          top:50%;
          transform:translate(-50%,-50%);
          width:42px;
          height:42px;
          display:grid;
          place-items:center;
          border-radius:50%;
          background:rgba(0,0,0,0.7);
          color:white;
          font-size:19px;
          pointer-events:none;
        ">▶</span>
      `;
    }

    const videoAttributes = file.type === "video"
      ? `data-media-id="${escapeHTML(file.id)}"
         role="button"
         tabindex="0"
         aria-label="Play ${escapeHTML(file.name)}"`
      : "";

    const isSelected =
      state.selectedMediaIds.includes(file.id);

    return `
      <article class="media-card" ${videoAttributes}>
        <div class="media-selection-control">
          <label class="media-select-label">
            <input
              type="checkbox"
              data-select-media="${escapeHTML(file.id)}"
              ${isSelected ? "checked" : ""}
              aria-label="Select ${escapeHTML(file.name)}"
            >
            <span>Select</span>
          </label>
        </div>

        <div class="media-preview"
          style="position:relative;overflow:hidden;"
        >
          ${preview}
        </div>

        <div class="media-details">
          <h3 title="${escapeHTML(file.name)}">
            ${escapeHTML(file.name)}
          </h3>

          <p>${escapeHTML(formatFileSize(file.size))}</p>
          <p>${escapeHTML(file.mimeType)}</p>

          <div class="media-file-actions">
            <button
              type="button"
              class="folder-action"
              data-info-id="${escapeHTML(file.id)}"
            >ⓘ Info</button>

            <button
              type="button"
              class="folder-action"
              data-share-id="${escapeHTML(file.id)}"
            >↗ Share</button>

            <a
              class="folder-action"
              href="${escapeHTML(file.downloadUrl)}"
              download="${escapeHTML(file.name)}"
            >↓ Download</a>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

/* =====================================
   RENDER MEDIA
===================================== */

function renderMedia() {
  if (!elements.mediaGrid) return;

  const filteredMedia = getFilteredMedia();

  if (elements.mediaResultCount) {
    elements.mediaResultCount.textContent =
      `Showing ${filteredMedia.length} of ${state.media.length} files`;
  }

  if (filteredMedia.length === 0) {
    const message = state.media.length > 0
      ? "No matching files found. Try another search or filter."
      : "No files selected yet.";

    elements.mediaGrid.innerHTML = `
      <div class="empty-state">
        <span>🔎</span>
        ${escapeHTML(message)}
      </div>
    `;

    updateBulkSelectionUI();
    return;
  }

  elements.mediaGrid.innerHTML =
    renderMediaCardsHTML(filteredMedia);

  updateBulkSelectionUI();
}

/* =====================================
   CLEAR LOCAL MEDIA
===================================== */

function clearMediaPreviews() {
  closeVideoPlayer();
  closeFileInfo();
  closeShareModal();

  state.media.forEach(revokeFileUrls);

  state.selectedMediaIds = [];
}

/* =====================================
   FILE SELECTION
===================================== */

function handleFileSelection(event) {
  const files = Array.from(event.target.files || []);

  if (files.length === 0) return;

  clearMediaPreviews();

  state.media = files.map((file, index) => {
    const type = getFileType(file);

    return {
      id: `${Date.now()}-${index}-${createId()}`,
      name: file.name,
      size: file.size,
      type,
      mimeType: file.type || "Unknown",
      lastModified: file.lastModified,
      originalFile: file,

      previewUrl:
        type === "photo" || type === "video"
          ? URL.createObjectURL(file)
          : null,

      downloadUrl: URL.createObjectURL(file)
    };
  });

  renderMedia();
  updateStatistics();

  alert(`${files.length} file(s) selected successfully!`);

  event.target.value = "";
}

/* =====================================
   STATISTICS
===================================== */

function updateStatistics() {
  const videos = state.media.filter(
    file => file.type === "video"
  );

  const photos = state.media.filter(
    file => file.type === "photo"
  );

  const totalBytes = state.media.reduce(
    (total, file) => total + file.size,
    0
  );

  if (elements.totalFiles) {
    elements.totalFiles.textContent = state.media.length;
  }

  if (elements.totalVideos) {
    elements.totalVideos.textContent = videos.length;
  }

  if (elements.totalPhotos) {
    elements.totalPhotos.textContent = photos.length;
  }

  if (elements.totalFolders) {
    elements.totalFolders.textContent = state.folders.length;
  }

  if (elements.storageUsed) {
    elements.storageUsed.textContent =
      formatFileSize(totalBytes);
  }

  if (elements.storageProgress) {
    elements.storageProgress.style.width = "0%";
  }

  if (elements.storageRemaining) {
    elements.storageRemaining.textContent =
      "Selected file size (not cloud storage)";
  }
}

/* =====================================
   QUICK ACTIONS
===================================== */

function setupQuickActions() {
  document
    .getElementById("quickUploadButton")
    ?.addEventListener("click", () => {
      elements.uploadButton?.click();
    });

  document
    .getElementById("welcomeCreateFolderButton")
    ?.addEventListener("click", () => {
      elements.createFolderButton?.click();
    });

  document
    .getElementById("quickFolderButton")
    ?.addEventListener("click", () => {
      elements.createFolderButton?.click();
    });

  document
    .getElementById("quickMediaButton")
    ?.addEventListener("click", () => {
      navigateToPage("All Files");
    });
}

/* =====================================
   INITIALIZE APPLICATION
===================================== */

function initializeApp() {
  loadFolders();

  setupThemeSelector();

  elements.menuButton?.addEventListener(
    "click",
    toggleSidebar
  );

  elements.createFolderButton?.addEventListener(
    "click",
    createFolder
  );

  elements.uploadButton?.addEventListener("click", () => {
    elements.fileInput?.click();
  });

  elements.fileInput?.addEventListener(
    "change",
    handleFileSelection
  );

  setupNavigation();
  setupFolderActions();
  setupSearch();
  setupMediaSearchAndFilter();
  setupBulkActions();
  setupMediaSharing();
  setupVideoPlayer();
  setupFileInfo();
  setupQuickActions();

  if (elements.mainVideoPlayer) {
    elements.mainVideoPlayer.volume = 1;
    elements.mainVideoPlayer.muted = false;
  }

  resetVideoQuality();
  resetPlaybackSpeed();
  resetVideoTime();

  setQualityStatus(false);
  updateVolumeUI();
  updateFullscreenButton();

  if (elements.videoModal) {
    elements.videoModal.style.display = "none";
    elements.videoModal.setAttribute("aria-hidden", "true");
  }

  if (elements.fileInfoModal) {
    elements.fileInfoModal.style.display = "none";
    elements.fileInfoModal.setAttribute("aria-hidden", "true");
  }

  if (elements.shareModal) {
    elements.shareModal.style.display = "none";
    elements.shareModal.setAttribute("aria-hidden", "true");
  }

  renderFolders();
  renderMedia();
  updateStatistics();
}

/* =====================================
   START APPLICATION
===================================== */

document.addEventListener(
  "DOMContentLoaded",
  initializeApp
);

window.addEventListener(
  "beforeunload",
  clearMediaPreviews
);
