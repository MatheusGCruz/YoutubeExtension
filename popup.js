const API_URL = "https://api.antares.ninja/youtube/"; // your API

const $ = id => document.getElementById(id);

// --------------------------------------------
// Get active tab URL
// --------------------------------------------
function getActiveTabUrl() {
  return new Promise(resolve => {
    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
      resolve(tabs[0]?.url || null);
    });
  });
}

// --------------------------------------------
// Extract filename from Content-Disposition
// --------------------------------------------
function getFilenameFromHeaders(headers) {
  const cd = headers.get("Content-Disposition");
  if (!cd) return null;

  const match = cd.match(/filename\*?=(?:UTF-8''?)?["']?([^"';]+)["']?/i);
  return match ? decodeURIComponent(match[1]) : null;
}

// --------------------------------------------
// Download function (auto)
// --------------------------------------------
async function autoDownload(videoId) {
  try {
    const url = `${API_URL}${encodeURIComponent(videoId)}`;

    const res = await fetch(url, { method: "GET" });

    if (!res.ok)
      throw new Error(`API error: ${res.status}`);

    const blob = await res.blob();

    // Determine final filename
    let filename =
      getFilenameFromHeaders(res.headers) ||
      `${videoId}.mp3`; // fallback

    // Create download link
    const blobUrl = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = filename;
    a.style.display = "none";

    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(blobUrl);

  } catch (err) {
    console.error("Download failed:", err);
    alert("Download failed: " + err.message);
  }
}

// --------------------------------------------
// INIT — runs instantly when popup opens
// --------------------------------------------
(async function init() {
  const urlStr = await getActiveTabUrl();
  if (!urlStr) return;

  const url = new URL(urlStr);
  const videoId = url.searchParams.get("v");

  if (!videoId) {
    alert("No video parameter found");
    return;
  }

  // AUTO DOWNLOAD
  await autoDownload(videoId);
})();
