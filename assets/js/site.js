// Raven website: the command samples, the card viewer and the phone menu. The page works without it.
(function () {
  "use strict";

  var card = function (file, w, h, v) { return { src: "assets/img/" + file + ".webp?v=" + (v || 2), w: w, h: h }; };
  var onlyYou = '<p class="dc__only"><svg class="icon" aria-hidden="true"><use href="#i-eye"/></svg>Only you can see this</p>';

  // The bot's commands. card = the picture it answers with, said = a text answer in its own words (sample data).
  var COMMANDS = {
    battle_log: { title: "Your ranked week as a picture", meta: "Every league", card: card("battle_log", 1600, 1210, 6),
      text: "Every attack and defense of the week, your averages against the promotion zone and your most-used army. Buttons open your group standings, your projected finish, the defense report, a detailed log and last week. Without a tag it shows your linked account." },
    profile: { title: "A player on one card", meta: "Any player", card: card("profile", 1600, 1966),
      text: "This week, league history, ranked record and favourite army, plus how upgraded the account is: heroes, pets, equipment, laboratory, buildings and walls. Army history lists every army they used, with a button to copy each." },
    history: { title: "A player's past weeks", meta: "Weekly leagues", card: card("history", 1600, 612),
      text: "League, final rank and trophies of each finished week, and whether they were promoted, demoted or stayed." },
    village: { title: "Add your buildings and walls", meta: "Linked accounts",
      text: "Copy your village data in the game's settings and paste it, or attach it as a file. Your profile card then shows your buildings and walls too.",
      said: "<p>Saved the village of <strong>Raven Demo</strong> (Town Hall 18): Buildings <strong>84%</strong> · Walls <strong>52%</strong>.<br>It's on your <code>/profile</code> card now. Upload again after upgrading to update it.</p>" + onlyYou },
    link: { title: "Your accounts, without typing a tag", meta: "Up to 20 accounts",
      text: "Link your accounts to your Discord user. /battle_log then opens your card right away, with a list to switch between accounts. /unlink removes one.",
      said: "<p>Linked #2PP. You now have 1 linked account(s). Run <code>/battle_log</code> without a tag to see it, and switch with the dropdown.</p>" + onlyYou },
    verify: { title: "Prove an account is yours", meta: "Never asks for a password",
      text: "Enter the API token from the game's settings in a private box. Raven checks it with Supercell once, doesn't save it, and puts a gold tick next to your name on battle logs, your profile and server leaderboards.",
      said: "<p><strong>Raven Demo</strong> (#2PP) is verified as yours.<br>It now has a gold tick on <code>/battle_log</code>, <code>/profile</code> and server leaderboards. <code>/unlink</code> removes it again.</p>" + onlyYou },
    alerts: { title: "A DM when you're attacked", meta: "Linked accounts, off until you turn it on",
      text: "Raven messages you each time someone attacks you in a Legend league: who it was, stars, destruction, trophies, their rank and the army they used, with buttons for their battle log, copying the army and turning it off. Legend I is checked every 15 minutes or so, Legend II and III about hourly.",
      said: "<p>Attack DMs are <strong>on</strong> for <strong>Raven Demo</strong>. Each time you're attacked in a Legend league, Raven DMs you who attacked, their army, the stars and destruction, with a button to their battle log.</p>" + onlyYou },
    leaderboard: { title: "Every Legend league, ranked", meta: "Legend I, II and III", card: card("leaderboard_offense", 1800, 1457, 6),
      text: "By trophies, offense or defense, with each player's clan, for any day of the Legend I season or the last weeks of Legend II and III. Armies shows everyone's main army. Jump to a rank or a player, and hide anyone who had a +40 defense." },
    league_stats: { title: "A whole league at a glance", meta: "Legend I, II and III", card: card("league_stats", 1800, 1180, 6),
      text: "Player numbers, promotion cutoffs across every group, the averages of players who really played their week, the three-star rate for each day and the top strategies." },
    triple_rate: { title: "The 3-star rate, day by day", meta: "Legend I, II and III", card: card("triple_rate", 1800, 1263, 6),
      text: "Legend I across the season, with the top 1,000 next to everyone, and Legend II and III this week against last week. Show my hit rate adds your own line." },
    promotion_chance: { title: "Would these numbers promote?", meta: "Legend II and III", card: card("promotion_chance", 1600, 1143, 7),
      text: "A map of attack and defense trophies: how often players with those numbers were promoted, with your own square marked." },
    demotion_chance: { title: "Are these numbers safe?", meta: "Legend II and III", card: card("demotion_chance", 1600, 1143, 7),
      text: "The same map for demotion: how often players with those attack and defense trophies dropped, with your own square marked." },
    army_stats: { title: "The army meta", meta: "Legend I and II", card: card("army_meta", 1800, 1185, 6),
      text: "Every army type with its share of attacks, three-star rate and number of players, for the time span you pick, most used or best 3-star rate first. Open one for its top players, every version of it and matching YouTube videos, and copy any army into the game." },
    learn: { title: "Videos of an army", meta: "The most used Legend armies", card: card("army_videos", 1800, 1186, 1),
      text: "Pick an army and Raven shows the three YouTube videos whose army is closest to the top players', with how much of it is the same, a button to watch and one to copy the army." },
    server_leaderboard: { title: "Your server's own Legend I board", meta: "Servers, for everyone", card: card("server_leaderboard", 1600, 1122, 6),
      text: "Up to 30 players with their trophies, global rank and today's battles. Anyone can refresh it or open a player's battle log." },
    manage_server_leaderboard: { title: "The admins' panel", meta: "Servers, needs Manage Server",
      text: "Add or remove players, change the title, and pick the channel where the board stays and updates every hour.",
      said: "<p><strong>RAVEN NEST LEADERBOARD</strong> · 3 of 30 players<br>In #legends, updated every hour.<br><code>#2PP</code> Kaito · @kaito_7<br><code>#2PQ</code> Mina · @minasun<br><code>#2PL</code> DarkLord · @dark.lord</p>" +
        '<p class="dc__row" aria-hidden="true"><span class="dc__btn">Add players</span><span class="dc__btn">Remove players</span><span class="dc__btn">Change title</span></p>' + onlyYou },
    help: { title: "Everything, inside Discord", meta: "Anywhere",
      text: "A short guide to every command, with links to add Raven and join the support server.",
      said: '<div class="dc__embed"><b>Start here</b>1. <code>/link</code> your account (tag without the #).<br>2. <code>/battle_log</code>: your week\'s attacks, defenses, army and group standings.<br>3. That\'s it. Legend I, II and III are followed automatically.' +
        '<b>Links</b><a href="https://discord.com/oauth2/authorize?client_id=1508488252687126620">Add Raven</a> · <a href="https://discord.gg/dnsnMEA8Y4">Support server</a> · <a href="privacy.html">Privacy policy</a> · <a href="terms.html">Terms</a></div>' + onlyYou }
  };

  var byId = function (id) { return document.getElementById(id); };

  // ---- commands: a list of tabs on wide screens, a normal select on small ones
  var list = document.querySelector(".cmds__list");
  if (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll("[role=tab]"));
    var select = byId("cmd-pick");

    var show = function (name) {
      var c = COMMANDS[name];
      if (!c) { return; }
      tabs.forEach(function (t) {
        var on = t.dataset.cmd === name;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
      });
      select.value = name;
      byId("cmd").setAttribute("aria-labelledby", "tab-" + name);
      byId("cmd-title").textContent = c.title;
      byId("cmd-text").textContent = c.text;
      byId("cmd-meta").textContent = c.meta;
      byId("cmd-used").textContent = "/" + name;
      byId("cmd-reply").innerHTML = c.said || '<a class="card" href="' + c.card.src + '" data-view><img src="' + c.card.src +
        '" width="' + c.card.w + '" height="' + c.card.h + '" alt="What /' + name + ' shows"></a>';
    };

    list.addEventListener("click", function (e) {
      var t = e.target.closest("[role=tab]");
      if (t) { show(t.dataset.cmd); }
    });
    list.addEventListener("keydown", function (e) {
      var at = tabs.indexOf(document.activeElement);
      var to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (at < 0 || to === undefined) { return; }
      e.preventDefault();
      to = (to + tabs.length) % tabs.length;
      tabs[to].focus();
      show(tabs[to].dataset.cmd);
    });
    select.addEventListener("change", function () { show(select.value); });
    select.value = "battle_log";                        // some browsers keep the last choice after a reload

    // a command named in the text opens its sample
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a[data-cmd]");
      if (a) { show(a.dataset.cmd); }
    });
  }

  // ---- a card in full size (without this script the link opens the picture)
  var viewer = byId("viewer");
  if (viewer && viewer.showModal) {
    var big = byId("viewer-img");
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a[data-view]");
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) { return; }
      e.preventDefault();
      big.src = a.href;
      big.alt = byId("viewer-what").textContent = a.querySelector("img").alt;
      viewer.showModal();
      viewer.querySelector(".viewer__stage").scrollTo(0, 0);
    });
    viewer.addEventListener("click", function (e) {
      if (e.target.closest(".viewer__close") || e.target.classList.contains("viewer__stage")) { viewer.close(); }
    });
    viewer.addEventListener("close", function () { big.removeAttribute("src"); });
  }

  // ---- phone menu: closes after a choice, on Escape and on a tap beside it
  var menu = document.querySelector(".menu");
  if (menu) {
    document.addEventListener("click", function (e) {
      if (menu.open && (!menu.contains(e.target) || e.target.closest("nav a"))) { menu.open = false; }
    });
    menu.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); }
    });
  }
})();

// the demo video (2026-12-21): YouTube (privacy-enhanced) only loads when someone presses play
document.querySelectorAll(".demo[data-yt]").forEach(function (box) {
  var btn = box.querySelector(".demo__play");
  if (!btn) return;
  btn.addEventListener("click", function () {
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + box.dataset.yt + "?autoplay=1&rel=0&modestbranding=1";
    f.title = "Raven demo video";
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    f.allowFullscreen = true;
    box.replaceChildren(f);
  });
});
