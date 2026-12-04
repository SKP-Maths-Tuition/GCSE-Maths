/* The SKP maths games (https://skp-maths-tuition.github.io/Educational-games/), linked from the topic pages,
   the KS3 and GCSE programme units and the home page. Each game lists the practice skills ("topic:skill") it helps with;
   a unit or topic shows a game when they share a skill or topic. Games open in a new tab on the games site. */
(function () {
  "use strict";
  const BASE = "https://skp-maths-tuition.github.io/Educational-games/";
  const CA = "calculations-and-accuracy", IPR = "integers-powers-and-roots", FDP = "fractions-decimals-and-percentages", SS = "simplifying-and-substituting", FS = "forming-and-solving-equations", SFG = "sequences-functions-and-graphs";
  const k = (t, ...s) => s.map((x) => `${t}:${x}`);
  const LIST = [
    { id: "revision-escape", title: "Revision Escape Room", icon: "🗝️", about: "Mixed revision at easy, medium or hard level", skills: [] },
    { id: "noughts-and-numbers", title: "Noughts and Numbers", icon: "⭕", about: "Mental addition and strategy (1 or 2 players)", skills: k(CA, "fourops", "laws") },
    { id: "prime-defence", title: "Prime Factor Defence", icon: "🏰", about: "Prime factorisation and index notation", skills: k(IPR, "primefactors", "fmp", "multreason", "hcflcm") },
    { id: "fraction-wall", title: "Fraction Wall Race", icon: "🧱", about: "Adding fractions and equivalent fractions", skills: k(FDP, "equivfrac", "simplifyfrac", "fracops", "fracsense") },
    { id: "mixed-number-mountain", title: "Mixed Number Mountain", icon: "⛰️", about: "Mixed numbers and the four operations", skills: k(FDP, "mixednum", "fracsense", "fracdivide") },
    { id: "standard-form-race", title: "Standard Form Space Race", icon: "🚀", about: "Writing and comparing numbers in standard form", skills: k(IPR, "stdform") },
    { id: "standard-form-heist", title: "Standard Form Bank Heist", icon: "💰", about: "Calculating with standard form", skills: k(IPR, "stdcalc") },
    { id: "bracket-factory", title: "Bracket Factory", icon: "🏭", about: "Expanding single brackets and simplifying", skills: k(SS, "expand1", "expandsimp", "collect") },
    { id: "grid-lock", title: "Grid Lock", icon: "🔲", about: "Expanding double brackets with the grid method", skills: k(SS, "expand2", "expandsimp") },
    { id: "equation-escape", title: "Equation Escape Room", icon: "🚪", about: "Solving linear equations", skills: [...k(FS, "solve1", "bothsides", "bothbrackets", "balance")] },
    { id: "elimination-agent", title: "Elimination Agent", icon: "🕵️", about: "Simultaneous equations by elimination", skills: k(FS, "simultaneous") },
    { id: "nth-term-vault", title: "Nth Term Vault", icon: "🔐", about: "Finding and using the nth term", skills: k(SFG, "nthterm") },
    { id: "matchstick-patterns", title: "Matchstick Patterns", icon: "🔥", about: "Sequences from patterns, and why the rule works", skills: k(SFG, "nthterm", "termtoterm") },
    { id: "sequence-sniper", title: "Sequence Sniper", icon: "🎯", about: "Is this number in the sequence?", skills: k(SFG, "arithseq", "nthterm") },
    { id: "laser-battleships", title: "Laser Battleships", icon: "🚢", about: "Gradient and y-intercept, y = mx + c (1 or 2 players)", skills: k(SFG, "gradient", "lineq", "tablevalues") },
    { id: "line-up", title: "Line Up", icon: "✳️", about: "Where two lines cross (2 players)", skills: [...k(SFG, "simgraph"), ...k(FS, "simultaneous")] },
    { id: "parallel-parking", title: "Parallel Parking", icon: "🅿️", about: "Parallel and perpendicular lines", skills: k(SFG, "perpendicular", "lineq") },
  ];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const url = (g) => BASE + g.id + "/";
  // Games that share a skill with the given "topic:skill" keys.
  const forSkills = (keys) => { const set = new Set(keys); return LIST.filter((g) => g.skills.some((s) => set.has(s))); };
  const forTopic = (topicId) => LIST.filter((g) => g.skills.some((s) => s.split(":")[0] === topicId));
  let styled = false;
  function style() {
    if (styled || typeof document === "undefined") return; styled = true;
    const st = document.createElement("style");
    st.textContent = `.skp-games { display: flex; flex-wrap: wrap; gap: 8px; margin: 6px 0 2px; }
      .skp-games a { display: inline-flex; align-items: center; gap: 6px; padding: 7px 12px; border-radius: 999px; border: 2px solid var(--line); text-decoration: none; font-weight: 700; color: inherit; background: var(--card, #fff); }
      .skp-games a:hover, .skp-games a:focus { border-color: var(--blue); }
      .skp-games small { font-weight: 400; color: var(--muted); }`;
    document.head.appendChild(st);
  }
  // A row of game links. o.about: show the one-line description too.
  function strip(games, o = {}) {
    if (!games.length) return "";
    style();
    return `<div class="skp-games">${games.map((g) => `<a href="${url(g)}" target="_blank" rel="noopener" title="${esc(g.about)}">${g.icon} ${esc(g.title)}${o.about ? ` <small>${esc(g.about)}</small>` : ""}</a>`).join("")}</div>`;
  }
  window.SKPGames = { BASE, LIST, url, forSkills, forTopic, strip };
})();
