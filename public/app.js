// Channel links – change here when ready
const LINKS = {
  whatsapp: "https://whatsapp.com/channel/0029VbECocs8qIzk20gybS3P",
};

const SEM_NAMES = ["", "1st", "2nd", "3rd", "4th", "5th", "6th"];
const EXAM = { written: "Written", online: "Online MCQ", none: "No theory paper" };
const EYE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 3C4.4 3 1.7 5.6 1 8c.7 2.4 3.4 5 7 5s6.3-2.6 7-5c-.7-2.4-3.4-5-7-5zm0 8.2A3.2 3.2 0 1 1 8 4.8a3.2 3.2 0 0 1 0 6.4zM8 6.3a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4z"/></svg>';
const ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M7 1h2v7.6l2.3-2.3 1.4 1.4L8 12.4 3.3 7.7l1.4-1.4L7 8.6V1zM2 13h12v2H2z"/></svg>';

let DATA = null;
const state = { b: null, s: null };
const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function save() { try { localStorage.setItem("mh_pick", JSON.stringify(state)); } catch (e) {} }
function load() { try { return JSON.parse(localStorage.getItem("mh_pick") || "{}"); } catch (e) { return {}; } }

function chips() {
  $("branches").innerHTML = DATA.branches.map((b) =>
    `<button type="button" class="chip" data-b="${b.code}" aria-pressed="${state.b === b.code}">${b.label || b.code}<small>${esc(b.name)}</small></button>`).join("");
  $("sems").innerHTML = [1, 2, 3, 4, 5, 6].map((n) =>
    `<button type="button" class="chip" data-s="${n}" aria-pressed="${state.s === n}" aria-label="Semester ${n}">${n}</button>`).join("");
}

function row(c) {
  const tag = `<span class="tag ${c.exam}">${EXAM[c.exam]}${c.exam !== "none" && c.paper !== "-" ? ` · ${c.paper} hrs` : ""}</span>`;
  return `<li class="row"><div><div class="name">${esc(c.title)}</div><div class="meta"><span>${c.code}</span><span>${esc(c.abbr)}</span>${tag}</div></div>
    <div class="acts"><a class="vw" href="view.html?f=${encodeURIComponent(c.file)}">${EYE}View</a><a class="dl" href="${c.file}" download>${ICON}Download</a></div></li>`;
}

function render() {
  const out = $("results");
  if (!state.b || !state.s) { out.innerHTML = `<p class="empty">Choose your branch and semester above to see the syllabus PDFs.</p>`; return; }
  const br = DATA.branches.find((b) => b.code === state.b);
  const sem = br && br.sems.find((x) => x.sem === state.s);
  if (!sem) { out.innerHTML = `<p class="empty">This semester isn't available yet. Try another one.</p>`; return; }
  const core = sem.courses.filter((c) => c.kind === "core");
  const groups = {};
  sem.courses.filter((c) => c.kind === "elective").forEach((c) => (groups[c.group || "Elective"] ||= []).push(c));
  const exits = sem.courses.filter((c) => c.kind === "exit");
  let h = `<h2>${br.label || br.code} ${SEM_NAMES[state.s]} semester (${br.code}${state.s}K)</h2><p class="sub">${esc(br.name)} · K scheme · ${sem.courses.length} courses</p>`;
  h += `<ul class="list"><li class="row scheme"><div><div class="name">Teaching and examination scheme</div><div class="meta"><span>Credits, marks and paper duration of every course in ${br.code}${state.s}K</span></div></div><div class="acts"><a class="vw" href="view.html?f=${encodeURIComponent(sem.scheme)}">${EYE}View</a><a class="dl" href="${sem.scheme}" download>${ICON}Download</a></div></li>${core.map(row).join("")}</ul>`;
  for (const g in groups) h += `<p class="group">${esc(g)}: you study any one</p><ul class="list">${groups[g].map(row).join("")}</ul>`;
  if (exits.length) h += `<p class="group">Exit option: only if you are leaving the diploma after this year</p><ul class="list">${exits.map(row).join("")}</ul>`;
  h += `<p class="share">Friends in ${br.code}${state.s}K? <button type="button" id="sharebtn">Copy link to this page</button></p>`;
  out.innerHTML = h;
  $("sharebtn").onclick = async () => {
    const url = location.href;
    try { if (navigator.share) await navigator.share({ title: `${br.code}${state.s}K syllabus`, url }); else { await navigator.clipboard.writeText(url); $("sharebtn").textContent = "Link copied"; } } catch (e) {}
  };
}

function pick(b, s, push = true) {
  if (b !== undefined) state.b = b;
  if (s !== undefined) state.s = s;
  chips(); render(); save();
  if (push && state.b && state.s) history.replaceState(null, "", `?b=${state.b}&s=${state.s}#results`);
}

document.addEventListener("click", (e) => {
  const t = e.target.closest(".chip"); if (!t) return;
  if (t.dataset.b) pick(t.dataset.b, undefined);
  if (t.dataset.s) { pick(undefined, +t.dataset.s); if (state.b) $("results").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
});

const wa = $("wa");
if (LINKS.whatsapp) { wa.href = LINKS.whatsapp; $("popwa").href = LINKS.whatsapp; } else { wa.remove(); $("popwa").remove(); }

// "Did you join?" popup: once after the first download, or after 12 s on the page; hidden for 3 days once closed
const POPKEY = "mh_pop_until";
function popAllowed() { try { return Date.now() > +(localStorage.getItem(POPKEY) || 0); } catch (e) { return !window._popShown; } }
function popSnooze(days) { try { localStorage.setItem(POPKEY, String(Date.now() + days * 864e5)); } catch (e) {} }
function showPop() {
  if (window._popShown || !popAllowed()) return;
  window._popShown = true; $("pop").hidden = false; $("popwa") ? $("popwa").focus() : $("popx").focus();
}
function hidePop(days) { $("pop").hidden = true; popSnooze(days); }
$("popx").onclick = () => hidePop(3);
$("popdone").onclick = () => hidePop(30);
$("pop").addEventListener("click", (e) => { if (e.target.id === "pop") hidePop(3); });
document.querySelectorAll(".poplinks a").forEach((a) => a.addEventListener("click", () => hidePop(30)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("pop").hidden) hidePop(3); });
document.addEventListener("click", (e) => { if (e.target.closest(".dl")) setTimeout(showPop, 600); });
setTimeout(showPop, 12000);

fetch("syllabus/data.json").then((r) => r.json()).then((d) => {
  DATA = d;
  const q = new URLSearchParams(location.search), prev = load();
  const b = (q.get("b") || prev.b || "").toUpperCase(), s = +(q.get("s") || prev.s || 0);
  state.b = d.branches.some((x) => x.code === b) ? b : null;
  state.s = s >= 1 && s <= 6 ? s : null;
  pick(undefined, undefined, false);
}).catch(() => { $("results").innerHTML = `<p class="empty">The syllabus list didn't load. Check your internet and refresh the page.</p>`; });
