// Price calculators for the public site. Published prices only.
// To change a price, edit the numbers at the top of that calculator's block.
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function nice(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ================================================================ AUTOMATIC */
  if ($("calc-auto")) (function () {
    var RATE = 300;                         // $ per foot of covered length, installed, no minimum
    var MIN_FT = 14, MAX_FT = 34, LEAD_DAYS = 30;
    var EXAMPLE_FT = [18, 21, 24, 27, 30, 34];
    var LAKES = ["Lake of the Ozarks", "Table Rock Lake", "Beaver Lake", "Norfork Lake", "Bull Shoals Lake", "Greers Ferry Lake"];

    var out = $("a-out"), len = $("a-len"), lake = $("a-lake");
    LAKES.forEach(function (name, i) {
      var o = document.createElement("option"); o.value = String(i); o.textContent = name; lake.appendChild(o);
    });
    var other = document.createElement("option"); other.value = "other"; other.textContent = "Another lake"; lake.appendChild(other);

    function ask(title, body) {
      out.innerHTML = '<div class="ask"><strong>' + title + '</strong><span>' + body + '</span></div>' +
        '<div class="lead">Most orders install within ' + LEAD_DAYS + ' days of your 50% down payment</div>';
    }
    function render() {
      var ft = parseFloat(len.value);
      if (isNaN(ft) || ft < MIN_FT) {
        out.innerHTML = '<div class="ask"><strong>Enter your covered length</strong><span>Measure the hull, then add anything the cover has to reach over.</span></div>';
        return;
      }
      if (lake.value === "other") {
        ask("Ask us about your lake", "We would love to hear about it. Tell us the lake, your boat and your dock, and we will come back with a real number.");
        return;
      }
      if (ft > MAX_FT) {
        ask("Let's talk about this one", "A boat over " + MAX_FT + " covered feet is quoted one at a time. Send us the boat and the dock and you will have a real number back.");
        return;
      }
      out.innerHTML =
        '<div class="kicker">Your price, installed</div>' +
        '<div class="big">' + money(RATE * ft) + '</div>' +
        '<div class="lines"><div><span>' + ft + ' ft of covered length at ' + money(RATE) + ' per foot</span><span>' + money(RATE * ft) + '</span></div></div>' +
        '<div class="lead">Most orders install within ' + LEAD_DAYS + ' days of your 50% down payment</div>';
    }
    var rows = "<tr><th>Covered length</th><th>Price, installed</th></tr>";
    EXAMPLE_FT.forEach(function (f) { rows += "<tr><td>" + f + " ft</td><td>" + money(RATE * f) + "</td></tr>"; });
    $("a-table").innerHTML = rows;
    len.addEventListener("input", render); lake.addEventListener("change", render);
    render();
  })();

  /* ================================================================ CUSTOM BOAT COVER */
  if ($("calc-custom")) (function () {
    var RATES = { wide: { full: 117, cockpit: 87, cabin: 75 }, narrow: { full: 106, cockpit: 80, cabin: 69 } };  // $ per foot of boat, before shipping
    var PAD = { full: { chafe: 10, lining: 26 }, cockpit: { chafe: 6, lining: 16 }, cabin: { chafe: 5, lining: 12 } };  // $ per foot, added
    var FLAT = { trailer: 60, both: 150, poles: 100 };
    var STEP = 5, MIN_FT = 14, MAX_FT = 34, LEAD_DAYS = 30;

    var out = $("c-out");
    var cheapFull = Math.round(Math.min(RATES.wide.full, RATES.narrow.full) * 16 / STEP) * STEP;
    $("c-from").innerHTML = "Full covers from <b>" + money(cheapFull) + "</b> plus shipping. Most orders ship within " + LEAD_DAYS + " days of your 50% down payment.";

    function render() {
      var L = parseFloat($("c-len").value);
      if (!(L >= MIN_FT)) { out.innerHTML = '<div class="big">Enter your boat length</div>'; return; }
      if (L > MAX_FT) {
        out.innerHTML = '<div class="ask"><strong>Over ' + MAX_FT + ' feet we quote it.</strong><span>Send us the boat and you will have a real number back, not a range.</span></div>';
        return;
      }
      L = Math.ceil(L);                      // length rounds up to the next whole foot
      var style = $("c-style").value, type = $("c-type").value, pad = $("c-pad").value, att = $("c-att").value;
      var rows = [], total = 0, v;
      v = RATES[style][type] * L;
      rows.push([nice(type) + " cover, " + L + " ft at " + money(RATES[style][type]) + " per foot", v]); total += v;
      if (pad !== "none") { v = PAD[type][pad] * L; rows.push(["Padding", v]); total += v; }
      if (att === "trailer") { rows.push(["Trailer strap package", FLAT.trailer]); total += FLAT.trailer; }
      if (att === "both") { rows.push(["Snaps and straps", FLAT.both]); total += FLAT.both; }
      if ($("c-poles").checked) { rows.push(["Support poles", FLAT.poles]); total += FLAT.poles; }
      total = Math.round(total / STEP) * STEP;
      out.innerHTML = '<div class="big">about ' + money(total) + ' <small>plus shipping</small></div>' +
        '<div class="lines">' + rows.map(function (r) { return "<div><span>" + r[0] + "</span><span>" + money(r[1]) + "</span></div>"; }).join("") + "</div>" +
        '<div class="lead">Most orders ship within ' + LEAD_DAYS + ' days of your 50% down payment</div>';
    }
    ["c-len", "c-style", "c-type", "c-pad", "c-att", "c-poles"].forEach(function (id) {
      $(id).addEventListener("input", render); $(id).addEventListener("change", render);
    });
    render();
  })();

  /* ================================================================ SHADE TOP */
  if ($("calc-shade")) (function () {
    var P = {
      setup: 450,              // $ base per top
      A: 5.75,                 // $ per sq ft: flat sail (rectangle, triangle)
      B: 7.50,                 // $ per sq ft: hip, pyramid, gable
      C: 7.50,                 // $ per sq ft: twisted sail, cantilever
      brk: 300, brkf: 0.88,    // above 300 sq ft the rate is 12% off
      two: 0.10,               // two-color panels, share of base price
      cable: 4.50,             // $ per ft of perimeter, cable pocket edge
      chafe: 4.00,             // $ per ft, felt chafe pad
      kit: 65,                 // $ per attachment, new stainless hardware
      instBase: 950, instRate: 2.25   // installed by us: Lake of the Ozarks and Springfield area only
    };
    var LEAD_DAYS = 30;
    var TIER = { rect: "A", tri: "A", hip: "B", pyramid: "B", gable: "B", hypar: "C", cantilever: "C" };

    function n(id) { var v = parseFloat($(id).value); return isFinite(v) ? v : 0; }
    function geo(s) {
      var a = n("s-a"), b = n("s-b"), c = n("s-c");
      if (s === "tri") { var p = (a + b + c) / 2, q = p * (p - a) * (p - b) * (p - c); if (q <= 0) return null; return { A: Math.sqrt(q), P: a + b + c, N: 3 }; }
      if (s === "pyramid") return { A: a * a, P: 4 * a, N: 5 };
      if (s === "hip") return { A: a * b, P: 2 * (a + b), N: 6 };
      return { A: a * b, P: 2 * (a + b), N: 4 };
    }
    function base(rateKey, area) { var r = P[rateKey]; return P.setup + r * Math.min(area, P.brk) + r * P.brkf * Math.max(0, area - P.brk); }

    function calc() {
      var s = $("s-shape").value;
      $("s-wb").hidden = (s === "pyramid");
      $("s-wc").hidden = (s !== "tri");
      $("s-wh").hidden = !(s === "hip" || s === "pyramid" || s === "gable");
      $("s-la").textContent = (s === "pyramid") ? "Side length, ft" : "Side A, ft";
      var g = geo(s), r = $("s-res");
      if (!g || g.A <= 0) { r.innerHTML = '<div class="ask"><strong>Check your measurements.</strong><span>A triangle needs three sides that can close.</span></div>'; return; }
      $("s-cf").textContent = Math.round(g.P);
      var b = base(TIER[s], g.A), add = 0;
      if ($("s-two").checked) add += P.two * b;
      if ($("s-edge").value === "cable") add += P.cable * g.P;
      if ($("s-kit").checked) add += P.kit * g.N;
      if ($("s-chafe").checked) add += P.chafe * g.P;
      var install = $("s-del").value === "Install";
      var inst = install ? (P.instBase + P.instRate * g.A) : 0;
      var total = Math.round((b + add + inst) / 5) * 5;
      r.innerHTML = '<div class="big">about ' + money(total) + (install ? "" : " <small>plus shipping</small>") + "</div>" +
        '<div class="kicker">' + Math.round(g.A).toLocaleString("en-US") + " sq ft of plan area, about " + money(total / g.A) + " per sq ft</div>" +
        '<div class="lines"><div><span>Most orders ship within ' + LEAD_DAYS + " days of your 50% down payment</span><span></span></div><div><span>" +
        (install ? "Installed on your existing frame, no shipping charge" : "Plus actual shipping, quoted from your scan, billed at cost") + "</span><span></span></div></div>";
    }
    ["s-shape", "s-a", "s-b", "s-c", "s-h", "s-edge", "s-del", "s-two", "s-kit", "s-chafe"].forEach(function (id) {
      $(id).addEventListener("input", calc); $(id).addEventListener("change", calc);
    });
    calc();

    var ex = [["Triangle sail, 12 ft sides", 62.4, "A"], ["Flat sail, 12 x 16 ft", 192, "A"], ["Hip, 20 x 20 ft", 400, "B"]], h = "";
    ex.forEach(function (e) {
      h += '<div class="ex"><span>' + e[0] + "</span><strong>" + money(Math.round(base(e[2], e[1]) / 5) * 5) + ' <span class="plus">+ shipping</span></strong></div>';
    });
    $("s-ex").innerHTML = h;
  })();
})();
