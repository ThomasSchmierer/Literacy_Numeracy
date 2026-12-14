/* Curriculum links, roles, support levels, glossary and the development roadmap.
   Text can use **bold** and *italic*. Inside a text string, use curly quotes “like this”. */
window.BRIDGE = {

  /* ---------- official sources (checked December 2026) ---------- */
  links: {
    gcLiteracy: "https://www.australiancurriculum.edu.au/f-10-curriculum/general-capabilities/literacy",
    gcNumeracy: "https://www.australiancurriculum.edu.au/f-10-curriculum/general-capabilities/numeracy",
    understandLiteracy: "https://www.australiancurriculum.edu.au/curriculum-information/understand-this-general-capability/literacy/",
    understandNumeracy: "https://www.australiancurriculum.edu.au/curriculum-information/understand-this-general-capability/numeracy/",
    nlnlpV3: "https://v8.australiancurriculum.edu.au/resources/national-literacy-and-numeracy-learning-progressions/version-3-of-national-literacy-and-numeracy-learning-progressions/",
    acYear: "https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/{area}/{year}",
    qcaaAciq: "https://www.qcaa.qld.edu.au/p-10/aciq/version-9",
    qcaaSyllabuses: "https://www.qcaa.qld.edu.au/senior/senior-subjects/syllabuses",
    qceEligibility: "https://www.qcaa.qld.edu.au/senior/certificates-and-qualifications/qce-qcia-handbook/2-qce/2.1-eligibility",
    qcaaShortLiteracy: "https://www.qcaa.qld.edu.au/senior/senior-subjects/syllabuses/english/literacy",
    qcaaShortNumeracy: "https://www.qcaa.qld.edu.au/senior/senior-subjects/syllabuses/mathematics/numeracy"
  },

  // ACARA v9 general capability codes: element index and sub-element code, as used in the official page addresses.
  subCodes: {
    literacy: {
      "Listening": [0, "LSLiS"], "Interacting": [0, "LSInT"], "Speaking": [0, "LSSpK"],
      "Phonological awareness": [1, "LRPhA"], "Phonic knowledge and word recognition": [1, "LRPKW"], "Fluency": [1, "LRFlY"], "Understanding texts": [1, "LRUnT"],
      "Creating texts": [2, "LWCrT"], "Grammar": [2, "LWGrA"], "Punctuation": [2, "LWPuN"], "Spelling": [2, "LWSpG"], "Handwriting and keyboarding": [2, "LWHwK"]
    },
    numeracy: {
      "Number and place value": [0, "NNNPV"], "Counting processes": [0, "NNCPr"], "Additive strategies": [0, "NNAdS"], "Multiplicative strategies": [0, "NNMuS"],
      "Interpreting fractions": [0, "NNInF"], "Proportional thinking": [0, "NNPrT"], "Number patterns and algebraic thinking": [0, "NNNPA"], "Understanding money": [0, "NNUnM"],
      "Understanding units of measurement": [1, "NMUuM"], "Understanding geometric properties": [1, "NMUGP"], "Positioning and locating": [1, "NMPoL"], "Measuring time": [1, "NMMeT"],
      "Understanding chance": [2, "NSUnC"], "Interpreting and representing data": [2, "NSIRD"]
    }
  },

  /* ---------- the chain from the progressions to the classroom ---------- */
  chain: [
    { t: "National progressions", d: "ACARA’s National Literacy and Numeracy Learning Progressions describe how literacy and numeracy typically develop, as levels of observable behaviour. They are not tied to year levels." },
    { t: "AC v9 general capabilities", d: "In Version 9.0 the progressions became the Literacy and Numeracy general capabilities: 3 literacy elements with 12 sub-elements, and 3 numeracy elements with 14." },
    { t: "AC v9 English and Mathematics", d: "English and Mathematics content descriptions are aligned to those sub-elements year by year. This is where the skills are explicitly taught. Our workbook lists the codes." },
    { t: "TGS stage targets", d: "We condensed the sub-elements into one target per domain per stage: 24 in all. Each target names the sub-elements it draws on and the year it is checked." },
    { t: "Every classroom", d: "English and Mathematics teach each target. Other subjects apply it to their own texts, words and calculations, using the shared routines." },
    { t: "Years 11–12", d: "Senior English and Mathematics syllabuses carry the Extending stage. They are also how students meet the QCE literacy and numeracy requirement." }
  ],

  howWeChose: [
    "**Too much to teach at once.** The progressions have 26 sub-elements and up to 14 levels each. Teachers can’t target all of them all the time, so each stage has a small number of moving focal points.",
    "**One target per domain per stage.** Each target is the point in the progressions where, in that year band, the skill most often decides whether a student can learn the rest of the curriculum.",
    "**Constrained skills first.** Constrained sub-elements (phonological awareness, phonics, fluency, handwriting, spelling, counting, additive strategies, fractions) are learned early and then stop developing. Their targets sit in the stage where they should be secured, with a referral point if they aren’t.",
    "**Unconstrained skills keep growing.** Understanding texts, creating texts, speaking, data and proportional reasoning develop all the way through school, so they appear at every stage with a rising demand.",
    "**Checked against the curriculum.** Every target was checked against the AC v9 English or Mathematics content descriptions for its target year (the alignment workbook), and against what the other subjects’ achievement standards ask for."
  ],

  // Why each target is the focus for its stage, checked against the alignment workbook.
  why: {
    "literacy.foundational.sl": "Oral language is the base that reading comprehension and writing are built on. In P–2 listening, interacting and speaking are taught every day, and the habit of answering in a full sentence with taught words is the clearest sign a student is ready for the talk-heavy learning of Years 3–6.",
    "literacy.foundational.reading": "Phonological awareness, phonics and fluency are constrained skills: learned early, then mastered. Decoding should be secure by the end of Year 2 and fluency by Year 4. A student who can’t yet decode spends their attention on the words instead of the meaning, so this is the target that decides whether later comprehension teaching can work.",
    "literacy.foundational.writing": "Handwriting, spelling patterns and sentence punctuation are the “product” mechanics. When they become automatic, working memory is free for ideas. The simple and compound sentence is the unit every later paragraph is built from.",
    "literacy.developing.sl": "In Years 3–6 the Interacting sub-element shifts from turn-taking to building on others’ ideas. Structured talk with shared stems is how students rehearse the reasoning they will later write.",
    "literacy.developing.reading": "Fluency concludes in the progressions around Year 4. From then on, Understanding texts carries reading growth, and most of what students read in other subjects is informative text with diagrams and tables. This target moves the focus from decoding to meaning.",
    "literacy.developing.writing": "Creating texts in Years 3–6 asks for paragraph-level control across text types. One shared paragraph structure (TEEL) gives every subject the same language and prepares students for the disciplinary writing that starts in Year 7.",
    "literacy.consolidating.sl": "From Year 7 talk becomes disciplinary: explaining and justifying with subject words and evidence. Students who can justify aloud write better justified paragraphs, and every subject has questions that need a reasoned answer.",
    "literacy.consolidating.reading": "Years 7–8 close the period of explicit reading instruction. From here reading is disciplinary: each subject’s text types (practical reports, sources, case studies, design briefs) have their own structure, which has to be taught where the text is used.",
    "literacy.consolidating.writing": "Creating texts keeps developing through Years 7–9, and the multi-paragraph, evidence-based response is the form most assessment in every subject now takes. Grammar, punctuation and spelling are no longer tagged to English content descriptions from Year 7, so accurate, varied sentences have to be taught inside writing rather than left to chance.",
    "literacy.extending.sl": "The highest Speaking levels describe sustained argument adapted to audience. This leads straight into senior study: General English assesses a spoken persuasive response, and Essential English a spoken response.",
    "literacy.extending.reading": "The top levels of Understanding texts are about evaluating claims, evidence and perspective. This matches the analytical objectives of the senior English syllabuses (analysing perspectives, and the assumptions and values that underpin texts) and the source work in senior Humanities and Sciences.",
    "literacy.extending.writing": "Sustained, synthesised analytical writing with independent revision is what senior assessment in nearly every subject demands, from extended responses in English to research reports in Science and investigations in Humanities.",
    "numeracy.foundational.na": "Counting processes and additive strategies are constrained skills: learned early, then mastered. Counting concludes by Year 5 in the progressions, and counting on and back is where additive strategies begin. A student still counting by ones at the end of Year 2 will struggle with place value and every strategy built on it, so this is the referral point.",
    "numeracy.foundational.mg": "Understanding units of measurement starts with uniform informal units: the idea that a measure is a count of equal units. Shape and position language is taught here so it can be used everywhere else.",
    "numeracy.foundational.sp": "Data and chance start with everyday questions, simple displays and everyday chance language. These are the first steps of the investigation cycle every later year uses.",
    "numeracy.developing.na": "Multiplicative thinking is the big idea of Years 3–6. It underpins fractions, decimals, percentages, ratio and money, and students who stay additive fall behind in Years 7–9.",
    "numeracy.developing.mg": "Formal units, estimation and careful measurement are used in Science, Technologies, and Health and PE from Year 3. A shared habit of estimating first and always stating the unit makes that measurement reliable in every subject.",
    "numeracy.developing.sp": "Interpreting and representing data moves from reading a display to choosing one. Most subjects now produce data, so choosing and interpreting the right display is a shared skill.",
    "numeracy.consolidating.na": "Proportional thinking is the largest numeracy demand across Years 7–9 subjects: rates in Science, scale in Geography, percentages in Business and Health, and formulas in Technologies. Additive strategies and fractions conclude around Years 8 and 9 in the progressions, so gaps must be found before this target depends on them.",
    "numeracy.consolidating.mg": "Scale, area and volume in practical contexts are where measurement meets other subjects: maps, models, plans and experiments. Appropriate accuracy is the habit that makes their results trustworthy.",
    "numeracy.consolidating.sp": "The statistical investigation, including its limits, is shared by Mathematics, Science, Humanities and Health and PE. One investigation cycle means students meet the same process in every subject.",
    "numeracy.extending.na": "Modelling with algebra, including financial models, is the top of Number patterns and algebraic thinking and Understanding money. It leads into the problem-solving and modelling tasks in Mathematical Methods, Specialist Mathematics and Essential Mathematics.",
    "numeracy.extending.mg": "Pythagoras’ theorem and trigonometry applied with stated precision are the measurement skills senior Science, Technologies and Mathematics all assume.",
    "numeracy.extending.sp": "Evaluating statistical claims and reasoning about risk is numeracy’s “critical orientation”: the skill adults use most. It leads into the statistics units of Mathematical Methods and Specialist Mathematics, and the data units of Essential Mathematics."
  },

  /* ---------- AC v9 English and Mathematics bridges ---------- */
  english: {
    acArea: "english",
    intro: "AC v9 English is organised in three strands: **Language**, **Literature** and **Literacy**. The Literacy general capability was aligned to English content descriptions in Version 9.0, so the codes below are where each literacy target is explicitly taught.",
    owns: [
      "Teaching every literacy target explicitly, in sequence, before other subjects rely on it.",
      "Using the Framework’s shared language (TEEL, sentence strategies, discussion stems) so other subjects can reuse it.",
      "Assessing the targets in English tasks and passing on what students can and can’t yet do.",
      "In Years 11–12, General English, Essential English and Literature are how students meet the QCE literacy requirement."
    ]
  },
  mathematics: {
    acArea: "mathematics",
    intro: "AC v9 Mathematics has six strands (Number, Algebra, Measurement, Space, Statistics and Probability) and four proficiencies (understanding, fluency, reasoning and problem-solving). The Numeracy general capability is aligned to its content descriptions, so the codes below are where each numeracy target is explicitly taught.",
    owns: [
      "Teaching every numeracy target explicitly, including fluency, before other subjects use it.",
      "Showing other subjects when each skill is taught, so they check the prerequisite rather than re-teach it.",
      "Using the same conventions as other subjects (units, graph rules, rounding) so students meet one way of working.",
      "In Years 11–12, Mathematical Methods, Specialist Mathematics and Essential Mathematics are how students meet the QCE numeracy requirement."
    ]
  },

  /* ---------- senior: QCE syllabuses offered at TGS ---------- */
  senior: {
    qce: {
      standard: "The QCE literacy and numeracy requirements reflect **Level 3 of the Australian Core Skills Framework (ACSF)**.",
      how: "At TGS a student meets them through senior English and Mathematics: **satisfactory completion of Unit 1 or Unit 2**, or **a final result of C or better in a Unit 3 and 4 pair**, of a QCAA English subject (General English, Literature, Essential English) and a QCAA Mathematics subject (Mathematical Methods, Specialist Mathematics, Essential Mathematics).",
      other: "Other options QCAA accepts include the QCAA Short Courses in Literacy and Numeracy, and English & Literature Extension (C or better).",
      meaning: "This is the clearest statement of ownership: in Years 11–12, the senior English and Mathematics subjects *are* the school’s literacy and numeracy credential. Other senior subjects still apply the Extending targets, because their assessment depends on them."
    },
    subjects: [
      { id: "general-english", name: "English", area: "literacy", type: "General", version: "2025 v1.3", page: "https://www.qcaa.qld.edu.au/senior/senior-subjects/syllabuses/english/english", pdf: "https://www.qcaa.qld.edu.au/downloads/senior-qce/syllabuses/snr_english_25_syll.pdf",
        units: ["Perspectives and texts", "Texts and culture", "Textual connections", "Close study of literary texts"],
        assessment: ["IA1 Spoken persuasive response (25%)", "IA2 Written response for a public audience (25%)", "IA3 Examination — extended response (25%)", "External examination — extended response (25%)"],
        objectives: ["Use patterns and conventions of genres to achieve particular purposes in cultural contexts and social situations.", "Establish and maintain roles of the writer/speaker/designer and relationships with audiences.", "Create and analyse perspectives and representations of concepts, identities, times and places.", "Make use of and analyse the ways cultural assumptions, attitudes, values and beliefs underpin texts and invite audiences to take up positions.", "Use aesthetic features and stylistic devices to achieve purposes and analyse their effects in texts.", "Select and synthesise subject matter to support perspectives.", "Organise and sequence subject matter to achieve particular purposes.", "Use cohesive devices to emphasise ideas and connect parts of texts.", "Make language choices for particular purposes and contexts.", "Use grammar and language structures for particular purposes.", "Use mode-appropriate features to achieve particular purposes."],
        targets: { sl: [2, 9, 11], reading: [3, 4, 5], writing: [6, 7, 8, 10] } },
      { id: "literature", name: "Literature", area: "literacy", type: "General", version: "2025 v1.3", page: "https://www.qcaa.qld.edu.au/senior/senior-subjects/syllabuses/english/literature", pdf: "https://www.qcaa.qld.edu.au/downloads/senior-qce/syllabuses/snr_literature_25_syll.pdf",
        units: ["Introduction to literary studies", "Intertextuality", "Literature and identity", "Independent explorations"],
        assessment: ["IA1 Examination — extended response (25%)", "IA2 Imaginative response (25%)", "IA3 Imaginative response (25%)", "External examination — extended response (25%)"],
        objectives: ["Use patterns and conventions of genres to achieve particular purposes in cultural contexts and social situations.", "Establish and maintain roles of writer/speaker/designer and relationships with audiences.", "Create and analyse perspectives and representations of concepts, identities, times and places.", "Make use of and analyse the ways cultural assumptions, attitudes, values and beliefs underpin texts and invite audiences to take up positions.", "Use aesthetic features and stylistic devices to achieve purposes and analyse their effects in texts.", "Select and synthesise subject matter to support perspectives.", "Organise and sequence subject matter to achieve particular purposes.", "Use cohesive devices to emphasise ideas and connect parts of texts.", "Make language choices for particular purposes and contexts.", "Use grammar and language structures for particular purposes.", "Use mode-appropriate features to achieve particular purposes."],
        targets: { sl: [2, 9, 11], reading: [3, 4, 5], writing: [6, 7, 8, 10] } },
      { id: "essential-english", name: "Essential English", area: "literacy", type: "Applied (Essential)", version: "2025 v1.3", page: "https://www.qcaa.qld.edu.au/senior/senior-subjects/syllabuses/english/essential-english", pdf: "https://www.qcaa.qld.edu.au/downloads/senior-qce/syllabuses/snr_ess_english_25_app_syll.pdf",
        units: ["Language that works", "Texts and human experiences", "Language that influences", "Representations and popular culture texts"],
        assessment: ["IA1 Spoken response", "IA2 Common internal assessment", "IA3 Multimodal response", "IA4 Written response"],
        objectives: ["Use patterns and conventions of genres to suit particular purposes and audiences.", "Use appropriate roles and relationships with audiences.", "Construct and explain representations of identities, places, events and/or concepts.", "Make use of and explain opinions and/or ideas in texts, according to purpose.", "Explain how language features and text structures shape meaning and invite particular responses.", "Select and use subject matter to support perspectives.", "Sequence subject matter and use mode-appropriate cohesive devices to construct coherent texts.", "Make language choices according to register informed by purpose, audience and context.", "Use mode-appropriate language features to achieve particular purposes across modes."],
        targets: { sl: [2, 8, 9], reading: [4, 5], writing: [6, 7, 8] } },
      { id: "methods", name: "Mathematical Methods", area: "numeracy", type: "General", version: "2025 v1.3", page: "https://www.qcaa.qld.edu.au/senior/senior-subjects/syllabuses/mathematics/mathematics-methods", pdf: "https://www.qcaa.qld.edu.au/downloads/senior-qce/syllabuses/snr_maths_methods_25_syll.pdf",
        units: ["Surds, algebra, functions and probability", "Calculus and further functions", "Further calculus and introduction to statistics", "Further calculus, trigonometry and statistics"],
        assessment: ["IA1 Problem-solving and modelling task (20%)", "IA2 Examination — short response (15%)", "IA3 Examination — short response (15%)", "External examination — combination response (50%)"],
        objectives: ["Recall mathematical knowledge.", "Use mathematical knowledge.", "Communicate mathematical knowledge.", "Evaluate the reasonableness of solutions.", "Justify procedures and decisions.", "Solve mathematical problems."],
        targets: { na: [2, 4, 6], mg: [2, 4], sp: [3, 4, 5] } },
      { id: "specialist", name: "Specialist Mathematics", area: "numeracy", type: "General", version: "2025 v1.4", page: "https://www.qcaa.qld.edu.au/senior/senior-subjects/syllabuses/mathematics/specialist-mathematics", pdf: "https://www.qcaa.qld.edu.au/downloads/senior-qce/syllabuses/snr_maths_specialist_25_syll.pdf",
        units: ["Combinatorics, proof, vectors and matrices", "Complex numbers, further proof, trigonometry, functions and transformations", "Further complex numbers, proof, vectors and matrices", "Further calculus and statistical inference"],
        assessment: ["IA1 Problem-solving and modelling task (20%)", "IA2 Examination — short response (15%)", "IA3 Examination — short response (15%)", "External examination — combination response (50%)"],
        objectives: ["Recall mathematical knowledge.", "Use mathematical knowledge.", "Communicate mathematical knowledge.", "Evaluate the reasonableness of solutions.", "Justify procedures and decisions.", "Solve mathematical problems."],
        targets: { na: [2, 5, 6], mg: [2, 4], sp: [3, 4, 5] } },
      { id: "essential-maths", name: "Essential Mathematics", area: "numeracy", type: "Applied (Essential)", version: "2025 v1.3", page: "https://www.qcaa.qld.edu.au/senior/senior-subjects/syllabuses/mathematics/essential-mathematics", pdf: "https://www.qcaa.qld.edu.au/downloads/senior-qce/syllabuses/snr_ess_maths_25_app_syll.pdf",
        units: ["Number, data and money", "Data and travel", "Measurement, scales and chance", "Graphs, data and loans"],
        assessment: ["IA1 Problem-solving and modelling task", "IA2 Common internal assessment", "IA3 Problem-solving and modelling task", "IA4 Examination — short response"],
        objectives: ["Recall mathematical knowledge.", "Use mathematical knowledge.", "Communicate mathematical knowledge.", "Evaluate the reasonableness of solutions.", "Justify procedures and decisions.", "Solve mathematical problems."],
        targets: { na: [2, 4, 6], mg: [2, 3, 4], sp: [3, 4, 5] } }
    ],
    crossover: "The senior Mathematics objectives *Communicate mathematical knowledge* and *Justify procedures and decisions*, and the written report of the problem-solving and modelling task, are where **literacy in Mathematics** is assessed. The senior English objectives on selecting and synthesising subject matter are where students use numbers and data as evidence."
  },

  /* ---------- roles: what each teacher does ---------- */
  model: [
    { id: "lead", name: "Lead", who: "English (literacy) · Mathematics (numeracy) · Junior School class teachers (P–6)",
      job: "Teach the skill explicitly and first, in sequence, and assess it.", from: "AC v9 English and Mathematics content descriptions; senior English and Mathematics syllabuses and the QCE requirement.",
      time: "It is the course itself. Nothing is added.", not: "Teaching every subject’s own text types and calculations." },
    { id: "apply", name: "Apply", who: "Every other subject",
      job: "Teach how the skill works in your subject: its texts, its words and its calculations.", from: "Your own content descriptions, achievement standard or senior syllabus.",
      time: "Inside your own content, when your content needs it. It is not extra content.", not: "Re-teaching foundations such as decoding, basic grammar, fractions or the times tables. If a student is missing one, refer them." },
    { id: "reinforce", name: "Reinforce", who: "Everyone",
      job: "Use the shared routines and the same words, so students practise the skill in every room.", from: "The Framework’s shared routines and teaching moves.",
      time: "A few minutes inside normal lessons: a stem, a structure, a convention.", not: "Diagnosing learning difficulties. That is the Learning Enhancement team’s role." }
  ],

  roles: [
    { id: "english", name: "English teacher", short: "English", kind: "lead", area: "literacy", band: "Years 7–12", model: "lead",
      sentence: "You **lead literacy**: you teach every literacy target explicitly, in sequence, and you assess it, so that other subjects can apply it.",
      notMine: ["Teaching the text types of other subjects (practical reports, source analysis, design briefs). You teach the general skill; they teach their version.", "Numeracy, apart from reading and judging numbers used as evidence in texts.", "Diagnosing reading difficulties. Refer students who are below the referral points."],
      lesson: "Most lessons include one short, explicit literacy routine tied to the unit: a sentence strategy (because/but/so, appositives, sentence combining), a TEEL paragraph modelled live, or discussion stems before a written response. Use the shared names for them, because other subjects use the same ones.",
      unit: "Plan each unit backwards from the target for the stage: which sentence and paragraph skills the assessment needs, where they are modelled, practised with support, then practised alone. Check the AC v9 codes for the year in the curriculum links.",
      assessment: "Assessment tasks give evidence on the stage targets, for example TEEL paragraph control in Year 6–8 responses, or multi-paragraph evidence-based writing in Years 7–9. Use the shared correction codes, and record who is below the target.",
      firstWeeks: ["Read the literacy targets for the stage you teach, and the guide for each.", "Learn the six teaching moves and the routines English leads: sentence strategies, TEEL paragraphs, outlines and revision.", "Find your year level’s AC v9 English codes on the English bridge page.", "In Years 11–12, read the syllabus objectives that match the Extending targets on the senior page.", "Ask your Head of Department how the department sequences sentence strategies term by term."],
      curriculum: [["#/curriculum/english", "AC v9 English → literacy"], ["#/curriculum/senior", "Senior English syllabuses and the QCE"]] },
    { id: "mathematics", name: "Mathematics teacher", short: "Mathematics", kind: "lead", area: "numeracy", band: "Years 7–12", model: "lead",
      sentence: "You **lead numeracy**: you teach every numeracy target explicitly, including fluency, and you make it visible so other subjects can use it without re-teaching.",
      notMine: ["Teaching each subject’s contexts. You teach the mathematics; they apply it to their data, scales and formulas.", "Re-teaching other subjects’ content. Your job is to tell them when a skill was taught and how.", "Diagnosing learning difficulties. Refer students who are below the referral points."],
      lesson: "Teach explicitly: model with worked examples, practise with fading support, check for understanding. Use the shared conventions every subject uses: estimate first, always state the unit, the school graph conventions, and the additive-or-multiplicative question.",
      unit: "Plan from the stage target and the AC v9 Mathematics codes for your year. Share with other faculties when proportional reasoning, formulas, scale or statistics are taught, so they can check the prerequisite at the right time.",
      assessment: "Assessment gives evidence on the numeracy targets. In Years 11–12, the problem-solving and modelling task is also where students **communicate** and **justify** mathematics in writing: that is literacy in Mathematics, and it should be taught, not assumed.",
      firstWeeks: ["Read the numeracy targets for your stage and their guides.", "Learn the numeracy routines: identify-check-apply, estimate first, graph conventions, the investigation cycle.", "Find your year’s AC v9 Mathematics codes on the Mathematics bridge page.", "In Years 11–12, read how the syllabus objectives connect to the Extending targets.", "Agree with your Head of Department what you share with other faculties each term."],
      curriculum: [["#/curriculum/mathematics", "AC v9 Mathematics → numeracy"], ["#/curriculum/senior", "Senior Mathematics syllabuses and the QCE"]] },
    { id: "junior", name: "Junior School class teacher", short: "Junior School (P–6)", kind: "junior", band: "Prep–Year 6", model: "lead",
      sentence: "You **lead both literacy and numeracy** for your class: you teach the Foundational and Developing targets explicitly in English and Mathematics time, and use the shared routines all day.",
      notMine: ["Disciplinary text types from Year 7 on. You build the general skills they depend on.", "Diagnosing learning difficulties. Refer students who are below the end of Year 2 or Year 4 referral points."],
      lesson: "Daily systematic phonics and fluency practice in P–2; explicit sentence and paragraph teaching; number talks and strategy teaching that moves students off counting by ones. Use the same routines in every lesson so students meet one way of working.",
      unit: "Plan from the stage targets and the AC v9 English and Mathematics codes for your year level. Science, HASS and other learning areas are where students apply the skills to information texts and data.",
      assessment: "Use the stage checks: the phonics and decoding check, oral reading fluency, writing samples and the early-number assessment. Refer at the referral points.",
      firstWeeks: ["Read the Foundational and Developing targets and their guides.", "Learn the routines for your stage, especially phonics, fluency, say it back and full-sentence answers.", "Find your year level’s AC v9 codes on the English and Mathematics bridge pages.", "Talk with the Junior School Curriculum Head about the stage checks and when they happen."],
      curriculum: [["#/curriculum/english", "AC v9 English → literacy"], ["#/curriculum/mathematics", "AC v9 Mathematics → numeracy"]] },
    { id: "science", name: "Science teacher", short: "Science", kind: "subject", subject: "science", band: "Prep–Year 12", model: "apply", acLink: "https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/science/year-7", acName: "AC v9 Science, Year 7",
      sentence: "You **apply** literacy and numeracy to Science: you teach how scientific texts, words and data work, inside your Science content.",
      notMine: ["Teaching grammar, decoding or basic paragraph structure. Use the TEEL and claim-evidence-reasoning structures students already know.", "Teaching fractions, percentages or graphing from scratch. Check the prerequisite, then model applying it."],
      texts: "Practical reports, explanations of phenomena, data tables and graphs, claims backed by evidence.",
      words: "Technical terms that compress a whole process (photosynthesis, conservation of mass) and everyday words with special meanings (energy, force, precise).",
      maths: "Measurement with units and uncertainty, rates, graphs of continuous data, and the statistical limits of an investigation.",
      lesson: "Before a practical: pre-teach the unit words and show the report structure. During: record measurements with units. After: write the discussion as claim, evidence, reasoning.",
      unit: "Identify the unit’s literacy and numeracy demands (the text type students must write, the maths they must use). Check them against the stage target, then plan one explicit model of each.",
      assessment: "Mark the science, but use the shared correction codes for writing and the graph conventions for data so feedback means the same thing in every subject.",
      firstWeeks: ["Read the Science strategies for your stage below.", "Learn claim-evidence-reasoning, the investigation cycle, graph conventions and estimate first.", "Look at the Year 9 Science report-writing poster.", "Check your units’ assessment against the stage targets."] },
    { id: "humanities", name: "Humanities teacher", short: "Humanities", kind: "subject", subject: "humanities", band: "Prep–Year 12", model: "apply", acLink: "https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/hass-f-6/year-6", acName: "AC v9 HASS, Year 6",
      sentence: "You **apply** literacy and numeracy to History, Geography, Civics and Economics: you teach how sources, arguments, maps and data work in your subject.",
      notMine: ["Teaching basic grammar or paragraph structure. Use TEEL and the sentence strategies students already know.", "Teaching percentages, scale or graphing from scratch. Check the prerequisite, then model applying it."],
      texts: "Primary and secondary sources, historical explanations and arguments, geographical reports, maps, timelines and graphs.",
      words: "Concept words (significance, perspective, sustainability) and the language of cause and effect and comparison.",
      maths: "Scaled timelines, map scale and grids, percentages and rates in economic and population data, climate graphs.",
      lesson: "Use the shared source questions on every source, paired texts that disagree for perspective, and TEEL for written explanations. Read graphs and maps with the data-claim checklist.",
      unit: "Name the unit’s text type (for example a historical argument about the 1916 conscription referendum) and its maths (for example a climate graph for Darwin). Model each once, explicitly.",
      assessment: "Mark the history or geography, using the shared correction codes and TEEL language in feedback.",
      firstWeeks: ["Read the Humanities strategies for your stage below.", "Learn the source questions, paired texts, TEEL and the data-claim checklist.", "Look at the Year 7 Geography reading poster.", "Check your units’ assessment against the stage targets."] },
    { id: "hpe", name: "Health and PE teacher", short: "Health and PE", kind: "subject", subject: "hpe", band: "Prep–Year 12", model: "apply", acLink: "https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/health-and-physical-education/year-7_year-8", acName: "AC v9 Health and Physical Education, Years 7 and 8",
      sentence: "You **apply** literacy and numeracy to Health and PE: you teach how health information, tactical explanations and performance data work.",
      notMine: ["Teaching paragraph structure. In written tasks, use TEEL as students already know it.", "Teaching statistics from scratch. Check the prerequisite, then model applying it to fitness or performance data."],
      texts: "Health information and advertising (to evaluate critically), short justifications of tactical or health decisions, reflective writing.",
      words: "Health and movement terminology, and the language of justifying a choice.",
      maths: "Measuring performance (time, distance, heart rate), averages and trends in fitness data, spatial reasoning in tactics.",
      lesson: "Short and practical: a discussion stem to justify a tactical choice, estimating before measuring, recording results with units, one TEEL paragraph in a health lesson.",
      unit: "In practical units, pick one numeracy moment (for example analysing a fitness test) and one talk moment (justifying a tactic). In health units, teach how to judge the claims in health information.",
      assessment: "Use the shared stems and TEEL language in criteria and feedback, so students recognise them from other subjects.",
      firstWeeks: ["Read the Health and PE strategies for your stage below.", "Learn the discussion stems, estimate first, and the data-claim checklist.", "Check your units’ assessment against the stage targets."] },
    { id: "technologies", name: "Technologies teacher", short: "Technologies", kind: "subject", subject: "technologies", band: "Prep–Year 12", model: "apply", acLink: "https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/design-and-technologies/year-7_year-8", acName: "AC v9 Design and Technologies, Years 7 and 8",
      sentence: "You **apply** literacy and numeracy to Design and Digital Technologies: you teach how briefs, specifications, measurements and plans work.",
      notMine: ["Teaching measurement or ratio from scratch. Check the prerequisite, then model applying it.", "Teaching basic sentence or paragraph structure."],
      texts: "Design briefs, specifications, procedures, design folios and evaluations, code and its documentation.",
      words: "Technical terms with general and context-specific meanings (tolerance, iteration, function).",
      maths: "Measurement and precision, scale drawings, costing, ratios in recipes and mixtures, algorithms and data.",
      lesson: "Estimate first and always state the unit on every measurement. Show the structure of a design brief or evaluation before students write one.",
      unit: "Identify where the project needs proportional reasoning (scale, ratio, costing) and check it before students need it. Model one evaluation paragraph.",
      assessment: "Mark design and production, using the shared language for written evaluations and the measurement conventions for drawings.",
      firstWeeks: ["Read the Technologies strategies for your stage below.", "Learn estimate first, no unit no mark, identify-check-apply and TEEL for evaluations.", "Look at the Year 5 possum nesting box measurement poster.", "Check your units’ assessment against the stage targets."] },
    { id: "arts", name: "The Arts teacher", short: "The Arts", kind: "subject", subject: "arts", band: "Prep–Year 12", model: "apply",
      acLink: "https://www.australiancurriculum.edu.au/f-10-curriculum/learning-areas/visual-arts/year-7_year-8", acName: "AC v9 Visual Arts, Years 7–8",
      acMore: "https://www.australiancurriculum.edu.au/curriculum-information/understand-this-learning-area/the-arts/", acMoreName: "Understand this learning area: The Arts",
      sentence: "You **apply** literacy and numeracy to Dance, Drama, Media Arts, Music and Visual Arts: you teach how artworks, performances, scripts and scores are read, discussed and written about, inside your Arts content.",
      texts: "Artist statements, analyses and evaluations of artworks, programme notes, scripts and scores.", words: "Arts terminology (texture, dynamics, tension, composition), much of it with an everyday meaning as well.", maths: "Rhythm and time signatures, proportion and scale, pattern and symmetry, spatial reasoning in staging and choreography.",
      notMine: ["Teaching basic sentence or paragraph structure. Use TEEL for written analysis, as students already know it.", "Teaching fractions, ratio or measurement from scratch. Check the prerequisite, then model applying it to rhythm, scale or design."],
      lesson: "Pre-teach the unit’s arts words. Use the discussion stems in critique, and have students justify a choice aloud before they write about it.",
      unit: "Name the unit’s text (an artist statement, a performance review, a folio reflection) and model it once, explicitly. Note where the unit uses rhythm, ratio or scale.",
      assessment: "Mark the art, but use TEEL language and the shared correction codes for written responses, so feedback means the same thing in every subject.",
      firstWeeks: ["Read The Arts strategies for your stage below.", "Learn the discussion stems, words of the unit, TEEL and outline routines.", "Check your units’ written tasks against the stage writing targets."] },
    { id: "languages", name: "Languages teacher", short: "Languages", kind: "subject", subject: "languages", band: "Prep–Year 12", model: "apply",
      acLink: "https://www.australiancurriculum.edu.au/curriculum-information/understand-this-learning-area/languages/", acName: "Understand this learning area: Languages",
      sentence: "You **apply** literacy to learning another language, and strengthen English literacy by comparing the two languages. You use the same grammar terms and routines as English.",
      texts: "Spoken and written texts in the language, authentic texts (menus, timetables, news), translations, and reflections on language as a system.", words: "The grammar terms shared with English, and words with no direct English equivalent.", maths: "Numbers, time, dates, money and measurement in the language.",
      notMine: ["Teaching English grammar from scratch. Use the grammar terms English has already taught.", "Teaching number skills. Use numbers, time and money in the language as opportunities."],
      lesson: "Use the same grammar terms and discussion stems as English. Rehearse orally before writing, and compare structures across the two languages.",
      unit: "Connect each unit’s grammar to the English writing targets for the stage, and model the unit’s text type once.",
      assessment: "Use the shared correction codes for written drafts, so students meet the same feedback in every subject.",
      firstWeeks: ["Read the Languages strategies for your stage below.", "Ask the English department which grammar terms students know in each year.", "Learn the oral rehearsal, sentence strategies and correction code routines."] },
    { id: "learning-support", name: "Learning Enhancement team", short: "Learning Enhancement", kind: "support", band: "Prep–Year 12",
      sentence: "You coordinate **targeted and intensive support** for students below the referral points, and help class teachers adjust universal teaching.",
      notMine: ["Replacing classroom teaching. Universal support stays with the class teacher."],
      lesson: "Work with class teachers on adjustments that keep students in the shared routines (for example sentence frames, pre-taught words, reduced copying).",
      unit: "Use the referral points and stage checks to plan small-group and individual support each term.",
      assessment: "Track students below the referral points and report progress against the stage targets.",
      firstWeeks: ["Read the Support page: levels of support and the referral points.", "Agree the thresholds for the proposed numeracy referral points with the Mathematics Head of Department.", "Read the EAL/D note on the Support page."] },
    { id: "leaders", name: "Heads of Department and leaders", short: "Leaders", kind: "leaders", band: "Whole school",
      sentence: "You make sure the Framework is **taught, applied and checked** in your area, and that the targets match what your students need.",
      notMine: ["Rewriting the targets alone. Changes go through the Framework review."],
      lesson: "Look for the shared routines and language in lessons, and for explicit modelling of your subject’s text types and calculations.",
      unit: "Check that unit plans name their literacy and numeracy demands and where each is modelled.",
      assessment: "Check that assessment criteria use the shared language, and that results feed the data tracking map.",
      firstWeeks: ["Check your subject’s strategies table against your achievement standards.", "Read the development roadmap and the questions for review.", "Agree what your faculty shares with English and Mathematics each term."] }
  ],

  /* ---------- support ---------- */
  support: {
    levels: [
      { id: "universal", name: "Universal support", who: "Every student, every class", d: "Explicit teaching of the stage targets, the shared routines and everyday adjustments in class. This is the class teacher’s responsibility and covers most students." },
      { id: "targeted", name: "Targeted support", who: "Students below a referral point", d: "Extra small-group teaching of the specific skill, for a set time, with progress checked against the target. Coordinated by the Learning Enhancement team with the class teacher." },
      { id: "intensive", name: "Intensive support", who: "Students who don’t respond to targeted support", d: "Individual, more frequent and specialised teaching, with further assessment where needed. Led by the Learning Enhancement team." }
    ],
    process: "The process for identifying students for targeted and intensive support, and the resources for it, are still to be written with the Learning Enhancement team. The referral points below are where students are identified.",
    eald: "Students learning English as an additional language or dialect (EAL/D) are described by ACARA in four phases: **Beginning, Emerging, Developing and Consolidating**. These are levels of English proficiency, not our developmental stages, even though two of the names are the same. An EAL/D student in our Consolidating stage (Years 7–9) may be at any EAL/D phase. Queensland teachers also use the Bandscales for English as an additional language learners.",
    vocabNote: "On this site, **tier** is only used for vocabulary (everyday, cross-subject and subject-specific words). Support is described as universal, targeted or intensive."
  },

  /* ---------- glossary ---------- */
  glossary: [
    { t: "Stage", d: "One of the four developmental stages used everywhere in the Framework: Foundational (P–2), Developing (3–6), Consolidating (7–9) and Extending (10–12).", see: "#/framework/stages" },
    { t: "Domain", d: "One of the three parts of literacy (speaking and listening, reading, writing) or numeracy (number and algebra, measurement and geometry, statistics and probability)." },
    { t: "Element and sub-element", d: "ACARA’s structure for the Literacy and Numeracy general capabilities: 3 elements each, split into 12 literacy and 14 numeracy sub-elements.", see: "#/progressions" },
    { t: "Progression level", d: "A level within a sub-element, describing what a student says, does or produces. Levels are not year levels and are not equal steps in time." },
    { t: "National Literacy and Numeracy Learning Progressions", d: "ACARA’s description of how literacy and numeracy develop. In AC v9 they are the Literacy and Numeracy general capabilities.", see: "#/curriculum" },
    { t: "Content description", d: "What teachers are expected to teach in a year level of an AC v9 learning area, with a code such as AC9E7LY06." },
    { t: "Achievement standard", d: "What students are expected to achieve by the end of a year level or band in an AC v9 learning area." },
    { t: "Target", d: "What a student can do by the end of a stage in one domain. There are 24: one per domain per stage.", see: "#/framework/targets" },
    { t: "Stage focus", d: "The wording of Framework Tables 3 and 6: what teaching concentrates on across the stage. Each target turns its focus into something a student can be seen to do." },
    { t: "Constrained and unconstrained skills", d: "Constrained skills (such as phonics or counting) are learned early and then mastered. Unconstrained skills (such as comprehension or data interpretation) keep developing throughout school." },
    { t: "Lead, apply, reinforce", d: "How responsibility is shared: English and Mathematics lead (teach explicitly), every other subject applies (teaches its own version), and everyone reinforces (uses the shared routines).", see: "#/framework/responsibility" },
    { t: "Shared routine", d: "A practice used the same way and with the same words in every classroom, such as TEEL paragraphs or estimate first.", see: "#/toolkit/routines" },
    { t: "Teaching move", d: "One of six things good routines have in common: model, talk and listen, practise, write, shared words, and check.", see: "#/toolkit/moves" },
    { t: "TEEL", d: "The shared paragraph structure: topic sentence, explanation, evidence, link." },
    { t: "Universal, targeted and intensive support", d: "The three levels of support. Universal is every class; targeted is extra small-group teaching for students below a referral point; intensive is individual, specialised support.", see: "#/support" },
    { t: "Referral point", d: "A point in a stage where students not yet secure in a constrained skill are referred for targeted support.", see: "#/support/referral" },
    { t: "Vocabulary tiers", d: "A way of grouping words: tier 1 everyday words, tier 2 words used across subjects (analyse, significant, estimate), and tier 3 subject-specific words (photosynthesis, denominator). On this site *tier* only means this." },
    { t: "EAL/D phases", d: "ACARA’s four phases of English proficiency for EAL/D students: Beginning, Emerging, Developing and Consolidating. These are not our stages.", see: "#/support/eald" },
    { t: "QCE literacy and numeracy requirement", d: "To receive a QCE, students must meet a literacy and a numeracy standard set at ACSF Level 3, usually through senior English and Mathematics.", see: "#/curriculum/senior" },
    { t: "ACSF", d: "The Australian Core Skills Framework, which describes adult literacy and numeracy in five levels. Level 3 is the QCE standard." },
    { t: "Disciplinary literacy", d: "The specialised ways each subject reads, writes and reasons: a scientist’s report is not a historian’s argument. Taught by each subject from Year 7." },
    { t: "Data tracking map", d: "The evidence used to track progress against the targets at each stage.", see: "#/framework/measuring" }
  ],

  /* ---------- admin: development roadmap ---------- */
  roadmap: [
    { phase: "Foundations", items: [
      { t: "Literacy and Numeracy Framework, Edition 1", status: "Drafted", owner: "Framework lead", d: "Definitions, four stages, roles and research base." },
      { t: "Literacy and Numeracy Statement", status: "Drafted", owner: "Framework lead", d: "Outward-facing summary for parents and new staff." },
      { t: "Progressions alignment workbook", status: "Drafted", owner: "Framework lead", d: "Sub-elements mapped to AC v9 English and Mathematics codes, F–10, with subject evidence tables. Low-confidence cells flagged for review." },
      { t: "Simple document: stages and literacy and numeracy aspects", status: "Done", owner: "Framework lead", d: "Simplifying Literacy and Numeracy Progressions." },
      { t: "Attach the full literacy and numeracy progressions", status: "Done", owner: "Framework lead", d: "Linked from the Curriculum links section, with every sub-element’s levels and official page." }
    ] },
    { phase: "Targets and methods", items: [
      { t: "Stage targets: one per domain per stage", status: "Drafted", owner: "Framework lead", d: "24 targets with lead methods and subject strategies (Tables 3 and 6)." },
      { t: "Run the ideas past HoD English, Junior School Curriculum Head and Director of Studies", status: "Next", owner: "Framework lead", d: "Including each Head of Department checking their own subject table." },
      { t: "Ensure the targets align with the full school curriculum and are supported by the English and Mathematics HoDs", status: "Next", owner: "HoD English, HoD Mathematics", d: "From the Framework’s items to address." },
      { t: "Map Years 11–12 to the senior syllabuses", status: "Done", owner: "Framework lead", d: "Extending targets connected to the objectives of the six senior English and Mathematics syllabuses TGS offers, and to the QCE literacy and numeracy requirement." },
      { t: "The Arts and Languages strategies", status: "Done", owner: "Framework lead", d: "Strategy tables for every stage, linked to the AC v9 Arts and Languages achievement standards." }
    ] },
    { phase: "Implementation", items: [
      { t: "Handbook for addressing the identified objectives", status: "Not started", owner: "Framework lead", d: "Turning the routines and role pages into a staff handbook." },
      { t: "Plan the PD sequence", status: "Not started", owner: "Teaching and Learning leadership", d: "A professional learning sequence built on the teaching moves and routines." },
      { t: "Implementation timeline with evaluation checkpoints", status: "Not started", owner: "Teaching and Learning leadership", d: "Built into the Framework for stages 4 and 5 of implementation." }
    ] },
    { phase: "Support and data", items: [
      { t: "Develop the data collection and processing plan", status: "Not started", owner: "Teaching and Learning leadership", d: "Year 1 data audit; confirm tools for early years, oral language and Year 10." },
      { t: "Universal support plan (accommodating gaps in class time)", status: "Not started", owner: "Learning Enhancement team", d: "How class teachers adjust while students receive targeted support." },
      { t: "Process for identifying targeted and intensive support", status: "Not started", owner: "Learning Enhancement team", d: "Substantiated by the Diverse Learners team, with resource allocation." },
      { t: "Confirm the numeracy referral points and thresholds", status: "Next", owner: "HoD Mathematics, Learning Enhancement team", d: "End of Year 2, Year 5 and Year 7 are proposed." }
    ] },
    { phase: "Documents", items: [
      { t: "Simplify and shorten the Framework; grammar check", status: "Not started", owner: "Framework lead", d: "Introduction to emphasise the strategies; domains to refer to implementation." },
      { t: "Reconcile role titles with TGS position titles", status: "Not started", owner: "Framework lead", d: "The roles table uses indicative titles." },
      { t: "Update Word documents to the support-level names", status: "Not started", owner: "Framework lead", d: "Replace numbered tiers with universal, targeted and intensive support." }
    ] }
  ],

  decisions: [
    { date: "Aug 2026", d: "Four stages (Foundational, Developing, Consolidating, Extending) with fixed colours, used everywhere." },
    { date: "Nov 2026", d: "One target per domain per stage (24), in the layout of Framework Tables 3 and 6." },
    { date: "Nov 2026", d: "Paragraph writing follows TEEL. The Years 7–10 writing method is described by its activities." },
    { date: "Nov 2026", d: "Examples come from Australian lessons, in Australian English, aligned to the Australian Curriculum." },
    { date: "Dec 2026", d: "Site organised by Your role, Curriculum links, Toolkit and Support, with one home for each item." },
    { date: "Dec 2026", d: "Support levels named universal, targeted and intensive. *Tier* is kept only for vocabulary." },
    { date: "Dec 2026", d: "Stage names kept. The overlap with EAL/D phase names is explained in the glossary." },
    { date: "Dec 2026", d: "Senior subjects mapped: General English, Literature, Essential English, Mathematical Methods, Specialist Mathematics and Essential Mathematics." },
    { date: "Dec 2026", d: "The Arts and Languages added as subjects that apply the targets, with strategies for every stage." }
  ],

  learningAreas: [
    { name: "English", lit: "Literacy is developed through the study of language in all its forms; English is where it is explicitly taught.", num: "Numbers, statistics and patterns used as evidence in texts, and judging bias in quantitative sources." },
    { name: "Mathematics", lit: "The vocabulary, notation and language forms of mathematics; reading problems and communicating and justifying solutions.", num: "Mathematics has the fundamental role: it is where numeracy is explicitly taught." },
    { name: "Science", lit: "Reports, explanations, data presentations and evidence-based arguments; technical vocabulary that names whole processes.", num: "Measurement and data collection, patterns in data, and in later years the validity and reliability of data." },
    { name: "Humanities and Social Sciences", lit: "Sources, narratives, explanations, arguments, maps and timelines; the language of cause and effect and comparison.", num: "Scaled timelines, maps and grids, tables and graphs, and financial and economic data." },
    { name: "Health and Physical Education", lit: "Health terminology, evaluating health information critically, and communicating ideas and decisions.", num: "Measurement and estimation in fitness and nutrition, spatial reasoning in movement, and data on health behaviour." },
    { name: "Technologies", lit: "Procedures, specifications, briefs, evaluations and technical symbols.", num: "Measurement, scale, proportion, costing, technical drawing and computational thinking." },
    { name: "The Arts", lit: "Arts terminology and analysing, interpreting and evaluating artworks.", num: "Number, spatial reasoning, pattern, symmetry, scale and measurement in making and analysing artworks." },
    { name: "Languages", lit: "Moving between the target language and English; using English literacy to support the new language.", num: "Number, time, money and measurement in the target language, and pattern in grammar." }
  ]
};
