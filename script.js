
/* MASTERMIND x CLOUD SERVER
   Complete Frontend Application Script
*/

"use strict";

const STORAGE_KEYS = {
  folders: "mastermind_folders",
  theme: "mastermind_theme",
  media: "mastermind_media"
};

const DEFAULT_FOLDERS = [
  { id: "folder-videos", name: "Videos", createdAt: Date.now() },
  { id: "folder-photos", name: "Photos", createdAt: Date.now() },
  { id: "folder-documents", name: "Documents", createdAt: Date.now() }
];

let folders = [];
let mediaFiles = [];
let selectedMedia = new Set();
let currentMedia = null;
let currentPage = "Dashboard";
let currentFilter = "all";
let searchQuery = "";
let mediaSort = "newest";
let currentTheme = "dark";
let objectUrls = [];

const $ = (id) => document.getElementById(id);

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    showToast("Browser storage is full.");
  }
}

function createId() {
  return "item-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
}

function showToast(message) {
  let toast = $("appToast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "appToast";
    toast.className = "app-toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";

  const units = ["B", "KB", "MB", "GB", "TB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
}

function formatDate(date) {
  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function initializeApp() {
  folders = readStorage(STORAGE_KEYS.folders, DEFAULT_FOLDERS);
  mediaFiles = [];

  currentTheme = localStorage.getItem(STORAGE_KEYS.theme) || "dark";

  setupTheme();
  setupNavigation();
  setupUpload();
  setupFolders();
  setupSearchAndFilters();
  setupBulkActions();
  setupQuickActions();
  setupVideoPlayer();
  setupFileInfo();
  setupShareModal();
  setupSidebar();
  setupTeraBoxPreview();

  renderFolders();
  renderMedia();
  updateDashboard();
  updateStorageDisplay();

  window.addEventListener("keydown", handleKeyboardShortcuts);
}

function setupTheme() {
  document.documentElement.dataset.theme = currentTheme;

  const themeSelect = $("themeSelect");
  if (themeSelect) {
    themeSelect.value = currentTheme;

    themeSelect.addEventListener("change", () => {
      currentTheme = themeSelect.value;
      document.documentElement.dataset.theme = currentTheme;
      localStorage.setItem(STORAGE_KEYS.theme, currentTheme);
    });
  }
}

function setupNavigation() {
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();

      const page = link.dataset.page;
      if (page) renderNavigationPage(page);
    });
  });
}

function renderNavigationPage(page) {
  currentPage = page;

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.page === page);
  });

  const mainContent = document.querySelector(".main-content");

  if (mainContent) {
    mainContent.dataset.currentPage = page.toLowerCase().replace(/\s+/g, "-");
  }

  document.querySelectorAll(".content-section").forEach((section) => {
    section.classList.toggle(
      "active",
      section.dataset.page === page
    );
  });

  const title = $("pageTitle");
  if (title) title.textContent = page;

  if (page === "Dashboard") {
    setDashboardVisibility(true);
  } else {
    setDashboardVisibility(false);
    renderNavigationContent(page);
  }

  closeSidebarOnMobile();
}

function setDashboardVisibility(visible) {
  const dashboardSections = [
    ".premium-welcome",
    ".premium-stats",
    ".premium-storage",
    ".quick-actions-section",
    ".activity-section"
  ];

  dashboardSections.forEach((selector) => {
    const element = document.querySelector(selector);
    if (element) element.hidden = !visible;
  });

  const foldersSection = $("foldersSection");
  const mediaSection = $("mediaSection");

  if (foldersSection) foldersSection.hidden = !visible;
  if (mediaSection) mediaSection.hidden = !visible;
}

function renderNavigationContent(page) {
  const foldersSection = $("foldersSection");
  const mediaSection = $("mediaSection");

  if (foldersSection) foldersSection.hidden = page !== "Folders";
  if (mediaSection) mediaSection.hidden = page !== "All Files" && page !== "Recent";

  if (page === "Folders") renderFolders();
  if (page === "All Files" || page === "Recent") renderMedia();

  if (page === "Shared Files") {
    showToast("Shared links are managed through the Share option.");
  }

  if (page === "Trash") {
    showToast("Trash is not connected to cloud storage yet.");
  }

  if (page === "Themes") {
    showToast("Choose a theme from the theme selector.");
  }

  if (page === "Settings") {
    showToast("Settings are available in the top bar.");
  }
}

