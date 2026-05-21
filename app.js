const STORAGE_KEY = "library-management-system-state";

const sampleState = {
  currentUser: null,
  loginRole: "admin",
  users: [
    { id: "adm", password: "adm", name: "Admin", active: true, admin: true },
    { id: "user", password: "user", name: "Library User", active: true, admin: false }
  ],
  members: [
    { id: "M1001", firstName: "Asha", lastName: "Rao", contact: "9876543210", address: "Lake Road", aadhar: "1234-5678-9012", start: "2026-01-10", end: "2027-01-10", status: "Active", fine: 0 },
    { id: "M1002", firstName: "Kiran", lastName: "Mehta", contact: "9000011112", address: "Market Street", aadhar: "2345-6789-0123", start: "2025-09-01", end: "2026-03-01", status: "Inactive", fine: 40 }
  ],
  items: [
    { serial: "SC(B/M)000001", type: "Book", name: "Physics Made Simple", author: "R. Kumar", category: "Science", status: "Available", cost: 420, procurement: "2025-08-03" },
    { serial: "EC(B/M)000001", type: "Book", name: "Everyday Economics", author: "M. Shah", category: "Economics", status: "Issued", cost: 360, procurement: "2025-07-12" },
    { serial: "FC(B/M)000001", type: "Book", name: "River Stories", author: "N. Sen", category: "Fiction", status: "Available", cost: 280, procurement: "2025-05-19" },
    { serial: "CH(B/M)000001", type: "Book", name: "Young Explorers", author: "P. Iyer", category: "Children", status: "Available", cost: 180, procurement: "2025-10-22" },
    { serial: "PD(B/M)000001", type: "Book", name: "Habits for Focus", author: "A. Bose", category: "Personal Development", status: "Issued", cost: 310, procurement: "2025-04-14" },
    { serial: "MV000001", type: "Movie", name: "The Archive", author: "Studio One", category: "Fiction", status: "Available", cost: 520, procurement: "2025-06-30" }
  ],
  issues: [
    { serial: "EC(B/M)000001", memberId: "M1001", issueDate: "2026-05-08", returnDate: "2026-05-23", actualReturnDate: "", returned: false, finePaid: false, remarks: "" },
    { serial: "PD(B/M)000001", memberId: "M1002", issueDate: "2026-04-20", returnDate: "2026-05-05", actualReturnDate: "", returned: false, finePaid: false, remarks: "" }
  ],
  requests: [
    { memberId: "M1001", itemName: "River Stories", requested: "2026-05-20", fulfilled: "" }
  ],
  screen: "home",
  message: null
};

