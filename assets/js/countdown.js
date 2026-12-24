window.WeddingApp = window.WeddingApp || {};

window.WeddingApp.Countdown = (function () {
  function pad2(n) {
    return String(Math.max(0, n)).padStart(2, "0");
  }

  function init(cfg) {
    const targetMs = new Date(cfg.event.targetIso).getTime();
    const endMs = new Date(cfg.event.endIso).getTime();

    const grid = document.getElementById("countdownGrid");
    const liveBanner = document.getElementById("countdownLiveBanner");
    const endedBanner = document.getElementById("countdownEndedBanner");
    const dEl = document.getElementById("cdDays");
    const hEl = document.getElementById("cdHours");
    const mEl = document.getElementById("cdMinutes");
    const sEl = document.getElementById("cdSeconds");

    function tick() {
      const now = Date.now();
      if (now >= endMs) {
        grid.hidden = true;
        liveBanner.hidden = true;
        endedBanner.hidden = false;
        return;
      }
      if (now >= targetMs) {
        grid.hidden = true;
        liveBanner.hidden = false;
        endedBanner.hidden = true;
        return;
      }
      grid.hidden = false;
      liveBanner.hidden = true;
      endedBanner.hidden = true;

      const diff = targetMs - now;
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      dEl.textContent = pad2(days);
      hEl.textContent = pad2(hours);
      mEl.textContent = pad2(mins);
      sEl.textContent = pad2(secs);
    }

    tick();
    return setInterval(tick, 1000);
  }

  return { init };
})();
