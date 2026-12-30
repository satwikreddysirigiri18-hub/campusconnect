function showPage(pageId, clickedButton) {
  const page = document.getElementById(pageId);
  if (!page) return;
  document.querySelectorAll(".page").forEach(section => section.classList.remove("active"));
  page.classList.add("active");
  document.querySelectorAll(".menu-btn").forEach(button => button.classList.remove("active"));
  const activeButton = clickedButton || [...document.querySelectorAll(".menu-btn")].find(button => button.getAttribute("onclick").includes(`'${pageId}'`));
  if (activeButton) activeButton.classList.add("active");
  const titles = { home: "Dashboard", events: "College Events", lost: "Lost & Found", resources: "Study Resources", tasks: "My Tasks", profile: "Student Profile" };
  document.getElementById("pageTitle").textContent = titles[pageId] || "Dashboard";
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function addItem() {
  const item = document.getElementById("item").value.trim();
  const place = document.getElementById("place").value.trim();
  const status = document.getElementById("status").value;
  if (!item || !place) return alert("Please fill in all details!");
  const card = document.createElement("article");
  card.className = "dashboard-card";
  card.innerHTML = `<h3>🔍 ${escapeHTML(item)}</h3><p>Location: ${escapeHTML(place)}</p><p>Status: ${status}</p>`;
  document.getElementById("itemList").appendChild(card);
  document.getElementById("item").value = "";
  document.getElementById("place").value = "";
}

function addTask() {
  const input = document.getElementById("task");
  const task = input.value.trim();
  if (!task) return alert("Please enter a task!");
  const li = document.createElement("li");
  const name = document.createElement("span");
  name.className = "task-name";
  name.textContent = task;
  const button = document.createElement("button");
  button.className = "small-btn";
  button.textContent = "Complete";
  button.onclick = () => {
    li.classList.toggle("done");
    button.textContent = li.classList.contains("done") ? "Undo" : "Complete";
  };
  li.append(name, button);
  document.getElementById("taskList").appendChild(li);
  input.value = "";
}

function getUsers() {
  try { return JSON.parse(localStorage.getItem("campusUsers") || "[]"); }
  catch { return []; }
}
function showLogin() {
  document.getElementById("loginForm").hidden = false;
  document.getElementById("registerForm").hidden = true;
  document.getElementById("authMessage").textContent = "";
}
function showRegister() {
  document.getElementById("loginForm").hidden = true;
  document.getElementById("registerForm").hidden = false;
  document.getElementById("authMessage").textContent = "";
}
function togglePassword(id, checkbox) {
  document.getElementById(id).type = checkbox.checked ? "text" : "password";
}
function register() {
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const password = document.getElementById("regPassword").value;
  const confirm = document.getElementById("regConfirm").value;
  const message = document.getElementById("authMessage");
  if (!name || !email || !password || !confirm) { message.textContent = "Please fill all fields!"; return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { message.textContent = "Enter a valid email address!"; return; }
  if (password.length < 6) { message.textContent = "Password must have at least 6 characters!"; return; }
  if (password !== confirm) { message.textContent = "Passwords do not match!"; return; }
  const users = getUsers();
  if (users.some(user => user.email === email)) { message.textContent = "Account already exists!"; return; }
  users.push({ name, email, password });
  localStorage.setItem("campusUsers", JSON.stringify(users));
  message.textContent = "Registration successful! Please login.";
  ["regName", "regEmail", "regPassword", "regConfirm"].forEach(id => document.getElementById(id).value = "");
  setTimeout(showLogin, 1200);
}
function login() {
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const user = getUsers().find(entry => entry.email === email && entry.password === password);
  if (!user) { document.getElementById("authMessage").textContent = "Invalid email or password!"; return; }
  const currentUser = { name: user.name, email: user.email };
  localStorage.setItem("campusCurrentUser", JSON.stringify(currentUser));
  openDashboard(currentUser);
}
function openDashboard(user) {
  document.getElementById("authPage").hidden = true;
  document.getElementById("appShell").hidden = false;
  document.getElementById("studentName").textContent = user.name;
  document.getElementById("welcomeName").textContent = user.name;
  document.getElementById("profileName").textContent = user.name;
  document.getElementById("profileEmail").textContent = user.email;
  showPage("home");
}
function logout() {
  localStorage.removeItem("campusCurrentUser");
  document.getElementById("appShell").hidden = true;
  document.getElementById("authPage").hidden = false;
  document.getElementById("loginEmail").value = "";
  document.getElementById("loginPassword").value = "";
  showLogin();
}
window.addEventListener("DOMContentLoaded", () => {
  try {
    const user = JSON.parse(localStorage.getItem("campusCurrentUser") || "null");
    if (user && typeof user.name === "string" && typeof user.email === "string") openDashboard(user);
  } catch {
    localStorage.removeItem("campusCurrentUser");
  }
});
