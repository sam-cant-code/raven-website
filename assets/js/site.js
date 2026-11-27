// Raven website: entrance reveals, the leaderboard switch and the command picker.
(function () {
  "use strict";

  // Paste the Buy Me a Coffee link here when it exists; the footer link stays hidden until then.
  var COFFEE_URL = "https://buymeacoffee.com/caffeine123";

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
  // which real Raven card each command replies with (none = text only)
  var IMG = { battle_log: "battle_log", leaderboard: "leaderboard_offense", league_stats: "league_stats",
    top_armies: "top_armies", army_stats: "top_armies", history: "history", link: "", track_player: "",
    promotion_chance: "promotion_chance", help: "" };
  // replies that are text, with the bot's real wording (sample tag #2PP)
  var ONLY_YOU = '<p class="ephemeral"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 5C5.6 5 2 12 2 12s3.6 7 10 7 10-7 10-7-3.6-7-10-7Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z"/></svg>Only you can see this</p>';
  var EXTRA = {
    link: '<p class="said">Linked #2PP. You now have 1 linked account(s). Run <code>/battle_log</code> without a tag to see it, and switch with the dropdown.</p>' + ONLY_YOU,
    track_player: '<p class="said">Registered <b>Raven Demo</b> (#2PP). Saved 12 ranked battles from the current log; new ones are picked up every 15 minutes. Use <code>/battle_log</code> to see the image.</p>',
    help: '<div class="embed"><p class="embed__title">Raven: Clash of Clans ranked stats</p>' +
      '<p class="embed__field">Start here</p><p>1. <code>/link</code> your account (tag without the #).<br>2. <code>/battle_log</code>: your week&#39;s attacks, defenses, army and group table.<br>3. Legend I, II and III players are tracked automatically. For a lower league, <code>/track_player</code> a tag so its ranked battles are saved.</p>' +
      '<p class="embed__field">More</p><p><code>/leaderboard</code> trophies, best attackers, best defenders · <code>/league_stats</code> averages, cutoffs, top strategies · <code>/top_armies</code> · <code>/army_stats</code> · <code>/promotion_chance</code> · <code>/history</code></p>' +
      '<p class="embed__field">Links</p><p><a href="https://discord.com/oauth2/authorize?client_id=1508488252687126620">Add Raven</a> · <a href="https://discord.gg/xsCfDUpZYG">Support server</a> · <a href="privacy.html">Privacy policy</a> · <a href="terms.html">Terms</a></p></div>' + ONLY_YOU
  };
  var extra = document.getElementById("cmd-extra");
  var picks = Array.prototype.slice.call(document.querySelectorAll(".picker__item"));
  var used = document.getElementById("cmd-used");
  var out = document.getElementById("cmd-out");
  var title = document.getElementById("cmd-title");
  var text = document.getElementById("cmd-text");
  var meta = document.getElementById("cmd-meta");
  var shot = document.getElementById("cmd-img");
  var run = 0;

  // picking a command on the left shows a sample of Raven's reply to it (nothing is sent anywhere)
  function show(key) {
    var me = ++run, c = cmds[key];
    picks.forEach(function (q) {
      var on = q.getAttribute("data-cmd") === key;
      q.classList.toggle("is-on", on);
      q.setAttribute("aria-selected", on ? "true" : "false");
    });
    out.classList.add("is-out");
    setTimeout(function () {
      if (me !== run) return;
      used.textContent = "/" + key;
      title.textContent = c.title;
      text.textContent = c.text;
      meta.textContent = c.meta;
      if (IMG[key]) { shot.src = "assets/img/" + IMG[key] + ".webp"; shot.alt = "What /" + key + " shows"; shot.hidden = false; }
      else { shot.hidden = true; }
      if (EXTRA[key]) { extra.innerHTML = EXTRA[key]; extra.hidden = false; }
      else { extra.hidden = true; extra.innerHTML = ""; }
      out.classList.remove("is-out");
    }, 160);
  }
  picks.forEach(function (q) {
    q.addEventListener("click", function () { show(q.getAttribute("data-cmd")); });
  });

  // ---- support link ----
  if (COFFEE_URL) {
    document.querySelectorAll(".js-coffee").forEach(function (a) { a.href = COFFEE_URL; a.hidden = false; });
  }
})();
