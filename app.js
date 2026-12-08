(function () {
  'use strict';

  var data = window.SITE_DATA || {};
  var members = data.members || [];
  var birthdays = data.birthdays || [];
  var leaderboard = data.leaderboard || [];
  var currentFines = data.currentFines || [];
  var history = data.history || [];
  var allies = data.allies || [];

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = String(text);
    return node;
  }
  function mount(id, nodes) {
    var box = document.getElementById(id);
    if (!box) return;
    box.replaceChildren.apply(box, Array.isArray(nodes) ? nodes : [nodes]);
  }
  function num(n, digits) {
    return Number(n || 0).toLocaleString('ru-RU', { minimumFractionDigits: digits || 0, maximumFractionDigits: digits || 0 });
  }
  function msk(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '—';
    return new Intl.DateTimeFormat('ru-RU', {
      timeZone: 'Europe/Moscow', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
    }).format(d);
  }

  // --- Счётчики ---
  var fineSum = currentFines.reduce(function (a, f) { return a + Number(f.ar || 0); }, 0);
  mount('counters', [
    counter(members.length, 'посвящённых'),
    counter(allies.length, 'союзников'),
    counter(num(data.totalHours, 0) + ' ч', 'часов в сезоне'),
    counter(fineSum + ' АР', 'активных штрафов')
  ]);

  function counter(value, label) {
    var box = el('div', 'counter');
    box.appendChild(el('b', null, value));
    box.appendChild(el('span', null, label));
    return box;
  }

  // --- Состав ---
  var roles = { asssse4kaaa: 'глава', UnfiXabllE: 'зам', Rad1ate: 'зам' };
  mount('member-list', members.map(function (nick, i) {
    var box = el('div', 'member' + (roles[nick] ? ' lead' : ''));
    box.appendChild(el('span', 'glyph', String(i + 1)));
    box.appendChild(el('span', 'nick', nick));
    if (roles[nick]) box.appendChild(el('span', 'tag', roles[nick]));
    return box;
  }));
  mount('members-note', el('span', null, 'Посвящённых: ' + members.length + '. Список ведёт бот фракции.'));

  // --- Дни рождения ---
  function daysUntil(b) {
    var now = new Date();
    var next = new Date(now.getFullYear(), Number(b.month) - 1, Number(b.day));
    if (next < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
      next = new Date(now.getFullYear() + 1, Number(b.month) - 1, Number(b.day));
    }
    return Math.round((next - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
  }
  var sortedBirthdays = birthdays.slice().sort(function (a, b) {
    return daysUntil(a) - daysUntil(b) || a.name.localeCompare(b.name, 'ru');
  });
  mount('birthday-list', sortedBirthdays.map(function (b) {
    var box = el('div', 'birthday');
    box.appendChild(el('span', 'bday-date', String(b.day).padStart(2, '0') + '.' + String(b.month).padStart(2, '0')));
    box.appendChild(el('span', 'bday-name', b.name));
    var d = daysUntil(b);
    if (d <= 30) box.appendChild(el('span', 'bday-soon', d === 0 ? 'сегодня' : 'через ' + d + ' дн.'));
    return box;
  }));

  // --- Штрафы ---
  mount('fine-chest', el('code', null, data.fineChest || '—'));
  if (!currentFines.length) {
    mount('current-fines', el('p', 'empty', 'Штрафов нет — фракция ведёт себя прилично.'));
  } else {
    mount('current-fines', currentFines.map(function (f) {
      var row = el('div', 'member');
      row.appendChild(el('span', 'glyph', '!'));
      row.appendChild(el('span', 'nick', f.nick));
      row.appendChild(el('span', 'tag fine', f.ar + ' АР'));
      return row;
    }));
  }

  var fineTable = el('table');
  fineTable.appendChild(thead(['Дата (МСК)', 'Игрок', 'Решение', 'Сумма'], ['', '', '', 'num']));
  var fineBody = el('tbody');
  if (!history.length) {
    var emptyRow = el('tr'), emptyCell = el('td', 'empty', 'Решений пока нет.');
    emptyCell.colSpan = 4;
    emptyRow.appendChild(emptyCell);
    fineBody.appendChild(emptyRow);
  } else {
    history.forEach(function (e) {
      var tr = el('tr');
      tr.appendChild(el('td', null, msk(e.at)));
      tr.appendChild(el('td', null, e.nick || '—'));
      var action = e.action === 'vote_keep' ? 'оставили' : e.action === 'vote_drop' ? 'отменили' : e.action === 'manual_add' ? 'выдал вручную' : e.action === 'manual_remove' ? 'снял вручную' : 'автоштраф';
      var badge = el('span', 'badge ' + (e.action === 'vote_drop' || e.action === 'manual_remove' ? 'drop' : 'keep'), action);
      var actionCell = el('td');
      actionCell.appendChild(badge);
      if (e.victim) actionCell.appendChild(el('div', 'muted', e.victim + (e.reason ? ' · ' + e.reason : '')));
      tr.appendChild(actionCell);
      tr.appendChild(el('td', 'num', (Number(e.ar) ? '+' + e.ar : '0') + ' АР'));
      fineBody.appendChild(tr);
    });
  }
  fineTable.appendChild(fineBody);
  mount('fine-history', fineTable);

  // --- Статистика ---
  mount('stats-note', el('span', null,
    'Всего ' + num(data.totalHours, 0) + ' ч · за неделю ' + num(data.weekHours, 0) + ' ч. Учёт ведёт бот по времени в игре.'
  ));
  var table = el('table');
  table.appendChild(thead(['#', 'Игрок', 'За неделю', 'За всё время'], ['', '', 'num', 'num']));
  var body = el('tbody');
  leaderboard.forEach(function (row, i) {
    var tr = el('tr');
    tr.appendChild(el('td', 'num rank', String(i + 1)));
    tr.appendChild(el('td', null, row.nick));
    tr.appendChild(el('td', 'num', num(row.week, 1) + ' ч'));
    tr.appendChild(el('td', 'num', num(row.all, 1) + ' ч'));
    body.appendChild(tr);
  });
  if (!leaderboard.length) {
    var tr2 = el('tr'), td2 = el('td', 'empty', 'Статистика пока пуста.');
    td2.colSpan = 4;
    tr2.appendChild(td2);
    body.appendChild(tr2);
  }
  table.appendChild(body);
  mount('leaderboard', table);

  function thead(labels, classes) {
    var head = el('thead'), tr = el('tr');
    labels.forEach(function (label, i) {
      tr.appendChild(el('th', (classes && classes[i]) || null, label));
    });
    head.appendChild(tr);
    return head;
  }

  // --- Дата обновления ---
  mount('generated', el('span', null, 'Данные обновлены: ' + msk(data.generatedAt) + ' МСК'));

  // --- Мобильное меню ---
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // --- Анимации ---
  initScrollProgress();
  staggerBirthdays();
  initReveal();
  animateCounters();

  function initReveal() {
    var targets = document.querySelectorAll(
      '.section-head, .pillar, .ally, .tier, .birthday, .channel, .member, .card, .charter, .counter'
    );
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(targets, function (node) { node.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: .12 });
    Array.prototype.forEach.call(targets, function (node) {
      node.classList.add('reveal');
      io.observe(node);
    });
  }

  function animateCounters() {
    Array.prototype.forEach.call(document.querySelectorAll('.counter b'), function (node) {
      var raw = node.textContent.trim();
      var m = raw.match(/^([0-9\u00a0\s.,]+)(.*)$/);
      if (!m) return;
      var target = parseFloat(m[1].replace(/[\u00a0\s]/g, '').replace(',', '.'));
      var suffix = m[2];
      if (!isFinite(target)) return;
      var start = performance.now();
      var duration = 1200;
      function tick(now) {
        var p = Math.min(1, (now - start) / duration);
        var value = Math.round(target * (1 - Math.pow(1 - p, 3)));
        node.textContent = num(value, 0) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  function staggerBirthdays() {
    Array.prototype.forEach.call(document.querySelectorAll('.birthday'), function (node, i) {
      node.style.transitionDelay = ((i % 8) * 45) + 'ms';
    });
  }

  function initScrollProgress() {
    var bar = document.getElementById('scroll-progress');
    if (!bar) return;
    var ticking = false;
    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var top = window.pageYOffset || doc.scrollTop || document.body.scrollTop || 0;
      bar.style.width = (max > 0 ? Math.min(100, (top / max) * 100) : 0) + '%';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
})();
