/* Which skills need a calculator, and which are non-calculator skills.
 * "calc" – only in the Calculator sets (answers need a calculator, e.g. trig, π to 1 d.p., compound interest).
 * "non"  – only in the Non-calculator sets (the skill is the written or mental method, e.g. fractions, surds).
 * Anything not listed appears in both.
 */
window.CALC_TAGS = {
  // Integers, powers and roots
  "integers-powers-and-roots:fmp": "non", "integers-powers-and-roots:primefactors": "non", "integers-powers-and-roots:squares": "non",
  "integers-powers-and-roots:hcflcm": "non", "integers-powers-and-roots:reciprocal": "non", "integers-powers-and-roots:fracindices": "non",
  "integers-powers-and-roots:stdcalc": "non", "integers-powers-and-roots:surds": "non", "integers-powers-and-roots:surdexpand": "non",
  "integers-powers-and-roots:rationalise2": "non",
  // Calculations and accuracy
  "calculations-and-accuracy:fourops": "non", "calculations-and-accuracy:bidmas": "non", "calculations-and-accuracy:changes": "non",
  "calculations-and-accuracy:estimate": "non", "calculations-and-accuracy:calculator": "calc", "calculations-and-accuracy:boundscalc": "calc",
  // Fractions, decimals and percentages
  "fractions-decimals-and-percentages:simplifyfrac": "non", "fractions-decimals-and-percentages:fracof": "non",
  "fractions-decimals-and-percentages:fdpconvert": "non", "fractions-decimals-and-percentages:fracops": "non",
  "fractions-decimals-and-percentages:decimalops": "non", "fractions-decimals-and-percentages:mixednum": "non",
  "fractions-decimals-and-percentages:recurring": "non", "fractions-decimals-and-percentages:reversepc": "calc",
  "fractions-decimals-and-percentages:compound": "calc",
  // Forming and solving equations
  "forming-and-solving-equations:iteration": "calc", "forming-and-solving-equations:quadformula": "calc",
  // Ratio and proportion
  "ratio-and-proportion:bestbuy": "calc", "ratio-and-proportion:exchange": "calc", "ratio-and-proportion:expgrowth": "calc",
  "ratio-and-proportion:growthreverse": "calc",
  // Measures
  "measures:compound": "calc", "measures:avgspeed": "calc", "measures:vtgraph": "calc",
  // Area and perimeter
  "area-and-perimeter:circles": "calc", "area-and-perimeter:sectors": "calc", "area-and-perimeter:problems": "calc",
  // Volume and surface area
  "volume-and-surface-area:cylinder": "calc", "volume-and-surface-area:pyramidsphere": "calc", "volume-and-surface-area:frustum": "calc",
  // Pythagoras and trigonometry
  "pythagoras-and-trigonometry:hyp": "calc", "pythagoras-and-trigonometry:short": "calc", "pythagoras-and-trigonometry:distance": "calc",
  "pythagoras-and-trigonometry:sohcahtoa": "calc", "pythagoras-and-trigonometry:pyth3d": "calc", "pythagoras-and-trigonometry:areaabsinc": "calc",
  "pythagoras-and-trigonometry:sinerule": "calc", "pythagoras-and-trigonometry:cosrule": "calc", "pythagoras-and-trigonometry:exact": "non",
  // Statistics
  "statistical-inquiry:freqmean": "calc", "statistical-inquiry:grouped": "calc",
  "data-and-interpreting-results:freqtable": "calc", "data-and-interpreting-results:groupedmean": "calc",
};
