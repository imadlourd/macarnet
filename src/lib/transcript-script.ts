// what: get_transcript refuses calls a YouTube page did not make, so this presses the page's own transcript button.
export const TRANSCRIPT_BUDGET_MS = 30_000;
// why: the page script stops a little before the store's budget, so its own answer arrives first.
const SCRIPT_LIMIT_MS = TRANSCRIPT_BUDGET_MS - 2000;

// why: the transcript WebView may open YouTube, plus Google's consent and sign-in pages only to give up on them.
export const TRANSCRIPT_HOSTS = ["youtube.com", "consent.google.com", "accounts.google.com"];

export const READ_TRANSCRIPT = `(function () {
  var host = location.hostname;
  var post = function (answer) {
    window.ReactNativeWebView.postMessage(JSON.stringify(answer));
  };
  var fail = function (reason) {
    post({ type: "transcript-failed", reason: reason });
  };
  if (host === "consent.youtube.com" || host === "consent.google.com" || /^\\/consent/.test(location.pathname)) {
    return fail("consent");
  }
  if (host === "accounts.google.com") return fail("sign-in");
  if (host !== "youtube.com" && !/\\.youtube\\.com$/.test(host)) return;
  if (window.__macarnetTranscript) return;
  window.__macarnetTranscript = true;
  var LIMIT_MS = ${SCRIPT_LIMIT_MS};
  var STEP_MS = 250;
  var started = Date.now();
  var clicked = false;
  var checkedData = false;
  var lastCount = 0;
  var stableTicks = 0;
  var seconds = function (stamp) {
    var parts = (stamp || "").trim().split(":");
    var total = 0;
    for (var i = 0; i < parts.length; i++) {
      var n = parseInt(parts[i], 10);
      if (isNaN(n)) return undefined;
      total = total * 60 + n;
    }
    return total;
  };
  var textOf = function (node) {
    return node ? node.textContent || "" : "";
  };
  var readSegments = function () {
    var out = [];
    var modern = document.querySelectorAll("transcript-segment-view-model");
    var legacy = document.querySelectorAll("ytd-transcript-segment-renderer");
    var nodes = modern.length ? modern : legacy;
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var text = modern.length
        ? textOf(node.querySelector(".ytAttributedStringHost, [role=text]"))
        : textOf(node.querySelector(".segment-text"));
      var stamp = modern.length
        ? textOf(node.querySelector(".ytwTranscriptSegmentViewModelTimestamp"))
        : textOf(node.querySelector(".segment-timestamp"));
      var start = seconds(stamp);
      out.push(start === undefined ? { text: text } : { text: text, start: start });
    }
    return out;
  };
  var hasTranscriptPanel = function (data) {
    var panels = (data && data.engagementPanels) || [];
    for (var i = 0; i < panels.length; i++) {
      var panel = panels[i] && panels[i].engagementPanelSectionListRenderer;
      var name = panel ? String(panel.targetId) + " " + String(panel.panelIdentifier) : "";
      if (/transcript/i.test(name)) return true;
    }
    return false;
  };
  var tick = function () {
    if (document.querySelector("ytd-consent-bump-v2-lightbox")) return fail("consent");
    var video = document.querySelector("video");
    if (video) {
      video.muted = true;
      if (!video.paused) video.pause();
    }
    if (!checkedData && window.ytInitialData) {
      checkedData = true;
      if (!hasTranscriptPanel(window.ytInitialData)) return fail("no-transcript");
    }
    var segments = readSegments();
    if (segments.length > 0) {
      stableTicks = segments.length === lastCount ? stableTicks + 1 : 0;
      lastCount = segments.length;
      if (stableTicks >= 2) return post({ type: "transcript", segments: segments });
    } else if (!clicked) {
      var button = document.querySelector("ytd-video-description-transcript-section-renderer button");
      if (button) {
        button.click();
        clicked = true;
      }
    }
    if (Date.now() - started > LIMIT_MS) return fail(clicked ? "no-segments" : "no-button");
    setTimeout(tick, STEP_MS);
  };
  tick();
})();
true;`;