let state = loadState();

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(sampleState);
  } catch {
    return structuredClone(sampleState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function setMessage(text, type = "success") {
  state.message = { text, type };
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(date, days) {
  const next = new Date(date + "T00:00:00");
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
}

function daysBetween(start, end) {
  const a = new Date(start + "T00:00:00");
  const b = new Date(end + "T00:00:00");
  return Math.floor((b - a) / 86400000);
}

function fineFor(issue, actual = todayIso()) {
  const lateDays = Math.max(0, daysBetween(issue.returnDate, actual));
  return lateDays * 5;
}

function currentRole() {
  if (!state.currentUser) return null;
  return state.currentUser.admin ? "admin" : "user";
}

function navigate(screen) {
  state.screen = screen;
  state.message = null;
  render();
}

function login(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  const id = String(data.get("userId") || "").trim();
  const password = String(data.get("password") || "");
  const user = state.users.find((entry) => entry.id === id && entry.password === password && entry.active);
  if (!user || (state.loginRole === "admin" && !user.admin) || (state.loginRole === "user" && user.admin)) {
    setMessage("Enter a valid active user ID and password for the selected login type.", "error");
    render();
    return;
  }
  state.currentUser = { id: user.id, name: user.name, admin: user.admin };
  state.screen = "home";
  state.message = null;
  saveState();
  render();
}

function logout() {
  state.currentUser = null;
  state.screen = "home";
  state.message = null;
  saveState();
  render();
}

function html(strings, ...values) {
  return strings.reduce((out, chunk, index) => out + chunk + (values[index] ?? ""), "");
}

function appShell(content, title, subtitle = "") {
  const admin = currentRole() === "admin";
  const nav = [
    ["home", "Home", true],
    ["transactions", "Transactions", true],
    ["reports", "Reports", true],
    ["maintenance", "Maintenance", admin],
    ["chart", "Chart", true]
  ];
  return html`
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">Library Management System</div>
        <div class="role">${state.currentUser.name} - ${admin ? "Admin" : "User"}</div>
        <div class="nav-group">
          <p class="nav-title">Navigation</p>
          ${nav.filter(([, , allowed]) => allowed).map(([id, label]) => `
            <button class="nav-button ${state.screen === id ? "active" : ""}" onclick="navigate('${id}')">${label}</button>
          `).join("")}
        </div>
        <div class="nav-group">
          <button class="nav-button" onclick="logout()">Log Out</button>
        </div>
      </aside>
      <main class="main">
        <div class="topbar">
          <div>
            <h1 class="page-title">${title}</h1>
            ${subtitle ? `<p class="subtitle">${subtitle}</p>` : ""}
          </div>
          <button class="btn" onclick="navigate('home')">Home</button>
        </div>
        ${state.message ? `<div class="message ${state.message.type}">${state.message.text}</div>` : ""}
        ${content}
      </main>
    </div>
  `;
}

function renderLogin() {
  document.querySelector("#app").innerHTML = html`
    <div class="login-page">
      <form class="login-box" onsubmit="login(event)">
        <h1>Library Management System</h1>
        <p class="subtitle">Use adm/adm for admin or user/user for the user home page.</p>
        <div class="tabs">
          <button type="button" class="tab ${state.loginRole === "admin" ? "active" : ""}" onclick="state.loginRole='admin'; render()">Admin Login</button>
          <button type="button" class="tab ${state.loginRole === "user" ? "active" : ""}" onclick="state.loginRole='user'; render()">User Login</button>
        </div>
        ${state.message ? `<div class="message ${state.message.type}">${state.message.text}</div>` : ""}
        <div class="field">
          <label for="userId">User ID</label>
          <input id="userId" name="userId" autocomplete="username" value="${state.loginRole === "admin" ? "adm" : "user"}">
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input id="password" name="password" type="password" autocomplete="current-password" value="${state.loginRole === "admin" ? "adm" : "user"}">
        </div>
        <button class="btn primary" type="submit">Login</button>
      </form>
    </div>
  `;
}

function renderHome() {
  const activeIssues = state.issues.filter((issue) => !issue.returned);
  const overdue = activeIssues.filter((issue) => fineFor(issue) > 0);
  const available = state.items.filter((item) => item.status === "Available").length;
  const sections = currentRole() === "admin" ? "Maintenance, reports, and transactions" : "Reports and transactions";
  return appShell(html`
    <section class="grid">
      <div class="panel metric span-3"><b>${state.items.length}</b><span>Total books and movies</span></div>
      <div class="panel metric span-3"><b>${available}</b><span>Available items</span></div>
      <div class="panel metric span-3"><b>${activeIssues.length}</b><span>Active issues</span></div>
      <div class="panel metric span-3"><b>${overdue.length}</b><span>Overdue returns</span></div>
    </section>
    <section class="panel">
      <h2>Product Details</h2>
      <table>
        <thead><tr><th>Code No From</th><th>Code No To</th><th>Category</th></tr></thead>
        <tbody>
          <tr><td>SC(B/M)000001</td><td>SC(B/M)000004</td><td>Science</td></tr>
          <tr><td>EC(B/M)000001</td><td>EC(B/M)000004</td><td>Economics</td></tr>
          <tr><td>FC(B/M)000001</td><td>FC(B/M)000004</td><td>Fiction</td></tr>
          <tr><td>CH(B/M)000001</td><td>CH(B/M)000004</td><td>Children</td></tr>
          <tr><td>PD(B/M)000001</td><td>PD(B/M)000004</td><td>Personal Development</td></tr>
        </tbody>
      </table>
    </section>
  `, currentRole() === "admin" ? "Admin Home Page" : "Home Page", sections);
}

function renderTransactions() {
  const menu = [
    ["available", "Is book available?"],
    ["issue", "Issue book"],
    ["return", "Return book"],
    ["fine", "Pay Fine"]
  ];
  const active = state.transactionTab || "available";
  return appShell(html`
    <div class="two-col">
      <section class="panel section-menu">
        ${menu.map(([id, label]) => `<button class="btn ${active === id ? "primary" : ""}" onclick="state.transactionTab='${id}'; render()">${label}</button>`).join("")}
      </section>
      <section class="panel">
        ${active === "available" ? availableForm() : ""}
        ${active === "issue" ? issueForm() : ""}
        ${active === "return" ? returnForm() : ""}
        ${active === "fine" ? fineForm() : ""}
      </section>
    </div>
  `, "Transactions", "Book availability, issue, return, and fine workflows.");
}

function availableForm() {
  const search = state.searchTerm || "";
  const rows = search ? state.items.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase()) || item.author.toLowerCase().includes(search.toLowerCase())
  ) : [];
  return html`
    <h2>Book Availability</h2>
    <form onsubmit="searchAvailability(event)">
      <div class="grid">
        <div class="field span-6"><label>Enter Book Name</label><input name="name" value="${search}"></div>
        <div class="field span-6"><label>Enter Author</label><input name="author"></div>
      </div>
      <button class="btn primary" type="submit">Submit</button>
    </form>
    ${rows.length ? resultsTable(rows, true) : `<p class="muted">Enter a book name or author to search.</p>`}
  `;
}

function searchAvailability(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  const term = String(data.get("name") || data.get("author") || "").trim();
  if (!term) {
    setMessage("One text box or drop down must be filled before submitting.", "error");
  } else {
    state.searchTerm = term;
    state.message = null;
  }
  render();
}

function resultsTable(rows, selectable) {
  return html`
    <table>
      <thead><tr><th>Book Name</th><th>Author</th><th>Serial Number</th><th>Available</th><th>Select</th></tr></thead>
      <tbody>
        ${rows.map((item) => `
          <tr>
            <td>${item.name}</td><td>${item.author}</td><td>${item.serial}</td>
            <td><span class="status ${item.status === "Available" ? "ok" : "bad"}">${item.status === "Available" ? "Y" : "N"}</span></td>
            <td>${selectable && item.status === "Available" ? `<input type="radio" name="selectedIssue" onchange="state.pendingSerial='${item.serial}'">` : ""}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
    <div class="actions"><button class="btn" onclick="state.transactionTab='issue'; render()">Issue selected item</button></div>
  `;
}

function issueForm() {
  const serial = state.pendingSerial || state.items.find((item) => item.status === "Available")?.serial || "";
  const item = state.items.find((entry) => entry.serial === serial);
  const issueDate = todayIso();
  return html`
    <h2>Book Issue</h2>
    <form onsubmit="issueBook(event)">
      <div class="grid">
        <div class="field span-6"><label>Book Name</label>${itemSelect("serial", serial, "Available")}</div>
        <div class="field span-6"><label>Author</label><input value="${item?.author || ""}" readonly></div>
        <div class="field span-4"><label>Membership Id</label>${memberSelect("memberId")}</div>
        <div class="field span-4"><label>Issue Date</label><input name="issueDate" type="date" value="${issueDate}" min="${todayIso()}"></div>
        <div class="field span-4"><label>Return Date</label><input name="returnDate" type="date" value="${addDays(issueDate, 15)}" max="${addDays(issueDate, 15)}"></div>
        <div class="field span-12"><label>Remarks</label><textarea name="remarks"></textarea></div>
      </div>
      <button class="btn primary" type="submit">Confirm Issue</button>
    </form>
  `;
}

function issueBook(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  const serial = String(data.get("serial") || "");
  const issueDate = String(data.get("issueDate") || "");
  const returnDate = String(data.get("returnDate") || "");
  if (!serial || !data.get("memberId") || !issueDate || !returnDate) {
    setMessage("Book, member, issue date, and return date are required.", "error");
  } else if (issueDate < todayIso() || daysBetween(issueDate, returnDate) > 15 || returnDate < issueDate) {
    setMessage("Issue date cannot be earlier than today and return date must be within 15 days.", "error");
  } else {
    state.issues.push({ serial, memberId: data.get("memberId"), issueDate, returnDate, actualReturnDate: "", returned: false, finePaid: false, remarks: data.get("remarks") || "" });
    state.items.find((item) => item.serial === serial).status = "Issued";
    state.pendingSerial = "";
    setMessage("Transaction completed successfully.");
    saveState();
  }
  render();
}

function returnForm() {
  const activeIssues = state.issues.filter((issue) => !issue.returned);
  return html`
    <h2>Return Book</h2>
    <form onsubmit="prepareReturn(event)">
      <div class="grid">
        <div class="field span-6"><label>Serial No</label>
          <select name="serial">${activeIssues.map((issue) => `<option value="${issue.serial}">${issue.serial} - ${findItem(issue.serial).name}</option>`).join("")}</select>
        </div>
        <div class="field span-6"><label>Actual Return Date</label><input name="actualReturnDate" type="date" value="${todayIso()}"></div>
        <div class="field span-12"><label>Remarks</label><textarea name="remarks"></textarea></div>
      </div>
      <button class="btn primary" type="submit">Confirm Return</button>
    </form>
  `;
}

function prepareReturn(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  const serial = String(data.get("serial") || "");
  const issue = state.issues.find((entry) => entry.serial === serial && !entry.returned);
  if (!issue) {
    setMessage("Select an active issued book before submitting.", "error");
    render();
    return;
  }
  issue.actualReturnDate = String(data.get("actualReturnDate") || todayIso());
  issue.remarks = String(data.get("remarks") || "");
  state.pendingFineSerial = serial;
  state.transactionTab = "fine";
  setMessage("Return details captured. Complete fine confirmation to finish the transaction.");
  render();
}

function fineForm() {
  const active = state.pendingFineSerial || state.issues.find((issue) => !issue.returned)?.serial || "";
  const issue = state.issues.find((entry) => entry.serial === active && !entry.returned);
  if (!issue) return "<p class='muted'>There are no active returns waiting for fine confirmation.</p>";
  const item = findItem(issue.serial);
  const actual = issue.actualReturnDate || todayIso();
  const fine = fineFor(issue, actual);
  return html`
    <h2>Pay Fine</h2>
    <form onsubmit="payFine(event)">
      <input type="hidden" name="serial" value="${issue.serial}">
      <div class="grid">
        <div class="field span-4"><label>Book Name</label><input value="${item.name}" readonly></div>
        <div class="field span-4"><label>Author</label><input value="${item.author}" readonly></div>
        <div class="field span-4"><label>Serial No</label><input value="${issue.serial}" readonly></div>
        <div class="field span-3"><label>Issue Date</label><input value="${issue.issueDate}" readonly></div>
        <div class="field span-3"><label>Return Date</label><input value="${issue.returnDate}" readonly></div>
        <div class="field span-3"><label>Actual Return Date</label><input name="actualReturnDate" type="date" value="${actual}"></div>
        <div class="field span-3"><label>Fine Calculated</label><input value="${fine}" readonly></div>
        <div class="field span-12"><label><input name="finePaid" type="checkbox"> Fine Paid</label></div>
        <div class="field span-12"><label>Remarks</label><textarea name="remarks">${issue.remarks || ""}</textarea></div>
      </div>
      <button class="btn primary" type="submit">Confirm</button>
    </form>
  `;
}

function payFine(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  const issue = state.issues.find((entry) => entry.serial === data.get("serial") && !entry.returned);
  const actual = String(data.get("actualReturnDate") || todayIso());
  const fine = fineFor(issue, actual);
  if (fine > 0 && !data.get("finePaid")) {
    setMessage("Pending fine must be marked paid before completing the return.", "error");
  } else {
    issue.actualReturnDate = actual;
    issue.finePaid = fine === 0 || Boolean(data.get("finePaid"));
    issue.returned = true;
    issue.remarks = data.get("remarks") || "";
    findItem(issue.serial).status = "Available";
    state.pendingFineSerial = "";
    setMessage("Transaction completed successfully.");
    saveState();
  }
  render();
}

function itemSelect(name, selected, status) {
  return `<select name="${name}">${state.items.filter((item) => !status || item.status === status).map((item) => `<option value="${item.serial}" ${item.serial === selected ? "selected" : ""}>${item.name} (${item.serial})</option>`).join("")}</select>`;
}

function memberSelect(name) {
  return `<select name="${name}">${state.members.filter((member) => member.status === "Active").map((member) => `<option value="${member.id}">${member.id} - ${member.firstName} ${member.lastName}</option>`).join("")}</select>`;
}

function findItem(serial) {
  return state.items.find((item) => item.serial === serial) || {};
}

function renderReports() {
  const tab = state.reportTab || "books";
  const tabs = [
    ["books", "Master List of Books"],
    ["movies", "Master List of Movies"],
    ["members", "Master List of Memberships"],
    ["active", "Active Issues"],
    ["overdue", "Overdue Returns"],
    ["requests", "Issue Requests"]
  ];
  return appShell(html`
    <div class="two-col">
      <section class="panel section-menu">
        ${tabs.map(([id, label]) => `<button class="btn ${tab === id ? "primary" : ""}" onclick="state.reportTab='${id}'; render()">${label}</button>`).join("")}
      </section>
      <section class="panel">${reportContent(tab)}</section>
    </div>
  `, "Reports", "Available reports from the workbook specification.");
}

function reportContent(tab) {
  if (tab === "books" || tab === "movies") {
    const rows = state.items.filter((item) => item.type === (tab === "books" ? "Book" : "Movie"));
    return table(["Serial No", "Name", "Author", "Category", "Status", "Cost", "Procurement Date"], rows.map((item) => [item.serial, item.name, item.author, item.category, item.status, item.cost, item.procurement]));
  }
  if (tab === "members") {
    return table(["Membership Id", "Name", "Contact", "Address", "Aadhar", "Start", "End", "Status", "Fine"], state.members.map((m) => [m.id, `${m.firstName} ${m.lastName}`, m.contact, m.address, m.aadhar, m.start, m.end, m.status, m.fine]));
  }
  if (tab === "active") {
    return table(["Serial No", "Name", "Membership Id", "Date of Issue", "Date of Return"], state.issues.filter((i) => !i.returned).map((i) => [i.serial, findItem(i.serial).name, i.memberId, i.issueDate, i.returnDate]));
  }
  if (tab === "overdue") {
    return table(["Serial No", "Name", "Membership Id", "Date of Issue", "Date of Return", "Fine"], state.issues.filter((i) => !i.returned && fineFor(i) > 0).map((i) => [i.serial, findItem(i.serial).name, i.memberId, i.issueDate, i.returnDate, fineFor(i)]));
  }
  return table(["Membership Id", "Name of Book/Movie", "Requested Date", "Request Fulfilled Date"], state.requests.map((r) => [r.memberId, r.itemName, r.requested, r.fulfilled || "Pending"]));
}

function table(headers, rows) {
  return html`
    <table>
      <thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
      <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>
  `;
}

function renderMaintenance() {
  if (currentRole() !== "admin") return appShell("<section class='panel'>User cannot access maintenance.</section>", "Maintenance");
  const tab = state.maintenanceTab || "addMember";
  const tabs = [
    ["addMember", "Add Membership"],
    ["updateMember", "Update Membership"],
    ["addItem", "Add Book/Movie"],
    ["updateItem", "Update Book/Movie"],
    ["users", "User Management"]
  ];
  return appShell(html`
    <div class="two-col">
      <section class="panel section-menu">
        ${tabs.map(([id, label]) => `<button class="btn ${tab === id ? "primary" : ""}" onclick="state.maintenanceTab='${id}'; render()">${label}</button>`).join("")}
      </section>
      <section class="panel">${maintenanceContent(tab)}</section>
    </div>
  `, "Maintenance", "Mandatory housekeeping screens for reports and transactions.");
}

function maintenanceContent(tab) {
  if (tab === "addMember") return memberForm("addMember(event)");
  if (tab === "updateMember") return updateMemberForm();
  if (tab === "addItem") return itemForm("addItem(event)");
  if (tab === "updateItem") return updateItemForm();
  return userManagementForm();
}

function memberForm(handler) {
  return html`
    <h2>Add Membership</h2>
    <form onsubmit="${handler}">
      <div class="grid">
        <div class="field span-4"><label>First Name</label><input name="firstName"></div>
        <div class="field span-4"><label>Last Name</label><input name="lastName"></div>
        <div class="field span-4"><label>Contact Number</label><input name="contact"></div>
        <div class="field span-6"><label>Contact Address</label><input name="address"></div>
        <div class="field span-6"><label>Aadhar Card No</label><input name="aadhar"></div>
        <div class="field span-4"><label>Start Date</label><input name="start" type="date" value="${todayIso()}"></div>
        <div class="field span-8"><label>Membership</label><select name="months"><option value="6">Six months</option><option value="12">One year</option><option value="24">Two years</option></select></div>
      </div>
      <button class="btn primary" type="submit">Confirm</button>
    </form>
  `;
}

function addMember(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  const required = ["firstName", "lastName", "contact", "address", "aadhar", "start"];
  if (required.some((key) => !String(data.get(key) || "").trim())) {
    setMessage("All membership fields are required.", "error");
  } else {
    const id = `M${1001 + state.members.length}`;
    const months = Number(data.get("months") || 6);
    state.members.push({ id, firstName: data.get("firstName"), lastName: data.get("lastName"), contact: data.get("contact"), address: data.get("address"), aadhar: data.get("aadhar"), start: data.get("start"), end: addDays(data.get("start"), months * 30), status: "Active", fine: 0 });
    setMessage(`Membership ${id} added.`);
    saveState();
  }
  render();
}

function updateMemberForm() {
  return html`
    <h2>Update Membership</h2>
    <form onsubmit="updateMember(event)">
      <div class="grid">
        <div class="field span-4"><label>Membership Number</label>${memberSelect("memberId")}</div>
        <div class="field span-4"><label>Extension</label><select name="months"><option value="6">Six months</option><option value="12">One year</option><option value="24">Two years</option></select></div>
        <div class="field span-4"><label><input name="remove" type="checkbox"> Membership Remove</label></div>
      </div>
      <button class="btn primary" type="submit">Confirm</button>
    </form>
  `;
}

function updateMember(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  const member = state.members.find((entry) => entry.id === data.get("memberId"));
  if (!member) {
    setMessage("Membership number is mandatory.", "error");
  } else if (data.get("remove")) {
    member.status = "Inactive";
    setMessage("Membership removed.");
  } else {
    member.end = addDays(member.end, Number(data.get("months")) * 30);
    member.status = "Active";
    setMessage("Membership extended.");
  }
  saveState();
  render();
}

function itemForm(handler) {
  return html`
    <h2>Add Book/Movie</h2>
    <form onsubmit="${handler}">
      <div class="grid">
        <div class="field span-3"><label>Type</label><select name="type"><option>Book</option><option>Movie</option></select></div>
        <div class="field span-5"><label>Book/Movie Name</label><input name="name"></div>
        <div class="field span-4"><label>Author Name</label><input name="author"></div>
        <div class="field span-4"><label>Category</label><select name="category"><option>Science</option><option>Economics</option><option>Fiction</option><option>Children</option><option>Personal Development</option></select></div>
        <div class="field span-4"><label>Date of Procurement</label><input name="procurement" type="date" value="${todayIso()}"></div>
        <div class="field span-4"><label>Quantity/Copies</label><input name="qty" type="number" min="1" value="1"></div>
      </div>
      <button class="btn primary" type="submit">Confirm</button>
    </form>
  `;
}

function addItem(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  if (!data.get("name") || !data.get("author") || !data.get("procurement")) {
    setMessage("All book/movie fields are required.", "error");
  } else {
    const qty = Number(data.get("qty") || 1);
    for (let index = 0; index < qty; index += 1) {
      const serial = `${data.get("type") === "Movie" ? "MV" : data.get("category").slice(0, 2).toUpperCase()}${String(state.items.length + 1).padStart(6, "0")}`;
      state.items.push({ serial, type: data.get("type"), name: data.get("name"), author: data.get("author"), category: data.get("category"), status: "Available", cost: 0, procurement: data.get("procurement") });
    }
    setMessage("Book/movie added.");
    saveState();
  }
  render();
}

function updateItemForm() {
  return html`
    <h2>Update Book/Movie</h2>
    <form onsubmit="updateItem(event)">
      <div class="grid">
        <div class="field span-5"><label>Book/Movie Name</label>${itemSelect("serial", state.items[0]?.serial || "")}</div>
        <div class="field span-3"><label>Status</label><select name="status"><option>Available</option><option>Issued</option><option>Inactive</option></select></div>
        <div class="field span-4"><label>Date</label><input name="date" type="date" value="${todayIso()}"></div>
      </div>
      <button class="btn primary" type="submit">Confirm</button>
    </form>
  `;
}

function updateItem(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  const item = findItem(data.get("serial"));
  if (!item.serial) {
    setMessage("All fields are required.", "error");
  } else {
    item.status = data.get("status");
    setMessage("Book/movie updated.");
    saveState();
  }
  render();
}

function userManagementForm() {
  return html`
    <h2>User Management</h2>
    <form onsubmit="saveUser(event)">
      <div class="grid">
        <div class="field span-4"><label>User Mode</label><select name="mode"><option value="new">New User</option><option value="existing">Existing User</option></select></div>
        <div class="field span-4"><label>User ID</label><input name="id"></div>
        <div class="field span-4"><label>Name</label><input name="name"></div>
        <div class="field span-4"><label>Password</label><input name="password" type="password"></div>
        <div class="field span-4"><label><input name="active" type="checkbox" checked> Active</label></div>
        <div class="field span-4"><label><input name="admin" type="checkbox"> Admin</label></div>
      </div>
      <button class="btn primary" type="submit">Confirm</button>
    </form>
  `;
}

function saveUser(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  const id = String(data.get("id") || "").trim();
  const name = String(data.get("name") || "").trim();
  if (!id || !name) {
    setMessage("Name and user ID are mandatory.", "error");
  } else {
    let user = state.users.find((entry) => entry.id === id);
    if (!user) {
      user = { id, password: data.get("password") || "user", name, active: true, admin: false };
      state.users.push(user);
    }
    user.name = name;
    user.password = data.get("password") || user.password;
    user.active = Boolean(data.get("active"));
    user.admin = Boolean(data.get("admin"));
    setMessage("User saved.");
    saveState();
  }
  render();
}

function renderChart() {
  return appShell(html`
    <section class="panel">
      <div class="chart">
        <div class="flow-node"><strong>Admin Login</strong><span>Maintenance, reports, transactions</span></div>
        <div class="flow-node"><strong>User Login</strong><span>Reports and transactions</span></div>
        <div class="flow-node"><strong>Transactions</strong><span>Availability, issue, return, fine</span></div>
        <div class="flow-node"><strong>Reports</strong><span>Books, movies, memberships, issues</span></div>
        <div class="flow-node"><strong>Maintenance</strong><span>Members, books, users</span></div>
        <div class="flow-node"><strong>Confirmation</strong><span>Successful transaction</span></div>
        <div class="flow-node"><strong>Cancel</strong><span>Validation prevents bad submission</span></div>
        <div class="flow-node"><strong>Log Out</strong><span>Return to login</span></div>
      </div>
    </section>
  `, "Chart", "Overall flow and application screens.");
}

function render() {
  if (!state.currentUser) {
    renderLogin();
    return;
  }
  let page;
  if (state.screen === "transactions") page = renderTransactions();
  else if (state.screen === "reports") page = renderReports();
  else if (state.screen === "maintenance") page = renderMaintenance();
  else if (state.screen === "chart") page = renderChart();
  else page = renderHome();
  document.querySelector("#app").innerHTML = page;
}

Object.assign(window, {
  state,
  render,
  navigate,
  login,
  logout,
  searchAvailability,
  issueBook,
  prepareReturn,
  payFine,
  addMember,
  updateMember,
  addItem,
  updateItem,
  saveUser
});

render();
