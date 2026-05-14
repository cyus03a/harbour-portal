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
  var tbody = $('#gradesTbody');
  var emptyEl = $('#gradesEmpty');
  var searchEl = $('#gradeSearch');
  var modal = $('#modalOverlay');
  var closeBtn = $('#btnCloseModal');
  var form = $('#gradeForm');
  var studentEl = $('#grStudent');
  var subjectEl = $('#grSubject');
  var termEl = $('#grTerm');
  var scoreEl = $('#grScore');
  var idEl = $('#grId');
  var titleEl = $('#gradeModalTitle');
  var addBtn = $('#btnAddGrade');
  var cancelBtn = $('#btnCancelGrade');

  function showModal() { modal.hidden = false; }
  function hideModal() { modal.hidden = true; form.reset(); idEl.value = ''; }

  function openAdd() {
    titleEl.textContent = 'Add Grade';
    idEl.value = ''; form.reset(); showModal();
  }

  function openEdit(item) {
    titleEl.textContent = 'Edit Grade';
    idEl.value = item.id;
    studentEl.value = item.studentName || '';
    subjectEl.value = item.subject || '';
    termEl.value = item.term || '';
    scoreEl.value = item.score || '';
    showModal();
  }

  function getData() { HP.seedIfEmpty(); return HP.readJSON(STORAGE.grades, []); }

  function render() {
    var q = (searchEl.value || '').trim().toLowerCase();
    var items = getData();
    var filtered = q ? items.filter(function (g) {
      return [g.studentName, g.subject, g.term].filter(Boolean).join(' ').toLowerCase().indexOf(q) !== -1;
    }) : items;

    tbody.innerHTML = '';
    if (!filtered.length) { emptyEl.style.display = 'block'; return; }
    emptyEl.style.display = 'none';

    filtered.forEach(function (g) {
      var tr = document.createElement('tr');
      var scoreBadge = g.score >= 80 ? 'badge2-success' : g.score >= 60 ? 'badge2-warning' : 'badge2-danger';
      tr.innerHTML = '<td>' + HP.esc(g.studentName || '') + '</td><td>' + HP.esc(g.subject || '') + '</td><td>' + HP.esc(g.term || '') + '</td><td><span class="badge2 ' + scoreBadge + '">' + Number(g.score || 0) + '</span></td><td><div style="display:flex;gap:6px"><button class="btn btn-sm" data-edit="' + HP.esc(g.id) + '">Edit</button><button class="btn btn-sm btn-danger" data-del="' + HP.esc(g.id) + '">Delete</button></div></td>';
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
        HP.writeJSON(STORAGE.grades, next);
        HP.toast({ title: 'Grade deleted', type: 'bad' });
        render();
      });
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var items = getData();
    var id = idEl.value;
    var payload = {
      id: id || HP.uid('grd'),
      studentName: studentEl.value.trim(),
      subject: subjectEl.value.trim(),
      term: termEl.value.trim(),
      score: Number(scoreEl.value || 0)
    };
    var idx = items.findIndex(function (x) { return x.id === payload.id; });
    if (idx >= 0) items[idx] = payload; else items.push(payload);
    HP.writeJSON(STORAGE.grades, items);
    hideModal();
    HP.toast({ title: id ? 'Grade updated' : 'Grade added', type: 'good' });
    render();
  });

  addBtn.addEventListener('click', openAdd);
  if (cancelBtn) cancelBtn.addEventListener('click', hideModal);
  if (closeBtn) closeBtn.addEventListener('click', hideModal);
  if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) hideModal(); });
  searchEl.addEventListener('input', render);
  document.addEventListener('DOMContentLoaded', render);
})();
