// Free notes page
const LINKS = { whatsapp: "https://whatsapp.com/channel/0029VbECocs8qIzk20gybS3P" };
const SEM_NAMES = ["", "1st", "2nd", "3rd", "4th", "5th", "6th"];
const BRANCHES = [
  ["CO", "CO", "Computer Engineering"], ["IF", "IF", "Information Technology"], ["AN", "AIML", "AN · AI & Machine Learning"],
  ["ME", "ME", "Mechanical Engineering"], ["CE", "CE", "Civil Engineering"], ["EE", "EE", "Electrical Engineering"],
  ["EJ", "EJ", "Electronics & Telecommunication"]];
const EYE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 3C4.4 3 1.7 5.6 1 8c.7 2.4 3.4 5 7 5s6.3-2.6 7-5c-.7-2.4-3.4-5-7-5zm0 8.2A3.2 3.2 0 1 1 8 4.8a3.2 3.2 0 0 1 0 6.4zM8 6.3a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4z"/></svg>';
const ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M7 1h2v7.6l2.3-2.3 1.4 1.4L8 12.4 3.3 7.7l1.4-1.4L7 8.6V1zM2 13h12v2H2z"/></svg>';
let DATA = null;
const state = { b: null, s: null };
const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ready = (b) => DATA && DATA.branches[b];

function chips() {
  $("branches").innerHTML = BRANCHES.map(([c, l, n]) =>
    `<button type="button" class="chip" data-b="${c}" aria-pressed="${state.b === c}">${l}<small>${ready(c) ? esc(n) : "Coming soon"}</small></button>`).join("");
  $("sems").innerHTML = [1, 2, 3, 4, 5, 6].map((n) =>
    `<button type="button" class="chip" data-s="${n}" aria-pressed="${state.s === n}" aria-label="Semester ${n}">${n}</button>`).join("");
}

function soon(title, text) {
  return `<div class="soonbox"><p class="note"><mark>Coming soon</mark></p><h2>${title}</h2><p>${text}</p>
  <a class="j wa" href="${LINKS.whatsapp}" target="_blank" rel="noopener">Get notified on WhatsApp</a></div>`;
}

function course(c) {
  const units = c.units.map((u) => `<li class="row"><div><div class="name">Unit ${u.n}: ${esc(u.title)}</div>
    <div class="meta"><span>${u.marks} marks</span><span>${u.pages} pages</span></div></div>
    <div class="acts"><a class="vw" href="view.html?f=${encodeURIComponent(u.file)}">${EYE}View</a><a class="dl" href="${u.file}" download>${ICON}Download</a></div></li>`).join("");
  const an = c.analysis ? `<li class="row ana"><div><div class="name">Marks analysis + important topics</div>
    <div class="meta"><span>Which unit to study first</span><span>${c.analysis.pages} pages</span></div></div>
    <div class="acts"><a class="vw" href="view.html?f=${encodeURIComponent(c.analysis.file)}">${EYE}View</a><a class="dl" href="${c.analysis.file}" download>${ICON}Download</a></div></li>` : "";
  const py = c.pyq ? `<li class="row ana"><div><div class="name">PYQ: ${c.pyq.exams.length} MSBTE question paper${c.pyq.exams.length > 1 ? "s" : ""}</div>
    <div class="meta"><span>${c.pyq.exams.map(esc).join(", ")}</span><span>${c.pyq.pages} pages</span></div></div>
    <div class="acts"><a class="vw" href="view.html?f=${encodeURIComponent(c.pyq.file)}">${EYE}View</a><a class="dl" href="${c.pyq.file}" download>${ICON}Download</a></div></li>` : "";
  const iss = (k, name, tip) => c[k] ? `<li class="row ana"><div><div class="name">${name(c[k].papers)} <small class="newbadge">new</small></div>
    <div class="meta"><span>${tip}</span><span>${c[k].exams.map(esc).join(", ")}</span><span>${c[k].pages} pages</span></div></div>
    <div class="acts"><a class="vw" href="view.html?f=${encodeURIComponent(c[k].file)}">${EYE}View</a><a class="dl" href="${c[k].file}" download>${ICON}Download</a></div></li>` : "";
  const mo = iss("model", (n) => `MSBTE model answers: ${n} paper${n > 1 ? "s" : ""} (I-Scheme)`, "See how to write answers");
  const ex = iss("extra", (n) => `Extra practice: ${n} I-Scheme question papers`, "Old scheme, similar subject");
  return `<h3 class="course" id="c-${c.abbr}">${esc(c.title)} <small>${c.abbr} · ${c.code}</small></h3><ul class="list">${an}${py}${mo}${ex}${units}</ul>`;
}

