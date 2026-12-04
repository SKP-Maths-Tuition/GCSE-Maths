# Builds shared/ks3.js (the KS3 programme) from tools/ks3-map.json.
# ks3-map.json comes from the DfE/NCETM KS3 non-statutory guidance (Sept 2021, Open Government Licence v3.0),
# with each key idea matched to the site's practice skills.
import json
d = json.load(open("tools/ks3-map.json"))
TERM = {"Autumn": "au", "Spring": "sp", "Summer": "su"}
READY = {
 ("y7-au", 1): ["calculations-and-accuracy:placevalue", "fractions-decimals-and-percentages:orderdec"],
 ("y7-au", 2): ["integers-powers-and-roots:fmp", "integers-powers-and-roots:squares"],
 ("y7-au", 3): ["calculations-and-accuracy:fourops", "calculations-and-accuracy:directed", "calculations-and-accuracy:bidmas"],
 ("y7-au", 4): ["forming-and-solving-equations:machines", "sequences-functions-and-graphs:termtoterm"],
 ("y7-sp", 1): ["sequences-functions-and-graphs:coords"],
 ("y7-sp", 2): ["area-and-perimeter:rectangle", "area-and-perimeter:shapes"],
 ("y7-sp", 3): ["fractions-decimals-and-percentages:equivfrac", "fractions-decimals-and-percentages:simplifyfrac", "fractions-decimals-and-percentages:fdpconvert"],
 ("y7-su", 1): ["fractions-decimals-and-percentages:fracof", "fractions-decimals-and-percentages:percentof", "ratio-and-proportion:simplify"],
 ("y7-su", 2): ["sequences-functions-and-graphs:coords", "transformations:reflectaxes"],
 ("y8-au", 1): ["calculations-and-accuracy:placevalue", "calculations-and-accuracy:rounddp"],
 ("y8-au", 2): ["sequences-functions-and-graphs:termtoterm", "forming-and-solving-equations:form1"],
 ("y8-au", 3): ["sequences-functions-and-graphs:coords", "simplifying-and-substituting:subsimple"],
 ("y8-au", 4): ["simplifying-and-substituting:collect", "simplifying-and-substituting:expand1", "forming-and-solving-equations:machines"],
 ("y8-sp", 1): ["fractions-decimals-and-percentages:fracof", "fractions-decimals-and-percentages:percentof", "ratio-and-proportion:share"],
 ("y8-sp", 2): ["statistical-inquiry:modemedian", "data-and-interpreting-results:barchart"],
 ("y8-sp", 3): ["statistical-inquiry:meanrange", "data-and-interpreting-results:barchart"],
 ("y8-su", 1): ["area-and-perimeter:shapes", "area-and-perimeter:compound", "lines-angles-and-shapes:circleparts"],
 ("y8-su", 2): ["lines-angles-and-shapes:angletypes", "lines-angles-and-shapes:anglefacts"],
 ("y8-su", 3): ["lines-angles-and-shapes:angletypes", "lines-angles-and-shapes:anglefacts"],
 ("y9-au", 1): ["transformations:enlarge1", "integers-powers-and-roots:squares", "ratio-and-proportion:simplify"],
 ("y9-au", 2): ["fractions-decimals-and-percentages:simplifyfrac", "fractions-decimals-and-percentages:fdpconvert"],
 ("y9-sp", 1): ["sequences-functions-and-graphs:termtoterm", "sequences-functions-and-graphs:nthterm"],
 ("y9-sp", 2): ["simplifying-and-substituting:expand1", "simplifying-and-substituting:factorise1", "forming-and-solving-equations:solve1"],
 ("y9-sp", 3): ["ratio-and-proportion:simplify", "pythagoras-and-trigonometry:hyp"],
 ("y9-su", 1): ["calculations-and-accuracy:placevalue", "integers-powers-and-roots:squares"],
 ("y9-su", 2): ["sequences-functions-and-graphs:tablevalues", "sequences-functions-and-graphs:gradient"],
}
units, count = [], {}
for u in d["units"]:
    k = (u["year"], u["term"], u["unit"])
    if any((x["year"], x["term"], x["title"]) == k for x in units): continue
    p = f"y{u['year']}-{TERM[u['term']]}"; count[p] = count.get(p, 0) + 1
    uid = f"{p}-{count[p]}"
    ideas = [{"code": r["code"], "text": r["idea"], "skills": r["skills"], "coverage": {"Covered": "c", "Partly covered": "p", "Needs building": "n"}[r["coverage"]]}
             for r in d["rows"] if (r["year"], r["term"], r["unit"]) == k]
    ready = [r["y6"] for r in d["ready"] if (r["year"], r["term"], r["unit"]) == k]
    units.append({"id": uid, "year": u["year"], "term": u["term"], "title": u["unit"], "ready": ready, "readySkills": READY[(p, count[p])], "ideas": ideas})
out = "/* KS3 programme (Years 7–9), made by tools/make-ks3.py from the DfE/NCETM KS3 non-statutory guidance (2021).\n   Each key idea lists the practice skills (\"topic:skill\") that cover it; coverage c = covered, p = partly, n = not yet. */\nwindow.SKP_KS3 = " + json.dumps({"units": units}, ensure_ascii=False, separators=(",", ":")) + ";\n"
open("shared/ks3.js", "w").write(out)
print(len(units), "units,", sum(len(u["ideas"]) for u in units), "ideas,", len(out) // 1024, "KB")
