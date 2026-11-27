// Raven website: entrance reveals, the leaderboard switch and the command picker.
(function () {
  "use strict";

  // Paste the Buy Me a Coffee link here when it exists; the footer link stays hidden until then.
  var COFFEE_URL = "";

  // ---- entrance reveals (content is visible without JS; see .no-js in the CSS) ----
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  // ---- command picker (text from the bot's real commands) ----
  var cmds = {
    battle_log: { opt: "tag: #2PP", title: "Your ranked week as a picture",
      text: "Every attack and defense of the week, your averages against the promotion zone, your most-used army, and buttons for your group table and last week. Leave the tag out and it shows your linked account.",
      meta: "Legend I, II and III · anyone can use it" },
    leaderboard: { opt: "league: Legend III", title: "Every Legend league, ranked",
      text: "Trophies, offense or defense, this week or last week, with page buttons and “go to rank or player”. The defense board can hide anyone who had a +40 defense.",
      meta: "Legend I, II and III" },
    league_stats: { opt: "league: Legend II", title: "The whole league at a glance",
      text: "Players counted, promotion cutoffs across every group, the average trophies of players who really played their week, the top strategies and a promotion chance map.",
      meta: "Legend I, II and III" },
    top_armies: { opt: "league: Legend II", title: "The best attackers and their armies",
      text: "The week's top five attackers, the army each one used most, how often it three-stars, and a button to copy it.",
      meta: "Legend I (today or the season), Legend II and III (this week)" },
    history: { opt: "tag: #2PP", title: "A player's past weeks",
      text: "League, final rank and trophies for each finished week, and whether they were promoted, demoted or stayed.",
      meta: "Weekly leagues" },
    link: { opt: "tag: #2PP", title: "Your accounts, one tap away",
      text: "Link up to 20 accounts to your Discord user. /battle_log then opens your card without a tag, with a list to switch between accounts. /unlink removes one.",
      meta: "Optional" },
    track_player: { opt: "tag: #2PP", title: "Save battles below Legend III",
      text: "Legend I, II and III are saved automatically. For a player in a lower league, this keeps every ranked battle from now on. Up to 5 players per person.",
      meta: "Leagues below Legend III" },
    promotion_chance: { opt: "", title: "Would these numbers promote?",
      text: "Type attack and defense trophies and see how often players with those numbers promoted in Legend II.",
      meta: "Legend II" },
    army_stats: { opt: "league: Legend II", title: "The most-used armies",
      text: "The armies players use most, how many players use each one, copy links, and the top five attackers.",
      meta: "Legend I, Legend II, or all Legend leagues" },
    help: { opt: "", title: "Everything, inside Discord",
      text: "A short guide to every command, with links to add Raven and join the support server.",
      meta: "Anywhere" }
  };
  // which real Raven card each command answers with (none = text only), and the one-line help Discord shows
  var IMG = { battle_log: "battle_log", leaderboard: "leaderboard_offense", league_stats: "league_stats",
    top_armies: "top_armies", army_stats: "top_armies", history: "", link: "", track_player: "",
    promotion_chance: "", help: "" };
  var DESC = { battle_log: "Your ranked week: every attack and defense", leaderboard: "Trophies, best attackers and best defenders",
    league_stats: "League averages, cutoffs and top strategies", top_armies: "The best attackers and their armies",
    history: "A player's past weeks", link: "Link your Clash account", track_player: "Save battles below Legend III",
    promotion_chance: "Would these trophies promote?", army_stats: "The most-used armies", help: "How to use Raven" };
  var ARGS = { battle_log: "tag", leaderboard: "league start_rank", league_stats: "league", top_armies: "league",
    history: "tag", link: "tag", track_player: "tag", promotion_chance: "", army_stats: "league", help: "" };
  var ORDER = ["army_stats", "battle_log", "help", "history", "leaderboard", "league_stats", "link", "promotion_chance",
    "top_armies", "track_player"];
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var picks = Array.prototype.slice.call(document.querySelectorAll(".picker__item"));
  var input = document.getElementById("cmd-input");
  var ac = document.getElementById("cmd-ac");
  var opt = document.getElementById("cmd-opt");
  var title = document.getElementById("cmd-title");
  var text = document.getElementById("cmd-text");
  var meta = document.getElementById("cmd-meta");
  var out = document.getElementById("cmd-out");
  var thinking = document.getElementById("cmd-thinking");
  var shot = document.getElementById("cmd-img");
  var run = 0, matches = [], active = 0;

  function mark(key) {
    picks.forEach(function (q) {
      var on = q.getAttribute("data-cmd") === key;
      q.classList.toggle("is-on", on);
      q.setAttribute("aria-selected", on ? "true" : "false");
    });
  }

  function answer(key) {
    var me = ++run, c = cmds[key];
    out.classList.add("is-out");
    thinking.hidden = false;
    setTimeout(function () {
      if (me !== run) return;
      thinking.hidden = true;
      title.textContent = c.title;
      text.textContent = c.text;
      meta.textContent = c.meta;
      if (IMG[key]) { shot.src = "assets/img/" + IMG[key] + ".webp"; shot.alt = "What /" + key + " shows"; shot.hidden = false; }
      else { shot.hidden = true; }
      out.classList.remove("is-out");
    }, reduce ? 0 : 650);
  }

  // ---- the autocomplete popup ----
  function query() { return input.value.replace(/^\//, "").trim().toLowerCase().split(/\s+/)[0]; }

  function closeAc() { ac.hidden = true; input.setAttribute("aria-expanded", "false"); matches = []; }

  function renderAc() {
    var q = query();
    if (!input.value.startsWith("/") && !q) { closeAc(); return; }
    var starts = ORDER.filter(function (k) { return k.indexOf(q) === 0; });
    var inside = ORDER.filter(function (k) { return k.indexOf(q) > 0; });
    matches = starts.concat(inside);
    if (!matches.length) { closeAc(); return; }
    active = Math.min(active, matches.length - 1);
    var html = '<div class="ac__title">Commands matching /' + (q ? q.replace(/[<>&]/g, "") : "") + "</div>";
    matches.forEach(function (k, i) {
      var name = q && k.indexOf(q) !== -1 ? k.replace(q, "<b>" + q + "</b>") : k;
      html += '<button type="button" class="ac__item' + (i === active ? " is-active" : "") + '" role="option" aria-selected="' +
        (i === active) + '" data-cmd="' + k + '"><span class="avatar" aria-hidden="true"><img src="assets/img/avatar.webp" alt=""></span>' +
        '<span class="ac__main"><span class="ac__name">/' + name + (ARGS[k] ? '<span class="ac__args">' + ARGS[k] + "</span>" : "") +
        '</span><span class="ac__desc">' + DESC[k] + '</span></span><span class="ac__app">Raven</span></button>';
    });
    ac.innerHTML = html;
    ac.hidden = false;
    input.setAttribute("aria-expanded", "true");
    var on = ac.querySelector(".is-active");
    if (on && on.scrollIntoView) on.scrollIntoView({ block: "nearest" });
  }

  function pick(key) {
    input.value = "/" + key;
    opt.textContent = cmds[key].opt;
    closeAc();
    mark(key);
    answer(key);
  }

  ac.addEventListener("mousedown", function (e) {           // mousedown: before the input loses focus
    var b = e.target.closest(".ac__item");
    if (!b) return;
    e.preventDefault();
    pick(b.getAttribute("data-cmd"));
  });
  input.addEventListener("input", function () { run++; opt.textContent = ""; active = 0; renderAc(); });
  input.addEventListener("focus", function () { if (input.value && !opt.textContent) renderAc(); });
  input.addEventListener("blur", function () { setTimeout(closeAc, 100); });
  input.addEventListener("keydown", function (e) {
    if (ac.hidden) {
      if (e.key === "Enter") {
        e.preventDefault();
        var k = query();
        if (cmds[k]) pick(k); else renderAc();
      }
      return;
    }
    if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % matches.length; renderAc(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + matches.length) % matches.length; renderAc(); }
    else if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); pick(matches[active]); }
    else if (e.key === "Escape") { closeAc(); }
  });

  // the list on the left: shows the popup the way typing would, then picks the command
  function demo(key) {
    var me = ++run, part = "/" + key.slice(0, Math.min(3, key.length)), k = 0;
    mark(key);
    opt.textContent = "";
    if (reduce) { pick(key); return; }
    input.value = "";
    (function type() {
      if (me !== run) return;
      input.value = part.slice(0, ++k);
      active = 0;
      renderAc();
      if (k < part.length) { setTimeout(type, 90); return; }
      active = Math.max(0, matches.indexOf(key));
      renderAc();
      setTimeout(function () { if (me === run) pick(key); }, 550);
    })();
  }
  picks.forEach(function (p) {
    p.addEventListener("click", function () { demo(p.getAttribute("data-cmd")); });
  });

  // the first time the box scrolls into view, it shows /battle_log once by itself
  var box = document.querySelector(".cmdbox");
  if (box && "IntersectionObserver" in window) {
    var once = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { once.disconnect(); if (!input.value) demo("battle_log"); }
    }, { threshold: 0.4 });
    once.observe(box);
  }

  // ---- support link ----
  if (COFFEE_URL) {
    document.querySelectorAll(".js-coffee").forEach(function (a) { a.href = COFFEE_URL; a.hidden = false; });
  }
})();
