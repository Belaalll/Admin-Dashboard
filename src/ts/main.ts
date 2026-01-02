type UserStatus = 'active' | 'inactive';
type UserRole = 'User' | 'Admin';

type User = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
};

const KEYS = {
  users: 'users',
  sidebarCollapsed: 'sidebarCollapsed',
  theme: 'themeMode',
  profile: 'profileData'
} as const;

const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel);
const $$ = <T extends HTMLElement = HTMLElement>(sel: string) => Array.from(document.querySelectorAll<T>(sel));

function on(el: Element | null, event: string, fn: (e: any) => void) {
  if (!el) return;
  el.addEventListener(event, fn as EventListener);
}

function openModal(modal: HTMLElement | null) {
  if (!modal) return;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal(modal: HTMLElement | null) {
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getUsers(): User[] {
  const raw = localStorage.getItem(KEYS.users);
  return raw ? (JSON.parse(raw) as User[]) : [];
}

function saveUsers(users: User[]) {
  localStorage.setItem(KEYS.users, JSON.stringify(users));
}

function nextId(users: User[]) {
  return users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
}

function seedUsersIfEmpty() {
  if (localStorage.getItem(KEYS.users)) return;

  const now = new Date();
  const day = 24 * 60 * 60 * 1000;

  const initial: User[] = [
    { id: 1, name: 'Belal', email: 'belal@email.com', role: 'Admin', status: 'active', createdAt: new Date(now.getTime() - 3 * day).toISOString() },
    { id: 2, name: 'Ali', email: 'ali@email.com', role: 'User', status: 'active', createdAt: new Date(now.getTime() - 2 * day).toISOString() },
    { id: 3, name: 'Sara', email: 'sara@email.com', role: 'User', status: 'inactive', createdAt: new Date(now.getTime() - 1 * day).toISOString() },
    { id: 4, name: 'Omar', email: 'omar@email.com', role: 'Admin', status: 'active', createdAt: now.toISOString() }
  ];

  saveUsers(initial);
}

seedUsersIfEmpty();

const usersMessage = $('#usersMessage');
const addUserModalMessage = $('#addUserModalMessage');

function setMessage(msg: string) {
  if (usersMessage) usersMessage.textContent = msg;
  if (addUserModalMessage) addUserModalMessage.textContent = msg;

  if (!msg) return;

  window.setTimeout(() => {
    if (usersMessage?.textContent === msg) usersMessage.textContent = '';
    if (addUserModalMessage?.textContent === msg) addUserModalMessage.textContent = '';
  }, 2500);
}

function applyTheme(mode: 'light' | 'dark') {
  document.body.classList.toggle('theme-dark', mode === 'dark');
  localStorage.setItem(KEYS.theme, mode);
  syncThemeLabel(mode);
}

function getTheme(): 'light' | 'dark' {
  return (localStorage.getItem(KEYS.theme) as 'light' | 'dark' | null) ?? 'light';
}

function syncThemeLabel(mode: 'light' | 'dark') {
  const title = $('#themeModeText');
  if (title) title.textContent = mode === 'dark' ? 'Dark Mode' : 'Light Mode';
}

(function initTheme() {
  const themeToggle = $('#themeToggle') as HTMLInputElement | null;
  const mode = getTheme();
  applyTheme(mode);

  if (!themeToggle) return;

  themeToggle.checked = mode === 'dark';

  themeToggle.addEventListener('change', () => {
    applyTheme(themeToggle.checked ? 'dark' : 'light');
  });
})();


(function initSidebar() {
  const sidebar = $('#sidebar');
  const toggleBtn = $('#sidebarToggle');
  const collapseToggle = $('#sidebarCollapse') as HTMLInputElement | null;

  const saved = localStorage.getItem(KEYS.sidebarCollapsed) === 'true';
  if (sidebar) sidebar.classList.toggle('collapsed', saved);
  if (collapseToggle) collapseToggle.checked = saved;

  on(toggleBtn, 'click', () => {
    if (!sidebar) return;
    const collapsed = sidebar.classList.toggle('collapsed');
    localStorage.setItem(KEYS.sidebarCollapsed, String(collapsed));
    if (collapseToggle) collapseToggle.checked = collapsed;
  });

  on(collapseToggle, 'change', () => {
    const collapsed = !!collapseToggle?.checked;
    localStorage.setItem(KEYS.sidebarCollapsed, String(collapsed));
    if (sidebar) sidebar.classList.toggle('collapsed', collapsed);
  });
})();

const viewUserModal = $('#viewUserModal');
const closeViewUserBtn = $('#closeViewUserBtn');

const viewUserName = $('#viewUserName');
const viewUserRole = $('#viewUserRole');
const viewUserId = $('#viewUserId');
const viewUserEmail = $('#viewUserEmail');
const viewUserCreatedAt = $('#viewUserCreatedAt');

function openViewUserById(id: number) {
  const user = getUsers().find(u => u.id === id);
  if (!user) return;

  if (viewUserName) viewUserName.textContent = ` ${user.name}`;
  if (viewUserRole) viewUserRole.textContent = ` ${user.role}`;
  if (viewUserId) viewUserId.textContent = ` ${user.id}`;
  if (viewUserEmail) viewUserEmail.textContent = ` ${user.email}`;
  if (viewUserCreatedAt) viewUserCreatedAt.textContent = ` ${formatDate(user.createdAt)}`;

  openModal(viewUserModal as HTMLElement | null);
}

on(closeViewUserBtn, 'click', () => closeModal(viewUserModal as HTMLElement | null));
on(viewUserModal, 'click', (e: MouseEvent) => {
  const t = e.target as HTMLElement;
  if (t?.dataset?.close === 'true') closeModal(viewUserModal as HTMLElement | null);
});

const addUserModal = $('#addUserModal');
const openAddUserBtn = $('#openAddUserBtn');
const closeAddUserBtn = $('#closeAddUserBtn');

const addUserForm = $('#addUserForm') as HTMLFormElement | null;
const userNameInput = $('#userName') as HTMLInputElement | null;
const userEmailInput = $('#userEmail') as HTMLInputElement | null;
const userRoleSelect = $('#userRole') as HTMLSelectElement | null;

on(openAddUserBtn, 'click', () => {
  if (addUserModalMessage) addUserModalMessage.textContent = '';
  openModal(addUserModal as HTMLElement | null);
  userNameInput?.focus();
});

on(closeAddUserBtn, 'click', () => closeModal(addUserModal as HTMLElement | null));

on(addUserModal, 'click', (e: MouseEvent) => {
  const t = e.target as HTMLElement;
  if (t?.dataset?.close === 'true') closeModal(addUserModal as HTMLElement | null);
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if ((addUserModal as HTMLElement | null)?.classList.contains('is-open')) closeModal(addUserModal as HTMLElement | null);
  if ((viewUserModal as HTMLElement | null)?.classList.contains('is-open')) closeModal(viewUserModal as HTMLElement | null);
  if (($('#profileModal') as HTMLElement | null)?.classList.contains('is-open')) closeModal($('#profileModal') as HTMLElement | null);
});

function toggleUserStatus(id: number) {
  const users = getUsers();
  const user = users.find(u => u.id === id);
  if (!user) return;

  user.status = user.status === 'active' ? 'inactive' : 'active';
  saveUsers(users);
  refreshAllUI();
}

const usersTbody = $('#usersTbody');
const usersSearch = $('#usersSearch') as HTMLInputElement | null;

function renderUsersPageTable(list: User[]) {
  if (!usersTbody) return;

  usersTbody.innerHTML = '';

  if (list.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 6;
    td.textContent = 'No users found.';
    tr.appendChild(td);
    usersTbody.appendChild(tr);
    return;
  }

  for (const user of list) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${user.id}</td>
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${user.role}</td>
      <td>
        <span class="status-badge ${user.status}" data-status-id="${user.id}" title="Click to toggle status">
          ${user.status === 'active' ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td>
        <div class="users-actions">
          <button type="button" class="btn-view" data-view-id="${user.id}">View</button>
          <button type="button" class="btn-danger" data-del-id="${user.id}">Delete</button>
        </div>
      </td>
    `;
    usersTbody.appendChild(tr);
  }
}

function applyUsersPageFilter() {
  const users = getUsers();
  const q = (usersSearch?.value ?? '').trim().toLowerCase();

  const filtered = q
    ? users.filter(u =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.status.toLowerCase().includes(q)
      )
    : users;

  renderUsersPageTable(filtered);
}

if (usersTbody) {
  applyUsersPageFilter();
  on(usersSearch, 'input', applyUsersPageFilter);

  on(usersTbody, 'click', (e: MouseEvent) => {
    const t = e.target as HTMLElement;

    const statusId = t.getAttribute('data-status-id');
    if (statusId) return toggleUserStatus(Number(statusId));

    const viewId = t.getAttribute('data-view-id');
    if (viewId) return openViewUserById(Number(viewId));

    const delId = t.getAttribute('data-del-id');
    if (delId) {
      const id = Number(delId);
      saveUsers(getUsers().filter(u => u.id !== id));
      refreshAllUI();
      setMessage('User deleted.');
    }
  });

  on(addUserForm, 'submit', (e: Event) => {
    e.preventDefault();

    const name = (userNameInput?.value ?? '').trim();
    const email = (userEmailInput?.value ?? '').trim().toLowerCase();
    const role = (userRoleSelect?.value ?? 'User') as UserRole;

    if (!name) return setMessage('Username is required.');
    if (!email || !isValidEmail(email)) return setMessage('Enter a valid email.');

    const users = getUsers();
    if (users.some(u => u.email.toLowerCase() === email)) return setMessage('Email already exists.');

    users.push({
      id: nextId(users),
      name,
      email,
      role,
      status: 'active',
      createdAt: new Date().toISOString()
    });

    saveUsers(users);

    if (userNameInput) userNameInput.value = '';
    if (userEmailInput) userEmailInput.value = '';
    if (userRoleSelect) userRoleSelect.value = 'User';

    closeModal(addUserModal as HTMLElement | null);
    refreshAllUI();
    setMessage('User added.');
  });
}

const dashSearch = $('#userSearch') as HTMLInputElement | null;
const dashStatus = $('#statusFilter') as HTMLSelectElement | null;
const dashTbody = $('#userTableBody');

const statTotalUsers = $('#statTotalUsers');
const statActiveUsers = $('#statActiveUsers');
const statInactiveUsers = $('#statInactiveUsers');
const statAdminUsers = $('#statAdminUsers');

function renderDashboardStats(users: User[]) {
  if (statTotalUsers) statTotalUsers.textContent = String(users.length);
  if (statActiveUsers) statActiveUsers.textContent = String(users.filter(u => u.status === 'active').length);
  if (statInactiveUsers) statInactiveUsers.textContent = String(users.filter(u => u.status === 'inactive').length);
  if (statAdminUsers) statAdminUsers.textContent = String(users.filter(u => u.role === 'Admin').length);
}

function renderDashboardTable(list: User[]) {
  if (!dashTbody) return;

  dashTbody.innerHTML = '';

  if (list.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 4;
    td.textContent = 'No users found.';
    tr.appendChild(td);
    dashTbody.appendChild(tr);
    return;
  }

  const latest = [...list].sort((a, b) => b.id - a.id).slice(0, 8);

  for (const user of latest) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>
        <span class="status-badge ${user.status}" data-status-id="${user.id}" title="Click to toggle status">
          ${user.status === 'active' ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td>
        <button type="button" class="btn-view" data-view-id="${user.id}">View</button>
      </td>
    `;
    dashTbody.appendChild(tr);
  }
}

function applyDashboardFilter() {
  const users = getUsers();
  const q = (dashSearch?.value ?? '').trim().toLowerCase();
  const status = (dashStatus?.value ?? 'all') as 'all' | 'active' | 'inactive';

  let filtered = users;
  if (status !== 'all') filtered = filtered.filter(u => u.status === status);
  if (q) filtered = filtered.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));

  renderDashboardStats(users);
  renderDashboardTable(filtered);
}

