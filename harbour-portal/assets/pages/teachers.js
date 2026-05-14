(function () {
  var HP = window.HarbourPortal;
  var STORAGE = HP.STORAGE;

  var session = localStorage.getItem(STORAGE.session);
  if (!session) { window.location.replace('index.html'); return; }

  try {
    var userData = JSON.parse(session);
    if (userData && userData.name) {
      document.getElementById('userName').textContent = userData.name;
      var roleEl = document.querySelector('.role');
      if (roleEl) roleEl.textContent = userData.role || 'User';
      var avatar = document.querySelector('.avatar');
      if (avatar) avatar.textContent = userData.name.charAt(0).toUpperCase();
    }
  } catch (e) {}

  document.getElementById('logoutBtn').addEventListener('click', function () {
    localStorage.removeItem(STORAGE.session);
    window.location.replace('index.html');
  });

  HP.initTheme();
  document.getElementById('themeToggle').addEventListener('click', function () {
    var html = document.documentElement;
    var cur = html.getAttribute('data-theme') || 'dark';
    var next = cur === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem(STORAGE.theme, next);
  });

  var $ = function (s) { return document.querySelector(s); };
  var tbody = $('#teachersTbody');
  var emptyEl = $('#teachersEmpty');
  var searchEl = $('#teacherSearch');
  var modal = $('#modalOverlay');
  var closeBtn = $('#btnCloseModal');
  var form = $('#teacherForm');
  var nameEl = $('#tchName');
  var subjectEl = $('#tchSubject');
  var emailEl = $('#tchEmail');
  var statusEl = $('#tchStatus');
  var idEl = $('#tchId');
  var titleEl = $('#teacherModalTitle');
  var addBtn = $('#btnAddTeacher');
  var cancelBtn = $('#btnCancelTeacher');

  function showModal() { modal.hidden = false; }
  function hideModal() { modal.hidden = true; form.reset(); idEl.value = ''; }

  function openAdd() {
    titleEl.textContent = 'Add Teacher';
    idEl.value = ''; form.reset(); statusEl.value = 'Active'; showModal();
  }

  function openEdit(item) {
    titleEl.textContent = 'Edit Teacher';
    idEl.value = item.id;
    nameEl.value = item.name || '';
    subjectEl.value = item.subject || '';
    emailEl.value = item.email || '';
    statusEl.value = item.status || 'Active';
    showModal();
  }

  function getData() { HP.seedIfEmpty(); return HP.readJSON(STORAGE.teachers, []); }

  function render() {
    var q = (searchEl.value || '').trim().toLowerCase();
    var items = getData();
    var filtered = q ? items.filter(function (t) {
      return [t.name, t.subject, t.email, t.status].filter(Boolean).join(' ').toLowerCase().indexOf(q) !== -1;
    }) : items;

    tbody.innerHTML = '';
    if (!filtered.length) { emptyEl.style.display = 'block'; return; }
    emptyEl.style.display = 'none';

    filtered.forEach(function (t) {
      var tr = document.createElement('tr');
      var sc = t.status === 'Active' ? 'badge2-success' : 'badge2-danger';
      tr.innerHTML = '<td>' + HP.esc(t.name || '') + '</td><td>' + HP.esc(t.subject || '') + '</td><td>' + HP.esc(t.email || '') + '</td><td><span class="badge2 ' + sc + '">' + HP.esc(t.status || '') + '</span></td><td><div style="display:flex;gap:6px"><button class="btn btn-sm" data-edit="' + HP.esc(t.id) + '">Edit</button><button class="btn btn-sm btn-danger" data-del="' + HP.esc(t.id) + '">Delete</button></div></td>';
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('[data-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = getData().find(function (x) { return x.id === btn.getAttribute('data-edit'); });
        if (item) openEdit(item);
      });
    });

    tbody.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-del');
        var next = getData().filter(function (x) { return x.id !== id; });
        HP.writeJSON(STORAGE.teachers, next);
        HP.toast({ title: 'Teacher deleted', type: 'bad' });
        render();
      });
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var items = getData();
    var id = idEl.value;
    var payload = {
      id: id || HP.uid('tch'),
      name: nameEl.value.trim(),
      subject: subjectEl.value.trim(),
      email: emailEl.value.trim(),
      status: statusEl.value
    };
    var idx = items.findIndex(function (x) { return x.id === payload.id; });
    if (idx >= 0) items[idx] = payload; else items.push(payload);
    HP.writeJSON(STORAGE.teachers, items);
    hideModal();
    HP.toast({ title: id ? 'Teacher updated' : 'Teacher added', type: 'good' });
    render();
  });

  addBtn.addEventListener('click', openAdd);
  if (cancelBtn) cancelBtn.addEventListener('click', hideModal);
  if (closeBtn) closeBtn.addEventListener('click', hideModal);
  if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) hideModal(); });
  searchEl.addEventListener('input', render);
  document.addEventListener('DOMContentLoaded', render);
})();
