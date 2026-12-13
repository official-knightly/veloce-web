const RELEASES_API = "https://api.github.com/repos/official-knightly/Veloce-MC/releases?per_page=20";
const RELEASES_PAGE = "https://github.com/official-knightly/Veloce-MC/releases";
const platformCards = [...document.querySelectorAll("[data-platform]")];
const releaseMeta = document.getElementById("release-meta");
const toast = document.getElementById("toast");

document.getElementById("year").textContent = new Date().getFullYear();

function detectPlatform() {
  const ua = navigator.userAgent.toLowerCase();
  if (/android/.test(ua)) return "android";
  if (/macintosh|mac os x/.test(ua)) return "macos";
  if (/windows/.test(ua)) return "windows";
  if (/linux|x11/.test(ua)) return "linux";
  return null;
}

function classifyAsset(asset) {
  const name = asset.name.toLowerCase();
  if (/\.(blockmap|yml|yaml|json|sha256|sig|txt)$/.test(name)) return null;
  if (/\.(exe|msi|appx|msix)$/.test(name)) return "windows";
  if (/\.(dmg|pkg)$/.test(name)) return "macos";
  if (/\.(appimage|deb|rpm|tar\.xz|tar\.gz)$/.test(name)) return "linux";
  if (/\.apk$/.test(name)) return "android";
  return null;
}

function architectureScore(name, platform) {
  const n = name.toLowerCase();
  const arm = /arm64|aarch64/.test(n);
  const x64 = /x64|x86_64|amd64/.test(n);
  const isArmDevice = /arm|aarch64/.test(navigator.userAgent.toLowerCase()) && platform !== "android";
  if (platform === "macos") return isArmDevice ? (arm ? 5 : x64 ? 1 : 3) : (x64 ? 5 : arm ? 1 : 3);
  if (platform === "linux") return isArmDevice ? (arm ? 5 : x64 ? 1 : 3) : (x64 ? 5 : arm ? 1 : 3);
  if (platform === "windows") return /x64|amd64/.test(n) ? 5 : /arm64/.test(n) ? 1 : 3;
  return 3;
}

function formatSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let index = 0;
  while (size >= 1024 && index < units.length - 1) { size /= 1024; index++; }
  return size.toFixed(index > 0 ? 1 : 0) + " " + units[index];
}

function chooseAsset(assets, platform) {
  const candidates = assets
    .filter(asset => classifyAsset(asset) === platform)
    .sort((a, b) => architectureScore(b.name, platform) - architectureScore(a.name, platform));
  return candidates[0] || null;
}

function setCard(card, asset, version) {
  const status = card.querySelector(".asset-status");
  const button = card.querySelector(".download-button");
  if (asset) {
    status.textContent = [version, formatSize(asset.size)].filter(Boolean).join(" · ");
    button.href = asset.browser_download_url;
    button.setAttribute("download", "");
    button.setAttribute("aria-label", "Download Veloce for " + card.dataset.platform + ": " + asset.name);
    button.hidden = false;
  } else {
    status.textContent = "Not published yet";
    button.hidden = true;
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.setTimeout(() => toast.classList.remove("visible"), 4200);
}

async function loadReleases() {
  try {
    const response = await fetch(RELEASES_API, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-store"
    });
    if (!response.ok) throw new Error("Release service returned " + response.status);
    const releases = await response.json();
    const published = releases
      .filter(release => !release.draft && !release.prerelease && release.published_at)
      .sort((a, b) => new Date(b.published_at) - new Date(a.published_at));

    if (!published.length) throw new Error("No public releases are available yet.");

    const latest = published[0];
    const allAssets = published.flatMap(release =>
      (release.assets || []).map(asset => ({ ...asset, releaseName: release.name || release.tag_name }))
    );

    for (const card of platformCards) {
      const platform = card.dataset.platform;
      const asset = chooseAsset(allAssets, platform);
      const assetVersion = asset?.releaseName || latest.name || latest.tag_name;
      setCard(card, asset, assetVersion);
    }

    const device = detectPlatform();
    const detectedAsset = device ? chooseAsset(allAssets, device) : null;
    releaseMeta.innerHTML = "";
    const label = document.createElement("span");
    label.textContent = "Latest public release: " + (latest.name || latest.tag_name);
    releaseMeta.append(label);

    if (device && detectedAsset) {
      const card = document.querySelector('[data-platform="' + device + '"]');
      card?.classList.add("device-detected");
    } else if (device) {
      showToast("No published installer for your device yet. You can still check the release history.");
    }
  } catch (error) {
    releaseMeta.textContent = "Release information is temporarily unavailable";
    platformCards.forEach(card => {
      card.querySelector(".asset-status").textContent = "Check release history";
      const button = card.querySelector(".download-button");
      button.hidden = false;
      button.href = RELEASES_PAGE;
      button.textContent = "View releases ↗";
      button.classList.remove("button-dark");
      button.classList.add("button-outline");
    });
    showToast("Could not load the latest downloads. Open the release history to check manually.");
  }
}

loadReleases();