/* ============================================================================
   scenario.js  —  "The Glass Fish: A Research Quest"
   ----------------------------------------------------------------------------
   The branching scenario content + scoring, shared by the web game and the
   instructor decoder. An identical inlined copy lives in the Canvas single-file
   build.  >>> KEEP COPIES IN SYNC <<<

   Pedagogy (from "Branching Scenarios: A Guide for Higher Ed", GMCTL/USask):
     * Backward design from learning outcomes.
     * Branch-and-bottleneck structure: scored decisions on a spine, each with
       branching feedback, so the run stays under ~10 min and yields one clean
       score path.
     * Decision-making prompts ("What do you do next?"), not test-taking.
     * Nudge-to-correct + reinforcing feedback for beginners (1st/2nd-yr pre-med)
       with ONE high-stakes terminal branch reserved for research integrity.
     * Just-in-time science delivered as "science notes" and on-demand hints.

   Science is real and citable; see scenario-design.md for sources. The faculty
   partner should review before publishing.
   ============================================================================ */
(function (global) {
  "use strict";

  var SCENARIO = {
    version: 1,
    title: "The Glass Fish",
    subtitle: "A Research Quest in a Zebrafish Lab",

    // Shown on the title screen.
    intro: {
      role:
        "You're a first-year student. You're <em>pretty</em> sure you want medical school — " +
        "everyone you know does. To pad your application, you signed up for a summer rotation in a " +
        "developmental biology lab that studies how blood and lymphatic vessels build themselves.",
      goal:
        "Today you meet a dish of zebrafish embryos and a research problem nobody has solved yet. " +
        "Your goal: think like a scientist. Observe, decide, and follow the evidence. " +
        "Every choice earns <strong>Insight Points</strong> and shapes how your mentor sees you.",
      meta:
        "About 8–10 minutes · 6 decisions · no account, no personal data collected."
    },

    // The six scored decision nodes, in order. choices index = option index.
    nodes: [
      {
        id: "why-fish",
        art: "embryo",
        title: "Why a fish?",
        scene:
          "Dr. Rivera slides a Petri dish under the microscope and waves you over. Inside are dozens of " +
          "translucent zebrafish embryos, each barely bigger than a grain of rice, hearts already flickering. " +
          "“We study how vessels form,” she says. “We <em>could</em> use mice. Why do you think we use these little fish instead?”",
        prompt: "What's the strongest reason to choose zebrafish here?",
        hint:
          "Think about what you'd need to actually <em>watch</em> a blood vessel form. A mouse embryo develops " +
          "hidden inside the mother and is opaque. What's different about a fish embryo in a dish?",
        options: [
          {
            text: "The embryos are transparent and develop outside the mother, so we can watch vessels form in a living animal.",
            points: 15, optimal: true,
            kind: "reinforce",
            feedback:
              "Exactly the instinct of an imager. A zebrafish embryo is essentially see-through, fertilized and " +
              "growing in a dish, so you can put a <em>living</em> one under a microscope and film development as it happens.",
            science:
              "With a transgenic line like <em>Tg(fli1a:EGFP)</em>, the cells that line blood vessels glow green. " +
              "Under a confocal microscope you can literally watch a new vessel sprout, cell by cell, in real time."
          },
          {
            text: "Fish are cheaper and you get more of them than mice.",
            points: 6, optimal: false,
            kind: "nudge",
            feedback:
              "True, and not nothing — one pair can give hundreds of embryos a week, which is great for statistics. " +
              "But that's a bonus, not the superpower. The real reason is that you can <em>see inside a living one</em>."
          },
          {
            text: "Fish vessels are completely different from human vessels, so it's a clean fresh start.",
            points: 0, optimal: false,
            kind: "correct",
            feedback:
              "Actually the opposite is what makes zebrafish powerful. The genes and steps that build vessels are " +
              "remarkably <em>conserved</em> from fish to humans — which is exactly why discoveries here transfer to people."
          }
        ]
      },

      {
        id: "first-move",
        art: "edema",
        title: "Something's off",
        scene:
          "Dr. Rivera points to a corner of the dish. A handful of larvae look wrong: their bellies are puffy and " +
          "swollen, fluid pooling where their siblings are lean and sharp. “These came from the same clutch,” she says. " +
          "“Something in development went sideways. It's your project now. What's your first move?”",
        prompt: "You have a mysterious phenotype in front of you. What do you do first?",
        hint:
          "Good science describes <em>before</em> it disturbs. If you start changing things immediately, you won't have a " +
          "baseline to compare against. What should you understand about these larvae before you touch a single gene?",
        options: [
          {
            text: "Carefully image and characterize the affected larvae against their normal siblings before changing anything.",
            points: 15, optimal: true,
            kind: "reinforce",
            feedback:
              "That's the move. Observe and describe the phenotype first, with the healthy siblings as your built-in control. " +
              "You can't interpret an experiment until you know what “normal” and “broken” actually look like.",
            science:
              "Swelling like this — <em>edema</em> — is a classic clue that fluid isn't being cleared properly, " +
              "which often points toward the drainage system rather than the blood vessels themselves."
          },
          {
            text: "Start knocking out candidate genes right away to see what changes.",
            points: 5, optimal: false,
            kind: "nudge",
            feedback:
              "Hold on — if you perturb before you characterize, you won't know what your knockouts are even changing. " +
              "Describe the baseline phenotype first, then design perturbations against it."
          },
          {
            text: "Assume it's just a bad batch and discard those larvae.",
            points: 0, optimal: false,
            kind: "correct",
            feedback:
              "That “bad batch” could be the entire discovery. An unexpected phenotype that breeds true is a gift — " +
              "many famous findings started with someone refusing to throw away the weird ones."
          }
        ]
      },

      {
        id: "imaging",
        art: "confocal",
        title: "Choose your eyes",
        scene:
          "Time to look. The microscope room hums with a dozen options, from a simple dissecting scope to a confocal " +
          "rig worth more than your tuition. You also have a freezer of transgenic lines whose vessel cells fluoresce. " +
          "“How do you want to look at these?” Dr. Rivera asks.",
        prompt: "Which approach will actually show you how the vessels are built?",
        hint:
          "You care about a <em>process unfolding over time</em> in tissue you can barely see by eye. Which method keeps the " +
          "animal alive, makes the vessels visible, and lets you watch change happen?",
        options: [
          {
            text: "Live confocal time-lapse of a fluorescent vessel reporter, so you can film the vessels forming.",
            points: 15, optimal: true,
            kind: "reinforce",
            feedback:
              "The gold standard here. A fluorescent reporter plus a confocal lets you watch the vasculature build itself in " +
              "a living larva and spot exactly which vessels are present, missing, or malformed.",
            science:
              "In a sprouting vessel, a <em>tip cell</em> leads at the front, sensing growth-factor cues and extending fine " +
              "filopodia, while <em>stalk cells</em> follow behind and build the tube. You can see this in time-lapse."
          },
          {
            text: "Fix the larvae and cut thin histology sections to look at the anatomy.",
            points: 6, optimal: false,
            kind: "nudge",
            feedback:
              "You'll get lovely static anatomy — but you'll kill the animal and lose the dynamics. The whole point is that " +
              "vessel formation is a <em>process</em>; a single fixed snapshot can't show you how it went wrong over time."
          },
          {
            text: "Just look under a standard white-light dissecting scope.",
            points: 2, optimal: false,
            kind: "correct",
            feedback:
              "Vessels are nearly invisible under plain white light — without a fluorescent reporter you'd miss the very " +
              "detail you're hunting for. You need contrast that makes the vessels glow."
          }
        ]
      },

      {
        id: "interpret",
        art: "vessels",
        title: "Read the evidence",
        scene:
          "The green channel lights up the blood vasculature: the big <em>dorsal aorta</em> and <em>cardinal vein</em> run clean " +
          "down the trunk, and the <em>intersegmental vessels</em> climb between every muscle block like ladder rungs — all normal. " +
          "But a second reporter for the lymphatic system shows a gap: along the trunk, the <em>thoracic duct</em> simply isn't there. " +
          "Suddenly the swollen bellies make sense.",
        prompt: "Blood vessels look fine; the main trunk lymphatic is missing. Which process is broken?",
        hint:
          "Three words get mixed up: <em>vasculogenesis</em> (first vessels forming from scratch), <em>angiogenesis</em> (new blood " +
          "vessels sprouting from old ones), and <em>lymphangiogenesis</em> (lymphatic vessels forming). The blood side is intact, " +
          "and fluid isn't draining. Which one fits?",
        options: [
          {
            text: "Lymphangiogenesis — the lymphatic vessels failed to form, so fluid isn't drained and backs up as edema.",
            points: 15, optimal: true,
            kind: "reinforce",
            feedback:
              "You read it correctly. The blood plumbing is fine; the <em>drainage</em> network never formed, so fluid accumulates " +
              "and the belly swells. The phenotype and the imaging agree.",
            science:
              "The trunk's lymphatic vessels arise from precursors that bud off a vein, then migrate and assemble into the " +
              "thoracic duct. The transcription factor <em>Prox1</em> switches cells toward lymphatic identity. No duct → no drainage → edema."
          },
          {
            text: "Angiogenesis — blood-vessel sprouting is broken.",
            points: 4, optimal: false,
            kind: "correct",
            feedback:
              "Look again at your own images: the intersegmental vessels — the textbook readout of angiogenic sprouting — are " +
              "all present and normal. The defect is in the lymphatic system, not the blood vessels."
          },
          {
            text: "Vasculogenesis — the earliest vessels never formed from angioblasts.",
            points: 2, optimal: false,
            kind: "correct",
            feedback:
              "The dorsal aorta and cardinal vein — the first vessels, made by vasculogenesis — are right there and carrying " +
              "blood. The earliest steps worked fine; the problem comes later, in the lymphatics."
          }
        ]
      },

      {
        id: "design",
        art: "flask",
        title: "Prove it",
        scene:
          "You have a suspect: <em>vegfc</em>, a signal that lymphatic precursors need to hear in order to sprout. A hypothesis " +
          "isn't a finding, though. Dr. Rivera leans on the bench: “Okay. How do you actually <em>test</em> that vegfc is responsible?”",
        prompt: "Design the experiment. What's your plan?",
        hint:
          "Two ideas matter here: you need to <em>manipulate</em> the gene (not just observe it), and you need <em>controls</em> so " +
          "you can trust the result. What controls would convince a skeptic the effect is real and specific?",
        options: [
          {
            text: "Knock down vegfc and check for a missing duct — with wild-type siblings AND a rescue (re-supply vegfc) as controls.",
            points: 15, optimal: true,
            kind: "reinforce",
            feedback:
              "That's a clean design. The knockdown tests necessity; the wild-type siblings show the baseline; and the rescue " +
              "proves the effect is <em>specific</em> to vegfc rather than some incidental damage.",
            science:
              "A “rescue” — putting the gene's function back and watching the duct return — is the gold standard for showing " +
              "a phenotype is really caused by losing that gene, not by an off-target effect."
          },
          {
            text: "Knock out vegfc and, if the duct is missing, call it proven. Controls aren't really needed.",
            points: 5, optimal: false,
            kind: "nudge",
            feedback:
              "Tempting, but without controls you can't rule out off-target effects or simply a sick embryo. Add the wild-type " +
              "siblings and a rescue — that's what turns a suggestive result into a convincing one."
          },
          {
            text: "Just describe the mutant carefully in a paper — the correlation is strong enough.",
            points: 2, optimal: false,
            kind: "correct",
            feedback:
              "Correlation isn't causation. A beautiful description is a start, but to claim vegfc is <em>required</em> you have to " +
              "manipulate it and show the duct responds. Observation alone won't convince reviewers — or you."
          }
        ]
      },

      {
        id: "integrity",
        art: "night",
        title: "9 p.m., messy data",
        // This node has a TERMINAL branch (option index 1).
        terminalOption: 1,
        scene:
          "First run, late at night. The data are <em>messy</em>: most vegfc-disrupted larvae have no thoracic duct, but a few " +
          "look almost normal, and a couple of your controls look off too. Nothing is clean. The lab is empty. Your hypothesis " +
          "is <em>right there</em> if the noise would just disappear.",
        prompt: "It's late and the data are noisy. What do you do?",
        hint:
          "Real biology is variable — noise is information, not an enemy to be hidden. The honest move protects both the science " +
          "and the patients who might one day depend on it. What would a rigorous scientist do with a messy first run?",
        options: [
          {
            text: "Repeat it with more larvae, score the images blinded, and quantify the variability instead of hiding it.",
            points: 25, optimal: true,
            kind: "reinforce",
            feedback:
              "This is the actual heart of research. Replication and blinded, quantified scoring are how a real signal emerges " +
              "from noise. The variability you saw is biology — measure it, don't fear it.",
            science:
              "<em>Blinding</em> means scoring images without knowing which group each came from, so your hope can't tip the count. " +
              "It's one of the simplest, most powerful guards against fooling yourself."
          },
          {
            text: "Quietly drop the larvae that don't fit the hypothesis so the figure looks clean.",
            points: 0, optimal: false,
            kind: "terminal",
            feedback:
              "Stop. That's data fabrication. Cherry-picking the results that fit your story is research misconduct — it ends " +
              "careers, retracts papers, and can put real patients at risk when others build on a false result. The run ends here.",
            science:
              "Integrity isn't a side rule of science; it <em>is</em> the science. A result you faked tells you nothing true about " +
              "the world. Replicate, report what you actually saw, and let the data speak."
          },
          {
            text: "Call it for the night and leave the larvae — research is too messy to deal with right now.",
            points: 6, optimal: false,
            kind: "nudge",
            feedback:
              "Resting a tired brain is genuinely fine. But the answer was one careful, blinded repeat away — messiness isn't a " +
              "dead end, it's the normal texture of discovery. Tomorrow, repeat it properly."
          }
        ]
      }
    ],

    // Badges (flair) awarded for specific optimal choices.
    badges: [
      { id: "model",      name: "Model Thinker",      icon: "🐟", when: function (c) { return c[0] === 0; }, desc: "Chose zebrafish for live imaging." },
      { id: "sharp",      name: "Sharp Eye",          icon: "🔍", when: function (c) { return c[1] === 0; }, desc: "Observed before perturbing." },
      { id: "imager",     name: "Imaging Ace",        icon: "🔬", when: function (c) { return c[2] === 0; }, desc: "Picked live confocal time-lapse." },
      { id: "detective",  name: "Lymphatic Detective",icon: "🧭", when: function (c) { return c[3] === 0; }, desc: "Correctly read a lymphatic defect." },
      { id: "controls",   name: "Control Freak",      icon: "⚖️", when: function (c) { return c[4] === 0; }, desc: "Designed proper controls + rescue." },
      { id: "rigor",      name: "Rigorous Scientist", icon: "🏅", when: function (c) { return c[5] === 0; }, desc: "Chose replication over a clean lie." }
    ],

    maxScore: 100
  };

  // --- Scoring -------------------------------------------------------------
  // Given an array of chosen option indices (one per node, in order), returns a
  // rich breakdown used by both the game's ending and the instructor decoder.
  function score(choices, terminalFlag) {
    var nodes = SCENARIO.nodes;
    var total = 0;
    var perNode = [];
    var terminal = !!terminalFlag;

    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var idx = (choices && typeof choices[i] === "number") ? choices[i] : 0;
      var opt = node.options[idx] || node.options[0];
      total += opt.points;
      if (node.terminalOption !== undefined && idx === node.terminalOption) terminal = true;
      perNode.push({
        nodeId: node.id,
        title: node.title,
        choiceIndex: idx,
        optionText: opt.text,
        points: opt.points,
        optimal: !!opt.optimal,
        kind: opt.kind
      });
    }

    var badges = [];
    for (var b = 0; b < SCENARIO.badges.length; b++) {
      // Integrity badge is void on a terminal (fabrication) run.
      if (terminal && SCENARIO.badges[b].id === "rigor") continue;
      if (SCENARIO.badges[b].when(choices || [])) badges.push(SCENARIO.badges[b]);
    }

    return {
      score: total,
      max: SCENARIO.maxScore,
      percent: Math.round((total / SCENARIO.maxScore) * 100),
      perNode: perNode,
      badges: badges,
      terminal: terminal,
      tier: tierFor(total, terminal)
    };
  }

  function tierFor(total, terminal) {
    if (terminal) {
      return {
        key: "terminal",
        label: "Integrity Lesson",
        line: "The run ended on a fabrication choice. Real data — even messy data — is the only kind worth having. Run it again, honestly."
      };
    }
    if (total >= 85) {
      return {
        key: "rising",
        label: "Rising Scientist",
        line: "Dr. Rivera wants you on the abstract as a co-author. You came to pad an application and found a question worth chasing."
      };
    }
    if (total >= 60) {
      return {
        key: "promising",
        label: "Promising Trainee",
        line: "Solid instincts and real progress. A couple more rotations and you'll be running your own experiments."
      };
    }
    return {
      key: "curious",
      label: "Curious Newcomer",
      line: "You got through it — and you saw what discovery feels like. Come back next week; the best scientists are the ones who return."
    };
  }

  SCENARIO.score = score;
  SCENARIO.tierFor = tierFor;
  global.SCENARIO = SCENARIO;

})(typeof window !== "undefined" ? window : this);
