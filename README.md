# GCSE Maths practice – SKP Maths Tuition

Topic-by-topic practice question generators, built from the SKP medium-term plans. Every attempt has new questions. Students see whether they were right after each question, with a worked method. When they finish, their results are saved for the tutor portal (or emailed to simon@skpmaths.com as a backup), so lessons can focus on the skills they need.

Live site: https://skp-maths-tuition.github.io/GCSE-Maths/

**Tiers:** Foundation covers the skills at grades 1–5 and Higher covers grades 3–9. Each skill has a grade from the plan, so the tier is worked out automatically. **Full practice** gives 2 questions per skill and **Quick check** gives 1.

## Student pages, PINs and tasks

**In the tutor portal** (open **👥 Students, links and tasks**):
- **Add a student:** type a first name and tap **Create link**. Send the student their private link (`…/me/?s=…`).
- **Your students:** copy any student's link again, see whether they've set a PIN, **Reset PIN** (if they forget it) or **Remove…** them, choosing **Remove, keep results** or **Remove and delete all results** (their tasks are always deleted). Reset and deleting need two taps.
- **Delete results:** when you pick any student in the portal (including students without an account), **🗑 Delete all [name]'s results** removes them from the sheet.
- **Set a task:** choose the student, any topic, grade set or tier set, the tier (topics only), the length, an optional due date and a note. The portal shows when each task is done, with the score.

**For the student:** the first time they open their link they choose a 4–6 digit PIN. After that, the link asks for their PIN ("Remember me on this device" is ticked by default; untick it on shared computers). Their page shows:
- **📌 Tasks from your tutor**, with Start buttons, due dates and ✓ when done
- **🎯 What to do next:** their weakest skills (lowest grade first) with links to lessons and practice
- **📈 My practice:** every attempt and score, by topic
- **🧭 Choose your own practice:** the whole site. While they're signed in, everything they do is saved to their page, and a "Signed in as …" bar shows at the top.

**Security:** a student needs both their private link and their PIN. PINs are scrambled (salted SHA-256) before they're stored, so they never appear in the sheet. Five wrong PINs lock the account for 15 minutes. Results only count towards a student's account if their sign-in is valid. Only first names are stored.

The Google script stores students in a **Students** tab and tasks in a **Tasks** tab (created automatically). After changing the script: **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**.

## Guided lessons ("Learn this skill step by step")

When a student finishes a practice, every skill marked **Focus on this** or **Needs practice** gets a **📘 Learn this skill step by step** link (on the results screen and in the tutor report), for topics that have lessons. Each lesson has three stages:

1. **Watch it:** the key idea, then a worked example revealed one step at a time.
2. **Do it together:** a fresh question where the student completes each step. They get a hint after a wrong try and see the step after two. The first step is done for them, so the help fades. Grade 1–3 skills start with tap-to-choose answers and higher grades with typing; the student can switch either way.
3. **On your own:** two fresh practice questions. The result is sent to the tutor portal as "Guided practice".

Every step has a 🔊 **read aloud** button. The site automatically picks the most natural English voice on the device (Premium, Enhanced or Natural voices first, UK English preferred), and a **Reading voice** panel lets students choose a voice and speed, which is remembered.

Lessons so far: Ratio and proportion, Simplifying and substituting, Forming and solving equations, Inequalities, and Sequences, functions and graphs (67 skills). They live in each topic's `lessons.js`, run on `learn.html`, and the engine is `shared/learn.js`. To switch links on for a new topic, add it to `LESSON_TOPICS` in `shared/config.js`.

## Light and dark mode

Every page has a 🌙 / ☀️ switch in the top-right corner. It follows the device's own setting until the student chooses, then remembers their choice (`shared/theme.js`). Diagrams and the logo stay on white so they're always clear.

## Practise by tier

Four mixed-topic sets covering a whole tier, split by calculator use:

| Set | Grades | Calculator |
|---|---|---|
| [Foundation: non-calculator](foundation-non-calculator/) | 1–5 | No |
| [Foundation: calculator](foundation-calculator/) | 1–5 | Yes |
| [Higher: non-calculator](higher-non-calculator/) | 3–9 | No |
| [Higher: calculator](higher-calculator/) | 3–9 | Yes |

Lengths: **Quick check** (15), **Standard** (30) or **Long** (50) questions, spread across the topics. Skills that need a calculator (for example trigonometry, π to 1 d.p. and compound interest) only appear in the calculator sets; skills that are about written or mental methods (for example fractions, surds and estimating) only appear in the non-calculator sets; everything else can appear in both. The tags are in `shared/calculator.js`.

> **Disclaimer:** all the practice on this site is skills-focused: each question checks one skill. It does not reflect a typical GCSE exam paper, which mixes skills together and includes multi-step problems, worded questions and marks for method and reasoning. The disclaimer is shown on the home page and at the start of every tier and grade set.

