/* Grownish: main.js v2 (vanilla, no dependencies, shared by every page) */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     CONFIG: booking link(s). While empty, "Book" buttons go to the
     contact form. Paste a Calendly (or similar) URL to switch them over.
     ------------------------------------------------------------------ */
  var CONFIG = {
    bookingUrl: '',                          // shared intro call
    coachBooking: { viola: '', adhila: '' }  // optional per-coach links
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.getElementById('site-header');

  /* Booking links */
  document.querySelectorAll('.js-book').forEach(function (a) {
    var coach = a.getAttribute('data-coach');
    var url = (coach && CONFIG.coachBooking[coach]) || CONFIG.bookingUrl;
    if (url) {
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      if (!a.querySelector('.visually-hidden')) {
        a.insertAdjacentHTML('beforeend', '<span class="visually-hidden"> (opens in a new tab)</span>');
      }
    }
  });

  /* Header shrink on scroll */
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Landing page: highlight the nav item of the section in view */
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-desktop a[href^="#"]'))
    .map(function (a) {
      var el = document.getElementById(a.getAttribute('href').slice(1));
      return el ? { el: el, nav: a } : null;
    }).filter(Boolean);
  if (spyLinks.length) {
    var spyTick = false;
    var updateActive = function () {
      spyTick = false;
      // The section whose top most recently passed 40% of the viewport wins
      var line = window.innerHeight * 0.4, current = null, best = -Infinity;
      spyLinks.forEach(function (t) {
        var top = t.el.getBoundingClientRect().top;
        if (top <= line && top > best) { best = top; current = t.nav; }
      });
      spyLinks.forEach(function (t) {
        var on = t.nav === current;
        t.nav.classList.toggle('is-active', on);
        if (on) t.nav.setAttribute('aria-current', 'location'); else t.nav.removeAttribute('aria-current');
      });
    };
    window.addEventListener('scroll', function () {
      if (!spyTick) { spyTick = true; window.requestAnimationFrame(updateActive); }
    }, { passive: true });
    updateActive();
  }

  /* Mobile menu */
  var menuBtn = document.querySelector('.menu-toggle');
  var sheet = document.getElementById('mobile-menu');
  function setMenu(open) {
    if (!menuBtn) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    sheet.hidden = !open;
  }
  if (menuBtn && sheet) {
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    sheet.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (menuBtn && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
  });

  /* ------------------------------------------------------------------
     Events: every .event-card has data-event-end (ISO date-time).
     After that moment it switches to the "past" state automatically.
     Force a state with data-state-override="upcoming" or "past".
     On the events page, past cards move to the "Past events" list.
     ------------------------------------------------------------------ */
  var now = Date.now();
  document.querySelectorAll('.event-card[data-event-end]').forEach(function (card) {
    var forced = card.getAttribute('data-state-override');
    var end = Date.parse(card.getAttribute('data-event-end'));
    var past = forced ? forced === 'past' : (!isNaN(end) && now > end);
    card.setAttribute('data-state', past ? 'past' : 'upcoming');
  });
  var upList = document.getElementById('upcoming-list');
  var pastList = document.getElementById('past-list');
  if (upList && pastList) {
    upList.querySelectorAll('.event-card[data-state="past"]').forEach(function (c) { pastList.insertBefore(c, pastList.firstChild); });
    var upEmpty = document.getElementById('upcoming-empty');
    var pastEmpty = document.getElementById('past-empty');
    if (upEmpty) upEmpty.hidden = !!upList.querySelector('.event-card');
    if (pastEmpty) pastEmpty.hidden = !!pastList.querySelector('.event-card');
  }

  /* Year in footer */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  if ('IntersectionObserver' in window) {
    /* Floating booking pill: shows after the hero; hides over the contact form,
       the newsletter and the footer so it never covers a form or a link there */
    var floatCta = document.querySelector('.float-cta');
    var hero = document.querySelector('.hero, .page-hero');
    var heroGone = false, covering = new Set();
    var updateFloat = function () { if (floatCta) floatCta.classList.toggle('is-visible', heroGone && covering.size === 0); };
    if (floatCta && hero) {
      new IntersectionObserver(function (en) { heroGone = !en[0].isIntersecting; updateFloat(); }, { rootMargin: '-80px 0px 0px 0px' }).observe(hero);
      var avoid = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) covering.add(en.target); else covering.delete(en.target); });
        updateFloat();
      }, { threshold: 0.05 });
      document.querySelectorAll('#contact, #newsletter, .site-footer').forEach(function (el) { avoid.observe(el); });
    }

    if (!reduceMotion) {
      var reveal = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); obs.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -8% 0px' });
      document.querySelectorAll('.reveal').forEach(function (el) { reveal.observe(el); });
    } else {
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
    }
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ------------------------------------------------------------------
     Hero DNA (v4, S-curve + thicker/lighter in v5): two backbone strands, terracotta + olive, no rungs.
     They grow in from the bottom-left on load, then keep turning slowly
     towards the top-right. The strand in front is a little thicker and
     stronger, so it reads as a 3D twist. Pauses off-screen / hidden tab;
     a single still frame for reduced motion.
     ------------------------------------------------------------------ */
  var dna = document.querySelector('.hero-dna');
  if (dna && dna.getContext) {
    var ctx = dna.getContext('2d');
    var COLORS = [[163, 69, 47], [86, 101, 58]]; // --terracotta, --olive
    var W = 0, H = 0, pts = [], total = 1, amp = 24, wave = 220, strength = 1;
    var t0 = null, running = false, visible = true, raf = 0;
    var GROW = 2600; // ms for the draw-in

    var layout = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = dna.clientWidth; H = dna.clientHeight;
      if (!W || !H) return;
      dna.width = Math.round(W * dpr); dna.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Axis (v5): symmetric about the hero's centre. The top end leaves the
      // hero right under the middle of the header's "Book" button and the
      // bottom end mirrors it (same distance left of centre), with a soft
      // S-bend through the middle. Both ends run on past the edges, so they
      // tuck under the nav at the top and behind the first wave at the bottom.
      var X = 0.82 * W, navBtn = document.querySelector('.site-header .nav-actions .btn');
      if (navBtn) {
        var br = navBtn.getBoundingClientRect();
        if (br.width) X = br.left + br.width / 2 - dna.getBoundingClientRect().left;
      }
      // the first wave covers the bottom of the hero: mirror the top end
      // against where the wave visibly starts, not the hero's hidden edge
      var nextSec = dna.parentNode.nextElementSibling, waveCover = 0;
      if (nextSec) waveCover = (parseFloat(getComputedStyle(nextSec, '::before').height) || 0) * 0.5;
      var top = [X, 0], bot = [W - X, H - waveCover], ext = 0.2;
      var p0 = [bot[0] - (top[0] - bot[0]) * ext, bot[1] - (top[1] - bot[1]) * ext];
      var p2 = [top[0] + (top[0] - bot[0]) * ext, top[1] + (top[1] - bot[1]) * ext];
      var c = [(top[0] + bot[0]) / 2, (top[1] + bot[1]) / 2];
      var bend = Math.min(W, H * 1.6) * 0.1; // size of the S in the middle
      var n = Math.max(160, Math.round((W + H) / 5));
      var raw = [];
      for (var i = 0; i <= n; i++) {
        var s = i / n, u = 1 - s;
        var bx = u * u * p0[0] + 2 * u * s * c[0] + s * s * p2[0];
        var by = u * u * p0[1] + 2 * u * s * c[1] + s * s * p2[1];
        var tx = 2 * u * (c[0] - p0[0]) + 2 * s * (p2[0] - c[0]);
        var ty = 2 * u * (c[1] - p0[1]) + 2 * s * (p2[1] - c[1]);
        var tl = Math.hypot(tx, ty) || 1;
        // one full sine period between s = .2 and s = .8, faded in and out
        var w = Math.min(1, Math.max(0, (s - 0.2) / 0.6));
        var o = Math.sin(w * Math.PI * 2) * Math.sin(w * Math.PI) * bend;
        raw.push([bx - ty / tl * o, by + tx / tl * o, s]);
      }
      pts = []; total = 0;
      for (var j = 0; j <= n; j++) {
        var a0 = raw[Math.max(0, j - 1)], a1 = raw[Math.min(n, j + 1)];
        var dx = a1[0] - a0[0], dy = a1[1] - a0[1], len = Math.hypot(dx, dy) || 1;
        if (j) total += Math.hypot(raw[j][0] - raw[j - 1][0], raw[j][1] - raw[j - 1][1]);
        pts.push({ x: raw[j][0], y: raw[j][1], nx: -dy / len, ny: dx / len, d: total, s: raw[j][2] });
      }
      amp = Math.max(16, Math.min(40, W * 0.028));
      wave = Math.max(150, Math.min(270, W * 0.17));
      strength = W < 700 ? 0.6 : 0.75; // v5: lighter overall, since it now runs behind the text
    };

    var draw = function (time) {
      if (!pts.length) return;
      var el = t0 === null ? 0 : time - t0;
      var grow = reduceMotion ? 1 : Math.min(1, el / GROW);
      grow = 1 - Math.pow(1 - grow, 3); // ease-out
      var spin = reduceMotion ? 0 : el / 1000 * 0.5; // radians per second
      var breathe = reduceMotion ? 1 : 1 + 0.08 * Math.sin(el / 1000 * 0.45);
      ctx.clearRect(0, 0, W, H);

      // Build both strands, then draw back segments first and front ones on top
      var segs = [], tips = [];
      for (var k = 0; k < 2; k++) {
        var prev = null;
        for (var i = 0; i < pts.length; i++) {
          var p = pts[i];
          if (p.s > grow) break;
          var env = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, p.s))), 0.7); // taper at both ends
          var ph = (p.d / wave) * Math.PI * 2 - spin + (k ? Math.PI : 0);
          var off = Math.sin(ph) * amp * breathe * (0.35 + 0.65 * env);
          var cur = { x: p.x + p.nx * off, y: p.y + p.ny * off, z: Math.cos(ph), e: env };
          if (prev) segs.push({ a: prev, b: cur, k: k, z: (prev.z + cur.z) / 2, e: cur.e });
          prev = cur;
        }
        tips[k] = prev;
      }
      segs.sort(function (a, b) { return a.z - b.z; });
      ctx.lineCap = 'butt';
      for (var j = 0; j < segs.length; j++) {
        var sg = segs[j], depth = (sg.z + 1) / 2, col = COLORS[sg.k];
        var alpha = (0.1 + 0.3 * depth) * (0.25 + 0.75 * sg.e) * strength;
        ctx.strokeStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + alpha.toFixed(3) + ')';
        ctx.lineWidth = (W < 700 ? 1.6 : 2.2) + 2.4 * depth; // v5: thicker strands
        ctx.beginPath(); ctx.moveTo(sg.a.x, sg.a.y); ctx.lineTo(sg.b.x, sg.b.y); ctx.stroke();
      }

      // While growing: a soft seed of light leads each strand
      if (grow < 1) {
        var fade = 1 - grow;
        for (var q = 0; q < 2; q++) {
          var last = tips[q];
          if (!last) continue;
          var g = ctx.createRadialGradient(last.x, last.y, 0, last.x, last.y, 14);
          var cc = COLORS[q];
          g.addColorStop(0, 'rgba(' + cc + ',' + (0.55 * fade) + ')');
          g.addColorStop(1, 'rgba(' + cc + ',0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(last.x, last.y, 14, 0, Math.PI * 2); ctx.fill();
        }
      }
    };

    var loop = function (time) {
      if (t0 === null) t0 = time;
      draw(time);
      raf = (running && visible) ? window.requestAnimationFrame(loop) : 0;
    };
    var start = function () { if (!raf && running && visible) raf = window.requestAnimationFrame(loop); };

    layout();
    if (reduceMotion) {
      draw(0);
    } else {
      running = true; start();
      document.addEventListener('visibilitychange', function () {
        running = !document.hidden;
        if (running) start();
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; start(); }).observe(dna);
      }
    }
    var rz;
    window.addEventListener('resize', function () {
      clearTimeout(rz);
      rz = setTimeout(function () { layout(); if (reduceMotion || !raf) draw(performance.now()); }, 120);
    });
  }

  /* ------------------------------------------------------------------
     Forms (contact + newsletter): accessible inline validation, then
     POST with fetch (JSON reply). Without JS, the PHP script redirects
     back with ?sent= / ?subscribed= and the message below is shown.
     ------------------------------------------------------------------ */
  var MESSAGES = {
    valueMissing: { text: 'Please fill in this field.', checkbox: 'Please tick this box to continue.' },
    typeMismatch: 'Please enter a valid email address, like name@example.com.'
  };

  function fieldError(input) {
    var v = input.validity;
    if (v.valid) return '';
    if (v.valueMissing) return input.type === 'checkbox' ? MESSAGES.valueMissing.checkbox : MESSAGES.valueMissing.text;
    if (v.typeMismatch) return MESSAGES.typeMismatch;
    return input.validationMessage;
  }

  function setFieldState(input, msg) {
    var errId = input.id + '-error';
    var err = document.getElementById(errId);
    if (!err) return;
    var described = (input.getAttribute('aria-describedby') || '').split(' ').filter(function (x) { return x && x !== errId; });
    if (msg) {
      err.textContent = msg; err.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      described.push(errId);
    } else {
      err.textContent = ''; err.hidden = true;
      input.removeAttribute('aria-invalid');
    }
    if (described.length) input.setAttribute('aria-describedby', described.join(' '));
    else input.removeAttribute('aria-describedby');
  }

  function showStatus(el, ok, msg) {
    el.hidden = false;
    el.className = 'form-status ' + (ok ? 'ok' : 'err');
    el.textContent = msg;
  }

  document.querySelectorAll('form[data-ajax]').forEach(function (form) {
    var status = form.querySelector('.form-status') || document.getElementById(form.getAttribute('data-status'));
    var okMsg = form.getAttribute('data-ok') || 'Thank you!';
    var errMsg = form.getAttribute('data-err') || 'Sorry, something went wrong. Please try again.';
    var queryKey = form.getAttribute('data-query');
    var inputs = Array.prototype.slice.call(form.querySelectorAll('input[required], textarea[required], select[required], input[type="email"]'));

    // Message after a no-JS redirect
    if (queryKey && status) {
      var q = new URLSearchParams(window.location.search).get(queryKey);
      if (q === '1') showStatus(status, true, okMsg);
      if (q === '0') showStatus(status, false, errMsg);
    }

    // Re-check a field once the user has left it (no nagging while typing)
    inputs.forEach(function (input) {
      input.addEventListener(input.type === 'checkbox' ? 'change' : 'blur', function () {
        if (input.getAttribute('aria-invalid') === 'true' || input.value) setFieldState(input, fieldError(input));
      });
    });

    form.addEventListener('submit', function (e) {
      var firstBad = null;
      inputs.forEach(function (input) {
        var msg = fieldError(input);
        setFieldState(input, msg);
        if (msg && !firstBad) firstBad = input;
      });
      if (firstBad) {
        e.preventDefault();
        if (status) showStatus(status, false, 'Please check the highlighted field' + (form.querySelectorAll('[aria-invalid="true"]').length > 1 ? 's' : '') + ' and try again.');
        firstBad.focus();
        return;
      }
      if (!window.fetch || location.protocol === 'file:') return; // plain POST fallback
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var btnLabel = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = 'Sending…';
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (data) {
          if (data && data.ok) {
            form.reset();
            showStatus(status, true, data.message || okMsg);
          } else {
            showStatus(status, false, (data && data.error) || errMsg);
          }
        })
        .catch(function () { showStatus(status, false, errMsg); })
        .then(function () { btn.disabled = false; btn.innerHTML = btnLabel; status.focus({ preventScroll: false }); });
    });
  });
})();
