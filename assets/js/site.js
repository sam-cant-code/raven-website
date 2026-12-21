// Raven website: the command samples, the card viewer and the phone menu. The page works without it.
(function () {
  "use strict";

  var card = function (file, w, h, v) { return { src: "assets/img/" + file + ".webp?v=" + (v || 2), w: w, h: h }; };
  var onlyYou = '<p class="dc__only"><svg class="icon" aria-hidden="true"><use href="#i-eye"/></svg>Only you can see this</p>';

  // The bot's commands. card = the picture it answers with, said = a text answer in its own words (sample data).
  var COMMANDS = {
    battle_log: { title: "Your ranked week as a picture", meta: "Every league", card: card("battle_log", 1600, 1210),
      text: "Every attack and defense of the week, your averages against the promotion zone and your most-used army. Buttons open your group table, last week and your projected final rank. Without a tag it shows your linked account." },
    profile: { title: "A player on one card", meta: "Any player", card: card("profile", 1600, 1966),
      text: "This week, league history, ranked record and favourite army, plus how upgraded the account is: heroes, pets, equipment, laboratory, buildings and walls." },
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
    leaderboard: { title: "Every Legend league, ranked", meta: "Legend I, II and III", card: card("leaderboard_offense", 1600, 1600),
      text: "By trophies, offense or defense, for any day of the Legend I season or the last weeks of Legend II and III. Jump to a rank or a player, and hide anyone who had a +40 defense." },
    league_stats: { title: "A whole league at a glance", meta: "Legend I, II and III", card: card("league_stats", 1800, 1180),
      text: "Player numbers, promotion cutoffs across every group, the averages of players who really played their week, the three-star rate for each day and the top strategies." },
    promotion_chance: { title: "Would these numbers promote?", meta: "Legend II and III", card: card("promotion_chance", 1600, 1143),
      text: "A map of attack and defense trophies: how often players with those numbers were promoted, with your own square marked." },
    learn: { title: "Videos of any army", meta: "For everyone in the channel", card: card("army_videos", 1800, 1186, 1),
      text: "Start typing an army and pick one. Up to nine YouTube videos, how much of each army is the same as a top player's, and buttons to watch it or copy its army." },
    army_stats: { title: "The army meta", meta: "Legend I, II and III", card: card("army_meta", 1800, 1185, 5),
      text: "Every army type with its share of attacks, three-star rate and number of players. Pick one to see its top players, copy their exact armies and find matching YouTube videos." },
    top_armies: { title: "The best attackers and their armies", meta: "One league, or all of them", card: card("top_armies", 1800, 1189, 5),
      text: "Ten players with the army each one used most, how often it gets three stars, and a button to copy it. You can say which items the army must or must not have." },
    army_builder: { title: "Find the army you have in mind", meta: "Legend I, II and III", card: card("army_builder", 1800, 810, 5),
      text: "Pick what the army must have and what it must not have. Raven shows the best attackers using one like it, with a button to copy each army." },
    server_leaderboard: { title: "Your server's own Legend I board", meta: "Servers, for everyone", card: card("server_leaderboard", 1600, 1122, 3),
      text: "Up to 30 players with their trophies, global rank and today's battles. Anyone can refresh it or open a player's battle log." },
    manage_server_leaderboard: { title: "The admins' panel", meta: "Servers, needs Manage Server",
      text: "Add or remove players, change the title, and pick the channel where the board stays and updates every hour.",
      said: "<p><strong>RAVEN NEST LEADERBOARD</strong> · 3 of 30 players<br>In #legends, updated every hour.<br><code>#2PP</code> Kaito · @kaito_7<br><code>#2PQ</code> Mina · @minasun<br><code>#2PL</code> DarkLord · @dark.lord</p>" +
        '<p class="dc__row" aria-hidden="true"><span class="dc__btn">Add players</span><span class="dc__btn">Remove players</span><span class="dc__btn">Change title</span></p>' + onlyYou },
    help: { title: "Everything, inside Discord", meta: "Anywhere",
      text: "A short guide to every command, with links to add Raven and join the support server.",
      said: '<div class="dc__embed"><b>Start here</b>1. <code>/link</code> your account (tag without the #).<br>2. <code>/battle_log</code>: your week\'s attacks, defenses, army and group table.<br>3. That\'s it. Legend I, II and III are followed automatically.' +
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
      var used = byId("cmd-used");
      used.textContent = "/" + name;
      used.classList.remove("pulse");                    // a short pulse: this is the one you picked
      void used.offsetWidth;
      used.classList.add("pulse");
      byId("cmd-reply").innerHTML = c.said || '<a class="card" href="' + c.card.src + '" data-view><img src="' + c.card.src +
        '" width="' + c.card.w + '" height="' + c.card.h + '" alt="What /' + name + ' shows"></a>';
    };

    list.addEventListener("click", function (e) {
      var t = e.target.closest("[role=tab]");
      if (t) { show(t.dataset.cmd); }
    });
    // the picture is on its way before the click, so the answer is there at once
    var early = function (e) {
      var t = e.target.closest && e.target.closest("[role=tab]"), c = t && COMMANDS[t.dataset.cmd];
      if (c && c.card && !c.ready) { c.ready = new Image(); c.ready.src = c.card.src; }
    };
    list.addEventListener("pointerover", early);
    list.addEventListener("focusin", early);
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
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    var from = null;                                     // the card that grew into the viewer

    // the same picture grows from its place on the page into the viewer, and back. Browsers without view transitions, and
    // people who turned animations off, get the viewer right away
    var grow = function (a, change, opening) {
      var small = a && a.querySelector("img");
      if (!small || !document.startViewTransition || calm.matches) { change(); return; }
      (opening ? small : big).style.viewTransitionName = "card";
      var t = document.startViewTransition(function () {
        small.style.viewTransitionName = big.style.viewTransitionName = "";
        change();
        (opening ? big : small).style.viewTransitionName = "card";
        return opening && big.decode ? big.decode().catch(function () {}) : undefined;
      });
      t.finished.finally(function () { small.style.viewTransitionName = big.style.viewTransitionName = ""; });
    };
    var shut = function () { grow(from, function () { viewer.close(); }, false); };
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a[data-view]");
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) { return; }
      e.preventDefault();
      from = a;
      grow(a, function () {
        big.src = a.href;
        big.alt = byId("viewer-what").textContent = a.querySelector("img").alt;
        viewer.showModal();
        viewer.querySelector(".viewer__stage").scrollTo(0, 0);
      }, true);
    });
    viewer.addEventListener("click", function (e) {
      if (e.target.closest(".viewer__close") || e.target.classList.contains("viewer__stage")) { shut(); }
    });
    viewer.addEventListener("cancel", function (e) { e.preventDefault(); shut(); });      // Escape
    viewer.addEventListener("close", function () { big.removeAttribute("src"); });

    // on a phone the picture gives a little when it's pulled past its edge, and springs back
    var stage = viewer.querySelector(".viewer__stage"), start = null;
    var pull = function (d) { return Math.sign(d) * 90 * (1 - 1 / (Math.abs(d) / 220 + 1)); };      // less and less, 90 px at most
    stage.addEventListener("touchstart", function (e) {
      start = e.touches.length === 1 && !calm.matches ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
      big.style.transition = "none";
    }, { passive: true });
    stage.addEventListener("touchmove", function (e) {
      if (!start) { return; }
      var dx = e.touches[0].clientX - start.x, dy = e.touches[0].clientY - start.y;
      var endX = stage.scrollWidth - stage.clientWidth - 1, endY = stage.scrollHeight - stage.clientHeight - 1;
      var x = (dx > 0 && stage.scrollLeft <= 0) || (dx < 0 && stage.scrollLeft >= endX) ? pull(dx) : 0;
      var y = (dy > 0 && stage.scrollTop <= 0) || (dy < 0 && stage.scrollTop >= endY) ? pull(dy) : 0;
      big.style.transform = x || y ? "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)" : "";
    }, { passive: true });
    ["touchend", "touchcancel"].forEach(function (n) {
      stage.addEventListener(n, function () { start = null; big.style.transition = big.style.transform = ""; }, { passive: true });
    });
  }

  // ---- cards are uncovered from the top, once, as they come into view (those on screen at the start just stand there)
  if (window.IntersectionObserver && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var eye = new IntersectionObserver(function (seen) {
      seen.forEach(function (s) {
        if (!s.isIntersecting) { return; }
        eye.unobserve(s.target);
        s.target.classList.add("is-in");
        setTimeout(function () { s.target.classList.remove("is-covered", "is-in"); }, 700);
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    Array.prototype.forEach.call(document.querySelectorAll("main .card"), function (c) {
      if (c.getBoundingClientRect().top > window.innerHeight && !c.closest("#cmd")) { c.classList.add("is-covered"); eye.observe(c); }
    });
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
