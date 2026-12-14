/* ==========================================================================
   Rafiq Veterinary Hospital — interactions
   No dependencies. Everything degrades gracefully.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- sticky header shadow ---------------- */
  var header = doc.getElementById('site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-stuck', window.scrollY > 6);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- mobile menu ---------------- */
  var menuBtn = doc.getElementById('menu-btn');
  var mobileNav = doc.getElementById('mobile-nav');

  function closeMenu() {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'فتح القائمة');
    mobileNav.hidden = true;
  }
  function openMenu() {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'إغلاق القائمة');
    mobileNav.hidden = false;
  }
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      if (menuBtn.getAttribute('aria-expanded') === 'true') closeMenu();
      else openMenu();
    });
    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        menuBtn.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  /* ---------------- scroll reveal ---------------- */
  var revealSelectors = [
    '.sec-head', '.card', '.person', '.quote', '.tile', '.case',
    '.hours', '.contact-list', '.map', '.book__card', '.book__intro',
    '.stats', '.why__list li', '.team__foot'
  ];
  var targets = doc.querySelectorAll(revealSelectors.join(','));
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(function (el, i) {
      el.classList.add('reveal');
      var parent = el.parentElement;
      var siblings = parent ? Array.prototype.filter.call(parent.children, function (c) {
        return c.classList.contains('reveal');
      }) : [];
      var idx = siblings.indexOf(el);
      if (idx > 0) el.style.transitionDelay = Math.min(idx * 70, 280) + 'ms';
      io.observe(el);
    });
  }

  /* ---------------- active nav link ---------------- */
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav a'));
  var sections = navLinks.map(function (a) {
    return doc.querySelector(a.getAttribute('href'));
  }).filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------------- before / after slider ---------------- */
  var ba = doc.getElementById('ba');
  if (ba) {
    var range = ba.querySelector('.ba__range');
    var apply = function (value) {
      // --pos is measured from the right edge: the "before" layer sits on the right
      ba.style.setProperty('--pos', (100 - value) + '%');
    };
    if (range) {
      apply(Number(range.value));
      range.addEventListener('input', function () { apply(Number(range.value)); });
    }
  }

  /* ---------------- opening hours status ---------------- */
  var statusEl = doc.getElementById('open-status');
  function cairoClock() {
    var now = new Date();
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Africa/Cairo', weekday: 'short',
        hour: '2-digit', minute: '2-digit', hour12: false
      }).formatToParts(now);
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { day: days[map.weekday], hour: Number(map.hour) % 24, minute: Number(map.minute) };
    } catch (err) {
      return { day: now.getDay(), hour: now.getHours(), minute: now.getMinutes() };
    }
  }
  function pretty(h) {
    var suffix = h >= 12 ? 'م' : 'ص';
    var hr = h % 12; if (hr === 0) hr = 12;
    return hr + ':00 ' + suffix;
  }
  if (statusEl) {
    var c = cairoClock();
    var opens = c.day === 5 ? 14 : 10;
    var closes = 22;
    var mins = c.hour * 60 + c.minute;
    var isOpen = mins >= opens * 60 && mins < closes * 60;
    statusEl.classList.toggle('is-closed', !isOpen);
    if (isOpen) {
      statusEl.innerHTML = '<span class="pulse" aria-hidden="true"></span> مفتوح دلوقتي · بنقفل ' + pretty(closes);
    } else if (mins < opens * 60) {
      statusEl.innerHTML = '<span class="pulse" aria-hidden="true"></span> مقفول دلوقتي · بنفتح ' + pretty(opens);
    } else {
      statusEl.innerHTML = '<span class="pulse" aria-hidden="true"></span> مقفول دلوقتي · بنفتح بكرة ' + pretty(c.day === 4 ? 14 : 10);
    }
    statusEl.insertAdjacentHTML('beforeend', '<span class="sr-only"> الطوارئ متاحة 24 ساعة.</span>');
  }

  /* ---------------- booking form ---------------- */
  var form = doc.getElementById('booking-form');
  var success = doc.getElementById('booking-success');
  var again = doc.getElementById('book-again');

  if (form && success) {
    var dateInput = doc.getElementById('f-date');
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    var today = new Date();
    var maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 90);
    if (dateInput) {
      dateInput.min = iso(today);
      dateInput.max = iso(maxDate);
    }

    var setErr = function (input, msg) {
      var box = doc.getElementById(input.id + '-err');
      if (box) box.textContent = msg || '';
      if (msg) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    };

    var fields = {
      name: doc.getElementById('f-name'),
      phone: doc.getElementById('f-phone'),
      kind: doc.getElementById('f-kind'),
      service: doc.getElementById('f-service'),
      date: doc.getElementById('f-date'),
      notes: doc.getElementById('f-notes')
    };
    var slotErr = doc.getElementById('f-slot-err');
    var slotInputs = Array.prototype.slice.call(form.querySelectorAll('input[name="slot"]'));

    var validators = {
      name: function () {
        var v = fields.name.value.trim();
        if (v.length === 0) return 'اكتب اسمك بالكامل.';
        if (v.length < 3) return 'الاسم قصير شوية، اكتب الاسم بالكامل.';
        return '';
      },
      phone: function () {
        var raw = fields.phone.value.replace(/[\s\-()]/g, '').replace(/^\+?20/, '0');
        if (!raw) return 'اكتب رقم الموبايل.';
        if (!/^01[0125]\d{8}$/.test(raw)) return 'الرقم مش مظبوط. اكتبه كده: 01012345678';
        return '';
      },
      kind: function () { return fields.kind.value ? '' : 'اختار نوع الحيوان.'; },
      service: function () { return fields.service.value ? '' : 'اختار الخدمة المطلوبة.'; },
      date: function () {
        if (!fields.date.value) return 'اختار التاريخ اللي يناسبك.';
        var picked = new Date(fields.date.value + 'T00:00:00');
        var start = new Date(iso(today) + 'T00:00:00');
        if (isNaN(picked.getTime())) return 'التاريخ مش صحيح.';
        if (picked < start) return 'اختار تاريخ من النهارده وطالع.';
        return '';
      }
    };

    var runValidation = function () {
      var firstBad = null;
      Object.keys(validators).forEach(function (key) {
        var input = fields[key];
        var msg = validators[key]();
        setErr(input, msg);
        if (msg && !firstBad) firstBad = input;
      });
      var slotPicked = slotInputs.some(function (r) { return r.checked; });
      if (slotErr) slotErr.textContent = slotPicked ? '' : 'اختار الفترة المناسبة.';
      if (!slotPicked && !firstBad) firstBad = slotInputs[0];
      return firstBad;
    };

    Object.keys(fields).forEach(function (key) {
      var input = fields[key];
      if (!input) return;
      var evt = (input.tagName === 'SELECT' || input.type === 'date') ? 'change' : 'blur';
      input.addEventListener(evt, function () {
        if (validators[key]) setErr(input, validators[key]());
      });
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true' && validators[key]) {
          setErr(input, validators[key]());
        }
      });
    });
    slotInputs.forEach(function (r) {
      r.addEventListener('change', function () { if (slotErr) slotErr.textContent = ''; });
    });

    var fmtDate = function (value) {
      try {
        return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
          weekday: 'long', day: 'numeric', month: 'long'
        }).format(new Date(value + 'T00:00:00'));
      } catch (err) { return value; }
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = runValidation();
      if (bad) {
        bad.focus({ preventScroll: true });
        bad.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        return;
      }

      var picked = form.querySelector('input[name="slot"]:checked');
      var rows = [
        ['الاسم', fields.name.value.trim()],
        ['الموبايل', fields.phone.value.replace(/[\s\-()]/g, '')],
        ['الحيوان', fields.kind.options[fields.kind.selectedIndex].text + (fields.pet ? '' : '')],
        ['الخدمة', fields.service.value],
        ['التاريخ', fmtDate(fields.date.value)],
        ['الفترة', picked ? picked.value : '']
      ];
      var petName = doc.getElementById('f-pet').value.trim();
      if (petName) rows[2][1] = petName + ' · ' + fields.kind.options[fields.kind.selectedIndex].text;

      var phoneOut = doc.getElementById('succ-phone');
      if (phoneOut) phoneOut.textContent = fields.phone.value.replace(/[\s\-()]/g, '');
      var list = doc.getElementById('succ-list');
      if (list) {
        list.innerHTML = '';
        rows.forEach(function (row) {
          var wrap = doc.createElement('div');
          var dt = doc.createElement('dt');
          var dd = doc.createElement('dd');
          dt.textContent = row[0];
          dd.textContent = row[1];
          wrap.appendChild(dt);
          wrap.appendChild(dd);
          list.appendChild(wrap);
        });
      }
      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
      success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });

    if (again) {
      again.addEventListener('click', function () {
        success.hidden = true;
        form.hidden = false;
        form.reset();
        Object.keys(fields).forEach(function (k) { if (fields[k]) setErr(fields[k], ''); });
        if (slotErr) slotErr.textContent = '';
        fields.name.focus();
      });
    }
  }
})();
