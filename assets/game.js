/* ===========================================================================
   game.js — flashy web build engine for "The Glass Fish"
   Depends on: scenario.js (window.SCENARIO), code.js (window.ScoreCode)
   =========================================================================== */
(function () {
  "use strict";

  var S = window.SCENARIO;
  var stage = document.getElementById("stage");
  var pointsEl = document.getElementById("points");
  var progressEl = document.getElementById("progress");

  var state = { i: 0, points: 0, choices: [], terminal: false };

  /* --- tiny helpers ------------------------------------------------------ */
  function h(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; }
  function set(node) { stage.innerHTML = ""; stage.appendChild(node); window.scrollTo({ top: 0, behavior: "smooth" }); }

  function animatePoints(to) {
    var from = parseInt(pointsEl.textContent, 10) || 0;
    var start = performance.now(), dur = 600;
    function step(now) {
      var k = Math.min(1, (now - start) / dur);
      var v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      pointsEl.textContent = v;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function renderProgress() {
    progressEl.innerHTML = "";
    for (var i = 0; i < S.nodes.length; i++) {
      var c = "pip";
      if (i < state.i) c += " done";
      else if (i === state.i) c += " active";
      progressEl.appendChild(h('<span class="' + c + '"></span>'));
    }
  }

  /* --- SVG illustrations (animated) -------------------------------------- */
  var ART = {
    hero: function () {
      return '<svg class="heroart" viewBox="0 0 480 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A glowing zebrafish embryo with vessels">' +
        '<defs>' +
        '<radialGradient id="yolk" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffe78a"/><stop offset="100%" stop-color="#f4b400"/></radialGradient>' +
        '<linearGradient id="body" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#9bf6d6"/><stop offset="100%" stop-color="#34d399"/></linearGradient>' +
        '</defs>' +
        '<g class="drift">' +
        // embryo body (curved) — transparent fish
        '<path d="M70 120 Q180 40 360 96 Q420 110 430 128 Q415 150 360 150 Q180 196 70 120 Z" fill="url(#body)" opacity="0.18" stroke="#56d364" stroke-width="2"/>' +
        // yolk
        '<circle cx="150" cy="132" r="40" fill="url(#yolk)" opacity="0.92"/>' +
        '<circle cx="150" cy="132" r="40" fill="none" stroke="#fff3c4" stroke-width="1.5" opacity="0.6"/>' +
        // eye
        '<circle cx="92" cy="108" r="15" fill="#063b34"/><circle cx="88" cy="103" r="5" fill="#aef5dd"/>' +
        // heart (beating)
        '<g class="heartbeat"><path d="M120 92 q-9 -12 -18 0 q-9 12 18 26 q27 -14 18 -26 q-9 -12 -18 0 Z" fill="#ff5d6c"/></g>' +
        // dorsal vessel + intersegmental sprouts (drawing in)
        '<path class="sprout" d="M120 96 Q250 70 410 104" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/>' +
        '<path class="sprout d2" d="M210 84 L214 132" fill="none" stroke="#56d364" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path class="sprout d3" d="M260 80 L266 138" fill="none" stroke="#56d364" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path class="sprout d4" d="M312 82 L318 140" fill="none" stroke="#56d364" stroke-width="2.5" stroke-linecap="round"/>' +
        '</g></svg>';
    },
    embryo: function () { return wrap('A dish of zebrafish embryos',
      '<g class="drift">' +
      '<ellipse cx="210" cy="90" rx="200" ry="62" fill="#0a2a31" stroke="#1d5b5a" stroke-width="2"/>' +
      egg(120, 78, 0) + egg(200, 96, 0.4) + egg(280, 74, 0.8) + egg(160, 116, 1.2) + egg(255, 120, 1.6) + egg(330, 104, 2.0) +
      '</g>'); },
    edema: function () { return wrap('A swollen, edemic larva beside a healthy one',
      // healthy
      larva(120, false) +
      // swollen
      larva(290, true) +
      '<text x="120" y="150" fill="#6f9a93" font-size="12" text-anchor="middle">sibling</text>' +
      '<text x="290" y="150" fill="#ff8c4b" font-size="12" text-anchor="middle">swollen belly</text>'); },
    confocal: function () { return wrap('A confocal microscope scanning a glowing sample',
      '<rect x="150" y="40" width="120" height="92" rx="8" fill="#06222a" stroke="#1d5b5a" stroke-width="2"/>' +
      '<rect class="scan" x="156" y="84" width="108" height="4" rx="2" fill="#56d364" opacity="0.9"/>' +
      '<path class="pulse" d="M180 110 Q210 70 240 110" fill="none" stroke="#34d399" stroke-width="2.5"/>' +
      '<path class="pulse" d="M196 112 L200 78" stroke="#56d364" stroke-width="2"/>' +
      '<path class="pulse" d="M224 112 L228 78" stroke="#56d364" stroke-width="2"/>' +
      '<rect x="120" y="132" width="180" height="10" rx="5" fill="#0e3942"/>' +
      '<rect x="200" y="10" width="20" height="34" rx="4" fill="#123e44" stroke="#1d5b5a"/>'); },
    vessels: function () { return wrap('Trunk vessels: normal blood vessels, a missing lymphatic',
      '<line x1="40" y1="70" x2="380" y2="70" stroke="#ff5d6c" stroke-width="4" stroke-linecap="round" opacity="0.85"/>' +
      '<line x1="40" y1="104" x2="380" y2="104" stroke="#4ea8de" stroke-width="4" stroke-linecap="round" opacity="0.85"/>' +
      iseg(90) + iseg(150) + iseg(210) + iseg(270) + iseg(330) +
      // missing lymphatic (dashed gap)
      '<line x1="40" y1="128" x2="380" y2="128" stroke="#ffd23f" stroke-width="3" stroke-dasharray="6 12" opacity="0.7"/>' +
      '<text x="384" y="74" fill="#ff8c8c" font-size="11">aorta</text>' +
      '<text x="384" y="108" fill="#9ccbe6" font-size="11">vein</text>' +
      '<text x="384" y="132" fill="#ffd23f" font-size="11">duct: missing</text>'); },
    flask: function () { return wrap('An experiment with controls',
      '<g class="drift">' + flask(120, "#34d399") + flask(200, "#ffd23f") + flask(280, "#4ea8de") + '</g>' +
      '<text x="120" y="150" fill="#6f9a93" font-size="11" text-anchor="middle">knockdown</text>' +
      '<text x="200" y="150" fill="#6f9a93" font-size="11" text-anchor="middle">wild-type</text>' +
      '<text x="280" y="150" fill="#6f9a93" font-size="11" text-anchor="middle">rescue</text>'); },
    night: function () { return wrap('Late night at the bench',
      '<circle cx="330" cy="44" r="20" fill="#ffe78a" opacity="0.85"/>' +
      '<circle cx="322" cy="40" r="20" fill="#0a2a31"/>' +
      star(70,40)+star(120,28)+star(180,52)+star(250,34)+star(300,90) +
      '<rect x="60" y="118" width="300" height="8" rx="4" fill="#0e3942"/>' +
      '<rect x="150" y="86" width="120" height="36" rx="6" fill="#06222a" stroke="#1d5b5a"/>' +
      '<path class="pulse" d="M165 112 q20 -22 40 0 q20 22 40 0" fill="none" stroke="#34d399" stroke-width="2"/>'); }
  };

  function wrap(label, inner) {
    return '<svg class="art" viewBox="0 0 420 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + label + '">' + inner + '</svg>';
  }
  function egg(x, y, delay) {
    return '<g style="animation: pulse 2.4s ease-in-out infinite; animation-delay:' + delay + 's">' +
      '<circle cx="' + x + '" cy="' + y + '" r="18" fill="#0e3942" stroke="#56d364" stroke-width="1.5" opacity="0.9"/>' +
      '<circle cx="' + x + '" cy="' + (y + 4) + '" r="9" fill="#ffe78a" opacity="0.85"/>' +
      '<circle cx="' + (x - 6) + '" cy="' + (y - 4) + '" r="3" fill="#063b34"/></g>';
  }
  function larva(x, swollen) {
    var belly = swollen ? 26 : 13;
    return '<g class="drift">' +
      '<path d="M' + x + ' 60 Q' + (x + 70) + ' 40 ' + (x + 95) + ' 80 Q' + (x + 70) + ' 120 ' + x + ' 100 Z" fill="#34d399" opacity="0.16" stroke="#56d364" stroke-width="1.5"/>' +
      '<ellipse cx="' + (x + 26) + '" cy="' + 86 + '" rx="' + belly + '" ry="' + (belly * 0.8) + '" fill="' + (swollen ? "#ff8c4b" : "#ffd23f") + '" opacity="0.5"/>' +
      '<circle cx="' + (x + 6) + '" cy="74" r="7" fill="#063b34"/></g>';
  }
  function iseg(x) { return '<line x1="' + x + '" y1="70" x2="' + (x + 4) + '" y2="104" stroke="#56d364" stroke-width="2.5"/>'; }
  function flask(x, color) {
    return '<g><path d="M' + (x - 9) + ' 60 L' + (x - 9) + ' 84 L' + (x - 20) + ' 120 Q' + (x - 22) + ' 128 ' + (x - 12) + ' 128 L' + (x + 12) + ' 128 Q' + (x + 22) + ' 128 ' + (x + 20) + ' 120 L' + (x + 9) + ' 84 L' + (x + 9) + ' 60 Z" fill="none" stroke="#9bd" stroke-width="2"/>' +
      '<path d="M' + (x - 16) + ' 108 L' + (x + 16) + ' 108 L' + (x + 12) + ' 120 Q' + (x + 14) + ' 126 ' + (x + 8) + ' 126 L' + (x - 8) + ' 126 Q' + (x - 14) + ' 126 ' + (x - 12) + ' 120 Z" fill="' + color + '" opacity="0.7" class="pulse"/></g>';
  }
  function star(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="1.6" fill="#eafdf6" opacity="0.7" class="pulse"/>'; }

  /* --- screens ----------------------------------------------------------- */
  function renderTitle() {
    state = { i: 0, points: 0, choices: [], terminal: false };
    pointsEl.textContent = "0";
    renderProgress();
    var node = h('<div class="card hero"></div>');
    node.innerHTML =
      ART.hero() +
      '<div class="eyebrow center">A Branching Research Quest</div>' +
      '<h1>' + S.title + '</h1>' +
      '<p class="tag">' + S.subtitle + '</p>' +
      '<div class="lede">' +
        '<p class="role">' + S.intro.role + '</p>' +
        '<p>' + S.intro.goal + '</p>' +
        '<p class="meta-line">' + S.intro.meta + '</p>' +
      '</div>' +
      '<div class="row mt"><button class="btn" id="start">Enter the lab →</button></div>';
    set(node);
    node.querySelector("#start").addEventListener("click", function () { state.i = 0; renderNode(); });
  }

  function renderNode() {
    renderProgress();
    var node = S.nodes[state.i];
    var card = h('<div class="card"></div>');
    var opts = node.options.map(function (o, idx) {
      return '<button class="opt" data-idx="' + idx + '">' + o.text + '</button>';
    }).join("");
    card.innerHTML =
      (ART[node.art] ? ART[node.art]() : "") +
      '<div class="eyebrow">Decision ' + (state.i + 1) + ' / ' + S.nodes.length + ' · ' + node.title + '</div>' +
      '<p class="scene">' + node.scene + '</p>' +
      '<p class="prompt">' + node.prompt + '</p>' +
      '<div class="options">' + opts + '</div>' +
      '<div class="toolbar"><button class="ghost" id="hint">💡 Ask the mentor for a hint</button></div>' +
      '<div id="hintslot"></div>';
    set(card);

    card.querySelector("#hint").addEventListener("click", function () {
      var slot = card.querySelector("#hintslot");
      if (slot.firstChild) { slot.innerHTML = ""; return; }
      slot.appendChild(h('<div class="hintbox"><strong>Mentor:</strong> ' + node.hint + '</div>'));
    });

    Array.prototype.forEach.call(card.querySelectorAll(".opt"), function (btn) {
      btn.addEventListener("click", function () {
        var idx = parseInt(btn.getAttribute("data-idx"), 10);
        choose(idx, card);
      });
    });
  }

  function choose(idx, card) {
    var node = S.nodes[state.i];
    var opt = node.options[idx];
    state.choices[state.i] = idx;
    state.points += opt.points;
    if (node.terminalOption !== undefined && idx === node.terminalOption) state.terminal = true;
    animatePoints(state.points);

    // lock options, highlight choice
    Array.prototype.forEach.call(card.querySelectorAll(".opt"), function (b, i) {
      b.disabled = true; if (i === idx) b.classList.add("chosen");
    });

    renderFeedback(node, opt);
  }

  function renderFeedback(node, opt) {
    var card = h('<div class="card feedback"></div>');
    var vClass = { reinforce: "v-reinforce", nudge: "v-nudge", correct: "v-correct", terminal: "v-terminal" }[opt.kind] || "v-nudge";
    var vIcon = { reinforce: "✓", nudge: "↻", correct: "✕", terminal: "■" }[opt.kind] || "↻";
    var vLabel = { reinforce: "On the right track", nudge: "Close — rethink", correct: "Not quite", terminal: "Full stop" }[opt.kind] || "Feedback";

    var sci = opt.science ? '<div class="scinote"><span class="badge">Science</span><p>' + opt.science + '</p></div>' : "";
    var pts = opt.points > 0 ? '<span class="points-pop">+' + opt.points + ' Insight</span>' : '<span class="points-pop">+0</span>';

    var isLast = state.i >= S.nodes.length - 1;
    var nextLabel = state.terminal ? "See how it ended →" : (isLast ? "See your results →" : "Continue →");

    card.innerHTML =
      (ART[node.art] ? ART[node.art]() : "") +
      '<div class="verdict ' + vClass + '"><span class="icon">' + vIcon + '</span>' + vLabel + ' · ' + pts + '</div>' +
      '<p class="fb-text">' + opt.feedback + '</p>' +
      sci +
      '<div class="row mt"><button class="btn green" id="next">' + nextLabel + '</button></div>';
    set(card);

    card.querySelector("#next").addEventListener("click", function () {
      if (state.terminal) return renderEnding();
      state.i++;
      if (state.i >= S.nodes.length) return renderEnding();
      renderNode();
    });
  }

  function renderEnding() {
    // mark all pips done
    state.i = S.nodes.length; renderProgress();

    var result = S.score(state.choices, state.terminal);
    var pct = result.percent;
    var ringColor = result.terminal ? "#ff5d6c" : (pct >= 85 ? "#34d399" : pct >= 60 ? "#ffd23f" : "#ff8c4b");
    var circ = 2 * Math.PI * 62;
    var offset = circ * (1 - pct / 100);

    var badgesHtml = result.badges.length
      ? result.badges.map(function (b) {
          return '<div class="badge-chip"><span class="em">' + b.icon + '</span><div><div class="bt">' + b.name + '</div><div class="bd">' + b.desc + '</div></div></div>';
        }).join("")
      : '<div class="badge-chip empty">No badges this run — the path is always open for another go.</div>';

    var breakdown = result.perNode.map(function (r) {
      var mk = r.optimal ? "ok" : (r.points >= 5 ? "mid" : "no");
      var sym = r.optimal ? "✓" : (r.points >= 5 ? "~" : "✕");
      return '<div class="brow"><span class="mark ' + mk + '">' + sym + '</span><span class="t">' + r.title + '</span><span class="p">+' + r.points + '</span></div>';
    }).join("");

    var code = window.ScoreCode.encode({ version: S.version, choices: state.choices, terminal: state.terminal ? 1 : 0 });

    var card = h('<div class="card"></div>');
    card.innerHTML =
      '<div class="eyebrow center">Quest complete</div>' +
      '<div class="scorewrap">' +
        '<svg class="ring" viewBox="0 0 150 150">' +
          '<circle cx="75" cy="75" r="62" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="12"/>' +
          '<circle cx="75" cy="75" r="62" fill="none" stroke="' + ringColor + '" stroke-width="12" stroke-linecap="round" transform="rotate(-90 75 75)" stroke-dasharray="' + circ + '" stroke-dashoffset="' + circ + '" id="ringfill"/>' +
          '<text class="big" x="75" y="74" text-anchor="middle" dominant-baseline="middle">' + result.score + '</text>' +
          '<text class="small" x="75" y="98" text-anchor="middle">OF ' + result.max + '</text>' +
        '</svg>' +
        '<div class="tier ' + (result.terminal ? "t-terminal" : "") + '">' +
          '<div class="label">' + result.tier.label + '</div>' +
          '<p class="line">' + result.tier.line + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="badges">' + badgesHtml + '</div>' +
      '<div class="breakdown"><h3>Your decisions</h3>' + breakdown + '</div>' +
      '<div class="codecard">' +
        '<div class="lab">Your progress code — submit this to your instructor</div>' +
        '<div class="codeval" id="codeval">' + code + '</div>' +
        '<div class="row" style="margin-top:14px"><button class="btn" id="copy">Copy code</button>' +
        '<button class="btn outline" id="again">Play again</button></div>' +
        '<div class="help">This code records the choices you made — no name, no personal data. ' +
        (result.terminal ? "Because the run ended on a fabrication choice, run it again honestly to record a full result." : "Hand it in however your instructor asks.") + '</div>' +
      '</div>';
    set(card);

    // animate the ring
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var rf = card.querySelector("#ringfill");
        rf.style.transition = "stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1)";
        rf.style.strokeDashoffset = offset;
      });
    });

    card.querySelector("#again").addEventListener("click", renderTitle);
    card.querySelector("#copy").addEventListener("click", function () {
      var btn = this;
      navigator.clipboard && navigator.clipboard.writeText(code).then(function () {
        btn.textContent = "Copied ✓"; btn.classList.add("copied");
        setTimeout(function () { btn.textContent = "Copy code"; btn.classList.remove("copied"); }, 1800);
      }, function () { fallbackCopy(code, btn); });
      if (!navigator.clipboard) fallbackCopy(code, btn);
    });

    if (!result.terminal && pct >= 60) launchConfetti();
  }

  function fallbackCopy(text, btn) {
    var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta);
    ta.select(); try { document.execCommand("copy"); btn.textContent = "Copied ✓"; } catch (e) {}
    document.body.removeChild(ta);
    setTimeout(function () { btn.textContent = "Copy code"; }, 1800);
  }

  /* --- ambience: floating motes ----------------------------------------- */
  (function motes() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var tank = document.getElementById("tank");
    for (var i = 0; i < 26; i++) {
      var m = document.createElement("span"); m.className = "mote";
      var sz = 3 + Math.random() * 9;
      m.style.width = m.style.height = sz + "px";
      m.style.left = Math.random() * 100 + "vw";
      m.style.animationDuration = (12 + Math.random() * 16) + "s";
      m.style.animationDelay = (-Math.random() * 20) + "s";
      tank.appendChild(m);
    }
  })();

  /* --- confetti ---------------------------------------------------------- */
  function launchConfetti() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var cv = document.getElementById("confetti");
    var ctx = cv.getContext("2d");
    cv.width = innerWidth; cv.height = innerHeight;
    var colors = ["#34d399", "#ffd23f", "#56d364", "#f4b400", "#9bf6d6"];
    var bits = [];
    for (var i = 0; i < 140; i++) {
      bits.push({ x: innerWidth / 2 + (Math.random() - 0.5) * 220, y: innerHeight / 3,
        vx: (Math.random() - 0.5) * 9, vy: -6 - Math.random() * 8,
        s: 4 + Math.random() * 6, c: colors[i % colors.length], r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, life: 0 });
    }
    var t0 = performance.now();
    function frame(now) {
      var dt = now - t0;
      ctx.clearRect(0, 0, cv.width, cv.height);
      var alive = false;
      bits.forEach(function (b) {
        b.vy += 0.22; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.life = dt;
        if (b.y < cv.height + 20) alive = true;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
        ctx.globalAlpha = Math.max(0, 1 - dt / 2600);
        ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 2, b.s, b.s * 0.6); ctx.restore();
      });
      if (alive && dt < 2800) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, cv.width, cv.height);
    }
    requestAnimationFrame(frame);
  }

  /* --- go ---------------------------------------------------------------- */
  renderTitle();
})();
