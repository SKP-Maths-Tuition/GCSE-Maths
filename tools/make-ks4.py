# Builds shared/ks4.js (the GCSE / KS4 programme) from tools/ks4-map.json (made by tools/make-ks4-map.py).
# Units follow the SKP medium-term plans (one MTP topic per unit, split by grade band):
# Foundation Y10 grades 1–3, Y11 4–5; Higher Y10 3–5, Y11 6–9; one-year resit grades 2–5.
import json
d = json.load(open("tools/ks4-map.json"))
units = []
for u in d["units"]:
    route, year = u["route"], u["year"]
    group = "Resit year" if route == "Resit" else f"{route} Year {year}"
    track = route
    ideas, seen = [], set()
    for i in u["ideas"]:
        code = i["code"]
        if code in seen: code = i["skills"][0].split(":")[0][:4] + "-" + code
        seen.add(code)
        ideas.append({"code": code, "text": i["text"], "grade": i["grade"], "skills": i["skills"], "coverage": i["coverage"], "ks4": i["ks4"]})
    x = {"id": u["id"], "route": route, "year": year, "term": u["term"], "title": u["title"], "grades": u["grades"], "group": group, "track": track,
         "ready": u["ready"], "readySkills": u["readySkills"], "ideas": ideas}
    if u.get("exam"): x["exam"] = True
    units.append(x)
out = ("/* GCSE (KS4) programme, made by tools/make-ks4.py. Order from the SKP medium-term plans; statements matched to the KS4 national curriculum (2014).\n"
       "   Routes: Foundation (Y10 grades 1–3, Y11 4–5), Higher (Y10 3–5, Y11 6–9), Resit (one year, grades 2–5). Each statement lists the practice skills that cover it. */\n"
       "window.SKP_KS4 = " + json.dumps({"units": units}, ensure_ascii=False, separators=(",", ":")) + ";\n")
open("shared/ks4.js", "w").write(out)
print(len(units), "units,", sum(len(u["ideas"]) for u in units), "statements,", len(out) // 1024, "KB")
