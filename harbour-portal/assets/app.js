(function () {
  var STORAGE = {
    session: 'hp_session',
    theme: 'hp_theme',
    users: 'hp_users',
    students: 'hp_students',
    teachers: 'hp_teachers',
    attendance: 'hp_attendance',
    grades: 'hp_grades'
  };

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $$(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) || fallback) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Math.random().toString(16).slice(2) + Date.now().toString(16);
  }

  function toast(opts) {
    opts = opts || {};
    var title = opts.title || 'Done';
    var message = opts.message || '';
    var type = opts.type || 'good';
    var timeout = opts.timeout || 2400;

    var toastClass = type === 'good' ? 'toast-success' : type === 'bad' ? 'toast-error' : 'toast-warning';

    var root = document.createElement('div');
    root.className = 'toast-item ' + toastClass;

    var iconMap = { 'toast-success': '\u2713', 'toast-error': '\u2717', 'toast-warning': '\u26A0' };
    var iconText = iconMap[toastClass] || '\u2713';

    root.innerHTML = '<div class="toast-icon">' + iconText + '</div><div class="toast-body"><div class="toast-title">' + esc(title) + '</div>' + (message ? '<div class="toast-msg">' + esc(message) + '</div>' : '') + '</div>';

    var container = $('.toast-container');
    var wrap = container || (function () {
      var el = document.createElement('div');
      el.className = 'toast-container';
      document.body.appendChild(el);
      return el;
    })();

    wrap.appendChild(root);
    setTimeout(function () {
      root.style.opacity = '0';
      root.style.transform = 'translateY(8px)';
      root.style.transition = 'opacity .2s, transform .2s';
      setTimeout(function () { root.remove(); }, 220);
    }, timeout);
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function seedIfEmpty() {
    if (!localStorage.getItem(STORAGE.students)) {
      writeJSON(STORAGE.students, [
        { id: uid('stu'), name: 'Amina Khan', className: 'Grade 8', email: 'amina@example.com', status: 'Active' },
        { id: uid('stu'), name: 'Omar Ali', className: 'Grade 7', email: 'omar@example.com', status: 'Active' }
      ]);
    }
    if (!localStorage.getItem(STORAGE.teachers)) {
      writeJSON(STORAGE.teachers, [
        { id: uid('tch'), name: 'Ms. Fatima Rao', subject: 'Mathematics', email: 'fatima@example.com', status: 'Active' },
        { id: uid('tch'), name: 'Mr. Daniel Brooks', subject: 'Science', email: 'daniel@example.com', status: 'Active' }
      ]);
    }
    if (!localStorage.getItem(STORAGE.attendance)) {
      writeJSON(STORAGE.attendance, [
        { id: uid('att'), date: new Date().toISOString().slice(0, 10), className: 'Grade 8', presentCount: 25, absentCount: 2, notes: 'Routine check' }
      ]);
    }
    if (!localStorage.getItem(STORAGE.grades)) {
      writeJSON(STORAGE.grades, [
        { id: uid('grd'), studentName: 'Amina Khan', subject: 'Mathematics', term: 'Term 1', score: 91 }
      ]);
    }
  }

  function initTheme() {
    var saved = localStorage.getItem(STORAGE.theme);
    var theme = saved === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
  }

  function getUsers() {
    return readJSON(STORAGE.users, []);
  }

  function saveUsers(list) {
    writeJSON(STORAGE.users, list);
  }

  function registerUser(name, email, username, password, role) {
    var users = getUsers();

    var exists = users.some(function (u) {
      return u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === username.toLowerCase();
    });
    if (exists) return { ok: false, msg: 'An account with this email or username already exists.' };

    var user = {
      id: uid('usr'),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      username: username.trim().toLowerCase(),
      password: password,
      role: role,
      createdAt: Date.now()
    };

    users.push(user);
    saveUsers(users);
    return { ok: true, msg: 'Account created successfully.', user: user };
  }

  function loginUser(login, password) {
    var users = getUsers();
    var lower = login.trim().toLowerCase();
    var found = null;
    for (var i = 0; i < users.length; i++) {
      if (users[i].email === lower || users[i].username === lower) {
        found = users[i];
        break;
      }
    }
    if (!found) return { ok: false, msg: 'No account found with that email or username.' };
    if (found.password !== password) return { ok: false, msg: 'Incorrect password. Please try again.' };
    return { ok: true, msg: 'Login successful.', user: found };
  }

  window.HarbourPortal = {
    STORAGE: STORAGE,
    $: $,
    $$: $$,
    readJSON: readJSON,
    writeJSON: writeJSON,
    uid: uid,
    toast: toast,
    esc: esc,
    seedIfEmpty: seedIfEmpty,
    initTheme: initTheme,
    getUsers: getUsers,
    registerUser: registerUser,
    loginUser: loginUser
  };
})();