if (dashTbody) {
  applyDashboardFilter();
  on(dashSearch, 'input', applyDashboardFilter);
  on(dashStatus, 'change', applyDashboardFilter);

  on(dashTbody, 'click', (e: MouseEvent) => {
    const t = e.target as HTMLElement;

    const statusId = t.getAttribute('data-status-id');
    if (statusId) return toggleUserStatus(Number(statusId));

    const viewId = t.getAttribute('data-view-id');
    if (viewId) return openViewUserById(Number(viewId));
  });
}

function refreshAllUI() {
  if (usersTbody) applyUsersPageFilter();
  if (dashTbody) applyDashboardFilter();
}

const rangeSelect = $('#analyticsRange') as HTMLSelectElement | null;
const refreshBtn = $('#analyticsRefresh') as HTMLButtonElement | null;

const kpiTraffic = $('#kpiTraffic');
const kpiConversion = $('#kpiConversion');
const kpiBounce = $('#kpiBounce');

const trafficCanvas = $('#trafficChart') as HTMLCanvasElement | null;
const engagementCanvas = $('#engagementChart') as HTMLCanvasElement | null;

const trafficMeta = $('#trafficMeta');
const engagementMeta = $('#engagementMeta');

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function animateNumber(el: HTMLElement, from: number, to: number, durationMs: number, formatter: (v: number) => string) {
  const start = performance.now();
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / durationMs);
    el.textContent = formatter(lerp(from, to, t));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function fmtPercent(v: number) {
  return `${v.toFixed(1)}%`;
}

