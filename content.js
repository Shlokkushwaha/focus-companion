chrome.storage.local.get(["blocked", "sites"], (result) => {
  if (result.blocked) {
    const sites = result.sites || [];
    const currentSite = window.location.hostname;

    if (sites.some(site => currentSite.includes(site))) {
      const overlay = document.createElement("div");

      overlay.innerHTML = `
        <div style="
          position:fixed;
          top:0;
          left:0;
          width:100%;
          height:100%;
          background:#111;
          color:white;
          display:flex;
          justify-content:center;
          align-items:center;
          font-size:24px;
          z-index:9999;">
          🚫 Focus Mode ON <br/> Stay focused!
        </div>
      `;

      document.body.appendChild(overlay);
    }
  }
});