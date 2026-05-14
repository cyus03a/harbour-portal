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
      var wel = document.getElementById('welcomeMsg');
      if (wel) wel.textContent = 'Welcome back, ' + userData.name;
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
    HP.toast({ title: next === 'dark' ? 'Dark mode' : 'Light mode', message: 'Theme updated', type: 'good' });
  });

  function setKPI(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = String(val || 0);
  }

  function updateCounts() {
    HP.seedIfEmpty();
    setKPI('kpiStudents', (HP.readJSON(STORAGE.students, []) || []).length);
    setKPI('kpiTeachers', (HP.readJSON(STORAGE.teachers, []) || []).length);
    setKPI('kpiAttendance', (HP.readJSON(STORAGE.attendance, []) || []).length);
    setKPI('kpiGrades', (HP.readJSON(STORAGE.grades, []) || []).length);
    var nav = document.getElementById('navStudents');
    if (nav) nav.textContent = String((HP.readJSON(STORAGE.students, []) || []).length);
  }

  document.addEventListener('DOMContentLoaded', updateCounts);
})();