function setupUpload() {
  const uploadButton = $("uploadButton");
  const fileInput = $("fileInput");

  if (uploadButton && fileInput) {
    uploadButton.addEventListener("click", () => fileInput.click());
  }

  if (fileInput) {
    fileInput.addEventListener("change", (event) => {
      const files = Array.from(event.target.files || []);

      files.forEach((file) => {
        const url = URL.createObjectURL(file);
        objectUrls.push(url);

        mediaFiles.push({
          id: createId(),
          name: file.name,
          type: file.type,
          size: file.size,
          modified: Date.now(),
          url,
          file,
          folderId: null
        });
      });

      renderMedia();
      updateDashboard();
      updateStorageDisplay();

      if (files.length) {
        showToast(`${files.length} file(s) added in this browser.`);
      }

      fileInput.value = "";
    });
  }
}

function setupFolders() {
  const createButton = $("createFolderButton");

  if (createButton) {
    createButton.addEventListener("click", createFolder);
  }
}

function createFolder() {
  const name = prompt("Enter a folder name:");

  if (!name || !name.trim()) return;

  folders.push({
    id: createId(),
    name: name.trim(),
    createdAt: Date.now()
  });

  saveStorage(STORAGE_KEYS.folders, folders);
  renderFolders();
  updateDashboard();
  showToast("Folder created.");
}

function renderFolders() {
  const container = $("folderGrid");
  if (!container) return;

  container.innerHTML = "";

  folders.forEach((folder) => {
    const card = document.createElement("div");
    card.className = "folder-card";

    const count = mediaFiles.filter(
      (file) => file.folderId === folder.id
    ).length;

    card.innerHTML = `
      <div class="folder-icon">📁</div>
      <div class="folder-details">
        <h3>${escapeHTML(folder.name)}</h3>
        <p>${count} file(s)</p>
      </div>
      <button class="folder-delete" type="button" aria-label="Delete folder">×</button>
    `;

    card.querySelector(".folder-delete").addEventListener("click", (event) => {
      event.stopPropagation();

      if (!confirm(`Delete folder "${folder.name}"?`)) return;

      folders = folders.filter((item) => item.id !== folder.id);

      mediaFiles.forEach((file) => {
        if (file.folderId === folder.id) file.folderId = null;
      });

      saveStorage(STORAGE_KEYS.folders, folders);
      renderFolders();
      renderMedia();
      updateDashboard();
      showToast("Folder deleted.");
    });

    container.appendChild(card);
  });
}

function setupSearchAndFilters() {
  const searchInput = $("mediaSearchInput");
  const filter = $("mediaFilter");
  const sort = $("mediaSort");

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value.toLowerCase().trim();
      renderMedia();
    });
  }

  if (filter) {
    filter.addEventListener("change", () => {
      currentFilter = filter.value;
      renderMedia();
    });
  }

  if (sort) {
    sort.addEventListener("change", () => {
      mediaSort = sort.value;
      renderMedia();
    });
  }
}

function getFilteredMedia() {
  let result = [...mediaFiles];

  if (searchQuery) {
    result = result.filter((file) =>
      file.name.toLowerCase().includes(searchQuery)
    );
  }

  if (currentFilter === "videos") {
    result = result.filter((file) => file.type.startsWith("video/"));
  } else if (currentFilter === "photos") {
    result = result.filter((file) => file.type.startsWith("image/"));
  }

  if (currentPage === "Recent") {
    result.sort((a, b) => b.modified - a.modified);
    result = result.slice(0, 10);
  } else if (mediaSort === "oldest") {
    result.sort((a, b) => a.modified - b.modified);
  } else if (mediaSort === "name") {
    result.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    result.sort((a, b) => b.modified - a.modified);
  }

  return result;
}

