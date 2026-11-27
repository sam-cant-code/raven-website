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
  // which real Raven card each command answers with (none = text only)
  var IMG = { battle_log: "battle_log", leaderboard: "leaderboard_offense", league_stats: "league_stats",
    top_armies: "top_armies", army_stats: "top_armies", history: "", link: "", track_player: "",
    promotion_chance: "", help: "" };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var picks = Array.prototype.slice.call(document.querySelectorAll(".picker__item"));
  var input = document.getElementById("cmd-input");
  var opt = document.getElementById("cmd-opt");
  var title = document.getElementById("cmd-title");
  var text = document.getElementById("cmd-text");
  var meta = document.getElementById("cmd-meta");
  var out = document.getElementById("cmd-out");
  var thinking = document.getElementById("cmd-thinking");
  var shot = document.getElementById("cmd-img");
  var run = 0;                      // cancels an older typing/answer when a new command starts

  function mark(key) {
    picks.forEach(function (q) {
      var on = q.getAttribute("data-cmd") === key;
      q.classList.toggle("is-on", on);
      q.setAttribute("aria-selected", on ? "true" : "false");
    });
  }

  function answer(key, me) {
    var c = cmds[key];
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

  function choose(key) {
    var me = ++run;
    var c = cmds[key];
    mark(key);
    showAll();
    opt.textContent = "";
    var full = "/" + key, k = 0;
    if (reduce) { input.value = full; opt.textContent = c.opt; answer(key, me); return; }
    input.value = "";
    (function type() {
      if (me !== run) return;
      input.value = full.slice(0, ++k);
      if (k < full.length) { setTimeout(type, 28); return; }
      opt.textContent = c.opt;
      answer(key, me);
    })();
  }

  function showAll() { picks.forEach(function (q) { q.classList.remove("is-hidden"); }); }

  picks.forEach(function (p) {
    p.addEventListener("click", function () { choose(p.getAttribute("data-cmd")); });
  });

  // typing in the box filters the list like Discord's autocomplete; Enter runs the first match
  input.addEventListener("input", function () {
    run++;
    opt.textContent = "";
    var q = input.value.trim().replace(/^\//, "").toLowerCase().split(/\s+/)[0];
    var first = null;
    picks.forEach(function (p) {
      var hit = p.getAttribute("data-cmd").indexOf(q) !== -1;
      p.classList.toggle("is-hidden", !hit);
      if (hit && !first) first = p;
    });
    if (first) mark(first.getAttribute("data-cmd"));
  });
  input.addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    var first = picks.filter(function (p) { return !p.classList.contains("is-hidden"); })[0];
    if (first) choose(first.getAttribute("data-cmd"));
  });

  // first time the box scrolls into view, it types /battle_log by itself once
  var box = document.querySelector(".cmdbox");
  if (box && "IntersectionObserver" in window) {
    var once = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { once.disconnect(); if (!input.value) choose("battle_log"); }
    }, { threshold: 0.4 });
    once.observe(box);
  }

  // ---- support link ----
  if (COFFEE_URL) {
    document.querySelectorAll(".js-coffee").forEach(function (a) { a.href = COFFEE_URL; a.hidden = false; });
  }
})();
