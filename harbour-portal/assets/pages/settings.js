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

  document.getElementById('btnThemeDark').addEventListener('click', function () {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem(STORAGE.theme, 'dark');
    HP.toast({ title: 'Dark mode applied', type: 'good' });
  });

  document.getElementById('btnThemeLight').addEventListener('click', function () {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem(STORAGE.theme, 'light');
    HP.toast({ title: 'Light mode applied', type: 'good' });
  });

  document.getElementById('btnResetAll').addEventListener('click', function () {
    if (!confirm('Are you sure you want to delete all data? This cannot be undone.')) return;
    var keys = [STORAGE.students, STORAGE.teachers, STORAGE.attendance, STORAGE.grades];
    keys.forEach(function (k) { localStorage.removeItem(k); });
    HP.toast({ title: 'All data cleared', message: 'Refresh the page to re-seed demo data', type: 'warn', timeout: 4000 });
  });
})();