function fmtInt(v: number) {
  return String(Math.round(v));
}

function resizeCanvasToDisplaySize(canvas: HTMLCanvasElement) {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
}

function generateSeries(points: number, base: number, volatility: number) {
  const arr: number[] = [];
  let v = base;
  for (let i = 0; i < points; i++) {
    const wave = Math.sin(i / 3) * volatility * 0.6;
    const noise = (Math.cos(i * 1.7) + Math.sin(i * 0.9)) * volatility * 0.2;
    v = Math.max(1, v + wave + noise);
    arr.push(v);
  }
  return arr;
}

function drawLineChart(canvas: HTMLCanvasElement, data: number[]) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  const padL = 48;
  const padR = 18;
  const padT = 18;
  const padB = 34;

  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = Math.max(1, max - min);

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(0,0,0,0.10)';
  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(0,0,0,0.60)';
  ctx.font = `${Math.max(12, Math.round(w / 60))}px system-ui`;
  ctx.fillText(String(Math.round(max)), 10, padT + 10);
  ctx.fillText(String(Math.round(min)), 10, padT + plotH);

  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 2;

  ctx.beginPath();
  data.forEach((v, i) => {
    const x = padL + (plotW * i) / (data.length - 1);
    const y = padT + plotH - ((v - min) / range) * plotH;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  const last = data[data.length - 1];
  const lx = padL + plotW;
  const ly = padT + plotH - ((last - min) / range) * plotH;
  ctx.fillStyle = '#3b82f6';
  ctx.beginPath();
  ctx.arc(lx, ly, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarChart(canvas: HTMLCanvasElement, data: number[]) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  const padL = 48;
  const padR = 18;
  const padT = 18;
  const padB = 34;

  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const max = Math.max(...data, 1);

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(0,0,0,0.10)';
  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
  }

  const bars = data.length;
  const gap = Math.max(6, Math.round(plotW / 120));
  const barW = (plotW - gap * (bars - 1)) / bars;

  data.forEach((v, i) => {
    const x = padL + i * (barW + gap);
    const bh = (v / max) * plotH;
    const y = padT + plotH - bh;
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(x, y, barW, bh);
  });
}

function updateAnalytics() {
  if (!trafficCanvas || !engagementCanvas || !rangeSelect) return;

  resizeCanvasToDisplaySize(trafficCanvas);
  resizeCanvasToDisplaySize(engagementCanvas);

  const days = Number(rangeSelect.value);
  const points = Math.min(30, days);

  const trafficTotal = days === 7 ? 4200 : days === 30 ? 18200 : 54000;
  const convTarget = days === 7 ? 3.9 : days === 30 ? 3.4 : 3.1;
  const bounceTarget = days === 7 ? 38 : days === 30 ? 41 : 44;

  if (kpiTraffic) animateNumber(kpiTraffic, 0, trafficTotal, 600, fmtInt);
  if (kpiConversion) animateNumber(kpiConversion, 0, convTarget, 500, fmtPercent);
  if (kpiBounce) animateNumber(kpiBounce, 0, bounceTarget, 500, fmtPercent);

  const traffic = generateSeries(points, 120 + days * 2, 8 + days / 12);
  const engagement = generateSeries(points, 60 + days * 1.2, 10 + days / 10).map(v => Math.round(v));

  drawLineChart(trafficCanvas, traffic);
  drawBarChart(engagementCanvas, engagement);

  const trafficLast = Math.round(traffic[traffic.length - 1]);
  const engAvg = Math.round(engagement.reduce((a, b) => a + b, 0) / engagement.length);

  if (trafficMeta) trafficMeta.textContent = `Last: ${trafficLast}`;
  if (engagementMeta) engagementMeta.textContent = `Avg: ${engAvg}`;
}

if (trafficCanvas && engagementCanvas && rangeSelect) {
  requestAnimationFrame(() => updateAnalytics());
  on(rangeSelect, 'change', updateAnalytics);
  on(refreshBtn, 'click', updateAnalytics);
  window.addEventListener('resize', updateAnalytics);
}

(function initProfile() {
  const editProfileBtn = $('#editProfileBtn');
  const profileModal = $('#profileModal');
  const closeProfileModal = $('#closeProfileModal');
  const profileForm = $('#profileForm') as HTMLFormElement | null;
  const profileName = $('#profileName') as HTMLInputElement | null;
  const profileEmail = $('#profileEmail') as HTMLInputElement | null;
  const profileMsg = $('#profileMsg');

  function loadProfile() {
    const raw = localStorage.getItem(KEYS.profile);
    if (!raw) return { name: '', email: '' };
    try {
      return JSON.parse(raw) as { name: string; email: string };
    } catch {
      return { name: '', email: '' };
    }
  }

  function saveProfile(data: { name: string; email: string }) {
    localStorage.setItem(KEYS.profile, JSON.stringify(data));
  }

  on(editProfileBtn, 'click', () => {
    const data = loadProfile();
    if (profileName) profileName.value = data.name ?? '';
    if (profileEmail) profileEmail.value = data.email ?? '';
    if (profileMsg) profileMsg.textContent = '';
    openModal(profileModal as HTMLElement | null);
  });

  on(closeProfileModal, 'click', () => closeModal(profileModal as HTMLElement | null));

  on(profileModal, 'click', (e: MouseEvent) => {
    const t = e.target as HTMLElement;
    if (t?.dataset?.close === 'true') closeModal(profileModal as HTMLElement | null);
  });

  on(profileForm, 'submit', (e: Event) => {
    e.preventDefault();

    const name = (profileName?.value ?? '').trim();
    const email = (profileEmail?.value ?? '').trim().toLowerCase();

    if (!name) {
      if (profileMsg) profileMsg.textContent = 'Name is required.';
      return;
    }

    if (!email || !isValidEmail(email)) {
      if (profileMsg) profileMsg.textContent = 'Enter a valid email.';
      return;
    }

    saveProfile({ name, email });
    if (profileMsg) profileMsg.textContent = 'Saved.';
    setTimeout(() => closeModal(profileModal as HTMLElement | null), 600);
  });
})();
