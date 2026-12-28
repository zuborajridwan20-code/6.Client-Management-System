const $ = id => document.getElementById(id);
let token = localStorage.getItem("cms_token");
let currentUser = JSON.parse(localStorage.getItem("cms_user") || "null");
let clients = [], tasks = [], authMode = "login";

async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong");
  return data;
}
function toast(message) {
  $("toast").textContent = message; $("toast").classList.add("show");
  setTimeout(() => $("toast").classList.remove("show"), 2500);
}
function setAuthMode(mode) {
  authMode = mode;
  $("loginTab").classList.toggle("active", mode === "login");
  $("registerTab").classList.toggle("active", mode === "register");
  $("name").hidden = mode !== "register";
  $("name").required = mode === "register";
  $("password").autocomplete = mode === "login" ? "current-password" : "new-password";
  $("authSubmit").textContent = mode === "login" ? "Login" : "Create account";
  $("authMessage").textContent = "";
}
$("loginTab").onclick = () => setAuthMode("login");
$("registerTab").onclick = () => setAuthMode("register");
$("authForm").onsubmit = async e => {
  e.preventDefault(); $("authSubmit").disabled = true;
  try {
    const body = { email: $("email").value, password: $("password").value };
    if (authMode === "register") body.name = $("name").value;
    const result = await api(`/auth/${authMode}`, { method: "POST", body: JSON.stringify(body) });
    if (authMode === "register") {
      $("authMessage").textContent = "Account created. Please log in.";
      setAuthMode("login");
    } else {
      token = result.token; currentUser = result.user;
      localStorage.setItem("cms_token", token); localStorage.setItem("cms_user", JSON.stringify(currentUser));
      showApp();
    }
  } catch (err) { $("authMessage").textContent = err.message; }
  finally { $("authSubmit").disabled = false; }
};
function showApp() {
  $("authView").hidden = true; $("appView").hidden = false;
  $("userName").textContent = currentUser?.name || "User";
  $("avatar").textContent = (currentUser?.name || "U").charAt(0).toUpperCase();
  loadAll();
}
$("logoutBtn").onclick = () => {
  localStorage.removeItem("cms_token"); localStorage.removeItem("cms_user"); token = null; currentUser = null;
  $("appView").hidden = true; $("authView").hidden = false; $("authForm").reset();
};
function navigate(page) {
  ["dashboard", "clients", "tasks"].forEach(p => $(`${p}Page`).hidden = p !== page);
  document.querySelectorAll(".nav").forEach(b => b.classList.toggle("active", b.dataset.page === page));
  $("pageTitle").textContent = page === "tasks" ? "Tasks & Follow-ups" : page[0].toUpperCase() + page.slice(1);
}
document.querySelectorAll(".nav").forEach(b => b.onclick = () => navigate(b.dataset.page));
document.querySelectorAll("[data-goto]").forEach(b => b.onclick = () => navigate(b.dataset.goto));
async function loadAll() {
  try {
    [clients, tasks] = await Promise.all([api("/clients"), api("/tasks")]);
    renderDashboard(); renderClients(); renderTasks(); fillClientOptions();
  } catch (err) { toast(err.message); if (err.message.toLowerCase().includes("token")) $("logoutBtn").click(); }
}
function statusPill(status) { return `<span class="pill ${status}">${status}</span>`; }
function renderDashboard() {
  $("totalClients").textContent = clients.length;
  $("activeClients").textContent = clients.filter(c => c.status === "Active").length;
  $("leadClients").textContent = clients.filter(c => c.status === "Lead").length;
  $("openTasks").textContent = tasks.filter(t => t.status !== "Completed").length;
  const recent = clients.slice(0, 5);
  $("recentClients").innerHTML = recent.length ? tableHTML(recent, false) : '<div class="empty">No clients yet. Add your first client to get started.</div>';
}
function tableHTML(rows, withActions = true) {
  return `<table><thead><tr><th>Client</th><th>Company</th><th>Contact</th><th>Status</th>${withActions ? "<th>Actions</th>" : ""}</tr></thead><tbody>${rows.map(c => `<tr>
    <td><span class="client-name">${escapeHTML(c.name)}</span><span class="sub">${escapeHTML(c.category || "General")}</span></td>
    <td>${escapeHTML(c.company || "—")}</td><td>${escapeHTML(c.email || "—")}<span class="sub">${escapeHTML(c.phone || "")}</span></td>
    <td>${statusPill(c.status)}</td>${withActions ? `<td><div class="actions"><button class="action" onclick="editClient('${c._id}')">Edit</button><button class="action delete" onclick="deleteClient('${c._id}')">Delete</button></div></td>` : ""}
  </tr>`).join("")}</tbody></table>`;
}
function renderClients() {
  const q = $("clientSearch").value.toLowerCase(), status = $("statusFilter").value;
  const rows = clients.filter(c => (!status || c.status === status) && [c.name,c.company,c.email,c.phone].join(" ").toLowerCase().includes(q));
  $("clientsTable").innerHTML = rows.length ? tableHTML(rows) : '<div class="empty">No matching clients found.</div>';
}
$("clientSearch").oninput = renderClients;
$("statusFilter").onchange = renderClients;
function fillClientOptions() {
  $("taskClient").innerHTML = '<option value="">No client selected</option>' + clients.map(c => `<option value="${c._id}">${escapeHTML(c.name)}${c.company ? " — " + escapeHTML(c.company) : ""}</option>`).join("");
}
function openClientDialog(client) {
  $("clientForm").reset(); $("clientId").value = client?._id || "";
  $("clientModalTitle").textContent = client ? "Edit client" : "Add new client";
  $("clientName").value = client?.name || ""; $("company").value = client?.company || "";
  $("category").value = client?.category || ""; $("clientEmail").value = client?.email || "";
  $("phone").value = client?.phone || ""; $("clientStatus").value = client?.status || "Lead";
  $("notes").value = client?.notes || ""; $("clientDialog").showModal();
}
$("quickAdd").onclick = $("addClientBtn").onclick = () => openClientDialog();
window.editClient = id => openClientDialog(clients.find(c => c._id === id));
window.deleteClient = async id => {
  const c = clients.find(x => x._id === id);
  if (!confirm(`Delete ${c?.name || "this client"}? Related tasks will remain.`)) return;
  try { await api(`/clients/${id}`, { method: "DELETE" }); toast("Client deleted"); loadAll(); }
  catch (e) { toast(e.message); }
};
$("clientForm").onsubmit = async e => {
  e.preventDefault();
  const id = $("clientId").value;
  const body = Object.fromEntries(["name","company","category","email","phone","status","notes"].map(k => [k, ({name:"clientName",company:"company",category:"category",email:"clientEmail",phone:"phone",status:"clientStatus",notes:"notes"})[k] ? $(({name:"clientName",company:"company",category:"category",email:"clientEmail",phone:"phone",status:"clientStatus",notes:"notes"})[k]).value : ""]));
  try {
    await api(id ? `/clients/${id}` : "/clients", { method: id ? "PUT" : "POST", body: JSON.stringify(body) });
    $("clientDialog").close(); toast(id ? "Client updated" : "Client added"); loadAll();
  } catch (err) { toast(err.message); }
};
$("addTaskBtn").onclick = () => { $("taskForm").reset(); $("taskDialog").showModal(); };
$("taskForm").onsubmit = async e => {
  e.preventDefault();
  const body = { title: $("taskTitle").value, client: $("taskClient").value || null, dueDate: $("dueDate").value || null, status: $("taskStatus").value, description: $("taskDescription").value };
  try { await api("/tasks", { method: "POST", body: JSON.stringify(body) }); $("taskDialog").close(); toast("Task created"); loadAll(); }
  catch (err) { toast(err.message); }
};
function renderTasks() {
  $("tasksList").innerHTML = tasks.length ? tasks.map(t => `<div class="task-row">
    <input class="task-check" type="checkbox" ${t.status === "Completed" ? "checked" : ""} onchange="toggleTask('${t._id}',this.checked)">
    <div class="task-info"><b>${escapeHTML(t.title)}</b><small>${escapeHTML(t.client?.name || "No linked client")} · ${escapeHTML(t.description || "No description")}</small></div>
    <span class="task-date">${t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "No due date"}</span>
    ${statusPill(t.status)}<button class="action delete" onclick="deleteTask('${t._id}')">Delete</button>
  </div>`).join("") : '<div class="empty">No tasks yet. Create a follow-up task.</div>';
}
window.toggleTask = async (id, checked) => {
  const task = tasks.find(t => t._id === id);
  try { await api(`/tasks/${id}`, { method: "PUT", body: JSON.stringify({ status: checked ? "Completed" : "Pending" }) }); loadAll(); }
  catch (e) { toast(e.message); }
};
window.deleteTask = async id => {
  if (!confirm("Delete this task?")) return;
  try { await api(`/tasks/${id}`, { method: "DELETE" }); toast("Task deleted"); loadAll(); }
  catch (e) { toast(e.message); }
};
document.querySelectorAll("[data-close]").forEach(b => b.onclick = () => $(b.dataset.close).close());
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
}
if (token && currentUser) showApp();
