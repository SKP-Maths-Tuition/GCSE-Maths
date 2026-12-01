# GCSE Maths practice – SKP Maths Tuition

Topic-by-topic practice question generators. Every attempt has new questions. Students see whether they were right after each question, with a worked method. At the end they email their results to their tutor (simon@skpmaths.com), so lessons can focus on the skills they need.

Live site (once GitHub Pages is on): https://skp-maths-tuition.github.io/GCSE-Maths/

## Topics

| Topic | Foundation (grades 1–5) | Higher (grades 3–9) |
|---|---|---|
| [Ratio and proportion](ratio-and-proportion/) | 11 skills | 12 skills |

### Ratio and proportion skills

| Grade | Skill | Tier |
|---|---|---|
| 1 | Simplifying ratios (including mixed units and three-part ratios) | F |
| 2 | Unitary method | F |
| 2 | Recipes | F |
| 2 | Best buys | F |
| 3 | Sharing in a ratio | F, H |
| 3 | Ratios and fractions | F, H |
| 3 | Exchange rates (both directions) | F, H |
| 4 | Ratio problems from one part, the total or the difference | F, H |
| 4 | Recognising direct and inverse proportion (graphs and tables) | F, H |
| 4 | Inverse proportion problems | F, H |
| 5 | Direct and inverse proportion with algebra | F, H |
| 6 | Proportion with squares, cubes and roots | H |
| 6 | Exponential growth and decay | H |
| 7 | Combining ratios | H |
| 8 | Reverse and iterative growth problems | H |
| 9 | Ratio problems where the amounts change | H |

**Full practice** gives 2 questions per skill; **Quick check** gives 1.

## Sending a student a link

Use **For tutors: make a link for a student** on the home page, or add these to a topic's address:

- `?tier=foundation` or `?tier=higher` locks the tier
- `&name=Sapphire` fills in the name
- `&length=quick` or `&length=full` sets the length

Example: `https://skp-maths-tuition.github.io/GCSE-Maths/ratio-and-proportion/?tier=higher&name=Sapphire`

## Reports

The student's email contains a score, the skills sorted into **Focus on this** (no correct answers), **Needs practice** and **Secure**, and a link to a full report. The report page rebuilds every question the student saw, with their answer, the correct answer and the method. It can be printed or saved as a PDF. Nothing is stored on a server: the results are all inside the link.

Progress is saved on the student's device, so they can stop and carry on later.

## How it works

- `shared/engine.js`: the quiz, answer checking, reports and email. The tutor email address is set at the top (`TUTOR_EMAIL`).
- `shared/style.css`: SKP brand colours on a calm cream background with a clear font, designed to be dyslexia friendly.
- `<topic>/questions.js`: the question makers for one topic. Each skill has a grade, the tiers it appears in and a `gen` function that makes one question with its answer and method.
- `<topic>/index.html` and `<topic>/report.html`: the student page and the tutor report page.

To add a topic, copy the `ratio-and-proportion` folder, rewrite `questions.js`, and add a card to the home page and a row to the table above.
