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
  // which real Raven card each command answers with (none = text only), and its option
  var IMG = { battle_log: "battle_log", leaderboard: "leaderboard_offense", league_stats: "league_stats",
    top_armies: "top_armies", army_stats: "top_armies", history: "", link: "", track_player: "",
    promotion_chance: "", help: "" };
  var PARAM = { battle_log: ["tag", "#2PP"], leaderboard: ["league", "Legend III"], league_stats: ["league", "Legend II"],
    top_armies: ["league", "Legend II"], history: ["tag", "#2PP"], link: ["tag", "#2PP"], track_player: ["tag", "#2PP"],
    army_stats: ["league", "Legend II"], promotion_chance: null, help: null };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var picks = Array.prototype.slice.call(document.querySelectorAll(".picker__item"));
  var form = document.getElementById("cmd-form");
  var input = document.getElementById("cmd-input");
  var name = document.getElementById("cmd-name");
  var param = document.getElementById("cmd-param");
  var pname = document.getElementById("cmd-pname");
  var hint = document.getElementById("cmd-hint");
  var title = document.getElementById("cmd-title");
  var text = document.getElementById("cmd-text");
  var meta = document.getElementById("cmd-meta");
  var out = document.getElementById("cmd-out");
  var thinking = document.getElementById("cmd-thinking");
  var shot = document.getElementById("cmd-img");
  var current = "battle_log", run = 0;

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

  // picking a command fills the box with it; only its option is left to type
  function select(key, focus) {
    current = key;
    run++;
    picks.forEach(function (q) {
      var on = q.getAttribute("data-cmd") === key;
      q.classList.toggle("is-on", on);
      q.setAttribute("aria-selected", on ? "true" : "false");
    });
    name.textContent = "/" + key;
    input.value = "";
    var p = PARAM[key];
    if (p) {
      param.hidden = false;
      pname.textContent = p[0] + ":";
      input.placeholder = p[1];
      input.setAttribute("aria-label", p[0] === "tag" ? "Player tag" : "League");
      hint.textContent = "Fill in the " + p[0] + " and press Enter.";
      if (focus) input.focus();
    } else {
      param.hidden = true;
      hint.textContent = "No option needed. Press Enter.";
      if (focus) form.querySelector(".input__send").focus();
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var p = PARAM[current];
    if (p && !input.value.trim()) input.value = p[1];      // an empty option uses the example
    answer(current);
  });
  picks.forEach(function (q) {
    q.addEventListener("click", function () { select(q.getAttribute("data-cmd"), true); });
  });

  // the first time the box scrolls into view, it fills in a tag and runs /battle_log once by itself
  var box = document.querySelector(".cmdbox");
  if (box && "IntersectionObserver" in window) {
    var once = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      once.disconnect();
      if (input.value || current !== "battle_log") return;
      if (reduce) { input.value = "#2PP"; answer("battle_log"); return; }
      var me = run, v = "#2PP", k = 0;
      (function type() {
        if (me !== run || document.activeElement === input) return;
        input.value = v.slice(0, ++k);
        if (k < v.length) { setTimeout(type, 110); return; }
        setTimeout(function () { if (me === run) answer("battle_log"); }, 300);
      })();
    }, { threshold: 0.4 });
    once.observe(box);
  }

  // ---- support link ----
  if (COFFEE_URL) {
    document.querySelectorAll(".js-coffee").forEach(function (a) { a.href = COFFEE_URL; a.hidden = false; });
  }
})();
