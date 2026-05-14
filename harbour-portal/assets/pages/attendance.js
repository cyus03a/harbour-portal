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
  var tbody = $('#attendanceTbody');
  var emptyEl = $('#attendanceEmpty');
  var searchEl = $('#attendanceSearch');
  var modal = $('#modalOverlay');
  var closeBtn = $('#btnCloseModal');
  var form = $('#attendanceForm');
  var dateEl = $('#attDate');
  var classEl = $('#attClass');
  var presentEl = $('#attPresent');
  var absentEl = $('#attAbsent');
  var notesEl = $('#attNotes');
  var idEl = $('#attId');
  var titleEl = $('#attendanceModalTitle');
  var addBtn = $('#btnAddAttendance');
  var cancelBtn = $('#btnCancelAttendance');

  function showModal() { modal.hidden = false; }
  function hideModal() { modal.hidden = true; form.reset(); idEl.value = ''; }

  function openAdd() {
    titleEl.textContent = 'Add Attendance';
    idEl.value = ''; form.reset();
    dateEl.value = new Date().toISOString().slice(0, 10);
    showModal();
  }

  function openEdit(item) {
    titleEl.textContent = 'Edit Attendance';
    idEl.value = item.id;
    dateEl.value = item.date || '';
    classEl.value = item.className || '';
    presentEl.value = item.presentCount || 0;
    absentEl.value = item.absentCount || 0;
    notesEl.value = item.notes || '';
    showModal();
  }

  function getData() { HP.seedIfEmpty(); return HP.readJSON(STORAGE.attendance, []); }

  function render() {
    var q = (searchEl.value || '').trim().toLowerCase();
    var items = getData();
    var filtered = q ? items.filter(function (a) {
      return [a.date, a.className, a.notes].filter(Boolean).join(' ').toLowerCase().indexOf(q) !== -1;
    }) : items;

    tbody.innerHTML = '';
    if (!filtered.length) { emptyEl.style.display = 'block'; return; }
    emptyEl.style.display = 'none';

    filtered.forEach(function (a) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>' + HP.esc(a.date || '') + '</td><td>' + HP.esc(a.className || '') + '</td><td>' + Number(a.presentCount || 0) + '</td><td>' + Number(a.absentCount || 0) + '</td><td>' + HP.esc(a.notes || '') + '</td><td><div style="display:flex;gap:6px"><button class="btn btn-sm" data-edit="' + HP.esc(a.id) + '">Edit</button><button class="btn btn-sm btn-danger" data-del="' + HP.esc(a.id) + '">Delete</button></div></td>';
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
        HP.writeJSON(STORAGE.attendance, next);
        HP.toast({ title: 'Attendance deleted', type: 'bad' });
        render();
      });
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var items = getData();
    var id = idEl.value;
    var payload = {
      id: id || HP.uid('att'),
      date: dateEl.value,
      className: classEl.value.trim(),
      presentCount: Number(presentEl.value || 0),
      absentCount: Number(absentEl.value || 0),
      notes: notesEl.value.trim()
    };
    var idx = items.findIndex(function (x) { return x.id === payload.id; });
    if (idx >= 0) items[idx] = payload; else items.push(payload);
    HP.writeJSON(STORAGE.attendance, items);
    hideModal();
    HP.toast({ title: id ? 'Attendance updated' : 'Attendance added', type: 'good' });
    render();
  });

  addBtn.addEventListener('click', openAdd);
  if (cancelBtn) cancelBtn.addEventListener('click', hideModal);
  if (closeBtn) closeBtn.addEventListener('click', hideModal);
  if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) hideModal(); });
  searchEl.addEventListener('input', render);
  document.addEventListener('DOMContentLoaded', render);
})();