function renderMedia() {
  const container = $("mediaGrid");
  if (!container) return;

  const files = getFilteredMedia();
  container.innerHTML = "";

  files.forEach((file) => {
    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");
    const card = document.createElement("article");

    card.className = "media-card";
    card.dataset.id = file.id;

    const preview = isImage
      ? `<img src="${file.url}" alt="${escapeHTML(file.name)}">`
      : isVideo
        ? `<video src="${file.url}" muted preload="metadata"></video>`
        : `<div class="media-file-icon">📄</div>`;

    card.innerHTML = `
      <label class="media-select">
        <input type="checkbox" class="media-checkbox" ${selectedMedia.has(file.id) ? "checked" : ""}>
        <span></span>
      </label>
      <div class="media-preview">${preview}</div>
      <div class="media-details">
        <h3 title="${escapeHTML(file.name)}">${escapeHTML(file.name)}</h3>
        <p>${formatBytes(file.size)} · ${formatDate(file.modified)}</p>
      </div>
      <div class="media-actions">
        <button type="button" class="media-open">Open</button>
        <button type="button" class="media-info">Info</button>
        <button type="button" class="media-share">Share</button>
      </div>
    `;

    card.querySelector(".media-checkbox").addEventListener("change", (event) => {
      if (event.target.checked) {
        selectedMedia.add(file.id);
      } else {
        selectedMedia.delete(file.id);
      }

      updateSelectionDisplay();
    });

    card.querySelector(".media-open").addEventListener("click", () => {
      if (isVideo) openVideo(file);
      else if (isImage) openImage(file);
      else showFileInfo(file);
    });

    card.querySelector(".media-info").addEventListener("click", () => {
      showFileInfo(file);
    });

    card.querySelector(".media-share").addEventListener("click", () => {
      openShare(file);
    });

    container.appendChild(card);
  });

  const resultCount = $("mediaResultCount");
  if (resultCount) {
    resultCount.textContent = `${files.length} item(s)`;
  }

  updateSelectionDisplay();
}

function openImage(file) {
  const modal = $("videoModal");
  const player = $("mainVideoPlayer");

  if (!modal || !player) {
    window.open(file.url, "_blank", "noopener");
    return;
  }

  player.pause();
  player.removeAttribute("src");
  player.load();

  const image = document.createElement("img");
  image.src = file.url;
  image.alt = file.name;
  image.style.maxWidth = "100%";
  image.style.maxHeight = "75vh";
  image.style.objectFit = "contain";

  const existingImage = modal.querySelector(".image-preview");
  if (existingImage) existingImage.remove();

  image.className = "image-preview";
  player.insertAdjacentElement("afterend", image);
  player.hidden = true;

  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");

  if ($("videoTitle")) $("videoTitle").textContent = file.name;
}

function openVideo(file) {
  const modal = $("videoModal");
  const player = $("mainVideoPlayer");

  if (!modal || !player) {
    window.open(file.url, "_blank", "noopener");
    return;
  }

  const oldImage = modal.querySelector(".image-preview");
  if (oldImage) oldImage.remove();

  player.hidden = false;
  player.src = file.url;
  player.load();

  currentMedia = file;

  if ($("videoTitle")) $("videoTitle").textContent = file.name;

  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");

  player.play().catch(() => {});
}

function closeVideo() {
  const modal = $("videoModal");
  const player = $("mainVideoPlayer");

  if (player) {
    player.pause();
    player.removeAttribute("src");
    player.load();
    player.hidden = false;
  }

  if (modal) {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");

    const image = modal.querySelector(".image-preview");
    if (image) image.remove();
  }

  currentMedia = null;
}

