# Rebuilds shared/catalogue.js (every topic and skill, for the tutor's lesson planner).
# Run from the repo root after adding or renaming skills:  python3 tools/make-catalogue.py
# Needs Playwright + Chrome and a local web server on port 8811 serving this folder.
import json, sys
from playwright.sync_api import sync_playwright
base = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8811"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = b.new_page()
    # The practice pages need a sign-in (shared/gate.js): any tutor key lets the page load locally.
    pg.goto(base + "/privacy/"); pg.evaluate("localStorage.setItem('skp-tutor-password', 'local')")
    pg.goto(base + "/grade-1-2/"); pg.wait_for_timeout(800)
    one = "(t => ({ id: t.id, title: t.title, strand: t.strand || '', skills: t.skills.map(s => ({ id: s.id, name: s.name, grade: s.grade })) }))"
    cat = pg.evaluate("ALL.map(" + one + ")")
    # Topics that aren't in the grade sets (e.g. Arithmetic) come from their own page.
    for extra in ["arithmetic"]:
        pg.goto(base + "/" + extra + "/"); pg.wait_for_timeout(600)
        cat.insert(0, pg.evaluate(one + "(TOPIC)"))
open("shared/catalogue.js", "w").write("/* Every topic and skill (made by tools/make-catalogue.py). Used by the tutor's lesson planner. */\nwindow.SKP_CATALOGUE = " + json.dumps(cat, ensure_ascii=False, separators=(",", ":")) + ";\n")
print(len(cat), "topics", sum(len(t["skills"]) for t in cat), "skills")
