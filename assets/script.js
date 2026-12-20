(function () {
  "use strict";
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  /* ============================================================
     1. Phong cảnh: đồi, mây, nhà nhỏ, cây, cỏ (SVG dựng bằng JS)
     ============================================================ */
  var HILL = {
    far:   function (x) { return 118 + 34 * Math.sin(x / 230 + 1.2) + 16 * Math.sin(x / 97 + .4); },
    back:  function (x) { return 150 + 26 * Math.sin(x / 310 + 2.6) + 10 * Math.sin(x / 120 + 1); },
    mid:   function (x) { return 182 + 24 * Math.sin(x / 270 + .3) + 9 * Math.sin(x / 105 + 2); },
    front: function (x) { return 226 + 18 * Math.sin(x / 340 + 4) + 7 * Math.sin(x / 130 + .6); }
  };
  function hillSVG(fn, color, h) {
    var d = "M0 " + h;
    for (var x = 0; x <= 1440; x += 16) d += " L" + x + " " + fn(x).toFixed(1);
    d += " L1440 " + h + " Z";
    return '<svg class="hill" viewBox="0 0 1440 ' + h + '" preserveAspectRatio="none"><path d="' + d + '" fill="' + color + '"/></svg>';
  }
  function pos(fn, x, h) {
    return "left:" + (x / 1440 * 100).toFixed(2) + "%;bottom:" + ((1 - fn(x) / h) * 100).toFixed(2) + "%;";
  }
  var CLOUD = '<svg viewBox="0 0 240 110"><g fill="#cfe5ef"><ellipse cx="70" cy="74" rx="52" ry="28"/><ellipse cx="124" cy="60" rx="58" ry="40"/><ellipse cx="176" cy="76" rx="52" ry="28"/><ellipse cx="120" cy="88" rx="104" ry="20"/></g><g fill="#fff"><ellipse cx="70" cy="68" rx="52" ry="28"/><ellipse cx="124" cy="52" rx="58" ry="40"/><ellipse cx="176" cy="68" rx="52" ry="28"/><ellipse cx="120" cy="78" rx="104" ry="20"/></g></svg>';
  var TREE = '<svg class="tree" viewBox="0 0 60 92" width="{w}"><rect x="27" y="56" width="6" height="36" rx="2" fill="#7a5238"/><circle cx="30" cy="34" r="26" fill="#4F9A4F"/><circle cx="17" cy="46" r="16" fill="#3F8A47"/><circle cx="44" cy="44" r="16" fill="#3F8A47"/><circle cx="26" cy="26" r="14" fill="#6DB65A"/><circle cx="38" cy="22" r="7" fill="#86CB6C"/></svg>';
  var HOUSE = '<svg viewBox="0 0 110 96" width="100"><g class="smoke" fill="#fff"><circle cx="82" cy="12" r="5"/><circle cx="82" cy="12" r="5"/><circle cx="82" cy="12" r="5"/></g><rect x="76" y="18" width="12" height="24" fill="#B84A3A"/><rect x="15" y="46" width="80" height="44" fill="#FFF1D0"/><polygon points="4,48 55,12 106,48" fill="#D9604C" stroke="#B84A3A" stroke-width="3" stroke-linejoin="round"/><rect x="48" y="64" width="18" height="26" rx="9" fill="#8B5A3C"/><rect x="24" y="58" width="16" height="14" rx="2" fill="#FFD36B" stroke="#8B5A3C" stroke-width="2.5"/><rect x="74" y="58" width="16" height="14" rx="2" fill="#FFD36B" stroke="#8B5A3C" stroke-width="2.5"/><path d="M0 90h110" stroke="#5FA24A" stroke-width="4"/></svg>';
  function tuft(color) {
    return '<svg viewBox="0 0 40 40" width="38"><g fill="' + color + '"><path d="M8 40Q10 20 4 8Q14 20 14 40Z"/><path d="M16 40Q18 14 20 2Q26 16 24 40Z"/><path d="M26 40Q30 22 38 12Q34 28 32 40Z"/></g></svg>';
  }
  function cloudsHTML(list) {
    return list.map(function (c) {
      return '<div class="cloud" style="top:' + c[0] + '%;width:' + c[1] + 'px;animation-duration:' + c[2] + 's;animation-delay:-' + c[3] + 's;opacity:' + c[4] + '">' + CLOUD + "</div>";
    }).join("");
  }
  function lay(k, hPct, fn, color, extra) {
    return '<div class="lay" style="--k:' + k + ";height:" + hPct + '%">' + hillSVG(fn, color, 300) + (extra || "") + "</div>";
  }
  function onHill(fn, x, inner, dy) {
    return '<div class="on-hill" style="' + pos(fn, x, 300) + "margin-bottom:" + (dy || -4) + 'px">' + inner + "</div>";
  }
  function tufts(fn, xs, color) {
    return xs.map(function (x, i) {
      return '<div class="tuft" style="' + pos(fn, x, 300) + "margin-bottom:-6px;animation-delay:-" + (i * 0.7).toFixed(1) + 's">' + tuft(color) + "</div>";
    }).join("");
  }

  function buildScene(el, hero) {
    var s = document.createElement("div");
    s.className = "scene";
    s.setAttribute("aria-hidden", "true");
    var html = '<div class="sunglow"></div>';
    if (hero) {
      html += cloudsHTML([[9, 300, 150, 40, 0.95], [22, 190, 115, 90, 0.9], [5, 360, 200, 130, 0.85], [36, 150, 100, 12, 0.8], [15, 240, 170, 160, 0.9]]);
      html += lay(0.17, 56, HILL.far, "#C6E3D6");
      html += lay(0.11, 50, HILL.back, "#B2D89A", onHill(HILL.back, 640, TREE.replace("{w}", 46)) + onHill(HILL.back, 690, TREE.replace("{w}", 34)));
      html += lay(0.06, 44, HILL.mid, "#94CC6E",
        onHill(HILL.mid, 250, TREE.replace("{w}", 74)) + onHill(HILL.mid, 330, TREE.replace("{w}", 52)) +
        onHill(HILL.mid, 1090, HOUSE) + onHill(HILL.mid, 1270, TREE.replace("{w}", 62)));
      html += lay(0, 30, HILL.front, "#7DBB5A", tufts(HILL.front, [90, 300, 520, 760, 980, 1210, 1390], "#4E9A4F"));
    } else {
      html += cloudsHTML([[14, 230, 140, 30, 0.95], [38, 150, 105, 80, 0.85], [8, 300, 190, 120, 0.85]]);
      html += lay(0.12, 70, HILL.back, "#B2D89A", onHill(HILL.back, 1180, TREE.replace("{w}", 40)));
      html += lay(0, 56, HILL.front, "#7DBB5A", tufts(HILL.front, [140, 460, 820, 1160, 1380], "#4E9A4F"));
    }
    s.innerHTML = html;
    el.insertBefore(s, el.firstChild);
  }
  var hero = document.querySelector(".hero");
  var labs = document.querySelectorAll(".lab-head");
  if (hero) buildScene(hero, true);
  Array.prototype.forEach.call(labs, function (l) { buildScene(l, false); });

  // Chân trang: mép rừng nhấp nhô
  var foot = document.querySelector("footer");
  if (foot) {
    var g = document.createElement("div");
    g.className = "gwave";
    g.setAttribute("aria-hidden", "true");
    var fn = function (x) { return 46 + 12 * Math.sin(x / 150 + 1) + 6 * Math.sin(x / 53); };
    var d = "M0 74";
    for (var x = 0; x <= 1440; x += 16) d += " L" + x + " " + fn(x).toFixed(1);
    d += " L1440 74 Z";
    var gt = "";
    [80, 260, 470, 690, 900, 1110, 1300].forEach(function (px, i) {
      gt += '<div class="tuft" style="left:' + (px / 1440 * 100).toFixed(2) + "%;bottom:" + ((1 - fn(px) / 74) * 100).toFixed(2) + "%;margin-bottom:-6px;animation-delay:-" + i * 0.6 + 's">' + tuft("#2B5E47") + "</div>";
    });
    g.innerHTML = '<svg class="hill" viewBox="0 0 1440 74" preserveAspectRatio="none"><path d="' + d + '" fill="#2B5E47"/></svg>' + gt;
    foot.insertBefore(g, foot.firstChild);
  }

  /* ============================================================
     2. Tiêu đề trang chủ: từng chữ nhảy lên như bảng tên phim
     ============================================================ */
  var h1 = document.querySelector(".hero h1");
  if (h1) {
    var text = h1.textContent;
    h1.setAttribute("aria-label", text);
    var i = 0, out = "";
    text.split(" ").forEach(function (word, wi) {
      if (wi) out += " ";
      out += '<span class="w" aria-hidden="true">';
      for (var c = 0; c < word.length; c++) out += '<span class="ch" style="--i:' + (i++) + '">' + word.charAt(c) + "</span>";
      out += "</span>";
    });
    h1.innerHTML = out;
  }

  /* ============================================================
     3. Cuộn trang: hiện dần, thị sai của đồi, thanh tiến độ
     ============================================================ */
  var top = document.querySelector(".top");
  function measure() {
    if (!top) return;
    var was = top.classList.contains("compact");
    top.classList.remove("compact");
    root.style.setProperty("--hdr", top.offsetHeight + "px");
    if (was) top.classList.add("compact");
  }
  measure();
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  var prog = document.createElement("div");
  prog.className = "prog";
  prog.setAttribute("aria-hidden", "true");
  document.body.appendChild(prog);

  var els = Array.prototype.slice.call(document.querySelectorAll(".rv"));
  var queued = false;
  function update() {
    queued = false;
    var vh = window.innerHeight, sy = window.pageYOffset || root.scrollTop;
    root.style.setProperty("--sy", Math.min(sy, 1400));
    if (top) top.classList.toggle("compact", sy > 80);
    var max = Math.max(1, root.scrollHeight - vh);
    root.style.setProperty("--p", Math.min(1, sy / max).toFixed(4));
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      var p = calm ? 1 : (vh * 0.96 - e.getBoundingClientRect().top) / (vh * 0.3);
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      if (p > 0.65) e.classList.add("seen");
      p = p * p * (3 - 2 * p);
      e.style.opacity = p;
      e.style.transform = p === 1 ? "none" : "translate3d(0," + (1 - p) * 24 + "px,0)";
    }
  }
  function request() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  window.addEventListener("load", request);
  update();

  /* ============================================================
     4. Menu "Dự án" (giữ nguyên hành vi cũ)
     ============================================================ */
  var sub = document.querySelector(".has-sub");
  if (sub) {
    var link = sub.querySelector(":scope > a");
    link.addEventListener("click", function (ev) {
      var touch = window.matchMedia("(hover: none)").matches || window.innerWidth <= 760;
      if (touch && !sub.classList.contains("open")) { ev.preventDefault(); sub.classList.add("open"); }
    });
    document.addEventListener("click", function (ev) { if (!sub.contains(ev.target)) sub.classList.remove("open"); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") sub.classList.remove("open"); });
  }

  /* ============================================================
     5. Xem ảnh lớn: bấm vào hình minh chứng để phóng to ngay tại trang
     ============================================================ */
  var lb = null, lastFocus = null;
  function closeLb() {
    if (!lb) return;
    lb.parentNode.removeChild(lb);
    lb = null;
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a.zoom");
    if (!a) { if (lb) closeLb(); return; }
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    ev.preventDefault();
    lastFocus = a;
    var thumb = a.querySelector("img");
    lb = document.createElement("div");
    lb.className = "lb";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Xem ảnh lớn");
    lb.tabIndex = -1;
    var im = document.createElement("img");
    im.src = a.getAttribute("href");
    im.alt = thumb ? thumb.alt : "";
    lb.appendChild(im);
    document.body.appendChild(lb);
    lb.focus();
  });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") closeLb(); });

  /* ============================================================
     6. Lá bay theo gió, hạt phấn lấp lánh, vệt lá theo con trỏ
     ============================================================ */
  if (calm) return;
  var cv = document.createElement("canvas");
  cv.className = "fx";
  cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  var ctx = cv.getContext("2d"), W = 0, H = 0;
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  window.addEventListener("resize", size);

  var COLORS = ["#7DBB5A", "#A9D46A", "#F2C14E", "#E8875B", "#5FA24A"];
  var small = W < 700;
  var parts = [], sparks = [];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function newLeaf(first) {
    return {
      x: first ? rnd(0, W) : rnd(-80, W * 0.6), y: first ? rnd(0, H) : rnd(-60, -10),
      vx: rnd(0.5, 1.4), vy: rnd(0.45, 1.05), ph: rnd(0, 6.28), fl: rnd(0, 6.28),
      rot: rnd(0, 6.28), vr: rnd(-0.02, 0.02), s: rnd(0.8, 1.35), c: COLORS[(Math.random() * COLORS.length) | 0]
    };
  }
  function newDot(first) {
    return { dot: true, x: rnd(0, W), y: first ? rnd(0, H) : H + 10, vy: rnd(-0.35, -0.12), ph: rnd(0, 6.28), r: rnd(1.4, 3.4) };
  }
  var nLeaf = small ? 7 : 14, nDot = small ? 14 : 28, k;
  for (k = 0; k < nLeaf; k++) parts.push(newLeaf(true));
  for (k = 0; k < nDot; k++) parts.push(newDot(true));

  function drawLeaf(p, alpha) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale((p.flip === undefined ? Math.cos(p.fl) : p.flip) * p.s, p.s);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.moveTo(0, -7); ctx.quadraticCurveTo(6, -2, 0, 8); ctx.quadraticCurveTo(-6, -2, 0, -7);
    ctx.fill();
    ctx.strokeStyle = "rgba(31,70,56,.35)";
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 7); ctx.stroke();
    ctx.restore();
  }
  function drawDot(x, y, r, alpha) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
    g.addColorStop(0, "rgba(255,246,190," + alpha + ")");
    g.addColorStop(0.35, "rgba(255,230,140," + alpha * 0.45 + ")");
    g.addColorStop(1, "rgba(255,230,140,0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 6.2832); ctx.fill();
  }

  var running = true, t0 = performance.now();
  function frame(now) {
    if (!running) return;
    var t = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    var i, p;
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      if (p.dot) {
        p.y += p.vy; p.x += Math.sin(t * 0.8 + p.ph) * 0.25;
        if (p.y < -10) { p.y = H + 10; p.x = rnd(0, W); }
        drawDot(p.x, p.y, p.r, 0.35 + 0.35 * Math.sin(t * 1.6 + p.ph));
      } else {
        p.x += p.vx + Math.sin(t * 1.1 + p.ph) * 0.5;
        p.y += p.vy + Math.cos(t * 0.9 + p.ph) * 0.2;
        p.rot += p.vr; p.fl += 0.035;
        if (p.y > H + 20 || p.x > W + 30) { parts[i] = newLeaf(false); if (Math.random() < 0.4) { parts[i].x = -20; parts[i].y = rnd(0, H * 0.5); } }
        drawLeaf(p, 0.72);
      }
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      p = sparks[i];
      p.life -= 0.022;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.rot += p.vr;
      if (p.leaf) { p.flip = 1; drawLeaf(p, Math.min(1, p.life * 1.6)); }
      else drawDot(p.x, p.y, 2.2 * p.life + 0.8, Math.min(1, p.life * 1.4));
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  document.addEventListener("visibilitychange", function () {
    running = !document.hidden;
    if (running) requestAnimationFrame(frame);
  });

  var lastMove = 0;
  window.addEventListener("pointermove", function (ev) {
    if (ev.pointerType !== "mouse" || sparks.length > 70) return;
    var now = performance.now();
    if (now - lastMove < 50) return;
    lastMove = now;
    var leaf = Math.random() < 0.5;
    sparks.push({
      leaf: leaf, x: ev.clientX + rnd(-6, 6), y: ev.clientY + rnd(-4, 8), vx: rnd(-0.6, 0.6), vy: rnd(-0.8, 0.2),
      rot: rnd(0, 6.28), vr: rnd(-0.08, 0.08), s: rnd(0.55, 0.9), c: COLORS[(Math.random() * COLORS.length) | 0], life: 1
    });
  }, { passive: true });
})();