function setupVideoPlayer() {
  const closeButton = $("closeVideoButton");
  const player = $("mainVideoPlayer");
  const speed = $("playbackSpeedSelect");
  const volume = $("volumeSlider");
  const mute = $("muteButton");
  const fullscreen = $("fullscreenButton");
  const progress = $("videoProgress");

  if (closeButton) closeButton.addEventListener("click", closeVideo);

  if (speed && player) {
    speed.addEventListener("change", () => {
      player.playbackRate = Number(speed.value) || 1;
    });
  }

  if (volume && player) {
    volume.addEventListener("input", () => {
      player.volume = Number(volume.value);
      player.muted = player.volume === 0;

      if ($("volumeValue")) {
        $("volumeValue").textContent = `${Math.round(player.volume * 100)}%`;
      }
    });
  }

  if (mute && player) {
    mute.addEventListener("click", () => {
      player.muted = !player.muted;
      mute.textContent = player.muted ? "Unmute" : "Mute";
    });
  }

  if (fullscreen && player) {
    fullscreen.addEventListener("click", () => {
      if (player.requestFullscreen) {
        player.requestFullscreen().catch(() => {});
      }
    });
  }

  if (progress && player) {
    progress.addEventListener("input", () => {
      if (player.duration) {
        player.currentTime =
          (Number(progress.value) / 100) * player.duration;
      }
    });
  }

  if (player) {
    player.addEventListener("timeupdate", () => {
      if (player.duration) {
        if (progress) {
          progress.value = (player.currentTime / player.duration) * 100;
        }

        if ($("currentVideoTime")) {
          $("currentVideoTime").textContent = formatTime(player.currentTime);
        }

        if ($("totalVideoDuration")) {
          $("totalVideoDuration").textContent = formatTime(player.duration);
        }
      }
    });
  }
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

function setupFileInfo() {
  const closeButton = $("closeFileInfoButton");
  const downloadButton = $("downloadFileButton");

  if (closeButton) {
    closeButton.addEventListener("click", closeFileInfo);
  }

  if (downloadButton) {
    downloadButton.addEventListener("click", () => {
      if (currentMedia) downloadFile(currentMedia);
    });
  }
}

function showFileInfo(file) {
  currentMedia = file;

  const modal = $("fileInfoModal");
  if (!modal) return;

  if ($("fileInfoName")) $("fileInfoName").textContent = file.name;
  if ($("fileInfoType")) $("fileInfoType").textContent = file.type || "Unknown";
  if ($("fileInfoSize")) $("fileInfoSize").textContent = formatBytes(file.size);
  if ($("fileInfoModified")) {
    $("fileInfoModified").textContent = formatDate(file.modified);
  }

  if ($("fileInfoIcon")) {
    $("fileInfoIcon").textContent = file.type.startsWith("video/")
      ? "🎬"
      : file.type.startsWith("image/")
        ? "🖼️"
        : "📄";
  }

  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
}

function closeFileInfo() {
  const modal = $("fileInfoModal");

  if (modal) {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
  }
}

function downloadFile(file) {
  if (!file || !file.url) return;

  const link = document.createElement("a");
  link.href = file.url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function setupShareModal() {
  const closeButton = $("closeShareButton");
  const copyButton = $("copyShareLinkButton");

  if (closeButton) closeButton.addEventListener("click", closeShare);

  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const status = $("shareStatus");
      const link = currentMedia ? currentMedia.url : "";

      try {
        await navigator.clipboard.writeText(link);
        if (status) status.textContent = "Link copied.";
      } catch {
        if (status) status.textContent = "Copy is not available in this browser.";
      }
    });
  }
}

function openShare(file) {
  currentMedia = file;

  const modal = $("shareModal");
  if (!modal) {
    showToast("Share is available only for this browser session.");
    return;
  }

  if ($("shareFileName")) $("shareFileName").textContent = file.name;
  if ($("shareStatus")) {
    $("shareStatus").textContent =
      "This temporary browser link is not a public cloud link.";
  }

  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
}

function closeShare() {
  const modal = $("shareModal");

  if (modal) {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
  }
}

