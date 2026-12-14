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
      text: "Every attack and defense of the week, your averages against the promotion zone, your most-used army, and buttons for your group table, last week and your projected final rank. Leave the tag out and it shows your linked account.",
      meta: "Every league · anyone can use it" },
    leaderboard: { opt: "league: Legend III", title: "Every Legend league, ranked",
      text: "Trophies, offense or defense, for any day of the Legend I season or the last weeks of Legend II and III, with page buttons and “go to rank or player”. The defense board can hide anyone who had a +40 defense.",
      meta: "Legend I, II and III" },
    league_stats: { opt: "league: Legend II", title: "The whole league at a glance",
      text: "Players counted, promotion cutoffs across every group, the average trophies of players who really played their week, the 3-star rate for each day, the top strategies and a promotion chance map.",
      meta: "Legend I, II and III" },
    top_armies: { opt: "league: Legend II", title: "The best attackers and their armies",
      text: "The ten best attackers, the army each one used most, how often it three-stars, and a button to copy it. Pick items the army must or must not have, in one league or all of them. Legend I goes by the last end-of-day rank.",
      meta: "Legend I, II and III, or all leagues" },
    history: { opt: "tag: #2PP", title: "A player's past weeks",
      text: "League, final rank and trophies for each finished week, and whether they were promoted, demoted or stayed.",
      meta: "Weekly leagues" },
    link: { opt: "tag: #2PP", title: "Your accounts, one tap away",
      text: "Link up to 20 accounts to your Discord user. /battle_log then opens your card without a tag, with a list to switch between accounts. /unlink removes one.",
      meta: "Optional" },
    verify: { opt: "", title: "Prove the account is yours",
      text: "Enter the API token from the game's settings in a private box. Raven checks it with Supercell once, doesn't save it, and puts a gold tick next to your name on battle logs, your profile and server leaderboards.",
      meta: "Any account · never asks for a password" },
    profile: { opt: "tag: #2PP", title: "A player on one card",
      text: "This week, league history, ranked record and favourite army, plus how upgraded the account is: heroes, pets, equipment, laboratory, buildings and walls.",
      meta: "Any player" },
    village: { opt: "", title: "Add your buildings and walls",
      text: "Copy your village data in the game's settings and paste it, or attach it as a file. Your profile card then shows your buildings and walls too.",
      meta: "Linked accounts" },
    promotion_chance: { opt: "", title: "Would these numbers promote?",
      text: "A map of attack and defense trophies: how often players with those numbers promoted, with your own square marked.",
      meta: "Legend II and III" },
    army_stats: { opt: "league: Legend II", title: "The army meta",
      text: "Every army type with its share of attacks, 3-star rate and number of players. Pick one to see its top players, copy their exact armies and watch matching YouTube videos. Sort by 3-star rate, filter by any item, or look at the rarest armies.",
      meta: "Legend I, II and III" },
    army_builder: { opt: "with: super archer, blizzard axe", title: "Find the army you have in mind",
      text: "Pick what the army must have and what it must not have. Raven shows the best attackers using one like it, with a button to copy each army.",
      meta: "Legend I, II and III" },
    server_leaderboard: { opt: "", title: "Your server's own Legend I board",
      text: "Up to 30 players from your server with their trophies, global rank and today's battles. Anyone can refresh it or open a player's battle log.",
      meta: "Servers · everyone can use it" },
    manage_server_leaderboard: { opt: "", title: "The admins' panel",
      text: "Add or remove players, change the title, and pick a channel where the board stays and updates every hour. Only you can see the panel.",
      meta: "Servers · needs Manage Server" },
    help: { opt: "", title: "Everything, inside Discord",
      text: "A short guide to every command, with links to add Raven and join the support server.",
      meta: "Anywhere" }
  };
  // which real Raven card each command replies with (none = text only)
  var IMG = { battle_log: "battle_log", leaderboard: "leaderboard_offense", league_stats: "league_stats",
    top_armies: "top_armies", army_stats: "army_meta", army_builder: "army_builder", server_leaderboard: "server_leaderboard", manage_server_leaderboard: "", verify: "", history: "history", link: "", profile: "profile", village: "",
    promotion_chance: "promotion_chance", help: "" };
  // their sizes, so the page doesn't jump while one loads
  var SIZE = { battle_log: [1600, 1210], leaderboard_offense: [1600, 1600], league_stats: [1800, 1180], top_armies: [1800, 1189],
    army_meta: [1800, 1185], army_builder: [1800, 810], server_leaderboard: [1600, 1122], history: [1600, 612],
    profile: [1600, 1966], promotion_chance: [1600, 1143] };
  // replies that are text, with the bot's real wording (sample tag #2PP)
  var ONLY_YOU = '<p class="ephemeral"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 5C5.6 5 2 12 2 12s3.6 7 10 7 10-7 10-7-3.6-7-10-7Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z"/></svg>Only you can see this</p>';
  var EXTRA = {
    link: '<p class="said">Linked #2PP. You now have 1 linked account(s). Run <code>/battle_log</code> without a tag to see it, and switch with the dropdown.</p>' + ONLY_YOU,
    verify: '<p class="said">✅ <b>Raven Demo</b> (#2PP) is verified as yours.<br>It now has a gold tick on <code>/battle_log</code>, <code>/profile</code> and server leaderboards. <code>/unlink</code> removes it again.</p>' + ONLY_YOU,
    manage_server_leaderboard: '<p class="said"><b>RAVEN NEST LEADERBOARD</b> · 3 of 30 players<br>In #legends, updated every hour.<br><code>#2PP</code> Kaito · @kaito_7<br><code>#2PQ</code> Mina · @minasun<br><code>#2PL</code> DarkLord · @dark.lord</p>' +
      '<div class="components"><span class="dbtn">Add players</span><span class="dbtn">Remove players</span><span class="dbtn">Change title</span></div>' + ONLY_YOU,
    village: '<p class="said">Saved the village of <b>Raven Demo</b> (Town Hall 18): Buildings <b>84%</b> · Walls <b>52%</b>.<br>It&#39;s on your <code>/profile</code> card now. Upload again after upgrading to update it.</p>' + ONLY_YOU,
    help: '<div class="embed"><p class="embed__title">Raven: Clash of Clans ranked stats</p>' +
      '<p class="embed__field">Start here</p><p>1. <code>/link</code> your account (tag without the #). <code>/verify</code> proves it&#39;s yours: a gold tick.<br>2. <code>/battle_log</code>: your week&#39;s attacks, defenses, army and group table.<br>3. That&#39;s it. Legend I, II and III are followed automatically, and in lower leagues your linked account&#39;s battles are saved too.</p>' +
      '<p class="embed__field">More</p><p><code>/leaderboard</code> trophies, best attackers, best defenders · <code>/league_stats</code> averages, cutoffs, top strategies · <code>/top_armies</code> · <code>/army_stats</code> · <code>/army_builder</code> · <code>/promotion_chance</code> · <code>/server_leaderboard</code> · <code>/profile</code> · <code>/history</code></p>' +
      '<p class="embed__field">Links</p><p><a href="https://discord.com/oauth2/authorize?client_id=1508488252687126620">Add Raven</a> · <a href="https://discord.gg/dnsnMEA8Y4">Support server</a> · <a href="privacy.html">Privacy policy</a> · <a href="terms.html">Terms</a></p></div>' + ONLY_YOU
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
      if (IMG[key]) { shot.src = "assets/img/" + IMG[key] + ".webp?v=" + (/arm/.test(IMG[key]) ? 5 : /server/.test(IMG[key]) ? 3 : 2); shot.alt = "What /" + key + " shows"; shot.hidden = false;
        shot.width = SIZE[IMG[key]][0]; shot.height = SIZE[IMG[key]][1]; }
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
