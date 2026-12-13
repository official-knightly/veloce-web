(() => {
  "use strict";

  const RELEASE_API = "https://api.github.com/repos/official-knightly/Veloce-MC/releases/latest";
  const RELEASE_PAGE = "https://github.com/official-knightly/Veloce-MC/releases/latest";
  const $ = (id) => document.getElementById(id);

  const year = $("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const menuToggle = document.querySelector(".menu-toggle");
  const nav = $("primary-nav");
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") !== "true";
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      nav.classList.toggle("open", open);
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
        nav.classList.remove("open");
      });
    });
  }

  function detectPlatform() {
    const ua = navigator.userAgent.toLowerCase();
    if (/windows/.test(ua)) return "windows";
    if (/macintosh|mac os x/.test(ua)) return "macos";
    if (/linux|x11/.test(ua)) return "linux";
    return null;
  }

  function formatSize(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "";
    return (bytes / 1048576).toFixed(1) + " MB";
  }

  function installersOnly(assets) {
    return (assets || []).filter((asset) => {
      const name = String(asset.name || "").toLowerCase();
      if (/\.(blockmap|yml|yaml|json|sha256|sig|txt|asar|gz|zip|tar|xz)$/.test(name)) return false;
      return /\.(exe|msi|dmg|pkg|appimage|deb|rpm)$/.test(name);
    });
  }

  function findAsset(assets, platform) {
    const patterns = {
      windows: /\.(exe|msi)$/i,
      macos: /\.(dmg|pkg)$/i,
      linux: /\.(appimage|deb|rpm)$/i
    };
    const matches = assets.filter((asset) => patterns[platform].test(asset.name));
    if (!matches.length) return null;

    if (platform === "windows") {
      return matches.find((asset) => /win32-x64|win-x64|windows-x64/i.test(asset.name)) || matches[0];
    }
    if (platform === "linux") {
      return matches.find((asset) => /x86_64|x64|amd64/i.test(asset.name)) || matches[0];
    }
    return matches.find((asset) => /x64\.dmg$/i.test(asset.name)) ||
      matches.find((asset) => /arm64\.dmg$/i.test(asset.name)) || matches[0];
  }

  function setDownload(platform, asset, version) {
    const status = $(platform + "-status");
    const button = $(platform + "-download");
    const note = $(platform + "-note");
    if (!status || !button) return;

    if (!asset) {
      status.textContent = "Not included in the latest release";
      button.hidden = true;
      if (note) note.textContent = "No matching installer was published.";
      return;
    }

    status.textContent = version + " · " + formatSize(asset.size);
    button.href = asset.browser_download_url;
    button.setAttribute("download", "");
    button.setAttribute("aria-label", "Download Veloce " + version + " for " + platform + ": " + asset.name);
    button.hidden = false;
    if (note) note.textContent = asset.name;
  }

  function setMacAlternates(assets, version, selected) {
    const host = $("macos-alternates");
    if (!host) return;
    host.replaceChildren();
    const alternatives = assets.filter((asset) => /\.dmg$/i.test(asset.name) && asset.id !== selected?.id);
    alternatives.forEach((asset) => {
      const link = document.createElement("a");
      link.href = asset.browser_download_url;
      link.textContent = /arm64/i.test(asset.name) ? "Apple silicon" : "Intel";
      link.setAttribute("download", "");
      link.setAttribute("aria-label", "Download Veloce " + version + " for " + link.textContent + ": " + asset.name);
      host.append(link);
    });
  }

  function setHeroDownload(platform, asset, version) {
    const button = $("hero-download");
    const label = $("hero-download-label");
    const subtitle = $("hero-download-subtitle");
    if (!button || !label || !subtitle) return;

    if (asset) {
      button.href = asset.browser_download_url;
      button.setAttribute("download", "");
      label.textContent = "Download for " + (platform === "macos" ? "macOS" : platform.charAt(0).toUpperCase() + platform.slice(1));
      subtitle.textContent = version + " · " + formatSize(asset.size);
    } else {
      button.href = "#downloads";
      label.textContent = "Choose your download";
      subtitle.textContent = "Windows, macOS and Linux";
    }
  }

  async function loadLatestRelease() {
    const error = $("download-error");
    try {
      const response = await fetch(RELEASE_API, {
        headers: { Accept: "application/vnd.github+json" },
        cache: "no-store"
      });
      if (!response.ok) throw new Error("GitHub returned " + response.status);
      const release = await response.json();
      if (release.draft || release.prerelease || !release.published_at) {
        throw new Error("The latest release is not a published stable build.");
      }

      const version = release.name || release.tag_name || "Latest";
      const assets = installersOnly(release.assets);
      const windows = findAsset(assets, "windows");
      const macos = findAsset(assets, "macos");
      const linux = findAsset(assets, "linux");

      setDownload("windows", windows, version);
      setDownload("macos", macos, version);
      setDownload("linux", linux, version);
      setMacAlternates(assets, version, macos);

      const detected = detectPlatform();
      const detectedAsset = detected === "windows" ? windows : detected === "macos" ? macos : detected === "linux" ? linux : null;
      setHeroDownload(detected, detectedAsset, version);

      const status = $("release-status");
      if (status) status.textContent = "Latest stable release: " + version;
      const heroVersion = $("hero-version");
      if (heroVersion) heroVersion.textContent = release.tag_name || "LATEST";
      const downloadVersion = $("download-version");
      if (downloadVersion) downloadVersion.textContent = version.toUpperCase();

      if (error) error.hidden = true;
      if (!assets.length) throw new Error("No installer files were found in the latest release.");
    } catch (err) {
      const status = $("release-status");
      if (status) status.textContent = "Latest release information is unavailable";
      if (error) {
        error.hidden = false;
        error.textContent = "Could not load the latest Veloce installers. " + (err.message || "Please try again.") + " Open the official release page instead.";
      }
      ["windows", "macos", "linux"].forEach((platform) => {
        const button = $(platform + "-download");
        const state = $(platform + "-status");
        if (button) {
          button.href = RELEASE_PAGE;
          button.hidden = false;
          button.textContent = "Open GitHub release ↗";
          button.classList.remove("button-primary");
          button.classList.add("button-outline");
        }
        if (state) state.textContent = "Check latest release";
      });
      const heroButton = $("hero-download");
      if (heroButton) {
        heroButton.href = RELEASE_PAGE;
        const label = $("hero-download-label");
        const subtitle = $("hero-download-subtitle");
        if (label) label.textContent = "Open latest release";
        if (subtitle) subtitle.textContent = "GitHub downloads";
      }
    }
  }

  loadLatestRelease();
})();