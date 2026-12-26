// Event data shared by all pages (no backend – prototype data)
const EVENTS = [
  { id: 1, title: "Coding Marathon 2026", category: "Technical", date: "2026-12-05", time: "10:00 AM", venue: "Computer Lab 3, Block A", seats: 60, organizer: "Coding Club", description: "A 6-hour team coding contest with algorithmic and web challenges. Teams of 2–3 solve problems of increasing difficulty. Certificates for the top three teams." },
  { id: 2, title: "Web Development Workshop", category: "Workshop", date: "2026-12-08", time: "2:00 PM", venue: "Seminar Hall 1", seats: 80, organizer: "Tech Society", description: "Hands-on session on building responsive websites using HTML5, CSS3 and JavaScript. Bring your laptop; starter files will be shared." },
  { id: 3, title: "Winter Cultural Fest", category: "Cultural", date: "2026-12-12", time: "5:00 PM", venue: "Open Air Theatre", seats: 300, organizer: "Cultural Committee", description: "An evening of music, dance and drama performances by students. Food stalls and a photo booth will be available." },
  { id: 4, title: "Inter-Department Football League", category: "Sports", date: "2026-12-14", time: "4:00 PM", venue: "Main Ground", seats: 200, organizer: "Sports Council", description: "Knock-out football tournament between departments. Register your team of 7 players with one substitute." },
  { id: 5, title: "AI & Machine Learning Talk", category: "Technical", date: "2026-12-16", time: "11:00 AM", venue: "Auditorium", seats: 250, organizer: "AI Club", description: "Guest lecture on practical applications of machine learning followed by a Q&A session with industry speakers." },
  { id: 6, title: "Resume & Interview Skills Workshop", category: "Workshop", date: "2026-12-18", time: "3:00 PM", venue: "Seminar Hall 2", seats: 100, organizer: "Training & Placement Cell", description: "Learn how to write a strong resume and handle common interview questions, with live mock interviews." },
  { id: 7, title: "Open Mic Night", category: "Cultural", date: "2026-12-20", time: "6:30 PM", venue: "Student Cafe", seats: 80, organizer: "Literary Society", description: "Poetry, stand-up, music or storytelling – perform or just enjoy. Slots are limited to 5 minutes each." },
  { id: 8, title: "Inter-College Chess Championship", category: "Sports", date: "2027-01-10", time: "9:30 AM", venue: "Indoor Games Hall", seats: 64, organizer: "Chess Club", description: "Swiss-format chess tournament with 6 rounds. Bring your own board if possible; clocks will be provided." }
];

// Helpers shared across pages
function formatDate(iso) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function getRegistrations() {
  try { return JSON.parse(localStorage.getItem("registrations")) || []; } catch (e) { return []; }
}
function seatsLeft(ev) {
  return ev.seats - getRegistrations().filter(r => Number(r.eventId) === ev.id).length;
}
function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function cardHTML(ev) {
  return `<article class="card cat-${ev.category.toLowerCase()}">
    <span class="badge">${ev.category}</span>
    <h3>${escapeHTML(ev.title)}</h3>
    <p class="meta">📅 ${formatDate(ev.date)} · ${ev.time}</p>
    <p class="meta">📍 ${escapeHTML(ev.venue)}</p>
    <p class="meta seats">🎟 ${seatsLeft(ev)} seats left</p>
    <a class="btn btn-outline" href="event.html?id=${ev.id}">View Details</a>
  </article>`;
}
function toast(msg, type) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = msg; t.className = "show " + (type || "ok");
  clearTimeout(t._h); t._h = setTimeout(() => t.className = "", 3500);
}