function render() {
  const out = $("results");
  if (!state.b || !state.s) { out.innerHTML = `<p class="empty">Choose your branch and semester above to see the notes.</p>`; return; }
  const name = BRANCHES.find((x) => x[0] === state.b);
  const tag = `${state.b}${state.s}K`;
  if (!ready(state.b)) { out.innerHTML = soon(`${name[1]} notes are on the way`, `Notes for ${esc(name[2])} are being prepared. CO, IF, AIML, CE, ME, EE and EJ notes for 2nd, 4th and 6th semester are out now.`); return; }
  const sem = DATA.branches[state.b].find((x) => x.sem === state.s);
  if (!sem) { out.innerHTML = soon(`${tag} notes are on the way`, `Notes for the ${SEM_NAMES[state.s]} semester will be added after the Summer 2027 semesters (2nd, 4th, 6th).`); return; }
  const core = sem.courses.filter((c) => c.kind === "core"), el = sem.courses.filter((c) => c.kind === "elective");
  let h = `<h2>${name[1]} ${SEM_NAMES[state.s]} semester notes, PYQ + model answers (${tag})</h2><p class="sub">${esc(name[2])} · K scheme · theory courses · one PDF per unit</p>`;
  h += `<nav class="jump" aria-label="Jump to a subject">${sem.courses.map((c) => `<a href="#c-${c.abbr}" title="${esc(c.title)}">${c.abbr}${c.kind === "elective" ? " <i>elective</i>" : ""}</a>`).join("")}</nav>`;
  h += core.map(course).join("");
  if (el.length) h += `<p class="group">Electives: you study any one</p>` + el.map(course).join("");
  if (sem.soon.length) h += `<p class="group">Coming soon: ${sem.soon.map(esc).join(", ")}</p>`;
  h += `<p class="totop"><a href="#top">↑ Change branch or semester</a></p>`;
  h += `<p class="share">Friends in ${tag}? <button type="button" id="sharebtn">Copy link to this page</button></p>`;
  out.innerHTML = h;
  $("sharebtn").onclick = async () => {
    try { if (navigator.share) await navigator.share({ title: `${tag} free notes`, url: location.href }); else { await navigator.clipboard.writeText(location.href); $("sharebtn").textContent = "Link copied"; } } catch (e) {}
  };
}

function pick(b, s, push = true) {
  if (b !== undefined) state.b = b;
  if (s !== undefined) state.s = s;
  chips(); render();
  try { localStorage.setItem("mh_notes", JSON.stringify(state)); } catch (e) {}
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


fetch("notes/data.json").then((r) => r.json()).then((d) => {
  DATA = d;
  let prev = {}; try { prev = JSON.parse(localStorage.getItem("mh_notes") || localStorage.getItem("mh_pick") || "{}"); } catch (e) {}
  const q = new URLSearchParams(location.search);
  const b = (q.get("b") || prev.b || "").toUpperCase(), s = +(q.get("s") || prev.s || 0);
  state.b = BRANCHES.some((x) => x[0] === b) ? b : null;
  state.s = s >= 1 && s <= 6 ? s : null;
  pick(undefined, undefined, false);
}).catch(() => { $("results").innerHTML = `<p class="empty">The notes list didn't load. Check your internet and refresh the page.</p>`; });