## Practise by grade

Mixed-topic sets that pull every skill at two neighbouring grades from all the topics. Grade 2 skills appear in both the Grade 1–2 and Grade 2–3 sets, and so on.

- **Quick check:** 15 questions, spread across as many topics as possible
- **Standard:** 30 questions (only for sets with more than 30 skills)
- **Full practice:** one question on every skill in the set

| Set | Skills | Topics |
|---|---|---|
| [Grade 1–2](grade-1-2/) | 49 | 15 |
| [Grade 2–3](grade-2-3/) | 57 | 16 |
| [Grade 3–4](grade-3-4/) | 63 | 17 |
| [Grade 4–5](grade-4-5/) | 64 | 17 |
| [Grade 5–6](grade-5-6/) | 50 | 17 |
| [Grade 6–7](grade-6-7/) | 35 | 15 |
| [Grade 7–8](grade-7-8/) | 29 | 13 |
| [Grade 8–9](grade-8-9/) | 16 | 11 |

Results show each skill with the topic it comes from, so you can see which medium-term plan to go back to.

## Topics

| Topic | Strand | Foundation skills | Higher skills |
|---|---|---|---|
| [Integers, powers and roots](integers-powers-and-roots/) | Number | 10 | 10 |
| [Calculations and accuracy](calculations-and-accuracy/) | Number | 12 | 7 |
| [Fractions, decimals and percentages](fractions-decimals-and-percentages/) | Number | 14 | 9 |
| [Simplifying and substituting](simplifying-and-substituting/) | Algebra | 8 | 10 |
| [Forming and solving equations](forming-and-solving-equations/) | Algebra | 10 | 13 |
| [Inequalities](inequalities/) | Algebra | 4 | 6 |
| [Sequences, functions and graphs](sequences-functions-and-graphs/) | Algebra | 11 | 12 |
| [Ratio and proportion](ratio-and-proportion/) | Ratio and proportion | 11 | 12 |
| [Measures](measures/) | Geometry and measures | 8 | 8 |
| [Area and perimeter](area-and-perimeter/) | Geometry and measures | 6 | 4 |
| [Volume and surface area](volume-and-surface-area/) | Geometry and measures | 6 | 6 |
| [Lines, angles and shapes](lines-angles-and-shapes/) | Geometry and measures | 7 | 8 |
| [Transformations](transformations/) | Geometry and measures | 8 | 10 |
| [Pythagoras' theorem and trigonometry](pythagoras-and-trigonometry/) | Geometry and measures | 5 | 10 |
| [Probability](probability/) | Probability | 10 | 7 |
| [Statistical inquiry](statistical-inquiry/) | Statistics | 7 | 7 |
| [Data and interpreting results](data-and-interpreting-results/) | Statistics | 7 | 7 |

<details><summary><strong>Integers, powers and roots</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 1 | Factors, multiples and primes |
| 1 | Products of prime factors |
| 1 | Squares, cubes and roots |
| 2 | HCF and LCM |
| 3 | Index laws (multiply and divide) |
| 3 | Reciprocals |
| 4 | Powers of powers and negative indices |
| 4 | Converting to and from standard form |
| 5 | Fractional indices |
| 5 | Calculating with standard form |
| 6 | Simplifying surds |
| 7 | Expanding surds and rationalising |
| 8 | Rationalising harder denominators |
| 8 | Algebraic proof of number facts |

</details>

<details><summary><strong>Calculations and accuracy</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 1 | Written methods: +, −, ×, ÷ |
| 1 | Negative numbers |
| 1 | Place value |
| 2 | Order of operations (BIDMAS) |
| 2 | Money problems |
| 2 | Rounding to decimal places |
| 3 | Rounding to significant figures |
| 3 | Using one calculation to find another |
| 3 | Using a calculator |
| 4 | Estimating |
| 4 | Upper and lower bounds |
| 5 | Error intervals |
| 6 | Bounds in calculations |

</details>

<details><summary><strong>Fractions, decimals and percentages</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 1 | Equivalent fractions |
| 1 | Simplifying fractions |
| 1 | Ordering decimals |
| 2 | Fractions of amounts |
| 2 | Converting fractions, decimals and percentages |
| 2 | Percentages of amounts |
| 3 | Adding, subtracting, multiplying and dividing fractions |
| 3 | Multiplying and dividing decimals |
| 3 | Percentage increase and decrease |
| 3 | Comparing fractions, decimals and percentages |
| 4 | Percentage change |
| 4 | Calculating with mixed numbers |
| 5 | Reverse percentages |
| 5 | Compound interest and depreciation |
| 6 | Recurring decimals and fractions |

</details>

<details><summary><strong>Simplifying and substituting</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 2 | Collecting like terms |
| 2 | Substituting into simple expressions |
| 3 | Expanding single brackets |
| 3 | Substituting into formulae |
| 4 | Factorising into a single bracket |
| 4 | Expanding double brackets |
| 4 | Equations, expressions, formulae and identities |
| 5 | Factorising quadratics and the difference of two squares |
| 6 | Factorising quadratics where a > 1 |
| 7 | Simplifying algebraic fractions |
| 8 | Expanding three brackets |
| 9 | Composite and inverse functions |

</details>

<details><summary><strong>Forming and solving equations</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 1 | Function machines |
| 2 | Solving one- and two-step equations |
| 2 | Writing expressions and formulae from words |
| 3 | Unknowns on both sides and brackets |
| 3 | Forming and solving equations from shapes and words |
| 4 | Equations with brackets on both sides |
| 4 | Rearranging formulae |
| 5 | Solving quadratics by factorising |
| 5 | Simultaneous equations |
| 5 | Rearranging harder formulae |
| 6 | Iteration |
| 6 | Quadratics with a > 1 and the quadratic formula |
| 7 | Equations with x in the denominator |
| 7 | Completing the square |
| 8 | Fractional quadratics and non-linear simultaneous equations |
| 9 | Turning points by completing the square |

</details>

<details><summary><strong>Inequalities</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 2 | Inequality symbols |
| 3 | Inequalities on a number line |
| 4 | Solving linear inequalities |
| 5 | Inequalities with unknowns on both sides |
| 6 | Inequalities on a graph |
| 7 | Regions satisfying several inequalities |
| 8 | Quadratic inequalities |

</details>

<details><summary><strong>Sequences, functions and graphs</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 1 | Term-to-term rules |
| 1 | Coordinates in four quadrants |
| 2 | Lines like x = 3 and y = −2 |
| 2 | nth term of a linear sequence |
| 3 | Tables of values for straight lines |
| 3 | Gradient of a straight line |
| 4 | Solving simultaneous equations with graphs |
| 4 | Special sequences (square, cube, triangular, Fibonacci) |
| 5 | Equations of lines and parallel lines |
| 5 | Geometric and quadratic sequences |
| 5 | Recognising graph shapes |
| 6 | Perpendicular lines |
| 7 | Transformations of graphs |
| 7 | Turning points of quadratics |
| 8 | Equation of a circle and quadratic nth term |
| 9 | Tangents to circles and area under graphs |

</details>

<details><summary><strong>Ratio and proportion</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 1 | Simplifying ratios |
| 2 | Unitary method (find one first) |
| 2 | Recipes |
| 2 | Best buys |
| 3 | Sharing in a ratio |
| 3 | Ratios and fractions |
| 3 | Exchange rates |
| 4 | Ratio problems from one part |
| 4 | Recognising direct and inverse proportion |
| 4 | Inverse proportion problems |
| 5 | Direct and inverse proportion with algebra |
| 6 | Proportion with squares, cubes and roots |
| 6 | Exponential growth and decay |
| 7 | Combining ratios |
| 8 | Reverse and iterative growth problems |
| 9 | Ratio problems where the amounts change |

</details>

<details><summary><strong>Measures</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 1 | Reading scales |
| 1 | Reading timetables |
| 2 | Converting metric units |
| 3 | Speed, distance and time |
| 4 | Compound measures: speed and density |
| 4 | Distance–time graphs |
| 5 | Missing lengths in similar shapes |
| 5 | Average speed over a whole journey |
| 6 | Area and volume of similar shapes |
| 7 | Velocity–time graphs: acceleration |
| 8 | Distance from the area under a velocity–time graph |

</details>

<details><summary><strong>Area and perimeter</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 1 | Area and perimeter of rectangles and squares |
| 2 | Area of triangles, parallelograms, trapezia and kites |
| 3 | Compound shapes |
| 4 | Area and circumference of circles |
| 5 | Arcs and sectors |
| 5 | Area and perimeter problems |

</details>

<details><summary><strong>Volume and surface area</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 3 | Volume and surface area of cuboids |
| 4 | Triangular prisms |
| 4 | Cylinders |
| 5 | Pyramids, cones and spheres |
| 5 | Frustums |
| 5 | Volume problems |

</details>

<details><summary><strong>Lines, angles and shapes</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 1 | Types of angles and triangles |
| 2 | Angles on a line, around a point and in a triangle |
| 3 | Angles in parallel lines |
| 3 | Angle problems with triangles |
| 4 | Interior and exterior angles of polygons |
| 4 | Parts of a circle |
| 5 | Congruence and similarity |
| 6 | Tangents and radii |
| 7 | Circle theorems |
| 8 | Geometric proof |

</details>

<details><summary><strong>Transformations</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 1 | Lines of symmetry and rotational symmetry |
| 2 | Scale factors of enlargements |
| 3 | Reflecting in the axes |
| 3 | Enlarging by a positive scale factor |
| 4 | Reflecting in lines like x = 2 and y = −1 |
| 4 | Rotating about the origin |
| 4 | Enlarging from a given centre |
| 5 | Translations, reflections in y = ±x, and rotations about any point |
| 6 | Fractional and negative scale factors |
| 7 | Combined transformations |
| 7 | Adding, subtracting and multiplying vectors |
| 8 | Parallel vectors |

</details>

<details><summary><strong>Pythagoras' theorem and trigonometry</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 4 | Pythagoras: finding the hypotenuse |
| 4 | Pythagoras: finding a shorter side |
| 5 | Pythagoras: distances and real problems |
| 5 | Trigonometry (SOH CAH TOA) |
| 5 | Exact trigonometric values |
| 6 | 3D Pythagoras and angles with planes |
| 6 | Area = ½ab sin C |
| 7 | The sine rule |
| 7 | The cosine rule |
| 8 | Choosing the rule, and trig graphs |

</details>

<details><summary><strong>Probability</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 1 | The language and scale of probability |
| 1 | Listing outcomes |
| 2 | Probability as a fraction |
| 2 | Probabilities that add up to 1 |
| 2 | Two-way tables |
| 3 | Relative frequency and expected outcomes |
| 3 | Sample space diagrams |
| 4 | Comparing experiments and fairness |
| 5 | Tree diagrams: independent events |
| 5 | Venn diagrams |
| 6 | Tree diagrams: dependent events (without replacement) |
| 7 | Conditional probability |

</details>

<details><summary><strong>Statistical inquiry</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 1 | Mode and median |
| 2 | Mean, range and median of an even set |
| 3 | Comparing distributions |
| 4 | Types of data, sampling and questionnaires |
| 5 | Mean from a frequency table |
| 5 | Stratified sampling |
| 5 | Time series graphs |
| 6 | Estimating the mean from grouped data |
| 7 | Capture–recapture |

</details>

<details><summary><strong>Data and interpreting results</strong>: skills by grade</summary>

| Grade | Skill |
|---|---|
| 1 | Pictograms and tally charts |
| 1 | Stem and leaf diagrams |
| 2 | Bar charts |
| 3 | Pie charts |
| 3 | Scatter graphs and correlation |
| 4 | Lines of best fit |
| 5 | Mean from a frequency table |
| 6 | Estimating the mean from grouped data |
| 7 | Cumulative frequency and box plots |
| 8 | Histograms and moving averages |

</details>

## Sending a student a link

Use **For tutors: make a link for a student** on the home page, or add these to a topic's address:

- `?tier=foundation` or `?tier=higher` locks the tier
- `&name=Sapphire` fills in the name
- `&length=quick`, `&length=standard`, `&length=long` (tier sets) or `&length=full` sets the length

Example: `https://skp-maths-tuition.github.io/GCSE-Maths/ratio-and-proportion/?tier=higher&name=Sapphire`

## Reports

The student's email contains a score, the skills sorted into **Focus on this** (no correct answers), **Needs practice** and **Secure**, and a link to a full report. The report page rebuilds every question the student saw, with their answer, the correct answer and the method. It can be printed or saved as a PDF. Nothing is stored on a server: the results are all inside the link.

Progress is saved on the student's device, so they can stop and carry on later.

## Tutor portal

[tutor/](tutor/) shows every student's results. Pick a student to see:

- **Plan next**: skills to focus on (lowest grade first), skills to practise and secure skills, with a button to copy the plan
- their latest score on every skill, with whether it went up or down since last time
- every attempt, with a link to the full report

Results are saved automatically when a student finishes. They go to a private Google Sheet through a small Google Apps Script ([tutor/google-apps-script.js](tutor/google-apps-script.js)). Students can only add results; reading them needs the portal password, which is set in the script (never in this repository). To connect it, put the script's web app address in `shared/config.js` as `RESULTS_URL`. Until then, students use the email button, and `tutor/?demo` shows the portal with example data.

## How it works

- `shared/config.js`: the tutor email address and the results store address.
- `shared/engine.js`: the quiz, answer checking (numbers, fractions, ratios, algebra, inequalities, coordinates, lists, standard form and surds), reports, automatic sending and email.
- `shared/diagrams.js`: grids, graphs, triangles, shapes, parallel lines, charts and number lines.
- `shared/style.css`: SKP brand colours on a calm cream background with a clear font, designed to be dyslexia friendly.
- `<topic>/questions.js`: the question makers for one topic. Each skill has a grade and a `gen` function that makes one question with its answer and worked method.
- `<topic>/index.html` and `<topic>/report.html`: the student page and the tutor report page.

To add a topic, copy the `ratio-and-proportion` folder, rewrite `questions.js`, and add a card to the home page and a row to the table above.

## Whiteboard

`whiteboard/` is a whiteboard for lessons (in person, or shared on Zoom/Teams). Open it from the tutor portal or the link at the bottom of the home page.

- **Apple Pencil:** lines get thicker the harder you press. Once the Pencil is used, only the Pencil draws, so your hand can rest on the screen. Turn on **✋ Finger** to draw with a finger too.
- **Tools:** pen, highlighter, straight line, rubber (rubs out whole lines), 8 colours, 3 sizes, undo/redo (⌘Z / ⇧⌘Z on a Mac).
- **Backgrounds:** plain, squared, dotted, lined, graph paper, or coordinate axes (−10 to 10 or −15 to 15).
- **📷** adds a picture or screenshot (for example a question) to write over.
- **📐 Maths** menu:
  - **Ruler** (in cm, matching the squared paper): drag with a finger, turn with ⟳ or two fingers (snaps to every 15°, angle shown while turning). Draw along the top edge with the Pencil for a perfectly straight line.
  - **Protractor** (two scales, 0–180°): drag with a finger or ✥, turn with ⟳ or two fingers.
  - **Calculator**: scientific, in degrees (sin/cos/tan and inverses, √, ∛, x², xʸ, x⁻¹, π, ×10ˣ, brackets, Ans, S⇔D for fractions). Drag it by its top bar; works with the keyboard on a Mac.
  - **2D shapes** (16) and **3D shapes** (9, hidden edges dashed). They're added in the chosen colour and thickness.
- **👆 Move**: tap anything (a shape, line, writing or picture) to move it, resize it (corner square), turn it (⟳, snaps to 15°), copy it (⧉) or delete it (✕ or the Delete key).
- **Pages:** add as many as you need. The board is kept on the device until you start a new one.
- **💾 Save:** this page as a picture, or all pages as a PDF.
- **📤 Send to a student's page** (in the 💾 menu): saves the pages with writing on them to the student's page under **📝 Notes from your lessons**, where they can open them or save them as a PDF. You need to have signed in to the tutor portal on the same device. The pictures are kept privately in a **SKP whiteboard notes** folder in your Google Drive; students can only open their own notes (signed in with their PIN). In the portal, each student's notes are listed with Open and Delete. **Remove and delete all results** also deletes their notes.
- Tip: in Safari, Share → **Add to Home Screen** opens it full screen like an app.

## Working out (students)

Every practice question, and the "Do it together" and "On your own" parts of guided lessons, has a **✏️ Working out** button. It opens a small squared whiteboard under the question for students on a tablet or touchscreen (finger, stylus or Apple Pencil; once a pen is used, a resting hand doesn't draw). It has three pen colours, a rubber, undo, clear and a Bigger/Smaller size. If a student opens it, it stays open for the next questions; students who use paper can just ignore it. Working out is saved with the practice, so it's still there after **Carry on**. For **signed-in** students, unfinished practice (answers and working out) is also saved online after each answer, so they can start on a laptop and carry on on a tablet: opening the same practice on the other device (signed in) offers **Carry on**, and their page lists it under **⏸ Not finished yet**. It's removed once the results are sent or they start again. When a **signed-in** student finishes, the pictures of their working out are sent with their results (kept privately in the **SKP whiteboard notes** folder in your Google Drive). In the tutor portal, an attempt with working out shows **✏️ Working out (n)**; each picture is labelled with its question. Deleting a student's results also deletes their working out. Students who aren't signed in keep their working out on their device only. (Guided lessons' working out isn't sent.)

## Lesson planner (tutor portal)

Choose a student (with a personal link) in the portal to see **🗓 Lesson planner**:

- **＋ Add sessions**: one date (and time), or a run of weekly sessions.
- **✨ Suggest a plan**: fills the empty spaces in upcoming sessions (1–4 skills each) from the student's results – skills to focus on first, lowest grade first, keeping skills from the same topic together – then skills to practise. It never changes skills you've chosen.
- **＋ Add skills** on a session: tick from the suggestions, or pick any skill from any topic (each shows the student's latest result).
- **Lesson focus** (a line at the top of each session) and notes per session, both saved as you type, **Taught** tick (taught sessions in the past move to "Past sessions"), delete.
- **📌 Set follow-up practice**: sets a quick-check task for each topic in that session, due the next session.
- **📋 Copy plan** copies the whole plan as text.

Plans are saved in the **Plans** tab of the Google Sheet. `shared/catalogue.js` (every topic and skill) is made by `tools/make-catalogue.py`; run it again after adding skills.

## Student sign-in page

`signin/` (which opens `me/`) lets students sign in **without their link**, using their **first name, password and PIN**. Students choose the password and PIN when they first open their personal link (existing students who only have a PIN are asked to choose a password on their page). Personal links still work with just the PIN. Student names must be different from each other (the portal won't add a second "Sophie"; use "Sophie P"). 5 wrong tries locks sign-in for 15 minutes. **Reset PIN & password** in the portal clears both, and the student sets them up again with their link.

## Only students with an account

Every practice page (home, topics, grade and tier sets, lessons and reports) loads `shared/gate.js` first. If nobody is signed in on that device, it sends them to the sign-in page (`me/?next=…`) and back to the page afterwards. Every 10 minutes it also checks the sign-in is still valid, so a removed student or reset PIN signs them out. The tutor's own device (signed in to the portal) can always open the pages. The privacy page, sign-in page, tutor portal and whiteboard aren't locked.

This is a lock on the website, not on the files: GitHub Pages hosts them publicly, so someone technical could still read the question code. Keeping the files themselves private needs different hosting.

### Temporary sign-in

In the portal, **🔑 Temporary sign-in** next to a student makes a temporary password (like `tiger-cloud-82`), plus a temporary PIN if they haven't set one up (or if you tick the box). Copy the message and send it. The student signs in on the sign-in page and has to choose their own password (and PIN) before they can do anything else. They can't reuse the temporary ones, and the temporary sign-in stops working after 14 days. Nothing they've already done is lost.

## KS3 programme (Years 7–9)

`ks3/` follows the DfE/NCETM Key Stage 3 non-statutory guidance (2021): 26 units across Years 7, 8 and 9 (by term), 214 key ideas.

- `tools/ks3-map.json` is the map of every key idea to the site's practice skills (the same as the "KS3 programme map" spreadsheet). `python3 tools/make-ks3.py` turns it into `shared/ks3.js`. Edit the map (or `READY` in the script, the skills each unit's Ready? check uses) and run it again.
- Each unit has a **Ready?** check (what they should know first: Year 6 / KS2 for Year 7, earlier KS3 units after that), practice for each **key idea** (about 6 questions) and an **end-of-unit check** (2 questions a skill). Key ideas with no practice yet say "We'll cover this in lessons".
- `ks3/` with no settings shows the whole programme. `ks3/?unit=y7-au-1&mode=ready|check|idea&code=1.1.1.2` runs a practice. Results go to the tutor like any other practice.
- In the tutor portal, **📚 KS3 programme** sets a student's current unit (or **Move on to …**). Their page then shows **📚 My KS3 programme**: the current unit with ✅ secure / 🟡 working on it / ⚪ not started for each key idea (from their latest results), what's next, and the rest of their year. Saved in the **Programme** column of the Students sheet.
- KS3 gap question sets (every key idea now has practice): **Laws of arithmetic** and **Rounding errors** (calculations-and-accuracy), **A number between two numbers** (fractions-decimals-and-percentages), **Multipliers** and **Double number lines and scaling diagrams** (ratio-and-proportion), **Equations with the same solution** (forming-and-solving-equations), **How averages change** and **Choosing averages and charts** (statistical-inquiry), **Constructions and loci** (lines-angles-and-shapes, with construction diagrams), **Trigonometry and the unit circle** (pythagoras-and-trigonometry) and **Writing a number in different forms** (integers-powers-and-roots). They are left out of the GCSE "I can" statements (KS3_ONLY in tools/make-ks4-map.py).
- KS3 "partly covered" ideas, now all covered: **Decimal place value and measures**, **Multiplying and dividing with multiples of 10**, **Sensible accuracy, estimates and checking** (calculations-and-accuracy), **Multiples, divisibility and index notation** (integers-powers-and-roots), **Understanding fractions**, **Dividing with fractions and reverse fractions**, **One number as a percentage of another** (fractions-decimals-and-percentages), **Ratio tables**, **Perimeter of polygons**, **Algebraic notation and vocabulary**, **Expanding and simplifying**, **Equations: balancing and checking solutions**, **Writing a relationship in different ways**, **Coordinate problems**, **Arithmetic sequences**, **Real-life graphs**, **Translations and what transformations change**, **Constructing charts from data**, **Geometric reasoning** and **Listing outcomes for three or more events**. All 214 KS3 key ideas now have practice.

## GCSE programme (KS4: Years 10–11 and resits)

`ks4/` is the GCSE course in the order of the SKP medium-term plans (one MTP topic per unit, split by grade band), with each "I can" statement matched to the KS4 national curriculum (2014). 76 units, 434 statements, three routes:

- **Foundation**: Year 10 grades 1–3, Year 11 grades 4–5. **Higher**: Year 10 grades 3–5, Year 11 grades 6–9. **Resit**: one year, grades 2–5, in 10 merged units.
- Each term order: Autumn number and algebra, Spring graphs, ratio, measures and shape, Summer transformations, trigonometry, probability and statistics. Year 11 and the resit year end with **Exam practice** (tier papers and grade sets).
- Each unit has a **Ready?** check (the same topic's lower-grade skills), practice for each **"I can" statement** and an **end-of-unit check**. Every statement now has practice. Added for KS4: **Bearings** (lines-angles-and-shapes), **Plans and elevations** (volume-and-surface-area, with isometric cube drawings), **Exact answers in terms of π** (area-and-perimeter) **Estimating powers and roots** (integers-powers-and-roots), **Truncating** (calculations-and-accuracy), **Set notation for inequalities** (inequalities; answers like {x : x > 3} are accepted, and a plain inequality gets a nudge to use set notation) **Pressure and rates of pay** (measures), **The product rule for counting** (probability), **Exponential and trigonometric graphs** and **Average and instantaneous rates of change** (sequences-functions-and-graphs, with a new trig graph diagram) and **Solving quadratics using a graph** (forming-and-solving-equations).
- `tools/make-ks4-map.py` (with `tools/ks4-statements.py`) builds `tools/ks4-map.json` (the "KS4 programme map" spreadsheet); `python3 tools/make-ks4.py` turns it into `shared/ks4.js`.
- `ks4/?route=Foundation|Higher|Resit` shows a route; `ks4/?unit=f10-au-1&mode=ready|check|idea&code=squares` runs a practice.
- `shared/programmes.js` runs both KS3 and GCSE programmes (window.KS3, window.KS4). In the tutor portal, the **📚 Programme** card puts a student on any KS3 or GCSE unit; their page and their parent's page show it.

## Maths games

`shared/games.js` lists the SKP maths games (the separate Educational-games site) with the practice skills each one helps with. Topic pages show **🎮 Games on this topic**, each KS3 and GCSE unit (on the programme pages and the student's page) shows **🎮 Games for this unit**, and the home page has a **🎮 Maths games** section. Games open in a new tab on the games site; scores aren't recorded here. To add a game, add it to the list in `shared/games.js` with its folder name and skills.

## Work in progress

Signed-in students' unfinished practice is saved after every answer (the Progress sheet). The tutor portal shows it as **⏳ In progress** on tasks (Tasks tab and the student's tasks) and in a **⏳ Started but not finished** card on the student's results, with **See answers so far**: a report link showing just the questions answered so far. The student's page has a **🔄 Refresh** button (it also refreshes itself when they come back to it after 2 minutes away), and open tasks show how far they've got.

## SKP Planner (plan/)

A separate tutor-only app for planning lessons: `plan/` (add it to the Home Screen as "SKP Planner"). It uses the tutor password like the portal.

- **Calendar:** week, month and list views. **+ Add lesson** for a student with an account, or anyone else by name, with date, time, length, where, and **repeat weekly** for up to 20 weeks.
- **Planning for each lesson:** focus, skills to teach (search all practice skills; **✨ Suggest from results** picks their weakest skills not taught in the last 4 weeks; **📚 From their unit** adds their KS3/GCSE unit's skills), starter, main teaching, plenary, resources, homework and notes. It shows their current unit and how the last lesson went.
- **After the lesson:** tick Taught and note how it went. **⧉ Copy to next week**, **🖨 Print** a lesson plan, and **📅 Export** upcoming lessons as a calendar file for Apple, Google or Outlook.
- Lessons for unplanned dates in the coming week get an orange dot.
- Lessons are saved in the Plans sheet (extra columns: Student name, Length, Place, Lesson plan, How it went, Repeat series), so lessons for students with accounts also show in the portal's lesson planner. Saving from either keeps the other's fields.

## Updates

Every page loads `shared/update.js`, which compares the page's version (the `?v=` on the script) with `version.json`. When a newer version is published, open pages and Home Screen apps show **✨ A new update is ready · Update now**, so nobody needs a new link. To publish an update: `sh tools/bump-version.sh` (bumps `?v=` on every page and `version.json` together), then commit and push.

## Number pad

Questions answered with a number, fraction, ratio, list or coordinates have a **🔢 number pad** (digits, −, ., ⌫ and the separators the answer needs: / and space for fractions, : for ratios, commas for lists, brackets for coordinates). It shows by default on touch screens (and keeps the device's own keyboard out of the way), starts hidden with a mouse, and **Show/Hide number pad** is remembered on each device.

## When results don't arrive

- The script saves the **results row first, every time**; working-out pictures and in-progress files go to Drive afterwards, so a Drive problem can't lose results. Results and progress only lock the sheet for the quick writes.
- Anything that goes wrong is noted on a **Problems** tab in the sheet (time, action, student, error).
- **checkSetup**: run it once from the script editor (choose `checkSetup`, press ▶ Run, and allow the permissions) after updating the script, or if results stop arriving.
- On the student's device, results are checked as received. If not (no internet, or a problem with the script), they're **kept on the device and sent automatically** the next time the site opens (or when the internet comes back); the student's page shows them as waiting, with **Send now**.

## Folding sections (tutor portal)

On a student's results, tap a section heading (or its ▾) to close or open it; **Close all sections / Open all** sit under the student's name. Closed sections are remembered on the device by name (so a closed Lesson planner stays closed for every student). Everything prints open.

## Lesson PowerPoints (SKP Planner)

In a lesson in SKP Planner, **📊 PowerPoint** downloads a slide deck made from the plan (`plan/deck.js`, using PptxGenJS from `plan/vendor/`, MIT licence): title; "Today we will…" (the skills); Starter (the plan's starter plus 4 recap questions on the student's last lesson's skills); for each skill a worked example (question, then the method) and three "Your turn" questions with diagrams; Activities and Resources (from the plan); exit questions; Homework; and Answers. Speaker notes hold each answer and method. Questions come from the practice site's question makers, so every deck is new. SKP logo and colours, Arial, large text.

## Renaming

**✏️ Rename** on a student (Students tab) or parent (Parents tab) fixes a misspelt name (`renameStudent` / `renameParent`). Names must stay different. A student's new name also goes on their past results and questions, and it's the name they sign in with from then on.


In the portal's Students tab, **🗄 Archive** (tap twice) marks a student as finished (`archiveStudent`; the date goes in the Students sheet's Archived column). They're hidden from the portal's lists (results, tasks, questions, grids, Videos tab, parents' view, planner's student list), their sign-ins stop and they can't sign in ("Your tutoring … has finished"). Nothing is deleted: **🗄 Archived students** lists them with a "delete by" date (2 months after archiving, as the privacy notice says), **↩ Restore**, and **Delete … and all their results**.


The student's page has **🟩 My skills grid**: every skill in `shared/catalogue.js` as a row, grades as columns (Foundation 1–5, Higher 3–9 or all; chosen from their programme, then remembered), coloured from the latest score on that skill (green all right, amber half or more, red less than half, grey not tried). Red, amber and grey boxes link to `skills/?s=<topic>:<skill>`, six questions on that one skill (set id `sk-<topic>-<skill>`, report at `skills/report.html`). Filters: just red and amber, or skills tried. The grid code is shared (`shared/grid.js`, `SKPGrid`): the tutor portal shows the same grid on each student's results, where tapping a box sets that skill as a task (set id `sk-…`), and a button sets the lowest-grade red skills (up to 5) as tasks; skills with an open task show 📌 and aren't set twice.


`ar/` is the Arithmetic programme (data in `shared/arith.js`, made by `make()` in `shared/programmes.js` as `window.AR`): 18 units in four groups (Whole numbers, Decimals, Fractions, Putting it together), each with a Ready? check, “I can” statements and an end-of-unit check. Its skills are in the **Arithmetic** topic (`arithmetic/questions.js`: 28 non-calculator skills, from column addition to dividing mixed numbers), plus a few from Calculations and accuracy and Fractions, decimals and percentages. It runs **alongside** a student's KS3 or GCSE programme: the student's programme is stored as `{ course, unit, …, ar: { unit, since } }`, set in the portal's 🧮 Arithmetic programme card (`setProgramme` with `which: "ar"`). It shows on the student's and parent's pages, and the planner has 🧮 From their Arithmetic unit.

## Ask my tutor

Every practice question has **🙋 Ask your tutor about this question**. A signed-in student can add a short message; it goes to the "Student questions" tab of the sheet (action `ask`), the tutor gets an email (one per student until replied to), and it appears on the portal's **🙋 Questions** tab with their answer so far and a link to the question (the topic's report page with `ask`, showing the question, diagram, answer and method). The tutor replies or ticks "Dealt with"; the reply shows in **🙋 My questions** on the student's page, marked New until seen. Removing a student removes their questions.

## Lesson worksheets (SKP Planner)

In a lesson in SKP Planner, **📝 Worksheet** opens a printable worksheet in a new tab (`plan/worksheet.js`, reusing the question code in `plan/deck.js`): name, date and score box; a green warm-up on the student's last lesson's skills; a section of questions on each skill (3–10 each, diagrams kept), with working space and an answer line; and an answers page with short methods for the tutor. Buttons at the top change the number of questions, turn the answers page on or off, get new questions, and print or save as PDF (A4).
