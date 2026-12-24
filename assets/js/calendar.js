window.WeddingApp = window.WeddingApp || {};

window.WeddingApp.Calendar = (function () {
  function toIcsUtc(isoStr) {
    const d = new Date(isoStr);
    return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }

  function buildGoogleCalendarUrl(cfg) {
    const title = `Pernikahan ${cfg.couple.groomShort} & ${cfg.couple.brideShort}`;
    const dates = `${toIcsUtc(cfg.event.targetIso)}/${toIcsUtc(cfg.event.endIso)}`;
    const details = `Mohon doa restu pada pernikahan ${cfg.couple.groomFull} & ${cfg.couple.brideFull}.`;
    const location = `${cfg.event.venueName}, ${cfg.event.venueAddress}`;
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      dates,
      details,
      location
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function downloadIcs(cfg) {
    const uid = `${cfg.eventCode.toLowerCase()}-${Date.now()}@wedding.local`;
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Wedding Invitation//ID",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${toIcsUtc(new Date().toISOString())}`,
      `DTSTART:${toIcsUtc(cfg.event.targetIso)}`,
      `DTEND:${toIcsUtc(cfg.event.endIso)}`,
      `SUMMARY:Pernikahan ${cfg.couple.groomShort} & ${cfg.couple.brideShort}`,
      `DESCRIPTION:Undangan pernikahan ${cfg.couple.groomFull} & ${cfg.couple.brideFull}`,
      `LOCATION:${cfg.event.venueName}\\, ${cfg.event.venueAddress}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ];
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Pernikahan-${cfg.couple.groomShort}-${cfg.couple.brideShort}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return { buildGoogleCalendarUrl, downloadIcs };
})();