function setupBulkActions() {
  const selectAll = $("selectAllMedia");
  const downloadButton = $("downloadSelectedButton");
  const removeButton = $("removeSelectedButton");

  if (selectAll) {
    selectAll.addEventListener("change", () => {
      const visible = getFilteredMedia();

      if (selectAll.checked) {
        visible.forEach((file) => selectedMedia.add(file.id));
      } else {
        visible.forEach((file) => selectedMedia.delete(file.id));
      }

      renderMedia();
    });
  }

  if (downloadButton) {
    downloadButton.addEventListener("click", () => {
      const selected = mediaFiles.filter((file) => selectedMedia.has(file.id));
      selected.forEach(downloadFile);
    });
  }

  if (removeButton) {
    removeButton.addEventListener("click", () => {
      if (!selectedMedia.size) return;

      if (!confirm(`Remove ${selectedMedia.size} selected file(s) from this page?`)) {
        return;
      }

      mediaFiles = mediaFiles.filter((file) => !selectedMedia.has(file.id));
      selectedMedia.clear();

      renderMedia();
      updateDashboard();
      updateStorageDisplay();
      showToast("Selected files removed from this browser session.");
    });
  }
}

function updateSelectionDisplay() {
  const count = $("selectedMediaCount");
  if (count) count.textContent = `${selectedMedia.size} selected`;

  const selectAll = $("selectAllMedia");
  if (selectAll) {
    const visible = getFilteredMedia();
    selectAll.checked =
      visible.length > 0 && visible.every((file) => selectedMedia.has(file.id));
  }
}

function setupQuickActions() {
  const upload = $("quickUploadButton");
  const createWelcome = $("welcomeCreateFolderButton");
  const createFolderAction = $("quickFolderButton");
  const browseMedia = $("quickMediaButton");

  if (upload) {
    upload.addEventListener("click", () => {
      if ($("fileInput")) $("fileInput").click();
    });
  }

  if (createWelcome) createWelcome.addEventListener("click", createFolder);
  if (createFolderAction) createFolderAction.addEventListener("click", createFolder);

  if (browseMedia) {
    browseMedia.addEventListener("click", () => {
      renderNavigationPage("All Files");
    });
  }
}

function setupSidebar() {
  const menuButton = $("menuButton");

  if (menuButton) {
    menuButton.addEventListener("click", () => {
      const sidebar = $("sidebar");
      if (sidebar) sidebar.classList.toggle("active");
    });
  }
}

function closeSidebarOnMobile() {
  const sidebar = $("sidebar");

  if (sidebar && window.innerWidth <= 900) {
    sidebar.classList.remove("active");
  }
}

function setupTeraBoxPreview() {
  const frame = $("teraBoxFrame");
  if (!frame) return;

  frame.addEventListener("error", () => {
    showToast("TeraBox preview could not load here. Open its share link directly.");
  });
}

function updateDashboard() {
  const videos = mediaFiles.filter((file) => file.type.startsWith("video/"));
  const photos = mediaFiles.filter((file) => file.type.startsWith("image/"));

  if ($("totalFiles")) $("totalFiles").textContent = mediaFiles.length;
  if ($("totalVideos")) $("totalVideos").textContent = videos.length;
  if ($("totalPhotos")) $("totalPhotos").textContent = photos.length;
  if ($("totalFolders")) $("totalFolders").textContent = folders.length;
}

function updateStorageDisplay() {
  const used = mediaFiles.reduce((sum, file) => sum + file.size, 0);

  if ($("storageUsed")) $("storageUsed").textContent = formatBytes(used);

  // This is a local browser estimate, not TeraBox or cloud storage usage.
  const demoCapacity = 1024 * 1024 * 1024;
  const percentage = Math.min((used / demoCapacity) * 100, 100);

  if ($("storageProgress")) {
    $("storageProgress").style.width = `${percentage}%`;
  }

  if ($("storageRemaining")) {
    $("storageRemaining").textContent =
      `${formatBytes(Math.max(0, demoCapacity - used))} demo space remaining`;
  }
}

function handleKeyboardShortcuts(event) {
  if (event.key === "Escape") {
    closeVideo();
    closeFileInfo();
    closeShare();
  }

  if (
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === "u"
  ) {
    event.preventDefault();
    if ($("fileInput")) $("fileInput").click();
  }
}

function clearMediaPreviews() {
  objectUrls.forEach((url) => URL.revokeObjectURL(url));
  objectUrls = [];
}

document.addEventListener("DOMContentLoaded", initializeApp);

window.addEventListener("beforeunload", clearMediaPreviews);
