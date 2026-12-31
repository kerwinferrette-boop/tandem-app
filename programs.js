// ═══════════════════════════════════════════════════════
// TANDEM — Static Data: icon registry + goal-adaptive program library
// Extracted from tandem.html on 2026-06-11 (5k-line modularization, Item C).
// Loaded via <script src="programs.js"> BEFORE the main script block.
// Exposes globals: ICONS, svgIcon, renderIcons, PHASES, VIDEO_IDS, getProgram
// ═══════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════
// ICONS — inline Lucide-style SVG registry (no emoji)
// ═══════════════════════════════════════════════════════
const ICONS = {
  home:'<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9v11h13V9"/><path d="M10 20v-6h4v6"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
  trophy:'<path d="M7 4h10v4a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4.5a2 2 0 0 0 2.2 4M17 6h2.5a2 2 0 0 1-2.2 4"/><path d="M12 13v4M9 21h6M10.5 17h3"/>',
  flame:'<path d="M12 2.5c.8 3.2 3.8 4.2 3.8 8a3.8 3.8 0 0 1-7.6 0c0-1 .4-1.9 1-2.8.6 1.8 1.9 1.7 1.9.1 0-1.9-1-2.9.9-5.4Z"/>',
  dumbbell:'<path d="M6.5 7v10M4 9.5v5M17.5 7v10M20 9.5v5M6.5 12h11"/>',
  zap:'<path d="M13 2 4 14h7l-2 8 9-12h-7l2-8Z"/>',
  sprout:'<path d="M12 22v-9M12 13c0-3-2.2-5-5.2-5 0 3 2.2 5 5.2 5ZM12 13c0-3 2.2-6 5.2-6 0 3-2.2 6-5.2 6Z"/>',
  cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.2 5.2 7.3 7.3M16.7 16.7l2.1 2.1M18.8 5.2 16.7 7.3M7.3 16.7l-2.1 2.1"/>',
  activity:'<path d="M3 12h4l2.5 7 5-14L17 12h4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  sunrise:'<path d="M12 3v5M4.5 19h15M2.5 16h2M19.5 16h2M6.8 8.8 5.7 7.7M18.3 7.7l-1.1 1.1M8 16a4 4 0 0 1 8 0"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.6 1.6M17.4 17.4 19 19M19 5l-1.6 1.6M6.6 17.4 5 19"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5Z"/>',
  footprints:'<path d="M8 6c1.1 0 2 1.3 2 4s-.9 4-2 4-2-1.8-2-4 .9-4 2-4ZM6 16.5c0 1.7.9 2.5 2 2.5s2-.8 2-2M16 4c1.1 0 2 1.3 2 4s-.9 4-2 4-2-1.8-2-4 .9-4 2-4ZM14 14.5c0 1.7.9 2.5 2 2.5s2-.8 2-2"/>',
  yoga:'<circle cx="12" cy="4.5" r="2"/><path d="M12 7.5v5M6 21l6-8.5L18 21M5 13h14"/>',
  key:'<circle cx="8" cy="8" r="4"/><path d="m11 11 9 9M16.5 16.5 18.5 14.5M18.5 18.5 20.5 16.5"/>',
  medal:'<circle cx="12" cy="14.5" r="5"/><path d="M12 12v5M9.5 14.5h5M9 3 12 9 15 3M8 9.5 5.5 3M16 9.5 18.5 3"/>',
  clipboard:'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9.5 10h5M9.5 14h5M9.5 18h3"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  chart:'<path d="M3 21h18M7 21v-7M12 21V8M17 21v-10"/>',
  plate:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.5"/>',
  save:'<path d="M5 3h11l3 3v15H5V3ZM8.5 3v5h6V3M8.5 21v-7h7v7"/>',
  alert:'<path d="M12 3 21 19H3L12 3ZM12 10v4M12 17h.01"/>',
  swap:'<path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 20l-4-4 4-4"/>',
  duel:'<circle cx="9" cy="8" r="3.5"/><circle cx="16.5" cy="9" r="2.8"/><path d="M2.5 20c0-3.6 3-5.5 6.5-5.5s6.5 1.9 6.5 5.5M15 14.6c3.4-.3 6.5 1.4 6.5 5"/>'
};
function svgIcon(name, size){
  const p = ICONS[name]; if(!p) return '';
  return `<svg viewBox="0 0 24 24" width="${size||'1em'}" height="${size||'1em'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
}
function renderIcons(root){
  (root||document).querySelectorAll('[data-icon]').forEach(el=>{
    if(el.dataset.iconDone==='1') return;
    el.innerHTML = svgIcon(el.getAttribute('data-icon'), el.getAttribute('data-icon-size')||'1em');
    el.dataset.iconDone='1';
  });
}

// ═══════════════════════════════════════════════════════
// GOAL-ADAPTIVE PROGRAM LIBRARY
// ═══════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════
// LOAD PROGRESSION — RULED 2026-08-23. The step is a PERCENTAGE of the current
// load. It is never a fixed pound increment.
//
// What was here: `incComp`/`incAcc`, a flat 2.5/5/10 lb step. That charges the
// same absolute jump to a 400 lb squat (+1.3%) and a 20 lb lateral raise (+25%),
// which are not the same stimulus in any framework. `pctTop`/`pctInc` sat beside
// them, read by nothing — dead since the file was written.
//
// SHOULD (research-report (8).pdf's OWN citation [8] — ACSM position stand,
// "Progression models in resistance training for healthy adults",
// PMID 19204579): "a 2-10% increase in load [should] be applied when the
// individual can perform the current workload for one to two repetitions over
// the desired number." The increment is a percentage; the trigger is a rep
// surplus. NSCA states the same rule with the multi-joint / single-joint split
// made explicit — "core" (multi-joint) lifts progress at roughly double the rate
// of "assistance" (single-joint) work (upper assistance 2.5-5% against lower core
// 5-10%+ for intermediates; 1-2% against 5% for novices).
//
// DID: `pctComp` below is the per-phase compound rate. Every value is one of the
// old `pctInc` numbers, which are Kerwin's authored figures — the change here is
// that they are now READ, and that each has been checked to sit inside ACSM's
// cited 2-10% band. No new per-phase number is invented. The accessory rate is
// DERIVED, not tabulated (same reason D21's ladder derives its rungs): it is
// pctComp x ACCESSORY_PROGRESSION_RATIO, clamped back into the band. See
// progressionPct() below for the ratio's citation.
//
// FLAGGED, NOT FILLED: ACSM/NSCA's trigger is the "2-for-2 rule" — two reps over
// goal on TWO CONSECUTIVE sessions. Tandem retains only the single most recent
// session per lift (`tandem_lastsets` holds one entry per exercise name), so the
// rep half is enforceable today and the two-sessions half is not. The rep half
// ships; the consecutive-session half needs a history change and is Kerwin's call.
// ═══════════════════════════════════════════════════════

// Multi-joint lifts progress at roughly twice the rate of single-joint work. The
// ratio is read off NSCA's own paired bands rather than invented: novice 5% lower-
// body core against 1-2% upper assistance, intermediate/advanced 5-10%+ core
// against 2.5-5% assistance. Both pairs sit near 2:1, so accessories take half the
// phase's compound rate. Clamped back into ACSM's 2-10% band by progressionPct(),
// which is load-bearing: build_muscle's peak phase is 3%, and half of that is 1.5%.
const ACCESSORY_PROGRESSION_RATIO = 0.5;

// ── Loadable-weight rounding — the ONE home for both granularities ──
// Declared here (the shared layer, loaded first) and used from tandem.html too. They
// are deliberately NOT redeclared there: top-level `const` lives in the shared global
// lexical environment, so a second declaration is a hard SyntaxError that takes the
// whole app down. Verified by running it rather than by reasoning about it — the same
// shared-scope behaviour holds inside node:vm, so the gates exercise the real thing.
//
// Equipment-representability constants, NOT prescriptions. They differ on purpose:
const PRESCRIPTION_STEP_LBS = 5;    // barbell plates load in pairs → 5 lb granularity
const LOAD_STEP_LBS = 2.5;          // smallest adjustment: micro-plates / low-end dumbbells
function roundToStep(w) { return Math.round(w / LOAD_STEP_LBS) * LOAD_STEP_LBS; }
const PROGRESSION_PCT_MIN = 2;   // ACSM position stand, PMID 19204579
const PROGRESSION_PCT_MAX = 10;  // ACSM position stand, PMID 19204579

// ── The ONE home for a generated exercise's default prescription ──
// Both engines built this inline and identically — `e.unit==='sec' ? (e.secs || 45) : 10`
// at getSingleDay's mk() and at buildDynamicProgram's emitter. Two copies of a number
// is the drift D19/D21/D24 all had to police, and the `|| 45` half was an INVENTED
// default on top of it: no source prescribes a 45-second hold, and the comment beside
// it cited only "Kerwin 2026-07-13, 45 default".
//
// It is kept rather than deleted (unlike D23's REST_SECONDS) for one reason, and the
// reason is what makes it defensible: it is provably UNREACHABLE. Every `unit:'sec'`
// entry in EXERCISE_BANK declares its own `secs` (Plank 60 / Side Plank 45 / Hollow
// Body Hold 30 / Copenhagen Plank 30 / McGill Curl-Up 10), and D25 asserts that, so this branch is a guard
// against a malformed future bank entry, not a prescription anyone receives. The day it
// CAN fire, the gate fails first and the bank gets fixed — which is the point.
//
// DEFAULT_REPS is a placeholder for LOADED work only: the render layer resolves weighted
// non-core work through effectiveReps() (D10/D14), so there it survives only where a phase
// has not spoken. For CORE it is NOT a placeholder - tandem.html reads `ex.r` for core
// (anchorReps / getRecommendation's repTarget), so this uncited 10 IS what a user is shown.
const TIMED_HOLD_FALLBACK_SECS = 45;
const DEFAULT_REPS = 10;
function defaultPrescription(e) {
  // Routed through the declared basis (BUG-95, below). A tagless or malformed entry falls back to
  // the EXISTING unit-based behaviour inside prescriptionBasis(), so every output is unchanged.
  return prescriptionBasis(e) === 'authored-secs-uncited' ? ((e && e.secs) || TIMED_HOLD_FALLBACK_SECS) : DEFAULT_REPS;
}

// ── CORE-BLOCK PRESCRIPTION PROVENANCE (BUG-95, plumbing only) ──────────────────
// Every core movement (bank `category:'core'`, static literal `isCore:true`) declares WHERE its
// prescription comes from in an `rxBasis` tag. The tag is PROVENANCE, not a value: no rep or
// seconds number lives in it, and none is authored anywhere by this mechanism.
//   flat-default-uncited   rep-based; prescription = DEFAULT_REPS (10). That 10 is UNCITED: no
//                          canonical source prescribes it (BUG-95 audit, 2026-08-17). It is the
//                          existing behaviour, shipped to every rep-based core slot, kept ONLY
//                          until Kerwin ratifies per-movement values.
//   authored-secs-uncited  timed; prescription = the entry's own `secs`. Kerwin set it 2026-07-13;
//                          D25 notes the sources are silent on isometric durations.
//   legacy-static-uncited  the hand-authored static programs' own `r`. Authored, never cited.
// The tag lives on the bank entry / static literal and is deliberately NOT copied onto the
// emitted exercise (makeEx / mk() pick fields explicitly), so generated output is byte-identical.
// `prescriptionBasis` is the one reader and falls back to the EXISTING behaviour when a tag is
// absent, and `defaultPrescription` above is its live caller (so the tag is read by the generator,
// not only by the gate). scripts/core-rx-provenance-smoke.mjs fails if any core entry omits the tag.
// Ungoverned and NOT touched here: core SETS and core VOLUME (D6 excludes core; see below).
const RX_BASES = ['flat-default-uncited', 'authored-secs-uncited', 'legacy-static-uncited'];
function prescriptionBasis(e) {
  if (e && RX_BASES.indexOf(e.rxBasis) !== -1) return e.rxBasis;
  return e && e.unit === 'sec' ? 'authored-secs-uncited' : 'flat-default-uncited';
}

// ── The ONE home for an untrained lifter's STARTING load ──────────────────────
// This number had FOUR copies. Three of them disagreed, and two of those three
// were keyed by exercise names that do not exist:
//
//   programs.js buildDynamicProgram  NSCA_DEFAULTS + baseW()   sex-aware, correct names
//   programs.js getSingleDay         defW()                    SEX-BLIND, no matrix, no oneRmFactor
//   programs.js materializeTemplate  defW(eq)                  SEX-BLIND, equipment string only
//   tandem.html DEFAULT_WEIGHTS      getWeekTarget's 'default' sex-aware, 5 DEAD KEYS
//
// Verified by running, not by reading:
//   • The one-off prescribed a woman 95 lb on a barbell press where her own weekly
//     program prescribed 55 — a 73% over-prescription, for the app's second user,
//     on the flagship "Build Me a Workout" surface.
//   • tandem.html's DEFAULT_WEIGHTS names 'Barbell Squat' / 'Barbell Bench Press' /
//     'Overhead Press' / 'Leg Curl'. EXERCISE_BANK calls them 'Barbell Back Squat' /
//     'Flat Barbell Press' / 'Barbell Overhead Press' / 'Lying Leg Curl'. So 4 of 13
//     male entries and 1 of 12 female entries were unreachable — including the three
//     heaviest lifts a man is prescribed. That branch has been silently dead since
//     EPIC-9 and no gate could see it, because a lookup miss is not an error.
//
// SEED_WEIGHTS is the surviving matrix — the NSCA-informed one whose keys all resolve
// (0 dead keys, asserted by D26). No number is new here; the dead-named copy is
// deleted rather than "reconciled", because reconciling would have meant inventing
// values for names the bank does not have.
//
// Source: Notion EPIC-9 default-weight matrices (NSCA-informed untrained-lifter
// starting loads). ⚠️ The matrix is a starting GUESS by design — D11 governs what
// happens next, and a single logged set replaces it with an earned number.
const SEED_WEIGHTS = {
  female: {
    'Hip Thrust': 45, 'Barbell Hip Thrust': 45,
    'Romanian Deadlift': 35, 'DB RDL': 35,
    'Goblet Squat': 25,
    'Bulgarian Split Squat': 15,
    'DB Bench Press': 20,
    'Dumbbell Row': 25,
    'Lat Pulldown': 40,
    'Arnold Press': 15,
    'Cable Lateral Raise': 7.5,
    'Single-Arm Cable Lateral Raise': 7.5,
    'Lying Leg Curl': 30, 'Seated Leg Curl': 30, 'Single-Leg Curl': 15,
    'Back Extension': 0,
    'Cable Kickback': 15,
    'Leg Extension': 30
  },
  male: {
    'Barbell Back Squat': 135, 'Hack Squat': 135,
    'Romanian Deadlift': 135,
    'Leg Press': 180,
    'Flat Barbell Press': 135,
    'DB Bench Press': 50,
    'Barbell Row': 95,
    'Dumbbell Row': 50,
    'Lat Pulldown': 80,
    'Barbell Overhead Press': 75,
    'Cable Lateral Raise': 15,
    'Single-Arm Cable Lateral Raise': 15,
    'Lying Leg Curl': 60, 'Seated Leg Curl': 60, 'Single-Leg Curl': 30,
    'Back Extension': 0,
    'Leg Extension': 70
  }
};

// Generic per-equipment floor, used only where the matrix is silent.
const SEED_BASE_LBS = {
  female: { barbell: 55, machine: 40, cable: 20, dumbbell: 15 },
  male:   { barbell: 95, machine: 70, cable: 35, dumbbell: 35 }
};

function isFemaleSex(sex) {
  const s = String(sex == null ? '' : sex).toLowerCase();
  return s === 'f' || s === 'female';
}

// canonicalSex — the stored form, 'F' | 'M' | null. Onboarding and users.sex use F/M; the profile
// pills used male/female and an 'X' (other) option until 2026-11-17, when Kerwin ruled sex is M/F
// only ("Make it M/F"). Anything else (legacy 'other', blank) is null: unset, so the user picks.
function canonicalSex(sex) {
  const s = String(sex == null ? '' : sex).toLowerCase();
  return (s === 'f' || s === 'female') ? 'F' : (s === 'm' || s === 'male') ? 'M' : null;
}

// Lazy name index. EXERCISE_BANK is keyed by slug; every caller that has only a
// display name (tandem.html's getWeekTarget) needs the entry to read equipment
// and oneRmFactor off it, and a second hand-maintained name table is exactly what
// this whole block exists to delete.
// Cardio blocks name the machine and the protocol together ("Rower — Intervals"), so each such name is
// linked to its machine here (BUG-281, Kerwin 2026-12-24, option B). A link carries the machine's
// details only, NEVER a weight: every load path checks that the entry's own name was asked for.
const CARDIO_MACHINES = {
  'Incline Treadmill — Zone 2': 'incline-treadmill', 'Incline Treadmill — Intervals': 'incline-treadmill',
  'Incline Treadmill Walk': 'incline-treadmill', 'Stationary Bike — Zone 2': 'stationary-bike',
  'Bike — Easy Zone 2': 'stationary-bike', 'Bike — Sprint Intervals': 'stationary-bike',
  'Rower — Intervals': 'rower', 'KB Swing — Intervals': 'kb-swing', 'Elliptical or Rower': 'elliptical',
};
const _seedBankByName = {};
function bankEntryByName(name) {
  if (!name) return null;
  if (!_seedBankByName.__built) {
    for (const e of Object.values(EXERCISE_BANK)) if (e && e.name) _seedBankByName[e.name] = e;
    Object.defineProperty(_seedBankByName, '__built', { value: true });
  }
  return _seedBankByName[name] || EXERCISE_BANK[CARDIO_MACHINES[name]] || null;
}


// seedWeight(entry, { sex, dbCap }) → starting lb for an untrained lifter, or 0 for
// bodyweight/band. Matrix first, then the generic equipment floor scaled by the
// exercise's own oneRmFactor.
//
// ⚠️ FLAGGED, NOT SILENTLY CHANGED: the cable branch applies neither oneRmFactor nor
// step-rounding, while barbell/machine round to PRESCRIPTION_STEP_LBS and dumbbell
// rounds to LOAD_STEP_LBS and honours the user's dumbbell cap. That asymmetry is
// inherited verbatim from baseW() and is preserved here on purpose — cable stacks
// come in fixed, machine-specific increments that neither constant describes, and no
// source in the repo says what a cable step should be. Normalising it would be
// inventing a number to make the function look tidier. Raised for a ruling.
function seedWeight(entry, opts) {
  const e = entry || {};
  const o = opts || {};
  const key = isFemaleSex(o.sex) ? 'female' : 'male';
  const cap = (Number.isFinite(o.dbCap) && o.dbCap > 0) ? o.dbCap : Infinity;

  const named = SEED_WEIGHTS[key][e.name];
  // Matrix dumbbell entries are per-hand — still respect the user's cap.
  if (named != null) return e.equipment === 'dumbbell' ? Math.min(named, cap) : named;

  const base = SEED_BASE_LBS[key][e.equipment];
  if (base == null) return 0;                       // bodyweight / band
  const f = e.oneRmFactor || 1.0;
  if (e.equipment === 'cable') return base;         // see the flag above
  if (e.equipment === 'dumbbell') return Math.min(roundToStep(base * f), cap);
  return Math.round(base * f / PRESCRIPTION_STEP_LBS) * PRESCRIPTION_STEP_LBS;
}

// progressionPct(phase, compound) — the ONE place a progression rate is decided.
// Returns a percentage (e.g. 8 means +8% of the current working load).
function progressionPct(phase, compound) {
  const base = Number(phase && phase.pctComp);
  if (!Number.isFinite(base) || base <= 0) return PROGRESSION_PCT_MIN;
  const raw = compound ? base : base * ACCESSORY_PROGRESSION_RATIO;
  return Math.min(PROGRESSION_PCT_MAX, Math.max(PROGRESSION_PCT_MIN, raw));
}

// Phase definitions per goal
const PHASES = {
  fat_burn: [
    // Science audit 2026-07-22 (Finding 1): Fat Burn is high-rep circuits by its 5-Goal Taxonomy
    // definition. Reps stay HIGH (12-15) across every block; progress by adding LOAD, never by
    // dropping into strength reps. Short rest + the circuit/superset structure drive the metabolic
    // (EPOC) stimulus. Enforced by doctrine D10.
    {name:'Metabolic Foundation', intent:'High-rep circuit work with short rest to build work capacity. Reps stay high — progress by adding load, not by dropping reps (fat loss is metabolic, not maximal).', weeks:[1,3],  reps:'15·14·13', restComp:60,  restAcc:45,  pctComp:10},
    {name:'Metabolic Build',      intent:'Add load at the same high-rep range, short rest held. Muscle is preserved under the deficit while metabolic demand stays high.',                                     weeks:[4,6],  reps:'15·13·12', restComp:60,  restAcc:45,  pctComp:10},
    {name:'Metabolic Power',      intent:'Densest phase — high reps, minimal rest, circuit/superset structure drives EPOC. Load keeps climbing within the high-rep range.',                                   weeks:[7,9],  reps:'14·13·12', restComp:75,  restAcc:45,  pctComp:8},
    {name:'Peak Conditioning',    intent:'Leanest, most conditioned phase — still high-rep. You are lifting more load at 12-15 reps than in week 1.',                                                        weeks:[10,12],reps:'15·13·12', restComp:75,  restAcc:45,  pctComp:6}
  ],
  build_muscle: [
    // Science audit 2026-07-22 (Finding 2, Kerwin-approved): Build Muscle stays in the HYPERTROPHY
    // band (6-15) the whole program — it never drops to 1-5 rep max-strength work (that is the
    // separate Strength goal, and reps 5-30 give equivalent hypertrophy when volume-equated to
    // failure, so there is no size benefit to going lower). Periodization comes from the volume
    // ramp + load progression, not from sliding into strength reps. Enforced by doctrine D10.
    {name:'Hypertrophy Foundation',intent:'Establish movement patterns and work capacity. Volume descends within the block — technique then load. Reps stay in the hypertrophy range.',                        weeks:[1,3],  reps:'12·10·8',  restComp:120, restAcc:75,  pctComp:8},
    {name:'Hypertrophy Build',     intent:'Add load, hold volume. Growth accelerates as the working weight climbs at 8-11 reps.',                                                                            weeks:[4,6],  reps:'11·9·8',   restComp:120, restAcc:75,  pctComp:6},
    {name:'Hypertrophy Intensify', intent:'Heavier compounds at the bottom of the hypertrophy range. Highest mechanical-tension stimulus of the program — still hypertrophy, not maximal strength.',          weeks:[7,9],  reps:'10·8·7',   restComp:135, restAcc:90,  pctComp:5},
    {name:'Peak Hypertrophy',      intent:'Peak load at the 6-8 rep floor of the hypertrophy range. Strongest you have been at every lift — without dropping into 1-5 rep max-strength work.',                weeks:[10,12],reps:'9·7·6',    restComp:150, restAcc:90,  pctComp:3}
  ],
  transform: [
    {name:'Recomp Foundation',    intent:'Moderate deficit, high protein, progressive overload. Rep range descends across 3 weeks — establishes the work capacity base.',    weeks:[1,3],  reps:'12·10·8',  restComp:90,  restAcc:60,  pctComp:8},
    {name:'Recomp Build',         intent:'Add load, maintain intensity. Muscle grows while fat continues to drop. Floor at 8 reps — no heavier in a deficit.',             weeks:[4,6],  reps:'10·9·8',   restComp:90,  restAcc:60,  pctComp:6,
     subs:{
       // Evidence-informed pressing progression (Fonseca et al. 2014 JSCR — exercise variation > load variation for balanced hypertrophy).
       // Foundation: DB Bench (stabilisers, bilateral parity). Build: Incline DB (adds upper-pec angle, same implement — ~86% of flat DB strength).
       'tr-dbench': {id:'tr-incdb',  name:'Incline DB Press', badge:'compound',
         why:'An incline press biases the upper (clavicular) chest: in an 8-week trial in untrained men an incline-press group grew the uppermost chest site more than a flat-press group (Chaves et al. 2020, PMC7449336). Set the bench to about 30°: in a five-angle EMG study upper-chest activity was highest at about 30°, and from 45° up the front delts were the most active muscle; the 30° peak was not clearly above a flat bench (Rodríguez-Ridao et al. 2020, PMC7579505). DB variation adds deeper bottom-position stretch versus barbell. Evidence-informed progression: same implement (dumbbell), adds upper-pec angle. Fonseca et al. 2014 — varied exercises produce greater balanced hypertrophy than repeating the same movement.',
         cues:['Set bench to 30° — not steeper','Elbows at 60–70° from torso, not flared to 90°','Full stretch at bottom without shoulder impingement','Drive up and slightly in — slight arc, not straight up']},
       'trf-bench': {id:'trf-incdb', name:'Incline DB Press', badge:'compound',
         why:'An incline press biases the upper (clavicular) chest: in an 8-week trial in untrained men an incline-press group grew the uppermost chest site more than a flat-press group (Chaves et al. 2020, PMC7449336). Set the bench to about 30°: in a five-angle EMG study upper-chest activity was highest at about 30°, and from 45° up the front delts were the most active muscle; the 30° peak was not clearly above a flat bench (Rodríguez-Ridao et al. 2020, PMC7579505). DB variation adds deeper bottom-position stretch versus barbell. Evidence-informed progression: same implement (dumbbell), adds upper-pec angle.',
         cues:['Set bench to 30° — not steeper','Elbows at 60–70° from torso, not flared to 90°','Full stretch at bottom without shoulder impingement','Drive up and slightly in — slight arc, not straight up']}
     }},
    {name:'Recomp Power',         intent:'Heaviest phase. Body composition changes become visually apparent. 8-rep floor maintained throughout.',                           weeks:[7,9],  reps:'9·8·8',    restComp:120, restAcc:75,  pctComp:5,
     subs:{
       // Power phase: moves from DB to barbell (higher absolute load ceiling). Keeps 30° angle — same upper-pec stimulus, adds barbell strength capacity.
       'tr-dbench': {id:'tr-libar',  name:'Low Incline Barbell Press', badge:'compound',
         why:'Barbell load ceiling for the power phase. Same vector as the Incline DB from Build, now with barbell to allow heavier absolute loading needed for the power phase.',
         cues:['Retract scapula into the bench','Lower bar to mid-chest','Drive through heels to the floor','Full lockout at top']},
       'trf-bench': {id:'trf-libar', name:'Low Incline Barbell Press', badge:'compound',
         why:'Barbell load ceiling for the power phase. Same vector as the Incline DB from Build, now with barbell to allow heavier absolute loading needed for the power phase.',
         cues:['Retract scapula into the bench','Lower bar to mid-chest','Drive through heels to the floor','Full lockout at top']}
     }},
    {name:'Recomp Peak',          intent:'The results phase. Scale may barely move but the mirror tells the real story. Load is at its peak — 8 reps all week.',           weeks:[10,12],reps:'8·8·8',    restComp:120, restAcc:75,  pctComp:3,
     subs:{
       // Peak phase: flat barbell — maximum mechanical advantage and absolute load for peak strength expression.
       'tr-dbench': {id:'tr-flatbar',  name:'Flat Barbell Press', badge:'compound',
         why:'Flat barbell pressing lets the pec major work against heavy loads at peak week. Peak phase is where the progression culminates — standard strength expression movement.',
         cues:['Retract and depress scapula into bench','Bar path: mid-chest to above lower pec','Drive heels into floor throughout','Full lockout without shoulder impingement']},
       'trf-bench': {id:'trf-flatbar', name:'Flat Barbell Press', badge:'compound',
         why:'Flat barbell pressing lets the pec major work against heavy loads at peak week. Peak phase is where the progression culminates — standard strength expression movement.',
         cues:['Retract and depress scapula into bench','Bar path: mid-chest to above lower pec','Drive heels into floor throughout','Full lockout without shoulder impingement']}
     }}
  ],
  strength: [
    // 5-Goal Taxonomy (Notion 399ca37f935b81f193b4dd0d13775888): Strength = max force output.
    // 1-5 reps @ 85-100% 1RM, 3-5 min rest on primary lifts, heavy compound-first, ZERO
    // supersets on primary lifts (doctrine D8 clause 1, SAFETY — no override path).
    // Canonical Reference §2: Strength 1-5 reps / 85-100% / 1-2 RIR / 3-5 min rest; §3:
    // accessory work AFTER the main lift is hypertrophy-supportive, so restAcc stays 90s.
    // Peak week uses heavy doubles, not true 1RM singles — engineering call (disclosed,
    // not cited): unsupervised two-person app, no spotter; the taxonomy's 1-5 band
    // licenses doubles without requiring max-single testing. pctComp runs 5→2 (inside
    // D24's ACSM 2-10 band) — near-maximal loads progress slower than hypertrophy loads;
    // the specific curve is an engineering call, disclosed like D20's values.
    {name:'Strength Foundation', intent:'Groove heavy technique at 5s. Bar speed and position first — the nervous system learns the pattern before the load peaks. Long rest IS the work: full recovery between sets is what lets every set stay maximal.', weeks:[1,3],  reps:'5·5·4', restComp:180, restAcc:90, pctComp:5},
    {name:'Strength Build',      intent:'Load climbs, reps drop to 4s. Every set heavy, every rep crisp — no grinding. Accessories stay moderate to support the primary lifts without stealing recovery from them.',                                       weeks:[4,6],  reps:'4·4·3', restComp:210, restAcc:90, pctComp:4},
    {name:'Strength Intensify',  intent:'Triples and doubles at near-maximal load, 1-2 reps in reserve. Rest stretches toward 4 minutes — force output is the goal, accumulated fatigue is the enemy.',                                                    weeks:[7,9],  reps:'3·3·2', restComp:240, restAcc:90, pctComp:3},
    {name:'Peak Strength',       intent:'Realization block — heavy doubles at the top of the cycle. The strongest you have been on every primary lift. Full 5-minute rest before each top set.',                                                          weeks:[10,12],reps:'2·2·2', restComp:300, restAcc:90, pctComp:2}
  ],
  maintenance: [
    // 5-Goal Taxonomy (same page): Maintenance = hold current strength/size at lower time
    // cost. Canonical Reference §2: Maintenance 6-10 reps / 65-80% 1RM / 2-3 RIR /
    // 60-120s rest. Volume sits at MAV, never MRV (doctrine D8 clause 2, SCIENCE_DEFAULT).
    // pctComp sits at/near PROGRESSION_PCT_MIN — retention, not overload, is the goal;
    // the flat curve is an engineering call, disclosed.
    {name:'Maintain Foundation', intent:'Re-establish every movement pattern at comfortable loads, 2-3 reps in reserve. Nothing here should feel like a grind — the stimulus to KEEP muscle is far smaller than the stimulus it took to build it.', weeks:[1,3],  reps:'10·9·8', restComp:120, restAcc:60, pctComp:3},
    {name:'Maintain Hold',       intent:'Hold the working loads. Volume sits at MAV — enough stimulus to keep every adaptation, and no more time than that requires.',                                                                             weeks:[4,6],  reps:'9·8·8',  restComp:120, restAcc:60, pctComp:2},
    {name:'Maintain Refresh',    intent:'Slight rep re-expansion for variety at the same loads. Flexible scheduling is part of this goal\u2019s definition — a moved session beats a missed one.',                                                     weeks:[7,9],  reps:'10·8·7', restComp:120, restAcc:60, pctComp:2},
    {name:'Maintain Steady',     intent:'Close the cycle where it started: strength and size held, at a fraction of the weekly time a growth phase costs.',                                                                                        weeks:[10,12],reps:'8·7·6',  restComp:120, restAcc:60, pctComp:2}
  ]
};

// ── Exercise library by goal + days ──
// YouTube IDs are real tutorial videos for each movement
const VIDEO_IDS = {
  'Low Incline Barbell Press':  'DbFgADa2PL8',
  'Arnold Press':               'hmEGkvxmCl0',
  'Cable Low-to-High Fly':      'pYcpY20QaE8',
  'Cable Lateral Raise':        '8IHpPAAZTCk',
  'Tricep Overhead Extension':  'nRiJVZDpdL0',
  'Tricep Rope Pushdown':       '2-LAMcpzODU',
  'Romanian Deadlift':          'JCXUYuzwNrM',
  'Hip Thrust':                 'SEdqd1n0cvg',
  'Lying Leg Curl':             'ELOCsoDSmrg',
  'Cable Pull-Through':         'sSNGZzfMqE8',
  'Standing Calf Raise':        'gwLzBJYoWlA',
  'Lat Pulldown':               'CAwf7n6Luuc',
  'Seated Cable Row':           'UCXxvVItLoM',
  'Single-Arm DB Row':          'pYcpY20QaE8',
  'Face Pull':                  'eIq5CB9JfKE',
  'Incline DB Curl':            'soxrZlIl35U',
  'Hammer Curl':                'TwD-YGVP4Bk',
  'Hack Squat':                 'MKcAc4RoKME',
  'Bulgarian Split Squat':      '2C-uNgKwPLE',
  'Leg Extension':              'YyvSfVjQeL0',
  'Seated Calf Raise':          'JbyjNymZsfQ',
  'Abductor Machine':           'GKumTNiuCLY',
  'Goblet Squat':               'MeIiIdhvXT4',
  'KB Swing':                   'sSNGZzfMqE8',
  'Leg Press':                  'IZxyjW7MPJQ',
  'DB Bench Press':             'VmB1G1K7v94',
  'Push-Up':                    'IODxDxX7oi4',
  'Dumbbell Row':               'pYcpY20QaE8',
  'Plank':                      'pSHjTRCQxIw',
  'Seated Leg Curl':            'YyvSfVjQeL0',
};

// ═══════════════════════════════════════════════════════
// EXERCISE_BANK — comprehensive movement library
// Keys are stable slugs. Each entry:
//   name          – display name (matches VIDEO_IDS key where video exists)
//   muscleGroups  – { primary: [...], secondary: [...] }  (dot-separated hierarchical tags)
//   emphasis      – array of emphasis tags for dynamic filtering
//   equipment     – 'barbell'|'dumbbell'|'cable'|'machine'|'bodyweight'|'band'
//   tier          – 'full_gym'|'hotel_gym'|'home'  (minimum access level needed)
//   category      – 'compound'|'isolation'|'core'|'cardio'
//   oneRmFactor   – fraction of same-implement baseline 1RM (null for isolation/core/cardio)
//                   For chest: relative to flat barbell press = 1.00
//   videoId       – YouTube tutorial ID (null = not yet sourced)
//   why           – exercise selection rationale
//   cues          – array of coaching cues
// ═══════════════════════════════════════════════════════
// BUG-296 — one home for the leg-extension recline cue. EXERCISE_BANK['leg-extension'] and every
// static-library Leg Extension read this constant, so the instruction cannot drift between copies.
// Source (Larsen et al. 2024, DOI 10.1080/02640414.2024.2444713) is cited on the bank entry's why.
// Guarded by scripts/leg-extension-hip-angle-smoke.mjs.
const LEG_EXTENSION_RECLINE_CUE = 'If the backrest adjusts, recline it so the hips stay more open';
const EXERCISE_BANK = {

  // ── CHEST / HORIZONTAL PRESS ─────────────────────────
  'flat-barbell-press':{
    // BUG-256 — this family's DEFAULT press when every cited rank ties. ENGINEERING_DEFAULT:
    // cited to Kerwin's ruling of 2026-11-06 ("Flat as main press"), NOT to any study. The repo's
    // sources were checked and are SILENT on flat-vs-decline, and the one plausible primary source
    // could not be read from here. The full citation trail is at the rank's one call site,
    // in bank()'s comparator — search BUG-256 there.
    familyDefault:true,
    // BUG-256 d4 — DISPLAY name ONLY. `name` below is the STORAGE IDENTITY and does not move.
    // Every stored artefact is keyed by that exact string: sets.exercise_name, personal_records,
    // lastsets, users.onboarding_estimates, and six name-keyed localStorage maps including D11's
    // EARNED tandem_working1rm — a MEASUREMENT. A phone's localStorage cannot be reached or
    // migrated from here, so renaming the identity would silently detach a real measured 1RM and
    // revert it to a seed default. The string the USER reads moves; the string the APP stores
    // does not. Ruled 4-1 by llm-council 2026-11-09:
    //   docs/council/council-transcript-2026-11-09-bug256-rename-identity.md
    // THE ONE HOME for the mapping is this field, read only through exDisplayName() — which
    // lives in tandem.html beside cardStorageName(), because it is a RENDER-tier reader and
    // the 1050-combo matrix reach detector correctly calls it dead code inside the engine.
    // NEVER key anything on 'Bench Press' — not SEED_WEIGHTS, not a template, not a seed row.
    // scripts/display-name-smoke.mjs fails if the display string ever reaches a storage path.
    displayName:'Bench Press',
    name:'Flat Barbell Press', videoId:null,
    muscleGroups:{primary:['pec_major_sternal'],secondary:['anterior_delt','tricep']},
    emphasis:['chest','push','upper_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:1.00,
    why:'A stable flat-bench position lets the pec major sternal fibres work against heavy loads. A common benchmark for tracking horizontal pressing strength.',
    cues:['Retract and depress scapula into bench','Bar path: lower chest at bottom, above lower pec at lockout','Drive heels into floor throughout','Full lockout — do not stop short']},
  'db-bench-press':{
    name:'DB Bench Press', videoId:'VmB1G1K7v94',
    muscleGroups:{primary:['pec_major_sternal'],secondary:['anterior_delt','tricep']},
    // oneRmFactor 0.88 confirmed 2026-07-23 via independent research (Kerwin's call,
    // "do your own independent research, cite it, make a decision" — Ralph's own
    // report9 claimed 55-70%, unsourced/calculator-site cited). Independent sources
    // converge on 80-90%: a 2023 RCT (Smoak et al., "Randomized Trial Comparing
    // Barbell and Dumbbell Bench Press on Maximal Strength and Power Output") and
    // BarBend's coaching synthesis (~90% rule of thumb / ~1.2x barbell-to-DB factor
    // ≈83%). 0.88 sits inside that band — kept as-is, report9's number rejected.
    emphasis:['chest','push','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:0.88,
    why:'Each dumbbell moves on its own path, so the serratus anterior and rotator cuff have to steady the load on every rep. Each hand works independently, preventing dominant-side compensation.',
    cues:['Neutral wrist, soft elbow lockout','Lower until upper arms parallel to floor','Slight arch — ribs up, shoulders back','Squeeze at the top for one count']},
  'incline-db-press':{
    name:'Incline DB Press', videoId:null,
    muscleGroups:{primary:['pec_major_clavicular'],secondary:['anterior_delt','tricep']},
    emphasis:['chest','push','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:0.86,
    why:'An incline press biases the upper (clavicular) chest: in an 8-week trial in untrained men an incline-press group grew the uppermost chest site more than a flat-press group (Chaves et al. 2020, PMC7449336). Set the bench to about 30°: in a five-angle EMG study upper-chest activity was highest at about 30°, and from 45° up the front delts were the most active muscle; the 30° peak was not clearly above a flat bench (Rodríguez-Ridao et al. 2020, PMC7579505). DB variation adds a deeper bottom-position stretch versus barbell, increasing time under tension through full ROM. Evidence-informed progression from flat DB — same implement, adds upper-pec angle.',
    cues:['Set bench to 30° — not steeper','Elbows at 60–70° from torso, not flared to 90°','Full stretch at bottom without shoulder impingement','Drive up and slightly in — a slight arc, not straight up']},
  'low-incline-barbell-press':{
    name:'Low Incline Barbell Press', videoId:'DbFgADa2PL8',
    muscleGroups:{primary:['pec_major_clavicular'],secondary:['anterior_delt','tricep']},
    emphasis:['chest','push','upper_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:0.93,
    why:'In a five-angle EMG study, upper-chest activity was highest at about 30°, while from 45° up the front delts were the most active muscle and upper-chest activity was clearly lower by 60° (Rodríguez-Ridao et al. 2020, PMC7579505). The 30° peak was not clearly above a flat or 15° bench, so treat 30° as a sensible top end before the front delts take over, not a proven upgrade over flat.',
    cues:['Retract scapula','Lower to mid-chest','Drive through heels','Full lockout at top']},
  'high-incline-barbell-press':{
    name:'High Incline Barbell Press', videoId:null,
    muscleGroups:{primary:['pec_major_clavicular','anterior_delt'],secondary:['tricep']},
    emphasis:['chest','shoulders','push','upper_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:0.80,
    why:'Above ~45° the bench angle shifts work toward the anterior deltoid and pec major activation falls off versus lower inclines (Rodríguez-Ridao et al. 2020, IJERPH 17(19):7339, PMC7579505) — useful for shoulder-emphasis programming. Best as a periodisation variation rather than a primary chest builder.',
    cues:['Keep elbows directly under wrists','Scapula retracted throughout','Do not touch chest — stop one inch above','Control the descent; eccentric under full tension']},
  'decline-barbell-press':{
    name:'Decline Barbell Press', videoId:null,
    muscleGroups:{primary:['pec_major_sternal'],secondary:['tricep']},
    emphasis:['chest','push','upper_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:1.07,
    why:'The decline angle puts pec major sternal fibres in a strong mechanical position, so most lifters can handle heavy loads here. Lower pec volume is chronically undertrained; decline closes that gap.',
    cues:['Secure ankles before unracking','Bar to lower chest (below nipple line)','Wrists stacked over elbows','Full lockout — triceps contribute heavily here']},
  'decline-db-press':{
    name:'Decline DB Press', videoId:null,
    muscleGroups:{primary:['pec_major_sternal'],secondary:['tricep']},
    emphasis:['chest','push','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:0.94,
    why:'Lower-pec emphasis of decline barbell with greater ROM and unilateral loading. Useful when a decline bench is available but no barbell — or when adding angle variation after flat DB mastery.',
    cues:['Secure ankles; dumbbells on thighs before lying back','Lower to lower chest with control','Neutral wrist throughout','Squeeze at top — ROM is slightly shorter than flat']},
  'close-grip-barbell-press':{
    name:'Close-Grip Barbell Press', videoId:null,
    muscleGroups:{primary:['tricep'],secondary:['pec_major_sternal','anterior_delt']},
    emphasis:['triceps','chest','push','upper_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:0.85,
    why:'Shoulder-width grip shifts load away from pec onto triceps. A compound tricep builder that lets the triceps work against heavy loads, complementing isolation work for size.',
    cues:['Hands shoulder-width — not too narrow (wrist stress)','Elbows stay tucked close to torso','Lower to lower chest/upper abdomen','Lock out at the top through the triceps']},
  'dips':{
    name:'Dips', videoId:null,
    muscleGroups:{primary:['pec_major_sternal','tricep'],secondary:['anterior_delt']},
    emphasis:['chest','triceps','push','upper_body'], equipment:'bodyweight', tier:'hotel_gym', category:'compound', oneRmFactor:0.85,
    why:'A bodyweight press for the chest and triceps. Add weight via belt or held dumbbell to progress.',
    cues:['Lean forward slightly for chest emphasis','Lower until upper arms parallel to floor','Do not flare elbows past 45°','Full lockout at top']},
  'push-up':{
    name:'Push-Up', videoId:'IODxDxX7oi4',
    muscleGroups:{primary:['pec_major_sternal'],secondary:['tricep','anterior_delt','serratus_anterior']},
    emphasis:['chest','push','upper_body'], equipment:'bodyweight', tier:'home', category:'compound', oneRmFactor:0.60,
    why:'Push-ups leave the shoulder blades free to move around the rib cage, so the serratus anterior works to control them. Serratus anchors the scapula against the rib cage — essential for shoulder health and overhead performance. Rings or a ball add instability for advanced overload.',
    cues:['Straight body from heels to head — no hip sag','Hands just outside shoulder-width','Elbows at 45°, not flared to 90°','Full lockout; protract scapula at top (push the floor away)']},
  'cable-low-to-high-fly':{
    name:'Cable Low-to-High Fly', videoId:'pYcpY20QaE8',
    muscleGroups:{primary:['pec_major_clavicular'],secondary:['anterior_delt']},
    emphasis:['chest','push','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Cable maintains constant tension through the full arc — dumbbells go slack at the top. Low-to-high arc preferentially loads the clavicular pec fibres in the shortened position where they produce peak force.',
    cues:['Set cables at ankle height','Slight forward lean','Soft elbows — this is not a press','Squeeze at the top like hugging a barrel']},
  'db-fly':{
    name:'DB Fly', videoId:null,
    muscleGroups:{primary:['pec_major_sternal'],secondary:['anterior_delt']},
    emphasis:['chest','push','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'The chest isolation when no cable stack is available. The deep bottom-position stretch loads the sternal pec fibres in the lengthened position, where the strongest hypertrophy stimulus occurs.',
    cues:['Lie flat, dumbbells above chest, palms facing','Soft elbow bend held constant — open at the shoulder, not the elbow','Lower until a deep pec stretch, upper arms near parallel to floor','Squeeze back up along the same arc; do not press']},
  'band-chest-fly':{
    name:'Band Chest Fly', videoId:null,
    muscleGroups:{primary:['pec_major_sternal'],secondary:['anterior_delt']},
    emphasis:['chest','push','upper_body'], equipment:'band', tier:'home', category:'isolation', oneRmFactor:null,
    why:'Band tension rises through the arc, peaking in the shortened position where the pec produces most force — the inverse of a dumbbell fly. Pure chest isolation needing only a band and an anchor.',
    cues:['Anchor the band behind you at chest height','Soft elbows, hug forward until hands meet','Squeeze the pecs hard for one count','Resist the band back to a full stretch']},
  'machine-chest-press':{
    name:'Machine Chest Press', videoId:null,
    muscleGroups:{primary:['pec_major_sternal'],secondary:['anterior_delt','tricep']},
    emphasis:['chest','push','upper_body'], equipment:'machine', tier:'full_gym', category:'compound', oneRmFactor:0.90,
    why:'The fixed path lets a lifter push chest to failure safely without a spotter — the machine catches the load, so it is the ideal way to train the sternal pec close to failure late in a session. Converging handles add a squeeze at lockout a barbell cannot.',
    cues:['Set the seat so the handles line up with mid-chest','Retract and depress the shoulder blades against the pad','Press to full extension without shrugging','Control the return — do not let the stack pull the arms back fast']},
  'pec-deck':{
    name:'Pec Deck', videoId:null,
    muscleGroups:{primary:['pec_major_sternal'],secondary:['anterior_delt']},
    emphasis:['chest','push','upper_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Pure pec isolation on a fixed arc — the machine removes all stabiliser demand so the sternal fibres take the entire load through a constant-tension horizontal adduction. Easier to load progressively and safer at failure than a dumbbell fly.',
    cues:['Elbows on the pads (or hands on the handles) at chest height','Drive the pads together by squeezing the chest — not the arms','Pause one count when the pads meet','Open slowly to a full stretch without letting the plates touch down']},
  'high-to-low-cable-fly':{
    name:'High-to-Low Cable Fly', videoId:null,
    muscleGroups:{primary:['pec_major_sternal'],secondary:['anterior_delt']},
    emphasis:['chest','push','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'The downward arc from high pulleys preferentially loads the lower and sternal pec fibres in the shortened position — the mirror image of the low-to-high fly. Cables hold constant tension through the full sweep where a dumbbell goes slack at the top.',
    cues:['Set both pulleys above head height','Step forward into a slight lean; soft constant elbow bend','Sweep the hands down and together toward the belt line','Squeeze where the hands cross; resist back up along the same arc']},
  'incline-db-fly':{
    name:'Incline DB Fly', videoId:null,
    muscleGroups:{primary:['pec_major_clavicular'],secondary:['anterior_delt']},
    emphasis:['chest','push','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'A deep-stretch fly on a 30° bench for upper-chest emphasis when only dumbbells are available. The 30° setting follows the bench-press EMG finding that upper-chest activity was highest at about 30° (Rodríguez-Ridao et al. 2020, PMC7579505); no study here measured the fly itself.',
    cues:['Set the bench to 30°, dumbbells above the upper chest, palms facing','Hold a soft, fixed elbow bend — open at the shoulder, not the elbow','Lower until a deep upper-pec stretch, upper arms near parallel to the floor','Squeeze back up along the same arc; do not press']},
  'alternating-db-bench-press':{
    name:'Alternating DB Bench Press', videoId:null,
    muscleGroups:{primary:['pec_major_sternal'],secondary:['anterior_delt','tricep','core']},
    emphasis:['chest','push','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:0.85,
    why:'Pressing one arm at a time keeps the working pec under constant tension while the opposite arm holds an isometric at lockout — extending time under tension and forcing the core to resist rotation. An excellent burnout finisher and a skill-appropriate alternative when a lifter wants maximum unilateral fatigue without a spotter.',
    cues:['Both dumbbells locked out over the chest to start','Lower and press one side while the other holds at the top','Keep the hips and torso flat — resist the pull to rotate','Alternate under control; do not let the resting arm drift or bend']},
  'alternating-incline-db-press':{
    name:'Alternating Incline DB Press', videoId:null,
    muscleGroups:{primary:['pec_major_clavicular'],secondary:['anterior_delt','tricep','core']},
    emphasis:['chest','push','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:0.83,
    why:'An incline press biases the upper (clavicular) chest: in an 8-week trial in untrained men an incline-press group grew the uppermost chest site more than a flat-press group (Chaves et al. 2020, PMC7449336). Pressing one arm at a time while the other holds braces the held arm isometrically and makes the core resist rotation — a burnout variant, best programmed after the primary press.',
    cues:['Bench at 30°, both dumbbells locked out to start','Press one side at a time; the other holds at full extension','Keep elbows at ~60–70° from the torso, not flared','Alternate slowly and evenly — control both the lift and the hold']},
  'db-floor-press':{
    name:'DB Floor Press', videoId:null,
    muscleGroups:{primary:['pec_major_sternal'],secondary:['tricep','anterior_delt']},
    emphasis:['chest','push','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:0.82,
    why:'The floor stops the elbows at roughly 90°, shortening the bottom of the press — a heavy pressing option with a shorter range and a strong tricep-lockout builder.',
    cues:['Lie on the floor, knees bent, dumbbells over the chest','Lower until the upper arms rest lightly on the floor — do not bounce','Pause briefly, then press back to full lockout','Keep the wrists stacked over the elbows throughout']},
  'cable-chest-press':{
    name:'Cable Chest Press', videoId:null,
    muscleGroups:{primary:['pec_major_sternal'],secondary:['anterior_delt','tricep']},
    emphasis:['chest','push','upper_body'], equipment:'cable', tier:'full_gym', category:'compound', oneRmFactor:0.80,
    why:'Standing cable pressing holds constant tension through the whole stroke and lets the hands converge at lockout for a hard chest squeeze a barbell cannot match — while the standing position adds an anti-rotation core demand. A press with a peak-contraction advantage.',
    cues:['Set both pulleys at chest height, staggered stance for balance','Press the handles forward and together to a squeeze at lockout','Keep the torso upright and braced — do not lean into the press','Control the return; keep constant tension, do not let the stack rest']},
  'squeeze-press':{
    name:'Squeeze Press', videoId:null,
    muscleGroups:{primary:['pec_major_sternal'],secondary:['anterior_delt','tricep']},
    emphasis:['chest','push','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:0.75,
    why:'Pressing two dumbbells mashed together the whole way forces continuous horizontal adduction — keeping the inner pec fibres maximally contracted through the entire rep. A pump-and-squeeze variation that hits the mid-chest line dumbbells otherwise miss.',
    cues:['Press two dumbbells together with a neutral grip, hard the whole time','Push them straight up while crushing them inward','Squeeze the chest hard at the top for a full count','Lower under control without letting the dumbbells separate']},
  'smith-machine-bench-press':{
    name:'Smith Machine Bench Press', videoId:null,
    muscleGroups:{primary:['pec_major_sternal'],secondary:['anterior_delt','tricep']},
    // oneRmFactor 0.92 reviewed 2026-07-23 (independent research, Kerwin's call — see
    // DB Bench above). A peer-reviewed EMG study (Schwanbeck et al., J Strength Cond
    // Res, via PMC/pubmed 19855308) found Smith machine SQUAT 1RM ~7.7% GREATER than
    // free barbell squat in trained women — a guided bar path removes stabilization
    // demand, which can mechanically allow MORE load, not less. That's squat-specific
    // (bench's stabilization demand differs) so it doesn't directly transfer to a
    // higher bench factor. More importantly: in THIS codebase oneRmFactor is also the
    // exercise-SELECTION ranking key (bank()/pick() sort candidates oneRmFactor-desc)
    // — raising it was tested and confirmed to displace 'Low Incline Barbell Press'
    // from the generated program (same failure C7 caught before, reproduced live).
    // DECISION: kept at 0.92. Correcting the load-math in isolation would corrupt
    // selection priority, which correctly favors free-weight compounds as primary
    // (more stabilizer/EMG engagement — the same literature this cites). The real fix
    // is separating load-scaling from selection-priority into two fields; flagged as
    // a future refactor, not done here.
    emphasis:['chest','push','upper_body'], equipment:'machine', tier:'full_gym', category:'compound', oneRmFactor:0.92,
    why:'The fixed vertical bar path removes the balance demand, letting a lifter push chest close to failure safely and even without a spotter — ideal for overloading the sternal pec late in a session or for newer lifters still grooving the press pattern. Ranked below the free-weight barbell presses: a guided machine press is an assistance movement, not a primary prescription over free weights.',
    cues:['Set the bench so the bar lines up with the lower chest','Retract and depress the shoulder blades into the bench','Lower to a light touch on the chest; press to full lockout','Rotate the wrists to unrack/rerack the safety hooks between sets']},

  // ── SHOULDERS — comprehensive ─────────────────────────
  'arnold-press':{
    name:'Arnold Press', videoId:'hmEGkvxmCl0',
    muscleGroups:{primary:['anterior_delt','lateral_delt'],secondary:['posterior_delt','tricep']},
    emphasis:['shoulders','push','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'The supinated-to-pronated rotation turns a shoulder press into a wide arc that works the delts from front to side. The rotation sweeps anterior → lateral → posterior fibers across the full arc.',
    cues:['Start with palms facing you, elbows at 90°','Rotate outward as you press — palms face forward at top','Do not rush the rotation — the arc is the exercise','Control the return rotation — same path, reversed']},
  'barbell-ohp':{
    name:'Barbell Overhead Press', videoId:null,
    muscleGroups:{primary:['anterior_delt','lateral_delt'],secondary:['tricep','upper_trap','serratus_anterior']},
    emphasis:['shoulders','push','upper_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'The standing barbell OHP builds total overhead strength plus forces core stability, scapular upward rotation, and upper trap development that seated variations miss. Pound-for-pound the most demanding shoulder compound.',
    cues:['Start bar at collarbone, wrists straight','Press up and slightly back — bar travels in a slight arc','Lock out overhead with ears between arms (full shoulder flexion)','Brace the core as hard as a squat']},
  'db-shoulder-press':{
    name:'DB Shoulder Press', videoId:null,
    muscleGroups:{primary:['anterior_delt','lateral_delt'],secondary:['tricep']},
    emphasis:['shoulders','push','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'Dumbbell overhead pressing allows each shoulder to move in its natural arc rather than locked in a barbell path — critical for lifters with shoulder asymmetries or impingement history. Unilateral DB press identifies side-to-side deficits.',
    cues:['Neutral or pronated grip — pronated is standard','Slight forward lean from hip','Press up to full extension without shrugging','Lower to 90° at elbows — do not go below parallel']},
  'band-overhead-press':{
    // BUG-236 (2026-12-02, exercise-science-research pass, Kerwin ruling bug236_home_shoulder =
    // research_a_home_compound, Decision Queue 2026-10-12). Home tier had ZERO anterior_delt-
    // primary compounds, so the FOCUS_SLOTS chest/push slot 1 [anterior_delt, lateral_delt,
    // compound] dropped silently at tier 'home' (D18 fallback's only candidate, Push-Up, was
    // already used by slot 0). Same movement pattern and muscle tags as db-shoulder-press above
    // (one rule, one home for the vertical-press mapping), band equipment.
    // Pattern -> anterior deltoid: Saeterbakken AH & Fimland MS, "Effects of body position and
    // loading modality on muscle activity and strength in shoulder presses," J Strength Cond
    // Res 2013, PMID 23096062 (front, side and rear deltoid measured during the press; the
    // abstract does NOT name a single prime mover, so the anterior_delt + lateral_delt tags are
    // carried from db-shoulder-press, not from this paper; read via the PubMed abstract only).
    // Elastic vs dumbbell activation at matched effort: Andersen LL et al., Phys Ther 2010;90:
    // 538-549, DOI 10.2522/ptj.20090167 — prime-mover EMG not different between elastic tubing
    // and dumbbells at 3RM (lateral raise, wrist extension, external rotation — NOT a press).
    // Strength-outcome equivalence: Lopes JSS et al., SAGE Open Medicine 2019, DOI
    // 10.1177/2050312119831116 — the same strength-only citation every other band-* entry uses.
    // EQUIPMENT-SUBSTITUTION CAVEAT, stated and not glossed: no study read for this entry compares
    // a band overhead press with the dumbbell version. PMID 41944385 (kettlebell/dumbbell/elastic
    // overhead pressing, sEMG, n=20) appears to, but its per-muscle results were NOT readable
    // here (pubmed/doi hosts blocked) — UNVERIFIED, not cited for any number. Pike Push-Up was
    // the other candidate; no primary EMG source for it was found, so it was not banked.
    // oneRmFactor null: band tension is not expressible in pounds (band-row/band-lat-pulldown
    // precedent); a logged band press falls through getWeekTarget() exactly like Band Row.
    name:'Band Overhead Press', videoId:null,
    muscleGroups:{primary:['anterior_delt','lateral_delt'],secondary:['tricep']},
    emphasis:['shoulders','push','upper_body'], equipment:'band', tier:'home', category:'compound', oneRmFactor:null,
    why:'The overhead press for home training. Standing on a band and pressing it overhead trains the same vertical-press pattern as the dumbbell shoulder press, with the shoulder muscles, front head included, driving the press (Saeterbakken & Fimland, 2013). Resistance scales with band choice, and elastic resistance has produced strength gains similar to free weights in a meta-analysis of training studies (Lopes et al., 2019). No study has compared a band press with the dumbbell version directly, so treat this as the home overhead press, not an exact swap for it.',
    cues:['Stand on the middle of the band, feet about shoulder-width apart','Start with the hands at shoulder height, palms forward, elbows under the wrists','Press straight up until the arms are fully extended overhead, without shrugging','Brace the core and keep the ribs down so the lower back does not arch','Lower under control back to shoulder height; the band still resists on the way down']},
  'push-press':{
    name:'Push Press', videoId:null,
    muscleGroups:{primary:['anterior_delt','lateral_delt'],secondary:['tricep','quad','glute_max','upper_trap']},
    emphasis:['shoulders','push','upper_body','full_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'The leg drive in push press allows heavier loads than a strict OHP, overloading the deltoids in the top-range lock-out position. Develops explosive pressing power and full-body coordination simultaneously.',
    cues:['Dip: slight knee bend (~20°), torso stays upright','Drive up from the legs explosively','Press overhead from leg momentum — continue pressing to lockout','Lower under control — do not drop the bar']},
  'z-press':{
    name:'Z-Press', videoId:null,
    muscleGroups:{primary:['anterior_delt','lateral_delt'],secondary:['tricep','core','hip_flexor']},
    emphasis:['shoulders','push','upper_body','core'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Pressing from a seated-on-the-floor position eliminates any leg drive and forces the core to stabilise the spine under overhead load without a back support. Any forward lean or spinal flexion immediately fails the rep — a very strict shoulder press.',
    cues:['Sit on the floor, legs straight out, torso absolutely vertical','Press the bar with zero leg involvement — if you lean back, reduce load','Full lockout overhead — ears between arms','This is a humbling movement — use 60–70% of your standing OHP']},
  'db-lateral-raise':{
    name:'DB Lateral Raise', videoId:null,
    muscleGroups:{primary:['lateral_delt'],secondary:['supraspinatus','anterior_delt','upper_trap']},
    emphasis:['shoulders','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'The lateral delt is the primary muscle responsible for shoulder width — it is barely stimulated by pressing movements. Lateral raises are non-negotiable for building the "boulder shoulder" look. DB version is available everywhere.',
    cues:['Slight forward lean and slight elbow bend','Lead with the pinky — external rotation keeps lateral delt primary','Stop at shoulder height — above that recruits the trap, not the delt','Slow the eccentric: 3-second lower for maximum stimulus']},
  'cable-lateral-raise':{
    name:'Cable Lateral Raise', videoId:'8IHpPAAZTCk',
    muscleGroups:{primary:['lateral_delt'],secondary:['supraspinatus','anterior_delt','upper_trap']},
    emphasis:['shoulders','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Cable maintains constant tension on the lateral delt through the full range — dumbbells have zero tension at the bottom. Cross-body cable also adds horizontal abduction demand at the top that vertical DB raises cannot replicate.',
    cues:['Cable at ankle height, work arm across the body','Slight lean away from cable stack','Lead with the pinky for external rotation','Stop at shoulder height — above that becomes trap']},
  'lateral-raise-machine':{
    name:'Lateral Raise Machine', videoId:null,
    muscleGroups:{primary:['lateral_delt'],secondary:['supraspinatus','anterior_delt','upper_trap']},
    emphasis:['shoulders','upper_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Machine lateral raises provide guided path and bilateral load — useful when cheat-repping with dumbbells becomes a problem. The fixed arc eliminates the temptation to swing and produces clean lateral delt isolation.',
    cues:['Adjust pad to sit against inner elbow, not the wrist','Keep the torso tall and still throughout','Drive elbows up to shoulder height — do not go higher','Controlled return all the way to the bottom']},
  'single-arm-cable-lateral-raise':{
    name:'Single-Arm Cable Lateral Raise', videoId:null,
    muscleGroups:{primary:['lateral_delt'],secondary:['supraspinatus','anterior_delt','upper_trap','core']},
    emphasis:['shoulders','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Unilateral cable lateral raise lets you dedicate full focus to each side independently — identifies and corrects lateral delt asymmetries that bilateral work masks. The bottom-of-ROM constant tension is the same as bilateral cable.',
    cues:['Cable at ankle height, opposite hand on the stack for stability','Raise in a pure lateral arc to shoulder height','Pause for 1 count at peak — actively hold against the cable pull','Lower slowly with full resistance from cable']},
  'db-front-raise':{
    name:'DB Front Raise', videoId:null,
    muscleGroups:{primary:['anterior_delt'],secondary:['pec_major_clavicular']},
    emphasis:['shoulders','push','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'Front raises train the anterior delt in a lengthened position — different from the shortened position stressed by pressing. Use sparingly: anterior delt is heavily loaded by all pressing movements and can become overdeveloped relative to lateral and posterior heads.',
    cues:['Arms start at thigh level, palms facing down','Raise to shoulder height — stop there','Keep a slight elbow bend throughout','Alternate arms or raise both; control the eccentric']},
  'cable-front-raise':{
    name:'Cable Front Raise', videoId:null,
    muscleGroups:{primary:['anterior_delt'],secondary:['pec_major_clavicular']},
    emphasis:['shoulders','push','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Cable provides constant tension at the bottom of the front raise — where dumbbells are nearly tension-free. Useful as a finishing exercise after heavy pressing when the anterior delt needs targeted volume.',
    cues:['Cable at ankle height, facing away from stack','Raise the arm straight in front to shoulder height','Keep slight elbow bend throughout','Slow eccentric — resist the cable on the way down']},
  'band-front-raise':{
    // BUG-119b (2026-09-26, exercise-science-research pass): home tier had zero anterior_delt-
    // primary isolation entries — db-front-raise/cable-front-raise (above) are hotel_gym+ only,
    // so a home-tier anterior_delt request fell through D18's empty-pool fallback to Band Chest
    // Fly (pec_major_sternal-primary). Same movement pattern as db-front-raise/cable-front-raise,
    // band equipment. Band-modality equivalence citation CORRECTED this pass, not carried forward
    // from the existing (mislabeled) in-bank comment: the real SAGE Open Medicine 2019 paper is
    // Silva Lopes, Machado, Micheletti et al., "Effects of training with elastic resistance versus
    // conventional resistance on muscular strength: A systematic review and meta-analysis," SAGE
    // Open Medicine 2019, DOI 10.1177/2050312119831116 (elastic ~= conventional resistance for strength gains; study count and
    // upper/lower-limb attribution UNVERIFIED against the abstract — a 2020 corrigendum swapped limb labels, DOI 10.1177/2050312120961220) — formerly band-curl/band-shrug/band-straight-arm-pulldown/band-hammer-curl
    // comments cited "Aboodarda et al. 2019, SAGE Open Medicine," which conflates two different real
    // papers (Aboodarda, Page & Behm, Clinical Biomechanics 2016 vol 39 — a different journal/year)
    // into one wrong byline. Verified live via WebSearch this cycle; filed as a new discovery
    // (mislabeled citation; the other band-* entries were corrected under BUG-175).
    name:'Band Front Raise', videoId:null,
    muscleGroups:{primary:['anterior_delt'],secondary:['pec_major_clavicular']},
    emphasis:['shoulders','push','upper_body'], equipment:'band', tier:'home', category:'isolation', oneRmFactor:null,
    why:'Band version of the front raise — trains the anterior delt in a lengthened position using only a band anchored underfoot. Use sparingly: anterior delt is heavily loaded by all pressing movements and can become overdeveloped relative to lateral and posterior heads.',
    cues:['Stand on the band, one or both handles in hand, palms down','Raise straight in front to shoulder height — stop there','Keep a slight elbow bend throughout','Lower slowly against the band — control the eccentric']},
  'face-pull':{
    name:'Face Pull', videoId:'eIq5CB9JfKE',
    muscleGroups:{primary:['posterior_delt','rhomboid','external_rotator'],secondary:['middle_trap','lower_trap']},
    emphasis:['shoulders','back','pull','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Face pulls train the posterior delt and external rotation together — both commonly undertrained in push-dominant programs. Pair them with pressing sessions to keep the shoulder balanced.',
    cues:['Cable at eye height or above with rope attachment','Pull to forehead level — elbows stay high, not dropping','Externally rotate hard at peak (hands point to ceiling)','Light weight, high rep — this is shoulder health, not ego work']},
  'rear-delt-fly':{
    name:'Rear Delt Fly', videoId:null,
    muscleGroups:{primary:['posterior_delt','rhomboid'],secondary:['middle_trap','lower_trap']},
    emphasis:['shoulders','back','pull','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'Posterior delt is the most undertrained muscle in lifters. Weak posterior delts drive forward shoulder posture, rotator cuff injuries, and limit pressing performance.',
    cues:['Hinge at hips 45°, chest toward floor','Lead with the elbow, not the hand','Stop at shoulder height — slight elbow bend is fine','Squeeze for one count at peak; lower with control']},
  'prone-y-raise':{
    name:'Prone Y-Raise', videoId:null,
    muscleGroups:{primary:['lower_trap','posterior_delt'],secondary:['rhomboid','supraspinatus']},
    emphasis:['shoulders','back','upper_body'], equipment:'bodyweight', tier:'home', category:'isolation', oneRmFactor:null,
    why:'The Y-raise on a prone position trains the lower trapezius — one of the most critical muscles for scapular upward rotation and long-term shoulder health. Deficient lower trap is implicated in impingement syndrome and rotator cuff injuries.',
    cues:['Lie face down on floor or incline bench','Arms in a Y shape above head (palms down)','Lift arms by squeezing shoulder blades together AND down','Hold 2 seconds at peak; slow lower — use very light or no weight']},
  'prone-t-raise':{
    name:'Prone T-Raise', videoId:null,
    muscleGroups:{primary:['posterior_delt','middle_trap'],secondary:['rhomboid']},
    emphasis:['shoulders','back','upper_body'], equipment:'bodyweight', tier:'home', category:'isolation', oneRmFactor:null,
    why:'The T-raise targets the middle trapezius and posterior delt. Alongside Y-raise, it completes the upper back health trifecta.',
    cues:['Lie face down; arms straight out to the sides (T position)','Thumbs pointing up (external rotation)','Lift arms by squeezing shoulder blades — height matters less than contraction','Lower slowly; repeat with full range of motion']},
  'upright-row':{
    name:'Upright Row', videoId:null,
    muscleGroups:{primary:['lateral_delt','upper_trap'],secondary:['bicep_brachii','posterior_delt']},
    emphasis:['shoulders','upper_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'The upright row is one of the few compound shoulder exercises — it loads lateral delt AND upper trap simultaneously. Wide grip (outside shoulder-width) shifts load toward lateral delt.',
    cues:['Wide grip: hands just outside shoulder-width','Pull bar up toward chin — elbows lead and rise above wrists','Stop when hands reach lower chest height — no higher','Lower under control; do not drop the bar']},
  'cable-upright-row':{
    name:'Cable Upright Row', videoId:null,
    muscleGroups:{primary:['lateral_delt','upper_trap'],secondary:['bicep_brachii']},
    emphasis:['shoulders','upper_body'], equipment:'cable', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Cable version of the upright row with constant tension through the full ROM — particularly useful at the bottom of the movement where barbell tension is low. Attach a wide bar or EZ-bar for a grip outside shoulder-width.',
    cues:['Set cable at floor level, wide grip bar attachment','Pull up toward chin, elbows lead','Do not pull above lower chest level — protect AC joint','Slow the eccentric; the cable makes it easy to cheat on the way down']},
  'band-lateral-raise':{
    name:'Band Lateral Raise', videoId:null,
    muscleGroups:{primary:['lateral_delt'],secondary:['supraspinatus','anterior_delt','upper_trap']},
    emphasis:['shoulders','upper_body'], equipment:'band', tier:'home', category:'isolation', oneRmFactor:null,
    why:'Band resistance profile is the inverse of dumbbell — it is hardest at the top (shoulder height), where a dumbbell gets easy. That keeps the lateral delt loaded through the top of the raise.',
    cues:['Stand on the band, one or both ends in hand','Lead with the pinky (external rotation)','Drive to shoulder height against increasing band resistance','Lower slowly — band still provides resistance on the way down']},
  'single-arm-band-lateral-raise':{
    // BUG-294 (2026-12-06, exercise-science-research pass, Kerwin ruling "3. A": add a second safe
    // lateral-delt lift). A 3/4/5-day HOME week with a shoulder injury had ONE lateral_delt-primary
    // lift: the injury filter (makeInjuryBlocked, shoulder rule) bans Band Overhead Press, leaving
    // Band Lateral Raise, and D35(b)'s uncapped MEV pass stacked it to 8-10 sets in one session.
    // The pull day's lateral_delt slot (TEMPLATES day3 acc3) sat EMPTY at home because the bank had
    // no second home lateral_delt-primary isolation; full_gym/hotel_gym already fill it.
    // Same movement and muscle tags as band-lateral-raise (one rule, one home for the lateral-raise
    // mapping), one arm at a time, band equipment — the home analog of single-arm-cable-lateral-raise.
    // Injury filter: the shoulder rule bans overhead pressing and upright rows; lateral raises are
    // kept by that same rule (Band Lateral Raise already ships to shoulder-injury programs), and this
    // name matches none of the banned patterns. No source read for this entry tests it on an injured
    // shoulder, so nothing here claims it is shoulder-safe; it is exactly as safe as the raise the
    // filter already keeps.
    // Pattern -> medial (lateral) deltoid: Coratella G, Tornatore G, Longo S, Esposito F, Ce E,
    // "An Electromyographic Analysis of Lateral Raise Variations and Frontal Raise in Competitive
    // Bodybuilders," Int J Environ Res Public Health 2020;17(17):6015, doi:10.3390/ijerph17176015,
    // PMID 32824894 (read in full via PMC7503819): medial deltoid recruited in every straight-arm
    // lateral raise variation, more with a straight than a flexed elbow.
    // Elastic vs dumbbell lateral raise: Andersen LL et al., Phys Ther 2010;90:538-549,
    // DOI 10.2522/ptj.20090167 — medial deltoid EMG not different between elastic tubing and
    // dumbbells at 3RM, in workers with neck/shoulder pain (subacromial impingement EXCLUDED, so it
    // says nothing about impingement).
    // REJECTED candidates, by source: band scaption / full-can raise — Reinold MM et al., J Athl
    // Train 2007;42(4):464-469, PMC2140071: the full can produced the LEAST middle-deltoid activity
    // of the three raises and is recommended for the SUPRASPINATUS, so a lateral_delt-primary tag
    // would overstate it; empty-can raise — most middle-deltoid activity in the same study but the
    // authors describe it as provocative for impingement; bent-elbow raise — less medial deltoid
    // (Coratella 2020); band upright row — banned by the shoulder rule.
    // NO study compares one-arm and two-arm band raises: the unilateral form is a separate exercise
    // so the week can spread lateral-delt sets across two lifts (D35), not a claim of a different effect.
    // oneRmFactor null and no ACCESSORY_ALIASES row: band tension is not expressible in pounds
    // (band-lateral-raise precedent).
    // relatedOnly: a template slot never picks it; only addRelatedLifts() does (BUG-290's pass,
    // via bank({related:true})). Measured 2026-12-06 with it as an ordinary entry: it filled the
    // home pull day's empty lateral_delt slot in EVERY home program, which lengthened that day,
    // so at 30 minutes the minPerDay backfill (dedupeConsecutiveDays) no longer added Table
    // Inverted Row and lat_dorsi fell below MEV in 996 training muscle-weeks, plus lateral_delt
    // 102 and hamstring 30, that met it before (Kerwin 2026-12-06: no muscle drops below its
    // floor). As a related lift it only goes where Band Lateral Raise would otherwise stack, and
    // every build the clock decides on stays exactly what it was.
    name:'Single-Arm Band Lateral Raise', videoId:null,
    muscleGroups:{primary:['lateral_delt'],secondary:['supraspinatus','anterior_delt','upper_trap']},
    emphasis:['shoulders','upper_body'], equipment:'band', tier:'home', category:'isolation', oneRmFactor:null, relatedOnly:true,
    why:'The band lateral raise done one arm at a time, so the week can spread side-delt work across two different lifts instead of piling sets onto one. Raising a straight arm out to the side works the middle (side) deltoid in each lateral raise variation measured in trained lifters (Coratella et al., 2020), and an elastic-band lateral raise activated it to a level not different from a dumbbell raise at the same effort (Andersen et al., 2010). Your free hand can hold a wall or door frame for balance. No study has compared one-arm and two-arm band raises, so treat it as the same movement done one side at a time.',
    cues:['Stand on one end of the band with the foot on the working side; hold the other end in that hand','Rest the free hand on a wall or door frame for balance','Raise the arm out to the side to shoulder height with a slight bend in the elbow','Stop at shoulder height','Lower slowly; the band still resists on the way down']},
  'landmine-press':{
    name:'Landmine Press', videoId:null,
    muscleGroups:{primary:['anterior_delt'],secondary:['tricep','serratus_anterior']},
    emphasis:['shoulders','chest','push','upper_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'The landmine arc is dictated by physics, not a fixed track. The arc also trains shoulder flexion along an angled path between a front raise and an overhead press.',
    cues:['One hand on end of bar; stand at 45° to anchor','Press in an arc from chest height to eye level','Keep elbow in tight to body throughout','Rotate trunk slightly as you press for full shoulder flexion']},
  'shrug-barbell':{
    name:'Barbell Shrug', videoId:null,
    muscleGroups:{primary:['upper_trap'],secondary:['levator_scapulae']},
    emphasis:['shoulders','upper_body'], equipment:'barbell', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Upper trapezius training matters for shoulder aesthetics and neck posture. Heavy shrugs — not the light prehab variety — are the most direct stimulus for upper trap mass.',
    cues:['Straight arms throughout — do not bend the elbows','Shrug straight UP — not rolling the shoulders (which can damage AC joint)','Hold at peak for 1 second','Lower fully — a full stretch at the bottom matters']},
  // tandem-exercise-science-ingestion pass (2026-10-05), STEP 1B equipment-substitution lens, shoulders pilot:
  // Coratella et al. (2022), Frontiers in Physiology, "Front vs Back and Barbell vs Machine Overhead
  // Press: An Electromyographic Analysis," PMC9354811 / PubMed 35936912 (EMG RMS, n=8 competitive
  // bodybuilders). Back-barbell OHP produced greater activation than back-machine shoulder press
  // across all three deltoid heads (anterior, medial, posterior) — the medial/lateral delt gap was
  // largest, effect size 7.51. Not a like-for-like swap for a free-weight press; caveat added to why
  // per skill STEP 1B rather than presenting machine and barbell OHP as equivalent.
  'machine-shoulder-press':{
    name:'Machine Shoulder Press', videoId:null,
    muscleGroups:{primary:['anterior_delt','lateral_delt'],secondary:['tricep']},
    emphasis:['shoulders','push','upper_body'], equipment:'machine', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'The guided vertical path lets a lifter overload the delts near failure without a spotter or the balance demand of free weights — ideal for driving overhead pressing volume when the stabilisers are already fatigued. Back support removes the core limitation of standing presses. Equipment-substitution note: EMG evidence (Coratella et al., 2022) shows barbell overhead press elicits greater activation across all three deltoid heads than a machine press of the same pattern — this is a complement to free-weight pressing, not an equivalent swap for it.',
    cues:['Set the seat so the handles start at shoulder height','Back flat against the pad, ribs down — do not arch to press','Press to full extension without locking harshly','Lower under control to a 90° elbow — do not crash the stack']},
  'reverse-pec-deck':{
    name:'Reverse Pec Deck', videoId:null,
    muscleGroups:{primary:['posterior_delt'],secondary:['rhomboid','middle_trap']},
    emphasis:['shoulders','back','pull','upper_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'A consistent posterior-delt isolation — the fixed arc keeps tension squarely on the rear delt through horizontal abduction, without the momentum and hinge-cheating that dumbbell rear flyes invite. Directly counters the forward-shoulder posture pressing builds.',
    cues:['Chest against the pad, handles at shoulder height','Lead with the elbows, driving the hands apart and back','Squeeze the shoulder blades together at the peak','Control the return; keep a soft, fixed elbow bend throughout']},
  'db-shrug':{
    name:'DB Shrug', videoId:null,
    muscleGroups:{primary:['upper_trap'],secondary:['levator_scapulae']},
    emphasis:['shoulders','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'Dumbbells let the traps shrug straight up with the load hanging at the sides — a cleaner line of pull than a barbell held in front. The direct stimulus for upper-trap mass and a fuller yoke.',
    cues:['Dumbbells at the sides, arms straight, shoulders relaxed to start','Shrug straight up toward the ears — do not roll the shoulders','Hold the top squeeze for one count','Lower to a full stretch at the bottom before the next rep']},
  'band-shrug':{
    // BUG-88 (2026-08-16, exercise-science-research pass): home tier had zero upper_trap
    // isolation exercises. Mirrors barbell-shrug/db-shrug's own rationale (direct upper-trap
    // stimulus via straight-arm elevation) applied to a band anchored underfoot. Band-vs-free-weight
    // modality equivalence (comparable activation/hypertrophy when volume/intensity matched):
    // Silva Lopes JS et al., SAGE Open Medicine 2019, DOI 10.1177/2050312119831116 (elastic vs conventional resistance: no difference in strength gains; limb-specific claim unverified post-corrigendum).
    // Source supports STRENGTH-gain equivalence only, not EMG activation or hypertrophy (BUG-175).
    // FLAG: no band-shrug-specific EMG study was found (repo research-report(8)/Framework docx are
    // silent on band exercises entirely — 0 hits for 'band'/'elastic'/'shrug'); this entry rests on
    // (a) the established anatomical case for shrugging as upper-trap's direct action, already
    // accepted for the barbell/DB entries above, plus (b) the general band-modality-equivalence
    // meta-analysis — not a band-shrug-specific citation. Flagged per CLAUDE.md rather than invented.
    name:'Band Shrug', videoId:null,
    muscleGroups:{primary:['upper_trap'],secondary:['levator_scapulae']},
    emphasis:['shoulders','upper_body'], equipment:'band', tier:'home', category:'isolation', oneRmFactor:null,
    why:'Same straight-arm elevation pattern as a barbell or DB shrug — the direct stimulus for upper-trap mass — using a band anchored under both feet so the resistance rises through the pull.',
    cues:['Stand on the band with both feet, one handle in each hand','Arms straight throughout — do not bend the elbows','Shrug straight UP toward the ears — do not roll the shoulders','Hold the top squeeze for one count, then lower to a full stretch']},
  'alternating-db-shoulder-press':{
    name:'Alternating DB Shoulder Press', videoId:null,
    muscleGroups:{primary:['anterior_delt','lateral_delt'],secondary:['tricep','core']},
    emphasis:['shoulders','push','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'Pressing one dumbbell at a time keeps the working delt under longer tension while the held arm braces overhead and the core resists the offset load leaning it sideways — an anti-lateral-flexion demand a bilateral press never creates. A great burnout and core-integration overhead variant.',
    cues:['Both dumbbells at shoulder height to start','Press one to full lockout while the other stays racked at the shoulder','Keep the torso vertical — do not lean away from the pressing side','Alternate under control; brace the abs and glutes throughout']},
  'seated-db-shoulder-press':{
    name:'Seated DB Shoulder Press', videoId:null,
    muscleGroups:{primary:['anterior_delt','lateral_delt'],secondary:['tricep']},
    emphasis:['shoulders','push','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'The upright bench back-support removes leg drive and lower-back sway, isolating the delts and letting a lifter press heavier dumbbells with strict form. The stricter, higher-load seated counterpart to the standing DB press.',
    cues:['Sit tall against an upright bench, dumbbells at shoulder height','Press to full extension without shrugging or arching off the pad','Keep the wrists stacked over the elbows','Lower under control to a 90° elbow — do not bounce out of the bottom']},
  // tandem-exercise-science-ingestion pass (2026-10-05), STEP 1B equipment-substitution lens, shoulders pilot:
  // Coratella et al. (2022), Frontiers in Physiology, PMC9354811 / PubMed 35936912 (EMG RMS, n=8
  // competitive bodybuilders) — see machine-shoulder-press above for the full citation. A Smith
  // machine press is fixed-path like the plate-loaded machine press this study tested, so the same
  // caveat applies: back-barbell OHP produced greater activation than a fixed-path press across all
  // three deltoid heads (largest gap at the medial/lateral head, effect size 7.51).
  'smith-machine-shoulder-press':{
    name:'Smith Machine Shoulder Press', videoId:null,
    muscleGroups:{primary:['anterior_delt','lateral_delt'],secondary:['tricep']},
    emphasis:['shoulders','push','upper_body'], equipment:'machine', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'The fixed bar path lets a lifter overload overhead pressing safely without a spotter and without the balance demand of free weights — useful for driving delt volume near failure once the stabilisers are fatigued. Equipment-substitution note: EMG evidence (Coratella et al., 2022) shows barbell overhead press elicits greater activation across all three deltoid heads than a fixed-path machine press — this is a complement to free-weight pressing, not an equivalent swap for it.',
    cues:['Set the bench so the bar starts at chin/collarbone height','Back supported and braced; press straight up the fixed track','Lock out overhead without shrugging into the traps','Lower under control to the start; use the safety hooks between sets']},
  'cable-rear-delt-fly':{
    name:'Cable Rear Delt Fly', videoId:null,
    muscleGroups:{primary:['posterior_delt'],secondary:['rhomboid']},
    emphasis:['shoulders','back','pull','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Crossing the cables in front and flying them apart keeps constant tension on the rear delt through the full horizontal-abduction arc — including the stretched start where dumbbells have almost none. The cable answer for rear-delt volume and posture balance.',
    cues:['Set both pulleys at shoulder height, grab the opposite-side handles (cables crossed)','Fly the arms apart and back in a wide arc, leading with the elbows','Squeeze the rear delts and shoulder blades at the peak','Control the return; keep a soft, fixed elbow bend throughout']},

  // ── BACK / VERTICAL PULL ──────────────────────────────
  'lat-pulldown':{
    name:'Lat Pulldown', videoId:'CAwf7n6Luuc',
    muscleGroups:{primary:['lat_dorsi'],secondary:['bicep_brachii','posterior_delt','rhomboid']},
    emphasis:['back','pull','upper_body'], equipment:'machine', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Machine-guided path allows maximum lat loading with a low technique barrier. The primary vertical pull for users who cannot yet do pull-ups — trains the same lat, teres major, and bicep pattern at any strength level.',
    cues:['Wide grip, slight backward lean — not upright','Lead with the elbows pulling to back pockets','Squeeze lats at the bottom — not the arms','Full stretch at top: let scapula elevate slightly']},
  'pull-up':{
    name:'Pull-Up', videoId:null,
    muscleGroups:{primary:['lat_dorsi'],secondary:['bicep_brachii','posterior_delt','rhomboid','core']},
    emphasis:['back','pull','upper_body'], equipment:'bodyweight', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'Full-body tension, scapular control, grip strength, and core anti-extension all activate simultaneously. Once achievable for multiple clean reps, pull-ups should replace or complement lat pulldown.',
    cues:['Dead hang starting position — no kip','Depress and retract scapula BEFORE pulling','Drive elbows toward back pockets','Chin over bar — not just nose over bar']},
  'chin-up':{
    name:'Chin-Up', videoId:null,
    muscleGroups:{primary:['lat_dorsi','bicep_brachii'],secondary:['posterior_delt','rhomboid']},
    emphasis:['back','biceps','pull','upper_body'], equipment:'bodyweight', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'Supinated grip shifts load heavily toward biceps versus pull-ups. Most people can chin-up before they can pull-up — a useful progression. Bicep involvement makes it a two-muscle-in-one movement for smaller day counts.',
    cues:['Supinated grip (palms toward face)','Full dead hang at bottom','Elbows drive down and in toward hips','Chin clears bar — pause at top']},
  'table-inverted-row':{
    name:'Table Inverted Row', videoId:null,
    muscleGroups:{primary:['lat_dorsi'],secondary:['bicep_brachii','posterior_delt','rhomboid']},
    emphasis:['back','pull','upper_body'], equipment:'bodyweight', tier:'home', category:'compound', oneRmFactor:null,
    why:'A bodyweight pulling compound — a sturdy table (or two chairs and a broomstick) substitutes for a bar. Trains the same horizontal pull pattern as a barbell or dumbbell row.',
    cues:['Lie under a sturdy table, hands gripping the edge, body straight','Pull chest toward the table edge, squeezing shoulder blades together','Keep the body rigid — no hip sag','Lower under control; walk feet further out to increase difficulty']},
  'straight-arm-pulldown':{
    name:'Straight-Arm Pulldown', videoId:null,
    muscleGroups:{primary:['lat_dorsi'],secondary:['tricep_long_head','posterior_delt']},
    emphasis:['back','pull','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Keeping the arm straight keeps the elbow, and so the biceps, out of the pull and leaves the lat to do the work. Trains the lat-to-hip-drive pattern that makes deadlifts and rows stronger.',
    cues:['Cable overhead, arms straight throughout','Hinge forward at hips 45°','Drive arms down and back to hips — not to thighs','Squeeze lats at the bottom; arms stop at hip height']},
  'band-straight-arm-pulldown':{
    // BUG-88 (2026-08-16, exercise-science-research pass): home tier had zero lat_dorsi isolation
    // exercises. Same movement pattern as straight-arm-pulldown above (only cable->band swap),
    // citing that entry's own rationale plus: (a) Washif et al. 2022, MDPI Applied Sciences —
    // straight-arm pulldown produces significantly higher concentric lat-dorsi activation than
    // compound press movements; (b) Silva Lopes JS et al., SAGE Open Medicine 2019, DOI 10.1177/2050312119831116 (elastic vs conventional resistance: no difference in strength gains; limb-specific claim unverified post-corrigendum) — strength-gain
    // equivalence only (not activation/hypertrophy), the citation used for every other band-* entry (BUG-175).
    name:'Band Straight-Arm Pulldown', videoId:null,
    muscleGroups:{primary:['lat_dorsi'],secondary:['tricep_long_head','posterior_delt']},
    emphasis:['back','pull','upper_body'], equipment:'band', tier:'home', category:'isolation', oneRmFactor:null,
    why:'A home-tier way to keep the arm straight so the elbow, and so the biceps, stays out of the pull and the lat does the work — same pattern as the cable version. Trains the lat-to-hip-drive pattern that makes deadlifts and rows stronger, needing only a band anchored overhead.',
    cues:['Anchor the band overhead (door anchor or high point), arms straight throughout','Hinge forward at hips 45°','Drive arms down and back to hips — not to thighs','Squeeze lats at the bottom; arms stop at hip height']},
  'band-lat-pulldown':{
    // Exercise Intake row 3d8ca37f-935b-81cc-9fc4-f5dc886b24c6 (2026-09-11 ingestion run,
    // committed 2026-10-16). Fills the only vertical-pull gap left in the home tier: every
    // lat_dorsi vertical pull in the bank (lat-pulldown, neutral-grip-lat-pulldown,
    // inclined-torso-lat-pulldown, pull-up, chin-up) needs full_gym or hotel_gym equipment.
    // Pattern + muscle mapping + form: Sutton B., "The Biomechanics of the Lat Pulldown:
    // Muscles, Grip, and Form," NASM (MA Sport & Fitness Mgmt, MS Exercise Science, CSCS,
    // NASM-CPT/CNC/CES/PES, NASM Master Instructor). Strength-outcome equivalence for elastic
    // vs conventional resistance (NOT an activation/hypertrophy claim): Lopes JSS et al.,
    // SAGE Open Medicine 2019, DOI 10.1177/2050312119831116, PMID 30815258 (7 trials, n=224;
    // corrigendum SAGE Open Medicine 2020, PMID 32953119, PMC7485002) — the same strength-only
    // citation used for every other band-* entry. EQUIPMENT-SUBSTITUTION CAVEAT, stated and not
    // glossed: no published EMG study compares a band lat pulldown to the cable version — Di
    // Fonza D et al., "Electromyographic Analysis of Latissimus Dorsi Activation During Common
    // Resistance Training Exercises: A Narrative Review," JFMK 2026, PMC13510307, states every
    // exercise it reviewed used cable, barbell, or bodyweight resistance and that no elastic-
    // resistance study was included. This entry is NOT presented as a like-for-like swap for
    // lat-pulldown; it is the only way a home-tier user trains the vertical-pull pattern at all.
    // oneRmFactor deliberately null — no source states a band-pulldown 1RM ratio and band
    // tension is not expressible in pounds (same precedent as lat-pulldown, band-row,
    // band-straight-arm-pulldown).
    name:'Band Lat Pulldown', videoId:null,
    muscleGroups:{primary:['lat_dorsi'],secondary:['bicep_brachii','posterior_delt','rhomboid']},
    emphasis:['back','pull','upper_body'], equipment:'band', tier:'home', category:'compound', oneRmFactor:null,
    why:'The only vertical pull available at home tier. Every other lat_dorsi vertical pull in the bank needs full_gym or hotel_gym equipment, so without this a home-tier user trains the back through horizontal pulling only. An overhead-anchored band restores the vertical-pull pattern with no bar, machine, or pull-up bar needed, with resistance scaling by band choice and anchor distance. Equipment-substitution note: no EMG study has compared a band pulldown to the cable version, so this is the home-tier vertical pull, not an activation-equivalent swap for Lat Pulldown.',
    cues:['Anchor the band overhead — a door anchor, a beam, or a sturdy fixed point above head height','Kneel or sit tall, far enough back that the band already has tension with arms fully extended','Pull down toward the upper chest, in front of the head, never behind the neck','Drive the elbows down and toward the ribs — the hands are just hooks','Keep the torso stable; a slight lean back is fine, rocking for momentum is not','Control the return all the way up and let the shoulder blades rise at the top']},
  'neutral-grip-lat-pulldown':{
    name:'Neutral-Grip Lat Pulldown', videoId:null,
    muscleGroups:{primary:['lat_dorsi'],secondary:['bicep_brachii','rhomboid','posterior_delt']},
    emphasis:['back','pull','upper_body'], equipment:'machine', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'A vertical-pull alternative to the wide-grip pulldown, with the palms facing each other. Pick it on preference: across seven pulldown grip and torso-lean variants, lat activation did not differ significantly (Buonsenso et al. 2025, PMC12452428), and a review of 23 studies found no consistent effect of grip width (Di Fonza et al. 2026, PMC13510307).',
    cues:['Neutral parallel handle, slight backward lean','Drive the elbows down and in toward the hip pockets','Pull the handle to the upper chest; squeeze the lats at the bottom','Let the scapula rise under control at the top for a full stretch']},
  'inclined-torso-lat-pulldown':{
    // Exercise Intake row 3dbca37f-935b-8170-bc4f-e22ebf368856 (2026-10-05 ingestion run).
    // Dup Check: PARTIAL OVERLAP with lat-pulldown (line 775 above), which already cues a
    // "slight backward lean." This entry formalizes a specific, larger ~30° incline into its
    // own selectable variant, backed by a stats citation that the plain-lean cue never had.
    // Source: Buonsenso et al. 2025, PMC12452428 (muscle activation across lat-pulldown torso angles).
    // Kerwin's ruling (2026-10-05): approved as a new entry, on the condition that the science
    // AND the choose-this-vs-standard reasoning are built into the entry itself (see `why`).
    name:'Inclined-Torso Lat Pulldown', videoId:null,
    muscleGroups:{primary:['lat_dorsi'],secondary:['bicep_brachii','posterior_delt','rhomboid']},
    emphasis:['back','pull','upper_body'], equipment:'machine', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Leaning the torso back to roughly 30° through the pull — more than the standard pulldown\'s slight lean — significantly increases posterior deltoid activation without changing lat activation at all. Buonsenso et al. 2025 (PMC12452428) tested torso angle during lat pulldown and found posterior deltoid activation differed significantly across angles (F(1,6)=3.621, p=0.002), with the 30° incline producing significantly more posterior deltoid activation than an upright torso (p=0.011) and more than a wide-neutral grip (p=0.017). Lat dorsi and every other measured muscle showed no significant difference across torso angles (p=0.298–0.868). Choose this version over the standard lat pulldown when posterior delt and scapular-retraction work are the priority — the incline adds that recruitment for free. Choose the standard upright pulldown when lat isolation alone is the goal, since the upright version trains the lat just as well without the added posterior-delt demand.',
    cues:['Set a wide or neutral grip, then lean the torso back to roughly 30° from vertical — noticeably more than a standard pulldown\'s slight lean','Hold that fixed incline throughout the pull; don\'t rock or use momentum to get there','Drive the elbows down and back, squeezing the shoulder blades together at the bottom','Return under control to a full stretch at the top, keeping the 30° lean fixed the whole set']},
  'assisted-pull-up':{
    name:'Assisted Pull-Up', videoId:null,
    muscleGroups:{primary:['lat_dorsi'],secondary:['bicep_brachii','rhomboid','posterior_delt']},
    emphasis:['back','pull','upper_body'], equipment:'machine', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Counterweight assistance lets a lifter train the exact pull-up movement pattern before they can do bodyweight reps — building the scapular control and lat strength that bands or lat pulldowns only approximate. The bridge from pulldown to a true pull-up.',
    cues:['Kneel or stand on the assist pad; set enough help for 8–10 clean reps','Start from a full dead hang; depress and retract the scapula first','Drive the elbows down and pull the chest toward the bar','Lower under control to a full hang — reduce the assistance as you get stronger']},

  // ── BACK / HORIZONTAL PULL ────────────────────────────
  'seated-cable-row':{
    name:'Seated Cable Row', videoId:'UCXxvVItLoM',
    muscleGroups:{primary:['lat_dorsi','rhomboid'],secondary:['bicep_brachii','posterior_delt','lower_trap']},
    emphasis:['back','pull','upper_body'], equipment:'cable', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Constant cable tension across the full horizontal range. The bilateral seated position allows heavy loading; hip-to-shoulder bracing mirrors deadlift mechanics.',
    cues:['Sit tall, slight forward lean only at stretch','Drive elbows back to hips — not flared out','Squeeze rhomboids at full retraction','Let scapula protract at the stretch — do not shrug']},
  'dumbbell-row':{
    name:'Dumbbell Row', videoId:'pYcpY20QaE8',
    muscleGroups:{primary:['lat_dorsi','rhomboid'],secondary:['bicep_brachii','posterior_delt']},
    emphasis:['back','pull','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'Unilateral loading reveals side-to-side strength asymmetries. The knee-and-hand-on-bench position braces the torso so the pulling arm can work.',
    cues:['Plant knee and same-side hand on bench','Back flat — do not rotate the torso to row','Drive elbow straight back, not out to the side','Touch the weight to the ribcage at the top']},
  'barbell-row':{
    name:'Barbell Row', videoId:null,
    muscleGroups:{primary:['lat_dorsi','rhomboid','lower_trap'],secondary:['bicep_brachii','posterior_delt','erector_spinae']},
    emphasis:['back','pull','upper_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'A demanding horizontal pull — holding the hip hinge under load engages the whole posterior chain. Trains the erectors, rhomboids and mid-traps together in one movement.',
    cues:['Hip hinge to 45° — not bent over 90°','Bar stays over mid-foot','Drive elbows to the ceiling, not behind you','Lower under control — the eccentric builds as much mass as the pull']},
  'single-arm-db-row':{
    name:'Single-Arm DB Row', videoId:'pYcpY20QaE8',
    muscleGroups:{primary:['lat_dorsi','rhomboid'],secondary:['bicep_brachii','posterior_delt']},
    emphasis:['back','pull','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'Removes bilateral deficit and forces true unilateral contraction. The free dumbbell lets the elbow travel past the torso for a long range of motion.',
    cues:['Support non-working side on bench or box','Drive elbow back and up','Keep spine neutral — do not twist','Full extension at bottom for maximum lat stretch']},
  't-bar-row':{
    name:'T-Bar Row', videoId:null,
    muscleGroups:{primary:['lat_dorsi','rhomboid','lower_trap'],secondary:['bicep_brachii','posterior_delt']},
    emphasis:['back','pull','upper_body'], equipment:'machine', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Lets you load a horizontal pull heavily for the lats and upper back. Expect the biceps to work too: in a seated cable row, a neutral grip drew more biceps activity than an overhand grip (Vasconcelos et al. 2023, Int J Strength Cond, DOI 10.47206/ijsc.v3i1.190). That study did not test the T-bar row.',
    cues:['Hinge at hip to 45° over the bar','Neutral grip handles, pull to lower chest','Squeeze hard at peak — hold one count','Lower until full arm extension; let lats stretch']},
  'reverse-fly':{
    name:'Reverse Fly', videoId:null,
    muscleGroups:{primary:['posterior_delt','rhomboid'],secondary:['middle_trap','lower_trap']},
    emphasis:['shoulders','back','pull','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'Posterior delt isolation without cable required. Critical for scapular retraction strength and shoulder health. Best performed at high reps with light weight.',
    cues:['Hinge forward until torso nearly parallel to floor','Start with arms hanging straight down','Lift in a wide arc to shoulder height','Do not swing — reduce weight if you are']},
  'band-pull-apart':{
    name:'Band Pull-Apart', videoId:null,
    muscleGroups:{primary:['posterior_delt','rhomboid','external_rotator'],secondary:['middle_trap','lower_trap']},
    emphasis:['shoulders','back','pull','upper_body'], equipment:'band', tier:'home', category:'isolation', oneRmFactor:null,
    why:'The simplest tool for external rotation and posterior delt health. Constant band tension mirrors the load profile of cable face pulls without any machine.',
    cues:['Hold band at shoulder height, arms extended','Pull the band apart until it touches your chest','Squeeze shoulder blades together at peak','Controlled return — band tension all the way back to start']},
  'landmine-row':{
    name:'Landmine Row', videoId:null,
    // BUG-279 (Kerwin, 2026-12-24, card bug-279 A). SUBSTITUTIONS already prescribes this name; the
    // bank did not know it. Same hinged two-arm pull as t-bar-row, so it carries that entry's tags.
    // SOURCE GAP, stated: no study of a landmine row was found, for muscles or for back load. The
    // nearest is Fenwick, Brown & McGill 2009, J Strength Cond Res, PMID 19197209 (read as an
    // abstract): of three rows, the standing bent-over row put the most load on the lower back. The
    // lower-back rule in INJURY_RULES leaves this lift out on that basis, as a precaution.
    muscleGroups:{primary:['lat_dorsi','rhomboid','lower_trap'],secondary:['bicep_brachii','posterior_delt']},
    emphasis:['back','pull','upper_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'A row with one end of the bar anchored, so the weight travels on a fixed arc. You hold a hinge the whole time, so your lower back works too: in a study of three other rows, the standing bent-over row put the most load on the lower back (Fenwick et al. 2009, PMID 19197209). That study did not test the landmine row.',
    cues:['Straddle the bar and hinge at the hip, back flat','Hold the end of the bar with both hands, or a close-grip handle','Pull toward your lower chest, elbows close to your sides','Lower until your arms are straight, without rounding your back']},
  'chest-supported-row':{
    name:'Chest-Supported Row', videoId:null,
    muscleGroups:{primary:['lat_dorsi','rhomboid'],secondary:['posterior_delt','lower_trap']},
    emphasis:['back','pull','upper_body'], equipment:'machine', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'The chest pad removes the lower-back and hip-hinge demand entirely, so effort goes into the mid-back rather than holding a hinge. The cleanest rhomboid/mid-trap stimulus.',
    cues:['Chest firmly on the pad, feet planted','Drive the elbows back, leading with the elbows not the hands','Squeeze the shoulder blades together hard at the top','Let the arms extend fully and the scapula protract at the stretch']},
  'pendlay-row':{
    name:'Pendlay Row', videoId:null,
    muscleGroups:{primary:['lat_dorsi','rhomboid','lower_trap'],secondary:['bicep_brachii','posterior_delt','erector_spinae']},
    emphasis:['back','pull','upper_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Each rep starts dead-stopped from the floor with a flat, parallel torso — eliminating the stretch reflex and momentum so the mid-back must generate the pull explosively from a full stop. Builds rowing power and back thickness a touch-and-go barbell row cannot.',
    cues:['Hinge to a torso parallel with the floor, back flat','Bar starts on the floor each rep — reset the position every time','Pull explosively to the lower chest, elbows driving up','Lower under control back to the floor; do not bounce or round the back']},
  'chest-supported-db-row':{
    name:'Chest-Supported DB Row', videoId:null,
    muscleGroups:{primary:['lat_dorsi','rhomboid'],secondary:['posterior_delt','lower_trap']},
    emphasis:['back','pull','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'Lying face-down on an incline bench braces the torso so the mid-back works without any lower-back or hinge involvement — the dumbbell version of the chest-supported row, needing only a bench and dumbbells. Each arm works independently through a full range.',
    cues:['Set an incline bench to ~30°, chest on the pad, dumbbells hanging','Row both dumbbells by driving the elbows up and back','Squeeze the shoulder blades together at the top','Lower to a full stretch; keep the chest glued to the pad throughout']},
  'db-pullover':{
    name:'DB Pullover', videoId:null,
    muscleGroups:{primary:['lat_dorsi'],secondary:['pec_major_sternal','tricep_long_head']},
    emphasis:['back','pull','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'The overhead arc loads the lats in a deep stretched position that no row or pulldown reaches, while also hitting the sternal pec and serratus — a classic rib-cage expander and lat-stretch builder needing only one dumbbell and a bench.',
    cues:['Lie across or along a bench, both hands cupping one dumbbell','Lower the weight back over the head with soft, fixed elbows','Feel a deep stretch across the lats and ribs at the bottom','Pull it back over the chest by driving with the lats — not the arms']},
  'kroc-row':{
    name:'Kroc Row', videoId:null,
    muscleGroups:{primary:['lat_dorsi','rhomboid'],secondary:['bicep_brachii','posterior_delt','upper_trap']},
    emphasis:['back','pull','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'A heavy, high-rep single-arm dumbbell row that intentionally allows a little body English to move maximal load for 15–20 reps — building back thickness, grip, and work capacity to failure. The go-to burnout row when the goal is maximum back stimulus and grip overload.',
    cues:['Brace a hand/knee on a bench; use a heavy dumbbell','Row explosively to the hip, allowing a slight controlled torso rotation','Drive the elbow high and back; full stretch at the bottom','Use straps if grip fails first; keep the lower back braced, never rounded under the load']},
  'machine-high-row':{
    name:'Machine High Row', videoId:null,
    muscleGroups:{primary:['lat_dorsi'],secondary:['rhomboid','bicep_brachii','posterior_delt']},
    emphasis:['back','pull','upper_body'], equipment:'machine', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'The downward-angled, chest-supported pull loads the lats while the pad removes all lower-back and hinge demand — letting a lifter row heavy with a fixed path and independent handles that correct side-to-side imbalances.',
    cues:['Chest on the pad, grip the handles overhead-and-out','Pull down and back, driving the elbows toward the hips','Squeeze the lats and shoulder blades at the bottom','Let the arms extend fully at the top for a complete stretch']},

  // ── BICEPS ────────────────────────────────────────────
  'barbell-curl':{
    name:'Barbell Curl', videoId:null,
    muscleGroups:{primary:['bicep_brachii'],secondary:['brachialis','brachioradialis']},
    emphasis:['biceps','pull','upper_body'], equipment:'barbell', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Supinated grip and bilateral load allow maximum bicep loading. Bilateral constraint removes any unilateral cheating.',
    cues:['Elbows pinned to sides — do not let them drift forward','Supinated grip throughout — do not pronate at top','Full extension at bottom (stretch)','Do not swing — hinge at the elbow only']},
  'db-curl':{
    name:'DB Curl', videoId:null,
    muscleGroups:{primary:['bicep_brachii'],secondary:['brachialis','brachioradialis']},
    emphasis:['biceps','pull','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'Unilateral loading corrects arm asymmetries. Supination-through-ROM component provides greater short head activation at peak contraction versus barbell. Alternating arms allows slightly higher volume per session.',
    cues:['Supinate aggressively at peak — pinky rotates up and inward','Elbows fixed to sides','Full extension at bottom — do not cut the range','Alternate or curl both; control the eccentric']},
  'incline-db-curl':{
    name:'Incline DB Curl', videoId:'soxrZlIl35U',
    muscleGroups:{primary:['bicep_brachii_long_head'],secondary:['brachialis']},
    emphasis:['biceps','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'The incline position places the long head of the bicep in a stretched starting position, so every rep begins with the muscle loaded at long length.',
    cues:['Set bench to 60°, lie back with arms hanging free','Curl without moving shoulders forward','Full stretch at the bottom — let gravity pull the arm straight','Squeeze at peak; lower slowly']},
  'hammer-curl':{
    name:'Hammer Curl', videoId:'TwD-YGVP4Bk',
    muscleGroups:{primary:['brachialis','brachioradialis'],secondary:['bicep_brachii']},
    emphasis:['biceps','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'Neutral grip shifts the primary load to brachialis — the muscle beneath the bicep that pushes it up. A thick brachialis makes the bicep appear larger from every angle. Also trains brachioradialis for forearm size.',
    cues:['Neutral grip (thumbs up), do not supinate','Elbows fixed to sides','Can be done simultaneously or alternating','Keep the wrist neutral throughout']},
  'cable-curl':{
    name:'Cable Curl', videoId:null,
    muscleGroups:{primary:['bicep_brachii'],secondary:['brachialis']},
    emphasis:['biceps','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Cable provides constant tension at both stretch AND peak positions — dumbbells go easy at the bottom, barbells at the top. Best used as the last bicep exercise when the muscle is pre-fatigued.',
    cues:['EZ bar or rope at ankle height','Elbows fixed; do not swing','Full extension at bottom, full contraction at top','Slow the eccentric — that is where growth happens']},
  'bayesian-cable-curl':{
    name:'Bayesian Cable Curl', videoId:null,
    muscleGroups:{primary:['bicep_brachii_long_head'],secondary:['brachialis']},
    emphasis:['biceps','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Cable set behind the body keeps the long head under tension through a fully stretched position, with constant cable load from that stretch to the top of the curl.',
    cues:['Cable at ankle height behind you','Step forward until arm is stretched behind hip','Curl forward; elbow stays anchored at the hip','Squeeze at full contraction — do not release tension']},
  'concentration-curl':{
    name:'Concentration Curl', videoId:null,
    muscleGroups:{primary:['bicep_brachii'],secondary:['brachialis','brachioradialis']},
    emphasis:['biceps','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'Braced elbow against inner thigh eliminates any cheating — the fully braced position prevents any momentum or shoulder involvement, isolating the bicep more strictly than a standing curl.',
    cues:['Sit; elbow braced against inner thigh above the knee','Full extension at bottom — do not rest weight on floor','Supinate aggressively at the top','Squeeze and hold one count at peak']},
  'preacher-curl':{
    name:'Preacher Curl', videoId:null,
    muscleGroups:{primary:['bicep_brachii_short_head'],secondary:['brachialis']},
    emphasis:['biceps','upper_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'The preacher bench keeps the upper arm anchored forward — preventing shoulder involvement and loading the biceps hard at the bottom stretch position. A strict, well-isolated bicep exercise.',
    cues:['Upper arm flat against pad throughout','Full extension at the bottom — allow the full stretch','Curl up; do not yank — controlled throughout','Lower slowly and with resistance — the eccentric is crucial']},
  'ez-bar-curl':{
    name:'EZ-Bar Curl', videoId:null,
    muscleGroups:{primary:['bicep_brachii'],secondary:['brachialis','brachioradialis']},
    emphasis:['biceps','pull','upper_body'], equipment:'barbell', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'The angled EZ bar puts the wrists in a semi-supinated position that loads the biceps nearly as hard as a straight bar while sparing the wrist and elbow joints — letting most lifters curl heavy pain-free. The default heavy bilateral curl for anyone the straight bar bothers.',
    cues:['Grip the inner angles of the bar, elbows pinned to the sides','Curl without letting the elbows drift forward','Full contraction at the top, full extension at the bottom','Lower under control — no swinging or hip drive']},
  'spider-curl':{
    name:'Spider Curl', videoId:null,
    muscleGroups:{primary:['bicep_brachii_short_head'],secondary:['brachialis']},
    emphasis:['biceps','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'Curling with the arms hanging straight down off the front of an incline bench removes all momentum and keeps the biceps under peak tension in the shortened position — biasing the short head. The strictest curl for peak contraction without cheating.',
    cues:['Lie face-down on an incline bench, arms hanging straight down','Curl the dumbbells up without moving the upper arms','Squeeze hard at the top — the arms are vertical, tension is peak','Lower slowly to a full stretch; do not swing']},
  'reverse-curl':{
    name:'Reverse Curl', videoId:null,
    muscleGroups:{primary:['brachioradialis','brachialis'],secondary:['bicep_brachii']},
    emphasis:['biceps','upper_body'], equipment:'barbell', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'The pronated (palms-down) grip shifts load onto the brachioradialis and brachialis — the forearm and underlying arm muscles that add width and thickness the supinated curl misses. Essential for complete, balanced arm and forearm development.',
    cues:['Pronated grip (palms down), shoulder-width, elbows at the sides','Curl up keeping the wrists neutral — do not let them drop','Squeeze at the top; the forearms should work hard','Lower slowly and under full control']},
  'zottman-curl':{
    name:'Zottman Curl', videoId:null,
    muscleGroups:{primary:['bicep_brachii'],secondary:['brachioradialis','brachialis']},
    emphasis:['biceps','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'Curling up supinated then rotating to pronated for the lowering phase trains the biceps concentrically and the forearm extensors/brachioradialis eccentrically in one rep — the most efficient single movement for building the biceps and forearms together.',
    cues:['Curl up with palms facing up (supinated)','At the top, rotate the wrists to palms-down (pronated)','Lower slowly in the pronated position — resist hard','Rotate back to supinated at the bottom for the next rep']},
  'cross-body-hammer-curl':{
    name:'Cross-Body Hammer Curl', videoId:null,
    muscleGroups:{primary:['brachialis','brachioradialis'],secondary:['bicep_brachii']},
    emphasis:['biceps','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'Curling the dumbbell across the body toward the opposite shoulder maximises brachialis and brachioradialis recruitment through a line of pull that emphasises the peak — building the arm thickness and width that supinated curls miss.',
    cues:['Neutral grip; curl one dumbbell across toward the opposite pec','Keep the elbow pinned at the side — do not let it swing forward','Squeeze at the top near the opposite shoulder','Lower under control; alternate arms each rep']},
  'cable-rope-hammer-curl':{
    name:'Cable Rope Hammer Curl', videoId:null,
    muscleGroups:{primary:['brachialis','brachioradialis'],secondary:['bicep_brachii']},
    emphasis:['biceps','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'The rope keeps a neutral grip under constant cable tension through the whole range — including the stretch at the bottom where dumbbells go slack — making it the most consistent brachialis/brachioradialis builder for arm thickness.',
    cues:['Rope attachment at the low pulley, neutral grip','Curl up keeping the elbows pinned to the sides','Flare the rope ends apart slightly at the top for peak squeeze','Lower slowly against the constant cable tension']},
  'band-curl':{
    // BUG-88 (2026-08-16, exercise-science-research pass): home tier had zero bicep_brachii
    // isolation exercises — this single entry closes 5 of the 10 empty-pool checks BUG-88 named
    // (FOCUS_SLOTS.back[3], arms[0], arms[2], pull[2]/[4] all request bare ['bicep']; groupsMatch's
    // prefix rule already makes 'bicep_brachii' satisfy a ['bicep'] search, same as every other
    // bicep entry in this bank). Standard supinated-grip curl, same pattern as barbell-curl/db-curl
    // above. Citation: Silva Lopes JS et al., SAGE Open Medicine 2019, DOI 10.1177/2050312119831116 (elastic vs conventional resistance: no difference in strength gains; limb-specific claim unverified post-corrigendum) — strength-gain
    // equivalence only, not activation/hypertrophy (BUG-175; same citation as the other band-* entries).
    name:'Band Curl', videoId:null,
    muscleGroups:{primary:['bicep_brachii'],secondary:['brachialis','brachioradialis']},
    emphasis:['biceps','pull','upper_body'], equipment:'band', tier:'home', category:'isolation', oneRmFactor:null,
    why:'The standard supinated curl pattern, needing only a band anchored underfoot — band tension rises through the range, peaking near the top where the bicep is already strongest, unlike a dumbbell which goes light at lockout.',
    cues:['Stand on the band, one handle in each hand, supinated grip','Elbows pinned to sides — do not let them drift forward','Full extension at bottom (stretch)','Squeeze at the top; do not swing — hinge at the elbow only']},
  'band-concentration-curl':{
    // BUG-119b bicep half (2026-10-01). Mirrors the in-bank 'concentration-curl' (DB, hotel_gym)
    // movement and muscle tags exactly — no new anatomical claim; only the equipment/tier differ.
    // Closes the home-tier gap where Band Curl was the ONLY bicep_brachii-primary isolation, so
    // the second bicep slot fell to Band Hammer Curl (brachialis-primary) via D18's fallback.
    // Band-modality equivalence: Silva Lopes JS, Machado AF, Micheletti JK, et al., "Effects of
    // training with elastic resistance versus conventional resistance on muscular strength: A
    // systematic review and meta-analysis," SAGE Open Medicine 2019, DOI 10.1177/2050312119831116,
    // PubMed 30815258 (upper-limb strength SMD 0.09, 95% CI -0.18 to 0.35 — no difference).
    // Needs a chair/edge of a sofa to sit on, same household-furniture convention as Bench Dip.
    name:'Band Concentration Curl', videoId:null,
    muscleGroups:{primary:['bicep_brachii'],secondary:['brachialis','brachioradialis']},
    emphasis:['biceps','upper_body'], equipment:'band', tier:'home', category:'isolation', oneRmFactor:null,
    why:'Band version of the concentration curl — the elbow braced against the inner thigh removes momentum and shoulder help, so the bicep does the work.',
    cues:['Sit on a chair with the band under the foot on your working side; brace that elbow against your inner thigh above the knee','Full extension at bottom — keep light tension on the band','Supinate at the top','Squeeze and hold one count at peak; lower slowly']},
  'band-hammer-curl':{
    // BUG-88 (2026-08-16, exercise-science-research pass): home tier had zero brachialis/
    // brachioradialis isolation exercises — closes FOCUS_SLOTS.arms[4]. Same neutral-grip pattern
    // as hammer-curl (DB) above. Citation: comparative EMG work on curl variants (summarized via
    // Garage Gym Reviews' review of the primary literature, corroborating hammer-curl's own
    // in-bank rationale) found the neutral/pronated grip drives the greatest brachioradialis
    // activation and higher brachialis recruitment than the supinated curl — the reason the DB
    // version above is tagged brachialis/brachioradialis-primary rather than bicep_brachii-primary.
    // Band-modality equivalence: Silva Lopes et al. 2019, SAGE Open Medicine (see band-curl above; BUG-175).
    name:'Band Hammer Curl', videoId:null,
    muscleGroups:{primary:['brachialis','brachioradialis'],secondary:['bicep_brachii']},
    emphasis:['biceps','upper_body'], equipment:'band', tier:'home', category:'isolation', oneRmFactor:null,
    why:'Neutral grip shifts the primary load to brachialis — the muscle beneath the bicep that pushes it up — same as the dumbbell version, using only a band anchored underfoot. Also trains brachioradialis for forearm size.',
    cues:['Stand on the band, neutral grip (thumbs up), one handle in each hand','Elbows fixed to sides','Can be done simultaneously or alternating','Keep the wrist neutral throughout']},

  // ── TRICEPS ───────────────────────────────────────────
  'tricep-rope-pushdown':{
    name:'Tricep Rope Pushdown', videoId:'2-LAMcpzODU',
    muscleGroups:{primary:['tricep_lateral','tricep_medial'],secondary:['anconeus']},
    emphasis:['triceps','push','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'An arm-at-side triceps extension, which takes heavier loads than overhead work. In a 12-week trial in untrained adults doing single-arm cable extensions, the arm-overhead version, at the same sets, reps and relative load, grew the long head and the lateral and medial heads more (Maeo et al. 2023, DOI 10.1080/17461391.2022.2100279).',
    cues:['Elbows pinned to sides — forearms are the only moving part','Flare the rope ends outward at lockout for peak contraction','Control the return — do not let the rope pull elbows forward','Slight forward lean is fine; do not bend at the hips']},
  'tricep-overhead-extension':{
    name:'Tricep Overhead Extension', videoId:'nRiJVZDpdL0',
    muscleGroups:{primary:['tricep_long_head'],secondary:['anconeus']},
    emphasis:['triceps','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'The long head is the only triceps head that crosses the shoulder, so lifting the arm overhead trains it at a long length. In a 12-week trial in 21 untrained adults, overhead cable elbow extensions grew the whole triceps about 1.4 times as much as arm-at-side extensions at the same sets, reps and relative load, lateral and medial heads included, with lighter weights (Maeo et al. 2023, DOI 10.1080/17461391.2022.2100279).',
    cues:['Hold one dumbbell with both hands overhead (diamond grip)','Elbows point to the ceiling — do not flare','Lower behind the head until forearms are parallel','Press back up through the elbows — do not swing']},
  'skull-crusher':{
    name:'Skull Crusher', videoId:null,
    muscleGroups:{primary:['tricep_long_head','tricep_medial'],secondary:['anconeus']},
    emphasis:['triceps','upper_body'], equipment:'barbell', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'The lying EZ-bar variation loads the long head in a lengthened position (elbow overhead relative to torso) and takes heavy loads well. A staple for tricep mass work.',
    cues:['Lie on bench, bar above lower chest to start','Lower to forehead or behind head by bending elbows only','Keep upper arms vertical — elbows do not drift toward feet','Press back up; do not let the bar drift into a press']},
  'cable-overhead-extension':{
    name:'Cable Overhead Extension', videoId:null,
    muscleGroups:{primary:['tricep_long_head'],secondary:['anconeus']},
    emphasis:['triceps','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Overhead cable elbow extension: in a 12-week trial in 21 untrained adults, single-arm cable extension with the arm overhead grew the triceps about 1.4 times as much as with the arm at the side at the same sets, reps and relative load, the long head and the lateral and medial heads included, with lighter weights (Maeo et al. 2023, DOI 10.1080/17461391.2022.2100279). Best performed facing away from the cable stack.',
    cues:['Face away from cable, rope at head height','Lean forward slightly; elbows beside the head','Extend to full lockout overhead','Lower slowly until maximum stretch — do not rush the negative']},
  'db-kickback':{
    name:'DB Kickback', videoId:null,
    muscleGroups:{primary:['tricep_lateral','tricep_medial'],secondary:['anconeus']},
    emphasis:['triceps','upper_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'Fully extends the elbow against gravity at a position where the tricep is maximally shortened. A good choice for a hard lockout squeeze on the lateral head.',
    cues:['Hinge forward, upper arm parallel to floor throughout','Only the forearm moves — hinge at the elbow','Extend until arm is fully straight — hold one count','Lower slowly; resist the temptation to swing']},
  'straight-bar-pushdown':{
    name:'Straight-Bar Pushdown', videoId:null,
    muscleGroups:{primary:['tricep_lateral','tricep_medial'],secondary:['anconeus']},
    emphasis:['triceps','push','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'The straight-bar version of the arm-at-side pushdown, with the forearms pronated. In a 12-week trial in untrained adults doing single-arm cable extensions, the arm at the side grew the triceps less than the arm overhead at the same sets, reps and relative load (Maeo et al. 2023, DOI 10.1080/17461391.2022.2100279).',
    cues:['Straight or slightly-bent bar at upper-chest height','Elbows pinned to the sides — only the forearms move','Extend to a full lockout and squeeze the triceps','Control the return; do not let the elbows drift up']},
  'bench-dip':{
    name:'Bench Dip', videoId:null,
    muscleGroups:{primary:['tricep_lateral','tricep_medial'],secondary:['anterior_delt']},
    emphasis:['triceps','push','upper_body'], equipment:'bodyweight', tier:'home', category:'isolation', oneRmFactor:null,
    why:'A bodyweight triceps builder using a bench, chair, or step — the vertical descent loads all three heads and progresses easily by elevating the feet or setting a plate on the lap. The go-to bodyweight triceps overload.',
    cues:['Hands on the bench edge behind you, legs out front','Lower by bending the elbows straight back — keep them tucked','Descend until the upper arms are parallel to the floor','Press back to a full lockout; keep the hips close to the bench']},
  'tricep-dip-machine':{
    name:'Tricep Dip Machine', videoId:null,
    muscleGroups:{primary:['tricep_lateral','tricep_medial','tricep_long_head'],secondary:['anconeus']},
    emphasis:['triceps','push','upper_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'The seated dip machine loads all three triceps heads through a full pressing range with a fixed, back-supported path — letting a lifter push close to failure and progress in small increments. A heavy triceps option late in a session.',
    cues:['Sit tall, back against the pad, hands on the handles','Press down to a full elbow lockout — drive through the triceps','Squeeze at the bottom for one count','Return under control to a 90° elbow; do not let the stack slam']},
  'diamond-push-up':{
    name:'Diamond Push-Up', videoId:null,
    muscleGroups:{primary:['tricep_lateral','tricep_medial'],secondary:['pec_major_sternal','anterior_delt']},
    emphasis:['triceps','push','upper_body'], equipment:'bodyweight', tier:'home', category:'isolation', oneRmFactor:null,
    why:'The narrow diamond hand position shifts a standard push-up’s load heavily onto the triceps. Direct triceps mass work; elevate the feet to progress.',
    cues:['Hands together under the chest, index fingers and thumbs forming a diamond','Body rigid in a straight line — no hip sag','Lower until the chest nearly touches the hands, elbows tucked','Press to full lockout; elevate the feet to add difficulty']},
  'jm-press':{
    name:'JM Press', videoId:null,
    muscleGroups:{primary:['tricep_long_head','tricep_medial'],secondary:['anterior_delt']},
    emphasis:['triceps','push','upper_body'], equipment:'barbell', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'A hybrid of the close-grip press and the skull crusher — the bar lowers toward the upper neck with the elbows forward, loading the triceps at a long muscle length while still allowing heavy barbell loading. A powerlifting staple for lockout strength and triceps mass.',
    cues:['Lie on a bench, close (shoulder-width) grip','Lower the bar toward the upper chest/neck with elbows drifting forward','Stop at the bottom shelf position, then press back up','Keep it strict — heavier than a skull crusher, lighter than a close-grip press']},
  'single-arm-cable-kickback':{
    name:'Single-Arm Cable Kickback', videoId:null,
    muscleGroups:{primary:['tricep_lateral','tricep_medial'],secondary:['anconeus']},
    emphasis:['triceps','upper_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'The cable holds tension at the fully-shortened lockout where a dumbbell kickback goes weightless — giving a hard peak contraction on the lateral and medial heads, one arm at a time to correct side-to-side deficits.',
    cues:['Low pulley, hinge forward, upper arm parallel to the floor and fixed','Extend only the forearm to a full lockout — the elbow does not move','Squeeze hard at full extension against the constant cable tension','Control the return; keep the torso still, do not swing']},

  // ── QUADS ─────────────────────────────────────────────
  'barbell-back-squat':{
    name:'Barbell Back Squat', videoId:null,
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus_lateralis','quad_vastus_medialis','quad_vastus'],secondary:['glute_max','hamstring','erector_spinae']},
    emphasis:['quads','glutes','lower_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Quads, hamstrings, glutes, erectors, core, and upper back all contribute, so it trains a large share of the body\'s muscle at once. A cornerstone movement for building lower body mass.',
    cues:['Bar on upper traps (high bar) or lower traps (low bar)','Feet shoulder-width, toes 15–30° out','Brace hard — breath in and hold through the descent','Knees track over toes; do not cave']},
  'hack-squat':{
    name:'Hack Squat', videoId:'MKcAc4RoKME',
    muscleGroups:{primary:['quad_vastus_lateralis','quad_vastus_medialis','quad_vastus'],secondary:['glute_max']},
    emphasis:['quads','lower_body'], equipment:'machine', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Machine allows heavier quad loading than most free-weight squats — all force goes into the quad, not balance.',
    cues:['Feet shoulder-width on platform, toes slightly out','Keep heels flat — do not rise on toes at the bottom','Descend to 90° or lower if mobility allows','Drive through heels to extend']},
  'leg-press':{
    name:'Leg Press', videoId:'IZxyjW7MPJQ',
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus_lateralis','quad_vastus'],secondary:['glute_max','hamstring']},
    emphasis:['quads','lower_body'], equipment:'machine', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'No balance demand — the seat holds the body so the force goes into the quads. High-and-wide foot placement biases glutes/hamstrings; low-and-narrow biases quads.',
    cues:['Do not lock out the knees at the top — maintain tension','Lower until thighs are 90° or below','Feet centred on platform for balanced quad loading','Back flat against pad; do not round the lower back at the bottom']},
  // BUG-295 source: Larsen S, Kristiansen BS, Swinton PA, et al. The effects of hip flexion angle on quadriceps
  // femoris muscle hypertrophy in the leg extension exercise. J Sports Sci 43(2):210-221, published online 2024,
  // DOI 10.1080/02640414.2024.2444713, PMID 39699974. 22 untrained men, within-subject, 10 weeks, ~40 vs 90 deg hip
  // flexion: rectus femoris grew more with the reclined seat (ultrasound thickness); vastus lateralis no difference.
  'leg-extension':{
    name:'Leg Extension', videoId:'YyvSfVjQeL0',
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus_medialis','quad_vastus'],secondary:['hip_flexor']},
    emphasis:['quads','lower_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Isolates the quadriceps with no hip or balance demand, including the rectus femoris, the quad head that also crosses the hip. In a 10-week trial in untrained men (Larsen et al. 2024, DOI 10.1080/02640414.2024.2444713), a reclined seat with the hips more open grew the rectus femoris more than an upright seat, while the vastus lateralis showed no clear difference.',
    cues:['Adjust pad to sit just above ankle — not on the foot',LEG_EXTENSION_RECLINE_CUE,'Slow to full extension; do not kick','Hold at the top for one second — peak quad contraction','Lower slowly — the eccentric matters as much as the lift']},
  'sissy-squat':{
    name:'Sissy Squat', videoId:null,
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus_lateralis','quad_vastus_medialis','quad_vastus'],secondary:['hip_flexor']},
    emphasis:['quads','lower_body'], equipment:'bodyweight', tier:'home', category:'isolation', oneRmFactor:null,
    why:'The bodyweight answer to the leg extension — knees travel far forward while the hips stay extended, isolating the quads (especially the rectus femoris) under a deep stretch. An effective bodyweight quad finisher.',
    cues:['Hold a support for balance; rise onto the balls of the feet','Drive knees forward and lean the torso back in one line','Lower until you feel a deep quad stretch — hips stay open','Squeeze the quads to return; add a plate hugged to the chest to progress']},
  'reverse-nordic':{
    name:'Reverse Nordic', videoId:null,
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus_lateralis','quad_vastus_medialis','quad_vastus'],secondary:['hip_flexor']},
    emphasis:['quads','lower_body'], equipment:'bodyweight', tier:'home', category:'isolation', oneRmFactor:null,
    why:'A kneeling eccentric quad isolation that loads the rectus femoris under a long stretch with the hips fully open, a longer rectus femoris position than a typical leg extension seat. Builds the quads.',
    cues:['Kneel tall, hips fully extended, core braced','Lean the whole body back in a straight line from knees to head','Lower as far as quad control allows — no hip bend','Pull back up with the quads; hold a wall or band to assist if needed']},
  'bodyweight-squat':{
    name:'Bodyweight Squat', videoId:null,
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus_medialis','quad_vastus'],secondary:['glute_max']},
    emphasis:['quads','lower_body'], equipment:'bodyweight', tier:'home', category:'compound', oneRmFactor:null,
    why:'The bodyweight squat pattern — full knee and hip flexion trains the quads through a complete range of motion. The foundational lower-body compound when no external load is available; add tempo, pauses, or a loaded backpack to progress.',
    cues:['Feet shoulder-width, toes slightly out','Sit hips back and down — knees track over toes','Drive through the whole foot to stand','Chest tall throughout — brace the core before descending']},
  'goblet-squat':{
    name:'Goblet Squat', videoId:'MeIiIdhvXT4',
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus_medialis','quad_vastus'],secondary:['glute_max','core']},
    emphasis:['quads','lower_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'The counterbalance weight allows an upright torso and deep knee bend that many lifters cannot achieve in a barbell squat. Best learning tool for squat mechanics and an excellent quad compound in any setting.',
    cues:['Hold DB or KB at chest height — elbows between knees at bottom','Push knees out over toes','Chest tall throughout — do not collapse forward','Drive up through the heels']},
  'bulgarian-split-squat':{
    name:'Bulgarian Split Squat', videoId:'2C-uNgKwPLE',
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus_lateralis','quad_vastus'],secondary:['glute_max','hamstring']},
    emphasis:['quads','glutes','lower_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'Rear foot elevation stretches the rear-leg hip flexor and lets the front hip bend deeply — a position bilateral squats do not reach. A single-leg strength builder for sport and everyday movement.',
    cues:['Front foot far enough forward that shin stays vertical','Lower straight down — do not lean forward','Drive through the heel of the front foot','Rear leg is a kickstand only — it should not push']},
  'db-lunge':{
    name:'DB Lunge', videoId:null,
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus'],secondary:['glute_max','hamstring','core']},
    emphasis:['quads','glutes','lower_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'Walking lunges drive hip extension into every step, which puts the glutes to work. Stepping forward under load also trains balance and ankle stability.',
    cues:['Step forward; lower until back knee is one inch from floor','Keep torso upright — do not lean forward','Drive through front heel to step through','Keep dumbbells at sides — do not let them swing']},
  'step-up':{
    name:'Step-Up', videoId:null,
    muscleGroups:{primary:['quad_rectus_femoris','glute_max','quad_vastus'],secondary:['hamstring']},
    emphasis:['quads','glutes','lower_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'The most sport-specific lower body exercise — replicates stair climbing, hill sprinting, and any real-world stepping movement. Single-leg loading makes it useful for diagnosing bilateral deficits.',
    cues:['Box height: upper thigh parallel at 90° when foot is on box','Drive through the heel of the elevated foot','Do not push off the back foot — it should barely touch','Lower slowly — the step down is just as important as the step up']},
  'front-squat':{
    name:'Front Squat', videoId:null,
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus_lateralis','quad_vastus_medialis','quad_vastus'],secondary:['glute_max','erector_spinae','upper_trap']},
    emphasis:['quads','lower_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'The front-rack position forces an upright torso, shifting load off the hips and directly onto the quads while demanding heavy upper-back and core bracing to stay tall. The most quad-dominant barbell squat. Gullett et al. 2009 (J Strength Cond Res 23:284) measured lower knee compressive force in the front squat than in the back squat, with similar muscle activation.',
    cues:['Bar in the front rack: elbows high, resting on the front delts','Brace hard; descend straight down, knees tracking over the toes','Keep the torso as vertical as possible — elbows up throughout','Drive through the whole foot to stand; do not let the chest drop']},
  'db-split-squat':{
    name:'DB Split Squat', videoId:null,
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus_lateralis','quad_vastus'],secondary:['glute_max']},
    emphasis:['quads','lower_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'A stationary split stance (both feet on the floor) delivers most of the unilateral quad stimulus of a Bulgarian split squat with far less balance demand — a single-leg builder for lifters not yet ready to elevate the rear foot.',
    cues:['Split stance, front shin vertical, torso upright','Lower straight down until the back knee nearly touches the floor','Drive through the front heel to stand','Keep the dumbbells hanging at the sides; complete all reps, then switch']},
  'reverse-lunge':{
    name:'Reverse Lunge', videoId:null,
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus'],secondary:['glute_max','hamstring']},
    emphasis:['quads','glutes','lower_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'Stepping backward keeps the front shin more vertical and the weight over the front heel while still loading the quad and glute hard. Goulette et al. 2021 (Phys Ther Sport) measured lower patellofemoral joint force in the backward than the forward lunge in 20 healthy women.',
    cues:['Step one foot straight back, lowering the back knee toward the floor','Keep the front shin near vertical, torso tall','Drive through the front heel to return to standing','Dumbbells at the sides; complete all reps or alternate legs']},
  'smith-machine-squat':{
    name:'Smith Machine Squat', videoId:null,
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus_lateralis','quad_vastus_medialis','quad_vastus'],secondary:['glute_max']},
    emphasis:['quads','lower_body'], equipment:'machine', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'The fixed bar path lets a lifter place the feet slightly forward and sit straight down, biasing the quads with less balance and lower-back demand than a free squat — a safe way to overload the legs close to failure without a spotter.',
    cues:['Feet slightly forward of the bar, shoulder-width','Descend straight down to at least parallel, knees tracking the toes','Keep the whole foot planted; drive up through the mid-foot','Use the safety hooks to rack; do not lock out harshly at the top']},
  'landmine-squat':{
    name:'Landmine Squat', videoId:null,
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus_medialis','quad_vastus'],secondary:['glute_max','core']},
    emphasis:['quads','lower_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'The landmine arc supports the load in front and lets a lifter stay upright through a deep squat — an option for those who cannot comfortably back- or front-squat but still want heavy quad work.',
    cues:['Hold the barbell end at the chest, feet shoulder-width','Sit straight down, letting the arc guide the bar','Keep the chest tall and the torso upright throughout','Drive through the heels to stand; the bar path is an arc, not vertical']},

  // ── HAMSTRINGS ────────────────────────────────────────
  // tandem-exercise-science-ingestion pass (2026-10-05), Track A: new bank entry. The conventional
  // barbell deadlift did not exist anywhere in the bank before this commit, despite
  // MOVEMENT_FAMILIES['romanian-deadlift'] already naming "Barbell Deadlift" as the canonical lift
  // for the entire RDL-pattern family (see canonicalLift field below). This entry fills that gap.
  // Source: Martín-Fuentes, Oliva-Lozano & Muyor (2020), PLOS ONE, "Electromyographic activity in
  // deadlift exercise and its variants. A systematic review," DOI 10.1371/journal.pone.0229507.
  // Systematic review (explicitly NOT a meta-analysis per the authors — insufficient method
  // homogeneity across studies to pool). 10/19 included studies examine the conventional barbell
  // deadlift directly; participants across studies had >=6 months prior resistance-training
  // experience, n=8-34 per study.
  // General finding across deadlift + its variants as a class: "Erector spinae presented higher
  // muscle activation than the gluteus maximus and the biceps femoris muscles"; "muscles from the
  // quadriceps complex appeared to elicit the greatest muscle activation compared to gluteus
  // maximus and hamstrings."
  // FLAG: both comparisons are reported at the review level across the full deadlift-and-variants
  // class studied (which includes trap-bar/sumo/stiff-leg studies), not isolated to the
  // conventional barbell variant alone — no single quantified percentage specific to conventional
  // deadlift alone was present in the fetched text. The review's narrower, variant-specific quad
  // finding (greater anterior-thigh activity, reduced erector spinae activity) is for the HEX/TRAP
  // BAR variant specifically — see trap-bar-deadlift below, evidence tier there is thinner
  // (2/19 studies vs 10/19 here).
  // SECONDARY TAG DECISION: a secondary quad_rectus_femoris/quad_vastus tag was drafted and then
  // REMOVED during this commit's own verify pass. It cleared the source bar but failed doctrine
  // conformance live: it is reachable in the hamstring/hinge slot, and the 0.5 secondary-credit it
  // contributes to weekly quad volume pushed maintenance/2d and maintenance/3d (both sexes) over
  // D8's MAV cap (15 sets) for quad — 20 and 28 sets respectively, confirmed by running
  // scripts/doctrine.mjs with and without the tag. Given the tag was already flagged above as
  // review-level-only (not conventional-deadlift-specific), the honest resolution is to drop it
  // rather than force a stacking conflict the engine cannot absorb today — this is itself a Track C
  // finding (logged separately) pointing at D6d (the MEV/MAV-floor-on-every-axis gap), not a reason
  // to weaken D8's gate. Primary stays hamstring/glute_max/erector_spinae only.
  // oneRmFactor: null — no sourced 1RM ratio found; not invented, matching every other hinge-family
  // entry in this bank (romanian-deadlift, stiff-leg-deadlift, db-rdl, good-morning all carry null).
  'barbell-deadlift':{
    name:'Barbell Deadlift', videoId:null,
    muscleGroups:{primary:['hamstring','glute_max','erector_spinae'],secondary:[]},
    emphasis:['hamstrings','glutes','lower_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'The heaviest full-body pull available in a gym — hip and knee extension together from a dead stop, driving maximum posterior-chain loading and total-body strength. EMG across the deadlift and its variants shows erector spinae activation exceeding glute max and biceps femoris during the pull (Martín-Fuentes, Oliva-Lozano & Muyor, 2020) — a whole-chain strength and spinal-erector builder, not an isolated hamstring or glute move. The same review-level data also flags meaningful quad-complex activation across the deadlift class, but not isolated to this variant specifically, so that is not tagged here as a secondary mover.',
    cues:['Bar over mid-foot, shins close to the bar','Hip hinge to grip — chest up, back flat, brace before pulling','Drive the floor away through the heels; hips and shoulders rise together','Lock out by squeezing the glutes — do not hyperextend the lower back']},
  // Exercise Intake row 3cbca37f-935b-81d2-9ea9-ff6962707b6d (2026-10-05 ingestion run).
  // Source: Martín-Fuentes, Oliva-Lozano & Muyor (2020), PLOS ONE, systematic review synthesizing
  // two peer-reviewed cross-over studies — Andersen et al. 2018 (J Strength Cond Res 32(3):587-93,
  // PMID 28151780) and Camara et al. 2016 (J Strength Cond Res 30(5):1183-8, PMID 26840440).
  // EQUIPMENT ENUM: the bank has no dedicated hex/trap-bar value (barbell/dumbbell/bodyweight/
  // machine/cable/band only). Mapped to 'barbell' as the closest existing category — both are
  // axial free-weight bars loaded with plates. This was flagged in Notion as an ingestion judgment
  // call, not a source claim. Kerwin initially asked for a dedicated trap_bar value instead; three
  // separate web searches for an NSCA-grade (or comparably rigorous) per-sex starting weight for
  // that new value turned up only mutually-contradictory commercial "strength standards" content
  // (~83-110 lbs, ~140-169 lbs, and ~185-225 lbs for "beginner" men across the three searches) —
  // no credible source, so no number was fabricated to force the new value through. Once it was
  // clarified that the `equipment` field is purely an internal seedWeight()-bucket/sort-tiebreak
  // classification — not a user-facing "use this literal implement" instruction, and that name/
  // cues/video below still correctly describe a trap bar — Kerwin's ruling (2026-10-05) was to
  // accept the barbell alias on that basis. No dedicated trap_bar value added.
  // SEMITENDINOSUS NUANCE: Camara et al.'s raw data shows semitendinosus activation was actually
  // HIGHER in the hex bar than the conventional deadlift (119.9% vs 96.8% of 1RM-normalized
  // activation) even though biceps femoris was lower — the popular "hex bar = less hamstring,
  // period" shorthand oversimplifies this; not claimed here.
  // oneRmFactor: null, consistent with every other hinge entry in this bank (romanian-deadlift,
  // stiff-leg-deadlift, good-morning, db-rdl, sumo-rdl, single-leg-db-rdl, bodyweight-single-leg-rdl).
  'trap-bar-deadlift':{
    name:'Trap Bar Deadlift', videoId:null,
    muscleGroups:{primary:['quad_vastus_lateralis','glute_max'],secondary:['hamstring','erector_spinae','lat_dorsi']},
    emphasis:['quads','glutes','lower_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'The deadlift variation that leans on the quads. A systematic review synthesizing two cross-over EMG studies (Martín-Fuentes, Oliva-Lozano & Muyor, 2020) found the hex/trap bar produces comparable-to-greater quad activation than the straight-bar deadlift while measurably reducing erector spinae and biceps femoris activation. Choose this over the conventional barbell-deadlift when quad-dominant mechanics are the priority; choose the straight bar when maximum posterior-chain (hamstring/erector) loading is the goal, since that is what the straight bar trades back for.',
    cues:['Step inside the hex bar, feet hip-width, handles at your sides','Hinge to grip the handles — shins vertical, chest up, neutral spine','Push the floor away through mid-foot as you stand; bar path stays vertical','Lock out by extending the hips — do not lean back at the top']},
  'romanian-deadlift':{
    name:'Romanian Deadlift', videoId:'JCXUYuzwNrM',
    muscleGroups:{primary:['hamstring','glute_max'],secondary:['erector_spinae','adductor']},
    emphasis:['hamstrings','glutes','lower_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Trains the hamstring in a key function: hip extension under eccentric load. The bottom of the hinge loads the hamstrings at a long, stretched length. Fundamental for any strength program.',
    cues:['Hip hinge, not a squat — push hips back','Bar stays in contact with legs throughout','Feel the hamstring stretch; stop before lower back rounds','Drive hips forward to return — squeeze glutes at top']},
  'bodyweight-single-leg-rdl':{
    name:'Single-Leg Romanian Deadlift', videoId:null,
    muscleGroups:{primary:['hamstring','glute_max'],secondary:['erector_spinae']},
    emphasis:['hamstrings','glutes','lower_body'], equipment:'bodyweight', tier:'home', category:'compound', oneRmFactor:null,
    why:'The bodyweight hip-hinge compound — balancing on one leg increases hamstring and glute demand to compensate for the lack of external load. Trains the same hip-extension pattern as the barbell RDL.',
    cues:['Stand tall, soft bend in the standing knee','Hinge forward while the free leg extends straight back','Keep hips square — do not let them rotate open','Squeeze the glute and hamstring to return to standing; hold a wall for balance if needed']},
  'lying-leg-curl':{
    name:'Lying Leg Curl', videoId:'ELOCsoDSmrg',
    // BUG-103 (2026-09-25): all three hamstring heads are knee flexors, and EMG
    // literature confirms semitendinosus is measurably active during prone/lying
    // leg curl, not absent — it just differs in relative AMPLITUDE vs biceps
    // femoris across leg-curl variants (hip position changes emphasis, not
    // presence). Adding the tag brings this entry in line with its 3 siblings
    // (nordic-curl, slider-leg-curl, glute-ham-raise), which already carry all
    // three heads. Cite: PMC7872291 ("The task dependent differences in EMG
    // activity of hamstring muscles during leg curls and hip extensions",
    // PLOS ONE 2021) and the 2025 Journal of Sports Sciences systematic review +
    // meta-analysis "Differences in activation amplitude between semitendinosus
    // and biceps femoris during hamstring exercises" (DOI 10.1080/02640414.2025.2486879).
    // Semimembranosus added alongside it for the same reason (fix the mechanism,
    // not just the one named tag): semitendinosus and semimembranosus are the
    // synergistic medial-hamstring pair, near-identical in knee-flexion action —
    // this entry was the ONLY one of the 5 siblings missing semimembranosus too,
    // the same incomplete-tag shape BUG-103 reports, just on a different tag.
    muscleGroups:{primary:['hamstring_biceps_femoris','hamstring_semimembranosus','hamstring_semitendinosus'],secondary:['gastrocnemius']},
    emphasis:['hamstrings','lower_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Knee flexion trains the short head of bicep femoris — the only head that cannot be reached with any hip hinge movement. Both hamstring functions (knee flexion AND hip extension) must be trained for complete development.',
    cues:['Pad just above the heel, not on the Achilles','Curl all the way up to maximum knee flexion','Do not let the hips lift off the pad','Lower slowly — do not let the weight slam']},
  'single-leg-curl':{
    name:'Single-Leg Curl', videoId:null,
    // BUG-279 (Kerwin, 2026-12-24 card bug-279-slc A, 2026-12-25 card bug-279-load A). The women's
    // static library prescribes this name; the bank did not know it. The lying leg curl one leg at a
    // time, so it carries that entry's tags and their citations. Loads: half the two-leg curl, in
    // SEED_WEIGHTS here and ACCESSORY_FACTORS in tandem.html. Why: Sports Med 2025;55(4):923-936,
    // DOI 10.1007/s40279-024-02169-z (systematic review and meta-analysis, read as an abstract).
    muscleGroups:{primary:['hamstring_biceps_femoris','hamstring_semimembranosus','hamstring_semitendinosus'],secondary:['gastrocnemius']},
    emphasis:['hamstrings','lower_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'The lying leg curl, one leg at a time. A 2025 review of the research found one-leg and two-leg training build about the same amount of muscle, and that strength gains favour whichever style you train (Sports Med 2025, DOI 10.1007/s40279-024-02169-z).',
    cues:['Pad just above the heel, working leg only','Hips pressed into the pad, do not let them lift','Curl to full knee flexion, then lower slowly','Do the same reps on each leg']},
  'seated-leg-curl':{
    name:'Seated Leg Curl', videoId:'YyvSfVjQeL0',
    // BUG-103 (2026-09-25) — see the identical citation + rationale on lying-leg-curl
    // above. Seated leg curl's own EMG literature (task-dependent hip-flexed
    // position) confirms semitendinosus involvement too; this entry already
    // carried 2 of 3 heads and was missing only this one, same incomplete-fix
    // shape BUG-103 reports.
    muscleGroups:{primary:['hamstring_biceps_femoris','hamstring_semimembranosus','hamstring_semitendinosus'],secondary:['gastrocnemius']},
    emphasis:['hamstrings','lower_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    // BUG-282 (2026-11-23) — why cites Maeo S et al. (2021) Med Sci Sports Exerc
    // 53(4):825-837, DOI 10.1249/MSS.0000000000002523, PMC7969179 (PubMed 33009197):
    // 12-week within-subject trial, n=20 healthy adults, one leg seated / one leg prone,
    // 5x10 at 70% 1RM, 2 sessions/week. MRI whole-hamstring volume grew more seated than
    // prone (+14% vs +9%); the monoarticular head (biceps femoris short head) did not
    // differ (+10% vs +9%). The previous "greater EMG activity" claim was uncited.
    why:'Sitting with the hips bent trains the two-joint hamstrings at a longer length than lying curls do. In a 12-week MRI trial where each lifter trained one leg seated and one leg lying, the seated leg grew more total hamstring muscle; the short head grew about the same either way.',
    cues:['Sit tall; thigh pad positioned just above the knee','Curl all the way to maximum knee flexion','Squeeze at peak — hold one count','Slow eccentric — resist the return all the way']},
  'nordic-curl':{
    name:'Nordic Curl', videoId:null,
    muscleGroups:{primary:['hamstring_biceps_femoris','hamstring_semimembranosus','hamstring_semitendinosus'],secondary:['gastrocnemius']},
    emphasis:['hamstrings','lower_body'], equipment:'bodyweight', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'Eccentric-only loading at long muscle lengths is a distinct stimulus from concentric hamstring work most programs never train.',
    cues:['Anchor feet under heavy object or have partner hold','Lower as slowly as possible using hamstrings — catch yourself with hands','Goal is to resist as long as possible on the way down','Beginner: use hands to help push up; advanced: pull back up with hamstrings']},
  'slider-leg-curl':{
    name:'Slider Leg Curl', videoId:null,
    muscleGroups:{primary:['hamstring_biceps_femoris','hamstring_semimembranosus','hamstring_semitendinosus'],secondary:['gastrocnemius']},
    emphasis:['hamstrings','lower_body'], equipment:'bodyweight', tier:'home', category:'isolation', oneRmFactor:null,
    why:'Replicates the machine leg curl with only a towel or furniture slider. Lying glute-bridge position keeps the hips extended while the knees flex, loading the hamstrings concentrically and eccentrically — a true knee-flexion isolation when no machine exists.',
    cues:['Lie supine, heels on sliders/towels, hips lifted to a bridge','Keep hips up throughout — do not let them sag','Extend legs out under control, then curl heels back to the glutes','Both legs together to start; single-leg to progress']},
  'good-morning':{
    name:'Good Morning', videoId:null,
    muscleGroups:{primary:['hamstring','erector_spinae','glute_max'],secondary:['rectus_abdominis']},
    emphasis:['hamstrings','lower_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Simultaneously trains hamstring and erector at long muscle lengths under heavy load — rare among exercises. It adds erector work alongside the hamstrings.',
    cues:['Bar on upper back, feet shoulder-width','Hip hinge: push hips back, not down','Keep knees soft (not locked out)','Rise by driving hips forward — same pattern as RDL']},
  'db-rdl':{
    name:'DB RDL', videoId:null,
    muscleGroups:{primary:['hamstring','glute_max'],secondary:['erector_spinae']},
    emphasis:['hamstrings','glutes','lower_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'Identical hip hinge to barbell RDL, using a pair of dumbbells. The dumbbell version allows a slightly more natural arc and is easier to set up without a squat rack.',
    cues:['Dumbbells hang at thigh level — slide them down the legs','Hip hinge back; feel the hamstring stretch at the bottom','Flat back throughout — brace the core hard','Drive hips forward to return; squeeze glutes at the top']},
  'single-leg-db-rdl':{
    name:'Single-Leg DB RDL', videoId:null,
    muscleGroups:{primary:['hamstring','glute_max'],secondary:['erector_spinae']},
    emphasis:['hamstrings','glutes','lower_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'Loading the single-leg hip hinge with a dumbbell doubles the demand on one hamstring and glute while exposing left-right imbalances the barbell RDL hides. The balance challenge also builds ankle and hip stability that carries into every bilateral lift.',
    cues:['Dumbbell in the opposite hand to the working leg, soft standing knee','Hinge forward as the free leg extends straight back — hips square','Feel the hamstring stretch; keep the back flat, do not round','Drive the hip forward to stand and squeeze the glute; finish all reps, then switch']},
  'stiff-leg-deadlift':{
    name:'Stiff-Leg Deadlift', videoId:null,
    muscleGroups:{primary:['hamstring','glute_max'],secondary:['erector_spinae']},
    emphasis:['hamstrings','glutes','lower_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Lifting from the floor with near-locked knees keeps the hamstrings under a long, loaded stretch through the entire range — a heavier, larger-ROM cousin of the RDL that maximises the stretch-mediated hypertrophy signal on the hamstrings and glutes.',
    cues:['Bar on the floor, knees soft but nearly straight and fixed','Hinge to grip the bar; keep the back flat, chest up','Drive the hips forward to stand — the bar rides up the legs','Lower with control, pushing the hips back; stop if the back rounds']},
  'glute-ham-raise':{
    name:'Glute-Ham Raise', videoId:null,
    muscleGroups:{primary:['hamstring_biceps_femoris','hamstring_semimembranosus','hamstring_semitendinosus'],secondary:['glute_max','erector_spinae']},
    emphasis:['hamstrings','glutes','lower_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'The GHD trains both hamstring functions at once — knee flexion and hip extension — under a bodyweight eccentric that builds hamstring strength. A strong posterior-chain accessory where a GHD bench is available.',
    cues:['Feet anchored on the GHD, thighs on the pad','Lower the torso under control by extending at the knees','At full stretch, curl back up by driving the heels into the platform','Keep the hips extended throughout — do not turn it into a hinge']},

  // ── GLUTES ────────────────────────────────────────────
  'hip-thrust':{
    name:'Hip Thrust', videoId:'SEdqd1n0cvg',
    muscleGroups:{primary:['glute_max'],secondary:['hamstring']},
    emphasis:['glutes','lower_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'Loads the glute at peak hip extension, the fully shortened position. Trains the glute in its most powerful position.',
    cues:['Upper back on bench, shoulder blades on edge','Drive through heels, not toes','Tuck chin to chest — do not hyperextend the neck','Squeeze glutes aggressively at top; do not hyperextend the lower back']},
  'barbell-hip-thrust':{
    name:'Barbell Hip Thrust', videoId:null,
    muscleGroups:{primary:['glute_max'],secondary:['hamstring']},
    emphasis:['glutes','lower_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Allows load progression far beyond dumbbell — advanced lifters can hip thrust 300+ lbs. Once dumbbell loading stops being enough, the barbell lets glute training keep progressing.',
    cues:['Use a barbell pad or folded mat for hip comfort','Bar sits in the hip crease throughout','Drive through the entire foot, not the heel only','Full lockout: core braced, glutes squeezed, do not arch the lower back']},
  'cable-kickback':{
    name:'Cable Kickback', videoId:null,
    muscleGroups:{primary:['glute_max'],secondary:['hamstring']},
    emphasis:['glutes','lower_body'], equipment:'cable', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Isolates glute max at the hip extension endpoint, adding peak-squeeze volume that compound movements cannot achieve. Best used as a finishing accessory after heavy hip thrusts and RDLs.',
    cues:['Ankle cuff attached; face the cable stack','Slight forward lean, hands on the stack for support','Kick straight back until hip is fully extended — no lateral rotation','Squeeze at peak; lower with resistance']},
  'abductor-machine':{
    name:'Abductor Machine', videoId:'GKumTNiuCLY',
    muscleGroups:{primary:['glute_medius','glute_minimus'],secondary:['tensor_fasciae_latae']},
    emphasis:['glutes','lower_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Glute medius and minimus are lateral hip stabilisers. The most targeted way to build these muscles.',
    cues:['Sit upright — do not lean back to recruit hip flexors','Drive knees apart from the hip, not the knee','Full range: start with knees together, drive as wide as possible','Slow return — the eccentric builds as much as the drive']},
  'sumo-rdl':{
    name:'Sumo RDL', videoId:null,
    muscleGroups:{primary:['glute_max','glute_medius','adductor'],secondary:['hamstring']},
    emphasis:['glutes','lower_body'], equipment:'barbell', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'Wide stance shifts the hip extension pattern toward glutes and adductors rather than the hamstring-dominant conventional stance. Particularly responsive for lifters whose anatomy favours a wider hip hinge.',
    cues:['Feet 2× shoulder-width; toes point 45° outward','Push hips back — same hinge pattern as conventional RDL','Let bar travel in a straight vertical line','Drive knees out over toes as you stand']},
  'glute-bridge':{
    name:'Glute Bridge', videoId:null,
    muscleGroups:{primary:['glute_max'],secondary:['hamstring']},
    emphasis:['glutes','lower_body'], equipment:'bodyweight', tier:'home', category:'isolation', oneRmFactor:null,
    why:'Identical mechanics to hip thrust but performed on the floor. Shorter ROM but identical glute squeeze at the top. The go-to glute exercise when no bench is available. Can be loaded with a plate across the hips.',
    cues:['Supine on floor, feet flat and close to hips','Drive through heels; lift hips until body is a plank','Squeeze glutes hard at top — hold two counts','Lower with control; do not drop hips to the floor between reps']},
  'single-leg-glute-bridge':{
    name:'Single-Leg Glute Bridge', videoId:null,
    muscleGroups:{primary:['glute_max'],secondary:['hamstring']},
    emphasis:['glutes','lower_body'], equipment:'bodyweight', tier:'home', category:'isolation', oneRmFactor:null,
    why:'Doubles the load on one glute using only bodyweight, exposing and correcting side-to-side imbalances the two-leg bridge hides. The go-to glute isolation when no bench or weight is available.',
    cues:['Supine, one foot flat, the other leg extended','Drive through the planted heel; keep hips level — no tilt','Squeeze the glute hard at the top for two counts','Lower with control; complete all reps, then switch sides']},
  'banded-hip-abduction':{
    name:'Banded Hip Abduction', videoId:null,
    muscleGroups:{primary:['glute_medius','glute_minimus'],secondary:['tensor_fasciae_latae']},
    emphasis:['glutes','lower_body'], equipment:'band', tier:'home', category:'isolation', oneRmFactor:null,
    why:'Targets the glute medius and minimus — the lateral hip stabilisers. A mini-band gives near-identical isolation to the abductor machine.',
    cues:['Loop a mini-band just above the knees','Standing or side-lying, drive the knee out against the band','Keep the pelvis still — move only at the hip','Slow return; never let the band snap the leg back']},
  'cable-pull-through':{
    name:'Cable Pull-Through', videoId:null,
    muscleGroups:{primary:['glute_max'],secondary:['hamstring','erector_spinae']},
    emphasis:['glutes','lower_body'], equipment:'cable', tier:'full_gym', category:'compound', oneRmFactor:null,
    why:'The cable line of pull loads the hip hinge horizontally, peaking exactly at full hip extension where the glutes contract hardest — teaching the hinge with constant tension. A glute-focused hinge for high volume.',
    cues:['Face away from a low pulley, rope between the legs','Hinge back, letting the rope draw the hands between the thighs','Drive the hips forward to stand; squeeze the glutes at lockout','Do not turn it into a squat or a back extension — the motion is at the hip']},
  'curtsy-lunge':{
    name:'Curtsy Lunge', videoId:null,
    muscleGroups:{primary:['glute_max','glute_medius'],secondary:['quad_rectus_femoris','quad_vastus']},
    emphasis:['glutes','lower_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'Stepping the working leg behind and across the body places the glute medius under stretch and load — the frontal-plane hip work that forward and reverse lunges miss. Builds the lateral glute that shapes the hip.',
    cues:['Step one foot back and across behind the other, hips facing forward','Lower until the front thigh is near parallel; front knee tracks the toes','Drive through the front heel to return to standing','Keep the torso tall; control the crossover — do not let the knee cave in']},
  'db-sumo-squat':{
    name:'DB Sumo Squat', videoId:null,
    muscleGroups:{primary:['glute_max','adductor'],secondary:['quad_rectus_femoris','quad_vastus']},
    emphasis:['glutes','lower_body'], equipment:'dumbbell', tier:'hotel_gym', category:'compound', oneRmFactor:null,
    why:'The wide stance and turned-out toes shift the squat toward the glutes and inner-thigh adductors — a hip- and adductor-biased pattern that a narrow squat misses, loaded simply with a single dumbbell held between the legs.',
    cues:['Feet wider than shoulders, toes turned out ~30°','Hold one dumbbell between the legs, chest tall','Sit straight down, driving the knees out over the toes','Squeeze the glutes hard to stand; keep the torso upright']},
  'frog-pump':{
    name:'Frog Pump', videoId:null,
    muscleGroups:{primary:['glute_max'],secondary:['adductor']},
    emphasis:['glutes','lower_body'], equipment:'bodyweight', tier:'home', category:'isolation', oneRmFactor:null,
    why:'The soles-together, knees-out position pre-shortens the glutes so every rep peaks in deep hip extension with minimal quad or hamstring contribution — a high-rep glute burnout that keeps the work on the glute max.',
    cues:['Lie on your back, soles of the feet together, knees dropped wide','Drive the hips up by squeezing the glutes — heels stay together','Pause and squeeze hard at the top','Lower with control; keep the reps quick and continuous for the pump']},

  // ── CALVES ────────────────────────────────────────────
  'standing-calf-raise':{
    name:'Standing Calf Raise', videoId:'gwLzBJYoWlA',
    muscleGroups:{primary:['gastrocnemius','calf'],secondary:['soleus']},
    emphasis:['lower_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'The gastrocnemius is bi-articular — it crosses both the ankle and knee. Straight-knee position fully recruits both heads. This is the primary exercise for calf mass.',
    cues:['Full stretch at the bottom: heel below platform level','Rise to maximum height on tiptoe','Pause one count at the top — no bouncing','Slow descent — 3-count lower']},
  'seated-calf-raise':{
    name:'Seated Calf Raise', videoId:'JbyjNymZsfQ',
    muscleGroups:{primary:['soleus','calf'],secondary:['gastrocnemius']},
    emphasis:['lower_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    // Source: Kinoshita M, Maeo S, Kobayashi Y, et al. (2023) Triceps surae muscle hypertrophy is greater after
    // standing versus seated calf-raise training. Front Physiol 14:1272106, DOI 10.3389/fphys.2023.1272106,
    // PMC10753835. 12-wk within-subject MRI trial, n=14 untrained adults, 5x10 @70% 1RM twice weekly. Lateral
    // gastrocnemius +12.4% standing vs +1.7% seated, medial +9.2% vs +0.6%; seated gastrocnemius gains n.s.;
    // soleus +2.1% vs +2.9% (P=0.410, no difference). Replaces an uncited 'slow-twitch, best with 15-25 reps' claim.
    // Single small trial in untrained adults: the why says so and calls standing raises the priority, not proven best.
    why:'With the knee bent the gastrocnemius goes slack, so this raise works mainly the soleus underneath. In a small 12-week trial in untrained adults it grew the gastrocnemius very little and grew the soleus about the same as standing raises did, so standing raises are the priority and this one adds variety and soleus-focused work.',
    cues:['Pad just above the knee, not on the kneecap','Full stretch at the bottom','Rise to maximum height; pause one count']},
  'leg-press-calf-raise':{
    name:'Leg Press Calf Raise', videoId:null,
    muscleGroups:{primary:['gastrocnemius','calf'],secondary:['soleus']},
    emphasis:['lower_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'Allows very heavy plantarflexion loading from a seated position. Fixed platform provides consistent ROM. Useful when the standing calf raise machine is occupied.',
    cues:['Only toes and ball of foot on the platform — heels hang off','Press to full plantarflexion (tiptoe position)','Lower until heels are below the platform level','Slow, controlled tempo through the full range']},
  'single-leg-calf-raise':{
    name:'Single-Leg Calf Raise', videoId:null,
    muscleGroups:{primary:['gastrocnemius','calf'],secondary:['soleus']},
    emphasis:['lower_body'], equipment:'bodyweight', tier:'home', category:'isolation', oneRmFactor:null,
    why:'Doubles the eccentric load versus bilateral — providing 2× the resistance with bodyweight alone. Progressed by adding a loaded backpack, holding a dumbbell, or increasing tempo.',
    cues:['Stand on one foot on a step edge — heel hanging off','Lower to full stretch position','Rise to max height; single-leg focus prevents compensation','If too easy, add load; if too hard, hold a wall lightly']},
  'db-standing-calf-raise':{
    name:'DB Standing Calf Raise', videoId:null,
    muscleGroups:{primary:['gastrocnemius','calf'],secondary:['soleus']},
    emphasis:['lower_body'], equipment:'dumbbell', tier:'hotel_gym', category:'isolation', oneRmFactor:null,
    why:'Brings external load to the straight-knee calf raise without a machine — a dumbbell in each hand plus a step edge fully recruits both gastrocnemius heads. A simple free-weight answer to the standing calf machine.',
    cues:['Stand tall on a step edge, balls of feet on, heels hanging','Hold a dumbbell in each hand, arms relaxed at sides','Full stretch at the bottom, then rise to maximum tiptoe height','Pause one count at the top; 3-count lower — no bouncing']},
  'smith-machine-calf-raise':{
    name:'Smith Machine Calf Raise', videoId:null,
    muscleGroups:{primary:['gastrocnemius','calf'],secondary:['soleus']},
    emphasis:['lower_body'], equipment:'machine', tier:'full_gym', category:'isolation', oneRmFactor:null,
    why:'The fixed Smith bar lets a lifter load standing calf raises heavily and safely with just a block under the toes — a straight-knee plantarflexion that fully recruits both gastrocnemius heads when a dedicated calf machine is unavailable.',
    cues:['Balls of the feet on a block or plate, bar across the upper traps','Full stretch at the bottom — heels drop below the block','Rise to maximum height on the toes; pause one count','Slow 3-count descent']},

  // ── CORE ──────────────────────────────────────────────
  'dead-bug':{
    name:'Dead Bug', videoId:null,
    muscleGroups:{primary:['transverse_abdominis','rectus_abdominis'],secondary:['psoas','erector_spinae']},
    emphasis:['core','full_body'], equipment:'bodyweight', tier:'home', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'McGill-approved anti-extension movement. Forces the core to resist spinal extension while contralateral limbs move — exactly what the core does during every compound lift.',
    cues:['Press lower back FLAT into floor throughout — this is the whole exercise','Move opposite arm and leg simultaneously','Breathe out as you lower the limbs','If the back lifts, the set is over']},
  'plank':{
    name:'Plank', videoId:'pSHjTRCQxIw', unit:'sec', secs:60,
    muscleGroups:{primary:['transverse_abdominis','rectus_abdominis'],secondary:['erector_spinae','glute_max']},
    emphasis:['core'], equipment:'bodyweight', tier:'home', category:'core', rxBasis:'authored-secs-uncited', oneRmFactor:null,
    why:'Anti-extension core training — builds the ability to resist spinal extension under load, exactly the demand during heavy squats and deadlifts.',
    cues:['Forearms on floor, elbows under shoulders','Body in a straight line from head to heels','Squeeze glutes and abs simultaneously','Breathe normally — if you cannot breathe, reduce the duration']},
  'side-plank':{
    name:'Side Plank', videoId:null, unit:'sec', secs:45,
    muscleGroups:{primary:['quadratus_lumborum','oblique_external','glute_medius'],secondary:['transverse_abdominis']},
    emphasis:['core'], equipment:'bodyweight', tier:'home', category:'core', rxBasis:'authored-secs-uncited', oneRmFactor:null,
    why:'McGill Big 3 staple — loads the lateral core (QL and obliques) while the spine stays in neutral. Lateral core strength helps keep the spine steady under load.',
    cues:['Elbow directly under shoulder','Hips stacked — do not let the top hip rotate forward','Straight line from head through feet','Keep neck neutral — do not let the head drop']},
  'back-extension':{
    name:'Back Extension', videoId:null,
    // BUG-161 (Kerwin, 2026-12-24, card bug-161 A). Ten static-library slots prescribe this name; the
    // bank did not know it. J Sports Sci Med 2021;20:181, PMC8057707 (15 trained women, EMG, read as
    // an abstract): the 45-degree Roman chair version worked the erectors no differently from the
    // Romanian deadlift, the glutes about as much as it, and the biceps femoris more. No study of it
    // in people with back pain was found, so the lower-back rule in INJURY_RULES leaves it out.
    // Bodyweight: SEED_WEIGHTS pins 0, as every static slot does.
    muscleGroups:{primary:['erector_spinae','glute_max'],secondary:['hamstring']},
    emphasis:['core','glutes','lower_body'], equipment:'machine', tier:'full_gym', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'Trains the muscles along your spine, with the glutes and hamstrings. In a study of 15 trained women, the 45-degree version worked the lower back about as much as a Romanian deadlift, and the hamstrings more (J Sports Sci Med 2021, PMC8057707).',
    cues:['Set the pad just below your hip bones','Hinge down with a flat back','Come up until your body is one straight line, and no further','Squeeze your glutes at the top']},
  'bird-dog':{
    name:'Bird Dog', videoId:null,
    muscleGroups:{primary:['erector_spinae','glute_max','transverse_abdominis'],secondary:['oblique_external']},
    emphasis:['core','full_body'], equipment:'bodyweight', tier:'home', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'McGill Big 3 exercise — simultaneously trains lumbar extensors, glute max, and contralateral rotator coordination.',
    cues:['Start on all fours, spine neutral','Extend opposite arm and leg simultaneously','Do not let the hip rotate or the lower back arch','Pause at full extension for two counts; reset with control']},
  'ab-wheel-rollout':{
    name:'Ab Wheel Rollout', videoId:null,
    muscleGroups:{primary:['rectus_abdominis','transverse_abdominis'],secondary:['lat_dorsi','hip_flexor']},
    emphasis:['core','upper_body'], equipment:'bodyweight', tier:'home', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    // BUG-292 (2026-12-06) — the old why ('highest rectus abdominis activation exercise that exists — significantly
    // higher than crunches, planks, or leg raises') was uncited. The EMG source found for it, Escamilla et al. (2006)
    // J Orthop Sports Phys Ther 36(2):45-57, DOI 10.2519/jospt.2006.36.2.45 (n=14), reports upper and lower rectus
    // abdominis EMG greatest for the Ab Slide, Torso Track, crunch and Ab Roller, i.e. the crunch among the highest,
    // so the comparison is removed rather than cited.
    why:'A hard anti-extension movement — the abs work to stop the spine sagging as the wheel rolls out. Start from the knees; progress to standing rollouts.',
    cues:['Start on knees; wheel directly under shoulders','Roll out keeping hips down — do not let the back arch','Roll to maximum range before your back starts to arch','Pull back in with lats AND abs — both are working']},
  'cable-crunch':{
    name:'Cable Crunch', videoId:null,
    muscleGroups:{primary:['rectus_abdominis'],secondary:['oblique_external']},
    emphasis:['core'], equipment:'cable', tier:'full_gym', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'Weighted abs work with constant cable resistance through the full ROM. Allows progressive overload on the rectus abdominis — you can add load every week.',
    cues:['Kneel facing the cable, hands behind your neck (not pulling)','Crunch by flexing the spine — do not hip hinge','Round the upper back; bring sternum toward the pelvis','Slow return — the eccentric phase is 70% of the benefit']},
  'hanging-knee-raise':{
    name:'Hanging Knee Raise', videoId:null,
    muscleGroups:{primary:['rectus_abdominis','hip_flexor'],secondary:['transverse_abdominis']},
    emphasis:['core'], equipment:'bodyweight', tier:'hotel_gym', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'The hanging position also trains grip and shoulder girdle stability. Progressed from knee raise to straight-leg raise to full toes-to-bar. A pull-up bar is sufficient — no dedicated equipment needed.',
    cues:['Dead hang; do not swing','Draw knees to chest by curling the pelvis — not just lifting the legs','Lower with control — do not drop','Advanced: straighten legs for a dramatically harder version']},
  'reverse-crunch':{
    name:'Reverse Crunch', videoId:null,
    muscleGroups:{primary:['rectus_abdominis_lower'],secondary:['transverse_abdominis']},
    emphasis:['core'], equipment:'bodyweight', tier:'home', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'Curls the pelvis up toward the ribs (a posterior pelvic tilt) instead of just lifting the legs, so the abs flex the spine from the bottom up without lifting the head. Whether it works the lower abs more than a crunch is not settled: a pelvic-tilt movement out-worked the curl-up on the lower rectus abdominis only in highly active people who did it correctly (Sarti et al. 1996, PMID 8976314), and a small 8-person study found no upper-versus-lower difference in any ab exercise it tested, the reverse curl-up included (Clark et al. 2003, PMID 12930172). Train it as rectus abdominis work, not lower-ab isolation.',
    cues:['Lie flat; curl the knees to the chest by tilting the pelvis — not just lifting the knees','Lower back should press into the floor throughout','Slow and controlled — not momentum-based','Progress by adding a pause at peak tilt']},
  'pallof-press':{
    name:'Pallof Press', videoId:null,
    muscleGroups:{primary:['transverse_abdominis','oblique_internal','oblique_external'],secondary:['anterior_delt']},
    emphasis:['core'], equipment:'cable', tier:'full_gym', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'Anti-rotation core exercise — the cable pulls the body sideways and the core resists that rotation. Exactly the demand placed on the core in rotational sports and under asymmetric loads.',
    cues:['Cable at chest height; stand perpendicular to it','Press hands straight out from chest; resist the lateral pull','Keep hips square — the fight is between the cable and your core','Hold extended position for two counts; controlled throughout']},
  'russian-twist':{
    name:'Russian Twist', videoId:null,
    muscleGroups:{primary:['oblique_external','oblique_internal'],secondary:['hip_flexor']},
    emphasis:['core'], equipment:'bodyweight', tier:'home', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'Trains the obliques through rotation — the pattern that generates punching power, throwing velocity, and athletic rotation. Progressed with a medicine ball, weight plate, or dumbbell.',
    cues:['Sit at 45° with feet elevated (harder) or on floor (easier)','Rotate from the torso, not just the arms','Touch the floor beside each hip each rep','Brace the core throughout — do not let the spine collapse']},
  'dragon-flag':{
    name:'Dragon Flag', videoId:null,
    muscleGroups:{primary:['rectus_abdominis'],secondary:['transverse_abdominis','hip_flexor']},
    emphasis:['core','full_body'], equipment:'bodyweight', tier:'hotel_gym', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'A very hard bodyweight anti-extension exercise — the whole body is held rigid as a lever while the abs resist gravity trying to pull the spine into extension. Popularised by Bruce Lee, it places a heavy demand on the rectus abdominis.',
    cues:['Lie on a bench or floor; grip a solid post behind the head','Brace and lift the whole body toward vertical, weight on the upper back','Lower the straight, rigid body as one unit — no bend at the hips','Keep the lower back from arching; regress by bending the knees']},
  'hanging-leg-raise':{
    name:'Hanging Leg Raise', videoId:null,
    muscleGroups:{primary:['rectus_abdominis_lower','hip_flexor'],secondary:['transverse_abdominis']},
    emphasis:['core'], equipment:'bodyweight', tier:'hotel_gym', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'The straight-leg progression of the hanging knee raise — the longer lever makes it much harder, while the dead hang trains grip and shoulder stability. In one 15-person ultrasound study, a 90-degree leg raise changed thickness most in the lowest segment of the rectus abdominis, though less overall than a crunch, which favoured the top segment (Gomirato and Grenier 2023, Int J Exerc Sci, DOI 10.70252/BZWN2771); an EMG study of leg lowering found no upper-versus-lower difference (Clark et al. 2003, PMID 12930172), and no training study we found shows it grows the lower abs more. The benchmark hanging ab movement on the way to toes-to-bar.',
    cues:['Dead hang from a bar, no swinging','Raise straight legs by curling the pelvis up — not just lifting the legs','Bring the legs to at least parallel; go higher only as far as you can keep it strict','Lower under control; keep the movement strict, not momentum-driven']},
  'weighted-decline-sit-up':{
    name:'Weighted Decline Sit-Up', videoId:null,
    muscleGroups:{primary:['rectus_abdominis'],secondary:['hip_flexor','oblique_external']},
    emphasis:['core'], equipment:'dumbbell', tier:'hotel_gym', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'The decline angle lengthens the range of the sit-up and holding a plate or dumbbell adds progressive load — one of the few ways to train the full rectus abdominis with heavy, trackable resistance rather than endless bodyweight reps.',
    cues:['Anchor the feet on a decline bench, hold a plate on the chest','Curl up by flexing the spine — round the back off the bench segment by segment','Do not yank with the hip flexors; the abs initiate','Lower under control through the full range; add load as it gets easy']},
  'cable-woodchopper':{
    name:'Cable Woodchopper', videoId:null,
    muscleGroups:{primary:['oblique_external','oblique_internal'],secondary:['transverse_abdominis']},
    emphasis:['core'], equipment:'cable', tier:'full_gym', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'A loaded rotational chop trains the obliques through the exact diagonal power pattern used in throwing, swinging, and rotating — with constant cable tension the whole way. Progressive resistance for rotational strength that the bodyweight Russian twist cannot match.',
    cues:['Set the pulley high; grip the handle with both hands','Rotate down and across the body to the opposite hip — pivot the back foot','Drive the motion from the trunk, not the arms','Control the return; keep the arms fairly straight throughout']},
  'machine-ab-crunch':{
    name:'Machine Ab Crunch', videoId:null,
    muscleGroups:{primary:['rectus_abdominis'],secondary:['oblique_external']},
    emphasis:['core'], equipment:'machine', tier:'full_gym', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'The ab crunch machine adds selectable, progressive resistance to spinal flexion through a guided path — letting a lifter overload the rectus abdominis in small increments exactly like any other muscle, safely and to failure. Weighted, trackable ab training in a fixed groove.',
    cues:['Set the seat and pad so the resistance sits across the chest/shoulders','Crunch by rounding the spine — bring the sternum toward the pelvis','Do not hinge at the hips; the movement is spinal flexion','Control the eccentric all the way back — that phase drives most of the growth']},
  'hollow-body-hold':{
    name:'Hollow Body Hold', videoId:null, unit:'sec', secs:30,
    muscleGroups:{primary:['rectus_abdominis','transverse_abdominis'],secondary:['hip_flexor']},
    emphasis:['core'], equipment:'bodyweight', tier:'home', category:'core', rxBasis:'authored-secs-uncited', oneRmFactor:null,
    why:'The gymnastics foundation for anti-extension strength — pressing the lower back flat while holding the arms and legs off the ground trains the abs to hold a braced, neutral spine under a long lever. Directly transfers to the midline stability every heavy lift demands.',
    cues:['Lie supine; press the lower back FLAT into the floor — this never releases','Lift the shoulders and legs off the floor into a shallow banana shape','Arms overhead by the ears; legs straight — the lower the harder','If the back lifts off the floor, raise the arms/legs higher and rebuild']},
  'standing-cable-oblique-crunch':{
    name:'Standing Cable Oblique Crunch', videoId:null,
    muscleGroups:{primary:['oblique_external','oblique_internal'],secondary:['quadratus_lumborum']},
    emphasis:['core'], equipment:'cable', tier:'full_gym', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'A loaded lateral-flexion crunch that trains the obliques and QL through the side-bending pattern with progressive cable resistance — the frontal-plane counterpart to the cable crunch. Builds the lateral core that stabilises the spine under uneven loads like suitcase carries.',
    cues:['Stand side-on to a high pulley, handle in the near hand','Crunch the torso down toward the working-side hip — bend at the waist','Keep the hips still; the motion is pure lateral flexion','Resist the cable back up under control; finish all reps, then switch sides']},
  'landmine-rotation':{
    name:'Landmine Rotation', videoId:null,
    muscleGroups:{primary:['oblique_external','oblique_internal'],secondary:['transverse_abdominis','anterior_delt']},
    emphasis:['core'], equipment:'barbell', tier:'full_gym', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'Sweeping a landmine bar in an arc from hip to hip trains rotation and anti-rotation together under a load that scales indefinitely — building trunk rotational power through a long, controlled range that a barbell landmine makes easy to progress.',
    cues:['Hold the barbell end at full arm extension in front of the chest','Rotate the bar in an arc down to one hip, pivoting the feet','Drive the rotation from the trunk, arms fairly straight','Control the arc across to the other hip — do not let it free-fall']},
  'toes-to-bar':{
    name:'Toes-to-Bar', videoId:null,
    muscleGroups:{primary:['rectus_abdominis_lower','hip_flexor'],secondary:['lat_dorsi','transverse_abdominis']},
    emphasis:['core'], equipment:'bodyweight', tier:'hotel_gym', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'The full-range endpoint of hanging ab work — bringing the toes all the way to the bar demands maximal ab and hip-flexor strength plus lat engagement to control the swing. The benchmark advanced hanging core movement.',
    cues:['Dead hang; engage the lats to stop any swing','Curl the pelvis and drive the straight legs all the way up to the bar','Control the descent — no kipping or momentum','Regress to knee raises or leg raises until the strength is there']},
  'bicycle-crunch':{
    name:'Bicycle Crunch', videoId:null,
    muscleGroups:{primary:['rectus_abdominis','oblique_external'],secondary:['oblique_internal']},
    emphasis:['core'], equipment:'bodyweight', tier:'home', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'The pedaling twist trains the rectus abdominis and obliques together through flexion plus rotation. A staple for combined ab and oblique work.',
    cues:['Lie back, hands lightly behind the head, shoulders off the floor','Bring one elbow toward the opposite knee as that leg drives in','Extend the other leg straight without letting it touch down','Rotate from the torso, not the neck; move slowly and with control']},
  'v-up':{
    name:'V-Up', videoId:null,
    muscleGroups:{primary:['rectus_abdominis'],secondary:['hip_flexor']},
    emphasis:['core'], equipment:'bodyweight', tier:'home', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'Lifting the straight arms and legs to meet over the hips folds the body at the abs, contracting the full rectus abdominis top-and-bottom simultaneously. A progression up from the crunch that trains the whole ab wall in one movement.',
    cues:['Lie flat, arms extended overhead, legs straight','Lift the arms and legs together to touch over the hips in a V','Keep both the arms and legs straight — hinge only at the hips','Lower under control without letting the feet or hands touch down']},
  'standing-cable-crunch':{
    name:'Standing Cable Crunch', videoId:null,
    muscleGroups:{primary:['rectus_abdominis'],secondary:['oblique_external']},
    emphasis:['core'], equipment:'cable', tier:'full_gym', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'A standing, weighted spinal-flexion crunch against a high cable — constant progressive resistance on the rectus abdominis without kneeling, convenient to superset between other standing lifts. Loads the abs like any other muscle for real overload.',
    cues:['Face away from a high pulley, rope held at the collarbones','Crunch down by rounding the spine — bring the ribs toward the pelvis','Keep the hips fixed; the motion is spinal flexion, not a hip hinge','Resist the cable back up slowly to a full stretch']},
  'copenhagen-plank':{
    name:'Copenhagen Plank', videoId:null, unit:'sec', secs:30,
    muscleGroups:{primary:['adductor','oblique_external'],secondary:['transverse_abdominis']},
    emphasis:['core'], equipment:'bodyweight', tier:'home', category:'core', rxBasis:'authored-secs-uncited', oneRmFactor:null,
    why:'A side plank with the top leg on a bench that loads the adductors isometrically while the lateral core holds the hips level — building groin strength that dramatically lowers adductor-strain risk, alongside the obliques and QL.',
    cues:['Side plank position, elbow under the shoulder','Rest the top (upper) leg on a bench, bottom leg hanging or lifted','Lift the hips so the body is a straight line — squeeze the top inner thigh','Hold for time; regress by resting the bottom knee, progress by holding the bottom leg up']},
  'hanging-oblique-raise':{
    name:'Hanging Oblique Raise', videoId:null,
    muscleGroups:{primary:['oblique_external','oblique_internal'],secondary:['rectus_abdominis_lower','hip_flexor']},
    emphasis:['core'], equipment:'bodyweight', tier:'hotel_gym', category:'core', rxBasis:'flat-default-uncited', oneRmFactor:null,
    why:'Raising the knees to one side while hanging adds rotation and lateral flexion to the knee raise — loading the obliques through a long range under the same grip and shoulder-stability demand as other hanging ab work.',
    cues:['Dead hang from a bar, no swinging','Curl the knees up and toward one side, twisting at the waist','Squeeze the obliques at the top; control the return','Alternate sides evenly; keep the movement strict, not swung']},

  // ── CARDIO / CONDITIONING ─────────────────────────────
  'jumping-jacks':{
    name:'Jumping Jacks', videoId:null,
    // 'full_body' removed 2026-09-17 (EPIC-41 Half 1): not an anatomical term, and it broke the
    // bank's own convention for every other cardio entry (high-knees/stationary-bike/elliptical/
    // rower all tag real generic muscle-group parents, never a non-muscle sentinel). Retagged to
    // match: calf (the plyometric jump/landing driver) and glute_medius (hip ABduction on the
    // leg-spread — not glute_max/hip extension, which jumping jacks does not perform) as primary,
    // anterior_delt (overhead arm raise) added as primary; quad/hip_flexor/glute_max as secondary
    // stabilizers. Sourced by triangulating multiple independent exercise-reference summaries
    // (NASM exercise library category; Horton Barbell, Gymkee, WorkoutLabs, Parade coaching
    // write-ups) that converge on the same primary/secondary split — SECONDARY-tier corroboration
    // per exercise-science-research's domain tiering (no peer-reviewed EMG study on jumping jacks
    // specifically was found), used because the primary-tier literature is silent on this specific
    // bodyweight movement, not in place of it.
    muscleGroups:{primary:['calf','glute_medius','anterior_delt'],secondary:['quad','hip_flexor','glute_max']},
    emphasis:['lower_body','full_body'], equipment:'bodyweight', tier:'home', category:'cardio', oneRmFactor:null,
    why:'Full-body cardio — elevates heart rate through continuous total-body movement when no machine is available.',
    cues:['Land softly, knees soft on impact','Full arm extension overhead each rep','Steady rhythm — this is Zone 2, not a sprint','20+ min continuous, or interval with High Knees']},
  'high-knees':{
    name:'High Knees', videoId:null,
    muscleGroups:{primary:['quad','glute_max','hamstring'],secondary:['hip_flexor','calf']},
    emphasis:['lower_body','full_body'], equipment:'bodyweight', tier:'home', category:'cardio', oneRmFactor:null,
    why:'Hip-flexor-driven cardio — the running-in-place pattern trains the same quad/glute/hamstring cycling action as treadmill or bike work.',
    cues:['Drive knees to hip height, quick cadence','Land on the balls of the feet','Pump the arms to maintain rhythm','Moderate, sustainable pace for Zone 2 duration']},
  'incline-treadmill':{
    name:'Incline Treadmill', videoId:null,
    muscleGroups:{primary:['glute_max','hamstring','calf'],secondary:['hip_flexor']},
    emphasis:['lower_body','full_body'], equipment:'machine', tier:'full_gym', category:'cardio', oneRmFactor:null,
    why:'Zone 2 cardio at 10–15% incline elevates glute and hamstring activation dramatically versus flat walking. Low impact preserves recovery capacity while still stimulating aerobic adaptation.',
    cues:['Incline 10–15%, pace 3–3.5 mph for Zone 2','Do not hold the rails — swing the arms naturally','Heart rate 60–70% of max for fat oxidation zone','Duration 20–25 min: long enough for mitochondrial adaptation']},
  'stationary-bike':{
    name:'Stationary Bike', videoId:null,
    muscleGroups:{primary:['quad','glute_max','hamstring'],secondary:['calf']},
    emphasis:['lower_body'], equipment:'machine', tier:'hotel_gym', category:'cardio', oneRmFactor:null,
    why:'Zero impact on joints — ideal when legs are sore from squats and lunges. Cycle ergometers produce excellent Zone 2 cardio data in sports science research. Widely available in most gyms.',
    cues:['Seat height: slight knee bend at bottom of pedal stroke','Moderate resistance — not easy spinning, not grinding','Heart rate 60–70% of max','20 minutes minimum for meaningful aerobic benefit']},
  'elliptical':{
    name:'Elliptical', videoId:null,
    muscleGroups:{primary:['quad','glute_max','hamstring'],secondary:['anterior_delt']},
    emphasis:['lower_body','full_body'], equipment:'machine', tier:'hotel_gym', category:'cardio', oneRmFactor:null,
    why:'Mimics a running stride with zero impact. The arm poles add upper body engagement and raise total energy expenditure versus leg-only use.',
    cues:['Use the arm poles — they increase caloric burn and stabilise the trunk','Do not lean on the machine — maintain your own posture','Moderate resistance and pace — this is not a sprint','Zone 2 heart rate target: 60–70% of max']},
  'rower':{
    name:'Rower', videoId:null,
    muscleGroups:{primary:['lat_dorsi','quad','glute_max'],secondary:['bicep_brachii','hamstring','erector_spinae']},
    emphasis:['full_body','back','lower_body'], equipment:'machine', tier:'full_gym', category:'cardio', oneRmFactor:null,
    why:'Engages legs, hips, back and arms in one stroke — a broader muscle recruitment than most cardio machines. The sequencing of leg drive → hip hinge → arm pull mirrors the deadlift pattern, making it the most functional cardio for strength programs.',
    cues:['Drive order: LEGS → LEAN BACK → ARMS; reverse on recovery','Drive hard through the heels at the catch','Do not open the hips until the handle passes the knees','Damper setting 4–6 for aerobic work; higher is not better']},
  'kb-swing':{
    name:'KB Swing', videoId:'sSNGZzfMqE8',
    muscleGroups:{primary:['glute_max','hamstring'],secondary:['lat_dorsi','erector_spinae','core']},
    emphasis:['glutes','lower_body','full_body'], equipment:'dumbbell', tier:'hotel_gym', category:'cardio', oneRmFactor:null,
    why:'Trains hip extension power and cardiovascular conditioning simultaneously. At high rep counts the metabolic demand rivals sprinting. Posterior chain loading makes this cardio that also builds muscle.',
    cues:['Hip hinge — this is NOT a squat; hike the bell back between legs','Drive hips forward explosively; the bell floats to chest height by momentum','Squeeze glutes hard at the top of every rep','Re-hinge immediately on the way down — do not squat to receive the bell']},

  // ── Exercise Intake promotions (Status: Applied → code-merge step, per
  // .claude/loop-config.md self_generated_sources.exercise_intake_promotion) ──
  'band-external-rotation':{
    name:'Band External Rotation', videoId:null,
    muscleGroups:{primary:['external_rotator'],secondary:['posterior_delt']},
    emphasis:['shoulders','upper_body'], equipment:'band', tier:'home', category:'isolation', oneRmFactor:null,
    why:'Trains external rotation at the shoulder joint itself rather than at the shoulder blade. Pull-aparts and face pulls retract the scapula; this rotates the humerus inside the socket, which is a different job and the one the bank currently has no dedicated entry for. Band tension stays constant through a range where a dumbbell gives almost nothing at the start, which is why rehab-side coaching keeps it at the front of shoulder work. The source is explicit that the upper arm must stay pinned at the side — a rolled towel under the arm is its recommended fix — because letting the elbow drift away converts the movement into something that is no longer pure external rotation.',
    cues:['Anchor the band at about elbow height and stand side-on, working arm on the outside','Elbow bent to 90 degrees and tucked at your side; a rolled towel under the arm keeps it there','Rotate the forearm away from your stomach — the upper arm does not move','Control the band all the way back; do not let it snap your hand to your belly']},
  'bodyweight-step-up':{
    name:'Bodyweight Step-Up', videoId:null,
    // BUG-237 (Kerwin, 2026-12-25, card bug-237-entry A). Home had one glute-primary compound, so a
    // home glute day's second slot fell to Bodyweight Squat. Same movement as step-up, no dumbbells,
    // so it carries that entry's tags. EVIDENCE, mixed on purpose: Neto et al. 2020, J Sports Sci Med
    // 19:195-203, PMID 32132843, PMC7039033 (systematic review) puts step-ups among the highest
    // glute activation, over 60% MVIC, from studies that mostly used added load; other studies found
    // forward and lateral step-ups near 30%. Read as abstracts and extracts. Banned for knees by the
    // existing step-up rule.
    muscleGroups:{primary:['quad_rectus_femoris','glute_max','quad_vastus'],secondary:['hamstring']},
    emphasis:['quads','glutes','lower_body'], equipment:'bodyweight', tier:'home', category:'compound', oneRmFactor:null,
    why:'Trains the glutes and quads one leg at a time with nothing but a sturdy step. A 2020 review put step-ups among the exercises that work the glutes hardest (Neto et al. 2020, PMC7039033), mostly from studies that added weight. Without weight the effect is lighter, so use a higher step or a slower lowering to make it harder.',
    cues:['Use a sturdy step or bench that will not slide','Put your whole foot on it and lean slightly forward','Push through that foot to stand; the back foot barely helps','Lower slowly, for about three seconds']},
  'lateral-step-down':{
    name:'Lateral Step-Down', videoId:null,
    // quad_vastus co-tag added 2026-09-17 (EPIC-41 Half 1) for consistency with every other
    // quad_vastus_lateralis/medialis entry in the bank (EPIC-026 §6B.3: 'quad_vastus' is already a
    // live request token with no tag behind it on entries missing this co-tag).
    muscleGroups:{primary:['quad_rectus_femoris','quad_vastus_lateralis','quad_vastus'],secondary:['glute_max','glute_medius']},
    emphasis:['quads','glutes','lower_body'], equipment:'bodyweight', tier:'home', category:'compound', oneRmFactor:null,
    why:'Stepping down off a low box loads the standing leg while the knee travels further into flexion than a step-up allows, and that extra travel is the point rather than a side effect. For Tandem this is a single-leg quad builder for runners and hikers, at a tier where the library currently has no eccentric-emphasis single-leg option at all.',
    cues:['Stand on a 6-7 inch step with all the weight through the working leg','Reach the free leg out to the side and tap the heel down - do not push off it','Let the working knee travel forward; that range is what you are training','Slow and controlled on the way down; hold a wall or rail if balance is the limiter']},
  'band-row':{
    name:'Band Row', videoId:null,
    muscleGroups:{primary:['lat_dorsi','rhomboid'],secondary:['bicep_brachii','posterior_delt']},
    emphasis:['back','pull','upper_body'], equipment:'band', tier:'home', category:'compound', oneRmFactor:null,
    why:'The first band compound in the bank and the only home-tier pull whose resistance can be dialed down. Table Inverted Row loads by body angle, which sets a hard floor a deconditioned or rehabbing lifter may not clear; a band starts near zero and scales by band choice and anchor distance. Horizontal pulling is also the least shoulder-demanding pull pattern, so it is the right entry point before any overhead work.',
    cues:['Anchor the band at chest height to a sturdy object or door','Sit or stand tall, arms extended, slight tension at the start','Start the pull with the shoulder blade, then let the elbow follow','Drive elbows back toward the hips, not flared wide','Control the return all the way out - keep tension the whole range']},
  'mcgill-curl-up':{
    name:'McGill Curl-Up', videoId:null, unit:'sec', secs:10,
    muscleGroups:{primary:['rectus_abdominis'],secondary:['oblique_external','transverse_abdominis']},
    emphasis:['core'], equipment:'bodyweight', tier:'home', category:'core', rxBasis:'authored-secs-uncited', oneRmFactor:null,
    why:'The third McGill Big 3 movement, and the one the bank is missing. Trains the anterior core to hold a braced trunk while the hands stay under the small of the back to preserve its natural inward curve, so the abs work hard without the repeated spinal flexion a sit-up demands. Side Plank and Bird Dog both already name the McGill Big 3 in their own rationale; this completes the set.',
    cues:['Lie on your back, one knee bent with that foot flat, the other leg straight','Slide both hands palm-down under the small of your back and keep its natural arch - do not press the back flat','Brace the abs, then lift head and shoulders as one rigid unit only an inch or two; chin does not tuck, neck does not crane','Hold ten seconds breathing normally, lower with control, and add repetitions rather than a longer hold as it gets easier']},
};

// ═══════════════════════════════════════════════════════
// MOVEMENT_FAMILIES — canonical movement taxonomy over EXERCISE_BANK
//
// ── PROVENANCE (this is NOT a new invention) ───────────────────────────
// Exercise Science Schema v0.5 (Notion page 37bca37f935b81cb9478e4906ada58c9),
// Part 3 "Proposed Supabase Schema", Table 1 `exercises`, specifies VERBATIM:
//
//   • `movement_pattern` — horizontal_push | horizontal_pull | vertical_push |
//     vertical_pull | squat | hinge | carry | isolation
//   • `canonical_lift` — "which barbell lift this exercise maps to (e.g.
//     'Barbell Bench Press'). NULL for exercises with no barbell equivalent."
//
// Both fields were specified in v0.5 and NEVER POPULATED. EPIC-026's sub-muscle
// audit confirmed it: `movement_pattern` is 0/171 populated — "schema ahead of
// data" (docs/epic-026-submuscle-audit.md). This const populates that field in
// code, ahead of any migration. It invents no taxonomy.
//
// The five `canonicalLift` values used below are ONLY the ones v0.5's own
// load_coefficient table names, together with the exercises it maps to them:
//   Barbell Bench Press   ← Dumbbell Bench Press 0.76, Dumbbell Incline Press 0.70,
//                           Smith Machine Bench 0.95, Machine Chest Press 1.05
//   Barbell Squat         ← Leg Press 1.27, Goblet Squat 0.17, Hack Squat 0.95
//   Barbell Deadlift      ← Dumbbell RDL 0.55
//   Weighted Pull-up      ← Lat Pulldown 0.90
//   Barbell Overhead Press← Dumbbell Shoulder Press 0.80, Arnold Press 0.65
// Every other family carries `canonicalLift: null`. That is v0.5's own rule for
// accessory work, restated in its Part 5 Open Question 3: "Exercises with no
// canonical lift: Lateral raises, curls, pushdowns — no barbell 1RM to derive
// from. Recommendation: prescribe by RPE only." Where a barbell version exists
// in the bank but v0.5 names no canonical lift for it (rows, shrugs, hip
// thrusts, good mornings), null is the honest value — filling it in would be
// inventing a coefficient anchor the source does not sanction.
//
// ── HOW A FAMILY IS DECIDED ───────────────────────────────────────────
// A family = one canonical movement plus the variants that are expressions of
// THE SAME movement — i.e. `canonical_lift` semantics, generalised to the
// accessory work that has no canonical lift. Grouping is by joint action and
// movement pattern ONLY. It is explicitly NOT by co-occurrence in any user's
// training log: Z-Press and Arnold Press sit in `overhead-press` (vertical
// push) because that is what they are, regardless of which log they happen to
// appear next to.
//
// `pattern` holds a v0.5 enum value, or `null` where the v0.5 enum has no value
// that fits (see GAPS below). Null is deliberate — v0.5's 8-value enum contains
// no trunk/anti-movement value and no conditioning value, and inventing one
// would be exactly the fabrication CLAUDE.md forbids. v0.5 handles conditioning
// one level up instead, at Table 3 `day_type` ('conditioning'), not at
// movement_pattern.
//
// ── GAPS / INTERPRETATIONS, flagged rather than hidden ────────────────
// G1  core (24 slugs) and machine/calisthenic cardio (6 slugs) → pattern:null.
//     No v0.5 movement_pattern value covers anti-extension, anti-rotation,
//     spinal flexion, or steady-state conditioning. Needs a source ruling.
// G2  v0.5 has no `lunge` / unilateral value. Knee-dominant single-leg work
//     (`lunge` family) is filed under `squat`; hip-dominant single-leg work
//     (single-leg RDLs) under `hinge`. Interpretation, not a citation.
// G3  v0.5 has no `bridge` value. `hip-thrust` is filed under `hinge` (loaded
//     hip extension). Interpretation.
// G4  Incline presses sit in `bench-press` on the STRENGTH of v0.5's own
//     mapping (Dumbbell Incline Press → Barbell Bench Press, 0.70) — cited,
//     not assumed. `high-incline-barbell-press` (45–60°, bank tags it
//     anterior_delt co-primary) is the weakest member of that family.
// G5  `dips` → horizontal_push and `landmine-press` → vertical_push are both
//     contested classifications in the wider literature and unnamed by v0.5.
//     Each gets its own single-variant family so the pattern label is the only
//     thing at risk, never the grouping.
// G6  `upright-row` → vertical_pull follows the pattern of the bar path, but
//     the bank tags it lateral_delt + upper_trap, unlike the lat-dominant
//     vertical pulls. Flagged.
// G7  `close-grip-barbell-press` is in `bench-press` (it is a bench press)
//     although the bank tags tricep as its primary mover.
// G8  RESOLVED 2026-10-05 (tandem-exercise-science-ingestion, Track A): a conventional
//     `barbell-deadlift` slug now exists in EXERCISE_BANK (Martín-Fuentes, Oliva-Lozano &
//     Muyor, 2020) and is filed below as a self-referential member of the `romanian-deadlift`
//     family — the `Barbell Deadlift` canonical lift no longer lacks a real bank entry.
//
// ── STATUS: WIRED (2026-09-24, BUG-151/D30) ─────────────────────────────
// Was inert data from 2026-08-21 to 2026-09-24, deliberately, so it could not
// regress behaviour before it had a real reader. It now has its first and only
// reader: movementPatternOf() (declared just above getSingleDay, shared by
// select()'s and bank()'s patternClash comparator) — see D30 in /DOCTRINE.md.
// Nothing else reads it (still not wired into getProgram's other paths,
// groupsMatch(), getExerciseSubstitutes, the trend view, or any UI) —
// movement-families-check.mjs's R7 rule now asserts "read by exactly
// movementPatternOf(), nowhere else" instead of "read by nothing," so a future
// reader still can't sneak in unnoticed.
// Invariants are proven by `node scripts/movement-families-check.mjs`:
// every EXERCISE_BANK slug appears in exactly one family, and every declared
// variant slug exists in EXERCISE_BANK.
// ═══════════════════════════════════════════════════════
const MOVEMENT_FAMILIES = {

  // ── HORIZONTAL PUSH ──────────────────────────────────
  // BUG-256 — `defaultVariant` is the family's DEFAULT PRESS/LIFT when every cited rank ties.
  // TIER: ENGINEERING_DEFAULT. It carries NO science attribution and must never be given one.
  // The repo's sources were checked for a flat-vs-decline basis and are SILENT: research-report
  // (8).pdf has zero hits for flat bench / flat press / incline / sternal / clavicular / pectoral
  // (its six 'bench press' hits are strength-standard benchmark tables, and both 'decline' hits are
  // about HRV declining), and the Remmert PDF is image-only with no extractable text. Live research
  // surfaced a plausible primary source (Rodríguez-Ridao et al. 2020, IJERPH, PMID 33049982 /
  // PMC7579505 / DOI 10.3390/ijerph17197339) but it could not be READ from here — MDPI 403,
  // PMC reCAPTCHA — and its abstract indicates it tested 0-60 degrees, inclines only, so it may not
  // address decline at all. Citing it would be citing a paper nobody here opened.
  // LATER (BUG-299, 2026-12-17): the 2026-12-13 weekly science run did read it on PMC, with an
  // independent re-read, and the incline why strings now cite it. It tested inclines only (0-60 deg),
  // so it still says nothing about flat vs decline: this default stays ENGINEERING_DEFAULT.
  // THE CITATION IS KERWIN'S RULING, 2026-11-06, answering which press should be primary:
  // "Flat as main press". That is product direction, which CLAUDE.md reserves to him, so it is a
  // sufficient basis for a default — and an insufficient basis for a SCIENCE claim, which is why
  // this is tiered ENGINEERING_DEFAULT like D30 and not dressed up as a sourced rank.
  // NOT POPULATED ELSEWHERE ON PURPOSE: every other family is left without a defaultVariant, so it
  // falls through to the existing behaviour. Filling in 33 more would be inventing 33 product
  // rulings nobody made.
  'bench-press':{ label:'Bench Press', pattern:'horizontal_push', canonicalLift:'Barbell Bench Press',
    defaultVariant:'flat-barbell-press',
    variants:['flat-barbell-press','db-bench-press','incline-db-press','low-incline-barbell-press',
              'high-incline-barbell-press','decline-barbell-press','decline-db-press',
              'close-grip-barbell-press','machine-chest-press','alternating-db-bench-press',
              'alternating-incline-db-press','db-floor-press','cable-chest-press','squeeze-press',
              'smith-machine-bench-press']},
  'push-up':{ label:'Push-Up', pattern:'horizontal_push', canonicalLift:null,
    variants:['push-up']},
  'dip':{ label:'Dip', pattern:'horizontal_push', canonicalLift:null,   // G5
    variants:['dips']},
  'chest-fly':{ label:'Chest Fly', pattern:'isolation', canonicalLift:null,
    variants:['db-fly','incline-db-fly','band-chest-fly','pec-deck','high-to-low-cable-fly',
              'cable-low-to-high-fly']},

  // ── VERTICAL PUSH ────────────────────────────────────
  'overhead-press':{ label:'Overhead Press', pattern:'vertical_push', canonicalLift:'Barbell Overhead Press',
    variants:['barbell-ohp','db-shoulder-press','seated-db-shoulder-press','alternating-db-shoulder-press',
              'arnold-press','z-press','push-press','machine-shoulder-press','smith-machine-shoulder-press',
              'band-overhead-press']},  // BUG-236: home-tier vertical press
  'landmine-press':{ label:'Landmine Press', pattern:'vertical_push', canonicalLift:null,   // G5
    variants:['landmine-press']},

  // ── SHOULDER / SCAPULAR ISOLATION ────────────────────
  'lateral-raise':{ label:'Lateral Raise', pattern:'isolation', canonicalLift:null,
    variants:['db-lateral-raise','cable-lateral-raise','single-arm-cable-lateral-raise',
              'lateral-raise-machine','band-lateral-raise',
              'single-arm-band-lateral-raise']},  // BUG-294: second home-tier lateral raise
  'front-raise':{ label:'Front Raise', pattern:'isolation', canonicalLift:null,
    variants:['db-front-raise','cable-front-raise','band-front-raise']},
  'rear-delt-fly':{ label:'Rear Delt Fly', pattern:'isolation', canonicalLift:null,
    variants:['rear-delt-fly','reverse-fly','cable-rear-delt-fly','reverse-pec-deck',
              'face-pull','band-pull-apart']},
  'prone-scapular-raise':{ label:'Prone Scapular Raise', pattern:'isolation', canonicalLift:null,
    variants:['prone-y-raise','prone-t-raise']},
  'shrug':{ label:'Shrug', pattern:'isolation', canonicalLift:null,
    variants:['shrug-barbell','db-shrug','band-shrug']},
  'upright-row':{ label:'Upright Row', pattern:'vertical_pull', canonicalLift:null,   // G6
    variants:['upright-row','cable-upright-row']},
  'external-rotation':{ label:'External Rotation', pattern:'isolation', canonicalLift:null,
    variants:['band-external-rotation']},

  // ── VERTICAL PULL ────────────────────────────────────
  'pull-up':{ label:'Pull-Up / Pulldown', pattern:'vertical_pull', canonicalLift:'Weighted Pull-up',
    variants:['pull-up','chin-up','assisted-pull-up','lat-pulldown','neutral-grip-lat-pulldown','inclined-torso-lat-pulldown','band-lat-pulldown']},

  // ── HORIZONTAL PULL ──────────────────────────────────
  'row':{ label:'Row', pattern:'horizontal_pull', canonicalLift:null,
    variants:['barbell-row','pendlay-row','dumbbell-row','single-arm-db-row','kroc-row',
              'seated-cable-row','t-bar-row','chest-supported-row','chest-supported-db-row',
              'machine-high-row','table-inverted-row','band-row','landmine-row']},
  'straight-arm-pulldown':{ label:'Straight-Arm Pulldown', pattern:'isolation', canonicalLift:null,
    variants:['straight-arm-pulldown','band-straight-arm-pulldown']},
  'pullover':{ label:'Pullover', pattern:'isolation', canonicalLift:null,
    variants:['db-pullover']},

  // ── ELBOW FLEXION ────────────────────────────────────
  'biceps-curl':{ label:'Biceps Curl', pattern:'isolation', canonicalLift:null,
    variants:['barbell-curl','ez-bar-curl','db-curl','incline-db-curl','concentration-curl',
              'preacher-curl','spider-curl','cable-curl','bayesian-cable-curl','zottman-curl',
              'band-curl','band-concentration-curl']},
  'hammer-curl':{ label:'Hammer / Reverse Curl', pattern:'isolation', canonicalLift:null,
    variants:['hammer-curl','cross-body-hammer-curl','cable-rope-hammer-curl','band-hammer-curl',
              'reverse-curl']},

  // ── ELBOW EXTENSION ──────────────────────────────────
  'tricep-pushdown':{ label:'Tricep Pushdown', pattern:'isolation', canonicalLift:null,
    variants:['tricep-rope-pushdown','straight-bar-pushdown']},
  'tricep-extension':{ label:'Tricep Extension', pattern:'isolation', canonicalLift:null,
    variants:['tricep-overhead-extension','cable-overhead-extension','skull-crusher']},
  'tricep-kickback':{ label:'Tricep Kickback', pattern:'isolation', canonicalLift:null,
    variants:['db-kickback','single-arm-cable-kickback']},
  'tricep-dip':{ label:'Tricep Dip', pattern:'isolation', canonicalLift:null,
    variants:['bench-dip','tricep-dip-machine']},
  'diamond-push-up':{ label:'Diamond Push-Up', pattern:'isolation', canonicalLift:null,
    variants:['diamond-push-up']},
  'jm-press':{ label:'JM Press', pattern:'isolation', canonicalLift:null,
    variants:['jm-press']},

  // ── SQUAT ────────────────────────────────────────────
  'squat':{ label:'Squat', pattern:'squat', canonicalLift:'Barbell Squat',
    variants:['barbell-back-squat','front-squat','smith-machine-squat','landmine-squat',
              'hack-squat','leg-press','goblet-squat','bodyweight-squat','db-sumo-squat']},
  'lunge':{ label:'Lunge / Split Squat', pattern:'squat', canonicalLift:null,   // G2
    variants:['bulgarian-split-squat','db-split-squat','db-lunge','reverse-lunge','curtsy-lunge',
              'step-up','bodyweight-step-up','lateral-step-down']},
  'leg-extension':{ label:'Leg Extension', pattern:'isolation', canonicalLift:null,
    variants:['leg-extension','sissy-squat','reverse-nordic']},

  // ── HINGE ────────────────────────────────────────────
  'romanian-deadlift':{ label:'Romanian Deadlift', pattern:'hinge', canonicalLift:'Barbell Deadlift',
    variants:['barbell-deadlift','trap-bar-deadlift','romanian-deadlift','stiff-leg-deadlift','db-rdl',
              'single-leg-db-rdl','bodyweight-single-leg-rdl','sumo-rdl']},
  'good-morning':{ label:'Good Morning', pattern:'hinge', canonicalLift:null,
    variants:['good-morning']},
  'hip-thrust':{ label:'Hip Thrust / Glute Bridge', pattern:'hinge', canonicalLift:null,   // G3
    variants:['hip-thrust','barbell-hip-thrust','glute-bridge','single-leg-glute-bridge',
              'frog-pump']},
  'cable-pull-through':{ label:'Cable Pull-Through', pattern:'hinge', canonicalLift:null,
    variants:['cable-pull-through']},
  'leg-curl':{ label:'Leg Curl', pattern:'isolation', canonicalLift:null,
    variants:['lying-leg-curl','seated-leg-curl','nordic-curl','slider-leg-curl','glute-ham-raise',
              'single-leg-curl']},

  // ── HIP ISOLATION ────────────────────────────────────
  'glute-kickback':{ label:'Glute Kickback', pattern:'isolation', canonicalLift:null,
    variants:['cable-kickback']},
  'hip-abduction':{ label:'Hip Abduction', pattern:'isolation', canonicalLift:null,
    variants:['abductor-machine','banded-hip-abduction']},

  // ── ANKLE ISOLATION ──────────────────────────────────
  'calf-raise':{ label:'Calf Raise', pattern:'isolation', canonicalLift:null,
    variants:['standing-calf-raise','seated-calf-raise','leg-press-calf-raise','single-leg-calf-raise',
              'db-standing-calf-raise','smith-machine-calf-raise']},

  // ── TRUNK — pattern:null, see G1 ─────────────────────
  'plank':{ label:'Plank', pattern:null, canonicalLift:null,
    variants:['plank','side-plank','copenhagen-plank']},
  'dead-bug':{ label:'Dead Bug / Bird Dog', pattern:null, canonicalLift:null,
    variants:['dead-bug','bird-dog']},
  'back-extension':{ label:'Back Extension', pattern:'hinge', canonicalLift:null,
    variants:['back-extension']},
  'ab-rollout':{ label:'Ab Rollout', pattern:null, canonicalLift:null,
    variants:['ab-wheel-rollout']},
  'hollow-body-hold':{ label:'Hollow Body Hold', pattern:null, canonicalLift:null,
    variants:['hollow-body-hold']},
  'dragon-flag':{ label:'Dragon Flag', pattern:null, canonicalLift:null,
    variants:['dragon-flag']},
  'crunch':{ label:'Crunch', pattern:null, canonicalLift:null,
    variants:['cable-crunch','standing-cable-crunch','machine-ab-crunch','weighted-decline-sit-up',
              'v-up']},
  'leg-raise':{ label:'Leg Raise', pattern:null, canonicalLift:null,
    variants:['hanging-knee-raise','hanging-leg-raise','toes-to-bar','reverse-crunch']},
  'pallof-press':{ label:'Pallof Press', pattern:null, canonicalLift:null,
    variants:['pallof-press']},
  'trunk-rotation':{ label:'Trunk Rotation', pattern:null, canonicalLift:null,
    variants:['cable-woodchopper','landmine-rotation','russian-twist']},
  'oblique-crunch':{ label:'Oblique Crunch', pattern:null, canonicalLift:null,
    variants:['standing-cable-oblique-crunch','hanging-oblique-raise','bicycle-crunch']},
  'mcgill-curl-up':{ label:'McGill Curl-Up', pattern:null, canonicalLift:null,
    variants:['mcgill-curl-up']},

  // ── CONDITIONING — pattern:null, see G1 ──────────────
  'machine-cardio':{ label:'Machine Cardio', pattern:null, canonicalLift:null,
    variants:['incline-treadmill','stationary-bike','elliptical','rower']},
  'calisthenic-cardio':{ label:'Calisthenic Cardio', pattern:null, canonicalLift:null,
    variants:['jumping-jacks','high-knees']},
  // KB Swing is bank-category 'cardio' but is a ballistic hip hinge — the one
  // conditioning movement v0.5's enum DOES have a value for.
  'kb-swing':{ label:'KB Swing', pattern:'hinge', canonicalLift:null,
    variants:['kb-swing']},
};

// BUG-256 — FAMILY-DEFAULT rank. Returns 0 for an entry that IS its movement family's declared
// defaultVariant and 1 for one that is not, so the default sorts first. ONE HOME: both comparators
// call this, neither re-derives it.
//
// WHERE IT SITS IN THE CHAIN, and this is the load-bearing part: immediately BEFORE the alphabetical
// tiebreak and AFTER every cited rank (patternClash/D30, coverageCount/BUG-116, primaryMatchRank,
// equipmentAvailabilityRank/BUG-108, freeWeightRank/ACSM 2009 PMID 19204579). A declared engineering
// default must never outrank a cited one; it only replaces the one rank that had no justification at
// all — `a.name.localeCompare(b.name)`, which is why Decline Barbell Press beat Flat Barbell Press in
// every week 1-12 of Kerwin's own program and Flat was never prescribed.
//
// A family with no declared defaultVariant returns 0 for BOTH candidates, so this rank is a no-op
// there and the existing behaviour is byte-identical. Only `bench-press` declares one today.
// BUG-256 — FAMILY-DEFAULT rank, read from the ENTRY'S OWN FLAG and deliberately NOT from
// MOVEMENT_FAMILIES. R7 (scripts/movement-families-check.mjs, BUG-151/D30) holds that
// MOVEMENT_FAMILIES has exactly ONE reader, movementPatternOf(), because "the table was inert until
// this exact reader landed; this rule now proves the read surface stays that narrow". A first version
// of this rank read the families table directly and R7 correctly refused it. Weakening R7 to admit a
// second reader would trade a proven-narrow read surface for convenience, so the flag lives on the
// exercise instead — the object both comparators already hold.
//
// The cross-table consistency a family-owned version would have given for free — exactly one default
// per family, and that default actually being a member of it — is asserted by
// scripts/family-default-smoke.mjs, which may read both tables because a GATE is not app code.
//
// An earlier draft keyed on `e.slug`: 0 of 185 bank entries carry one (EXERCISE_BANK is KEYED by slug
// but the entries do not CONTAIN it), so it returned 0 for every candidate — an inert rank that
// `node --check` accepts and would have shipped looking wired. Found by probing the bank, not reading.

// ═══════════════════════════════════════════════════════
// INJURY-AWARE FILTERING
// makeInjuryBlocked(injuries) → predicate (name) => bool
//   Maps free-text injury keywords to contraindicated movement-name
//   regexes. Used both inside the dynamic generator's bank() filter and
//   as a final prune pass (pruneInjuries) on the assembled program — the
//   prune catches statically-injected days (e.g. build5's shoulder block)
//   that bypass the bank filter.
// ═══════════════════════════════════════════════════════
// true when at least one injury family below recognises the text. The onboarding field uses it to say so
// honestly instead of promising a filter that does nothing (BUG-199, Kerwin 2026-12-24).
function injuryTextUnderstood(text) { return INJURY_RULES.some(r => r.kw.test(String(text || ''))); }
const INJURY_RULES = [
  { kw:/(knee|\bacl\b|menisc)/i,                               ban:/lunge|bulgarian|step-up|hack squat|leg extension|sissy/i },
  { kw:/(\blow(er)?[ -]?back|(?<!(upper|middle|mid)[ -])\bback pain|lumbar|spine|herniat|\bdisc\b|sciatic)/i, ban:/deadlift|romanian|good morning|barbell row|bent-?over|\brdl\b|back squat|back extension|landmine row/i },
  { kw:/(shoulder|impinge|rotator|labrum|ac ?joint)/i,        ban:/overhead press|arnold|push press|z-press|upright row|behind|military|shoulder press|landmine press/i },
  { kw:/(elbow|tennis|golfer)/i,                              ban:/skull ?crusher|overhead extension|close-grip/i },
  { kw:/wrist/i,                                              ban:/barbell curl|skull ?crusher|upright row/i },
  { kw:/(hip|groin)/i,                                        ban:/sumo|bulgarian|deep squat/i },
  // BUG-199 (Kerwin 2026-12-25, card bug-199-areas, option A): neck loses overhead pressing,
  // hamstring loses deadlift-type lifts and Nordic curls. Good Morning counts as
  // deadlift-type: its own cue says "same pattern as RDL", and without this it replaced the banned
  // deadlifts (30 -> 50 slots across the weekly matrix). Glute-Ham Raise, close to a Nordic curl, was added
  // on Kerwin's card bug-199-hamstring, option A (2026-12-28). Back Extension (BUG-161) is left out too: the
  // trial its entry cites had it working the hamstrings harder than the banned Romanian deadlift. Matching an injury to lift names is
  // judgment, not a cited list. Ankle and Achilles are held until home has a replacement.
  { kw:/(\bneck\b|cervical)/i,                                  ban:/overhead press|arnold|push press|z-press|military|shoulder press|behind/i },
  { kw:/(hamstring|\bhammy\b)/i,                                 ban:/deadlift|romanian|\brdl\b|good morning|nordic curl|glute-?ham|back extension/i },
];
function makeInjuryBlocked(injuries) {
  const injStr = String(injuries || '');
  const injuryBans = INJURY_RULES.filter(r => r.kw.test(injStr)).map(r => r.ban);
  return (name) => injuryBans.some(re => re.test(name || ''));
}

// pruneInjuries(program, injuries) → program with contraindicated movements
//   removed from each day's blocks. Safe to apply only on the dynamic path,
//   where every day/block/exercise object is freshly constructed (no shared
//   static mutation). This catches statically-injected exercises (e.g.
//   build5's shoulder block) that bypass the bank-level filter. Guards
//   against emptying a day: a prune that would leave a day with no
//   exercises at all is rolled back for that day.
function pruneInjuries(program, injuries) {
  if (!program || !injuries) return program;
  const blocked = makeInjuryBlocked(injuries);
  for (const day of program) {
    if (!day || !Array.isArray(day.blocks)) continue;
    const prunedBlocks = day.blocks
      .map(b => ({ ...b, exs: (b.exs || []).filter(ex => !blocked(ex.name)) }))
      .filter(b => b.exs.length);
    const total = prunedBlocks.reduce((n, b) => n + b.exs.length, 0);
    if (total > 0) day.blocks = prunedBlocks;
  }
  return program;
}

// ═══════════════════════════════════════════════════════
// EXERCISE SUBSTITUTION
// getExerciseSubstitutes(exName, tier, injuries, limit)
//   → array of EXERCISE_BANK entries to swap exName for: same category,
//     sharing a primary muscle group, tier-appropriate (won't suggest a
//     barbell move at a hotel/home tier), and injury-safe. Reuses the
//     tierOrder + makeInjuryBlocked patterns from buildDynamicProgram.
// ═══════════════════════════════════════════════════════
function getExerciseSubstitutes(exName, tier, injuries, limit) {
  const entry = Object.values(EXERCISE_BANK).find(e => e.name === exName);
  if (!entry) return [];
  const tierOrder = ['home','hotel_gym','full_gym'];
  const reqIdx = tierOrder.indexOf(tier || 'full_gym');
  const injuryBlocked = makeInjuryBlocked(injuries);
  const primaryGroups = entry.muscleGroups?.primary || [];
  const candidates = Object.values(EXERCISE_BANK).filter(e =>
    e.name !== exName &&
    e.category === entry.category &&
    tierOrder.indexOf(e.tier) <= reqIdx &&
    !injuryBlocked(e.name) &&
    (e.muscleGroups?.primary || []).some(g => primaryGroups.includes(g)));
  return candidates.slice(0, limit || 5);
}

// ═══════════════════════════════════════════════════════
// REST OWNERSHIP — RULED 2026-08-23. `PHASES` owns rest. Nothing else does.
//
// EPIC-8a's REST_SECONDS table (beginner 105/75, intermediate 90/60, advanced
// 75/45) is DELETED here, not merely unwired. Three findings, all verified by
// running rather than by reading:
//
//  1. It never reached a user. The render layer resolves rest as
//     `ex.authoredRest ?? (ex.compound ? phase.restComp : phase.restAcc)` —
//     the exercise-card render in renderTracker() (tandem.html, the
//     data-rest attribute and the .rest-count display) and the countdown in
//     startRest() (tandem.html, which reads card.dataset.rest). `ex.rest` is read
//     NOWHERE in tandem.html. Every number this table produced was computed,
//     carried through four transform passes, and discarded at the last step.
//     It has been dead since EPIC-8a shipped.
//  2. No source supports keying rest to training experience. research-report
//     (8).pdf §3 is titled "TRAINING VARIABLES BY GOAL" and prescribes rest by
//     goal — 60-90s upper isolation, 90-120s lower compound (hypertrophy),
//     3-5min (strength). §6 "Skill Level Progressions" is the section that
//     WOULD have licensed an experience-keyed table, and it never mentions rest
//     at all. Notion's 5-Goal Taxonomy likewise makes rest part of each goal's
//     signature ("2min rest on compounds" / "short rest" / "moderate rest").
//     Every canonical source keys rest to GOAL. None keys it to experience.
//  3. Its numbers were uncited. Same class as D4b, which DOCTRINE.md holds
//     PENDING precisely because "per-experience numbers are deliberately NOT
//     invented here." Wiring an invented table into the render path would have
//     made a fabrication user-visible — strictly worse than leaving it dead.
//
// So this is a deletion, not a migration. Wiring REST_SECONDS into the one-off's
// mk() (as was done earlier the same day, on the theory that a dead table is a
// silo to be closed) was the wrong repair: the table was dead because it was
// WRONG, and connecting it would have shipped the error instead of the omission.
// Closing a silo means collapsing to the correct owner, not to the nearest one.
//
// normalizeExperience() stays — experience still legitimately drives drop-set
// flagging (flagDropSet) and the advanced RPE coaching cue, both of which are
// annotations rather than prescriptions.
// ═══════════════════════════════════════════════════════
// ONE owner for the advanced compound cue's wording. Read by the generated engine
// (makeEx) and the authored path (materializeTemplate) — BUG-201: the authored path
// never received experience, so an advanced user on an adopted program got no cue.
const ADVANCED_RPE_CUE = 'Advanced tier: push to RPE 8-9 on working sets.';
// BUG-44 (Kerwin 2026-11-15, option "A & C"): Chin-Up, Pull-Up and Dips load the lifter's
// whole bodyweight with no external load to reduce, so the generator never prescribes them to
// a beginner. buildDynamicProgram's bank() swaps each one, in place, for the first entry in
// its list below that the lifter's tier allows: Lat Pulldown or Assisted Pull-Up at full_gym,
// Band Lat Pulldown below it (measured 2026-11-16: only hotel_gym ever selected Chin-Up or
// Pull-Up). No bodyweight input and no rep math: bodyweight-relative scaling stays with
// EPIC-34 (option C), which replaces this rule. Dips has an empty list on purpose: the bank
// holds no assisted or band compound dip (Bench Dip and Tricep Dip Machine are isolation
// lifts), no entry is invented, and Dips was never selected on HEAD anyway, so a beginner
// slot that would have drawn it takes the next lift in that slot's ranking instead.
// Guard: scripts/beginner-regression-smoke.mjs.
const BEGINNER_REGRESSIONS = {
  'Chin-Up': ['Lat Pulldown', 'Assisted Pull-Up', 'Band Lat Pulldown'],
  'Pull-Up': ['Lat Pulldown', 'Assisted Pull-Up', 'Band Lat Pulldown'],
  'Dips':    [],
};
function normalizeExperience(experience) {
  return (experience === 'beginner' || experience === 'advanced') ? experience : 'intermediate';
}
// flagDropSet(day) — advanced-tier helper. Tags the day's LAST accessory/arm
// exercise (Arms Block preferred, else Accessory Block) with a drop-set
// intensity flag + coaching cue. STRING/flag annotation only — no RPE math,
// no schema change.
function flagDropSet(day) {
  if (!day || !Array.isArray(day.blocks)) return day;
  const target = [...day.blocks].reverse().find(b => !b.cardio && /accessory|arms/i.test(b.label || ''));
  if (target && target.exs && target.exs.length) {
    const last = target.exs[target.exs.length - 1];
    if (last) {
      last.intensity = 'drop-set';
      last.cues = [...(last.cues || []), 'Advanced tier: drop set — reduce load ~30% and continue to failure after your last working set.'];
    }
  }
  return day;
}

// ONE-OFF WORKOUT GENERATOR — Home-Screen "Build Me a Workout"
// getSingleDay(focus, { tier, injuries, cardio })
//   → a single cohesive session for a muscle focus (chest / back / legs /
//     shoulders / arms / push / pull / hinge / full_body). Compound-first,
//     tier- and injury-safe, no duplicate lifts.
//
// This is the DYNAMIC engine's PROPER home (see Notion "Home-Screen Program
// Builders"): a one-off carries NO mesocycle progression, so variety here is a
// FEATURE, not the "random program" defect. It is therefore intentionally exempt
// from the block-stability / deload doctrine invariants (D1/D4/D7) — see
// /DOCTRINE.md and the D9 one-off assertion in scripts/doctrine.mjs.
//
// Selection mirrors bank()'s contract exactly (tier gate, groupsMatch prefix
// rule, oneRmFactor-desc-then-alpha deterministic sort, injury filter) so the
// two engines can never diverge. Weights are left as light defaults and filled
// by the render layer (buildDayHTML) from the user's PRs/calibration, same as any
// generated day — so a one-off still prescribes at the lifter's real strength.
// ═══════════════════════════════════════════════════════
// BUG (Kerwin, 2026-09-14, live report — "why is Decline & Flat back to back like
// that on the same day?"): chest's two 'compound' slots below were BYTE-IDENTICAL
// requests (['pec_major','pec','compound'] twice), so the comparator only ever
// chose WHICH duplicate pec-press filled the day — no candidate pool could ever
// return two DIFFERENT patterns from one repeated request. Checked every other
// FOCUS_SLOTS entry's compound pair for the same defect (identical group-tuple
// requested twice in one category): back ('lat_dorsi' vs 'lat_dorsi'+'rhomboid'),
// legs ('quad' vs 'hamstring'+'glute_max'), shoulders (one compound slot only),
// push ('pec_major'+'pec' vs 'anterior_delt'+'lateral_delt'), pull ('lat_dorsi'
// vs 'lat_dorsi'+'rhomboid') — chest is the ONLY entry asking for the SAME TEXT
// tuple twice; the others already request textually different muscle groups per
// slot.
// Fix: chest[1] now asks for anterior_delt/lateral_delt (a vertical press), the
// exact pairing FOCUS_SLOTS.push's own second compound slot already uses without
// issue — not an invented pairing, matching the app's own existing pattern. A
// chest-focus day keeps its identity through chest[2] (pec isolation) and
// chest[3] (tricep) and gains the overhead press it never had.
// CORRECTION, 2026-09-24 (BUG-151/D30): the "others already request genuinely
// different muscle groups per slot" conclusion above was WRONG in effect for
// back and pull — it compared slot-request TUPLE TEXT, not the resolved
// CANDIDATE POOLS those tuples admit. back[0] ('lat_dorsi') and back[1]
// ('lat_dorsi'+'rhomboid') are textually different, but every barbell-row-
// family bank entry tags BOTH lat_dorsi and rhomboid as PRIMARY, so both slots
// draw from the same horizontal_pull-pattern pool in practice — the exact
// BUG-151 defect (Barbell Row + Pendlay Row served together). Same shape as
// BUG-73/BUG-114 (CLAUDE.md's "fix the mechanism, not the instance"): a
// vocabulary/text-level audit missed a pool-level collision. Fixed properly
// this time by comparing POOLS, not text: patternClash() (declared above
// getSingleDay, D30) reads each candidate's actual resolved movement pattern
// via MOVEMENT_FAMILIES, so it catches this class regardless of how similar or
// different the slot-request text looks.
// Citation for WHY two same-pattern compounds in one session is undesirable
// (mechanism only, not the rule itself — no source mandates "never twice";
// see D30's DOCTRINE.md row for the 2026-09-24 citation re-verification):
// ACSM 2009 Position Stand (PMID 19204579), Exercise Order — "multiple-joint
// exercise ... performance declines significantly when these exercises are
// performed later ... rather than early in a workout."
// SCOPE, updated 2026-09-24: patternClash() now covers BOTH getSingleDay()
// (this one-off path) AND buildDynamicProgram() (see its own bank() copy) —
// within one generated SESSION (one getSingleDay() call, or one
// buildDynamicProgram() TEMPLATES-day/Shoulders-day). Two residuals remain,
// neither claimed fixed by this comparator and both disclosed in D30's
// DOCTRINE.md row: a home-tier bank-coverage gap (no alternative-pattern
// compound exists at all for back/pull at 'home'), and a getProgram()
// pipeline-layer gap (build2()/ppl()/build5()/build6() day-recombination +
// pruneInjuries()'s static substitution can still reintroduce a clash across a
// boundary this per-session comparator cannot see) — filed as BUG-165.
const FOCUS_SLOTS = {
  chest:     [['pec_major','pec','compound'],['anterior_delt','lateral_delt','compound'],['pec_major','pec','isolation'],['tricep','','isolation'],['anterior_delt','lateral_delt','isolation']],
  back:      [['lat_dorsi','','compound'],['lat_dorsi','rhomboid','compound'],['lat_dorsi','','isolation'],['bicep','','isolation'],['posterior_delt','rhomboid','isolation']],
  legs:      [['quad','','compound'],['hamstring','glute_max','compound'],['quad_rectus_femoris','quad_vastus','isolation'],['hamstring','','isolation'],['gastrocnemius','calf','isolation']],
  shoulders: [['anterior_delt','lateral_delt','compound'],['lateral_delt','','isolation'],['posterior_delt','rhomboid','isolation'],['anterior_delt','','isolation'],['upper_trap','','isolation']],
  arms:      [['bicep','','isolation'],['tricep','','isolation'],['bicep','','isolation'],['tricep','','isolation'],['brachialis','brachioradialis','isolation']],
  push:      [['pec_major','pec','compound'],['anterior_delt','lateral_delt','compound'],['pec_major','pec','isolation'],['tricep','','isolation'],['lateral_delt','','isolation']],
  pull:      [['lat_dorsi','','compound'],['lat_dorsi','rhomboid','compound'],['bicep','','isolation'],['posterior_delt','rhomboid','isolation'],['bicep','external_rotator','isolation']],
  hinge:     [['hamstring','glute_max','compound'],['glute_max','','compound'],['hamstring','','isolation'],['glute_max','glute_medius','isolation'],['gastrocnemius','calf','isolation']],
  full_body: [['pec_major','pec','compound'],['lat_dorsi','','compound'],['quad','','compound'],['hamstring','glute_max','compound'],['anterior_delt','lateral_delt','isolation']],
};
const ONEOFF_CORE_GROUPS = ['rectus_abdominis','transverse_abdominis','oblique','quadratus_lumborum','erector_spinae'];
// BUG-83 (2026-08-16, EPIC-026 Phase 1 audit, Notion 3beca37f935b813e8ddadd7a6f2ea0e5): 'lower_body'
// removed — it never matched any exercise's muscleGroups tag (cardio entries carry emphasis:['lower_body',...]
// but groupsMatch checks muscleGroups.primary/secondary, a different field; 'lower_body' is not a muscle-group
// tag anywhere in EXERCISE_BANK). Verified behavior-neutral: 'full_body' and 'glute_max' already match every
// cardio candidate 'lower_body' was ever meant to catch (node scripts/audit-muscle-tags.mjs confirms 0 exercises
// under the live prefix rule). Same removal applied to the two TEMPLATES cardioGroups arrays and
// SHOULDER_TEMPLATE below that also carried this dead token.
const ONEOFF_CARDIO_GROUPS = ['full_body','glute_max'];

// ── BUG-108/BUG-94 (2026-09-13) — isolation/accessory equipment tiebreak ────
// SHOULD/COULD/DID (llm-council verdict, escalated after exercise-science-research
// found the canonical sources silent on a specific ranking rule — see this cycle's
// Notion research entry for the full citation trail):
// SHOULD: bank()'s and select()'s isolation/accessory candidate sort fell through to
// pure alphabetical-by-name whenever oneRmFactor was null (every isolation/accessory
// entry), so a resistance-band exercise ranked EQUAL to a cable/machine/barbell
// exercise for the same muscle whenever both were tier-legal — measured impact: 98 of
// 179 EXERCISE_BANK entries never selected across a 2,880-persona sweep. The council
// (5/5 advisors, unanimous on this point) found alphabetical-by-name was never a
// designed policy — it is what .sort() does with no comparator — so removing it needs
// no citation the way an actual judgment call (D25/D28-style) would. Exercise Science
// Schema v0.5's `emg_mvc_pct` idea for exercise-ROI ranking is UNBUILT (no bank entry
// carries the field); research-report(8).pdf §4 explicitly self-flags equipment-tier
// selection as an acknowledged gap and gives only a qualitative lean, never comparing
// bands to anything.
// COULD: (rejected) label this an "equipment-quality" or muscle-stimulus ranking —
// the council's Contrarian caught this as a citation-misuse trap: the only real
// evidence here (NSCA + PMC6358948) is about band LOAD-CONSISTENCY, not stimulus
// superiority, and isolation work is exactly where the one qualitative research lean
// that exists says machines are merely "acceptable," not where free weights are
// asserted necessary. So this ships as an EQUIPMENT-TIER-AVAILABILITY tiebreak, named
// honestly — an inventory-reachability engineering default, not a dressed-up science
// claim. (rejected) bundle in rotation/variety enhancements while touching this code —
// council flagged this as scope creep (5/5 reviewers); out of scope for this fix.
// (rejected) scope to full_gym tier only — CLAUDE.md's "fix the mechanism, not the
// instance": bank()/select() are shared across every tier, and tierOk() already makes
// this a no-op at hotel_gym/home (where cable/machine/barbell aren't tier-legal
// anyway), so a general fix costs nothing and prevents the same rot recurring per-tier.
// (rejected) invent new EXERCISE_BANK tags — every entry already carries `equipment`;
// this reuses that existing field (one rule, one home).
// DID: EQUIPMENT_AVAILABILITY_RANK below, applied ONLY as a last-resort tiebreak in
// both select() (getSingleDay, the one-off generator) and bank() (buildDynamicProgram,
// the weekly engine) — the two known-duplicate copies of this candidate sort — after
// every existing tiebreak (D20 recency, oneRmFactor) and before the final alphabetical
// fallback, so it only ever resolves a TRUE tie between tier-legal, tag-matched
// candidates. Coarse 3-class rank, not a numeric score, per the council's "claim
// exactly as much precision as the source gives" principle.
// RECONCILE: did == should. NOT promoted to scripts/doctrine.mjs — per the council
// (unanimous), this is inventory-utilization plumbing, not program-science
// correctness; a persona-sweep dead-inventory regression check is the right-weight
// gate if one gets added later, not a D-invariant.
//
// INTERACTION WITH BUG-101, CAUGHT AND CORRECTED IN THIS SAME CYCLE BEFORE SHIP:
// a slot's `groups` array is an OR — FOCUS_SLOTS.pull's last slot accepts EITHER a
// bicep candidate OR the external_rotator one BUG-101 just wired in. A first attempt
// at this fix gated the equipment tiebreak on "only fire between candidates that
// share a primary muscle tag" specifically to protect that slot — but that gate is
// NOT TRANSITIVE (A can share a tag with B, B with C, but not A with C), which makes
// Array.sort()'s ordering implementation-defined per spec whenever such a comparator
// is used. That is a correctness bug independent of BUG-101, so it was reverted
// rather than shipped. The plain, transitive, ungated tiebreak below is what ships.
// Real, verified consequence: at full_gym/hotel_gym tier, band-external-rotation is
// no longer the empirical winner of FOCUS_SLOTS.pull's last slot (a same/cross-tag
// cable or dumbbell candidate now wins on the equipment tiebreak or, absent a shared
// tag, on the same alphabetical rule that always governed this). It remains
// STRUCTURALLY REACHABLE (scripts/reachability-smoke.mjs: 179/179, unaffected) and IS
// empirically selected at the home tier (its only tier, where no competing equipment
// exists to lose to) — which is BUG-101's own literal Expected Behavior ("every bank
// entry should be selectable by at least one generator slot"), not a claim that it
// wins every configuration. That stronger claim was this cycle's own over-verification
// at BUG-101 fix time, before this second fix existed to compete with it — corrected
// in the story's Notion evidence rather than left standing now that it's known false.
const EQUIPMENT_AVAILABILITY_RANK = { barbell:0, machine:0, cable:0, dumbbell:1, band:2, bodyweight:2 };
const equipmentAvailabilityRank = (e) => EQUIPMENT_AVAILABILITY_RANK[e.equipment] ?? 1;

// ── FREE-WEIGHT RANK — 2026-09-18, council ruling R1 + reconciliation ───────────
// (docs/council-science-application-2026-09-14.md, docs/council-r1-reconciliation-
// 2026-09-14.md). Landed the SAME commit as removing oneRmFactor from selection,
// not after it — running the removal alone first (measured, not assumed) showed it
// systematically loses the free-weight chest press: 30 of 90 sampled full_gym
// combos swapped their only free-weight compound press for Cable Chest Press,
// because without oneRmFactor, cable and barbell tie on equipmentAvailabilityRank
// (both 0) and the alphabet ("Cable..." < "Decline.../Flat...") silently decided.
// Shipping that gap even briefly would reintroduce the exact failure this rank
// exists to prevent, so both land together.
//
// SHOULD. ACSM 2009 Position Stand, "Progression Models in Resistance Training for
// Healthy Adults" (PMID 19204579), *Free Weights and Machines*, quoted verbatim:
//   Evidence category A — "For novice to intermediate training, it is recommended
//     that free-weight and machine exercises are included."
//   Evidence category C — "For advanced RT, it is recommended that emphasis be
//     placed on free-weight exercises with machine exercises used to compliment
//     program needs."
// Mechanism the stand gives for the latter: "machine exercises have demonstrated
// less neural activation when matched for intensity for most comparisons to
// free-weight exercises," and free weights "result in a pattern of intra- and
// intermuscular coordination that mimics the movement requirements of a specific
// task."
//
// SCOPE — ranks *equipment*, nothing else, and only breaks a tie WITHIN one
// equipmentAvailabilityRank class: {barbell,machine,cable}=0, {dumbbell}=1,
// {band,bodyweight}=2. Runs AFTER equipmentAvailabilityRank, so it can only ever
// reorder candidates that already tied there — Kerwin's 2026-09-13 bodyweight-vs-
// gear ordering is untouched by construction. Machines are not excluded (Evidence
// A requires them included) — this only demotes them behind free weights when
// both are otherwise tied, never removes them from the pool.
const FREE_WEIGHT_RANK = { barbell:0, dumbbell:0, machine:1, cable:1, band:1, bodyweight:1 };
const freeWeightRank = (e) => FREE_WEIGHT_RANK[e.equipment] ?? 1;

// ── D30 (BUG-151) — movement-pattern uniqueness comparator ──────────────────────
// PROVENANCE: reads the pre-existing MOVEMENT_FAMILIES table (declared above,
// Exercise Science Schema v0.5 Part 3 Table 1's `movement_pattern` field —
// horizontal_push | horizontal_pull | vertical_push | vertical_pull | squat |
// hinge | carry | isolation) instead of inventing a second taxonomy. This is the
// table's FIRST reader — it shipped 2026-08-21 as declared inert data ahead of
// this exact use (see its own header comment), and its own
// scripts/movement-families-check.mjs R7 rule ("nothing reads it") is retired in
// the same commit that adds this reader, not left stale.
//
// Lazy name->pattern index, same idiom as bankEntryByName above: EXERCISE_BANK is
// keyed by slug, MOVEMENT_FAMILIES.variants lists slugs, callers only have the
// exercise OBJECT (keyed by display name in `used`), so this is the one bridge.
const _movementPatternByName = {};
function movementPatternOf(e) {
  if (!e || !e.name) return null;
  if (!_movementPatternByName.__built) {
    for (const [slug, entry] of Object.entries(EXERCISE_BANK)) {
      for (const fam of Object.values(MOVEMENT_FAMILIES)) {
        if (fam.variants.includes(slug)) { _movementPatternByName[entry.name] = fam.pattern; break; }
      }
    }
    Object.defineProperty(_movementPatternByName, '__built', { value: true });
  }
  return _movementPatternByName[e.name] ?? null;
}
// SHOULD (D30, promoted ACTIVE this commit — see /DOCTRINE.md): no two COMPOUND
// exercises of the same movement pattern in one session. Ships as
// ENGINEERING_DEFAULT, per D30's own pre-existing doctrine row: the research
// corpus does not mandate "never twice," only the supporting mechanism (ACSM
// 2009 PMID 19204579, Exercise Order — multi-joint exercise performance
// declines when repeated later in a session). HONEST CITATION NOTE (2026-09-24
// re-verification): D30's row cites docs/council-science-application-2026-09-14.md
// and docs/citation-verification-2026-09-14.md for the original R2 ruling
// text — neither file exists anywhere in this repo (checked root and docs/;
// the closest same-day artifacts are council-report/transcript-2026-09-14-
// synergy-selection, which cover a DIFFERENT proposal and do not contain this
// ruling). Flagging rather than re-deriving a citation from memory: the ENGINEERING_
// DEFAULT / ACSM-mechanism-only framing is preserved as-is because it is
// independently the conservative, honestly-scoped claim either way — but the R2
// artifact itself should be treated as UNVERIFIED-BY-FILE until Kerwin confirms
// where it lives (possibly never committed, like next-skip-day-prompt.md was). SOFT, same
// "never hard-excludes" shape as D18/D20/D31 above: demotes a same-pattern
// candidate, never removes it, so a slot can never come up empty because every
// remaining candidate happens to share a pattern (verified case: buildDynamicProgram's
// TEMPLATES.day2/day4 'quad' collision, where every quad-primary compound is
// 'squat'-pattern — see DOCTRINE.md D30 for the measured, honest residual).
// isolation/core/cardio are unaffected: the rule is compound-only by definition.
const patternClash = (e, usedPatterns) => {
  if (!usedPatterns || !usedPatterns.size || e.category !== 'compound') return 0;
  const p = movementPatternOf(e);
  return (p && usedPatterns.has(p)) ? 1 : 0;
};

// ── ONE-OFF PLACE FILTER (Kerwin, 2026-12-24: "need a prompt for gym, hotel, or at home") ──
// The three bank tiers cannot say "squat rack and dumbbells, no cables": a barbell is full_gym,
// and so is every cable and machine. opts.gear lists what the room HAS. It only ever NARROWS the
// tier-legal pool, so D9's tier law holds by construction; absent means no filter. This is about
// what equipment exists, not training science, so there is no citation to give.
// A home list also excludes stations a rack and dumbbells do not include. A flat/adjustable
// bench is ASSUMED, not asked.
const GEAR_PULLUP_BAR_RX = /\b(Pull-Up|Chin-Up|Hanging|Toes-to-Bar)\b/;
const GEAR_GYM_STATION_RX = /\b(Landmine|Decline|Trap Bar|EZ-Bar|Dips)\b/;
function gearAllows(e, gear) {
  if (!Array.isArray(gear)) return true;
  if (!e || GEAR_GYM_STATION_RX.test(e.name)) return false;
  if (GEAR_PULLUP_BAR_RX.test(e.name) && !gear.includes('pullup_bar')) return false;
  return e.equipment === 'bodyweight' || gear.includes(e.equipment);
}

// ── ONE-OFF TIME FIT (Kerwin, 2026-12-24: "how much time do you have?") ──
// SHOULD: short on time, multi-joint lifts stay and isolation goes first — D3, D28 (NSCA), and
// Iversen et al. 2021, Sports Med 51:2079-2095, PMC8449772 (read as abstract and key points, not
// in full). Time comes from estimateSessionMinutes(), the one home for that.
// DID: of every version of this day that fits, keep the one with the most compounds, then full
// compound sets, then the Zone 2 finisher (part of what makes Fat Burn itself), then accessories,
// then core. Accessories that train no major muscle group go first (D28). A compound never drops
// below 3 sets. The order after "compounds first" is an ENGINEERING DEFAULT, not cited.
// If nothing fits, the shortest version is returned and the day card shows its real estimate.
const ONEOFF_MIN_COMPOUND_SETS = 3; // UNSOURCED engineering default
function fitDayToMinutes(day, opts) {
  if (!day) return day;
  const plain = (e) => { const { supersetGroup, rest, authoredRest, ...x } = e; return x; };
  const comp = [], core = [], acc = [], cardio = [];
  for (const b of day.blocks) {
    if (b.cardio) cardio.push(b);
    else for (const e of b.exs) (e.isCore ? core : e.compound ? comp : acc).push(plain(e));
  }
  const bankByName = Object.fromEntries(Object.values(EXERCISE_BANK).map(e => [e.name, e]));
  const isMajor = (e) => ((bankByName[e.name] || {}).muscleGroups?.primary || [])
    .some(g => MAJOR_MUSCLE_GROUP_TOKENS.some(t => g === t || g.startsWith(t + '_')));
  const accByWorth = [...acc].sort((a, b) => (isMajor(b) ? 1 : 0) - (isMajor(a) ? 1 : 0)); // stable: slot order within
  const fullSets = Math.max(0, ...comp.map(e => e.sets));
  const setSteps = comp.length ? [...new Set([fullSets, ONEOFF_MIN_COMPOUND_SETS])] : [0];
  let shortest = null;
  for (let nc = comp.length; nc >= Math.min(1, comp.length); nc--)
    for (const sets of setSteps)
      for (let cd = cardio.length; cd >= 0; cd--)
        for (let na = acc.length; na >= (comp.length ? 0 : 1); na--)
          for (let nk = core.length; nk >= 0; nk--) {
            const keep = new Set(accByWorth.slice(0, na));
            const cand = { ...day, blocks: oneOffBlocks(
              comp.slice(0, nc).map(e => ({ ...e, sets: Math.min(e.sets, sets) })),
              acc.filter(e => keep.has(e)), core.slice(0, nk), opts).concat(cardio.slice(0, cd)) };
            const min = estimateSessionMinutes(cand, opts.goal, opts.phase);
            if (min <= opts.maxMinutes) return cand;
            if (!shortest || min < shortest.min) shortest = { min, cand };
          }
  return shortest.cand;
}
// The lifting blocks of a one-off, in order. One home, read by getSingleDay and the time fit.
function oneOffBlocks(comp, acc, core, opts) {
  const blocks = [];
  if (comp.length) blocks.push({ label: 'Compound Block', exs: comp });
  if (acc.length) {
    // Supersets are a great fit for a one-off (time-crunched, no progression to
    // protect). Opt-in via opts.supersets — pairs accessories, never the compounds.
    //
    // Rest and eligibility BOTH come from SUPERSET_CFG — the same table the weekly
    // path reads in applySupersets(). This used to be a hardcoded 45, which meant
    // "how long do you rest between superset pairs" had two different answers
    // depending on which path built the day, and the goal-specific values below
    // (fat_burn 30s for the EPOC effect, transform 60s) were silently unreachable
    // from the one-off. A goal with no SUPERSET_CFG entry — build_muscle — gets no
    // supersets here for the same reason it gets none weekly, rather than getting
    // them at some third arbitrary rest value.
    const ssRest = SUPERSET_CFG[opts.goal]?.rest;
    if (opts.supersets && ssRest != null && acc.length >= 2) blocks.push(...pairIntoSupersets(acc, ssRest));
    else blocks.push({ label: 'Accessory Block', exs: acc });
  }
  // Label names no rest number. A block heading that asserts a window the render
  // layer then overrides is a lie printed directly above the truth — this one read
  // "Rest 30 sec" over lines rendering 45/60/75s. Rest is stated once, on the
  // exercise line, by whoever actually owns it.
  if (core.length) blocks.push({ label: 'Core Block', exs: core });
  return blocks;
}

function getSingleDay(focus, opts = {}) {
  if (Number.isFinite(opts.maxMinutes) && opts.maxMinutes > 0)
    return fitDayToMinutes(getSingleDay(focus, { ...opts, maxMinutes: null }), opts);
  const key = String(focus || '').toLowerCase().replace(/[\s-]+/g, '_');
  const slots = FOCUS_SLOTS[key];
  if (!slots) return null;
  const tierOrder = ['home', 'hotel_gym', 'full_gym'];
  const reqIdx = tierOrder.indexOf(opts.tier || 'full_gym');
  const injuryBlocked = makeInjuryBlocked(opts.injuries);
  const tierOk = (e) => tierOrder.indexOf(e.tier) <= (reqIdx < 0 ? 2 : reqIdx) && gearAllows(e, opts.gear);
  // groupsMatch — identical prefix rule to buildDynamicProgram's
  // BUG-87 (2026-08-18): the trailing `|| a.startsWith(g)` bare-prefix fallback let a
  // slot's group name collide with an unrelated muscle tag that merely shares a leading
  // substring — 'quad' matched 'quadratus_lumborum' (a lower-back/core muscle), pulling a
  // lumbar exercise into a leg slot. Verified behavior-neutral otherwise: every other
  // requested group's matched-exercise set is identical with the fallback removed
  // (node scripts/audit-muscle-tags.mjs confirms 0 collisions, 0 new dead terms).
  const groupsMatch = (e, groups) => {
    const all = [...(e.muscleGroups.primary || []), ...(e.muscleGroups.secondary || [])];
    return groups.some(g => all.some(a => a === g || a.startsWith(g + '_')));
  };
  // BUG (Kerwin, 2026-09-14, live report — "two pressing sets back to back makes no
  // sense"): a COMPOUND slot's `groups` request names the muscle that slot exists to
  // train — but groupsMatch (above) matches a candidate's SECONDARY/synergist tags
  // too, so any horizontal press qualifies for FOCUS_SLOTS.push's second compound
  // slot (['anterior_delt','lateral_delt']) purely because every bench-press variant
  // co-tags anterior_delt as a synergist. Verified by running getProgram(): the
  // TEMPLATES.day1/FOCUS_SLOTS.push 'secondary' compound slot picks a second chest
  // press (Flat/Decline Barbell Press) 100% of the time, never a genuine shoulder
  // press — contradicting both slots' own inline rationale ("chest, shoulders,
  // triceps") and the v0.5 schema's canonical Push day (chest/shoulders/triceps).
  // Days 2-4 / FOCUS_SLOTS.back/legs/hinge etc. don't exhibit this: their correct
  // secondary picks already match via PRIMARY tag alone (confirmed by testing this
  // filter change produces byte-identical output for every other slot). Reuses
  // groupsMatch itself (one rule, one home) on a shallow copy with `secondary`
  // stripped — the anchoring rule (D19) is untouched, not re-implemented.
  const primaryOnlyMatch = (e, groups) => groupsMatch({ muscleGroups: { primary: e.muscleGroups.primary, secondary: [] } }, groups);
  // PRIMARY-MATCH RANK — 2026-09-18, council ruling R1 + reconciliation (see
  // FREE_WEIGHT_RANK's declaration above for the doc citations). Reuses
  // primaryOnlyMatch directly (one rule, one home) rather than a parallel
  // anchored-matching copy. For COMPOUND and ISOLATION slots (BUG-119,
  // 2026-09-25 — primaryOnlyMatch's hard filter now covers both, see its own
  // declaration) this is normally a NO-OP: the pool is already primary-match-
  // only, so every surviving candidate scores identically here — EXCEPT when the
  // strict filter's pool was empty and the D18 fallback engaged, in which case
  // this still usefully ranks any primary-tagged survivor (there may be none)
  // above the synergist-only ones the fallback re-admitted. Its only remaining
  // always-live, non-fallback-dependent effect is on core/cardio slots, which
  // primaryOnlyMatch's `primaryScoped` guard never filters at all — those pools
  // still legally admit synergist-only candidates by design, and this is the
  // only mechanism that ever demotes one below a primary-match candidate there.
  const primaryMatchRank = (e, groups) => primaryOnlyMatch(e, groups) ? 0 : 1;
  // ── D20 (EPIC-028) — per-muscle recency SOFT de-prioritization ─────────────
  // opts.recentExposure: { muscleTag: hoursSinceLastTrained } — the exact shape
  // recentMuscleLoad() (tandem.html, EPIC-027/028 shared read path) produces,
  // PRIMARY muscle tags only. opts.recencyThresholdHours: a plain number of
  // hours, supplied BY THE CALLER as RECOVERY_PARAMS[goal].sameGroupHours — the
  // existing, shipped, Kerwin-approved number (BUG-30). getSingleDay deliberately
  // does not read RECOVERY_PARAMS itself (that constant lives in tandem.html,
  // not programs.js, and this engine is also loaded standalone by
  // scripts/doctrine.mjs's vm sandbox + Node test scripts) — it only consumes
  // the resolved number, so no goal-selection logic or new threshold is invented
  // here. Both opts absent/empty ⇒ steeringActive is false ⇒ every code path
  // below is a no-op and select() behaves byte-identically to before this change.
  const recentExposure = (opts.recentExposure && typeof opts.recentExposure === 'object') ? opts.recentExposure : null;
  const recencyThresholdHours = Number.isFinite(opts.recencyThresholdHours) ? opts.recencyThresholdHours : 0;
  const steeringActive = !!(recentExposure && recencyThresholdHours > 0);
  // recentExposure is keyed by whatever PRIMARY tag the trained exercise actually
  // carries (recentMuscleLoad()'s definition) — the fine-grained bank leaf, e.g.
  // 'quad_rectus_femoris' — while a FOCUS_SLOTS token is often the coarser PARENT,
  // e.g. 'quad'. An exact-key lookup here would silently never match a parent
  // slot token against a child exposure key (caught while building this gate: the
  // exact-key version left every non-leaf FOCUS_SLOTS token permanently inert).
  // Reuses the identical D19-anchored rule groupsMatch already enforces — same
  // separator semantics, applied to recentExposure's keys instead of the bank's.
  const isRecent = (g) => {
    if (!steeringActive) return false;
    for (const tag in recentExposure) {
      if ((tag === g || tag.startsWith(g + '_')) && recentExposure[tag] < recencyThresholdHours) return true;
    }
    return false;
  };
  // D20 has TWO steering axes, because a focus family is nested and "a different
  // muscle within the same focus family" can mean either level:
  //
  //   ACROSS slot tokens — freshGroups below. Handles e.g. arms: bicep is recent,
  //     so widen to brachialis, which the same focus's FOCUS_SLOTS already asks for.
  //
  //   WITHIN one slot token — recentPenalty here. Widening alone cannot see this
  //     level and silently leaves the flagged muscle in place. Live example:
  //     FOCUS_SLOTS.chest asks both compound slots for the single token
  //     'pec_major', but the bank has TWO muscles under it — pec_major_sternal and
  //     pec_major_clavicular. Train sternal, and every other compound group in the
  //     chest focus is isolation, so freshGroups is empty and widening finds
  //     nothing: the day comes back with a sternal-pec compound in slot 1, still
  //     inside the recovery window. Clavicular is "legally available a different
  //     muscle in the same family", which is exactly what D20's text says to steer
  //     to. Demoting the recent candidate reaches it; widening cannot.
  //
  // 1 = this candidate's own PRIMARY muscle is inside the window, 0 = it is not.
  // Uses isRecent, so it inherits the same D19-anchored separator rule rather than
  // an exact-key lookup — a bank entry whose primary is a PARENT tag ('quad') must
  // still register against a leaf exposure key ('quad_rectus_femoris').
  // PRIMARY only, for the same reason isFresh is primary-only (see below): a
  // recovery window describes recovery of the TRAINED muscle, and scoring the
  // co-tagged synergists would mark nearly everything recent.
  const recentPenalty = (e) => (steeringActive && (e.muscleGroups.primary || []).some(isRecent)) ? 1 : 0;
  // ── D31 (SCIENCE_DEFAULT) — opt-in exercise-instance variety for one-offs ──────
  // opts.recentExerciseNames: a Set (or array, coerced below) of exercise NAMES the
  // lifter trained in their last ~4 workouts (program + one-off combined) — the exact
  // shape recentExerciseNames() produces in tandem.html. Absent/empty ⇒ varietyActive
  // is false ⇒ every code path this adds is a no-op and select() is byte-identical to
  // pre-D31 (same "opts absent ⇒ no-op" shape D20/D27 already use). This is a SOFT
  // demotion, same class as D20/D27: it reorders an already tier-legal, injury-
  // filtered, muscle-matched pool. It can never empty a slot and never admits an
  // illegal candidate — D9/D18/D19 hold by construction, not by a runtime check.
  //
  // NOT a science claim. research-report(8) is silent on exercise-variation cadence
  // (see D27's identical disclosure); the ~4-workout window is Kerwin's explicit
  // product ruling, not a mechanistic threshold ("if the 4 workout thing isn't
  // science, then it's not science" — 2026-09-15).
  const recentNamesRaw = opts.recentExerciseNames;
  const recentNames = (recentNamesRaw && typeof recentNamesRaw.has === 'function' && typeof recentNamesRaw[Symbol.iterator] === 'function') ? recentNamesRaw
    : (Array.isArray(recentNamesRaw) && recentNamesRaw.length) ? new Set(recentNamesRaw)
    : null;
  const varietyActive = !!(recentNames && recentNames.size);
  const exercisePenalty = (e) => (varietyActive && recentNames.has(e.name)) ? 1 : 0;
  const rng = (varietyActive && typeof opts.rng === 'function') ? opts.rng : Math.random;
  // deterministic candidate pool — identical sort to bank(), PLUS the two optional
  // D20 ranks ahead of the existing oneRmFactor/alpha tiebreak. Both REORDER only:
  // freshGroups only ever WIDENS the legal pool (groups ∪ freshGroups) and
  // recentPenalty only demotes within it — neither removes a legal candidate, so a
  // slot can never come up empty because of this (D20: "soft, never hard-excludes"),
  // and D9/D18 hold by construction rather than by a runtime check. With no
  // exposure the sort is unchanged from the pre-D20 comparator.
  const select = (groups, cat, used, freshGroups = [], usedPatterns = null) => {
    const freshSet = freshGroups.length ? new Set(freshGroups) : null;
    // PRIMARY tags only, deliberately — the same scope recentMuscleLoad() uses
    // (tandem.html comment ~5015). Most isolation lifts co-tag a synergist as
    // SECONDARY (e.g. every curl variant secondarily hits brachialis/
    // brachioradialis — real anatomy, elbow-flexor synergists), so scoring on
    // primary+secondary made nearly every bicep candidate register as "fresh"
    // via its secondary tag and silently defeated the steering (caught by the
    // functional-proof check below before this was fixed).
    const isFresh = (e) => freshSet && (e.muscleGroups.primary || []).some(a => freshSet.has(a));
    const g = freshSet ? [...groups, ...freshGroups] : groups;
    const eligible = (e) => tierOk(e) && !e.relatedOnly && e.category === cat && groupsMatch(e, g) && !injuryBlocked(e.name) && !used.has(e.name);
    // See primaryOnlyMatch above: a COMPOUND slot must be trained by its requested
    // muscle as the candidate's OWN primary target, not merely a synergist —
    // isolation/core/cardio slots are unaffected (unchanged). SOFT, same guarantee
    // D20 already makes ("soft, never hard-excludes"): if the stricter pool would
    // be EMPTY at this tier (verified: 'anterior_delt'/'lateral_delt' has zero
    // primary-tagged compound candidates at 'home' tier — every dedicated shoulder
    // press is machine/barbell/full_gym), fall back to the original primary+
    // secondary pool rather than silently dropping the slot (D18's exact failure
    // mode — BUG-82 — is what this fallback exists to avoid).
    //
    // BUG-119 (2026-09-25): extended from compound-only to ISOLATION too. An
    // isolation slot's `groups` request names the one muscle that slot exists to
    // train (same framing primaryOnlyMatch's own declaration comment already
    // uses, generically — it was never actually compound-specific in its
    // reasoning, only in its applied scope). Before this fix, primaryOnlyMatch
    // was a hard FILTER for compound but only a sort TIEBREAK for isolation
    // (primaryMatchRank, below), so an isolation slot with zero tier-legal
    // primary-tagged candidates silently accepted a candidate whose PRIMARY
    // mover is a DIFFERENT muscle and only SECONDARY-tags the requested one —
    // measured live: FOCUS_SLOTS.shoulders' isolation slot (['anterior_delt',
    // 'lateral_delt']) at 'home' tier selects "Band Chest Fly" (primary=
    // pec_major_sternal, secondary=anterior_delt) 100% of the time, because zero
    // home-tier candidates primary-tag anterior_delt in isolation. No DOCTRINE.md
    // or Notion source licenses secondary-credit ISOLATION selection specifically
    // — D6b's 0.5 credit is volume ACCOUNTING once an exercise is already
    // selected, not a slot-selection-legality rule (checked, confirmed silent).
    // This is engineering correctness in D19's sense ("the pool is the right
    // pool"), not a new science claim — same category as D19 itself. SOFT, same
    // guarantee as the compound case: only engages when the strict pool is
    // non-empty; an isolation slot with zero primary-tagged candidates ANYWHERE
    // still falls back to the full primary+secondary pool exactly as before, so
    // D18 (never leave a slot empty) is unaffected.
    const primaryScoped = cat === 'compound' || cat === 'isolation';
    let pool = Object.values(EXERCISE_BANK).filter(e => eligible(e) && (!primaryScoped || primaryOnlyMatch(e, g)));
    if (primaryScoped && !pool.length) pool = Object.values(EXERCISE_BANK).filter(eligible);
    // Coverage tiebreak — see identical rationale + worked example (Barbell Hip
    // Thrust orphaning hamstring) on buildDynamicProgram's bank() above. Ranked
    // after D20's recency (an established, unrelated precedence this doesn't
    // disturb) but before oneRmFactor, matching bank()'s placement.
    const coverageCount = (e) => g.filter(gr => primaryOnlyMatch(e, [gr])).length;
    const cmp = (a, b) => {
      // WITHIN-token demotion first: it is the direct measure of "this exact
      // candidate trains a muscle you just trained." A fresh alternate-group
      // candidate scores 0 here anyway, so putting this first never overrides
      // the widening — the two ranks agree wherever they both have an opinion.
      const rp = recentPenalty(a) - recentPenalty(b);
      if (rp !== 0) return rp;
      if (freshSet) {
        const diff = (isFresh(b) ? 1 : 0) - (isFresh(a) ? 1 : 0); // fresh (matches a non-recent alt group) ranks first
        if (diff !== 0) return diff;
      }
      // D31 slots in AFTER D20's group-level recovery concern and BEFORE the
      // "which candidate is objectively better" tiebreaks below — same precedence
      // logic as recentPenalty's own comment: the biggest muscle-recovery concern
      // outranks exercise-instance variety, which outranks pure coverage/load/
      // equipment convenience.
      const ep = exercisePenalty(a) - exercisePenalty(b);
      if (ep !== 0) return ep;
      // D30 (BUG-151) — see patternClash's declaration above. MEASURED
      // placement, not the naive "above FREE_WEIGHT_RANK only" reading: ranked
      // here, ABOVE coverageCount, not just above freeWeightRank. Verified by
      // running the engine (CLAUDE.md's own non-negotiable) — placing this
      // below coverageCount, as a first pass did, left BUG-151 UNFIXED:
      // back's slot1 requests ['lat_dorsi','rhomboid'] (g.length>1), so
      // coverageCount(Pendlay Row)=2 beats coverageCount(Pull-Up)=1 before
      // patternClash is ever consulted — Barbell Row + Pendlay Row still both
      // won. Coverage of a slot's OWN requested muscles is real (BUG-116), but
      // it cannot outrank "don't repeat the movement pattern you already
      // used this session," which is the actual BUG-151 defect — a lift with
      // a different pattern is what the slot needs even at the cost of
      // covering one fewer of its two requested muscles as PRIMARY (the other
      // muscle is still trained as a SECONDARY by most such candidates, and by
      // the day's OTHER slots regardless). No-op unless the caller passes a
      // non-empty usedPatterns Set (every pre-existing call site omits it, so
      // behavior is byte-identical there — including BUG-116's own fix, which
      // is unaffected: hip-thrust-family and RDL-family candidates are BOTH
      // 'hinge' pattern, so they always tie on patternClash and coverageCount
      // still decides between them exactly as before).
      const pc = patternClash(a, usedPatterns) - patternClash(b, usedPatterns);
      if (pc !== 0) return pc;
      if (g.length > 1) {
        const covDiff = coverageCount(b) - coverageCount(a);
        if (covDiff !== 0) return covDiff;
      }
      // NO oneRmFactor RANK HERE — removed 2026-09-18 per council ruling R1
      // (docs/council-science-application-2026-09-14.md) + its reconciliation
      // against this file's own primaryOnlyMatch/coverageCount
      // (docs/council-r1-reconciliation-2026-09-18.md). oneRmFactor is a LOAD-
      // ESTIMATION COEFFICIENT ("what fraction of this implement's baseline 1RM
      // does this lift move?") — it says nothing about which muscle a lift
      // trains, so it may not decide a selection tiebreak. Its only remaining
      // reader is defW()/seedWeight() (load derivation, its actual owning role).
      // Enforced by D29.
      // PRIMARY-MATCH — see primaryMatchRank's declaration. No-op for compound
      // slots (primaryOnlyMatch already filtered); live for isolation/core/cardio.
      const pm = primaryMatchRank(a, g) - primaryMatchRank(b, g);
      if (pm !== 0) return pm;
      // BUG-108/BUG-94 tiebreak — see the comment above getSingleDay's declaration.
      const eqDiff = equipmentAvailabilityRank(a) - equipmentAvailabilityRank(b);
      if (eqDiff !== 0) return eqDiff;
      // FREE-WEIGHT — ACSM 2009 (PMID 19204579). See freeWeightRank's declaration.
      const fw = freeWeightRank(a) - freeWeightRank(b);
      if (fw !== 0) return fw;
      // Pre-D31 callers (varietyActive false — every existing caller/test) keep the
      // exact deterministic alpha tiebreak. Only a caller that opts into variety
      // gets a genuine tie (0) here, resolved below by rng, never by this function.
      // BUG-256: no family-default rank here on purpose — this is getSingleDay's comparator and
      // D31 makes one-off selection randomized WITHIN the legal pool; a fixed default would fight it.
      // The rank lives in buildDynamicProgram's comparator below. Proven: with it wired HERE instead,
      // the matrix reach detector reported its 3 lines DEAD across all 1050 combos, because the
      // program generator never reaches this comparator.
      return varietyActive ? 0 : a.name.localeCompare(b.name);
    };
    const sorted = pool.sort(cmp);
    if (!sorted.length) return null;
    if (!varietyActive) return sorted[0];
    // Collect the contiguous leading group tied with sorted[0] on every deterministic
    // key above (cmp is a valid total preorder over those keys, so ties are
    // contiguous at the front of a correct comparison sort) and pick randomly WITHIN
    // it. This is the "randomized in order, but scientifically placed" mechanism:
    // every candidate in this group already passed D19 anchored muscle-matching, D3
    // compound-first eligibility, tier/injury legality, D20 recovery, and D31's own
    // recent-use demotion — randomization only ever breaks a tie among candidates the
    // science already ranks as equal.
    let end = 1;
    while (end < sorted.length && cmp(sorted[0], sorted[end]) === 0) end++;
    const tiedGroup = sorted.slice(0, end);
    return tiedGroup[Math.floor(rng() * tiedGroup.length)] || tiedGroup[0];
  };
  // Starting weight: the SAME owner the weekly engine uses. This was its own sex-blind
  // table that ignored the NSCA matrix and oneRmFactor entirely, so the one-off handed a
  // woman 95 lb on a barbell press her own weekly program starts at 55. The render layer
  // still overrides from PRs/calibration where history exists — but with no history, this
  // number is what she reads off the card, so "it's only a default" was never a defence.
  const defW = (e) => seedWeight(e, { sex: opts.sex, dbCap: opts.maxDb });
  const mk = (e, i, over = {}) => e && ({
    id: `oneoff-${key}-${i}`, name: e.name,
    badge: e.category === 'compound' ? 'compound' : 'isolation',
    sets: e.category === 'compound' ? 4 : 3,
    w: defW(e), r: defaultPrescription(e),
    // No `rest` field. A GENERATED exercise does not get to author a rest window —
    // PHASES does, keyed by goal and phase, resolved at render. Emitting a number
    // here would recreate the dead-value bug: the render layer would ignore it and
    // the app would carry two disagreeing answers to one question.
    compound: e.category === 'compound', isCore: e.category === 'core',
    cardioOnly: e.category === 'cardio', unit: e.unit || 'reps',
    equipment: e.equipment || null, why: e.why || '', cues: e.cues || [], ...over,
  });

  const used = new Set();
  // D30 (BUG-151) — patterns already claimed by a compound pick earlier in THIS
  // one-off session. See patternClash's declaration above.
  const usedPatterns = new Set();
  const comp = [], acc = [];
  slots.forEach((s, i) => {
    const groups = [s[0], s[1]].filter(Boolean);
    const cat = s[2];
    // D20: only widen this slot's pool when ITS OWN requested group(s) are
    // under the recovery threshold. The alternative pool is every OTHER
    // muscle group this same focus already asks for at the SAME category
    // (same FOCUS_SLOTS array, cat-matched — never crosses compound/isolation,
    // preserving D3/D9's compound-first structure) that is itself NOT recent.
    // "Same focus family" is deliberately scoped to FOCUS_SLOTS[key] rather
    // than the whole muscle taxonomy — D20 says "within the same focus
    // family," not "anywhere legal," and this keeps a chest/back/arms day
    // from drifting into an unrelated muscle group.
    let freshGroups = [];
    if (steeringActive && groups.some(isRecent)) {
      const ownAndSeen = new Set(groups);
      slots.forEach((other, j) => {
        if (j === i || other[2] !== cat) return;
        [other[0], other[1]].filter(Boolean).forEach(g => {
          if (!ownAndSeen.has(g) && !isRecent(g)) { ownAndSeen.add(g); freshGroups.push(g); }
        });
      });
    }
    const chosen = select(groups, cat, used, freshGroups, usedPatterns);
    if (!chosen) return;
    used.add(chosen.name);
    if (cat === 'compound') {
      const p = movementPatternOf(chosen);
      if (p) usedPatterns.add(p);
    }
    (cat === 'compound' ? comp : acc).push(mk(chosen, i, cat === 'isolation' ? { sets: 3 } : {}));
  });
  // 2 core movements, then an optional Zone 2 finisher
  const core = [];
  for (let i = 0; i < 2; i++) {
    const c = select(ONEOFF_CORE_GROUPS, 'core', used);
    if (!c) break;
    used.add(c.name);
    // No rest override. The 30s that used to sit here was uncited — no repo or
    // Notion source prescribes a core-specific rest window — and it was dead
    // anyway (the block rendered at phase.restAcc: 45s on fat_burn, 60s on
    // transform, 75s on build_muscle, while its own label read "Rest 30 sec").
    // Deleting an invented number is the D4b-consistent move; core now rests at
    // the goal's accessory window like every other non-compound movement.
    core.push(mk(c, `k${i}`, { sets: 3 }));
  }
  const blocks = oneOffBlocks(comp, acc, core, opts);
  if (opts.cardio) {
    const cardio = select(ONEOFF_CARDIO_GROUPS, 'cardio', used) || Object.values(EXERCISE_BANK).find(e => e.category === 'cardio' && tierOk(e));
    if (cardio) blocks.push({ label: 'Zone 2 · 20 min', cardio: true, exs: [mk(cardio, 'card', { sets: 1, duration: 20, cardioOnly: true, unit: 'sec', r: 1 })] });
  }
  const label = key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const day = { key: 'oneoff', oneOff: true, focus: key, label: `${label} Day`, color: 'var(--accent)',
    rationale: `One-off ${label} session — compound-first, ${opts.placeLabel || `${opts.tier || 'full_gym'} tier`}. Not part of a periodized program.`, blocks };
  if (!steeringActive) return day;

  // ── D20's "soft, never hard-excludes" — the LAST mile ────────────────────────
  // Neither steering rank filters a pool, so no single slot can be emptied by
  // D20 directly. But slots are filled in order against a shared `used` set, so
  // REORDERING can still cost a slot indirectly: steering makes an earlier slot
  // consume the one exercise a later, scarcer slot had left, that later slot's
  // pool comes back empty, and the caller silently drops it (`if (chosen) {...}`
  // — the exact swallow-the-gap pattern D18 exists to police).
  //
  // Found by RUNNING the combined engine, not by reading it, and confirmed to be
  // PRE-EXISTING on main rather than introduced here: 48 of 552 focus × tier ×
  // window × flagged-exercise cases came back one exercise short, concentrated at
  // the sparse `home` tier (e.g. legs/home 7 → 6). A saturation-only test cannot
  // see this, because saturation drives steering inert and so never exercises the
  // reordering path at all.
  //
  // So the guarantee is enforced where it is actually falsifiable — on the OUTPUT.
  // getSingleDay is pure and cheap, so recompute the unsteered day and yield to it
  // if steering cost a slot. D20 is a SCIENCE_DEFAULT preference; D9's structural
  // law is SAFETY, and a preference never outranks SAFETY. The recursion is
  // one-deep by construction: the inner call has steering off.
  const baseline = getSingleDay(focus, { ...opts, recentExposure: null, recencyThresholdHours: 0 });
  const filled = (d) => (d?.blocks || []).reduce((n, b) => n + (b.exs || []).length, 0);
  return filled(day) < filled(baseline) ? baseline : day;
}
const ONEOFF_FOCUSES = Object.keys(FOCUS_SLOTS);

// ═══════════════════════════════════════════════════════
// DYNAMIC PROGRAM GENERATOR
// buildDynamicProgram(goal, days, weeks, sex, tier, emphasis, injuries, maxDb, rotation, experience, liftHistory)
//   → returns a 4-day base array (same shape as static programs)
//     or null on failure (callers fall back to static)
// ═══════════════════════════════════════════════════════
// EPIC-8b (docs/waves/EPIC-8-WAVE-STATE.md Slice 1) — duration-gated isolation drop.
// SHAPE is cited: NSCA "Time-Efficient Training Approach" (nsca.com/education/
// articles/ptq/time-efficient-training/) — time-constrained resistance sessions
// prioritize compound, multi-joint work and cut isolation/single-joint work first.
// This is a direct extension of this engine's own ACTIVE D3 invariant (compound
// precedes isolation), not a new claim.
// THE EXACT CUTOFF IS NOT SOURCED ANYWHERE — checked DOCTRINE.md, the Notion
// Programming Architecture Reference / 5-Goal Taxonomy / Exercise Science Schema
// v0.5, research-report(8).pdf, the Exercise Science Framework docx/csv, and the
// NSCA source itself: none specify a minute threshold. Ships as a named,
// deliberately-flagged ENGINEERING DEFAULT (DOCTRINE.md D28, PENDING — needs a
// ruling + citation before promotion to ACTIVE), never as an invented number
// presented as law. See scripts/duration-smoke.mjs for the regression guard.
const SHORT_SESSION_MAX_MINUTES = 45; // UNSOURCED engineering default — see D28 above.

// ── ACCESSORY ROTATION DEPTH — BUG-108b (2026-09-17) ─────────────────────────
// Notion BUG-108b `3d8ca37f935b817d8f4fd8d7ec82d1de`; D1 (accessory stability
// within a mesocycle) + D15 (its own text already states the target cadence).
//
// SHOULD (D15, ACTIVE, verbatim): "the closest-pattern accessory per slot (acc1)
// rotates ~every 4-6 weeks; remaining isolation accessories rotate ~every 2-3
// weeks (block boundary, D1's existing cadence)." pick() never implemented that
// as a WALL-CLOCK cadence — it walked `rotPhase`, the index into scaledPhases()'s
// output, and PHASES[goal].length === 4 for every one of the 3 goals (verified:
// fat_burn/build_muscle/transform each define exactly 4 phase objects), so
// `rotPhase` only ever took 4 distinct values (0-3) NO MATTER HOW LONG THE
// PROGRAM IS — a 4wk program and a 24wk program both walked the identical
// 4-slot cycle, because scaledPhases() stretches the SAME 4 phases to fill T
// weeks rather than adding more of them. This is the exact defect D15's own
// comment on primaryBlockIndex (below) already named and fixed for primary/
// secondary compounds ("Keyed on the WEEK, not the phase, because... `phase`
// is always 4 scaled themes regardless of T") — but that fix was never
// extended to acc1/acc2/acc3/acc4/core/cardio, which still walked the raw
// phase index. Consequence, measured (fresh sweep, goal x days x sex x tier x
// T{12,24}, every week 1..T, methodology + numbers in the BUG-108b commit
// body): a same-muscle isolation/core candidate pool of more than ~4 tier-
// legal entries only ever exposed its first 2-4 sorted ranks — 17 of 100
// isolation+core EXERCISE_BANK entries never selected, PERMANENTLY, regardless
// of program length. (The remaining 31 of that sweep's 48 total never-selected
// entries are compound/primary-secondary, which IS supposed to stay near-fixed
// per D15's 8-12wk floor — out of this bug's scope, unchanged by this fix.)
// Untouched by BUG-94/108's equipment-availability tiebreak (5e1d5fc): that
// fix re-ranks candidates WITHIN whatever rank the rotation index reaches; it
// cannot help a rank the index can never reach at all.
//
// COULD, considered and rejected:
//   - A deloadWeeks()-derived mesocycle-boundary index (the same mechanism
//     D15/primaryBlockIndex uses for compounds), tried first: it scales depth
//     even further (~12 distinct values at T=24 vs this fix's 8), but it also
//     changes accessory rotation CADENCE at T=12 away from the doctrine gate's
//     own D1 check (scripts/doctrine.mjs holds `phase` fixed and varies
//     `week` across each of 4 fixed 3-week thirds of a 12wk program — the
//     literal encoding of D15's "~2-3wk" cadence at the length every existing
//     gate/snapshot exercises) — caught by RUNNING `npm run verify`, not by
//     reasoning about it: 40 D1 "changed within the block" failures. Rejected
//     in favor of the fix below, which reproduces that exact T=12 cadence
//     bit-for-bit and only changes behavior at T != 12, where nothing
//     currently asserts a specific cadence.
//   - Simple `week % pool.length` (walk one position per calendar week):
//     rejected — re-rolls an accessory EVERY week, violating D1's "stable
//     within a mesocycle, never re-rolled weekly" outright.
//   - Scale the step size to each SLOT's own pool.length (e.g. "cycle through
//     the whole pool by week T"): rejected — pool size varies per slot/tier/
//     muscle (anywhere from 2 to 10+ candidates), so the cadence would
//     silently differ slot-to-slot and session-to-session with no cited
//     number behind any of it — an invented mechanism, and it would fight
//     D15's own explicit "~4-6wk"/"~2-3wk" cadence text with a different,
//     uncited one.
//
// DID: replace the fixed-4-COUNT phase index with a fixed-WEEKS-PER-ROTATION
// cadence, computed directly from `week` — the same "wall-clock, not scaled
// theme-count" correction D15/primaryBlockIndex already made for compounds,
// but expressed as a constant duration rather than a mesocycle-boundary walk
// (see the rejected alternative above for why). The two constants are the
// SAME numbers the old `rotPhase`-derived code already produced at the T=12
// default — not invented, just no longer capped as T grows:
//   ACC_PHASE_WEEKS = 3  — matches scaledPhases's 12wk/4-phase = 3wk-per-phase
//     split D15 cites as "~2-3 weeks" for acc2/acc3/acc4/core/cardio.
//   ACC1_PHASE_WEEKS = 6 — matches the old `Math.floor(rotPhase / 2)`, which
//     at T=12 changed acc1 every 6 weeks (two 3wk phases per acc1 rotation) —
//     D15's cited "~4-6 weeks" for acc1.
// Verified bit-identical at T=12 (the length scripts/doctrine.mjs's D1 check
// and scripts/program-snapshot.mjs's baseline both exercise): `node
// scripts/program-snapshot.mjs` after this change (see commit body).
const ACC_PHASE_WEEKS = 3;
const ACC1_PHASE_WEEKS = 6;
function buildDynamicProgram(goal, days, weeks, sex, tier, emphasis, injuries, maxDb, rotation, experience, liftHistory, durationMinutes, weightDeltaLbs, opts) {
  const exp = normalizeExperience(experience);
  // Short session ⇒ drop the isolation block's 3rd slot (acc3), same mechanism
  // EPIC-8a already proved for beginner tier. `undefined`/`null`/non-finite stays
  // false, so every existing caller (none of which passes durationMinutes today)
  // is byte-identical to pre-Slice-1 behavior — regression-safe by construction.
  const isShortSession = Number.isFinite(durationMinutes) && durationMinutes < SHORT_SESSION_MAX_MINUTES;
  const isFemale = isFemaleSex(sex);
  const dbCap = (Number.isFinite(maxDb) && maxDb > 0) ? maxDb : Infinity;
  // D32 (EPIC-8c, programs.js's one home for the cardio-finisher rule — see getProgram's
  // weightDeltaLbs comment for the citation). Men's fat_burn Zone 2 is OPTIONAL (skipped)
  // unless weight delta > 20 lb; women's fat_burn Zone 2 is never gated by delta. Scoped
  // to fat_burn ONLY — the source's note is under "Men's/Women's fat burn note" and says
  // nothing about build_muscle or transform, so those goals stay unconditional (unchanged).
  const skipFatBurnCardio = goal === 'fat_burn' && !isFemale
    && weightDeltaLbs !== null && weightDeltaLbs <= 20;
  // Rotation context drives variety over time. As of BUG-108b (2026-09-17)
  // accessory roles (acc1/acc2/acc3/acc4/core/cardio) are keyed on the caller's
  // WALL-CLOCK `week` via a FIXED weeks-per-rotation cadence (ACC1_PHASE_WEEKS /
  // ACC_PHASE_WEEKS below) instead of `rotation.phase` — the index into
  // scaledPhases()'s output, which is always exactly 4 entries per goal
  // (PHASES[goal].length === 4 for all 3 goals) NO MATTER HOW LONG the program
  // is, because scaledPhases() STRETCHES those same 4 phases to fill T weeks
  // rather than adding more of them. That capped every accessory rotation at
  // ~4 distinct ranks forever, regardless of real program length — see the
  // comment above ACC1_PHASE_WEEKS for the full SHOULD/COULD/DID. The two
  // constants below are chosen to reproduce EXACTLY the old rotPhase-derived
  // cadence at the T=12 default (scaledPhases splits a 12wk program into four
  // 3wk phases; Math.floor(rotPhase/2) changed acc1 every 6wk) — so nothing
  // changes for the length every existing gate (doctrine.mjs's D1 check,
  // program-snapshot's baseline) exercises; only T != 12 now gets the deeper
  // rotation D15's own text already promised. Primary/secondary compounds are
  // unaffected — they already rotate on the WEEK via primaryBlockIndex (D15).
  // Selection itself stays priority-ordered, not seeded/random — see bank()'s
  // sort and pick() below.
  const rot = rotation || {};
  const rotWeek  = Number.isFinite(rot.week)  ? rot.week  : 1;
  const tierOrder = ['home','hotel_gym','full_gym'];
  const reqIdx = tierOrder.indexOf(tier || 'full_gym');

  // injury-aware filtering (shared predicate — see makeInjuryBlocked)
  const injuryBlocked = makeInjuryBlocked(injuries);

  // filter helpers
  const tierOk = (ex) => tierOrder.indexOf(ex.tier) <= reqIdx;
  // BUG-87 (2026-08-18): bare-prefix fallback removed — see identical fix + rationale
  // on getSingleDay's groupsMatch above.
  const groupsMatch = (ex, groups) => {
    const all = [...(ex.muscleGroups.primary||[]),...(ex.muscleGroups.secondary||[])];
    return groups.some(g => all.some(a => a === g || a.startsWith(g+'_')));
  };
  // See identical fix + rationale on getSingleDay's primaryOnlyMatch above
  // (Kerwin, 2026-09-14 — "two pressing sets back to back makes no sense").
  const primaryOnlyMatch = (e, groups) => groupsMatch({ muscleGroups: { primary: e.muscleGroups.primary, secondary: [] } }, groups);
  // See identical fix + rationale on getSingleDay's primaryMatchRank above.
  const primaryMatchRank = (e, groups) => primaryOnlyMatch(e, groups) ? 0 : 1;
  // GEN-fix (exercise-selection mechanism): bank() returns a candidate pool in a
  // fixed, explainable priority order instead of raw EXERCISE_BANK object-
  // insertion order, so adding an exercise to the bank can no longer silently
  // reassign exercises in unrelated, already-generated programs (the fragility
  // that caused the C7 regression). Priority order is now coverageCount ->
  // primaryMatchRank -> equipmentAvailabilityRank -> freeWeightRank -> name —
  // see each rank's own declaration; oneRmFactor is no longer a ranking input
  // at all (2026-09-18, council ruling R1 — see the comment on that removal
  // below), only a load-estimation input read by defW()/seedWeight().
  // `related` (BUG-294): only addRelatedLifts()'s picker may return a `relatedOnly` bank entry;
  // a template slot never does. See the comment on single-arm-band-lateral-raise.
  const bank = ({groups, cat, excl=[], usedPatterns=null, related=false}) => {
    const eligible = (e) => tierOk(e) && (related || !e.relatedOnly) && e.category===cat && groupsMatch(e, groups) && !excl.includes(e.name) && !injuryBlocked(e.name);
    // SOFT fallback — see identical rationale on getSingleDay's select() above:
    // never let the stricter primary-only compound filter silently empty a slot
    // (D18/BUG-82). Verified: at 'home' tier this fallback IS live (0 primary-
    // tagged shoulder-press compounds exist below full_gym), so removing it would
    // silently drop Day 1's secondary compound slot for every home-tier user.
    //
    // BUG-119 (2026-09-25) — see identical fix + full rationale on getSingleDay's
    // select() above. Extended from compound-only to ISOLATION too: an isolation
    // slot's `groups` request names the muscle it exists to train; before this
    // fix a tier-starved isolation slot could silently accept a secondary-only
    // match (e.g. home-tier anterior_delt isolation always resolving to Band
    // Chest Fly, primary=pec). Same D18 empty-pool soft-fallback guarantee.
    const primaryScoped = cat === 'compound' || cat === 'isolation';
    let pool = Object.values(EXERCISE_BANK).filter(e => eligible(e) && (!primaryScoped || primaryOnlyMatch(e, groups)));
    if (primaryScoped && !pool.length) pool = Object.values(EXERCISE_BANK).filter(eligible);
    // Coverage tiebreak (Kerwin, 2026-09-14, live — root cause of a SECOND
    // symptom of the same defect BUG-116 fixed): a slot requesting TWO muscles
    // (e.g. day2's hinge slot, groups:['hamstring','glute_max']) is an OR at the
    // eligibility stage, but oneRmFactor alone then picked whichever candidate
    // has the higher loading number regardless of how many of the slot's OWN
    // requested muscles it actually covers — Barbell Hip Thrust (primary=
    // glute_max only) beat Romanian-Deadlift-class candidates for that exact
    // slot, orphaning hamstring at 0 weekly volume for the whole day-count
    // (measured: 2-day split, D6b's own sweep). Reuses primaryOnlyMatch (itself
    // reusing groupsMatch, D19's gated rule) per requested muscle — no new
    // anchor-matching text, so D18's regex-extraction is unaffected. Ranked
    // ABOVE oneRmFactor: covering more of what the slot actually asked for
    // outranks raw loading capacity, which is what Kerwin's council-verdict ask
    // ("synergies... properly attributed") means at the single-slot level.
    const coverageCount = (e) => groups.filter(g => primaryOnlyMatch(e, [g])).length;
    const sorted = pool.sort((a, b) => {
        // D30 (BUG-151) — rule-identical to select()'s copy above, via the
        // SHARED patternClash helper. MEASURED placement — see select()'s copy
        // above for the full "why above coverageCount" reasoning (running the
        // engine showed placing this below coverageCount left the reported bug
        // unfixed: a 2-muscle-group slot's coverageCount decisively favors a
        // same-pattern candidate that primary-tags both requested muscles over
        // a different-pattern candidate that only tags one). No-op unless the
        // caller passes a non-empty usedPatterns Set (every pre-existing
        // bank() call site omits it, so behavior is byte-identical there).
        const pc = patternClash(a, usedPatterns) - patternClash(b, usedPatterns);
        if (pc !== 0) return pc;
        if (groups.length > 1) {
          const covDiff = coverageCount(b) - coverageCount(a);
          if (covDiff !== 0) return covDiff;
        }
        // NO oneRmFactor RANK HERE — removed 2026-09-18, rule-identical to
        // select()'s copy above. See that declaration + docs/council-r1-
        // reconciliation-2026-09-18.md for the full reasoning. Enforced by D29.
        // PRIMARY-MATCH — rule-identical to select()'s copy above, via the SHARED
        // shape (primaryMatchRank). No-op for compound (primaryOnlyMatch already
        // filtered); live for isolation/core/cardio.
        const pm = primaryMatchRank(a, groups) - primaryMatchRank(b, groups);
        if (pm !== 0) return pm;
        // BUG-108/BUG-94 tiebreak — see the comment above getSingleDay's declaration.
        const eqDiff = equipmentAvailabilityRank(a) - equipmentAvailabilityRank(b);
        if (eqDiff !== 0) return eqDiff;
        // FREE-WEIGHT — rule-identical to select()'s copy above, via the SHARED
        // freeWeightRank helper. ACSM 2009 (PMID 19204579); see its declaration.
        const fw = freeWeightRank(a) - freeWeightRank(b);
        if (fw !== 0) return fw;
        // BUG-256 — A DECLARED FAMILY DEFAULT OUTRANKS A NON-DEFAULT, before spelling decides.
        // The rank it replaces had no justification at all: `a.name.localeCompare(b.name)` meant
        // Decline Barbell Press beat Flat Barbell Press on the letter D in every week 1-12 of Kerwin's
        // own program, and Flat was never prescribed. Measured app-wide: reversing that tiebreak changed
        // all 1050 programs and 22,610 of 32,410 exercise slots, so spelling was load-bearing.
        //
        // TIER: ENGINEERING_DEFAULT, never to be given a science attribution. The repo's sources were
        // checked and are SILENT on flat-vs-decline: research-report (8).pdf has zero hits for flat
        // bench / flat press / incline / sternal / clavicular / pectoral (its six 'bench press' hits are
        // strength-standard benchmark tables; both 'decline' hits are about HRV declining), and the
        // Remmert PDF is image-only with no extractable text. Live research surfaced a plausible primary
        // source (Rodriguez-Ridao et al. 2020, IJERPH, PMID 33049982 / PMC7579505 / DOI
        // 10.3390/ijerph17197339) that could NOT be read from here (MDPI 403, PMC reCAPTCHA) and whose
        // abstract indicates 0-60 degrees, inclines only, so it may not address decline at all.
        // LATER (BUG-299, 2026-12-17): the 2026-12-13 weekly science run did read it on PMC, with an
        // independent re-read, and the incline why strings cite it. It tested inclines only, so the
        // flat-vs-decline posture below is unchanged.
        // THE CITATION IS KERWIN'S RULING of 2026-11-06, "Flat as main press" — product direction,
        // which CLAUDE.md reserves to him. Sufficient for a default; insufficient for a science claim.
        // Same posture as D30's ENGINEERING_DEFAULT.
        //
        // PLACEMENT is load-bearing: immediately before the alphabetical tiebreak and AFTER every cited
        // rank (patternClash/D30, coverageCount/BUG-116, primaryMatchRank, equipmentAvailabilityRank/
        // BUG-108, freeWeightRank/ACSM 2009 PMID 19204579). A declared default may never outrank a
        // cited one.
        //
        // NOT SCOPED to family membership: scoping it would need a second reader of MOVEMENT_FAMILIES,
        // which R7 forbids, and it is unnecessary because the pool reaching this rank is already
        // filtered by primaryOnlyMatch, patternClash and the equipment tier. Verified by sweeping all
        // 1050 combos with this rank on and off: Flat appears 420 times with it, 0 without, and in the
        // Compound Block ONLY — no leakage into accessory, core or cardio blocks.
        //
        // INLINE rather than a helper: there is exactly ONE call site, so a named function bought no
        // single-home-ness, and the matrix reach detector reported such a function unreached — a false
        // negative of its per-function V8 instrumentation for a tiny hoisted function, since disabling
        // the rank provably changes 420 combos. Inlining keeps these lines inside a comparator the
        // detector already sees covered.
        // No `a &&` / `b &&` guard: both are bank entries here, so that branch is unreachable and the
        // matrix reach detector correctly counted it as a dead line. One expression, no dead branch.
        if (a.familyDefault !== b.familyDefault) return a.familyDefault ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
    // BUG-44 — a beginner's pool swaps each full-bodyweight pull or dip, IN PLACE, for the
    // first regression this tier can do (see BEGINNER_REGRESSIONS). In place matters: pick()
    // indexes the pool by its rotation block, so the pool keeps its length and order and the
    // slot keeps its movement; a regression may then appear twice in the pool, which is
    // harmless because one slot takes one entry. With no regression available the lift is
    // dropped (Dips today) and that slot takes the next entry in its ranking.
    if (exp !== 'beginner') return sorted;
    const fits = (e) => e && tierOk(e) && e.category === cat && !excl.includes(e.name) && !injuryBlocked(e.name);
    return sorted.flatMap(e => {
      const alts = BEGINNER_REGRESSIONS[e.name];
      if (!alts) return [e];
      const alt = alts.map(n => bankEntryByName(n)).find(fits);
      return alt ? [alt] : [];
    });
  };

  // emphasis tag → bank emphasis tag
  const emphMap = {back_heavy:'back',push_heavy:'push',pull_heavy:'pull',
    glute_focused:'glutes',core_focused:'core',upper_body:'upper_body',lower_body:'lower_body'};
  const emphTag = emphMap[emphasis] || null;

  // Deterministic, priority-ordered selection — no hashing, nothing random.
  // Emphasis preference narrows the pool first; within the resulting
  // (already priority-sorted) pool, every role now walks the list by the
  // caller's WALL-CLOCK week — primary/secondary via primaryBlockIndex's
  // mesocycle-boundary walk (D15), accessories via the fixed ACC_PHASE_WEEKS/
  // ACC1_PHASE_WEEKS cadence (D1/D15, BUG-108b 2026-09-17 — see the comment
  // above ACC1_PHASE_WEEKS) — purposeful variety over time/program segment,
  // always landing on the next-best candidate in the scientifically-ordered
  // list rather than an arbitrary one.
  const pick = (cands, slot, tmpl) => {
    if (!cands.length) return null;
    let pool = cands;
    if (emphTag) { const b = cands.filter(e => e.emphasis && e.emphasis.includes(emphTag)); if (b.length) pool = b; }
    const isPrimary = slot && (slot.role === 'primary' || slot.role === 'secondary');
    // EPIC-8a: beginner tier biases compound-slot selection toward guided
    // (machine/cable) equipment when available — lower technique barrier.
    if (exp === 'beginner' && isPrimary) {
      const machineFirst = pool.filter(e => e.equipment === 'machine' || e.equipment === 'cable');
      if (machineFirst.length) pool = machineFirst;
    }
    // D15 (tiered rotation cadence) — Periodization spec Part A concluded "Primary
    // compounds: fixed for the whole program... Secondary compounds & accessories:
    // fixed within each mesocycle, refreshed at each block boundary" but pick() never
    // actually implemented that distinction — every slot rotated on the same rotPhase
    // clock. research-report(9) (Valyu, 2026-07-23) then gave the exact numbers that
    // confirm the original spec: compounds fixed 8-12wk minimum (for Tandem's typical
    // program lengths, that IS the whole program); the first-listed/closest-pattern
    // accessory per slot (acc1) rotates ~4-6wk; remaining accessories (acc2/acc3,
    // true isolation) rotate ~2-3wk. Accessories previously walked by rotWeek (a
    // fresh pick every single week) — that was the "random" churn (no cohesion) AND
    // it broke progressive-overload tracking (the BUG-45 phantom-1RM class). Now:
    //   primary/secondary (compound) → the PRIMARY BLOCK index (D15 as amended
    //       2026-08-05, EPIC-033 Step 4b — see primaryBlockStarts above). Keyed on
    //       the WEEK, not the phase, because the 8-12wk cadence is a wall-clock
    //       cadence while `phase` is always 4 scaled themes regardless of T. Returns
    //       0 for every week of any program <= 15 weeks, so behaviour at every length
    //       that shipped before EPIC-033 is bit-identical to the old `block = 0`.
    //   acc1 ("primary accessory")   → rotates ~every other phase (~4-6wk)
    //   acc2/acc3 (isolation)        → rotates every phase (~2-3wk, unchanged)
    const role = slot && slot.role;
    let block;
    if (role === 'primary' || role === 'secondary') block = primaryBlockIndex(rotWeek, weeks);
    // BUG-108b: acc1/acc2/acc3/acc4/core/cardio now walk a fixed wall-clock
    // cadence (ACC1_PHASE_WEEKS / ACC_PHASE_WEEKS, declared above
    // buildDynamicProgram) instead of `rotPhase`, the fixed-4-count phase
    // index that capped rotation depth regardless of program length.
    else if (role === 'acc1') block = Math.floor((rotWeek - 1) / ACC1_PHASE_WEEKS);
    else block = Math.floor((rotWeek - 1) / ACC_PHASE_WEEKS);

    // ── D27 — CONTINUITY ACROSS PROGRAM REGENERATIONS ────────────────────────
    // The defect (measured, 2026-09-03): D15 holds primary/secondary compounds for
    // >=8 weeks, and the code honours that WITHIN one program object — same day_type
    // returned the same lift every time (Kerwin's day3 -> Arnold Press twice, day1 ->
    // Z-Press twice). But `liftHistory` did not exist, so every REGENERATION started
    // from zero knowledge of what the lifter had been training. Across three program
    // instances (wk1 on Jun 3, Jul 1, Aug 4) his day1 lateral-delt slot walked
    // Cable Lateral Raise -> Z-Press -> DB Lateral Raise. Only 17 of 44 tracked
    // lifts ever got a second session, so D11's earned-1RM curve had nothing to
    // measure — progression is structurally impossible on a lift you do once.
    //
    // D15's clock is the LIFTER'S wall-clock, not a program object's lifetime.
    // Rebuilding after 4 weeks resets a cadence the doctrine sets a >=8-week floor on.
    //
    // Deliberately SOFT and deliberately NARROW, in the shape D20 established:
    //   * Reorders only. `pool` is already tier-legal, injury-filtered and
    //     priority-sorted; this cannot empty it and cannot admit an illegal lift.
    //   * primary/secondary ONLY — exactly the roles D15 governs. Accessories are
    //     left alone because D1 rotates them every 2-3 weeks BY DESIGN; applying
    //     continuity there would fight an ACTIVE invariant, not serve it.
    //   * No history supplied => behaviour is bit-identical to before (the caller
    //     is optional, and every existing call site omits it).
    //
    // NOT claimed as an exercise-science finding. research-report(8) is explicitly
    // silent — "the research provides no specific guidance on accessory exercise
    // selection... requires specialized exercise science literature (biomechanics,
    // EMG studies, exercise variation research) beyond the current scope" — and the
    // only place it mentions exercise variation is as a PLATEAU-BREAKING tool, never
    // a default. So this rule is grounded in D15 + D11, which are already ACTIVE,
    // and NOT in an invented claim that repeating a lift builds more muscle.
    if ((role === 'primary' || role === 'secondary') && liftHistory) {
      const seen = pool.filter(e => (liftHistory[e.name] | 0) > 0);
      if (seen.length) {
        // Most-trained wins; ties break by the pool's existing priority order, so
        // the choice stays deterministic and explainable.
        const rank = new Map(pool.map((e, i) => [e.name, i]));
        seen.sort((x, y) => ((liftHistory[y.name] | 0) - (liftHistory[x.name] | 0))
                         || (rank.get(x.name) - rank.get(y.name)));
        return seen[0];
      }
    }
    return pool[((block % pool.length) + pool.length) % pool.length];
  };

  // Starting weight comes from seedWeight() — the one declared owner, near the top of
  // this file. The NSCA matrix and the generic per-equipment formula used to be inlined
  // here, which is how three other call sites ended up with their own divergent copies.
  // (`const m = isFemale ? 0.55 : 1.0` also lived here and was read by nothing.)
  const baseW = (e) => seedWeight(e, { sex, dbCap });

  const makeEx = (entry, idSuffix, overrides={}) => {
    if (!entry) return null;
    // EPIC-8a: advanced tier appends a coaching-cue STRING to compound lifts
    // only (no RPE calculation/storage — annotation only).
    const cues = (exp === 'advanced' && entry.category === 'compound')
      ? [...(entry.cues || []), ADVANCED_RPE_CUE]
      : (entry.cues || []);
    return {
      id: idSuffix,
      name: entry.name,
      badge: entry.category==='compound'?'compound':'isolation',
      sets: overrides.sets ?? (entry.category==='compound'?4:3),
      w: baseW(entry),
      r: defaultPrescription(entry),   // one home — see defaultPrescription() above (D25)
      // No `rest`. Same rule as the one-off's mk(): a generated exercise does not
      // author a rest window — PHASES resolves it at render, keyed by goal + phase.
      compound: entry.category==='compound',
      isCore: entry.category==='core',
      cardioOnly: entry.category==='cardio',
      // GEN-fix: carry movement-type metadata through to the logging layer.
      // unit 'sec' = timed hold (Plank/Side Plank) — r becomes seconds, not reps.
      unit: entry.unit || 'reps',
      equipment: entry.equipment || null,
      why: entry.why||'',
      cues,
      ...overrides
    };
  };

  // SECOND-EXPOSURE (2026-11-17, audit) — why the two upper days each carry an `acc4`.
  // MEASURED before this change, 5 goals x 5 day-counts x 2 sexes, week 1, intermediate, full gym:
  // chest was trained as a primary mover ONE day a week at 2, 3, 4 and 5 days in every goal, and
  // lats one day a week at 3, 4 and 5. applyGoalVolume() must still reach the weekly MEV floor
  // (D6b), so with one chest day it had nowhere to put the sets except the same lift: Bench
  // Press at 6 sets, the D35 per-exercise ceiling, on a week-1 intermediate Build Muscle program.
  // SHOULD: D35 — a volume floor is met by SPREADING across exercises, never by stacking one
  //   lift; research-report (8).pdf Section 1 — higher frequency "distributes this volume across
  //   more sessions, reducing per-session fatigue while maintaining weekly stimulus" [4]; Notion
  //   Programming Architecture Reference Part 2 — "Upper body can handle 2x/week frequency".
  // COULD: (a) repurpose acc3 instead of adding a slot — measured WORSE: lifts above 6 sets went
  //   24 -> 40, because it removed a delt exposure the volume pass then had to stack elsewhere;
  //   (b) a lat ISOLATION on Day 1 — measured no effect: the bank has 3 lat isolations and none
  //   survived the slot's filters, so lats stayed at once a week; (c) rebuild the 4-day week as
  //   Push / Pull / Legs / Full (the Notion men's example) — not done here: it moves lower body to
  //   one dedicated day and rewrites every wrapper (ppl/build5/build2/build6) in one change.
  // DID: Day 1 gains a lat compound, Day 3 gains a pec isolation. Measured after: chest and lats
  //   are each trained 2 days a week at 3, 4 and 5 days; Build Muscle 4-day Bench Press 6 -> 4
  //   sets; lifts at exactly 6 sets 38 -> 22 of the matrix. Upper days go from 7 to 8 exercises at
  //   about the same total sets (26 -> 27), because the volume pass now spreads instead of stacks.
  // NOT fixed, said plainly: 2-day programs still stack (chest once a week, up to 10 sets on one
  //   lift), hamstrings are still once a week at 2 and 3 days, and the count of lifts ABOVE 6
  //   sets is unchanged at 24. Those need their own change.
  // Day templates: each defines what to populate
  const TEMPLATES = [
    { key:'day1', label:'Day 1 · Upper Push', color:'var(--red)',
      rationale:'Horizontal push emphasis — chest, shoulders, triceps. Accessories keep the antagonist shoulder healthy.',
      slots:[
        {role:'primary',   groups:['pec_major','pec'],                         cat:'compound'},
        {role:'secondary', groups:['anterior_delt','lateral_delt'],             cat:'compound'},
        {role:'acc1',      groups:['pec_major','pec'],                          cat:'isolation'},
        {role:'acc2',      groups:['tricep'],                                   cat:'isolation'},
        {role:'acc3',      groups:['posterior_delt','lateral_delt'],            cat:'isolation'},
        {role:'acc4',      groups:['lat_dorsi'],                                cat:'compound'},   // second weekly back exposure — see SECOND-EXPOSURE note above TEMPLATES
      ], cardioGroups:['full_body','glute_max'] },
    { key:'day2', label:'Day 2 · Lower Hinge', color:'var(--amber)',
      rationale:'Hip hinge pattern — glutes, hamstrings, posterior chain. Calf and hip abductor accessories.',
      slots:[
        {role:'primary',   groups:['hamstring','glute_max'],                    cat:'compound'},
        {role:'secondary', groups:['glute_max','quad'],                         cat:'compound'},
        {role:'acc1',      groups:['glute_max','glute_medius','glute_minimus'], cat:'isolation'},
        {role:'acc2',      groups:['hamstring'],                                cat:'isolation'},
        {role:'acc3',      groups:['gastrocnemius','soleus','calf'],            cat:'isolation'},
      ], cardioGroups:['full_body','glute_max'] },
    { key:'day3', label:'Day 3 · Upper Pull', color:'var(--blue)',
      rationale:'Vertical and horizontal pull emphasis — back, biceps. Rear delt accessory balances the press.',
      slots:[
        {role:'primary',   groups:['lat_dorsi'],                                cat:'compound'},
        {role:'secondary', groups:['lat_dorsi','rhomboid'],                     cat:'compound'},
        {role:'acc1',      groups:['bicep'],                                    cat:'isolation'},
        {role:'acc2',      groups:['posterior_delt','rhomboid'],                cat:'isolation'},
        {role:'acc3',      groups:['lateral_delt'],                             cat:'isolation'},
        {role:'acc4',      groups:['pec_major','pec'],                          cat:'isolation'},  // second weekly chest exposure
      ], cardioGroups:['lat_dorsi','quad','glute_max'] },
    { key:'day4', label:'Day 4 · Lower Quad', color:'var(--purple,#a78bfa)',
      rationale:'Squat pattern emphasis — quads, glutes. Isolation finishers for quad and glute medius.',
      slots:[
        {role:'primary',   groups:['quad'],                                     cat:'compound'},
        {role:'secondary', groups:['glute_max','hamstring'],                    cat:'compound'},
        {role:'acc1',      groups:['quad_rectus_femoris','quad_vastus'],        cat:'isolation'},
        {role:'acc2',      groups:['glute_max','glute_medius'],                 cat:'isolation'},
        {role:'acc3',      groups:['gastrocnemius','calf'],                     cat:'isolation'},
      ], cardioGroups:['quad','glute_max','hamstring'] },
  ];

  // EMPHASIS PROGRAM (2026-11-17). Kerwin: "If I pick a lower-body-focused workout, then I
  // should have upper body, of course, but the majority ... should be focused on executing
  // workouts that activate muscles in my legs ... primarily focusing on legs would be the
  // basis of the program. Not that one extra lift is a lazy way out."
  // MEASURED before this: emphasis only filtered each slot's candidate pool. Upper Body and
  // Lower Body moved zero sets and swapped zero exercises; the others swapped at most one lift
  // a week. A 4-day Build Muscle week was 45% leg lifts whatever was chosen.
  // HOW: on every day that is NOT already the emphasised area, slots are re-pointed at the
  // emphasised area — three of five (secondary, acc1, acc2) for the two lower-type emphases,
  // two of five (acc1, acc2) for the three upper-type ones; see the note in the table. The day keeps its own
  // primary compound, its acc3 and its Balance Block, which is what lets every other muscle
  // still reach its weekly floor (D6b) — measured, not assumed; see emphasis-program-smoke.
  // REJECTED, measured: also re-pointing acc3. Leg share rose 73% -> 82% but the volume pass
  // then had one chest lift left to hold the floor and stacked Bench Press to 11 sets (D35).
  // NO SOURCE gives a number for how much an emphasis should shift (Notion, DOCTRINE.md and
  // research-report (8).pdf are all silent). "Three of five slots on the other days" is an
  // ENGINEERING_DEFAULT chosen because it is the largest shift that kept every floor.
  const EMPHASIS_PROGRAM = {
    // The borrowed compound is quad/glute, not hamstring: with 'hamstring' in the list the
    // first build put a hinge on all four days (Deadlift, Good Morning, Romanian Deadlift,
    // Stiff-Leg Deadlift) and one squat in the whole week.
    lower_body: { own:['day2','day4'], note:'Lower-body focus: this day keeps its main upper lift and gives the rest to leg work.', slots:{
      secondary:{groups:['quad','glute_max'],                                   cat:'compound'},
      acc1:     {groups:['hamstring','glute_max','glute_medius'],               cat:'isolation'},
      acc2:     {groups:['quad_rectus_femoris','quad_vastus','gastrocnemius','calf'], cat:'isolation'} } },
    glute_focused: { own:['day2'], note:'Glute focus: this day keeps its main lift and gives the rest to glute work.', slots:{
      secondary:{groups:['glute_max'],                                          cat:'compound'},
      acc1:     {groups:['glute_max','glute_medius','glute_minimus'],           cat:'isolation'},
      acc2:     {groups:['glute_medius','glute_minimus','hamstring'],           cat:'isolation'} } },
    // Upper-type emphases re-point TWO slots (acc1, acc2), not three. Re-pointing `secondary`
    // as well was measured first: it left each leg day one leg compound, and the volume pass
    // stacked it to hold the leg floors (Barbell Deadlift 7, Back Squat 6; under Back Heavy,
    // Bench Press 8 and Cable Lateral Raise 10 once the push day lost its second press).
    upper_body: { own:['day1','day3'], note:'Upper-body focus: both leg compounds stay; the accessory work today is upper body.', slots:{
      acc1:     {groups:['pec_major','pec','lat_dorsi','rhomboid'],            cat:'isolation'},
      acc2:     {groups:['lateral_delt','posterior_delt','bicep','tricep'],     cat:'isolation'} } },
    back_heavy: { own:['day3'], note:'Back focus: this day keeps its compounds; the accessory work today is back.', slots:{
      acc1:     {groups:['lat_dorsi','rhomboid'],                               cat:'isolation'},
      acc2:     {groups:['posterior_delt','rhomboid','lower_trap'],             cat:'isolation'} } },
    push_heavy: { own:['day1'], note:'Push focus: this day keeps its compounds; the accessory work today is chest, shoulders and triceps.', slots:{
      acc1:     {groups:['pec_major','pec'],                                    cat:'isolation'},
      acc2:     {groups:['tricep','anterior_delt','lateral_delt'],              cat:'isolation'} } },
  };
  // 3 days and up only. MEASURED at 2 days: the two full-body days are assembled from fixed
  // positions of these base days, and the rewrite left front delts below the weekly floor
  // (5.5 of 10) in four goals and added a lift above 6 sets in Strength. A 2-day emphasis
  // therefore still only filters candidate pools, as before — said plainly, it is close to a
  // no-op there, and that is an open gap, not a decision that 2-day users need no emphasis.
  // opts.noEmphasisRewrite: getProgram()'s floor guard asks for the pool-filter-only build
  // (the pre-2026-11-17 behaviour, and what 2-day programs get) to compare against — see
  // EMPHASIS FLOOR GUARD in getProgram.
  const emphasisProgram = (days >= 3 && !(opts && opts.noEmphasisRewrite) && EMPHASIS_PROGRAM[emphasis]) || null;
  const dayTemplates = TEMPLATES.map(t => (!emphasisProgram || emphasisProgram.own.includes(t.key)) ? t
    // The day's LABEL is left alone on purpose: muscleGroupFromLabel() parses label text for
    // recovery-gap logic (BUG-73, BUG-114). The rationale line is display-only, so the honest
    // description of a re-pointed day goes there.
    : { ...t, rationale: emphasisProgram.note, slots: t.slots.map(sl => emphasisProgram.slots[sl.role] ? { role: sl.role, borrowed: true, ...emphasisProgram.slots[sl.role] } : sl) });

  // GEN-fix (Bug 39aca37f…71a0): core muscle groups every day's Core Block
  // draws from. groupsMatch's prefix rule ('oblique' → oblique_external /
  // oblique_internal) covers all 10 EXERCISE_BANK core entries.
  const CORE_GROUPS = ['rectus_abdominis','transverse_abdominis','oblique',
    'quadratus_lumborum','erector_spinae'];

  // Check we have at least one compound per day template
  const usable = TEMPLATES.every(t =>
    bank({groups:t.slots[0].groups, cat:'compound'}).length > 0);
  if (!usable) return null;

  const used = new Set();

  // Shoulders + Arms day — bank-driven (consumed only by the 5-day split via
  // build5). Built after the 4 base days so it reuses the same `used` set and
  // therefore avoids duplicating Day-1 push / Day-4 upper picks. Roles: the delt
  // compound is 'primary' (rotates per phase); the rest are accessories (weekly).
  const SHOULDER_TEMPLATE = {
    key:'day3', label:'Day 3 · Shoulders + Arms', color:'var(--teal,#38d9c0)',
    rationale:'Dedicated delt and arm session. Fresh shoulders after Day 1 push.',
    shoulderSlots:[
      {role:'primary', groups:['anterior_delt','lateral_delt'], cat:'compound'},
      {role:'acc1',    groups:['lateral_delt'],                 cat:'isolation'},
      {role:'acc2',    groups:['posterior_delt','rhomboid'],    cat:'isolation'},
    ],
    armSlots:[
      {role:'acc3',    groups:['tricep'],                       cat:'isolation'},
      {role:'acc4',    groups:['bicep'],                        cat:'isolation'},
    ],
    cardioGroups:['full_body','glute_max'],
  };

  // The accessory a short session / beginner tier drops (D28, EPIC-8a/8b): the LAST
  // acc slot whose target groups include no MAJOR_MUSCLE_GROUP_TOKENS muscle; acc3
  // if every accessory targets a major group. Computed from the template's own slot
  // groups, so it holds for every template/day-count, not a per-day patch.
  const droppableAccessory = (slots) => {
    const acc = slots.filter(x => /^acc\d$/.test(x.role));
    const isMajor = (g) => MAJOR_MUSCLE_GROUP_TOKENS.some(t => g === t || g.startsWith(t + '_'));
    const minor = acc.filter(x => !(x.groups || []).some(isMajor));
    return (minor.length ? minor[minor.length - 1] : acc.find(x => x.role === 'acc3') || acc[acc.length - 1] || {}).role;
  };

  try {
    const SECOND_EXPOSURE_ROLE = 'acc4';
    // TRIM TO FIT (2026-11-17, Kerwin: "Trim to fit"). D28's ONE drop generalised to N: the
    // order is D28's — the accessory that trains no major group first, then the remaining
    // isolation accessories (minor-group before major-group, later slots before earlier), the
    // second-exposure isolation last. Compounds are never dropped (D28 / D3). baseDrops is the
    // pre-existing beginner / short-session drop, byte-identical when extraAccessoryDrops is 0.
    // getProgram()'s TRIM TO FIT loop chooses extraAccessoryDrops and owns the floor checks.
    const isMajorGroup = (g) => MAJOR_MUSCLE_GROUP_TOKENS.some(t => g === t || g.startsWith(t + '_'));
    const accessoryDropOrder = (slots) => {
      const first = droppableAccessory(slots);
      const iso = slots.filter(x => /^acc\d$/.test(x.role) && x.role !== SECOND_EXPOSURE_ROLE && x.role !== first && x.cat === 'isolation').reverse();
      const minor = iso.filter(x => !(x.groups || []).some(isMajorGroup));
      const major = iso.filter(x => (x.groups || []).some(isMajorGroup));
      const tail = slots.filter(x => x.role === SECOND_EXPOSURE_ROLE && x.cat === 'isolation');
      const order = [first, ...minor.map(x => x.role), ...major.map(x => x.role), ...tail.map(x => x.role)].filter(Boolean);
      // An emphasis-borrowed slot is what the user CHOSE the program to be built around (measured:
      // in plain D28 order a 60-minute trim dropped the borrowed acc1/acc2 and the emphasised area
      // gained nothing), so droppedRoles() keeps borrowed slots out of every trim drop.
      const borrowed = new Set(slots.filter(x => x.borrowed).map(x => x.role));
      return { first: order[0], rest: [...order.slice(1).filter(r => !borrowed.has(r)), ...order.slice(1).filter(r => borrowed.has(r))] };
    };
    const baseDrops = (exp === 'beginner' || isShortSession) ? 1 : 0;
    const extraDrops = (opts && Number.isFinite(opts.extraAccessoryDrops)) ? Math.max(0, opts.extraAccessoryDrops) : 0;
    // baseDrops keeps D28's own pick (byte-identical to before). Trim drops beyond it come from
    // the rest of the order with borrowed slots last; when there is no base drop, D28's pick is
    // still first UNLESS it is a borrowed slot, which then moves to the back with the others.
    const droppedRoles = (slots) => {
      const { first, rest } = accessoryDropOrder(slots);
      const isBorrowed = (r) => slots.some(x => x.role === r && x.borrowed);
      // Trim drops never touch a borrowed slot: measured, once a day's own accessories ran out the
      // trim took the borrowed ones and the emphasised area gained nothing (strength Upper Body).
      const own = [first, ...rest].filter(r => r && !isBorrowed(r));
      const seq = baseDrops ? [first, ...own.filter(r => r !== first)] : own;
      return new Set(seq.filter(Boolean).slice(0, baseDrops + extraDrops));
    };
    const dayPicks = dayTemplates.map(tmpl => {
      const exs = {};
      // D30 (BUG-151) — patterns already claimed by a compound pick earlier in
      // THIS SESSION (one template day). Deliberately reset per tmpl, not
      // shared across TEMPLATES like `used` above: D30 says "one session," and
      // a session here is one day object. KNOWN, DISCLOSED GAP (see D30's
      // DOCTRINE.md row): a day-count wrapper downstream (e.g. a 3-day split
      // merging TEMPLATES.day2 + day4 into one physical session) can still
      // recombine two independently-generated days that each individually
      // satisfy D30 into a merged session that does not — this comparator
      // cannot see across that merge, only within one tmpl's own slots.
      const usedPatterns = new Set();
      tmpl.slots.forEach(s => {
        if (s.role === SECOND_EXPOSURE_ROLE || s.borrowed) return; // filled in pass 2, below
        // EPIC-8a: beginner tier drops the Accessory Block's 3rd exercise slot
        // (2 accessories instead of 3) — skip selection entirely so acc3's
        // exercise stays available (excl:[...used]) for other days.
        // EPIC-8b: a short session (<SHORT_SESSION_MAX_MINUTES) does the same —
        // 2 accessory slots survive (acc1+acc2), which applySupersets() then
        // pairs into exactly ONE superset block for transform/fat_burn (the
        // Epic's "1 superset finisher") or leaves as a small plain Accessory
        // Block for build_muscle (D5: build_muscle never supersets — an honest
        // consequence of existing doctrine, not a gap).
        // Kerwin 2026-09-23 ("sessions under 45 — prioritize maximizing major muscle
        // groups"): the slot dropped is the accessory that trains NO major muscle
        // group (arms, calves) — not blindly acc3, which on upper/pull days is the
        // delt slot and left lateral delts under MEV (BUG-122 D6d, 88 cells). acc3
        // only when every accessory trains a major group.
        if (droppedRoles(tmpl.slots).has(s.role)) return;
        const cands = bank({groups:s.groups, cat:s.cat, excl:[...used], usedPatterns});
        const chosen = pick(cands, s, tmpl);
        if (chosen) {
          used.add(chosen.name);
          exs[s.role] = chosen;
          if (chosen.category === 'compound') {
            const p = movementPatternOf(chosen);
            if (p) usedPatterns.add(p);
          }
        }
      });
      return { exs, usedPatterns };
    });
    // Pass 2 — second-exposure slots, only AFTER every day's own lifts are chosen. Picking
    // them in day order (the first draft) let Day 1's extra back lift take the row Day 3's
    // PRIMARY slot would have chosen, and because accessories rotate, Day 3's primary then
    // changed mid-block: D15 went red on every 2-day program. A borrowed exposure never gets
    // to displace or destabilise the lifts that own a day.
    const gainsSecondExposure = !(exp === 'beginner' || isShortSession);
    dayTemplates.forEach((tmpl, ti) => {
      const { exs, usedPatterns } = dayPicks[ti];
      // Emphasis-borrowed slots first, for the same reason: picked in day order, the pull
      // day's borrowed squat took Barbell Back Squat and the quad day's own primary became
      // Front Squat. A day's own lifts are settled before anything is lent to another day.
      // The beginner / short-session drop (EPIC-8a, D28) applies to a borrowed slot exactly
      // as it would have in pass 1.
      const dropped = droppedRoles(tmpl.slots);
      tmpl.slots.filter(s => s.borrowed && !dropped.has(s.role)).forEach(s => {
        const cands = bank({groups:s.groups, cat:s.cat, excl:[...used], usedPatterns});
        const chosen = pick(cands, s, tmpl);
        if (chosen) { used.add(chosen.name); exs[s.role] = chosen; if (chosen.category === 'compound') { const pat = movementPatternOf(chosen); if (pat) usedPatterns.add(pat); } }
      });
      // Beginner and short sessions already SHED a slot (EPIC-8a / D28); they do not gain one.
      tmpl.slots.filter(s => gainsSecondExposure && s.role === SECOND_EXPOSURE_ROLE && !dropped.has(s.role)).forEach(s => {
        const cands = bank({groups:s.groups, cat:s.cat, excl:[...used], usedPatterns});
        const chosen = pick(cands, s, tmpl);
        if (chosen) { used.add(chosen.name); exs[s.role] = chosen; }
      });
    });
    const result = dayTemplates.map((tmpl, ti) => {
      const { exs } = dayPicks[ti];
      // GEN-fix: if every group-matched cardio candidate is excluded, allow
      // reuse rather than silently dropping the finisher (cardio repeats
      // across days are fine — Zone 2 is a modality, not a lift).
      // BUG (Kerwin, 2026-09-13, live report — "I've seen a lot of elliptical
      // lately, wtf is that about?"): this used to take cardioPool[0] directly.
      // bank()'s sort has no oneRmFactor to rank cardio on, so it falls through
      // to alphabetical — meaning index 0 was the SAME exercise every single
      // week, every phase, for a given tier/group (verified by running
      // getProgram() across 12 weeks: 100% Elliptical for full_gym/hotel_gym,
      // 100% High Knees for home). Every other non-primary category (core,
      // acc2/acc3 isolation) already rotates through pick()'s existing
      // block=Math.floor((week-1)/ACC_PHASE_WEEKS) path (D15's ~2-3wk cadence,
      // ACTIVE — BUG-108b 2026-09-17 rekeyed this from the fixed-4-count
      // `rotPhase` to a fixed wall-clock cadence so depth scales with T; see
      // ACC_PHASE_WEEKS above buildDynamicProgram) — cardio was the one
      // category that bypassed it. Fix: route cardio through the same pick(),
      // same cadence, no new rule invented.
      const cardioPool = bank({groups:tmpl.cardioGroups, cat:'cardio', excl:[...used]});
      const cardioCands = cardioPool.length ? cardioPool : bank({groups:tmpl.cardioGroups, cat:'cardio'});
      const cardioEx = pick(cardioCands, {role:'cardio'}, tmpl);

      const compExs = [exs.primary, exs.secondary].filter(Boolean)
        .map((e,i) => makeEx(e, tmpl.key+'-c'+i));
      const accExs = ['acc1','acc2','acc3'].map((k,i) => exs[k]
        ? makeEx(exs[k], tmpl.key+'-a'+i, {sets:3}) : null).filter(Boolean);

      // GEN-fix (Bug 39aca37f…71a0): every generated training day carries a
      // Core Block — mirrors the hand-authored layouts (2 core movements,
      // 3 sets, 30-sec rest). Falls back to reuse if the bank pool exhausts
      // (home tier has only 7 core entries for 8+ slots).
      const dayCore = new Set();
      const coreExs = ['core1','core2'].map((role,i) => {
        const cands = bank({groups:CORE_GROUPS, cat:'core', excl:[...used]});
        const pool = cands.length ? cands
          : bank({groups:CORE_GROUPS, cat:'core'}).filter(e => !dayCore.has(e.name));
        const chosen = pick(pool, {role}, tmpl);
        if (!chosen) return null;
        used.add(chosen.name); dayCore.add(chosen.name);
        return makeEx(chosen, tmpl.key+'-k'+i, {sets:3});
      }).filter(Boolean);

      const blocks = [];
      if (compExs.length) blocks.push({label:'Compound Block', exs:compExs});
      // The second-exposure lift gets its OWN block, directly after the Compound Block. It
      // was first appended to the Accessory Block, which broke three things the gates caught:
      // a compound row landed after isolations (validate:programs R3, multi-joint before
      // single-joint), applySupersets() paired a heavy row with a lateral raise, and a short
      // session's accessory count fell by two instead of D28's one. In its own block none of
      // those rules is touched: the Compound Block (D15), the Accessory Block (D28) and the
      // superset pairs are exactly what they were.
      const balExs = exs[SECOND_EXPOSURE_ROLE] ? [makeEx(exs[SECOND_EXPOSURE_ROLE], tmpl.key+'-b0', {sets:3})] : [];
      if (balExs.length) blocks.push({label:'Balance Block', exs:balExs});
      if (accExs.length)  blocks.push({label:'Accessory Block', exs:accExs});
      if (coreExs.length) blocks.push({label:'Core Block', exs:coreExs});
      if (cardioEx && !skipFatBurnCardio) blocks.push({label:'Zone 2 · 22 min', cardio:true, exs:[
        makeEx(cardioEx, tmpl.key+'-card', {sets:1, duration:22, cardioOnly:true, unit:'sec', r:1})]});

      // EPIC-8a: drop-set flagging happens once, in getProgram(), AFTER the
      // 2/3/5-day wrappers (build2/ppl/build5) have finished recombining
      // blocks from these base days — several of those wrappers cherry-pick
      // individual exercises into new blocks, so flagging here could tag an
      // exercise that later gets left out of the final day, or (for day1/
      // day3, which the wrappers pass through unchanged) get flagged twice.
      return {key:tmpl.key, label:tmpl.label, color:tmpl.color, rationale:tmpl.rationale, blocks};
    });

    // Build the Shoulders + Arms day and attach it for build5 (5-day split only).
    const sa = SHOULDER_TEMPLATE;
    // D30 (BUG-151) — one Set shared across BOTH fillSlots calls below: shoulder
    // and arm slots are the SAME physical session (one training day), so they
    // must share one usedPatterns scope, not reset per call.
    const saUsedPatterns = new Set();
    const fillSlots = (slots) => slots.map(s => {
      const cands = bank({groups:s.groups, cat:s.cat, excl:[...used], usedPatterns: saUsedPatterns});
      const chosen = pick(cands, s, sa);
      if (chosen) {
        used.add(chosen.name);
        if (chosen.category === 'compound') {
          const p = movementPatternOf(chosen);
          if (p) saUsedPatterns.add(p);
        }
        return makeEx(chosen, sa.key+'-'+s.role, {sets:s.cat==='compound'?4:3});
      }
      return null;
    }).filter(Boolean);
    const shoulderExs = fillSlots(sa.shoulderSlots);
    const armExs = fillSlots(sa.armSlots);
    // GEN-fix: shoulders day is a training day — it gets a Core Block too.
    const saCore = new Set();
    const saCoreExs = ['core1','core2'].map((role,i) => {
      const cands = bank({groups:CORE_GROUPS, cat:'core', excl:[...used]});
      const pool = cands.length ? cands
        : bank({groups:CORE_GROUPS, cat:'core'}).filter(e => !saCore.has(e.name));
      const chosen = pick(pool, {role}, sa);
      if (!chosen) return null;
      used.add(chosen.name); saCore.add(chosen.name);
      return makeEx(chosen, sa.key+'-k'+i, {sets:3});
    }).filter(Boolean);
    // GEN-fix (persona-matrix R7): shoulders day is a training day — it needs
    // a cardio finisher too, same as every other generated day.
    // Same rotation fix as the base-day cardio above — see that comment.
    const saCardioPool = bank({groups:sa.cardioGroups, cat:'cardio', excl:[...used]});
    const saCardioCands = saCardioPool.length ? saCardioPool : bank({groups:sa.cardioGroups, cat:'cardio'});
    const saCardioEx = pick(saCardioCands, {role:'cardio'}, sa);
    const saBlocks = [];
    // Rest numbers removed from all three headings. These were 90/75/30 regardless
    // of goal or phase, while the lines beneath them rendered from PHASES — e.g. a
    // build_muscle week-9 shoulder line reads 150s under a heading claiming 90.
    if (shoulderExs.length) saBlocks.push({label:'Shoulder Block', exs:shoulderExs});
    if (armExs.length)      saBlocks.push({label:'Arms Block', exs:armExs});
    if (saCoreExs.length)   saBlocks.push({label:'Core Block', exs:saCoreExs});
    if (saCardioEx && !skipFatBurnCardio) saBlocks.push({label:'Zone 2 · 22 min', cardio:true, exs:[
      makeEx(saCardioEx, sa.key+'-card', {sets:1, duration:22, cardioOnly:true, unit:'sec', r:1})]});
    if (saBlocks.length) {
      // EPIC-8a: see note above — drop-set flagging is applied once, in
      // getProgram(), after final day-count assembly.
      result.shouldersArmsDay = {key:sa.key, label:sa.label, color:sa.color, rationale:sa.rationale, blocks:saBlocks};
    }

    // BUG-290 — the related-lift picker addRelatedLifts() (getProgram) asks for a muscle a stacked
    // week is short of. Same bank() and pick() as every slot above, so tier, injury filter, emphasis
    // and the accessory rotation cadence all hold; primary-only, isolation-only, and never a lift
    // already in the week (`inWeek`, not `used`: a lift a day-count wrapper dropped is eligible).
    // Non-enumerable: a picker, not a generator decision, so it stays out of anything that walks the
    // result's own keys (program-snapshot serializes enumerable extras like shouldersArmsDay).
    Object.defineProperty(result, 'relatedLift', { enumerable: false, value: (token, inWeek) => {
      const cands = bank({groups:[token], cat:'isolation', excl:[...inWeek], related:true}).filter(e => primaryOnlyMatch(e, [token]));
      const chosen = pick(cands, {role:'acc3'});
      return chosen ? makeEx(chosen, 'related', {sets:3}) : null;
    } });

    return result;
  } catch(err) {
    console.warn('buildDynamicProgram error:', err);
    return null;
  }
}

// ═══════════════════════════════════════════════════════
// GOAL VOLUME — Science-audit Finding 3 + doctrine D6 (v0.5 MEV/MAV/MRV table)
// The v0.5 volume landmarks differ BY GOAL; the engine used to apply identical
// sets to every goal. Sets-per-exercise now scale by goal in the MEV/MRV order
// (Transform/concurrent 12-18 > Build Muscle/hypertrophy 10-15 > Fat Burn/fat-loss
// 8-12). Core/cardio keep their own sets. NOTE (flagged): this delivers goal-
// differentiated volume; per-muscle MEV balancing + the within-block MEV→MRV week
// ramp still ride on the per-length mesocycle work (Finding 3 remainder + Finding 4).
// ═══════════════════════════════════════════════════════
const GOAL_VOLUME = {
  transform:    { compound: 4, isolation: 4 },
  build_muscle: { compound: 4, isolation: 3 },
  fat_burn:     { compound: 3, isolation: 3 },
  // D8 goals (2026-09-24). strength: 5-set compounds (classic 5×5/5×3 shape) target §1's
  // Strength MAV 6-8 sets/muscle/wk with 3-set accessories; isolation stays supportive.
  // maintenance: deliberately the LOWEST counts of any goal — the taxonomy defines it as
  // "lower time cost", and D8 caps its weekly per-muscle volume at MAV (see
  // VOLUME_LANDMARKS.maintenance.mav). The exact counts are an engineering call within
  // those sourced bounds, disclosed like D20's values.
  strength:     { compound: 5, isolation: 3 },
  maintenance:  { compound: 3, isolation: 2 },
};
// D6b + BUG-122 (Kerwin, 2026-09-23, live: "focusing in on the muscle versus the lift
// is the way to go … I want this checked for every muscle … ingrained in the engine").
// GOAL_VOLUME above is each exercise's normal per-goal set count. Sets are then
// allocated per MUSCLE, never per lift:
//   1. Every working exercise starts at its goal's normal count.
//   2. Only a muscle still below its weekly MEV (VOLUME_LANDMARKS) gets more work,
//      one set at a time, spread across ALL of that muscle's lifts in the week —
//      primary lifts first, then whichever lift carries the fewest sets, so the
//      deficit lands across days instead of on the first lift that happens to touch
//      the muscle (the old greedy pass gave Rear Delt Fly the WHOLE week's rhomboid
//      MEV — 10 sets — although Barbell Row/Pendlay Row/Face Pull already covered it).
//   3. No muscle may exceed SESSION_MUSCLE_CEILING fractional sets in one session.
//   4. What the split structurally cannot reach within the ceiling stays below MEV
//      rather than being stacked — surfaced by the doctrine gate, not hidden.
// Weekly credit uses computeMuscleWeeklyVolume()'s exact per-tag accounting (primary
// 1.0 / secondary 0.5, summed under each MAJOR_MUSCLE_GROUP_TOKENS prefix) so the
// engine targets precisely what D6b's gate measures.
//
// Remmert, Pelland, Robinson, Hinson & Zourdos (2025), "Is There Too Much of a Good
// Thing? Meta-Regressions of the Effect of Per-Session Volume on Hypertrophy and
// Strength", SportRxiv preprint (not peer reviewed), §4.6.2 / Table 1: the point of
// undetectable outcome superiority for hypertrophy is ~11 'fractional' sets per muscle
// per session (a set counts 1.0 for a muscle it directly trains, 0.5 indirectly);
// beyond it no additional benefit was detectable. The paper reports no muscle-specific
// difference, so the ceiling binds EVERY tagged muscle, not only the MEV-tracked ones.
const SESSION_MUSCLE_CEILING = 11;

// Per-exercise ceiling (BUG-231). SESSION_MUSCLE_CEILING is necessary but NOT
// sufficient: it binds the MUSCLE, so when a muscle has only one lift training it
// in a session, that single lift absorbs the whole MEV deficit and still passes
// (observed on main: 11 x Push-Up, 10 x Decline Barbell Press, 10 x Band Lateral
// Raise — 1040 of 19780 working lifts above 6 sets across the 1050-combo matrix).
// Three PRIMARY sources bound sets PER EXERCISE PER SESSION at 6:
//   - ACSM position stand, Ratamess, Alvar, Evetoch, Housh, Kibler & Kraemer (2009),
//     "Progression Models in Resistance Training for Healthy Adults", Med Sci Sports
//     Exerc 41:687-708, doi:10.1249/MSS.0b013e3181915670 — "1-3 sets" per exercise for
//     untrained, "3-6 sets" for advanced. 6 is the top of the recommended range.
//   - Krieger (2010), "Single vs. multiple sets of resistance exercise for muscle
//     hypertrophy: a meta-analysis", J Strength Cond Res 24:1150-1159,
//     doi:10.1519/JSC.0b013e3181d4d436 — per-EXERCISE set bins; hypertrophy ES 0.24
//     (1 set) / 0.34 (2-3) / 0.44 (4-6); no meaningful difference between 2-3 and 4-6,
//     i.e. the dose-response has flattened by 4-6 and the meta-analysis measures
//     nothing above 6.
//   - Hackett, Amirthalingam, Mitchell et al. (2018), "Effects of a 12-Week Modified
//     German Volume Training Program on Muscle Strength and Hypertrophy — A Pilot
//     Study", Sports 6(1):7, doi:10.3390/sports6010007 — the only DIRECT test above 6:
//     10 sets vs 5 sets of the same exercise for 12 weeks. "10 sets compared to five
//     sets per resistance exercise over 12 weeks is no more effective for increasing
//     muscle strength and hypertrophy"; concludes "4-6 sets per resistance exercise is
//     advised". Honest limits: pilot, n=12, diet/outside-activity uncontrolled, and
//     lean mass moved in NEITHER arm — it shows no advantage to 10, not harm from 10.
// So 6 is a plateau bound, not a safety bound: nothing cited shows 7+ sets of one lift
// is harmful, only that no source measures a benefit and every source's recommended
// range stops at 6. Set it at the top of the cited range (6), not at Hackett's
// speculated "closer to five" — their own word is "may suggest", and tightening past
// what a source states is the fabrication this file exists to prevent.
// NOT tiered by experience, although ACSM tiers it (1-3 untrained vs 3-6 advanced):
// `experience` is captured at onboarding and consumed by no getProgram call site
// (EPIC-10, unstarted), so a tiered cap has no input to read. Documented gap, not a
// decision — raising the floor case needs EPIC-10 first.
const PER_EXERCISE_SET_CEILING = 6;

const muscleCeilingKey = (tag) =>
  MAJOR_MUSCLE_GROUP_TOKENS.filter(t => tag === t || tag.startsWith(t + '_'))
    .sort((a, b) => b.length - a.length)[0] || tag;

// compoundRef (D28): for a short session, the compound sets of the SAME user's
// full-length program, keyed compoundRefKey(). The Compound Block must be
// byte-identical whatever the duration, so a short session inherits those sets
// rather than resizing its compounds against the shorter accessory block; only
// isolation work is then sized against what the short session actually performs.
const compoundRefKey = (di, e) => `${di}|${e.name}`;
function compoundSetsOf(program) {
  const ref = {};
  (program || []).forEach((day, di) => (day.blocks || []).forEach(b => {
    if (!b.cardio) (b.exs || []).forEach(e => { if (e && e.compound && !e.isCore && !e.cardioOnly) ref[compoundRefKey(di, e)] = e.sets; });
  }));
  return ref;
}

function applyGoalVolume(program, goal, compoundRef) {
  const base = GOAL_VOLUME[goal];
  const landmark = VOLUME_LANDMARKS[goal];
  if (!base || !Array.isArray(program)) return program;
  const byName = {};
  for (const e of Object.values(EXERCISE_BANK || {})) if (e && e.name) byName[e.name] = e;
  const out = program.map(day => ({ ...day, blocks: (day.blocks || []).map(b => b.cardio ? b : ({ ...b, exs: [...(b.exs || [])] })) }));
  const slots = [];
  out.forEach((day, di) => day.blocks.forEach((b, bi) => {
    if (b.cardio) return;
    b.exs.forEach((e, ei) => {
      // D6 FILTER SITE (BUG-95 carve-out, 2026-10-13): core is excluded from goal volume on
      // purpose AND is ungoverned by D10's rep bands. Those bands were written for LOADED
      // resistance work; applying them to core would be an extrapolation with a citation
      // costume (council, endorsed in review). Core reps are a flat DEFAULT_REPS (10) that is
      // UNCITED - not a neutral default - pending Kerwin's per-movement ratification. Core SETS
      // and core VOLUME are likewise ungoverned. See DOCTRINE.md "Core-block carve-out".
      if (!e || e.isCore || e.cardioOnly) return;
      const entry = byName[e.name];
      const prim = entry?.muscleGroups?.primary || [];
      const sec = entry?.muscleGroups?.secondary || [];
      const mevW = {};
      for (const t of MAJOR_MUSCLE_GROUP_TOKENS) {
        const hit = m => m === t || m.startsWith(t + '_');
        const w = prim.filter(hit).length + 0.5 * sec.filter(hit).length;
        if (w > 0) mevW[t] = w;
      }
      const ceilW = {};
      for (const m of sec) { const k = muscleCeilingKey(m); ceilW[k] = Math.max(ceilW[k] || 0, 0.5); }
      for (const m of prim) ceilW[muscleCeilingKey(m)] = 1;
      const refSets = e.compound && compoundRef ? compoundRef[compoundRefKey(di, e)] : undefined;
      slots.push({ di, order: slots.length, bi, ei, compound: !!e.compound, fixed: refSets != null,
        sets: refSets != null ? refSets : (e.compound ? base.compound : base.isolation), mevW, ceilW });
    });
  }));
  if (landmark) {
    // The target muscle may never pass the ceiling in a session. A lift that trains
    // the target DIRECTLY may push its co-primary movers past it (a row set added for
    // lats also lands on rhomboids — past ~11 that is no added benefit, not harm, and
    // withholding it would leave lats under MEV). A lift that trains the target only
    // SECONDARILY may push nothing past it: that is the stacking pattern (Hip Thrust
    // raised for hamstring at 0.5 credit took glutes to 40 sets in one session).
    //
    // Compounds are sized first, seeing every slot at its normal count, so a press
    // is sized knowing the lateral raise beside it; isolation slots then close
    // whatever is still short. With compoundRef the compounds are already fixed.
    const weekly = {}, session = out.map(() => ({}));
    const credit = (s, n) => {
      for (const [t, w] of Object.entries(s.mevW)) weekly[t] = (weekly[t] || 0) + n * w;
      for (const [k, w] of Object.entries(s.ceilW)) session[s.di][k] = (session[s.di][k] || 0) + n * w;
    };
    slots.forEach(s => credit(s, s.sets));
    // fits() is the ONE home for "may this slot take another set" — every raise pass
    // (MEV raise, MAV restore, and canRestore's look-ahead) asks it, so a rule added
    // here binds every goal x muscle x day-count at once rather than being re-stated
    // per loop. The MAV trim pass deliberately does NOT consult it: a ceiling
    // constrains raises, never reductions.
    //
    // `capped` selects which ceiling is in force. PER_EXERCISE_SET_CEILING is a
    // PLATEAU bound, not a safety bound — Krieger/ACSM/Hackett show no measurable
    // benefit above 6 sets of one lift, and none of them shows harm. Falling under
    // D6b's MEV floor is a measured DEFICIT. So where the two conflict the floor
    // wins, which is the precedence this very function already applies to
    // SESSION_MUSCLE_CEILING (see the comment above: "past ~11 that is no added
    // benefit, not harm, and withholding it would leave lats under MEV"). Same
    // conflict shape, same resolution: an unmeasured plateau never costs a measured
    // floor.
    const fits = (s, t, capped = true) => {
      if (capped && s.sets >= PER_EXERCISE_SET_CEILING) return false;
      const direct = (s.mevW[t] || 0) >= 1;
      const target = muscleCeilingKey(t);
      return Object.entries(s.ceilW).every(([k, w]) =>
        (direct && k !== target) || (session[s.di][k] || 0) + w <= SESSION_MUSCLE_CEILING);
    };
    // Two-pass raise (BUG-231). Pass 1 spreads the MEV deficit with the per-exercise
    // cap ON, so the deficit lands on the 3-set fly beside the press instead of
    // taking the press to 7+. Pass 2 re-runs with the cap OFF for whatever is STILL
    // short — the structurally forced residue, where the split has no second lift for
    // that muscle at all (2-day full_gym carries exactly ONE chest slot and ONE
    // shoulder slot for the whole week, so chest MEV 10 is unreachable at <=6
    // sets/lift). Pass 2 is what keeps D6b green; without it 46 cells fall below MEV,
    // which means D6b's green on main was itself purchased by this stacking. It is
    // not a loophole reinstating the bug: pass 1 has already exhausted every
    // alternative slot, so anything pass 2 stacks is exactly the case D33 already
    // records as a known gap, whose real fix is Kerwin's standing ruling — the engine
    // should add a RELATED LIFT (D6d / muscle_tag_rescope), not more sets on the only
    // lift present.
    for (const capped of [true, false]) {
      for (const compound of [true, false]) {
        for (const t of MAJOR_MUSCLE_GROUP_TOKENS) {
          while ((weekly[t] || 0) < landmark.mev) {
            const pool = slots.filter(s => s.compound === compound && !s.fixed && s.mevW[t] && fits(s, t, capped));
            if (!pool.length) break;
            const topW = Math.max(...pool.map(s => Math.min(s.mevW[t], 1)));
            const s = pool.filter(p => Math.min(p.mevW[t], 1) === topW)
              .sort((a, b) => (a.sets - b.sets) || (a.order - b.order))[0];
            s.sets++;
            credit(s, 1);
          }
        }
      }
    }
    // D8 clause 2 — MAV cap. The raise loop above owns the FLOOR; this owns the
    // CEILING, and only for a goal whose source states a closed MAV bound (today:
    // maintenance only — see VOLUME_LANDMARKS' own comment; every other goal's
    // MAV/MRV is an open-ended range, so capping them would be fabrication and
    // `landmark.mav` is absent). Trim isolation before compounds (Maintenance's
    // point is HOLDING strength at lower time cost, so compound work is protected),
    // take from the slot with the most sets first (undo stacking), never below
    // 1 set (a slot is trimmed, never emptied — D18's no-dropped-slot principle),
    // never touching a compoundRef-fixed slot, and never dropping ANY muscle the
    // trimmed lift credits below the goal's own MEV floor UNLESS a clean restore
    // slot exists (the floor and the cap must both hold; D6b gates the floor,
    // D8 clause 2 gates the cap).
    //
    // Why the restore machinery exists (found by running the gate, 3-day split):
    // a multi-sub-tag muscle (quad carries 4 quad_* tags, so one squat set is 4
    // quad credits) blows past the cap while every OTHER muscle its lifts credit
    // sits at exactly MEV — so a naive "never drop a floor" guard can never trim
    // anything and the cap silently fails. The floor and the cap conflict only
    // THROUGH shared slots, so the resolution is: trim the over-cap slot anyway
    // when some OTHER slot can restore the dropped floor without pushing any
    // token over the cap (e.g. trim Squat/Step-Up, restore hamstring via the
    // quad-free Good Morning), then run that restore as a second pass. The
    // restore pass reuses the MEV raise loop's own selection rules plus one
    // extra guard: a restore raise may never push any token past the cap.
    if (landmark.mav) {
      const cleanRaise = (r) => Object.entries(r.mevW).every(([k, w]) => (weekly[k] || 0) + w <= landmark.mav);
      // `fits(r, tok, false)` — the cap is deliberately OFF in this look-ahead, and in
      // the restore pass's second sweep below. Both the MEV floor and maintenance's MAV
      // cap are CITED, closed bounds; PER_EXERCISE_SET_CEILING is an uncited plateau.
      // With the cap ON here, a restore slot already stacked past 6 was rejected, so
      // mevSafe() went false, the trim pool emptied, and the cap silently failed —
      // measured, not reasoned: maintenance 2-day quad sat at 27 sets against a MAV of
      // 15, and 3-day at 21. An uncited plateau must not veto a cited bound, so the
      // look-ahead sees every slot that could restore the floor; the restore pass then
      // still PREFERS an uncapped-free slot by trying capped first.
      const canRestore = (tok, exclude) => slots.some(r => r !== exclude && !r.fixed && r.mevW[tok] && cleanRaise(r) && fits(r, tok, false));
      const mevSafe = (s) => Object.entries(s.mevW).every(([tok, w]) =>
        (weekly[tok] || 0) - w >= landmark.mev || canRestore(tok, s));
      for (const compound of [false, true]) {
        for (const t of MAJOR_MUSCLE_GROUP_TOKENS) {
          while ((weekly[t] || 0) > landmark.mav) {
            const pool = slots.filter(s => s.compound === compound && !s.fixed && s.mevW[t] && s.sets > 1 && mevSafe(s));
            if (!pool.length) break;
            const topW = Math.max(...pool.map(s => Math.min(s.mevW[t], 1)));
            const s = pool.filter(p => Math.min(p.mevW[t], 1) === topW)
              .sort((a, b) => (b.sets - a.sets) || (b.order - a.order))[0];
            s.sets--;
            credit(s, -1);
          }
        }
      }
      // Restore pass — same shape as the MEV raise loop above (including its two-pass
      // cap/no-cap sweep, so a restore lands on a slot still under 6 whenever one
      // exists), restricted to clean raises so restoring one floor can never re-break
      // the cap. Pass 2 is what canRestore() above promised: the look-ahead and the
      // restore must agree about which slots are reachable, or mevSafe() lies.
      for (const capped of [true, false]) {
        for (const compound of [true, false]) {
          for (const t of MAJOR_MUSCLE_GROUP_TOKENS) {
            while ((weekly[t] || 0) < landmark.mev) {
              const pool = slots.filter(s => s.compound === compound && !s.fixed && s.mevW[t] && cleanRaise(s) && fits(s, t, capped));
              if (!pool.length) break;
              const topW = Math.max(...pool.map(s => Math.min(s.mevW[t], 1)));
              const s = pool.filter(p => Math.min(p.mevW[t], 1) === topW)
                .sort((a, b) => (a.sets - b.sets) || (a.order - b.order))[0];
              s.sets++;
              credit(s, 1);
            }
          }
        }
      }
    }
  }
  for (const s of slots) {
    const b = out[s.di].blocks[s.bi];
    b.exs[s.ei] = { ...b.exs[s.ei], sets: s.sets };
  }
  return out;
}

// ═══════════════════════════════════════════════════════
// D6b — per-muscle weekly volume (MEV floor), doctrine D6b
// Exercise Science Research Canonical Reference §1 (Notion
// 399ca37f935b8172acaafc541b703726 — the project's stated single source of truth,
// superseding the v0.5 schema draft's different Part 2 figures where they disagree,
// per that page's own header). MEV is a closed lower bound in the source; MAV/MRV
// are given as open-ended ranges ("20+", "15+", "18+") so only MEV is gated —
// asserting a precise ceiling the source doesn't state would be fabrication.
// ONE exception: maintenance carries a `mav` ceiling, because for that goal the
// source DOES state a closed bound (see its entry below) and D8 clause 2 gates it.
// ═══════════════════════════════════════════════════════
const VOLUME_LANDMARKS = {
  build_muscle: { mev: 10 }, // Hypertrophy: MEV 10 sets/muscle/wk (MAV 12-15, MRV 20+ — documented, not gated)
  fat_burn:     { mev: 8 },  // Fat Loss: MEV 8 (MAV 10-12, MRV 15+ — documented, not gated)
  transform:    { mev: 10 }, // Concurrent: MEV 10-12, low end taken conservatively (MAV 12-16, MRV 18+ — documented, not gated)
  strength:     { mev: 4 },  // Strength: MEV 4-6, low end conservatively (MAV 6-8, MRV 10-12 — closed ranges in §1, documented; not gated for this goal)
  // §1 has NO Maintenance row — its MAV column is itself headed "MAV (Maintenance)",
  // so Maintenance maps onto the Hypertrophy row: MEV 10 floor, MAV 12-15 → cap 15.
  // The NUMBERS are the source's; the row MAPPING is an engineering call (disclosed —
  // Kerwin can override). mav is gated by doctrine D8 clause 2 (SCIENCE_DEFAULT).
  maintenance:  { mev: 10, mav: 15 },
};
// The muscle groups the day templates actually target directly (both engines'
// compound slots), derived from FOCUS_SLOTS itself rather than a second hand-typed
// list that could drift — TEMPLATES (buildDynamicProgram's local copy) and
// FOCUS_SLOTS encode the same day-split design (D19's own assumption), so their
// compound-slot muscle groups are the same set.
const MAJOR_MUSCLE_GROUP_TOKENS = [...new Set(
  Object.values(FOCUS_SLOTS).flatMap(slots =>
    slots.filter(s => s[2] === 'compound').flatMap(s => [s[0], s[1]].filter(Boolean)))
)];
// Kerwin's ruling, 2026-09-14 (BUG-105/FINDING-4), live: "I feel like secondary
// [mover] volume should count towards the muscle's MEV. Is that muscle not worked
// out just because it's secondary? I feel like that would be contradictory."
// Fractional credit sourced per CLAUDE.md's external-corroboration escalation (the
// internal sources above are silent on a specific fraction): Renaissance
// Periodization's own published direct/indirect volume convention, corroborated
// across multiple reputable training-volume sources — a set counts 1.0 toward its
// PRIMARY-tagged muscle(s) and 0.5 toward each SECONDARY/synergist-tagged muscle.
// RP's own MEV/MRV numbers are calibrated assuming this half-credit accounting, so
// full credit would double-count and zero credit (the pre-2026-09-14 state)
// undercounts — exactly Kerwin's objection. Scoped to compound/isolation exercises
// (core/cardio excluded — these landmarks govern hypertrophy-target muscle volume,
// not the app's separate Core Block treatment). Kept top-level, dependent on
// nothing but its arguments, so scripts/doctrine.mjs's vm sandbox can call it
// directly — ONE function, consumed by D6b's assertion AND (per "one rule, one
// home") the Synergy-Aware Exercise Selection Epic's Phase 1 ledger, not two
// competing implementations.
// costsFloorOrSpread(candidate, reference, goal) — true when the candidate build leaves a major
// muscle below the goal's weekly MEV that the reference meets (D6b), or carries more lifts above
// PER_EXERCISE_SET_CEILING than it (D35). Read by getProgram's EMPHASIS FLOOR GUARD and TRIM TO FIT.
// SESSION TIME ESTIMATE — the one home (2026-11-17). Schoenfeld et al. 2019, Med Sci Sports
// Exerc (PMC6303131, read in full): 1 s concentric : 2 s eccentric = 3 s per rep, ~120 s between
// exercises; the sets x (reps x 3 s) + rest model reproduces their measured 13/40/68-min
// sessions within ~3 min (docs/research-2026-11-17-session-length-zone2-d32.md). Rest between
// sets: ex.authoredRest (supersets), else the phase's restComp / restAcc. A superset round is
// both lifts' work plus ONE rest. Cardio counts its own duration in minutes. `phase` defaults
// to the goal's SLOWEST phase (max rest, max reps), so a program fitted with it fits every phase.
const SECONDS_PER_REP = 3;              // Schoenfeld 2019 — one study; flagged as its only source
const SECONDS_BETWEEN_EXERCISES = 120;  // Schoenfeld 2019 protocol
function slowestPhase(goal) {
  const ph = PHASES[goal] || PHASES.build_muscle;
  return { restComp: Math.max(...ph.map(p => p.restComp)), restAcc: Math.max(...ph.map(p => p.restAcc)),
    reps: Math.max(...ph.flatMap(p => String(p.reps).split('·').map(Number))) };
}
function estimateSessionMinutes(day, goal, phase) {
  const ph = phase || slowestPhase(goal);
  const defReps = Number(ph.reps) || Math.max(...String(ph.reps || '10').split('·').map(Number));
  const work = (e) => (e.sets || 0) * (Number(e.r) || defReps) * SECONDS_PER_REP;
  const rest = (e) => e.authoredRest ?? (e.compound ? ph.restComp : ph.restAcc);
  let sec = 0, items = 0;
  for (const b of (day && day.blocks) || []) {
    const exs = (b.exs || []).filter(Boolean);
    if (!exs.length) continue;
    if (b.cardio) { for (const e of exs) { sec += (Number(e.duration) || 0) * 60; items++; } continue; }
    if (b.superset) {
      const rounds = Math.max(...exs.map(e => e.sets || 0));
      sec += exs.reduce((n, e) => n + work(e), 0) + Math.max(0, rounds - 1) * Math.max(...exs.map(rest));
      items++; continue;
    }
    for (const e of exs) { sec += work(e) + Math.max(0, (e.sets || 0) - 1) * rest(e); items++; }
  }
  return Math.round((sec + Math.max(0, items - 1) * SECONDS_BETWEEN_EXERCISES) / 60);
}
// ── RELATED LIFT (BUG-290, 2026-12-06, Kerwin ruling "2. B": keep the spread, and no muscle drops
// below its floor) — D35 "a weekly floor is met by SPREADING across exercises, never by stacking
// one lift", and the standing D33/D6d ruling that where a week has too few lifts for a muscle "the
// engine should add a RELATED LIFT, not more sets on the one lift present".
// THE DEFECT, measured: the day-count wrappers (build2's Full Body A/B above all) keep only some
// of the base days' accessories, so a 2-day week carried ONE lateral_delt-primary lift (the
// overhead press) and applyGoalVolume()'s uncapped pass stacked it to 8-10 sets, on every tier;
// and a rotation week that moves the push day's acc3 to a rear-delt lift leaves the same hole on
// 3-5 days when an injury filter has removed the press. The first fix (claude/keen-lovelace-o32fk3)
// added ONE named slot in build2; trim-to-fit then made a different choice in 30/60-minute
// sessions and 6 combos lost hamstring MEV, so it was held. This pass is the mechanism instead:
// it runs on the FINAL week (after every wrapper, any day count) and is measured with the SAME
// volume pass that would stack, so "does this need a related lift" is never re-derived by hand.
// RULE: while the volume pass would leave a lift above PER_EXERCISE_SET_CEILING, try one related
// isolation for each suspect muscle (a primary muscle of a stacked lift, or a major muscle below
// MEV), chosen by the generator's own bank()/pick() (tier, injury filter, emphasis, rotation —
// relatedLift below) from lifts NOT already in the week. Keep the one that leaves the fewest
// stacked lifts (then the least volume still carried only by stacking), and only if it puts no
// major muscle below MEV that was at it, nor past a cited MAV cap (D8) that was under it; a PAIR
// when no single lift qualifies. It goes into the Accessory Block (a new one if the trim emptied
// it) of a day that already trains that body region (upper/lower), the day giving the muscle the
// least credit (spread across sessions, D35). A week with no stack is untouched.
// NOT done here, said plainly: a muscle below MEV with NO stacked lift (D6d's cells) is left
// alone — that is D6d's PENDING row, not D35's, and adding lifts there would lengthen short
// sessions the user chose; and a candidate is never a compound (D3 ordering stays as built).
function addRelatedLifts(program, goal, compoundRef, relatedLift, seed = [], log = null, reference = null) {
  const lm = VOLUME_LANDMARKS[goal];
  if (!Array.isArray(program) || typeof relatedLift !== 'function' || !lm || !lm.mev) return program;
  const byName = {};
  for (const e of Object.values(EXERCISE_BANK)) if (e && e.name) byName[e.name] = e;
  const weightOf = (name, t) => {
    const g = byName[name]?.muscleGroups || {};
    const hit = m => m === t || m.startsWith(t + '_');
    return (g.primary || []).filter(hit).length + 0.5 * (g.secondary || []).filter(hit).length;
  };
  const working = (blocks) => (blocks || []).filter(b => !b.cardio).flatMap(b => b.exs || []).filter(e => e && !e.isCore && !e.cardioOnly);
  const lifts = (p) => p.flatMap(d => working(d.blocks));
  const score = (p, applied = false) => {
    const ls = lifts(applied ? p : applyGoalVolume(p, goal, compoundRef));
    const weekly = {}, capped = {};
    for (const e of ls) for (const t of MAJOR_MUSCLE_GROUP_TOKENS) {
      const w = weightOf(e.name, t);
      weekly[t] = (weekly[t] || 0) + e.sets * w;
      capped[t] = (capped[t] || 0) + Math.min(e.sets, PER_EXERCISE_SET_CEILING) * w;
    }
    // shortfall: how far each muscle would sit under MEV if no lift went past the cap — the volume
    // the week still carries only BY stacking. Two muscles can lean on one stacked lift (a deadlift
    // held at 7 for hamstring AND glutes), so relieving one of them leaves the stack in place but
    // still moves that muscle's volume onto a second lift; this is what lets the pass see that step.
    return { stacked: ls.filter(e => e.sets > PER_EXERCISE_SET_CEILING),
      below: new Set(MAJOR_MUSCLE_GROUP_TOKENS.filter(t => weekly[t] < lm.mev)),
      overMav: new Set(lm.mav ? MAJOR_MUSCLE_GROUP_TOKENS.filter(t => weekly[t] > lm.mav) : []),
      shortfall: MAJOR_MUSCLE_GROUP_TOKENS.reduce((n, t) => n + Math.max(0, lm.mev - (capped[t] || 0)), 0) };
  };
  const regionOf = (name) => ['upper_body', 'lower_body'].find(r => (byName[name]?.emphasis || []).includes(r)) || null;
  const place = (p, ex, t) => {
    const region = regionOf(ex.name);
    let best = -1, bestKey = null;
    p.forEach((d, di) => {
      const ls = working(d.blocks);
      if (region && !ls.some(e => regionOf(e.name) === region)) return;
      const key = [ls.reduce((n, e) => n + (e.sets || 0) * weightOf(e.name, t), 0), ls.length, di];
      if (!bestKey || key[0] < bestKey[0] || (key[0] === bestKey[0] && key[1] < bestKey[1])) { best = di; bestKey = key; }
    });
    return best;
  };
  // Appended to the day's Accessory Block; a day whose accessories were all trimmed gets a new one,
  // placed before its Core Block / finisher (measured: a 60-minute 4-day week had no Accessory Block
  // left on either upper day, and its incline press stayed at 8 sets for want of a place to spread).
  const withLift = (p, di, ex) => p.map((d, i) => {
    if (i !== di) return d;
    const lift = { ...ex, id: `${d.key}-r${working(d.blocks).filter(e => /-r\d+$/.test(e.id || '')).length}` };
    if (d.blocks.some(b => b.label === 'Accessory Block'))
      return { ...d, blocks: d.blocks.map(b => b.label !== 'Accessory Block' ? b : ({ ...b, exs: [...b.exs, lift] })) };
    const at = d.blocks.findIndex(b => b.cardio || /core/i.test(b.label || ''));
    const blocks = [...d.blocks];
    blocks.splice(at < 0 ? blocks.length : at, 0, { label: 'Accessory Block', exs: [lift] });
    return { ...d, blocks };
  });
  // `reference` (short sessions only, see buildFinal): the volume-applied pass-free build. Every
  // major muscle it holds at MEV is a floor this pass must keep (`keep`), even with no stack left.
  const keep = reference ? MAJOR_MUSCLE_GROUP_TOKENS.filter(t => !score(reference, true).below.has(t)) : [];
  const missed = (x) => keep.filter(t => x.below.has(t)).length;
  let cur = program;
  // A short session (compoundRef set) inherits the full-length session's compound sets (D28 x D33),
  // and those sets were sized WITH the full session's related lifts. Measured without this: the
  // press was fixed at 5 sets, nothing was left to stack, and 30-minute weeks fell below MEV.
  // So the short session first takes a related lift for every muscle the full session took one for.
  for (const t of seed) {
    const ex = relatedLift(t, new Set(lifts(cur).map(e => e.name)));
    const di = ex ? place(cur, ex, t) : -1;
    if (di >= 0) { cur = withLift(cur, di, ex); if (log) log.push(t); }
  }
  // One related lift per suspect muscle, scored by the volume pass itself.
  const expand = (p, sp) => MAJOR_MUSCLE_GROUP_TOKENS
    .filter(t => sp.below.has(t) || sp.stacked.some(e => weightOf(e.name, t) >= 1))
    .map(t => { const ex = relatedLift(t, new Set(lifts(p).map(e => e.name))); const di = ex ? place(p, ex, t) : -1;
      if (di < 0) return null; const cand = withLift(p, di, ex); return { cand, s: score(cand), ts: [t] }; })
    .filter(Boolean);
  const better = (a, b) => missed(a) < missed(b) || (missed(a) === missed(b)
    && (a.stacked.length < b.stacked.length || (a.stacked.length === b.stacked.length && a.shortfall < b.shortfall)));
  let s = score(cur);
  for (let n = 0; n < MAJOR_MUSCLE_GROUP_TOKENS.length && (s.stacked.length || missed(s)); n++) {
    // D8: for a goal with a cited MAV cap (maintenance) a related lift may not push a muscle past it
    // either (measured: a hamstring curl let a maintenance 2-day squat rise to 6 sets, quad 27 of 15).
    const ok = (x) => better(x.s, s) && [...x.s.below].every(k => s.below.has(k)) && [...x.s.overMav].every(k => s.overMav.has(k));
    const pickBest = (xs) => xs.filter(ok).reduce((b, x) => (!b || better(x.s, b.s)) ? x : b, null);
    const singles = expand(cur, s);
    // Two muscles can need two lifts at once: a maintenance hip thrust held at 11 for hamstring
    // AND glutes is relieved by a hamstring curl only if a glute isolation comes with it (measured:
    // the curl alone dropped glutes under MEV and was refused). So when no single lift qualifies,
    // try each pair; the pair is held to exactly the same test.
    const best = pickBest(singles)
      || pickBest(singles.flatMap(a => expand(a.cand, a.s).map(b => ({ ...b, ts: [...a.ts, ...b.ts] }))));
    if (!best) break;
    cur = best.cand; s = best.s;
    if (log) log.push(...best.ts);
  }
  return cur;
}
function costsFloorOrSpread(a, b, goal) {
  const lm = VOLUME_LANDMARKS[goal] || VOLUME_LANDMARKS.build_muscle;
  const below = (p) => { const g = {}; for (const [k, v] of Object.entries(computeMuscleWeeklyVolume(p, EXERCISE_BANK))) { const key = muscleCeilingKey(k); g[key] = (g[key] || 0) + v; }
    return new Set(Object.keys(g).filter(k => MAJOR_MUSCLE_GROUP_TOKENS.includes(k) && g[k] < lm.mev)); };
  const over = (p) => p.flatMap(d => (d.blocks || []).filter(x => !x.cardio).flatMap(x => x.exs || [])).filter(e => e.sets > PER_EXERCISE_SET_CEILING).length;
  const bb = below(b);
  return [...below(a)].some(k => !bb.has(k)) || over(a) > over(b);
}
function computeMuscleWeeklyVolume(days, bank) {
  const byName = {};
  for (const e of Object.values(bank || {})) if (e && e.name) byName[e.name] = e;
  const totals = {};
  for (const day of days || []) {
    for (const block of day.blocks || []) {
      if (block.cardio) continue;
      for (const ex of block.exs || []) {
        if (!ex || ex.isCore || ex.cardioOnly) continue;
        const entry = byName[ex.name];
        if (!entry) continue;
        const sets = Number(ex.sets) || 0;
        for (const m of entry.muscleGroups.primary || []) totals[m] = (totals[m] || 0) + sets;
        for (const m of entry.muscleGroups.secondary || []) totals[m] = (totals[m] || 0) + sets * 0.5;
      }
    }
  }
  return totals;
}

// ═══════════════════════════════════════════════════════
// DELOADS — Periodization spec Part B + doctrine D4
// Every mesocycle ends in a deload (every 4-6 wk, block-final): volume cut ~50%,
// load held. Recovery IS the stimulus that week. deloadWeeks() encodes the Part B
// per-length table (4-12 wk); applyDeload() reduces sets + tags the day so the
// render layer can show a deload banner. Applied to EVERY getProgram path.
// ═══════════════════════════════════════════════════════
const DELOAD_TABLE = { 4:[4], 5:[5], 6:[6], 7:[7], 8:[4,8], 9:[5,9], 10:[5,10], 11:[5,10], 12:[4,8,12] };
// Lengths 13-24 (onboarding accepts 4-24; tandem.html ob-weeks min=4 max=24) are NOT in the
// spec Part B table — Parts D-H are unrecoverable and NEVER cited. So the fallback is derived
// from D4's cadence principle instead: split T into k = floor(T/4) blocks of 4-6 weeks and
// deload each block's final week, remainder front-loaded (longer blocks first).
// This is not invented: it REPRODUCES the Part B table verbatim for T = 4,5,6,7,8,9,10,12
// (including the non-obvious 9→[5,9] and 10→[5,10]), diverging only at T=11 — the one length
// D14 already documents as the exception. So DELOAD_TABLE stays authoritative and is consulted
// first; the derivation only governs the range the spec never covered.
// The old fallback (`for w=4; w<T; w+=4` then add T) produced back-to-back deloads at
// T=13 [4,8,12,13], T=17 [4,8,12,16,17], T=21 [4,8,12,16,20,21] — a 1-week gap, violating D4's
// "every 4-6 weeks" lower bound. (EPIC-033 F2.)
function deloadWeeks(weeks) {
  const T = Number(weeks) || 12;
  if (DELOAD_TABLE[T]) return new Set(DELOAD_TABLE[T]);
  const k = Math.floor(T / 4);
  if (k < 1) return new Set([T]);                  // sub-4wk: one block → deload the final week
  const base = Math.floor(T / k), rem = T % k;     // block lengths ∈ [4,6], remainder front-loaded
  const s = new Set();
  let w = 0;
  for (let i = 0; i < k; i++) { w += base + (i < rem ? 1 : 0); s.add(w); }
  return s;
}

// ═══════════════════════════════════════════════════════
// PRIMARY-COMPOUND BLOCKS — doctrine D15 (amended 2026-08-05, EPIC-033 Step 4b)
// Notion: D15 amendment page 3b3ca37f935b8100bba6c1ebb2c9ddf8
// ═══════════════════════════════════════════════════════
// D15 used to read "primary compounds are FIXED for the whole program", and pick()
// implemented that literally (block = 0, forever). That sentence was written when
// onboarding capped at 12 weeks, and its own citation is narrower than the sentence:
// Spec Part A records "compounds fixed 8-12wk MINIMUM, which for a <=12wk Tandem
// program IS the whole program." Onboarding now accepts 4-24 (EPIC-033 F1), so at
// T > 12 "whole program" stopped being a restatement of the 8-12wk figure and became
// an extrapolation past it — a 24-week program ran ONE squat variation for 24 weeks.
// Kerwin's ruling 2026-08-05: "Primaries refresh every 8-12wk."
//
// FLAGGED, not laundered: 8-12wk is a FLOOR in every source that states it (RP's own
// guidance is performance-triggered — "if you are still hitting PRs on the exercise
// ... don't change it" — not calendar-triggered). No source supplies a CEILING. The
// ceiling is Kerwin's product ruling. Where floor and ceiling conflict, floor wins.
//
// The partition is therefore derived from two rules already in force, with no free
// parameters: (1) D1 — selection refreshes only at a MESOCYCLE boundary, so a primary
// block is a whole number of mesocycles and starts the week after a deload week;
// (2) the D15 floor — a primary block is never shorter than MIN_PRIMARY_BLOCK weeks.
// Greedy: close the block at the first mesocycle boundary where the block is already
// >=8wk AND >=8wk would still remain; absorb a short tail rather than ship it.
//
// Consequences (verified by running, see the doctrine gate):
//   T <= 15 -> exactly ONE block. No partition into two >=8wk blocks exists at 13/14/15
//              (9+4, 10+4, 10+5), so "fixed for the whole program" is now DERIVED for
//              every length that shipped before EPIC-033. Nothing changes at T <= 12.
//   T 16-24 -> two or three blocks, each 8-12wk, EXCEPT T=23 -> 10+13: its mesocycles
//              are 5,5,5,4,4 and no cut yields two blocks both in [8,12]; cutting again
//              would ship a 4-week primary block, below the cited floor. Documented
//              overshoot, and the gate asserts it is the ONLY one in 4-24.
const MIN_PRIMARY_BLOCK = 8;
function primaryBlockStarts(weeks) {
  const T = Math.max(1, Number(weeks) || 12);
  const boundaries = [...deloadWeeks(T)].sort((a, b) => a - b).filter(w => w < T).map(w => w + 1);
  const starts = [1];
  let blockStart = 1;
  for (const s of boundaries) {
    const done = s - blockStart;   // weeks already spent in the open block
    const left = T - s + 1;        // weeks that would remain if we cut here
    if (done >= MIN_PRIMARY_BLOCK && left >= MIN_PRIMARY_BLOCK) { starts.push(s); blockStart = s; }
  }
  return starts;
}
function primaryBlockIndex(week, weeks) {
  const w = Math.max(1, Number(week) || 1);
  const starts = primaryBlockStarts(weeks);
  let i = 0;
  while (i + 1 < starts.length && starts[i + 1] <= w) i++;
  return i;
}

// A REALIZATION week is the special case of a deload that also happens to be the
// program's very last week — there's no next block to recover into, so a light
// recovery week wastes the one chance to let the lifter express/test the strength
// the cycle actually built. Instead: same reduced volume as a deload, but HIGH
// intensity + LOW reps (a genuine top single/triple/five), not a light week.
// Kerwin, 2026-07-23: "Why would week 12 of a build muscle plan be a deload, instead
// of an all out max week?" — the spec's Part B already named this exact pattern for
// the 11wk program ("Wk11 peak/test week, top singles/triples") but never extended
// it to the other 8 lengths, all of which currently end their ENTIRE program on a
// deload (4,5,6,7,8,9,10,12 — everything except 11, which was never a deload week
// at all and needs no change here). This generalizes that already-approved concept.
function realizationWeek(weeks) {
  const T = Number(weeks) || 12;
  const dw = [...deloadWeeks(T)];
  if (!dw.length) return null;
  const last = Math.max(...dw);
  return last === T ? T : null;
}
// ── SUPERSETS — Periodization spec Part C + 5-Goal Taxonomy + doctrine D5 ───────
// Per goal, per the taxonomy + science: supersets pair NON-primary work for time
// efficiency + metabolic demand, and NEVER touch the primary compound block.
//   transform → antagonist supersets, 60s rest (recomp: strength + metabolic)
//   fat_burn  → circuit-style supersets, 30s rest (high-rep, EPOC — its DEFINITION)
//   build_muscle → none by default (optional on accessories; not required, and
//                  changing it would reshuffle in-flight programs).
//   strength / maintenance → deliberately ABSENT (2026-09-24, D8 promoted ACTIVE).
//                  D8 clause 1 (SAFETY) forbids supersets on strength primary lifts;
//                  absence from this table means applySupersets() no-ops for the whole
//                  goal, which satisfies it structurally. D5's converse check and D8's
//                  own assertion in scripts/doctrine.mjs both verify this stays true.
// Applied as a uniform post-process so it covers EVERY day-count path identically.
// Each "Accessory Block" splits into paired "Superset A/B" blocks that the render
// layer's coach-tip recognizes ("perform both back-to-back"). Odd leftover stays a
// plain accessory. Returns NEW objects — no mutation of shared bases.
const SUPERSET_CFG = { transform: { rest: 60 }, fat_burn: { rest: 30 } };
function pairIntoSupersets(exs, rest) {
  const out = [];
  let g = 0;
  for (let i = 0; i < exs.length; i += 2) {
    const pair = exs.slice(i, i + 2);
    if (pair.length === 2) {
      const letter = String.fromCharCode(65 + g++);
      // authoredRest, not rest. This is the ONE deviation from PHASES the sources
      // actually license: the 5-Goal Taxonomy makes rest length part of what a
      // superset IS ("circuit-style, short rest" defines Fat Burn; "antagonist
      // pairing, moderate rest" defines Transform), so pairing two lifts without
      // shortening the rest is not a superset, it is just two lifts.
      // `rest` alone was invisible — the render layer reads only authoredRest — so
      // a fat_burn superset labelled "Rest 30 sec" was rendering its lines at 45s,
      // silently erasing the very property that made it a fat_burn superset.
      // `rest` is kept alongside for the authored-template shape, which carries both.
      out.push({ label: `Superset ${letter} · Rest ${rest} sec`, superset: true, exs: pair.map(e => ({ ...e, supersetGroup: letter, rest, authoredRest: rest })) });
    } else {
      out.push({ label: 'Accessory Block', exs: pair.map(e => ({ ...e })) });
    }
  }
  return out;
}
// honorAuthoredRest — promotes a HAND-AUTHORED `rest` into the render layer's only
// override channel. Scoped deliberately to the static emergency-fallback base and to
// the seeded-template path, never to generated days: on those two paths a human wrote
// the number AND wrote the matching block heading ("Compound Block · Rest 75 sec"), so
// discarding it made the heading false. Generated days have no author and no heading
// number, so they resolve from PHASES and must stay that way.
function honorAuthoredRest(program) {
  if (!Array.isArray(program)) return program;
  return program.map(day => ({ ...day, blocks: (day.blocks || []).map(b => ({
    ...b, exs: (b.exs || []).map(e => e && e.rest != null && e.authoredRest == null
      ? { ...e, authoredRest: e.rest } : e),
  })) }));
}
function applySupersets(program, goal) {
  const cfg = SUPERSET_CFG[goal];
  if (!cfg || !Array.isArray(program)) return program;
  return program.map(day => {
    const blocks = [];
    for (const b of (day.blocks || [])) {
      if (b.cardio || !/accessor/i.test(b.label || '') || (b.exs || []).length < 2) { blocks.push(b); continue; }
      blocks.push(...pairIntoSupersets(b.exs, cfg.rest));
    }
    return { ...day, blocks };
  });
}
function applyDeload(program, rotation, weeks) {
  const wk = rotation && Number(rotation.week);
  if (!Array.isArray(program) || !wk || !deloadWeeks(weeks).has(wk)) return program;
  const isRealization = wk === realizationWeek(weeks);
  // Return NEW objects — never mutate the shared static bases.
  return program.map(day => ({
    ...day,
    deload: !isRealization,
    realization: isRealization,
    label: /deload|realization/i.test(day.label || '') ? day.label : `${day.label} · ${isRealization ? 'Realization' : 'Deload'}`,
    rationale: (isRealization
      ? `Realization week — this is what the last block built. Fewer sets, but push for a real top single/triple/five near your max. `
      : `Deload week — volume cut ~50%, load held. Recovery is the training stimulus this week; do not chase new PRs. `
    ) + (day.rationale || ''),
    blocks: (day.blocks || []).map(b => b.cardio ? b : ({
      ...b,
      exs: (b.exs || []).map(e => ({ ...e, sets: Math.max(2, Math.ceil((e.sets || 3) / 2)), deload: !isRealization, realization: isRealization })),
    })),
  }));
}

// ═══════════════════════════════════════════════════════
// EPIC-031 — AUTHORED PROGRAM MATERIALIZER
// materializeTemplate(tpl, week) → same day-array shape getProgram() emits, so
// the entire render layer (buildDayHTML, tabs, logging, PRs) works unchanged.
// `tpl` is the seed/DB shape: { template:{...}, blocks:[{week_start..week_end,
// rep_scheme_by_week, technique_by_week, days:[{day_order,label,exercises:[...]}]}] }.
// Doctrine: SAFETY invariants are guaranteed upstream by the D16 gate + DB
// trigger (compound-first ordering, slug integrity, technique placement).
// The remaining two SAFETY invariants — injury filter and equipment tier —
// CANNOT be guaranteed upstream, because they depend on the user, not the
// template. They are enforced here, by applySafetyFilter() below. Before
// 2026-08-04 they were enforced nowhere on this path (BUG-59): an adopted
// program handed the user whatever the author wrote, regardless of their
// injuries or the equipment they actually have. 360 of 504 seed×week×tier×
// injury combos leaked a contraindicated lift. scripts/authored-safety-smoke.mjs
// is the permanent guard; it is a `npm run verify` check and it fails hard.
// SCIENCE_DEFAULT deload/realization shape (D4/D14) still applies here via
// applyDeload — authored programs share the global deload calendar unless a
// future science_overrides key says otherwise (none of the seeds override it).
// Techniques (rest_pause / drop_set / cardioacceleration) surface as ex.technique
// ONLY on weeks the block schedules them — the render layer shows them as
// coached instructions. Weights are light defaults; the render layer overrides
// from PRs/calibration exactly as it does for generated days.
//
// EXPERIENCE TIER (integration decision, 2026-07-31, porting EPIC-031 onto a
// main that had since gained EPIC-8a): authored programs deliberately do NOT
// receive the advanced-tier flagDropSet() injection. flagAdvanced() is applied
// inside getProgram()'s generated return path only; this function returns
// straight through applyDeload and never reaches it. That is intended, not an
// oversight. flagDropSet targets blocks matching /accessory|arms/i and authored
// blocks are phase-named ("Phase 2 — Build"), so it would no-op regardless; more
// importantly, the seeds already schedule their own techniques per week and run
// clean on deload weeks. Injecting an extra drop set would overwrite the
// author's deliberate D4/D14 deload shape that this materializer exists to
// preserve. Experience level still governs the generated engine unchanged.
// ═══════════════════════════════════════════════════════
const TEMPLATE_DAY_COLORS = ['var(--red)', 'var(--blue)', 'var(--amber)', 'var(--teal,#38d9c0)', 'var(--purple,#a78bfa)', 'var(--orange)'];

// authoredSlotFor(bank, tier, injuryBlocked, injuries) → { entry, substitutedFrom } | null
//   SAFETY resolution for ONE authored exercise slot (BUG-59). Returns the bank
//   entry to actually use, which may not be the one the author wrote.
//
//   SUBSTITUTE-FIRST, DROP AS FALLBACK (Kerwin's call, 2026-08-04). An authored
//   program is an expert's expression, not a bag of lifts: D15 marks some lifts
//   `constant_across_program` precisely because they anchor progression for all
//   12 weeks. Dropping one of those breaks the spine the program is built on, so
//   we try to keep the SLOT filled with a legal equivalent first, and only drop
//   when the bank offers nothing legal. Dropping is the generated path's
//   behaviour (pruneInjuries), so it remains the floor, never the first move.
//
//   An unknown slug (not in EXERCISE_BANK) is passed through untouched — slug
//   integrity is D16's job and failing it here would mask that gate.
function authoredSlotFor(bank, tier, injuries, injuryBlocked) {
  if (!bank || !bank.name) return { entry: bank, substitutedFrom: null }; // unknown slug — D16's problem
  const tierOrder = ['home', 'hotel_gym', 'full_gym'];
  const reqIdx = tierOrder.indexOf(tier || 'full_gym');
  const legal = (e) =>
    e && e.name &&
    !injuryBlocked(e.name) &&
    tierOrder.indexOf(e.tier) <= reqIdx;

  if (legal(bank)) return { entry: bank, substitutedFrom: null };

  // 1st choice: getExerciseSubstitutes — screens on category, shared primary
  // muscle group, tier AND injuries. Reuse, don't reimplement.
  const subs = getExerciseSubstitutes(bank.name, tier, injuries, 5) || [];
  const sameCategory = subs.find(legal);
  if (sameCategory) return { entry: sameCategory, substitutedFrom: bank.name };

  // 2nd choice: same muscle, ANY category. Measured, not assumed — at `home`
  // tier the bank has no compound sharing Barbell Overhead Press's delt
  // primaries, so a same-category search returns nothing and the program's
  // D15 anchor for that day would be dropped entirely. Band Lateral Raise
  // still trains the muscle the author was targeting and keeps the slot (and
  // the day's shape) intact. Relaxing category beats losing the anchor.
  const primary = (bank.muscleGroups && bank.muscleGroups.primary) || [];
  if (primary.length) {
    const wider = Object.values(EXERCISE_BANK).filter(e =>
      e.name !== bank.name && legal(e) &&
      ((e.muscleGroups && e.muscleGroups.primary) || []).some(g => primary.includes(g)));
    if (wider.length) return { entry: wider[0], substitutedFrom: bank.name };
  }

  // Nothing legal trains this muscle at this tier — drop, as the generated
  // path's pruneInjuries would.
  return null;
}

function materializeTemplate(tpl, week, opts) {
  if (!tpl || !tpl.template || !Array.isArray(tpl.blocks) || !tpl.blocks.length) return null;
  const T = Number(tpl.template.duration_weeks) || 12;
  const wk = Math.min(Math.max(Number(week) || 1, 1), T);
  const block = tpl.blocks.find(b => wk >= b.week_start && wk <= b.week_end) || tpl.blocks[tpl.blocks.length - 1];
  const weekInBlock = wk - block.week_start + 1;
  const twRaw = (block.technique_by_week || {})[weekInBlock];
  const blockTech = twRaw && twRaw !== 'none' ? twRaw : null;
  // Third copy of the starting-weight table, now routed to the one owner. This one took
  // an equipment STRING, so it could not see the exercise's name or oneRmFactor even in
  // principle — an adopted authored program prescribed a woman the male barbell default.

  // SAFETY (BUG-59). Defaults are deliberately unrestricted: a caller with no
  // user config gets the author's program verbatim, which is what the offline
  // seed round-trip tooling wants. The real call site (getActiveProgram) MUST
  // pass both, and authored-safety-smoke.mjs is what enforces that it does.
  const tier = (opts && opts.tier) || 'full_gym';
  const injuries = (opts && opts.injuries) || '';
  const injuryBlocked = makeInjuryBlocked(injuries);
  // BUG-201: experience is an ANNOTATION input here, same as the generated engine —
  // the advanced compound cue only. Drop-sets stay off on purpose (see the 2026-07-31
  // note above). Omitted experience normalizes to intermediate: no cue, author verbatim.
  const exp = normalizeExperience(opts && opts.experience);

  const days = (block.days || []).slice().sort((a, b) => a.day_order - b.day_order).map((d, di) => {
    const exs = (d.exercises || []).slice().sort((a, b) => a.ex_order - b.ex_order).map(ex => {
      const authored = EXERCISE_BANK[ex.slug] || {};
      const slot = authoredSlotFor(authored, tier, injuries, injuryBlocked);
      if (!slot) return null;               // nothing legal exists — drop the slot
      const bank = slot.entry || {};
      // Authored role decides this normally. But a cross-category substitute
      // (compound → isolation, when no legal compound exists at the user's
      // tier) must not keep wearing a "compound" badge — the card would be
      // telling the user something untrue about the lift in front of them.
      const compound = slot.substitutedFrom && bank.category
        ? bank.category === 'compound'
        : (ex.role === 'primary_compound' || ex.role === 'secondary_compound');
      // Prefill target = bottom of the authored range (guaranteed-rep floor);
      // the full range renders via ex.repRange.
      const low = parseInt(String(ex.reps || '').match(/\d+/)?.[0] || '10', 10);
      return {
        id: `tpl-d${d.day_order}-e${ex.ex_order}`,
        name: bank.name || ex.slug,
        badge: compound ? 'compound' : 'isolation',
        sets: ex.sets, r: low, repRange: String(ex.reps || low),
        w: seedWeight(bank, { sex: opts && opts.sex, dbCap: opts && opts.maxDb }),
        rest: ex.rest, authoredRest: ex.rest,
        compound, isCore: ex.role === 'core',
        unit: bank.unit || 'reps', equipment: bank.equipment || null,
        why: bank.why || '',
        cues: (exp === 'advanced' && compound) ? [...(bank.cues || []), ADVANCED_RPE_CUE] : (bank.cues || []),
        // Technique lands only if BOTH the exercise carries it AND this week of
        // the block schedules it (weeks 4/8/12 run clean by authoring rule).
        technique: blockTech && ex.technique ? ex.technique : null,
        constant: ex.constant_across_program === true,
        // Never swap an expert's lift silently — the render layer surfaces this
        // as a coach note so the user knows what changed and why.
        substitutedFrom: slot.substitutedFrom,
      };
    }).filter(Boolean);
    return {
      key: `day${d.day_order}`,
      label: `Day ${d.day_order} · ${d.label}`,
      color: TEMPLATE_DAY_COLORS[di % TEMPLATE_DAY_COLORS.length],
      rationale: `${tpl.template.name} — ${block.name} (wks ${block.week_start}–${block.week_end}). `
        + ((block.rep_scheme_by_week || {})[weekInBlock] || ''),
      // BUG-204: `authored`, `templateSlug` (day) and `role` (exercise) were emitted here and
      // read by nothing in tandem.html, programs.js, scripts/ or supabase/functions; the
      // render path keys an adopted program off cfg.programSource, not off the day.
      blocks: [{ label: block.name, exs }],
    };
  });
  // D4/D14: global deload/realization calendar applies to authored programs too.
  return applyDeload(days, { week: wk }, T);
}

function getProgram(goal, days, weeks, sex, equipment, emphasis, injuries, maxDb, rotation, experience, liftHistory, durationMinutes, weight, targetWeight, decisionOnly) {
  const tier  = equipment || 'full_gym';
  const focus = emphasis  || 'balanced';

  const isFemale = isFemaleSex(sex);
  const fat = goal === 'fat_burn';
  const muscle = goal === 'build_muscle';
  const transform = goal === 'transform';

  // D32 (EPIC-8c) — weight-delta cardio scaling for fat_burn. Programming Architecture
  // Reference (Notion 37aca37f935b811b90c7c880631c66a8, Part 2): "Men's fat burn note:
  // Cardio is supplementary to resistance training. Zone 2 finishers are optional unless
  // weight delta > 20 lbs." / "Women's fat burn note: Cardio is more structurally
  // integrated than in men's programs. Zone 2 finishers 3-4x/week." — no delta condition
  // for women, so women's cardio is never gated by delta. `weightDeltaLbs` is null when
  // either input is missing/non-finite (e.g. no goal weight on file) — deliberately NOT
  // treated as "delta is 0 lb", since that would silently strip an every-day block the
  // app has always shown for users who simply haven't entered a goal weight yet. See
  // buildDynamicProgram for where this actually gates the block. Numbered D32, not D29:
  // D29/D30 are reserved by the merged muscle-tag-vocabulary branch's D31 row (see
  // DOCTRINE.md D31 for that collision's own account).
  // DIRECTION (2026-11-17). This was Math.abs(weight - targetWeight), which threw the sign
  // away: a man on fat_burn whose target is 25 lb ABOVE his weight was treated as having 25 lb
  // to LOSE and given the required finisher. The cited note is a fat-loss note, so the delta is
  // pounds to lose; a gain target is zero pounds to lose. llm-council 2026-11-17 (5 advisors,
  // 3 reviewers): unanimous that the behaviour is wrong; the doctrine row is corrected with it.
  // Deliberately NOT built on the same verdict: a cardio change for users who are GAINING on
  // other goals (the <=2/week interference finding is not about gaining, and "minimal
  // interference at <=2" does not show harm above 2), the 10-20 lb and <10 lb tiers (uncited,
  // from a superseded epic), and any link between direction and load progression (no source).
  const weightDeltaLbs = (Number.isFinite(weight) && Number.isFinite(targetWeight)) ? Math.max(0, weight - targetWeight) : null;

  // Per-day program definitions
  const programs = {
    fat_burn: {
      4: [
        { key:'day1', label:'Day 1 · Upper Circuit', color:'var(--red)', rationale:'Upper body circuit. Minimal rest keeps heart rate elevated. Compound first, isolation finishers, cardio to close.',
          blocks:[
            {label:'Compound Block · Rest 60 sec', exs:[
              {id:'fb-bench',  name:'Low Incline Barbell Press', badge:'compound', sets:4, w:115, r:15, rest:60, compound:true,
               why:'Incline press at higher reps with short rest creates significant metabolic demand while hitting chest, anterior delt, and triceps simultaneously.',
               cues:['Retract scapulae before unracking. Hold throughout.','Bar diagonal in hand — not in the palm. Protect that grip.','Controlled 2-sec eccentric on every rep.']},
              {id:'fb-press',  name:'Arnold Press', badge:'compound', sets:3, w:25, r:15, rest:60, compound:true,
               why:'Full delt recruitment in one movement. The rotation hits all three heads — critical for shoulder development at higher reps.',
               cues:['Start palms facing you. Rotate outward as you press.','Elbows slightly in front of torso — not flared behind.','Keep core braced. No lumbar arch.']},
            ]},
            {label:'Accessory Block · Rest 45 sec', exs:[
              {id:'fb-fly',    name:'Cable Low-to-High Fly', badge:'isolation', sets:3, w:25, r:15, rest:45, compound:false,
               why:'Constant cable tension through the arc hits sternal pec with no slack at the top. Higher reps here add volume without joint stress.',
               cues:['Slight forward lean, soft elbow bend throughout.','Think elbows together — not hands.','2-sec squeeze at the top.']},
              {id:'fb-lat',    name:'Cable Lateral Raise', badge:'isolation', sets:3, w:15, r:20, rest:45, compound:false,
               why:'High rep lateral raises with short rest create maximum lateral delt pump and burn. The V-taper muscle — never skip these.',
               cues:['Lead with elbow. Pinky slightly higher than thumb.','Stop at shoulder height. Above = trap, not delt.','4-sec negative. This is where it grows.']},
              {id:'fb-push',   name:'Tricep Rope Pushdown', badge:'isolation', sets:3, w:55, r:15, rest:45, compound:false,
               why:'High-rep pushdowns with short rest create a significant metabolic demand on the tricep and elevate heart rate for the cardio finisher.',
               cues:['15° forward hinge. Removes shoulder from the movement.','Full extension at bottom. Squeeze 1 full second.','Drop 30% on final set, continue to failure.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'fb-mon-db',   name:'Dead Bug', badge:'core', sets:3, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'McGill-approved anti-rotation movement. Forces the core to resist spinal extension while contralateral limbs move — exactly what the core does during every compound lift.',
               cues:['Lie on back. Arms straight to ceiling, knees at 90° above hips.','Slowly lower opposite arm and leg toward floor. Lower back STAYS pressed to floor.','Return and switch. 10 per side = 1 set. Do not rush.']},
              {id:'fb-mon-rc',   name:'Reverse Crunch', badge:'core', sets:3, w:0, r:15, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Targets the rectus abdominis through hip flexion rather than spinal flexion.',
               cues:['Lie flat. Bring knees to 90°.','Curl hips off the floor using the abs — not momentum.','Lower slowly. 3-sec eccentric. Do not let feet touch ground between reps.']},
            ]},
            {label:'Cardio Finisher · 25 min', cardio:true, exs:[
              {id:'fb-cardio1', name:'Incline Treadmill — Zone 2', badge:'cardio', cardioOnly:true,
               cardioDesc:'3–4% incline, 3.2–3.5 mph. Glycogen partially depleted from lifting — body is primed to pull from fat stores. This window is gold.', zone:'HR 130–150 BPM', duration:25}
            ]}
          ]
        },
        { key:'day2', label:'Day 2 · Lower Circuit', color:'var(--orange)', rationale:'Lower body fat burn day. Hip hinge + quad work with minimal rest. The legs are the largest muscle group — training them hard burns the most calories.',
          blocks:[
            {label:'Compound Block · Rest 75 sec', exs:[
              {id:'fb-rdl',  name:'Romanian Deadlift', badge:'compound', sets:4, w:115, r:15, rest:75, compound:true,
               why:'At higher reps in a fat-burn context the RDL becomes a cardio-adjacent movement. Your heart rate will be well above resting after 4 sets of 15.',
               cues:['Hip hinge — push hips back. Not down.','Bar against legs the entire descent.','Strong hamstring stretch at mid-shin. Drive hips forward at top.']},
              {id:'fb-hip',  name:'Hip Thrust', badge:'compound', sets:3, w:115, r:15, rest:75, compound:true,
               why:'Hip thrusts at 15 reps are metabolically demanding as well as a strong glute builder.',
               cues:['Bench at shoulder blade base. Feet flat, shoulder-width.','Drive through full foot. 2-sec hold at top.','Chin tucked. Do not hyperextend the spine.']},
            ]},
            {label:'Accessory Block · Rest 45 sec', exs:[
              {id:'fb-curl',  name:'Lying Leg Curl', badge:'isolation', sets:3, w:85, r:15, rest:45, compound:false,
               why:'Direct hamstring isolation with constant tension. Short rest creates a significant pump and elevates HR for the cardio transition.',
               cues:['Hips pressed into pad throughout. No lifting.','Full extension every rep — full stretch matters.','3-sec eccentric. This is the growth signal.']},
              {id:'fb-ext',   name:'Leg Extension', badge:'isolation', sets:3, w:65, r:20, rest:45, compound:false,
               why:'High-rep leg extensions at short rest are metabolically brutal. Trains the quadriceps as a group: a review of 20 EMG studies (Smith et al. 2009, DOI 10.1080/09593980802686953) found that changing joint position or adding a co-contraction did not raise VMO activity over the vastus lateralis.',
               cues:[LEG_EXTENSION_RECLINE_CUE,'Pad at base of shin, not on foot.','Full extension, 1-sec squeeze at top.','Slow controlled return. No crashing.']},
              {id:'fb-calf1', name:'Standing Calf Raise', badge:'isolation', sets:3, w:160, r:20, rest:45, compound:false,
               why:'Straight-knee calf raises keep the gastrocnemius long, and in a small 12-week trial in untrained adults (Kinoshita 2023, PMC10753835) they grew it far more than bent-knee raises. Short rest, full range. The stretch at the bottom is mandatory.',
               cues:['Full hang at bottom, 1-sec pause. Full rise at top, 1-sec pause.','No bouncing. Own every inch of the range.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'fb-tue-be',   name:'Back Extension', badge:'core', sets:3, w:0, r:15, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Posterior chain core work pairs perfectly with hip hinge days. Erector spinae and multifidus are the core\'s "back wall" — undertrained in almost every ab program.',
               cues:['Brace abs before initiating. Neutral spine throughout.','Rise until body is straight — not hyperextended.','2-sec hold at top. 3-sec controlled lower.']},
              {id:'fb-tue-sp',   name:'Side Plank', badge:'core', sets:3, w:0, r:35, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'McGill Big 3 staple — loads the lateral core (quadratus lumborum and obliques) while the spine stays in neutral. Anti-lateral flexion strength directly transfers to stability in every loaded carry and hinge movement.',
               cues:['Elbow under shoulder. Hips stacked. Body in one straight line.','Drive hips up — do not sag.','Hold 35 sec each side. Rest 30 sec between sides.']},
            ]},
            {label:'Cardio Finisher · 25 min', cardio:true, exs:[
              {id:'fb-cardio2', name:'Stationary Bike — Zone 2', badge:'cardio', cardioOnly:true,
               cardioDesc:'Preferred post-leg. Keeps hips and quads moving without impact that would worsen DOMS. Low resistance, steady cadence.', zone:'HR 125–145 BPM', duration:25}
            ]}
          ]
        },
        { key:'day3', label:'Day 3 · Upper Burn', color:'var(--red)', rationale:'Second upper session. Pull-dominant to balance the first upper day. Bicep work earns its spot at the end.',
          blocks:[
            {label:'Compound Block · Rest 60 sec', exs:[
              {id:'fb-pull', name:'Lat Pulldown', badge:'compound', sets:4, w:90, r:15, rest:60, compound:true,
               why:'Lat pulldown at short rest hits the largest upper body muscle and creates significant metabolic demand. Neutral grip for full range.',
               cues:['Lean 10–15 degrees back. Correct angle.','Lead with elbows — into back pockets.','Full dead hang at top. Earn the stretch.']},
              {id:'fb-row',  name:'Seated Cable Row', badge:'compound', sets:4, w:95, r:15, rest:60, compound:true,
               why:'Wide overhand grip for upper back and rear delt emphasis — the muscles that make you look athletic in a shirt.',
               cues:['Torso upright or slight forward lean. No rocking.','Elbows wide and high. Handle to lower sternum.','Full scapular protraction between each rep.']},
            ]},
            {label:'Accessory Block · Rest 45 sec', exs:[
              {id:'fb-face', name:'Face Pull', badge:'isolation', sets:3, w:30, r:20, rest:45, compound:false,
               why:'Non-negotiable shoulder health work. Counters the internal rotation load from every pressing movement in this program.',
               cues:['Pull to ears — not chin. End position: hands behind ears.','Externally rotate at the end. Elbows wide.','Weight is light. This is corrective, not strength.']},
              {id:'fb-curl', name:'Incline DB Curl', badge:'isolation', sets:3, w:20, r:15, rest:45, compound:false,
               why:'Stretch-position curl loads the biceps at long length. At 15 reps with 45 sec rest, the pump is substantial.',
               cues:['Arms hang straight at start. Shoulder stays back.','Supinate through the curl. Pinky up.','3-sec slow negative. The stretch is the point.']},
              {id:'fb-ham',  name:'Hammer Curl', badge:'isolation', sets:3, w:30, r:15, rest:45, compound:false,
               why:'Brachialis development — sits underneath the bicep and physically pushes it up. The arm-size muscle most people never train.',
               cues:['Elbow pinned to side. No front delt drift.','Strict alternating — complete one before starting the other.','Full extension at bottom.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'fb-thu-cc',   name:'Cable Crunch', badge:'core', sets:3, w:40, r:15, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Weighted core flexion you can progressively overload. Cable provides constant tension through the full range — eliminates the slack point at the bottom that bodyweight crunches have. Primary rectus abdominis development.',
               cues:['Kneel facing cable. Rope attachment at forehead.','Crunch DOWN, not forward. Elbows toward knees.','Hold 1 sec at bottom. Slow return. Weight is secondary to feel.']},
              {id:'fb-thu-bd',   name:'Bird Dog', badge:'core', sets:3, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'McGill Big 3 exercise — simultaneously trains lumbar extensors, glute max, and contralateral rotator coordination. Unique in that it builds core stability and erector strength simultaneously.',
               cues:['On all fours. Hands under shoulders, knees under hips.','Extend opposite arm and leg. Back stays level — no rotation.','5-sec hold at full extension. 10 per side = 1 set.']},
            ]},
            {label:'Cardio Finisher · 25 min', cardio:true, exs:[
              {id:'fb-cardio3', name:'Elliptical or Rower', badge:'cardio', cardioOnly:true,
               cardioDesc:'Upper pull day — elliptical preferred. Full-body movement keeps total burn high without stressing the fatigued back.', zone:'HR 130–150 BPM', duration:25}
            ]}
          ]
        },
        { key:'day4', label:'Day 4 · Lower Burn', color:'var(--orange)', rationale:'Final lower session. Squat pattern + accessory work. End with Zone 2 to close the training week and protect the weekend recovery.',
          blocks:[
            {label:'Compound Block · Rest 75 sec', exs:[
              {id:'fb-hack', name:'Hack Squat', badge:'compound', sets:4, w:160, r:15, rest:75, compound:true,
               why:'At your frame, hack squat is a strong quad compound. Guided path means more of the effort goes into the muscle. Machine removes the balance tax of barbell.',
               cues:['Feet mid-platform, shoulder-width, 20–30° toe-out.','Below parallel. Partial reps = partial development.','3-sec eccentric. No lockout at top — keep tension.']},
              {id:'fb-bss',  name:'Bulgarian Split Squat', badge:'compound', sets:3, w:20, r:12, rest:75, compound:true,
               why:'Single-leg work catches imbalances. Hip flexor stretch on rear leg addresses the tightness that desk work creates. Lower total load, same stimulus.',
               cues:['Rear foot elevated. Front foot far enough for vertical shin.','Descend straight down — elevator, not lean.','Start lighter than you think. Balance resolves fast.']},
            ]},
            {label:'Accessory Block · Rest 45 sec', exs:[
              {id:'fb-abd',   name:'Abductor Machine', badge:'isolation', sets:3, w:85, r:20, rest:45, compound:false,
               why:'Glute medius is the most undertrained muscle in most men\'s programs. It stabilizes every compound lower body movement.',
               cues:['Slight forward lean — takes TFL out, puts load on glute med.','Full range, full hold at end position.','Control the return. No slamming.']},
              {id:'fb-calf2', name:'Seated Calf Raise', badge:'isolation', sets:3, w:80, r:20, rest:45, compound:false,
               why:'Soleus work — different muscle than standing calf. Bent knee removes gastrocnemius. Deep calf with its own hypertrophy potential.',
               cues:['Pad just above knee on lower quad.','Full stretch, full rise, pause at both ends.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'fb-fri-hkr',  name:'Hanging Knee Raise', badge:'core', sets:3, w:0, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Hip flexion with a loaded hanging position — demanding work for the rectus abdominis and hip flexors. The shoulder girdle also works to maintain the hang.',
               cues:['Hang from bar with full shoulder extension.','Raise knees to hip height or above — controlled.','Lower slowly. 3-sec eccentric. No swinging.']},
              {id:'fb-fri-pl',   name:'Plank', badge:'core', sets:3, w:0, r:45, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Anti-extension baseline — a standard measure of core endurance. Closing the training week with a stability finisher reinforces the bracing pattern for weekend recovery.',
               cues:['Forearms under shoulders. Hips level — not sagging or piked.','Squeeze glutes and quads. Brace abs as if taking a punch.','Breathe. Do not hold breath. Full breaths throughout.']},
            ]},
            {label:'Cardio Finisher · 25 min', cardio:true, exs:[
              {id:'fb-cardio4', name:'Bike — Easy Zone 2', badge:'cardio', cardioOnly:true,
               cardioDesc:'End of training week. Low resistance. Protect the weekend recovery window. Slightly lower HR target today.', zone:'HR 115–135 BPM', duration:25}
            ]}
          ]
        }
      ],
      3: [], // generated below
      5: []
    },
    build_muscle: {
      4: [
        { key:'day1', label:'Day 1 · Upper A', color:'var(--accent)', rationale:'Push-dominant upper day. Horizontal and vertical press when CNS is freshest. Triceps finish because they are pre-fatigued from pressing.',
          blocks:[
            {label:'Compound Block · Rest 2 min', exs:[
              {id:'bm-bench', name:'Low Incline Barbell Press', badge:'compound', sets:4, w:140, r:10, rest:120, compound:true,
               why:'A 30° incline is a sensible top end for chest pressing: from about 45° up the front delts become the most active muscle (Rodríguez-Ridao et al. 2020, PMC7579505).',
               warning:svgIcon('alert')+' GRIP: Bar across the base of fingers — diagonal, low pinky side. Use wrist wraps. Switch to DB if palm pain fires.',
               cues:['Scapulae retracted and depressed before unracking.','Bar path diagonal: touches nipple line, drives to above collarbone.','3-second eccentric every rep — the negative builds more than the concentric.','Drive feet into the floor. Leg drive transfers through the chain.']},
              {id:'bm-press', name:'Arnold Press', badge:'compound', sets:3, w:40, r:10, rest:120, compound:true,
               why:'All three delt heads in one movement. The rotation from supinated to pronated recruits anterior, lateral, and posterior fibers across the arc.',
               cues:['Palms facing you at chin. Rotate outward as you press.','Elbows slightly in front of torso plane at all times.','No aggressive lumbar arch — brace and stay neutral.']},
            ]},
            {label:'Accessory Block · Rest 75 sec', exs:[
              {id:'bm-fly',  name:'Cable Low-to-High Fly', badge:'isolation', sets:3, w:35, r:12, rest:75, compound:false,
               why:'Cable maintains constant tension through the full arc. Targets sternal pec. Dumbbells go slack at the top — cable does not.',
               cues:['Slight forward lean, soft elbow bend throughout.','Bring elbows together — hands are passengers.','2-sec full squeeze at the top.']},
              {id:'bm-lat',  name:'Cable Lateral Raise', badge:'isolation', sets:3, w:25, r:15, rest:60, compound:false,
               why:'Lateral delt is the V-taper muscle. At 6\'3" building this makes body composition changes visible even at higher bodyweight.',
               cues:['Cable at ankle. Arm crosses body at start.','Lead with elbow — pinky slightly higher than thumb.','Stop at shoulder height. 4-sec negative.']},
              {id:'bm-ohe',  name:'Tricep Overhead Extension', badge:'isolation', sets:3, w:65, r:12, rest:75, compound:false,
               why:'The long head is the only triceps head that crosses the shoulder, so lifting the arm overhead trains it at a long length. In a 12-week trial in 21 untrained adults, overhead cable elbow extensions grew the whole triceps about 1.4 times as much as arm-at-side extensions at the same sets, reps and relative load, lateral and medial heads included, with lighter weights (Maeo et al. 2023, DOI 10.1080/17461391.2022.2100279).',
               cues:['Elbows narrow, pointed forward, stay there throughout.','Only forearm moves. Upper arm stays pinned overhead.','Full stretch before driving up.']},
              {id:'bm-push', name:'Tricep Rope Pushdown', badge:'isolation', sets:3, w:80, r:12, rest:75, compound:false,
               why:'Arm-at-side triceps volume after the overhead work; overhead extension grew the long head and the lateral and medial heads more in a 12-week trial in untrained adults (Maeo et al. 2023, DOI 10.1080/17461391.2022.2100279). Final set: drop 30%, continue to failure.',
               cues:['15° forward hinge.','Full extension, hard squeeze.','Drop set final set only.']},
            ]},
            {label:'Core Block · Rest 45 sec', exs:[
              {id:'bm-mon-cc',   name:'Cable Crunch', badge:'core', sets:3, w:50, r:12, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Weighted core work with direct progressive overload. Cable constant tension eliminates the slack at bottom that bodyweight crunches have. For hypertrophy, this is the ab equivalent of a curl — the rectus abdominis needs load to grow.',
               cues:['Kneel facing cable. Rope at forehead.','Crunch DOWN toward knees — elbows to thighs.','1-sec hold at bottom. Slow 3-sec return. Feel every inch.']},
              {id:'bm-mon-db',   name:'Dead Bug', badge:'core', sets:3, w:0, r:10, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Builds the transverse abdominis and deep stabilizers that no crunching exercise reaches. These muscles are part of the trunk brace used under heavy compound loads — critical on press days.',
               cues:['Lie on back. Arms to ceiling, knees 90° above hips.','Opposite arm + leg lower toward floor. Back FLAT throughout.','5-sec descent, slow return. 10 per side = 1 set.']},
            ]},
            {label:'Zone 2 Finisher · 20 min', cardio:true, exs:[
              {id:'bm-c1', name:'Incline Treadmill Walk', badge:'cardio', cardioOnly:true,
               cardioDesc:'3–4% incline. Post-lift fat oxidation window. Glycogen depleted = body pulling from fat stores right now.', zone:'HR 120–145 BPM', duration:20}
            ]}
          ]
        },
        { key:'day2', label:'Day 2 · Lower A', color:'var(--blue)', rationale:'Hip hinge dominant lower day. Posterior chain focus. Intentionally not a squat day — spacing hinge and squat sessions gives 72 hours between lower sessions.',
          blocks:[
            {label:'Compound Block · Rest 2–3 min', exs:[
              {id:'bm-rdl', name:'Romanian Deadlift', badge:'compound', sets:4, w:135, r:8, rest:150, compound:true,
               why:'Constant hamstring tension throughout. No slack point unlike conventional deadlift.',
               cues:['Push hips back — not down. Close car door with your butt.','Bar against legs the entire descent.','Hamstring stretch at mid-shin for taller lifters.','Drive hips forward at top. Full glute lockout.']},
              {id:'bm-hip',  name:'Hip Thrust', badge:'compound', sets:3, w:135, r:10, rest:120, compound:true,
               why:'Loads the glute in the fully shortened position, at full hip extension. Primary movement, not a finisher.',
               cues:['Bench edge at shoulder blades. Feet flat, shoulder-width.','Drive through full foot — not just heel.','Level hips at top. 2-sec hold every rep. Non-negotiable.']},
            ]},
            {label:'Accessory Block · Rest 75 sec', exs:[
              {id:'bm-curl', name:'Lying Leg Curl', badge:'isolation', sets:3, w:100, r:10, rest:75, compound:false,
               why:'Knee flexion hits short head of bicep femoris that RDL barely touches. Both hamstring functions need training.',
               cues:['Hips into pad. Any lift = glute compensating.','Full extension every rep.','3-sec eccentric — this is the growth signal.']},
              {id:'bm-slc',  name:'Seated Leg Curl', badge:'isolation', sets:3, w:75, r:10, rest:75, compound:false,
               // BUG-283 (2026-11-26) — same source as the EXERCISE_BANK 'seated-leg-curl' why (BUG-282):
               // Maeo S et al. (2021) Med Sci Sports Exerc 53(4):825-837, DOI 10.1249/MSS.0000000000002523,
               // PMC7969179. 12-week within-subject MRI trial, n=20, seated vs prone curl: whole-hamstring
               // volume +14% seated vs +9% prone; biceps femoris short head did not differ. The old wording
               // ("greater hypertrophy signal than lying curl alone") was uncited and broader than the finding.
               why:'Sitting with the hips bent trains the two-joint hamstrings at a longer length than lying curls do; in a 12-week MRI trial the seated leg grew more total hamstring muscle than the lying leg. This completes the hamstring picture: RDL covers the hip-extension function, seated curl covers the knee-flexion function from a lengthened position.',
               cues:['Sit upright. Back against pad.','Full extension at start — earn the stretch.','3-sec eccentric. This is the growth signal.','Do not let hips lift off seat — that is the glute stealing the work.']},
              {id:'bm-calf1',name:'Standing Calf Raise', badge:'isolation', sets:4, w:170, r:20, rest:45, compound:false,
               why:'Straight-knee calf raises keep the gastrocnemius long, and in a small 12-week trial in untrained adults (Kinoshita 2023, PMC10753835) they grew it far more than bent-knee raises. Work through the full range to keep that stretch.',
               cues:['Full hang at bottom, 1-sec pause. Full rise at top, 1-sec pause.','Alternate toe angles across sets for full development.']},
            ]},
            {label:'Core Block · Rest 45 sec', exs:[
              {id:'bm-tue-be',   name:'Back Extension', badge:'core', sets:3, w:0, r:15, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Posterior core on a posterior chain day — intentional pairing. The erector spinae and multifidus are as much "core" as the rectus abdominis. On RDL/hip thrust days they are already warm. Direct erector training creates the muscular symmetry that prevents the forward lean breakdown point in heavy compounds.',
               cues:['Neutral spine at start. Brace before moving.','Rise until body is in a straight line. Not hyperextended.','2-sec hold. 3-sec lower. Add a 25 lb plate to chest when 15 feels easy.']},
              {id:'bm-tue-hlr',  name:'Hanging Leg Raise', badge:'core', sets:3, w:0, r:10, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'A progressive hip-flexion core exercise: full range from dead hang to legs parallel (or above) gives the rectus abdominis and hip flexors a long range to work through.',
               cues:['Dead hang from bar. Shoulders depressed.','Raise legs straight (or slightly bent) to parallel or above.','3-sec lowering phase — slow negatives build the most here.']},
            ]},
            {label:'Zone 2 Finisher · 20 min', cardio:true, exs:[
              {id:'bm-c2', name:'Stationary Bike', badge:'cardio', cardioOnly:true,
               cardioDesc:'Post leg day — bike over treadmill. Keeps hips and quads moving, aids DOMS recovery without impact.', zone:'HR 120–145 BPM', duration:20}
            ]}
          ]
        },
        { key:'day3', label:'Day 3 · Upper B', color:'var(--green)', rationale:'Pull-dominant upper day. Rear delts are treated as a priority here — undertrained in almost every program that doesn\'t make them explicit. Critical for posture and shoulder health.',
          blocks:[
            {label:'Compound Block · Rest 2 min', exs:[
              {id:'bm-pull', name:'Lat Pulldown', badge:'compound', sets:4, w:110, r:10, rest:120, compound:true,
               why:'Neutral grip allows fuller ROM and keeps the biceps in a stronger position throughout. Replaces behind-neck permanently.',
               cues:['Lean back 10–15 degrees. Correct body angle.','Lead with elbows — into back pockets.','Full dead hang at top. Earn the lat stretch.','Chest up throughout.']},
              {id:'bm-row',  name:'Seated Cable Row', badge:'compound', sets:4, w:120, r:10, rest:120, compound:true,
               why:'Wide overhand grip: rhomboids, lower traps, rear delts — the muscles responsible for posture improvement visible in a suit or dress shirt.',
               cues:['Torso upright or slight lean — do not rock.','Elbows wide and high. Handle to lower sternum.','Full scapular protraction between reps.']},
            ]},
            {label:'Accessory Block · Rest 75 sec', exs:[
              {id:'bm-dbr',  name:'Single-Arm DB Row', badge:'isolation', sets:3, w:70, r:10, rest:75, compound:false,
               why:'Unilateral work catches the dominant-side compensation that bilateral rows mask. Your back has imbalances — this surfaces and fixes them.',
               cues:['Row to hip, not chest. Hip path = lat. Chest path = upper trap.','Let shoulder drop at bottom — full protraction.','Rotate torso slightly at top for full retraction.']},
              {id:'bm-face', name:'Face Pull', badge:'isolation', sets:3, w:35, r:20, rest:45, compound:false,
               why:'Mandatory shoulder longevity work. External rotation under load counters the internal rotation torque created by every push in this program.',
               cues:['Pull to ears specifically.','End position: hands behind ears, elbows wide.','Light weight. Corrective movement, not strength.']},
              {id:'bm-icurl',name:'Incline DB Curl', badge:'isolation', sets:3, w:27, r:12, rest:75, compound:false,
               // BUG-292 (2026-12-06) — Pedrosa GF, Simões MG, Figueiredo MOC, et al. (2023) Training in the Initial Range of
               // Motion Promotes Greater Muscle Adaptations Than at Final in the Arm Curl. Sports (Basel) 11(2):39,
               // DOI 10.3390/sports11020039, PMC9960616. 8-wk within-subject trial, n=19 untrained women, preacher-curl partials
               // 0-68 deg (stretched) vs 68-135 deg (shortened): biceps CSA grew more in the stretched-range arm at 70% of humerus
               // length, no difference at 50%, summed CSA not significant (p=0.111). It tested preacher curls, not incline vs
               // standing curls, so the why states the stretched-vs-shortened finding at its measured size and drops the old
               // uncited 'this beats standing curl' claim.
               why:'In an 8-week trial in untrained women, curls trained only in the stretched part of the range grew the biceps more at one of two measured sites than curls trained only in the shortened part (Pedrosa et al. 2023, PMC9960616). The incline puts the long head in that stretched position at the start of every rep.',
               cues:['Arms hang straight. Shoulder stays back.','Supinate through curl — pinky up.','3-sec slow negative.']},
              {id:'bm-ham',  name:'Hammer Curl', badge:'isolation', sets:3, w:35, r:12, rest:75, compound:false,
               why:'Brachialis — underneath the bicep, physically pushes it up. Requires neutral grip. Does not respond to supinated curls. This is where arm size comes from.',
               cues:['Elbow pinned to side.','Strict alternating.','Full extension at bottom.']},
            ]},
            {label:'Core Block · Rest 45 sec', exs:[
              {id:'bm-thu-aw',   name:'Ab Wheel Rollout', badge:'core', sets:3, w:0, r:8, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'A demanding anti-extension exercise for the rectus abdominis and obliques. Forces the entire anterior chain to resist extension under full body-length leverage. Progressive: as core strengthens, range increases.',
               cues:['Start kneeling. Arms straight, wheel under shoulders.','Roll out slowly — lower back stays neutral the entire time.','Go only as far as you can without your back arching. Pull wheel back.']},
              {id:'bm-thu-pp',   name:'Pallof Press', badge:'core', sets:3, w:30, r:12, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'An anti-rotation exercise with loadable, progressive resistance. Cable pulls laterally while you resist — activating the obliques, transverse abdominis, and quadratus lumborum under measurable load. Directly transfers to rotational stability in every push and pull.',
               cues:['Stand sideways to cable at chest height. Hold handle at chest.','Press straight out. Hold 2 sec. Resist any rotation.','12 per side. Heavier than you think once you feel it.']},
            ]},
            {label:'Zone 2 Finisher · 20 min', cardio:true, exs:[
              {id:'bm-c3', name:'Elliptical', badge:'cardio', cardioOnly:true,
               cardioDesc:'Upper pull day — elliptical preferred. Low impact, full-body movement. Keep it true Zone 2.', zone:'HR 120–145 BPM', duration:20}
            ]}
          ]
        },
        { key:'day4', label:'Day 4 · Lower B', color:'var(--amber)', rationale:'Quad and glute session. 72 hours from the hinge day. Hack squat as primary — mechanically optimal for tall lifters.',
          blocks:[
            {label:'Compound Block · Rest 2–3 min', exs:[
              {id:'bm-hack', name:'Hack Squat', badge:'compound', sets:4, w:180, r:8, rest:150, compound:true,
               why:'Hack squat keeps your torso supported and upright on a fixed sled, so the quads do the work rather than balance.',
               cues:['Feet mid-platform, shoulder-width, 20–30° out.','Below parallel. No partial reps.','3-sec eccentric. No lockout at top — maintain tension.']},
              {id:'bm-bss',  name:'Bulgarian Split Squat', badge:'compound', sets:3, w:27, r:8, rest:120, compound:true,
               why:'Single-leg training loads each leg hard at a lower total load. Hip flexor stretch on rear leg is therapeutic for desk-sitting lifters.',
               cues:['Rear foot elevated. Laces down.','Front foot far enough for vertical shin.','Descend straight down. Torso upright.']},
            ]},
            {label:'Accessory Block · Rest 75 sec', exs:[
              {id:'bm-ext',  name:'Leg Extension', badge:'isolation', sets:3, w:85, r:12, rest:75, compound:false,
               why:'Quad isolation through full extension under load, including the inner quad just above the knee.',
               cues:[LEG_EXTENSION_RECLINE_CUE,'Pad at base of shin.','Full extension, 1-sec squeeze at top.','Slow controlled return.']},
              {id:'bm-abd',  name:'Abductor Machine', badge:'isolation', sets:3, w:100, r:20, rest:45, compound:false,
               why:'Glute medius stabilizes every lower body movement. Training it directly makes everything else better.',
               cues:['Slight forward lean — loads glute med, not TFL.','Full range, hold at end.','Control the return.']},
              {id:'bm-calf2',name:'Seated Calf Raise', badge:'isolation', sets:4, w:90, r:20, rest:45, compound:false,
               why:'With the knee bent the gastrocnemius goes slack, so this raise works mainly the soleus underneath.',
               cues:['Pad above knee on lower quad.','Full stretch and rise. Pause at both ends.']},
            ]},
            {label:'Core Block · Rest 45 sec', exs:[
              {id:'bm-fri-sp',   name:'Side Plank', badge:'core', sets:3, w:0, r:40, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Lateral core training — the one movement plane almost every program ignores. Quadratus lumborum and oblique stability directly transfer to hip stability under heavy single-leg loads like split squats (which you just did).',
               cues:['Elbow under shoulder. Body in a straight diagonal line.','Drive hips up. Hold 40 sec each side.','Progress: add hip dips (lower and raise) to make it dynamic.']},
              {id:'bm-fri-rc',   name:'Reverse Crunch', badge:'core', sets:3, w:0, r:15, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Trains the rectus abdominis by curling the pelvis toward the ribs. At the end of a heavy lower day the core is already warm and ready for this direct work.',
               cues:['Lie flat. Knees at 90°.','Roll hips off floor using abs — not hip flexors.','3-sec lowering. Don\'t let feet touch ground between reps.']},
            ]},
            {label:'Zone 2 Finisher · 20 min', cardio:true, exs:[
              {id:'bm-c4', name:'Stationary Bike', badge:'cardio', cardioOnly:true,
               cardioDesc:'End of week. Low resistance. Protect the weekend recovery window.', zone:'HR 115–135 BPM', duration:20}
            ]}
          ]
        }
      ]
    },
    transform: {
      4: [
        { key:'day1', label:'Day 1 · Push + Pull', color:'var(--teal)', rationale:'Superset-driven upper body. Antagonist pairing (push+pull) keeps heart rate elevated while allowing each muscle group partial recovery. MRT structure maximizes calorie burn while building lean mass.',
          blocks:[
            {label:'Superset A · Rest 90 sec', exs:[
              {id:'tr-dbench', name:'DB Bench Press', badge:'compound', sets:4, w:50, r:10, rest:90, compound:true,
               why:'Each dumbbell moves on its own path, so the stabilizers work on every rep. Unilateral loading also prevents dominant-side compensation.',
               cues:['Arch naturally. Scapulae retracted and depressed.','DBs touch outer chest at bottom. Full stretch.','Press to lockout. Squeeze chest 1 sec at top.','Alternate: superset with rows — no rest between exercises.']},
              {id:'tr-row',   name:'Dumbbell Row', badge:'compound', sets:4, w:60, r:10, rest:90, compound:true,
               why:'Paired with bench press as antagonist superset. While chest recovers, back works. Total work doubles without doubling session time.',
               cues:['Row to hip, not chest — lat path, not trap path.','Let shoulder protract at bottom for full stretch.','Slight torso rotation at top for peak contraction.']},
            ]},
            {label:'Superset B · Rest 60 sec', exs:[
              {id:'tr-push',  name:'Push-Up', badge:'compound', sets:3, w:0, r:15, rest:60, compound:true,
               why:'Bodyweight push after DB bench pre-exhausts the chest. At 15 reps with short rest, this becomes metabolic conditioning disguised as strength work.',
               cues:['Hands just outside shoulders. Elbows 45° — not flared.','Full lockout at top. Chest to floor at bottom.','If 15 is easy: elevate feet or add pause at bottom.']},
              {id:'tr-face',  name:'Face Pull', badge:'isolation', sets:3, w:30, r:15, rest:60, compound:false,
               why:'Paired with push-ups — external rotation counters internal rotation from pressing. Rear delt and rotator cuff work that keeps shoulders healthy long-term.',
               cues:['Pull to ears. Hands end behind ears.','External rotate at end position. Elbows wide.','Light weight — corrective, not strength.']},
            ]},
            {label:'Accessory Block · Rest 45 sec', exs:[
              {id:'tr-lat',   name:'Cable Lateral Raise', badge:'isolation', sets:3, w:15, r:15, rest:45, compound:false,
               why:'V-taper builder. Constant cable tension keeps the lateral delt loaded — no dead spot at the bottom of the rep.',
               cues:['Lead with elbow. Stop at shoulder height.','Pinky slightly higher than thumb.','4-sec negative — this is where growth happens.']},
              {id:'tr-ham',   name:'Hammer Curl', badge:'isolation', sets:3, w:30, r:12, rest:45, compound:false,
               why:'Brachialis — underneath the bicep, physically pushes it up. Neutral grip targets it exclusively. Short rest keeps metabolic demand high.',
               cues:['Elbow pinned to side. No front delt swing.','Strict alternating. Full extension at bottom.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'tr-mon-db',   name:'Dead Bug', badge:'core', sets:3, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Foundational anti-rotation movement for the recomp athlete. Trains the deep core stabilizers (transverse abdominis, multifidus) that brace the trunk during the explosive HIIT work that follows. Specific to the antagonist superset format — builds the stability base used in heavy paired sets.',
               cues:['Lie on back. Arms to ceiling, knees 90° above hips.','Lower opposite arm + leg slowly. Back flat the entire time.','5-sec descent per limb. 10 per side = 1 set.']},
              {id:'tr-mon-pp',   name:'Pallof Press', badge:'core', sets:3, w:25, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Anti-rotation resistance training — the cable\'s lateral pull challenges the obliques and deep stabilizers to resist rotation under load. Directly relevant to the pressing and rowing supersets on this day: core anti-rotation strength is what allows you to transfer force cleanly.',
               cues:['Stand sideways to cable. Handle at chest.','Press straight out and hold 2 sec. No rotation.','12 per side. Heavier = more stable lifts everywhere.']},
            ]},
            {label:'HIIT Finisher · 15 min', cardio:true, exs:[
              {id:'tr-c1', name:'Rower — Intervals', badge:'cardio', cardioOnly:true,
               cardioDesc:'30 sec hard / 30 sec easy × 15 rounds. Full-body intervals after upper supersets maximize EPOC — your body burns elevated calories for hours post-session.', zone:'HR 150–175 BPM intervals', duration:15}
            ]}
          ]
        },
        { key:'day2', label:'Day 2 · Lower A', color:'var(--orange)', rationale:'Heavy lower compounds followed by superset accessories and a kettlebell metabolic finisher. The largest muscle groups burn the most calories — training legs hard is the single most effective recomp strategy.',
          blocks:[
            {label:'Compound Block · Rest 2 min', exs:[
              {id:'tr-gsquat', name:'Goblet Squat', badge:'compound', sets:4, w:70, r:12, rest:120, compound:true,
               why:'Front-loaded squat pattern forces upright torso — a quad-friendly squat for tall lifters. The goblet position is also a core exercise. At 12 reps, metabolic demand is significant.',
               cues:['Hold DB at chest, elbows inside knees at bottom.','Below parallel — full depth, full development.','Drive through whole foot. Knees track over toes.','3-sec eccentric on every rep.']},
              {id:'tr-rdl',    name:'Romanian Deadlift', badge:'compound', sets:4, w:135, r:10, rest:120, compound:true,
               why:'Posterior chain dominant — hammers hamstrings, glutes, and erectors under constant tension. At 10 reps with compound pairing, heart rate stays elevated throughout.',
               cues:['Hip hinge — push hips back, not down.','Bar against legs the entire descent.','Hamstring stretch at mid-shin. Drive hips forward at top.']},
            ]},
            {label:'Superset Block · Rest 60 sec', exs:[
              {id:'tr-ext',   name:'Leg Extension', badge:'isolation', sets:3, w:65, r:15, rest:60, compound:false,
               why:'Quad isolation paired with hamstring curl — antagonist superset. Keeps blood in the legs while alternating muscle groups. Brutal metabolic pump.',
               cues:[LEG_EXTENSION_RECLINE_CUE,'Pad at base of shin. Full extension, 1-sec squeeze.','Slow controlled return — no crashing the stack.']},
              {id:'tr-lcurl', name:'Lying Leg Curl', badge:'isolation', sets:3, w:85, r:15, rest:60, compound:false,
               why:'Paired with extensions — while quads recover, hamstrings work. Short rest between supersets creates a leg-destroying metabolic environment.',
               cues:['Hips pressed into pad throughout.','Full extension every rep — full stretch matters.','3-sec eccentric.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'tr-tue-be',   name:'Back Extension', badge:'core', sets:3, w:0, r:15, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'On a heavy posterior chain day (RDL + hip thrust), the erectors and multifidus are already primed. Direct back extension work on this day accelerates their adaptation and builds posterior core strength for heavy pulls. The most undertrained "ab" exercise in most programs.',
               cues:['Neutral spine at bottom. Brace abs.','Lift until body is straight — not beyond.','2-sec hold at top. Slow controlled lower.']},
              {id:'tr-tue-sp',   name:'Side Plank', badge:'core', sets:3, w:0, r:40, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Lateral stability for the recomp athlete. The KB swings that follow demand anti-lateral core strength to prevent hip shift under load. Side plank directly trains this, and it is one of McGill\'s Big 3 core exercises.',
               cues:['Elbow under shoulder. Stack hips. One line from head to feet.','40 sec each side.','Progress: add a hip dip movement to make it dynamic.']},
            ]},
            {label:'Metabolic Finisher · 15 min', cardio:true, exs:[
              {id:'tr-c2', name:'KB Swing — Intervals', badge:'cardio', cardioOnly:true,
               cardioDesc:'30 sec on / 30 sec off × 15 rounds. Posterior chain power + cardiovascular conditioning in one movement. The single best metabolic exercise for recomp — explosive hip extension under load.', zone:'HR 145–170 BPM intervals', duration:15}
            ]}
          ]
        },
        { key:'day3', label:'Day 3 · Pull + Push', color:'var(--blue)', rationale:'Pull-dominant upper day with antagonist supersets. Reverses Day 1\'s push emphasis. Balanced upper body development while maintaining metabolic resistance training structure.',
          blocks:[
            {label:'Superset A · Rest 90 sec', exs:[
              {id:'tr-pull',  name:'Lat Pulldown', badge:'compound', sets:4, w:100, r:10, rest:90, compound:true,
               why:'Widest back muscle — the V-taper foundation. Neutral or wide grip both effective. Paired with pressing to maintain elevated heart rate.',
               cues:['Lean back 10–15°. Lead with elbows.','Full dead hang at top — earn the stretch.','Chest up throughout. Squeeze lats at bottom.']},
              {id:'tr-press', name:'Arnold Press', badge:'compound', sets:4, w:30, r:10, rest:90, compound:true,
               why:'Full three-head delt recruitment through rotation arc. Paired with pulldowns — while delts press, lats recover. Efficient antagonist pairing.',
               cues:['Palms facing you at chin. Rotate outward as you press.','Elbows in front of torso plane throughout.','No lumbar arch — brace and stay neutral.']},
            ]},
            {label:'Superset B · Rest 60 sec', exs:[
              {id:'tr-crow',  name:'Seated Cable Row', badge:'compound', sets:3, w:95, r:12, rest:60, compound:true,
               why:'Horizontal pull for rhomboids, mid-traps, rear delts. Paired with chest fly — push and pull in the horizontal plane. Posture-building muscle.',
               cues:['Torso upright — no rocking.','Elbows wide. Handle to lower sternum.','Full scapular protraction between reps.']},
              {id:'tr-fly',   name:'Cable Low-to-High Fly', badge:'isolation', sets:3, w:25, r:12, rest:60, compound:false,
               why:'Constant cable tension through the arc. Paired with rows — chest works while back recovers. Upper pec emphasis complements the DB bench from Monday.',
               cues:['Slight forward lean, soft elbow bend.','Bring elbows together — hands are passengers.','2-sec squeeze at the top.']},
            ]},
            {label:'Accessory Block · Rest 45 sec', exs:[
              {id:'tr-icurl', name:'Incline DB Curl', badge:'isolation', sets:3, w:20, r:12, rest:45, compound:false,
               why:'Stretch-position bicep loading. The incline puts the long head under stretch at the start of every rep.',
               cues:['Arms hang straight. Shoulder stays back.','Supinate through curl — pinky up.','3-sec slow negative.']},
              {id:'tr-pushd', name:'Tricep Rope Pushdown', badge:'isolation', sets:3, w:55, r:12, rest:45, compound:false,
               why:'Arm-at-side triceps volume (overhead work grew the long head and the lateral and medial heads more in untrained adults: Maeo et al. 2023, DOI 10.1080/17461391.2022.2100279). Short rest at 12 reps keeps the metabolic cost high. Drop set on the final set — continue to failure.',
               cues:['15° forward hinge.','Full extension, hard squeeze at bottom.','Drop 30% on last set, continue to failure.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'tr-thu-cc',   name:'Cable Crunch', badge:'core', sets:3, w:45, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Loaded flexion on a pull-dominant day — the pulling muscles (lats, rhomboids) pull the spine into extension all session, making flexion work the intelligent counterbalance. Cable crunch\'s constant tension and progressive load make it a loadable, progressive ab exercise.',
               cues:['Kneel facing cable. Rope at forehead height.','Crunch DOWN — elbows toward knees.','1-sec hold. Slow return. The weight should be challenging at rep 10.']},
              {id:'tr-thu-bd',   name:'Bird Dog', badge:'core', sets:3, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'McGill Big 3 closer — builds the erector and glute coordination chain. On a high-volume upper day, this low-intensity movement actively promotes recovery while maintaining core neural drive.',
               cues:['All fours. Hands under shoulders, knees under hips.','Opposite arm + leg extended. Back level — no rotation.','5-sec hold. 10 per side = 1 set.']},
            ]},
            {label:'HIIT Finisher · 15 min', cardio:true, exs:[
              {id:'tr-c3', name:'Bike — Sprint Intervals', badge:'cardio', cardioOnly:true,
               cardioDesc:'20 sec all-out sprint / 40 sec cruise × 15 rounds. Short sprint intervals preserve muscle while creating massive EPOC. Heart rate spikes then partially recovers — the recomp sweet spot.', zone:'HR 155–180 BPM sprints', duration:15}
            ]}
          ]
        },
        { key:'day4', label:'Day 4 · Lower B', color:'var(--amber)', rationale:'Quad and glute emphasis with unilateral work. Machine compounds allow heavier loading safely. Metabolic treadmill finisher closes the training block and maximizes fat oxidation.',
          blocks:[
            {label:'Compound Block · Rest 2 min', exs:[
              {id:'tr-lpress', name:'Leg Press', badge:'compound', sets:4, w:270, r:12, rest:120, compound:true,
               why:'Machine-guided path lets you load heavier. At 12 reps, leg press creates enormous metabolic demand — the largest muscles under heavy load for extended time.',
               cues:['Feet shoulder-width, mid-platform, 20–30° toe-out.','Full depth — knees toward armpits.','Do not lock out at top — maintain tension.','3-sec eccentric every rep.']},
              {id:'tr-hip',    name:'Hip Thrust', badge:'compound', sets:4, w:135, r:10, rest:120, compound:true,
               why:'Loads the glute in the fully shortened position, at full hip extension. Glutes are the largest muscle — training them hard burns the most calories.',
               cues:['Bench at shoulder blades. Feet flat, shoulder-width.','Drive through full foot. 2-sec hold at top.','Level hips at top. Chin tucked — no hyperextension.']},
            ]},
            {label:'Superset Block · Rest 60 sec', exs:[
              {id:'tr-bss',   name:'Bulgarian Split Squat', badge:'compound', sets:3, w:25, r:10, rest:60, compound:true,
               why:'Unilateral work at its finest. Each leg works independently — catches imbalances. The balance demand recruits stabilizers that bilateral movements miss. Per-leg, the stimulus matches a heavy squat.',
               cues:['Rear foot elevated, laces down.','Front foot far enough for vertical shin at bottom.','Descend straight down — elevator, not lean.']},
              {id:'tr-calf',  name:'Standing Calf Raise', badge:'isolation', sets:3, w:160, r:20, rest:60, compound:false,
               why:'Straight-knee calf raises keep the gastrocnemius long, and in a small 12-week trial in untrained adults (Kinoshita 2023, PMC10753835) they grew it far more than bent-knee raises. Full range, paired with split squats to keep heart rate elevated.',
               cues:['Full hang at bottom, 1-sec pause.','Full rise at top, 1-sec pause.','No bouncing. Own every inch of the range.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'tr-fri-aw',   name:'Ab Wheel Rollout', badge:'core', sets:3, w:0, r:8, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Demanding anti-extension work. After a heavy leg press + hip thrust session, the anterior core is warm and conditioned — primed for high-intensity anti-extension work. A hard bodyweight ab exercise that trains the rectus abdominis through a long lever.',
               cues:['Kneel, wheel under shoulders.','Roll out slowly. Back stays neutral — do not let it arch.','Only go as far as you can maintain form. Pull back by squeezing abs.']},
              {id:'tr-fri-hkr',  name:'Hanging Knee Raise', badge:'core', sets:3, w:0, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'The hanging knee raise trains the rectus abdominis and hip flexors after the heavy lower compounds, closing the training week.',
               cues:['Hang from bar. Full shoulder extension.','Raise knees to hip height or above. Controlled.','3-sec lower. No swinging. If too easy, extend legs straight.']},
            ]},
            {label:'Metabolic Finisher · 15 min', cardio:true, exs:[
              {id:'tr-c4', name:'Incline Treadmill — Intervals', badge:'cardio', cardioOnly:true,
               cardioDesc:'1 min fast walk (4.0 mph, 10% incline) / 1 min easy (3.0 mph, 2% incline) × 7–8 rounds. Incline walking intervals add conditioning after heavy legs while creating significant calorie burn. Closes the training week.', zone:'HR 140–165 BPM intervals', duration:15}
            ]}
          ]
        }
      ]
    },
    // ── D8 static bases (2026-09-24) — strength & maintenance own their fallback,
    // full parity with the three original goals (Kerwin's ruling: never re-label an
    // existing goal's base). Like every base here, these are the EMERGENCY fallback
    // only — the dynamic engine is always the primary source. Strength days carry no
    // cardio finisher: the 5-Goal Taxonomy's Strength row prescribes none, and §3's
    // day shape is Compound → Compound → Accessory. Maintenance carries none either —
    // "lower time cost" is its definition.
    strength: {
      4: [
        { key:'day1', label:'Day 1 · Upper Push Strength', color:'var(--red)', rationale:'Heavy pressing day. Two maximal compound lifts with full 3-minute rest, then supportive accessory volume. Force output first — nothing competes with the bar.',
          blocks:[
            {label:'Compound Block · Rest 180 sec', exs:[
              {id:'st-bench', name:'Flat Barbell Press', badge:'compound', sets:5, w:185, r:5, rest:180, compound:true,
               why:'Heavy-load horizontal pressing. At 85%+ of 1RM the flat barbell press trains maximal motor-unit recruitment across chest, anterior delt and triceps.',
               cues:['Retract and depress scapulae into the bench.','Bar to mid-chest, forearms vertical at the bottom.','Leg drive through the floor. Full lockout, no bounce.']},
              {id:'st-ohp', name:'Seated DB Shoulder Press', badge:'compound', sets:4, w:55, r:5, rest:180, compound:true,
               why:'Heavy overhead pressing builds pressing strength the bench cannot — scapular-plane stability under maximal load with independent-arm control.',
               cues:['Back flat against the pad. Core braced.','Press to full lockout without shrugging.','Lower to ear level under control — no bounce out of the bottom.']},
            ]},
            {label:'Accessory Block · Rest 90 sec', exs:[
              {id:'st-incdb', name:'Incline DB Press', badge:'isolation', sets:3, w:60, r:8, rest:90, compound:false,
               why:'Hypertrophy-range support work for the pressing muscles. Accessories after the main lifts grow the muscle that expresses the strength — without stealing recovery from the bar work.',
               cues:['Bench at 30°.','Full stretch at the bottom without shoulder strain.','2-sec eccentric every rep.']},
              {id:'st-push', name:'Tricep Rope Pushdown', badge:'isolation', sets:3, w:65, r:8, rest:90, compound:false,
               why:'Lockout strength lives in the triceps. Direct moderate-rep work here directly supports the top half of every press.',
               cues:['Slight forward hinge.','Full extension, 1-sec squeeze.','Elbows pinned to sides.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'st-db', name:'Dead Bug', badge:'core', sets:3, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Anti-extension bracing is the same skill that keeps the trunk rigid under a heavy bar.',
               cues:['Lower back pressed to floor throughout.','Opposite arm and leg lower slowly.','10 per side = 1 set.']},
              {id:'st-sp', name:'Side Plank', badge:'core', sets:3, w:0, r:35, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Lateral core stiffness transfers directly to staying rigid under maximal loads.',
               cues:['Elbow under shoulder, hips stacked.','Drive hips up — no sag.','35 sec each side.']},
            ]}
          ]
        },
        { key:'day2', label:'Day 2 · Lower Hinge Strength', color:'var(--orange)', rationale:'Heavy hip-hinge day. The posterior chain moves the most load of any pattern — long rest, low reps, maximal intent on every set.',
          blocks:[
            {label:'Compound Block · Rest 180 sec', exs:[
              {id:'st-rdl', name:'Romanian Deadlift', badge:'compound', sets:5, w:205, r:5, rest:180, compound:true,
               why:'The heaviest hinge available without floor-pull setup. At 5s and below the RDL trains hamstring and erector strength that carries every other lower lift.',
               cues:['Hips back, bar against the legs the whole descent.','Neutral spine — brace before every rep.','Drive hips through at the top. No lumbar finish.']},
              {id:'st-hip', name:'Hip Thrust', badge:'compound', sets:4, w:205, r:5, rest:180, compound:true,
               why:'Maximal glute force production at the hip — the strongest joint action in the body, loaded directly.',
               cues:['Bench at shoulder-blade base.','Drive through the full foot to lockout.','Chin tucked, ribs down — no hyperextension.']},
            ]},
            {label:'Accessory Block · Rest 90 sec', exs:[
              {id:'st-curl', name:'Lying Leg Curl', badge:'isolation', sets:3, w:95, r:8, rest:90, compound:false,
               why:'Direct hamstring hypertrophy support for the hinge — knee-flexion work the RDL cannot provide.',
               cues:['Hips pressed into the pad.','Full extension every rep.','3-sec eccentric.']},
              {id:'st-calf', name:'Standing Calf Raise', badge:'isolation', sets:3, w:180, r:10, rest:90, compound:false,
               why:'Ankle stiffness under load supports every standing heavy lift.',
               cues:['Full hang at the bottom, 1-sec pause.','Full rise, 1-sec squeeze.','No bouncing.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'st-be', name:'Back Extension', badge:'core', sets:3, w:0, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Erector endurance is the insurance policy on every heavy hinge.',
               cues:['Neutral spine throughout.','Rise to straight — never hyperextended.','2-sec hold at top.']},
              {id:'st-rc', name:'Reverse Crunch', badge:'core', sets:3, w:0, r:15, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Loads the rectus through hip flexion after a heavy hinge session.',
               cues:['Curl hips off the floor with the abs, not momentum.','3-sec lower.','Feet never touch down between reps.']},
            ]}
          ]
        },
        { key:'day3', label:'Day 3 · Upper Pull Strength', color:'var(--red)', rationale:'Heavy pulling day. Balances the pressing work and builds the upper-back strength that anchors every big lift.',
          blocks:[
            {label:'Compound Block · Rest 180 sec', exs:[
              {id:'st-pull', name:'Lat Pulldown', badge:'compound', sets:5, w:140, r:5, rest:180, compound:true,
               why:'Heavy vertical pulling at low reps builds lat and grip strength with precise load control set to set.',
               cues:['Chest up, slight lean back.','Pull to upper chest — elbows down and back.','2-sec controlled return, full stretch.']},
              {id:'st-row', name:'Seated Cable Row', badge:'compound', sets:4, w:150, r:5, rest:180, compound:true,
               why:'Heavy horizontal pulling loads the mid-back — the platform every press and hinge braces against.',
               cues:['Neutral spine, no torso swing.','Pull to the sternum, squeeze the shoulder blades.','Full protraction at the stretch.']},
            ]},
            {label:'Accessory Block · Rest 90 sec', exs:[
              {id:'st-hc', name:'Hammer Curl', badge:'isolation', sets:3, w:30, r:8, rest:90, compound:false,
               why:'Elbow-flexor and forearm support for heavy pulling grip.',
               cues:['Neutral grip, elbows pinned.','No swing.','Squeeze at the top.']},
              {id:'st-fp', name:'Face Pull', badge:'isolation', sets:3, w:45, r:12, rest:90, compound:false,
               why:'Rear-delt and external-rotator health work — the counterweight to a heavy pressing program.',
               cues:['Pull to eye level, elbows high.','Thumbs point behind you at the finish.','Light and strict.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'st-hkr', name:'Hanging Knee Raise', badge:'core', sets:3, w:0, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Hip flexion from a hang builds the grip endurance heavy pulling demands.',
               cues:['Full hang.','Knees to hip height, controlled.','3-sec lower, no swing.']},
              {id:'st-db3', name:'Dead Bug', badge:'core', sets:3, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Anti-extension bracing, second exposure of the week.',
               cues:['Lower back pressed to floor.','Slow contralateral reach.','10 per side = 1 set.']},
            ]}
          ]
        },
        { key:'day4', label:'Day 4 · Lower Quad Strength', color:'var(--orange)', rationale:'Heavy knee-dominant day. The squat pattern under maximal load closes the week — the single biggest driver of total-body strength.',
          blocks:[
            {label:'Compound Block · Rest 180 sec', exs:[
              {id:'st-hack', name:'Hack Squat', badge:'compound', sets:5, w:230, r:5, rest:180, compound:true,
               why:'Maximal knee-dominant loading with the spine guided — lets the quads express full force at 85%+ without technique becoming the limiter.',
               cues:['Feet mid-platform, shoulder width.','Depth to parallel or below, under control.','Drive through the full foot — knees track the toes.']},
              {id:'st-bss', name:'Bulgarian Split Squat', badge:'compound', sets:3, w:40, r:6, rest:180, compound:true,
               why:'Heavy unilateral strength evens left-right force output and stabilizes the hip under load.',
               cues:['Front shin vertical.','Torso slightly forward, hips square.','Drive through the front heel.']},
            ]},
            {label:'Accessory Block · Rest 90 sec', exs:[
              {id:'st-ext', name:'Leg Extension', badge:'isolation', sets:3, w:90, r:10, rest:90, compound:false,
               why:'Direct quad hypertrophy support for the squat, where the quads straighten the knee.',
               cues:[LEG_EXTENSION_RECLINE_CUE,'Pad at the base of the shin.','1-sec squeeze at full extension.','Controlled return.']},
              {id:'st-calf2', name:'Standing Calf Raise', badge:'isolation', sets:3, w:180, r:10, rest:90, compound:false,
               why:'Second weekly calf exposure.',
               cues:['Full stretch at the bottom.','Full rise, 1-sec squeeze.','No bouncing.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'st-aw', name:'Ab Wheel Rollout', badge:'core', sets:3, w:0, r:8, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Hard anti-extension work — the trunk rigidity heavy squatting runs on.',
               cues:['Roll out slowly, back neutral.','Only as far as form holds.','Pull back with the abs.']},
              {id:'st-sp4', name:'Side Plank', badge:'core', sets:3, w:0, r:35, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Lateral stiffness, second exposure — closes the week.',
               cues:['Elbow under shoulder, hips stacked.','No sag.','35 sec each side.']},
            ]}
          ]
        }
      ]
    },
    maintenance: {
      4: [
        { key:'day1', label:'Day 1 · Upper Push Maintain', color:'var(--red)', rationale:'Efficient pressing day. Moderate loads, 2-3 reps in reserve, MAV-level volume — everything needed to hold the adaptation, nothing more.',
          blocks:[
            {label:'Compound Block · Rest 120 sec', exs:[
              {id:'mt-bench', name:'DB Bench Press', badge:'compound', sets:3, w:60, r:8, rest:120, compound:true,
               why:'The pressing pattern at 65-80% keeps chest, delt and tricep strength exactly where you built it — retention needs far less than growth did.',
               cues:['Scapulae set into the bench.','Full range, controlled eccentric.','Stop 2-3 reps shy of failure.']},
              {id:'mt-press', name:'Arnold Press', badge:'compound', sets:3, w:35, r:8, rest:120, compound:true,
               why:'Full-delt pressing keeps every head trained in one time-efficient movement.',
               cues:['Rotate out as you press.','Core braced, no lumbar arch.','Controlled tempo throughout.']},
            ]},
            {label:'Accessory Block · Rest 60 sec', exs:[
              {id:'mt-lat', name:'Cable Lateral Raise', badge:'isolation', sets:2, w:15, r:12, rest:60, compound:false,
               why:'Two hard sets is retention volume for the lateral delt.',
               cues:['Lead with the elbow.','Stop at shoulder height.','Slow negative.']},
              {id:'mt-push', name:'Tricep Rope Pushdown', badge:'isolation', sets:2, w:55, r:10, rest:60, compound:false,
               why:'Minimum effective tricep work to hold pressing lockout strength.',
               cues:['Elbows pinned.','Full extension, 1-sec squeeze.','Strict form.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'mt-db', name:'Dead Bug', badge:'core', sets:2, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Core control maintained with two quality sets.',
               cues:['Lower back pressed to floor.','Slow contralateral reach.','10 per side = 1 set.']},
              {id:'mt-sp', name:'Side Plank', badge:'core', sets:2, w:0, r:30, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Lateral core stiffness held at maintenance dose.',
               cues:['Hips stacked, body straight.','No sag.','30 sec each side.']},
            ]}
          ]
        },
        { key:'day2', label:'Day 2 · Lower Hinge Maintain', color:'var(--orange)', rationale:'Posterior-chain day at retention dose. The hinge pattern stays greased, hamstrings and glutes hold their size, and the session stays short.',
          blocks:[
            {label:'Compound Block · Rest 120 sec', exs:[
              {id:'mt-rdl', name:'Romanian Deadlift', badge:'compound', sets:3, w:155, r:8, rest:120, compound:true,
               why:'Three moderate sets keep hinge strength and hamstring tissue exactly where the last block left them.',
               cues:['Hips back, bar on the legs.','Neutral spine.','Drive hips through at the top.']},
              {id:'mt-hip', name:'Hip Thrust', badge:'compound', sets:3, w:155, r:8, rest:120, compound:true,
               why:'Direct glute loading at retention volume.',
               cues:['Drive through the full foot.','1-sec hold at lockout.','Ribs down, no hyperextension.']},
            ]},
            {label:'Accessory Block · Rest 60 sec', exs:[
              {id:'mt-curl', name:'Lying Leg Curl', badge:'isolation', sets:2, w:85, r:10, rest:60, compound:false,
               why:'Knee-flexion hamstring work the hinge misses — two sets holds it.',
               cues:['Hips pressed into the pad.','Full range.','3-sec eccentric.']},
              {id:'mt-calf', name:'Standing Calf Raise', badge:'isolation', sets:2, w:160, r:12, rest:60, compound:false,
               why:'Retention dose for the calves.',
               cues:['Full stretch, full rise.','1-sec pauses.','No bouncing.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'mt-be', name:'Back Extension', badge:'core', sets:2, w:0, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Erector endurance maintained alongside the hinge.',
               cues:['Neutral spine.','Rise to straight, never past.','2-sec hold.']},
              {id:'mt-rc', name:'Reverse Crunch', badge:'core', sets:2, w:0, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Rectus abdominis work at maintenance dose.',
               cues:['Curl hips with the abs.','Slow lower.','No momentum.']},
            ]}
          ]
        },
        { key:'day3', label:'Day 3 · Upper Pull Maintain', color:'var(--red)', rationale:'Pulling day at retention dose. Back size and posture work stay intact on six working sets.',
          blocks:[
            {label:'Compound Block · Rest 120 sec', exs:[
              {id:'mt-pull', name:'Lat Pulldown', badge:'compound', sets:3, w:110, r:8, rest:120, compound:true,
               why:'Vertical pull at 65-80% holds lat strength and width.',
               cues:['Chest up.','Pull to upper chest.','2-sec controlled return.']},
              {id:'mt-row', name:'Seated Cable Row', badge:'compound', sets:3, w:120, r:8, rest:120, compound:true,
               why:'Horizontal pull keeps mid-back thickness and posture.',
               cues:['No torso swing.','Squeeze the blades at the sternum.','Full stretch each rep.']},
            ]},
            {label:'Accessory Block · Rest 60 sec', exs:[
              {id:'mt-hc', name:'Hammer Curl', badge:'isolation', sets:2, w:25, r:10, rest:60, compound:false,
               why:'Two sets holds elbow-flexor size.',
               cues:['Neutral grip.','No swing.','Squeeze at the top.']},
              {id:'mt-fp', name:'Face Pull', badge:'isolation', sets:2, w:40, r:12, rest:60, compound:false,
               why:'Shoulder-health work stays in even at minimum volume.',
               cues:['Pull to eye level.','Elbows high.','Strict and light.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'mt-hkr', name:'Hanging Knee Raise', badge:'core', sets:2, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Hanging hip-flexion core work plus grip, maintenance dose.',
               cues:['Full hang.','Controlled raise.','3-sec lower.']},
              {id:'mt-db3', name:'Dead Bug', badge:'core', sets:2, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Second core-control exposure of the week.',
               cues:['Back pressed to floor.','Slow reach.','10 per side = 1 set.']},
            ]}
          ]
        },
        { key:'day4', label:'Day 4 · Lower Quad Maintain', color:'var(--orange)', rationale:'Knee-dominant day closes the week at retention dose. Quads and single-leg stability hold with a fraction of a growth block\u2019s volume.',
          blocks:[
            {label:'Compound Block · Rest 120 sec', exs:[
              {id:'mt-gob', name:'Goblet Squat', badge:'compound', sets:3, w:70, r:8, rest:120, compound:true,
               why:'The squat pattern maintained with minimal setup cost — fits the goal\u2019s flexible-scheduling definition.',
               cues:['Elbows inside the knees at depth.','Chest tall.','Drive through the full foot.']},
              {id:'mt-bss', name:'Bulgarian Split Squat', badge:'compound', sets:3, w:25, r:8, rest:120, compound:true,
               why:'Unilateral strength and balance retained per leg.',
               cues:['Front shin vertical.','Hips square.','Drive through the front heel.']},
            ]},
            {label:'Accessory Block · Rest 60 sec', exs:[
              {id:'mt-ext', name:'Leg Extension', badge:'isolation', sets:2, w:70, r:12, rest:60, compound:false,
               why:'Direct quad work at retention dose.',
               cues:[LEG_EXTENSION_RECLINE_CUE,'1-sec squeeze at extension.','Controlled return.','No crashing.']},
              {id:'mt-calf2', name:'Standing Calf Raise', badge:'isolation', sets:2, w:160, r:12, rest:60, compound:false,
               why:'Second weekly calf exposure at maintenance volume.',
               cues:['Full range.','1-sec pauses top and bottom.','No bouncing.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'mt-aw', name:'Ab Wheel Rollout', badge:'core', sets:2, w:0, r:8, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Anti-extension strength held with two hard sets.',
               cues:['Slow rollout, neutral back.','Range only as far as form holds.','Pull back with the abs.']},
              {id:'mt-sp4', name:'Side Plank', badge:'core', sets:2, w:0, r:30, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Closes the week — lateral stiffness at maintenance dose.',
               cues:['Hips stacked.','No sag.','30 sec each side.']},
            ]}
          ]
        }
      ]
    }
  };

  // ── BUG-31: substitution pool used by dedupeConsecutiveDays backfill ──────
  // Exercises chosen to fit pull/push/isolation slots without naming anything
  // that already appears in the standard 4-day bases, minimising collision risk.
  // GEN-fix (persona-matrix R9): each sub now carries the equipment tier it
  // actually requires so the backfill loop below can skip anything above the
  // user's requested tier — previously these had no tier field at all, so a
  // 'home' (bodyweight-only) user could get backfilled a cable/DB exercise.
  const SUBSTITUTIONS = [
    {id:'sub-sarm',  name:'Single-Arm DB Row',     badge:'isolation', tier:'hotel_gym', sets:3, w:60, r:12, rest:60, compound:false,
     why:'Unilateral pull — catches dominant-side compensation when bilateral rows are the only remaining pull.',
     cues:['Row to hip, not chest.','Let shoulder drop at bottom — full protraction.']},
    {id:'sub-sapl',  name:'Straight-Arm Pulldown', badge:'isolation', tier:'full_gym', sets:3, w:40, r:15, rest:45, compound:false,
     why:'Lat work through a full arc with the elbows held straight, so the arms do not curl the load. Ideal pull-day filler.',
     cues:['Arms straight throughout.','Drive elbows toward hips — squeeze lats at bottom.']},
    {id:'sub-rfly',  name:'Reverse Fly',            badge:'isolation', tier:'hotel_gym', sets:3, w:15, r:15, rest:45, compound:false,
     why:'Rear delt isolation for shoulder health on pull-focused days.',
     cues:['Slight forward lean. Lead with elbows wide.','Light weight — corrective work.']},
    {id:'sub-dbsp',  name:'DB Shoulder Press',      badge:'compound',  tier:'hotel_gym', sets:3, w:30, r:12, rest:75, compound:true,
     why:'Overhead push pattern to maintain delt compound volume when primary is stripped.',
     cues:['Press overhead. Elbows slightly in front.','No lumbar arch — brace throughout.']},
    {id:'sub-bayrow',name:'Bayesian Cable Curl',    badge:'isolation', tier:'full_gym', sets:3, w:25, r:12, rest:45, compound:false,
     why:'Bicep isolation with cable behind body — unique stretch position unavailable from standard curls.',
     cues:['Cable at hip height behind body.','Curl with shoulder pinned back.']},
    {id:'sub-lrow',  name:'Landmine Row',            badge:'compound',  tier:'full_gym', sets:3, w:70, r:10, rest:75, compound:true,
     why:'Compound pull with neutral grip — different stimulus than cable row.',
     cues:['Hinge at hip. Drive elbow to hip. Chest tall throughout.']},
    {id:'sub-ipu',   name:'Incline Push-Up',        badge:'isolation', tier:'home', sets:3, w:0, r:15, rest:45, compound:false,
     why:'Push filler — hands elevated on a chair/counter reduces load versus a standard push-up, useful when the push-day pool is already exhausted.',
     cues:['Hands on a stable elevated surface, body in a straight line.','Lower chest to the surface, press back up.']},
    {id:'sub-bpa',   name:'Band Pull-Apart',        badge:'isolation', tier:'home', sets:3, w:0, r:20, rest:30, compound:false,
     why:'Rear-delt/upper-back filler — safe volume add when the pull-day pool is already exhausted.',
     cues:['Arms straight, band or towel at chest height.','Pull apart squeezing shoulder blades together; control the return.']},
    // BUG-58: home tier only had 2 backfill candidates above, so 3/5/6-day
    // rotations (which cycle the small home pool faster than 2/4-day) ran out
    // of non-colliding subs and left days permanently short. The 6 entries
    // below are not new exercises — each is copied verbatim (name/why/cues)
    // from its already-tagged, already-cited 'home'-tier EXERCISE_BANK entry
    // (see 'table-inverted-row', 'diamond-push-up', 'bodyweight-squat',
    // 'bodyweight-single-leg-rdl', 'glute-bridge', 'prone-t-raise' above),
    // so no new muscle-group tag or oneRmFactor is being invented — spanning
    // push/pull/legs/glutes so a 2-short day has enough non-colliding options.
    {id:'sub-tir',   name:'Table Inverted Row',     badge:'compound',  tier:'home', sets:3, w:0, r:12, rest:60, compound:true,
     why:'A bodyweight pulling compound — a sturdy table (or two chairs and a broomstick) substitutes for a bar. Trains the same horizontal pull pattern as a barbell or dumbbell row.',
     cues:['Lie under a sturdy table, hands gripping the edge, body straight.','Pull chest toward the table edge, squeezing shoulder blades together.']},
    {id:'sub-dpu',   name:'Diamond Push-Up',        badge:'isolation', tier:'home', sets:3, w:0, r:15, rest:45, compound:false,
     why:'The narrow diamond hand position shifts a standard push-up’s load heavily onto the triceps. Direct triceps mass work.',
     cues:['Hands together under the chest forming a diamond.','Lower until the chest nearly touches the hands, elbows tucked; press to lockout.']},
    {id:'sub-bwsq',  name:'Bodyweight Squat',       badge:'compound',  tier:'home', sets:3, w:0, r:15, rest:60, compound:true,
     why:'The bodyweight squat pattern — full knee and hip flexion trains the quads through a complete range of motion. The foundational lower-body compound when no external load is available.',
     cues:['Feet shoulder-width, sit hips back and down — knees track over toes.','Drive through the whole foot to stand; chest tall throughout.']},
    {id:'sub-slrdl', name:'Single-Leg Romanian Deadlift', badge:'compound', tier:'home', sets:3, w:0, r:12, rest:60, compound:true,
     why:'The bodyweight hip-hinge compound — balancing on one leg increases hamstring and glute demand to compensate for the lack of external load. Trains the same hip-extension pattern as the barbell RDL.',
     cues:['Stand tall, hinge forward while the free leg extends straight back.','Keep hips square; squeeze the glute and hamstring to return to standing.']},
    {id:'sub-glb',   name:'Glute Bridge',           badge:'isolation', tier:'home', sets:3, w:0, r:15, rest:45, compound:false,
     why:'Identical mechanics to hip thrust but performed on the floor. Shorter ROM but identical glute squeeze at the top. The go-to glute exercise when no bench is available.',
     cues:['Supine on floor, feet flat and close to hips.','Drive through heels; lift hips until body is a plank; squeeze glutes hard at top.']},
    {id:'sub-ptr',   name:'Prone T-Raise',          badge:'isolation', tier:'home', sets:3, w:0, r:15, rest:45, compound:false,
     why:'The T-raise targets the middle trapezius and posterior delt — upper-back health filler distinct from the pull-day compounds.',
     cues:['Lie face down; arms straight out to the sides (T position), thumbs up.','Lift arms by squeezing shoulder blades; lower slowly with full range of motion.']},
  ];

  // Exercise ids are the tracker's DOM identity — logSet() resolves a card with
  // getElementById, which returns the FIRST match — so an id must be unique across
  // the whole program. build5 renumbers Upper Pull/Lower Quad to day4/day5, build6
  // reuses the same Push/Pull/Legs days for A and B, and build2 merges four days
  // into two, all without re-stamping ids; a set logged on the later day was then
  // written as the earlier day's exercise (and could write a false PR). Re-derive
  // every 'dayN-<slot>' id from the day it actually lands on; suffix any remaining
  // same-day clash. Returns copies; nothing else keys on ex.id.
  const ensureUniqueExerciseIds = (program) => {
    if (!Array.isArray(program)) return program;
    const seen = new Set();
    return program.map(day => ({ ...day, blocks: (day.blocks || []).map(b => ({
      ...b, exs: (b.exs || []).map(e => {
        if (!e || !e.id) return e;
        const slot = /^day\d+-(.+)$/.exec(e.id);
        const base = slot && day.key ? `${day.key}-${slot[1]}` : e.id;
        let id = base;
        for (let n = 2; seen.has(id); n++) id = `${base}-${n}`;
        seen.add(id);
        return id === e.id ? e : { ...e, id };
      }),
    })) }));
  };

  // ── BUG-31: remove consecutive-day exercise name collisions ──────────────
  // Operates on name.trim().toLowerCase() — catches id-mismatches like
  // s5-ap ("Arnold Press") vs tr-press ("Arnold Press").
  // Applied at the end of build5(), ppl(), and build2() before returning.
  const dedupeConsecutiveDays = (days, { wrap = false, minPerDay = 4 } = {}) => {
    // Shallow-clone block arrays so the hand-authored 4-day bases are untouched.
    const result = days.map(day => ({
      ...day,
      blocks: day.blocks.map(b => ({ ...b, exs: b.exs ? [...b.exs] : [] }))
    }));

    // GEN-fix (persona-matrix R6): core exercises are exempted from cross-day
    // collision tracking the same way cardio already is (see cardioPool reuse
    // comment above) — repeating Plank/Dead Bug across training days is normal
    // ab programming, not a duplicate-lift bug. Without this, a small tier's
    // core pool (e.g. 'home', 7 entries) can pick the same pair on both days
    // of a 2-day split, dedup strips day 2's as "duplicates," and the block
    // is left empty since backfill deliberately skips core blocks.
    const getNames = (day) => {
      const s = new Set();
      for (const b of day.blocks) {
        if (b.cardio) continue;
        for (const ex of b.exs) { if (!ex.cardioOnly && !ex.isCore) s.add(ex.name.trim().toLowerCase()); }
      }
      return s;
    };

    // Count non-cardio, non-core exercises — the "main" work that must meet minPerDay.
    const countMain = (day) => {
      let n = 0;
      for (const b of day.blocks) {
        if (b.cardio) continue;
        for (const ex of b.exs) { if (!ex.cardioOnly && !ex.isCore) n++; }
      }
      return n;
    };

    const pairs = [];
    for (let i = 0; i < result.length - 1; i++) pairs.push([i, i + 1]);
    if (wrap && result.length > 1) pairs.push([result.length - 1, 0]);

    for (const [pi, ci] of pairs) {
      const prevNames = getNames(result[pi]);

      // Remove from the later day any exercise whose name already appears on the earlier day.
      for (const b of result[ci].blocks) {
        if (b.cardio) continue;
        b.exs = b.exs.filter(ex =>
          ex.cardioOnly || ex.isCore || !prevNames.has(ex.name.trim().toLowerCase())
        );
      }

      // Backfill if removal dropped the day below minPerDay.
      const shortage = minPerDay - countMain(result[ci]);
      if (shortage > 0) {
        const currNames = getNames(result[ci]);
        const nextNames = ci + 1 < result.length ? getNames(result[ci + 1]) : new Set();
        let filled = 0;

        for (const sub of SUBSTITUTIONS) {
          if (filled >= shortage) break;
          // GEN-fix (persona-matrix R9): never backfill an exercise whose
          // required tier exceeds the user's requested equipment tier.
          const TIER_RANK = { home:0, hotel_gym:1, full_gym:2 };
          if ((TIER_RANK[sub.tier] ?? 2) > (TIER_RANK[tier] ?? 2)) continue;
          const key = sub.name.trim().toLowerCase();
          // Skip if it would collide with prev, curr, or next day.
          if (currNames.has(key) || prevNames.has(key) || nextNames.has(key)) continue;

          // Append to the last non-cardio non-core block; if none, insert before cardio.
          let placed = false;
          for (let bi = result[ci].blocks.length - 1; bi >= 0; bi--) {
            const b = result[ci].blocks[bi];
            if (!b.cardio && !(b.label || '').toLowerCase().includes('core')) {
              b.exs.push(sub);
              placed = true;
              break;
            }
          }
          if (!placed) {
            const at = result[ci].blocks.findIndex(b => b.cardio);
            result[ci].blocks.splice(
              at >= 0 ? at : result[ci].blocks.length,
              0,
              { label:'Supplemental Block', exs:[sub] }
            );
          }
          currNames.add(key);
          filled++;
        }

        if (filled < shortage) {
          console.warn(`[dedup] ${result[ci].key}: day short by ${shortage - filled} after dedup — no clean substitute available`);
        }
      }
    }

    return result;
  };

  // Accessory slot n (0-based acc1..acc3) of a base day, by ROLE not array position.
  // Generated days stamp the role in the id (tmpl.key+'-a'+n); a short session /
  // beginner drops one slot (D28), which shifts positions, so positional picks
  // would silently grab a different muscle's lift. Static fallback days carry no
  // role ids — positional there, exactly as before.
  const accOf = (day, n) => {
    // By LABEL first: generated upper days now carry a Balance Block between the Compound and
    // Accessory blocks, so "the block at index 1" stopped meaning "the accessories" (measured:
    // the 2-day week silently lost an accessory and stacked a 7th set on Barbell Row instead).
    // Static fallback days label their blocks differently and keep the positional lookup.
    const blk = day?.blocks?.find(b => b.label === 'Accessory Block') || day?.blocks?.find((b, i) => i === 1 && b.label !== 'Balance Block');
    const exs = blk?.exs || [];
    return exs.some(e => /-a\d$/.test(e?.id || '')) ? exs.find(e => (e?.id || '').endsWith('-a' + n)) : exs[n];
  };
  // 3-day versions: compress to Push/Pull/Legs
  const ppl = (base4) => {
    const [ua, la, ub, lb] = base4;
    // GEN-fix: locate cardio/core by block shape, NOT position — the generated
    // base days now carry a Core Block at index 2, so la.blocks[2] is no
    // longer guaranteed to be the cardio finisher.
    const legsCardio = (la.blocks.find(b=>b.cardio) || lb.blocks.find(b=>b.cardio) || {exs:[]}).exs[0] || null;
    const legsCore = la.blocks.find(b => !b.cardio && (b.label||'').toLowerCase().includes('core')) || null;
    const legsBlocks = [
      // BUG: la.blocks[0].exs[1] is the hinge day's SECOND compound — it belongs in the
      // Compound Block, not tacked onto the accessory tail after isolations (R3 mis-order).
      { label:'Compound Block', exs:[ la.blocks[0].exs[0], lb.blocks[0].exs[0], la.blocks[0].exs[1] ].filter(Boolean) },
      { label:'Accessory Block', exs:[ accOf(la, 0), accOf(lb, 0) ].filter(Boolean) },
    ];
    if (legsCore) legsBlocks.push({ ...legsCore, exs:[...legsCore.exs] });
    if (legsCardio) legsBlocks.push({ label:'Zone 2 · 22 min', cardio:true, exs:[ {...legsCardio, duration:22} ] });
    return dedupeConsecutiveDays([
      { ...ua, key:'day1', label:'Day 1 · Push', rationale: ua.rationale },
      { ...ub, key:'day2', label:'Day 2 · Pull', rationale: ub.rationale },
      { key:'day3', label:'Day 3 · Legs', color:'var(--amber)', rationale:'Combined lower day — hinge and squat patterns in one session.',
        blocks: legsBlocks
      }
    ]);
  };

  // ── TASK-3 / C4: pressing dedup — LEGACY-FALLBACK-ONLY ────────────────────
  // The bank builds the Shoulders+Arms day against the shared `used` set, so a
  // bank-supplied day can never duplicate another day's press at selection time.
  // This machinery therefore only runs when build5 falls back to the hardcoded
  // shoulders day (bank couldn't fill it), where Day 1 vs Day 3 are NON-adjacent
  // and dedupeConsecutiveDays never sees the collision. Substitution hierarchy
  // after C4: (1) bank selection with `used` exclusion — primary, (2)
  // dedupeConsecutiveDays + SUBSTITUTIONS — universal final safety net, (3)
  // dedupePressingBuild5 — hardcoded-fallback shoulders day only.
  const PRESS_ALTERNATES = [
    {id:'s5-ap-arnold',  name:'Arnold Press',            badge:'compound', sets:4, w:40, r:10, rest:90, compound:true,
     why:'Full three-head delt recruitment in one movement.',
     cues:['Palms facing you at start. Rotate through press.','Elbows in front of torso plane throughout.']},
    {id:'s5-ap-dbsp',    name:'Seated DB Shoulder Press', badge:'compound', sets:4, w:45, r:10, rest:90, compound:true,
     why:'Strict vertical press — maximal anterior/medial delt load with back support removing momentum.',
     cues:['Press straight up, stack wrists over elbows.','Ribs down, brace — no lumbar arch.']},
    {id:'s5-ap-ohp',     name:'Barbell Overhead Press',   badge:'compound', sets:4, w:75, r:8,  rest:90, compound:true,
     why:'Heavy-load overhead press — total shoulder-girdle strength.',
     cues:['Bar over mid-foot. Squeeze glutes, press, shrug at top.','Head through the window at lockout.']},
    {id:'s5-ap-pushpress',name:'Push Press',              badge:'compound', sets:4, w:85, r:6,  rest:90, compound:true,
     why:'Leg drive overloads the delts beyond strict-press capacity for a power stimulus.',
     cues:['Short dip — knees only.','Drive through the dip, finish with the arms.']},
    {id:'s5-ap-zpress',  name:'Z-Press',                  badge:'compound', sets:4, w:55, r:8,  rest:90, compound:true,
     why:'Seated-on-floor press removes all leg and back contribution — pure shoulder plus core stability.',
     cues:['Legs straight on the floor, tall spine.','Press without leaning back.']},
  ];

  const isPress = (name) => /press|bench|\bdip\b|push-up/i.test(name || '');

  const dedupePressingBuild5 = (days) => {
    const shoulders = days.find(d => d.key === 'day3');
    if (!shoulders) return days;
    // pressing names used on every OTHER day
    const otherPress = new Set();
    days.forEach(d => {
      if (d === shoulders) return;
      (d.blocks || []).forEach(b => { if (b.cardio) return;
        (b.exs || []).forEach(ex => { if (ex && !ex.cardioOnly && isPress(ex.name)) otherPress.add(ex.name.trim().toLowerCase()); });
      });
    });
    // every name in the whole split — so we never swap into another collision
    const allNames = new Set();
    days.forEach(d => (d.blocks || []).forEach(b => (b.exs || []).forEach(ex => ex && allNames.add(ex.name.trim().toLowerCase()))));
    // swap the shoulders-day compound press if it collides
    for (const b of shoulders.blocks) {
      if (b.cardio) continue;
      for (let i = 0; i < b.exs.length; i++) {
        const ex = b.exs[i];
        if (ex && ex.compound && isPress(ex.name) && otherPress.has(ex.name.trim().toLowerCase())) {
          const alt = PRESS_ALTERNATES.find(a => !allNames.has(a.name.trim().toLowerCase()));
          if (alt) {
            b.exs[i] = { ...alt };
            allNames.add(alt.name.trim().toLowerCase());
          }
        }
      }
    }
    return days;
  };

  // 5-day: add dedicated shoulder/arms day
  const build5 = (base4) => {
    const [ua, la, ub, lb] = base4;
    // Bank-driven Shoulders + Arms day (attached by buildDynamicProgram). The
    // hardcoded block remains ONLY as an emergency fallback if the bank can't
    // fill the day (e.g. severe injury filter wiping all delt/arm candidates).
    const shoulders = base4.shouldersArmsDay || {
      key:'day3', label:'Day 3 · Shoulders + Arms', color:'var(--teal,#38d9c0)', rationale:'Dedicated delt and arm session. Fresh shoulders after Day 1 push.',
      blocks:[
        { label:'Shoulder Block · Rest 90 sec', exs:[
          {id:'s5-ap', name:'Arnold Press', badge:'compound', sets:4, w:40, r:10, rest:90, compound:true,
           why:'Full three-head delt recruitment in one movement.',
           cues:['Palms facing you at start. Rotate through press.','Elbows in front of torso plane throughout.']},
          {id:'s5-lat',name:'Cable Lateral Raise', badge:'isolation', sets:4, w:25, r:15, rest:60, compound:false,
           why:'Volume on the lateral delt — the V-taper builder.',
           cues:['Lead with elbow. Stop at shoulder height.','4-sec negative.']},
          {id:'s5-fp', name:'Face Pull', badge:'isolation', sets:3, w:35, r:20, rest:45, compound:false,
           why:'External rotation work — mandatory shoulder health.',
           cues:['Pull to ears. External rotate at end. Light weight.']},
        ]},
        { label:'Arms Block · Rest 75 sec', exs:[
          {id:'s5-ohe',name:'Tricep Overhead Extension', badge:'isolation', sets:3, w:65, r:12, rest:75, compound:false,
           why:'The long head is the only triceps head that crosses the shoulder, so lifting the arm overhead trains it at a long length. In a 12-week trial in 21 untrained adults, overhead cable elbow extensions grew the whole triceps about 1.4 times as much as arm-at-side extensions at the same sets, reps and relative load, lateral and medial heads included, with lighter weights (Maeo et al. 2023, DOI 10.1080/17461391.2022.2100279).',
           cues:['Elbows narrow and forward. Forearm only moves.']},
          {id:'s5-pd', name:'Tricep Rope Pushdown', badge:'isolation', sets:3, w:80, r:12, rest:75, compound:false,
           why:'Arm-at-side triceps finisher (overhead work grew the long head and the lateral and medial heads more in untrained adults: Maeo et al. 2023, DOI 10.1080/17461391.2022.2100279).',
           cues:['15° lean. Full extension. Drop set on last set.']},
          {id:'s5-ic', name:'Incline DB Curl', badge:'isolation', sets:3, w:27, r:12, rest:75, compound:false,
           why:'Stretch position bicep loading — the long head works at long length.',
           cues:['Arms hang straight. Supinate through curl.','3-sec negative.']},
          {id:'s5-hc', name:'Hammer Curl', badge:'isolation', sets:3, w:35, r:12, rest:75, compound:false,
           why:'Brachialis development — physically pushes bicep up.',
           cues:['Elbow pinned. Strict alternating.']},
        ]},
        { label:'Zone 2 · 22 min', cardio:true, exs:[
          {id:'s5-card', name:'Stationary Bike — Zone 2', badge:'cardio', cardioOnly:true,
           cardioDesc:'Low-impact finisher after upper-body accessory work. Steady cadence, easy resistance.', zone:'HR 120–140 BPM', duration:22}
        ]}
      ]
    };
    const days5 = [ua, la, shoulders,
      {...ub, key:'day4', label: ub.label.replace(/^Day \d+/, 'Day 4')},
      {...lb, key:'day5', label: lb.label.replace(/^Day \d+/, 'Day 5')}];
    // C4: bank-built shoulders day already dedupes at selection time (shared
    // `used` set) — legacy press-swap only guards the hardcoded fallback.
    return dedupeConsecutiveDays(base4.shouldersArmsDay ? days5 : dedupePressingBuild5(days5));
  };

  // 2-day: Full Body A/B — push+hinge / pull+quad
  const build2 = (base4) => {
    const [ua, la, ub, lb] = base4;
    // GEN-fix: carry a Core Block into each full-body day (day A from the
    // push day, day B from the quad day — distinct exercises via the
    // generator's shared `used` set).
    const coreOf = (d) => d.blocks.find(b => !b.cardio && (b.label||'').toLowerCase().includes('core')) || null;
    const coreA = coreOf(ua) || coreOf(la);
    const coreB = coreOf(lb) || coreOf(ub);
    const dayABlocks = [
      { label:'Compound Block', exs:[ ua.blocks[0].exs[0], la.blocks[0].exs[0] ].filter(Boolean) },
      { label:'Accessory Block', exs:[ ub.blocks[0].exs[1], accOf(lb, 0), accOf(la, 2) || accOf(la, 1) ].filter(Boolean) },
    ];
    if (coreA) dayABlocks.push({ ...coreA, exs:[...coreA.exs] });
    dayABlocks.push({ ...(la.blocks.find(b=>b.cardio) || ub.blocks.find(b=>b.cardio)), label:'Zone 2 Finisher · 20 min' });
    const dayBBlocks = [
      { label:'Compound Block', exs:[ ub.blocks[0].exs[0], lb.blocks[0].exs[0] ].filter(Boolean) },
      { label:'Accessory Block', exs:[ ua.blocks[0].exs[1], accOf(la, 0), accOf(ub, 1) ].filter(Boolean) },
    ];
    if (coreB) dayBBlocks.push({ ...coreB, exs:[...coreB.exs] });
    dayBBlocks.push({ ...(lb.blocks.find(b=>b.cardio) || la.blocks.find(b=>b.cardio)), label:'Zone 2 Finisher · 20 min' });
    return dedupeConsecutiveDays([
      { key:'day1', label:'Day 1 · Full Body A', color:'var(--accent)',
        rationale:'Push + hinge emphasis. Bench and RDL are the two primary compounds. Accessories fill upper pull and quad so nothing gets neglected across the week.',
        blocks: dayABlocks
      },
      { key:'day2', label:'Day 2 · Full Body B', color:'var(--blue)',
        rationale:'Pull + quad emphasis. Lat pulldown and hack squat as primary compounds. Accessories cover push and posterior chain to balance Day A.',
        blocks: dayBBlocks
      }
    ]);
  };

  // 6-day: PPL ×2 — each muscle group is trained twice a week as a consequence of
  // the split, NOT because frequency research mandates it: Schoenfeld, Grgic &
  // Krieger 2019 (J Sports Sci; 25-study meta-analysis) found no
  // significant hypertrophy effect of frequency when weekly volume is equated
  // (BUG-163). The reasons for PPL ×2 are volume distribution across six days
  // and D1 block stability. The two rotations share exercise selection by design (block-stable per doctrine
  // D1 — the same lifts twice a week is a feature, not churn); the two Legs days
  // differ (hinge vs quad). dedupeConsecutiveDays guards adjacent-day collisions;
  // the non-adjacent Push A/B (and Pull A/B) repeats are intended.
  const build6 = (base4) => {
    const [ua, la, ub, lb] = base4;
    const relabel = (d, key, label) => ({ ...d, key, label, rationale: d.rationale });
    return dedupeConsecutiveDays([
      relabel(ua, 'day1', 'Day 1 · Push A'),
      relabel(ub, 'day2', 'Day 2 · Pull A'),
      relabel(la, 'day3', 'Day 3 · Legs A · Hinge'),
      relabel(ua, 'day4', 'Day 4 · Push B'),
      relabel(ub, 'day5', 'Day 5 · Pull B'),
      relabel(lb, 'day6', 'Day 6 · Legs B · Quad'),
    ]);
  };

  // ─── Female programs ────────────────────────────────────────────────────────
  // BUG-280 (2026-12-09; ruled 2026-12-14). This library selects the SAME exercise as `programs`
  // above in every slot (goal, day, block, position). Kerwin's ruling, 2026-12-14, after the
  // 2026-12-09 research found every exercise that differed by sex here uncited (the verdicts are in
  // scripts/fixtures/inventory-reconciliation-baseline.json as of commit 1a89299), and research-report
  // (8) §5 and the Exercise Science Framework §5 say programming should be identical between sexes
  // with differences only in load: "If research says it's not a big deal, then it's not a big deal.
  // Keep the gender thing though for the UI components that come with it", then "Yes" to the women's
  // backup lift list using the same lifts as the men's. The ruling covers exercise SELECTION only.
  // Still different by sex here, on purpose: starting loads (w); reps on some slots with the same
  // exercise (mostly build_muscle and transform, where women run 2-3 reps higher per the Programming
  // Architecture Reference's uncited women's build_muscle note, which research-report (8) §5
  // contradicts: open; also some fat_burn reps and core hold times); sets on one slot; copy (why,
  // cues, rationale, cardio text); cardio heart-rate zones. scripts/inventory-reconciliation-smoke.mjs
  // R12 fails if any slot's exercise name, or the day/block/slot layout, differs between the two.
  // A slot whose exercise changed on 2026-12-14 is written withSeedW({...}): its why and cues were
  // copied from the EXERCISE_BANK entry of that name on that date (some of the men's static copy
  // describes one lifter's build), and its starting load w comes from seedWeight(entry, { sex: 'F' }),
  // D26's one owner, at run time. Its sets, reps and rest are the female slot's, except where they
  // belonged to the exercise it replaced (the BUG-280 commit of 2026-12-14 lists each). An exercise
  // that moved to another slot of the same day (or, for three of them, of the same goal) kept its own
  // female object, with the sets and rest of the slot it moved into. Both libraries are read only by
  // the emergency fallback at the end of getProgram() (activePrograms), which runs when
  // buildDynamicProgram() returns null.
  // withSeedW throws for a name that is not an EXERCISE_BANK name instead of returning seedWeight's
  // silent 0 lb for an unknown entry.
  const withSeedW = (ex) => {
    const e = bankEntryByName(ex.name);
    if (e?.name !== ex.name) throw new Error(`femalePrograms: '${ex.name}' is not an EXERCISE_BANK name, so it has no starting load`);
    return { ...ex, w: seedWeight(e, { sex: 'F' }) };
  };
  const femalePrograms = {
    fat_burn: {
      4: [
        { key:'day1', label:'Day 1 · Upper Circuit', color:'var(--red)', rationale:'Upper body circuit with short rest to keep heart rate elevated.',
          blocks:[
            {label:'Compound Block · Rest 60 sec', exs:[
              withSeedW({id:'fbf-bench', name:'Low Incline Barbell Press', badge:'compound', sets:4, r:15, rest:60, compound:true,
               why:'In a five-angle EMG study, upper-chest activity was highest at about 30°, while from 45° up the front delts were the most active muscle and upper-chest activity was clearly lower by 60° (Rodríguez-Ridao et al. 2020, PMC7579505). The 30° peak was not clearly above a flat or 15° bench, so treat 30° as a sensible top end before the front delts take over, not a proven upgrade over flat.',
               cues:['Retract scapula','Lower to mid-chest','Drive through heels','Full lockout at top']}),
              {id:'fbf-press', name:'Arnold Press', badge:'compound', sets:3, w:15, r:15, rest:60, compound:true,
               why:'Full delt recruitment in one movement. The rotation hits all three heads.',
               cues:['Start palms facing you. Rotate outward as you press.','Elbows slightly in front of torso.','Core braced — no lumbar arch.']},
            ]},
            {label:'Accessory Block · Rest 45 sec', exs:[
              withSeedW({id:'fbf-fly', name:'Cable Low-to-High Fly', badge:'isolation', sets:3, r:15, rest:45, compound:false,
               why:'Cable maintains constant tension through the full arc — dumbbells go slack at the top. Low-to-high arc preferentially loads the clavicular pec fibres in the shortened position where they produce peak force.',
               cues:['Set cables at ankle height','Slight forward lean','Soft elbows — this is not a press','Squeeze at the top like hugging a barrel']}),
              {id:'fbf-lat', name:'Cable Lateral Raise', badge:'isolation', sets:3, w:7.5, r:20, rest:45, compound:false,
               why:'Lateral delt creates shoulder-to-waist ratio. High reps and short rest maximize development.',
               cues:['Lead with elbow — pinky slightly higher than thumb.','Stop at shoulder height.','4-sec negative.']},
              {id:'fbf-push', name:'Tricep Rope Pushdown', badge:'isolation', sets:3, w:20, r:20, rest:45, compound:false,
               why:'High-rep pushdowns create metabolic demand and definition in the tricep.',
               cues:['15° forward hinge.','Full extension at bottom. Squeeze 1 second.','Drop weight on final set, continue to failure.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'fbf-mon-db', name:'Dead Bug', badge:'core', sets:3, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Anti-rotation movement that builds deep core stability.',
               cues:['Lie on back. Arms to ceiling, knees at 90°.','Lower opposite arm and leg. Lower back stays pressed to floor.','10 per side = 1 set.']},
              {id:'fbf-tue-rc', name:'Reverse Crunch', badge:'core', sets:3, w:0, r:15, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Rectus abdominis work, curling the pelvis toward the ribs.',
               cues:['Lie flat. Knees at 90°.','Curl hips off the floor using abs.','3-sec eccentric.']},
            ]},
            {label:'Cardio Finisher · 25 min', cardio:true, exs:[
              {id:'fbf-cardio1', name:'Incline Treadmill — Zone 2', badge:'cardio', cardioOnly:true,
               cardioDesc:'3–4% incline, 3.0–3.3 mph. Glycogen partially depleted — body pulls from fat stores.', zone:'HR 130–145 BPM', duration:25}
            ]}
          ]
        },
        { key:'day2', label:'Day 2 · Lower Circuit', color:'var(--orange)', rationale:'Lower body fat burn day. Hip hinge + quad work with minimal rest. The legs are the largest muscle group — training them hard burns the most calories.',
          blocks:[
            {label:'Compound Block · Rest 75 sec', exs:[
              {id:'fbf-rdl', name:'Romanian Deadlift', badge:'compound', sets:4, w:35, r:15, rest:75, compound:true,
               why:'Constant hamstring tension throughout. Hip hinge pattern builds posterior chain.',
               cues:['Push hips back — not down.','DBs against legs throughout descent.','Hamstring stretch at bottom. Drive hips forward at top.']},
              {id:'fbf-hip', name:'Hip Thrust', badge:'compound', sets:3, w:45, r:15, rest:75, compound:true,
               why:'Loads the glutes at full hip extension. At higher reps, becomes metabolically demanding while building the glutes.',
               cues:['Bench at shoulder blade base. Feet flat, shoulder-width.','Drive through full foot. 2-sec hold at top.','Chin tucked. Do not hyperextend the spine.']},
            ]},
            {label:'Accessory Block · Rest 45 sec', exs:[
              {id:'fbf-lcurl', name:'Lying Leg Curl', badge:'isolation', sets:3, w:30, r:15, rest:45, compound:false,
               why:'Direct hamstring isolation. Short rest elevates HR for the cardio transition.',
               cues:['Hips pressed into pad throughout.','Full extension every rep.','3-sec eccentric.']},
              {id:'fbf-ext', name:'Leg Extension', badge:'isolation', sets:3, w:30, r:20, rest:45, compound:false,
               why:'Quad isolation at high reps. Trains the quadriceps as a group: a review of 20 EMG studies (Smith et al. 2009, DOI 10.1080/09593980802686953) found that changing joint position or adding a co-contraction did not raise VMO activity over the vastus lateralis.',
               cues:[LEG_EXTENSION_RECLINE_CUE,'Pad at base of shin.','Full extension, 1-sec squeeze at top.','Slow controlled return.']},
              withSeedW({id:'fbf-calf1', name:'Standing Calf Raise', badge:'isolation', sets:3, r:20, rest:45, compound:false,
               why:'The gastrocnemius is bi-articular — it crosses both the ankle and knee. Straight-knee position fully recruits both heads. This is the primary exercise for calf mass.',
               cues:['Full stretch at the bottom: heel below platform level','Rise to maximum height on tiptoe','Pause one count at the top — no bouncing','Slow descent — 3-count lower']}),
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'fbf-tue-be', name:'Back Extension', badge:'core', sets:3, w:0, r:15, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Posterior chain core pairs with hip hinge day.',
               cues:['Neutral spine. Brace abs before moving.','Rise until body is straight — not hyperextended.','2-sec hold. 3-sec lower.']},
              {id:'fbf-mon-sp', name:'Side Plank', badge:'core', sets:3, w:0, r:30, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Lateral core stability. Quadratus lumborum and oblique strength.',
               cues:['Elbow under shoulder. Hips stacked. Drive hips up.','30 sec each side.']},
            ]},
            {label:'Cardio Finisher · 25 min', cardio:true, exs:[
              {id:'fbf-cardio2', name:'Stationary Bike — Zone 2', badge:'cardio', cardioOnly:true,
               cardioDesc:'Post-leg. Keeps hips and quads moving without impact. Low resistance, steady cadence.', zone:'HR 120–140 BPM', duration:25}
            ]}
          ]
        },
        { key:'day3', label:'Day 3 · Upper Burn', color:'var(--red)', rationale:'Pull-dominant upper session. Back and bicep work balanced with shoulder health.',
          blocks:[
            {label:'Compound Block · Rest 60 sec', exs:[
              {id:'fbf-pull', name:'Lat Pulldown', badge:'compound', sets:4, w:40, r:15, rest:60, compound:true,
               why:'Lat pulldown at short rest hits the largest upper body muscle and creates significant metabolic demand.',
               cues:['Lean 10–15 degrees back. Lead with elbows.','Full dead hang at top.','Chest up throughout.']},
              {id:'fbf-row', name:'Seated Cable Row', badge:'compound', sets:4, w:40, r:15, rest:60, compound:true,
               why:'Upper back development. The muscles that create posture.',
               cues:['Torso upright. No rocking.','Elbows wide. Handle to lower sternum.','Full scapular protraction between reps.']},
            ]},
            {label:'Accessory Block · Rest 45 sec', exs:[
              {id:'fbf-face', name:'Face Pull', badge:'isolation', sets:3, w:20, r:20, rest:45, compound:false,
               why:'Shoulder health non-negotiable. Counters internal rotation from pressing.',
               cues:['Pull to ears. End position: hands behind ears, elbows wide.','Light weight — corrective.']},
              {id:'fbf-curl', name:'Incline DB Curl', badge:'isolation', sets:3, w:12.5, r:15, rest:45, compound:false,
               why:'Stretch-position curl creates greater bicep hypertrophy stimulus.',
               cues:['Arms hang straight at start. Shoulder stays back.','Supinate through the curl.','3-sec slow negative.']},
              {id:'fbf-ham', name:'Hammer Curl', badge:'isolation', sets:3, w:12.5, r:15, rest:45, compound:false,
               why:'Brachialis development adds to arm definition.',
               cues:['Elbow pinned to side. Strict alternating.','Full extension at bottom.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'fbf-thu-cc', name:'Cable Crunch', badge:'core', sets:3, w:25, r:15, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Weighted core work you can progressively overload. Constant tension builds visible abs.',
               cues:['Kneel facing cable. Rope at forehead.','Crunch DOWN toward knees.','Hold 1 sec at bottom.']},
              {id:'fbf-thu-bd', name:'Bird Dog', badge:'core', sets:3, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Builds lumbar extensors and glute coordination.',
               cues:['On all fours. Extend opposite arm and leg.','Back stays level — no rotation.','5-sec hold. 10 per side = 1 set.']},
            ]},
            {label:'Cardio Finisher · 25 min', cardio:true, exs:[
              {id:'fbf-cardio3', name:'Elliptical or Rower', badge:'cardio', cardioOnly:true,
               cardioDesc:'Low-impact full-body. Keeps total burn high without stressing the fatigued back.', zone:'HR 125–145 BPM', duration:25}
            ]}
          ]
        },
        { key:'day4', label:'Day 4 · Lower Burn', color:'var(--orange)', rationale:'Final lower session. Squat pattern + accessory work. End with Zone 2 to close the training week and protect the weekend recovery.',
          blocks:[
            {label:'Compound Block · Rest 75 sec', exs:[
              withSeedW({id:'fbf-hack', name:'Hack Squat', badge:'compound', sets:4, r:15, rest:75, compound:true,
               why:'Machine allows heavier quad loading than most free-weight squats — all force goes into the quad, not balance.',
               cues:['Feet shoulder-width on platform, toes slightly out','Keep heels flat — do not rise on toes at the bottom','Descend to 90° or lower if mobility allows','Drive through heels to extend']}),
              {id:'fbf-bss', name:'Bulgarian Split Squat', badge:'compound', sets:3, w:15, r:12, rest:75, compound:true,
               why:'Single-leg compound — maximum glute and quad development. Catches and corrects left-right imbalances.',
               cues:['Rear foot elevated. Front foot far enough for vertical shin.','Descend straight down.','Drive through the heel of the front foot.']},
            ]},
            {label:'Accessory Block · Rest 45 sec', exs:[
              {id:'fbf-abd2', name:'Abductor Machine', badge:'isolation', sets:3, w:60, r:20, rest:45, compound:false,
               why:'Glute medius closes the session — essential for hip shape and lower body stability.',
               cues:['Forward lean. Full range. Hold at end position. Control return.']},
              withSeedW({id:'fbf-calf2', name:'Seated Calf Raise', badge:'isolation', sets:3, r:20, rest:45, compound:false,
               // BUG-280 (2026-12-14) — why and cues copied from EXERCISE_BANK 'seated-calf-raise' (BUG-287), same source:
               // Kinoshita et al. 2023, Front Physiol 14:1272106, DOI 10.3389/fphys.2023.1272106, PMC10753835.
               why:'With the knee bent the gastrocnemius goes slack, so this raise works mainly the soleus underneath. In a small 12-week trial in untrained adults it grew the gastrocnemius very little and grew the soleus about the same as standing raises did, so standing raises are the priority and this one adds variety and soleus-focused work.',
               cues:['Pad just above the knee, not on the kneecap','Full stretch at the bottom','Rise to maximum height; pause one count']}),
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'fbf-fri-hkr', name:'Hanging Knee Raise', badge:'core', sets:3, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Hip-flexion core work after lower compounds.',
               cues:['Hang from bar. Full shoulder extension.','Raise knees to hip height. Controlled.','3-sec lower. No swinging.']},
              {id:'fbf-fri-pl', name:'Plank', badge:'core', sets:3, w:0, r:40, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Anti-extension baseline. Reinforces the bracing pattern for the training week close.',
               cues:['Forearms under shoulders. Hips level.','Squeeze glutes and quads. Breathe.']},
            ]},
            {label:'Cardio Finisher · 25 min', cardio:true, exs:[
              {id:'fbf-cardio4', name:'Bike — Easy Zone 2', badge:'cardio', cardioOnly:true,
               cardioDesc:'End of training week. Low resistance. Protect the weekend recovery window.', zone:'HR 110–130 BPM', duration:25}
            ]}
          ]
        }
      ]
    },
    build_muscle: {
      4: [
        { key:'day1', label:'Day 1 · Upper A', color:'var(--accent)', rationale:'Push-dominant upper day. Chest and shoulder compounds when CNS is freshest.',
          blocks:[
            {label:'Compound Block · Rest 2 min', exs:[
              withSeedW({id:'bmf-bench', name:'Low Incline Barbell Press', badge:'compound', sets:4, r:12, rest:120, compound:true,
               why:'In a five-angle EMG study, upper-chest activity was highest at about 30°, while from 45° up the front delts were the most active muscle and upper-chest activity was clearly lower by 60° (Rodríguez-Ridao et al. 2020, PMC7579505). The 30° peak was not clearly above a flat or 15° bench, so treat 30° as a sensible top end before the front delts take over, not a proven upgrade over flat.',
               cues:['Retract scapula','Lower to mid-chest','Drive through heels','Full lockout at top']}),
              {id:'bmf-press', name:'Arnold Press', badge:'compound', sets:3, w:15, r:12, rest:120, compound:true,
               why:'All three delt heads in one movement.',
               cues:['Palms facing you at chin. Rotate outward as you press.','Elbows in front of torso plane.','Core braced.']},
            ]},
            {label:'Accessory Block · Rest 75 sec', exs:[
              {id:'bmf-fly', name:'Cable Low-to-High Fly', badge:'isolation', sets:3, w:10, r:15, rest:75, compound:false,
               why:'Constant cable tension targets the sternal pec through full arc.',
               cues:['Slight forward lean, soft elbow bend.','Bring elbows together.','2-sec squeeze at the top.']},
              {id:'bmf-lat', name:'Cable Lateral Raise', badge:'isolation', sets:3, w:7.5, r:15, rest:60, compound:false,
               why:'Lateral delt builds shoulder-to-waist ratio.',
               cues:['Lead with elbow. Stop at shoulder height.','4-sec negative.']},
              withSeedW({id:'bmf-ohe', name:'Tricep Overhead Extension', badge:'isolation', sets:3, r:15, rest:75, compound:false,
               why:'The long head is the only triceps head that crosses the shoulder, so lifting the arm overhead trains it at a long length. In a 12-week trial in 21 untrained adults, overhead cable elbow extensions grew the whole triceps about 1.4 times as much as arm-at-side extensions at the same sets, reps and relative load, lateral and medial heads included, with lighter weights (Maeo et al. 2023, DOI 10.1080/17461391.2022.2100279).',
               cues:['Hold one dumbbell with both hands overhead (diamond grip)','Elbows point to the ceiling — do not flare','Lower behind the head until forearms are parallel','Press back up through the elbows — do not swing']}),
              {id:'bmf-push', name:'Tricep Rope Pushdown', badge:'isolation', sets:3, w:20, r:15, rest:75, compound:false,
               why:'Arm-at-side triceps finisher (overhead work grew the long head and the lateral and medial heads more in untrained adults: Maeo et al. 2023, DOI 10.1080/17461391.2022.2100279).',
               cues:['15° lean. Full extension. Drop set on last set.']},
            ]},
            {label:'Core Block · Rest 45 sec', exs:[
              {id:'bmf-mon-cc', name:'Cable Crunch', badge:'core', sets:3, w:25, r:12, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Ab work with direct progressive overload.',
               cues:['Rope at forehead. Crunch DOWN toward knees.','1-sec hold. Slow return.']},
              {id:'bmf-mon-db', name:'Dead Bug', badge:'core', sets:3, w:0, r:10, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Builds transverse abdominis — part of the deep trunk brace used under load.',
               cues:['Lie on back. Arms to ceiling, knees 90°.','Lower opposite arm + leg. Back flat.','5-sec descent. 10 per side.']},
            ]},
            {label:'Zone 2 Finisher · 20 min', cardio:true, exs:[
              {id:'bmf-c1', name:'Incline Treadmill Walk', badge:'cardio', cardioOnly:true,
               cardioDesc:'3–4% incline. Post-lift fat oxidation window.', zone:'HR 120–140 BPM', duration:20}
            ]}
          ]
        },
        { key:'day2', label:'Day 2 · Lower A', color:'var(--blue)', rationale:'Hip hinge dominant lower day. Posterior chain focus. Intentionally not a squat day — spacing hinge and squat sessions gives 72 hours between lower sessions.',
          blocks:[
            {label:'Compound Block · Rest 2–3 min', exs:[
              {id:'bmf-rdl', name:'Romanian Deadlift', badge:'compound', sets:4, w:35, r:12, rest:150, compound:true,
               why:'Constant hamstring tension throughout. Completes the posterior chain picture.',
               cues:['Push hips back — not down.','DBs against legs throughout.','Hamstring stretch at bottom. Drive hips forward at top.']},
              {id:'bmf-hip', name:'Hip Thrust', badge:'compound', sets:4, w:45, r:12, rest:120, compound:true,
               why:'Trains the glutes at full hip extension, the fully shortened position.',
               cues:['Bench at shoulder blades. Feet flat, shoulder-width.','Drive through full foot.','Level hips at top. 2-sec hold every rep.']},
            ]},
            {label:'Accessory Block · Rest 75 sec', exs:[
              {id:'bmf-lcurl', name:'Lying Leg Curl', badge:'isolation', sets:3, w:30, r:12, rest:75, compound:false,
               why:'Knee flexion hits the short head of bicep femoris that RDL barely touches.',
               cues:['Hips pressed into pad. Full extension every rep.','3-sec eccentric.']},
              withSeedW({id:'bmf-slc', name:'Seated Leg Curl', badge:'isolation', sets:3, r:10, rest:75, compound:false,
               // BUG-280 (2026-12-14) — why and cues copied from EXERCISE_BANK 'seated-leg-curl' (BUG-282), same source:
               // Maeo S et al. (2021) Med Sci Sports Exerc 53(4):825-837, DOI 10.1249/MSS.0000000000002523,
               // PMC7969179. 12-week within-subject MRI trial, n=20, seated vs prone curl: whole-hamstring
               // volume +14% seated vs +9% prone; biceps femoris short head did not differ.
               why:'Sitting with the hips bent trains the two-joint hamstrings at a longer length than lying curls do. In a 12-week MRI trial where each lifter trained one leg seated and one leg lying, the seated leg grew more total hamstring muscle; the short head grew about the same either way.',
               cues:['Sit tall; thigh pad positioned just above the knee','Curl all the way to maximum knee flexion','Squeeze at peak — hold one count','Slow eccentric — resist the return all the way']}),
              {id:'bmf-calf1', name:'Standing Calf Raise', badge:'isolation', sets:4, w:70, r:20, rest:45, compound:false,
               why:'Straight-knee calf raises keep the gastrocnemius long, and in a small 12-week trial in untrained adults (Kinoshita 2023, PMC10753835) they grew it far more than bent-knee raises. Short rest, full range.',
               cues:['Full hang at bottom, pause. Full rise at top, pause.']},
            ]},
            {label:'Core Block · Rest 45 sec', exs:[
              {id:'bmf-tue-be', name:'Back Extension', badge:'core', sets:3, w:0, r:15, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Posterior core on a posterior chain day. Direct erector work.',
               cues:['Neutral spine. Brace before moving.','Rise until body is straight.','2-sec hold. 3-sec lower.']},
              withSeedW({id:'bmf-tue-hlr', name:'Hanging Leg Raise', badge:'core', sets:3, r:10, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'The straight-leg progression of the hanging knee raise — the longer lever makes it much harder, while the dead hang trains grip and shoulder stability. In one 15-person ultrasound study, a 90-degree leg raise changed thickness most in the lowest segment of the rectus abdominis, though less overall than a crunch, which favoured the top segment (Gomirato and Grenier 2023, Int J Exerc Sci, DOI 10.70252/BZWN2771); an EMG study of leg lowering found no upper-versus-lower difference (Clark et al. 2003, PMID 12930172), and no training study we found shows it grows the lower abs more. The benchmark hanging ab movement on the way to toes-to-bar.',
               cues:['Dead hang from a bar, no swinging','Raise straight legs by curling the pelvis up — not just lifting the legs','Bring the legs to at least parallel; go higher only as far as you can keep it strict','Lower under control; keep the movement strict, not momentum-driven']}),
            ]},
            {label:'Zone 2 Finisher · 20 min', cardio:true, exs:[
              {id:'bmf-c2', name:'Stationary Bike', badge:'cardio', cardioOnly:true,
               cardioDesc:'Post-leg — bike over treadmill. Aids DOMS recovery without impact.', zone:'HR 120–140 BPM', duration:20}
            ]}
          ]
        },
        { key:'day3', label:'Day 3 · Upper B', color:'var(--green)', rationale:'Pull-dominant upper day. Rear delts treated as a priority for posture and shoulder health.',
          blocks:[
            {label:'Compound Block · Rest 2 min', exs:[
              {id:'bmf-pull', name:'Lat Pulldown', badge:'compound', sets:4, w:40, r:12, rest:120, compound:true,
               why:'Widest back muscle. Neutral grip allows fuller ROM.',
               cues:['Lean back 10–15 degrees.','Lead with elbows into back pockets.','Full dead hang at top.']},
              {id:'bmf-row', name:'Seated Cable Row', badge:'compound', sets:4, w:45, r:12, rest:120, compound:true,
               why:'Rhomboids, lower traps, rear delts — posture-building muscles.',
               cues:['Torso upright. No rocking.','Elbows wide and high. Handle to lower sternum.','Full scapular protraction between reps.']},
            ]},
            {label:'Accessory Block · Rest 75 sec', exs:[
              {id:'bmf-dbr', name:'Single-Arm DB Row', badge:'isolation', sets:3, w:25, r:12, rest:75, compound:false,
               why:'Unilateral work catches dominant-side compensation.',
               cues:['Row to hip, not chest.','Let shoulder drop at bottom for full protraction.','Slight rotation at top.']},
              {id:'bmf-face', name:'Face Pull', badge:'isolation', sets:3, w:20, r:20, rest:45, compound:false,
               why:'External rotation under load counters internal rotation torque from pressing.',
               cues:['Pull to ears. Hands end behind ears, elbows wide.','Light weight — corrective.']},
              {id:'bmf-icurl', name:'Incline DB Curl', badge:'isolation', sets:3, w:12.5, r:12, rest:75, compound:false,
               // BUG-292 (2026-12-06) — Pedrosa GF, Simões MG, Figueiredo MOC, et al. (2023) Training in the Initial Range of
               // Motion Promotes Greater Muscle Adaptations Than at Final in the Arm Curl. Sports (Basel) 11(2):39,
               // DOI 10.3390/sports11020039, PMC9960616. 8-wk within-subject trial, n=19 untrained women, preacher-curl partials
               // 0-68 deg (stretched) vs 68-135 deg (shortened): biceps CSA grew more in the stretched-range arm at 70% of humerus
               // length, no difference at 50%, summed CSA not significant (p=0.111). It tested preacher curls, not incline vs
               // standing curls, so the why states the stretched-vs-shortened finding at its measured size and drops the old
               // uncited 'this beats standing curl' claim.
               why:'In an 8-week trial in untrained women, curls trained only in the stretched part of the range grew the biceps more than shortened-range curls at one of two measured sites (Pedrosa et al. 2023, PMC9960616).',
               cues:['Arms hang straight. Supinate through curl.','3-sec slow negative.']},
              {id:'bmf-ham', name:'Hammer Curl', badge:'isolation', sets:3, w:12.5, r:12, rest:75, compound:false,
               why:'Brachialis development adds to arm definition.',
               cues:['Elbow pinned. Strict alternating. Full extension.']},
            ]},
            {label:'Core Block · Rest 45 sec', exs:[
              {id:'bmf-thu-aw', name:'Ab Wheel Rollout', badge:'core', sets:3, w:0, r:8, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Demanding anti-extension work. Full anterior chain under leverage.',
               cues:['Start kneeling. Arms straight, wheel under shoulders.','Roll out slowly — back stays neutral.','Pull back by squeezing abs.']},
              {id:'bmf-thu-pp', name:'Pallof Press', badge:'core', sets:3, w:20, r:12, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Anti-rotation exercise with loadable resistance.',
               cues:['Stand sideways to cable. Press straight out, hold 2 sec.','12 per side.']},
            ]},
            {label:'Zone 2 Finisher · 20 min', cardio:true, exs:[
              {id:'bmf-c3', name:'Elliptical', badge:'cardio', cardioOnly:true,
               cardioDesc:'Upper pull day — elliptical preferred. Low impact.', zone:'HR 120–140 BPM', duration:20}
            ]}
          ]
        },
        { key:'day4', label:'Day 4 · Lower B', color:'var(--amber)', rationale:'Quad and glute session. 72 hours from the hinge day. Hack squat as primary.',
          blocks:[
            {label:'Compound Block · Rest 2–3 min', exs:[
              withSeedW({id:'bmf-hack', name:'Hack Squat', badge:'compound', sets:4, r:12, rest:150, compound:true,
               why:'Machine allows heavier quad loading than most free-weight squats — all force goes into the quad, not balance.',
               cues:['Feet shoulder-width on platform, toes slightly out','Keep heels flat — do not rise on toes at the bottom','Descend to 90° or lower if mobility allows','Drive through heels to extend']}),
              {id:'bmf-bss2', name:'Bulgarian Split Squat', badge:'compound', sets:3, w:15, r:12, rest:120, compound:true,
               why:'Per-leg stimulus at significantly lower total load. Each leg works independently.',
               cues:['Rear foot elevated, laces down.','Front foot far for vertical shin.','Descend straight down. Torso upright.']},
            ]},
            {label:'Accessory Block · Rest 75 sec', exs:[
              {id:'bmf-ext', name:'Leg Extension', badge:'isolation', sets:3, w:30, r:15, rest:75, compound:false,
               why:'Quad isolation through full extension under load. Trains the quadriceps as a group: a review of 20 EMG studies (Smith et al. 2009, DOI 10.1080/09593980802686953) found that changing joint position or adding a co-contraction did not raise VMO activity over the vastus lateralis.',
               cues:[LEG_EXTENSION_RECLINE_CUE,'Pad at base of shin. Full extension, 1-sec squeeze.','Slow controlled return.']},
              {id:'bmf-abd', name:'Abductor Machine', badge:'isolation', sets:3, w:70, r:20, rest:45, compound:false,
               why:'Glute medius stabilizes every lower body movement.',
               cues:['Forward lean — loads glute med, not TFL.','Full range, hold at end. Control return.']},
              {id:'bmf-calf2', name:'Seated Calf Raise', badge:'isolation', sets:4, w:45, r:20, rest:45, compound:false,
               why:'With the knee bent the gastrocnemius goes slack, so this raise works mainly the soleus underneath.',
               cues:['Full stretch and rise. Pause at both ends.']},
            ]},
            {label:'Core Block · Rest 45 sec', exs:[
              {id:'bmf-fri-sp', name:'Side Plank', badge:'core', sets:3, w:0, r:35, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Lateral core training after heavy unilateral loads. Reinforces hip-stabilizer chain.',
               cues:['Elbow under shoulder. Drive hips up. 35 sec each side.']},
              {id:'bmf-fri-rc', name:'Reverse Crunch', badge:'core', sets:3, w:0, r:15, rest:45, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Rectus abdominis work, curling the pelvis toward the ribs.',
               cues:['Roll hips off floor using abs.','3-sec lowering. Feet stay off ground between reps.']},
            ]},
            {label:'Zone 2 Finisher · 20 min', cardio:true, exs:[
              {id:'bmf-c4', name:'Stationary Bike', badge:'cardio', cardioOnly:true,
               cardioDesc:'End of week. Low resistance. Weekend recovery window.', zone:'HR 110–130 BPM', duration:20}
            ]}
          ]
        }
      ]
    },
    transform: {
      4: [
        { key:'day1', label:'Day 1 · Push + Pull', color:'var(--teal)', rationale:'Antagonist supersets — push and pull paired to keep heart rate elevated while allowing partial recovery.',
          blocks:[
            {label:'Superset A · Rest 90 sec', exs:[
              {id:'trf-bench', name:'DB Bench Press', badge:'compound', sets:4, w:20, r:12, rest:90, compound:true,
               why:'DBs demand more stabilizer recruitment. Superset with rows for elevated heart rate.',
               cues:['Scapulae retracted. DBs at chest at bottom.','Press to lockout. Squeeze 1 sec at top.','Alternate with rows — no rest between.']},
              {id:'trf-row', name:'Dumbbell Row', badge:'compound', sets:4, w:25, r:12, rest:90, compound:true,
               why:'Paired with bench — while chest recovers, back works.',
               cues:['Row to hip, not chest.','Let shoulder protract at bottom.','Slight rotation at top.']},
            ]},
            {label:'Superset B · Rest 60 sec', exs:[
              {id:'trf-push', name:'Push-Up', badge:'compound', sets:3, w:0, r:15, rest:60, compound:true,
               why:'Bodyweight push after DB bench pre-exhausts the chest metabolically.',
               cues:['Hands just outside shoulders. Elbows 45°.','Full lockout at top. Chest to floor.']},
              {id:'trf-face', name:'Face Pull', badge:'isolation', sets:3, w:20, r:15, rest:60, compound:false,
               why:'External rotation paired with push-ups. Shoulder health.',
               cues:['Pull to ears. Elbows wide. Light weight — corrective.']},
            ]},
            {label:'Accessory Block · Rest 45 sec', exs:[
              {id:'trf-lat', name:'Cable Lateral Raise', badge:'isolation', sets:3, w:7.5, r:15, rest:45, compound:false,
               why:'Shoulder-to-waist ratio builder. Constant cable tension.',
               cues:['Lead with elbow. Stop at shoulder height. 4-sec negative.']},
              withSeedW({id:'trf-ham', name:'Hammer Curl', badge:'isolation', sets:3, r:15, rest:45, compound:false,
               why:'Neutral grip shifts the primary load to brachialis — the muscle beneath the bicep that pushes it up. A thick brachialis makes the bicep appear larger from every angle. Also trains brachioradialis for forearm size.',
               cues:['Neutral grip (thumbs up), do not supinate','Elbows fixed to sides','Can be done simultaneously or alternating','Keep the wrist neutral throughout']}),
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'trf-mon-db', name:'Dead Bug', badge:'core', sets:3, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Deep core stability. Trains the trunk brace used in heavy paired sets.',
               cues:['Arms to ceiling, knees 90°. Lower opposite arm + leg. Back flat.','5-sec descent. 10 per side.']},
              {id:'trf-mon-pp', name:'Pallof Press', badge:'core', sets:3, w:20, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Anti-rotation under load — transfers to pressing and rowing stability.',
               cues:['Stand sideways to cable. Press straight out, hold 2 sec. 12 per side.']},
            ]},
            {label:'HIIT Finisher · 15 min', cardio:true, exs:[
              {id:'trf-c1', name:'Rower — Intervals', badge:'cardio', cardioOnly:true,
               cardioDesc:'30 sec hard / 30 sec easy × 15 rounds. Full-body intervals maximize EPOC.', zone:'HR 150–170 BPM intervals', duration:15}
            ]}
          ]
        },
        { key:'day2', label:'Day 2 · Lower A', color:'var(--orange)', rationale:'Heavy lower compounds followed by superset accessories and a kettlebell metabolic finisher. The largest muscle groups burn the most calories — training legs hard is the single most effective recomp strategy.',
          blocks:[
            {label:'Compound Block · Rest 2 min', exs:[
              {id:'trf-goblet', name:'Goblet Squat', badge:'compound', sets:4, w:25, r:15, rest:120, compound:true,
               why:'Front-loaded squat forces upright torso — strong quad work.',
               cues:['Hold DB at chest. Elbows inside knees. Below parallel. Drive through full foot.']},
              {id:'trf-rdl', name:'Romanian Deadlift', badge:'compound', sets:4, w:35, r:12, rest:120, compound:true,
               why:'Posterior chain under constant tension. Complements the goblet squat for total lower body development.',
               cues:['Hip hinge — hips back, not down.','DBs against legs throughout.','Hamstring stretch at bottom. Drive hips forward.']},
            ]},
            {label:'Superset Block · Rest 60 sec', exs:[
              {id:'trf-ext', name:'Leg Extension', badge:'isolation', sets:3, w:30, r:15, rest:60, compound:false,
               why:'Quad isolation paired with hamstring curl — antagonist superset. Brutal metabolic pump.',
               cues:[LEG_EXTENSION_RECLINE_CUE,'Pad at base of shin. Full extension, 1-sec squeeze.']},
              {id:'trf-lcurl', name:'Lying Leg Curl', badge:'isolation', sets:3, w:30, r:15, rest:60, compound:false,
               why:'Paired with extensions — while quads recover, hamstrings work.',
               cues:['Hips pressed into pad. Full extension every rep. 3-sec eccentric.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'trf-tue-be', name:'Back Extension', badge:'core', sets:3, w:0, r:15, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Posterior core on a heavy lower day. Direct erector work accelerates adaptation.',
               cues:['Neutral spine. Brace abs. Lift until body is straight. 2-sec hold.']},
              {id:'trf-tue-sp', name:'Side Plank', badge:'core', sets:3, w:0, r:35, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Lateral stability for the recomp athlete. Anti-lateral core for HIIT.',
               cues:['Elbow under shoulder. Stack hips. 35 sec each side.']},
            ]},
            {label:'Metabolic Finisher · 15 min', cardio:true, exs:[
              {id:'trf-c2', name:'KB Swing — Intervals', badge:'cardio', cardioOnly:true,
               cardioDesc:'30 sec on / 30 sec off × 15 rounds. Posterior chain power + cardiovascular conditioning.', zone:'HR 145–165 BPM intervals', duration:15}
            ]}
          ]
        },
        { key:'day3', label:'Day 3 · Pull + Push', color:'var(--blue)', rationale:'Pull-dominant upper with antagonist supersets. Reverses Monday push emphasis.',
          blocks:[
            {label:'Superset A · Rest 90 sec', exs:[
              {id:'trf-pull', name:'Lat Pulldown', badge:'compound', sets:4, w:40, r:12, rest:90, compound:true,
               why:'Widest back muscle — V-taper foundation. Paired with pressing for elevated heart rate.',
               cues:['Lean back 10–15°. Lead with elbows.','Full dead hang at top.']},
              {id:'trf-apress', name:'Arnold Press', badge:'compound', sets:4, w:15, r:12, rest:90, compound:true,
               why:'Full three-head delt recruitment. Paired with pulldowns — while delts press, lats recover.',
               cues:['Palms facing you at chin. Rotate outward.','Elbows in front of torso throughout.']},
            ]},
            {label:'Superset B · Rest 60 sec', exs:[
              {id:'trf-crow', name:'Seated Cable Row', badge:'compound', sets:3, w:45, r:12, rest:60, compound:true,
               why:'Horizontal pull — rhomboids, mid-traps, rear delts. Posture-building muscles.',
               cues:['Torso upright. Elbows wide. Handle to lower sternum.','Full scapular protraction between reps.']},
              {id:'trf-fly', name:'Cable Low-to-High Fly', badge:'isolation', sets:3, w:10, r:12, rest:60, compound:false,
               why:'Constant tension chest fly. Paired with rows — chest works while back recovers.',
               cues:['Slight forward lean, soft elbow bend. Bring elbows together.','2-sec squeeze at top.']},
            ]},
            {label:'Accessory Block · Rest 45 sec', exs:[
              {id:'trf-icurl', name:'Incline DB Curl', badge:'isolation', sets:3, w:12.5, r:12, rest:45, compound:false,
               why:'Stretch position bicep loading — the long head works at long length.',
               cues:['Arms hang straight. Supinate through curl. 3-sec negative.']},
              {id:'trf-pushd', name:'Tricep Rope Pushdown', badge:'isolation', sets:3, w:20, r:15, rest:45, compound:false,
               why:'Arm-at-side triceps volume (overhead work grew the long head and the lateral and medial heads more in untrained adults: Maeo et al. 2023, DOI 10.1080/17461391.2022.2100279). Short rest keeps metabolic cost high.',
               cues:['15° lean. Full extension. Drop 30% on last set.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'trf-thu-cc', name:'Cable Crunch', badge:'core', sets:3, w:25, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Loaded flexion counterbalances the spinal extension from pulling movements.',
               cues:['Rope at forehead. Crunch DOWN — elbows toward knees.','1-sec hold. Slow return.']},
              {id:'trf-thu-bd', name:'Bird Dog', badge:'core', sets:3, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Erector and glute coordination. Active recovery on high-volume upper day.',
               cues:['All fours. Opposite arm + leg extended. Back level. 5-sec hold. 10 per side.']},
            ]},
            {label:'HIIT Finisher · 15 min', cardio:true, exs:[
              {id:'trf-c3', name:'Bike — Sprint Intervals', badge:'cardio', cardioOnly:true,
               cardioDesc:'20 sec all-out / 40 sec cruise × 15 rounds. Preserve muscle while creating EPOC.', zone:'HR 150–175 BPM sprints', duration:15}
            ]}
          ]
        },
        { key:'day4', label:'Day 4 · Lower B', color:'var(--amber)', rationale:'Quad and glute emphasis with unilateral work. Machine compounds allow heavier loading safely. Metabolic treadmill finisher closes the training block and maximizes fat oxidation.',
          blocks:[
            {label:'Compound Block · Rest 2 min', exs:[
              withSeedW({id:'trf-lpress', name:'Leg Press', badge:'compound', sets:4, r:12, rest:120, compound:true,
               why:'No balance demand — the seat holds the body so the force goes into the quads. High-and-wide foot placement biases glutes/hamstrings; low-and-narrow biases quads.',
               cues:['Do not lock out the knees at the top — maintain tension','Lower until thighs are 90° or below','Feet centred on platform for balanced quad loading','Back flat against pad; do not round the lower back at the bottom']}),
              {id:'trf-hip2', name:'Hip Thrust', badge:'compound', sets:4, w:45, r:12, rest:120, compound:true,
               why:'Closes lower day with maximum glute stimulus.',
               cues:['Bench at shoulder blades. 2-sec hold at top. Level hips.']},
            ]},
            {label:'Superset Block · Rest 60 sec', exs:[
              {id:'trf-bss', name:'Bulgarian Split Squat', badge:'compound', sets:3, w:15, r:12, rest:60, compound:true,
               why:'Maximum per-leg stimulus at lower total load. Each leg works independently.',
               cues:['Rear foot elevated. Front foot far for vertical shin.','Descend straight down. Torso upright.']},
              {id:'trf-calf', name:'Standing Calf Raise', badge:'isolation', sets:3, w:70, r:20, rest:60, compound:false,
               why:'Straight-knee calf raises keep the gastrocnemius long, and in a small 12-week trial in untrained adults (Kinoshita 2023, PMC10753835) they grew it far more than bent-knee raises. Paired with squats to keep HR elevated.',
               cues:['Full hang at bottom. Full rise at top. Pause at both ends.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'trf-fri-aw', name:'Ab Wheel Rollout', badge:'core', sets:3, w:0, r:8, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Demanding anti-extension work. Anterior core is warm after lower compounds.',
               cues:['Kneel, wheel under shoulders. Roll out slowly — back stays neutral.','Pull back by squeezing abs.']},
              {id:'trf-fri-hkr', name:'Hanging Knee Raise', badge:'core', sets:3, w:0, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Hip-flexion core work after heavy lower work. Closes training week.',
               cues:['Hang from bar. Raise knees to hip height. 3-sec lower. No swinging.']},
            ]},
            {label:'Metabolic Finisher · 15 min', cardio:true, exs:[
              {id:'trf-c4', name:'Incline Treadmill — Intervals', badge:'cardio', cardioOnly:true,
               cardioDesc:'1 min fast walk (10% incline) / 1 min easy × 7–8 rounds. Conditioning after heavy legs.', zone:'HR 135–160 BPM intervals', duration:15}
            ]}
          ]
        }
      ]
    },
    // ── D8 female static bases (2026-09-24) — same parity rule as the male entries:
    // strength & maintenance own their fallback. Structure mirrors the other female
    // bases (DB-forward pressing, hip-thrust-led hinge day); loads scaled accordingly.
    // No cardio finishers — same sourcing note as the male D8 bases above.
    strength: {
      4: [
        { key:'day1', label:'Day 1 · Upper Push Strength', color:'var(--red)', rationale:'Heavy pressing day. Two maximal compound lifts with full 3-minute rest, then supportive accessory volume.',
          blocks:[
            {label:'Compound Block · Rest 180 sec', exs:[
              withSeedW({id:'stf-bench', name:'Flat Barbell Press', badge:'compound', sets:5, r:5, rest:180, compound:true,
               why:'A stable flat-bench position lets the pec major sternal fibres work against heavy loads. A common benchmark for tracking horizontal pressing strength.',
               cues:['Retract and depress scapula into bench','Bar path: lower chest at bottom, above lower pec at lockout','Drive heels into floor throughout','Full lockout — do not stop short']}),
              {id:'stf-ohp', name:'Seated DB Shoulder Press', badge:'compound', sets:4, w:25, r:5, rest:180, compound:true,
               why:'Heavy overhead pressing builds shoulder strength the bench cannot — stability under maximal load.',
               cues:['Back flat against the pad.','Press to full lockout without shrugging.','Lower to ear level under control.']},
            ]},
            {label:'Accessory Block · Rest 90 sec', exs:[
              {id:'stf-incdb', name:'Incline DB Press', badge:'isolation', sets:3, w:20, r:8, rest:90, compound:false,
               why:'Hypertrophy-range support for the pressing muscles — grows the tissue that expresses the strength.',
               cues:['Bench at 30°.','Full stretch at the bottom.','2-sec eccentric.']},
              {id:'stf-push', name:'Tricep Rope Pushdown', badge:'isolation', sets:3, w:40, r:8, rest:90, compound:false,
               why:'Lockout strength lives in the triceps — direct support for the top half of every press.',
               cues:['Slight forward hinge.','Full extension, 1-sec squeeze.','Elbows pinned.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'stf-db', name:'Dead Bug', badge:'core', sets:3, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Anti-extension bracing — the same skill that keeps the trunk rigid under heavy load.',
               cues:['Lower back pressed to floor.','Slow contralateral reach.','10 per side = 1 set.']},
              {id:'stf-sp', name:'Side Plank', badge:'core', sets:3, w:0, r:35, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Lateral core stiffness transfers directly to bracing under maximal loads.',
               cues:['Elbow under shoulder, hips stacked.','No sag.','35 sec each side.']},
            ]}
          ]
        },
        { key:'day2', label:'Day 2 · Lower Hinge Strength', color:'var(--orange)', rationale:'Heavy glute and hamstring day. The posterior chain moves the most load of any pattern — long rest, low reps, maximal intent.',
          blocks:[
            {label:'Compound Block · Rest 180 sec', exs:[
              {id:'stf-rdl', name:'Romanian Deadlift', badge:'compound', sets:5, w:95, r:5, rest:180, compound:true,
               why:'The heaviest hinge available — hamstring and erector strength that carries every other lower lift.',
               cues:['Hips back, bar on the legs.','Neutral spine, brace every rep.','Drive hips through at the top.']},
              {id:'stf-hip', name:'Hip Thrust', badge:'compound', sets:4, w:135, r:5, rest:180, compound:true,
               why:'Maximal glute force production at the hip — the strongest joint action in the body, loaded directly and heavy.',
               cues:['Bench at shoulder-blade base.','Drive through the full foot to lockout.','Ribs down — no hyperextension.']},
            ]},
            {label:'Accessory Block · Rest 90 sec', exs:[
              {id:'stf-curl', name:'Lying Leg Curl', badge:'isolation', sets:3, w:70, r:8, rest:90, compound:false,
               why:'Direct hamstring support — knee-flexion work the hinge cannot provide.',
               cues:['Hips pressed into the pad.','Full range.','3-sec eccentric.']},
              {id:'stf-calf', name:'Standing Calf Raise', badge:'isolation', sets:3, w:120, r:10, rest:90, compound:false,
               why:'Ankle stiffness under load supports every standing heavy lift.',
               cues:['Full hang, 1-sec pause.','Full rise, 1-sec squeeze.','No bouncing.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'stf-be', name:'Back Extension', badge:'core', sets:3, w:0, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Erector endurance is the insurance policy on every heavy hinge.',
               cues:['Neutral spine.','Rise to straight, never past.','2-sec hold at top.']},
              {id:'stf-rc', name:'Reverse Crunch', badge:'core', sets:3, w:0, r:15, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Rectus work through hip flexion after heavy hinging.',
               cues:['Curl hips with the abs.','3-sec lower.','No momentum.']},
            ]}
          ]
        },
        { key:'day3', label:'Day 3 · Upper Pull Strength', color:'var(--red)', rationale:'Heavy pulling day. Balances the pressing work and builds the upper-back strength that anchors every big lift.',
          blocks:[
            {label:'Compound Block · Rest 180 sec', exs:[
              {id:'stf-pull', name:'Lat Pulldown', badge:'compound', sets:5, w:70, r:5, rest:180, compound:true,
               why:'Heavy vertical pulling at low reps builds lat and grip strength with precise load control.',
               cues:['Chest up, slight lean back.','Pull to upper chest.','2-sec controlled return.']},
              {id:'stf-row', name:'Seated Cable Row', badge:'compound', sets:4, w:70, r:5, rest:180, compound:true,
               why:'Heavy horizontal pulling loads the mid-back — the platform every press and hinge braces against.',
               cues:['Neutral spine, no swing.','Pull to the sternum.','Full stretch each rep.']},
            ]},
            {label:'Accessory Block · Rest 90 sec', exs:[
              {id:'stf-hc', name:'Hammer Curl', badge:'isolation', sets:3, w:15, r:8, rest:90, compound:false,
               why:'Elbow-flexor and forearm support for heavy pulling grip.',
               cues:['Neutral grip, elbows pinned.','No swing.','Squeeze at the top.']},
              {id:'stf-fp', name:'Face Pull', badge:'isolation', sets:3, w:30, r:12, rest:90, compound:false,
               why:'Rear-delt and external-rotator health — the counterweight to heavy pressing.',
               cues:['Pull to eye level, elbows high.','Thumbs behind you at the finish.','Light and strict.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'stf-hkr', name:'Hanging Knee Raise', badge:'core', sets:3, w:0, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Hip flexion from a hang builds pulling grip endurance.',
               cues:['Full hang.','Knees to hip height.','3-sec lower, no swing.']},
              {id:'stf-db3', name:'Dead Bug', badge:'core', sets:3, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Anti-extension bracing, second exposure of the week.',
               cues:['Back pressed to floor.','Slow reach.','10 per side = 1 set.']},
            ]}
          ]
        },
        { key:'day4', label:'Day 4 · Lower Quad Strength', color:'var(--orange)', rationale:'Heavy knee-dominant day closes the week — the squat pattern under maximal load is the biggest driver of total-body strength.',
          blocks:[
            {label:'Compound Block · Rest 180 sec', exs:[
              withSeedW({id:'stf-hack', name:'Hack Squat', badge:'compound', sets:5, r:5, rest:180, compound:true,
               why:'Machine allows heavier quad loading than most free-weight squats — all force goes into the quad, not balance.',
               cues:['Feet shoulder-width on platform, toes slightly out','Keep heels flat — do not rise on toes at the bottom','Descend to 90° or lower if mobility allows','Drive through heels to extend']}),
              {id:'stf-bss', name:'Bulgarian Split Squat', badge:'compound', sets:3, w:25, r:6, rest:180, compound:true,
               why:'Heavy unilateral strength evens left-right force output and stabilizes the hip.',
               cues:['Front shin vertical.','Hips square.','Drive through the front heel.']},
            ]},
            {label:'Accessory Block · Rest 90 sec', exs:[
              {id:'stf-ext', name:'Leg Extension', badge:'isolation', sets:3, w:55, r:10, rest:90, compound:false,
               why:'Direct quad hypertrophy support for the squat, where the quads straighten the knee.',
               cues:[LEG_EXTENSION_RECLINE_CUE,'Pad at the base of the shin.','1-sec squeeze.','Controlled return.']},
              {id:'stf-calf2', name:'Standing Calf Raise', badge:'isolation', sets:3, w:120, r:10, rest:90, compound:false,
               why:'Second weekly calf exposure.',
               cues:['Full stretch.','Full rise, 1-sec squeeze.','No bouncing.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'stf-aw', name:'Ab Wheel Rollout', badge:'core', sets:3, w:0, r:8, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Hard anti-extension work — the trunk rigidity heavy squatting runs on.',
               cues:['Slow rollout, neutral back.','Only as far as form holds.','Pull back with the abs.']},
              {id:'stf-sp4', name:'Side Plank', badge:'core', sets:3, w:0, r:35, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Lateral stiffness, second exposure — closes the week.',
               cues:['Hips stacked.','No sag.','35 sec each side.']},
            ]}
          ]
        }
      ]
    },
    maintenance: {
      4: [
        { key:'day1', label:'Day 1 · Upper Push Maintain', color:'var(--red)', rationale:'Efficient pressing day. Moderate loads, 2-3 reps in reserve, MAV-level volume — everything needed to hold the adaptation, nothing more.',
          blocks:[
            {label:'Compound Block · Rest 120 sec', exs:[
              {id:'mtf-bench', name:'DB Bench Press', badge:'compound', sets:3, w:20, r:8, rest:120, compound:true,
               why:'The pressing pattern at 65-80% keeps chest, delt and tricep strength exactly where you built it.',
               cues:['Scapulae set into the bench.','Full range, controlled eccentric.','Stop 2-3 reps shy of failure.']},
              {id:'mtf-press', name:'Arnold Press', badge:'compound', sets:3, w:15, r:8, rest:120, compound:true,
               why:'Full-delt pressing keeps every head trained in one time-efficient movement.',
               cues:['Rotate out as you press.','Core braced.','Controlled tempo.']},
            ]},
            {label:'Accessory Block · Rest 60 sec', exs:[
              {id:'mtf-lat', name:'Cable Lateral Raise', badge:'isolation', sets:2, w:10, r:12, rest:60, compound:false,
               why:'Two hard sets is retention volume for the lateral delt.',
               cues:['Lead with the elbow.','Stop at shoulder height.','Slow negative.']},
              {id:'mtf-push', name:'Tricep Rope Pushdown', badge:'isolation', sets:2, w:35, r:10, rest:60, compound:false,
               why:'Minimum effective tricep work to hold pressing lockout strength.',
               cues:['Elbows pinned.','Full extension.','Strict form.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'mtf-db', name:'Dead Bug', badge:'core', sets:2, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Core control maintained with two quality sets.',
               cues:['Lower back pressed to floor.','Slow reach.','10 per side = 1 set.']},
              {id:'mtf-sp', name:'Side Plank', badge:'core', sets:2, w:0, r:30, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Lateral core stiffness held at maintenance dose.',
               cues:['Hips stacked.','No sag.','30 sec each side.']},
            ]}
          ]
        },
        { key:'day2', label:'Day 2 · Lower Hinge Maintain', color:'var(--orange)', rationale:'Glute and hamstring day at retention dose. The hinge pattern stays greased and the session stays short.',
          blocks:[
            {label:'Compound Block · Rest 120 sec', exs:[
              {id:'mtf-rdl', name:'Romanian Deadlift', badge:'compound', sets:3, w:65, r:8, rest:120, compound:true,
               why:'Three moderate sets keep hinge strength and hamstring tissue where the last block left them.',
               cues:['Hips back, bar on the legs.','Neutral spine.','Drive hips through at the top.']},
              {id:'mtf-hip', name:'Hip Thrust', badge:'compound', sets:3, w:95, r:8, rest:120, compound:true,
               why:'Direct glute loading at retention volume — holds everything the last block built.',
               cues:['Drive through the full foot.','1-sec hold at lockout.','Ribs down.']},
            ]},
            {label:'Accessory Block · Rest 60 sec', exs:[
              {id:'mtf-curl', name:'Lying Leg Curl', badge:'isolation', sets:2, w:55, r:10, rest:60, compound:false,
               why:'Knee-flexion hamstring work the hinge misses — two sets holds it.',
               cues:['Hips pressed into the pad.','Full range.','3-sec eccentric.']},
              {id:'mtf-calf', name:'Standing Calf Raise', badge:'isolation', sets:2, w:100, r:12, rest:60, compound:false,
               why:'Retention dose for the calves.',
               cues:['Full stretch, full rise.','1-sec pauses.','No bouncing.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'mtf-be', name:'Back Extension', badge:'core', sets:2, w:0, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Erector endurance maintained alongside the hinge.',
               cues:['Neutral spine.','Rise to straight.','2-sec hold.']},
              {id:'mtf-rc', name:'Reverse Crunch', badge:'core', sets:2, w:0, r:12, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Rectus abdominis work at maintenance dose.',
               cues:['Curl hips with the abs.','Slow lower.','No momentum.']},
            ]}
          ]
        },
        { key:'day3', label:'Day 3 · Upper Pull Maintain', color:'var(--red)', rationale:'Pulling day at retention dose. Back strength and posture work stay intact on six working sets.',
          blocks:[
            {label:'Compound Block · Rest 120 sec', exs:[
              {id:'mtf-pull', name:'Lat Pulldown', badge:'compound', sets:3, w:50, r:8, rest:120, compound:true,
               why:'Vertical pull at 65-80% holds lat strength and width.',
               cues:['Chest up.','Pull to upper chest.','2-sec controlled return.']},
              {id:'mtf-row', name:'Seated Cable Row', badge:'compound', sets:3, w:50, r:8, rest:120, compound:true,
               why:'Horizontal pull keeps mid-back strength and posture.',
               cues:['No torso swing.','Squeeze the blades.','Full stretch each rep.']},
            ]},
            {label:'Accessory Block · Rest 60 sec', exs:[
              {id:'mtf-hc', name:'Hammer Curl', badge:'isolation', sets:2, w:12, r:10, rest:60, compound:false,
               why:'Two sets holds elbow-flexor size.',
               cues:['Neutral grip.','No swing.','Squeeze at the top.']},
              {id:'mtf-fp', name:'Face Pull', badge:'isolation', sets:2, w:25, r:12, rest:60, compound:false,
               why:'Shoulder-health work stays in even at minimum volume.',
               cues:['Pull to eye level.','Elbows high.','Strict and light.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'mtf-hkr', name:'Hanging Knee Raise', badge:'core', sets:2, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Hanging hip-flexion core work plus grip, maintenance dose.',
               cues:['Full hang.','Controlled raise.','3-sec lower.']},
              {id:'mtf-db3', name:'Dead Bug', badge:'core', sets:2, w:0, r:10, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Second core-control exposure of the week.',
               cues:['Back pressed to floor.','Slow reach.','10 per side = 1 set.']},
            ]}
          ]
        },
        { key:'day4', label:'Day 4 · Lower Quad Maintain', color:'var(--orange)', rationale:'Knee-dominant day closes the week at retention dose. Quads and single-leg stability hold with a fraction of a growth block\u2019s volume.',
          blocks:[
            {label:'Compound Block · Rest 120 sec', exs:[
              {id:'mtf-gob', name:'Goblet Squat', badge:'compound', sets:3, w:30, r:8, rest:120, compound:true,
               why:'The squat pattern maintained with minimal setup cost — fits the goal\u2019s flexible-scheduling definition.',
               cues:['Elbows inside the knees at depth.','Chest tall.','Drive through the full foot.']},
              {id:'mtf-bss', name:'Bulgarian Split Squat', badge:'compound', sets:3, w:15, r:8, rest:120, compound:true,
               why:'Unilateral strength and balance retained per leg.',
               cues:['Front shin vertical.','Hips square.','Drive through the front heel.']},
            ]},
            {label:'Accessory Block · Rest 60 sec', exs:[
              {id:'mtf-ext', name:'Leg Extension', badge:'isolation', sets:2, w:45, r:12, rest:60, compound:false,
               why:'Direct quad work at retention dose.',
               cues:[LEG_EXTENSION_RECLINE_CUE,'1-sec squeeze at extension.','Controlled return.','No crashing.']},
              {id:'mtf-calf2', name:'Standing Calf Raise', badge:'isolation', sets:2, w:100, r:12, rest:60, compound:false,
               why:'Second weekly calf exposure at maintenance volume.',
               cues:['Full range.','1-sec pauses.','No bouncing.']},
            ]},
            {label:'Core Block · Rest 30 sec', exs:[
              {id:'mtf-aw', name:'Ab Wheel Rollout', badge:'core', sets:2, w:0, r:8, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'reps',
               why:'Anti-extension strength held with two hard sets.',
               cues:['Slow rollout, neutral back.','Range only as far as form holds.','Pull back with the abs.']},
              {id:'mtf-sp4', name:'Side Plank', badge:'core', sets:2, w:0, r:30, rest:30, compound:false, isCore:true, rxBasis:'legacy-static-uncited', unit:'sec',
               why:'Closes the week — lateral stiffness at maintenance dose.',
               cues:['Hips stacked.','No sag.','30 sec each side.']},
            ]}
          ]
        }
      ]
    }
  };
  // ─── End female programs ─────────────────────────────────────────────────────

  const activePrograms = isFemale ? femalePrograms : programs;

  // Dynamic engine — ALWAYS the source of every workout. The exercise bank is the
  // single source of truth; equipment tier, emphasis, and injuries all flow through
  // buildDynamicProgram. This block lives here, after the build2/ppl/build5 const
  // helpers above are initialized — calling them from the top of getProgram hit
  // their temporal dead zone (TDZ).
  // `related` (BUG-290): false builds without addRelatedLifts() — the pass-free build every
  // decision below is made on. `decisionOnly` (getProgram's last argument) is internal to that:
  // the short-session comparison asks for the 45-minute build's DECISION build. No caller outside
  // getProgram passes it.
  const buildFinal = (opts, em = focus, related = true) => {
  const generated = buildDynamicProgram(goal, days, weeks, sex, tier, em, injuries, maxDb, rotation, experience, liftHistory, durationMinutes, weightDeltaLbs, opts);
  if (generated) {
    // EPIC-8a: applied AFTER the 2/3/5-day wrappers + injury prune, on the
    // final day array — the wrappers recombine exercises from multiple base
    // days (e.g. ppl()'s Legs day) so flagging earlier could tag an exercise
    // that ends up dropped, or double-flag a day the wrapper passes through
    // unchanged.
    const flagAdvanced = (program) => {
      if (normalizeExperience(experience) === 'advanced' && program) program.forEach(flagDropSet);
      return program;
    };
    // Final injury prune — catches statically-injected exercises (build5's
    // shoulder block) that bypass the bank-level filter inside the generator.
    // Then apply the deload week (Part B / doctrine D4) on every path.
    // BUG-290: then addRelatedLifts() (see its declaration) on the final week, so the related-lift
    // rule binds every day count's wrapper at once. Its picker is read off the generator's result
    // BEFORE the wrapper, which returns a new array.
    let keep = null;
    const wrap = (gen, ref, seed, log) => { const w = pruneInjuries(ensureUniqueExerciseIds(days === 2 ? build2(gen) : days === 3 ? ppl(gen) : days === 5 ? build5(gen) : days === 6 ? build6(gen) : gen), injuries);
      return related ? addRelatedLifts(w, goal, ref, gen.relatedLift, seed, log, keep) : w; };
    // D28 × D33: a short session keeps the full-length session's compound sets.
    let compoundRef = null;
    const relatedTokens = [];
    if (Number.isFinite(durationMinutes) && durationMinutes < SHORT_SESSION_MAX_MINUTES) {
      const full = buildDynamicProgram(goal, days, weeks, sex, tier, em, injuries, maxDb, rotation, experience, liftHistory, null, weightDeltaLbs, opts);
      if (full) compoundRef = compoundSetsOf(applyGoalVolume(wrap(full, null, [], relatedTokens), goal));
      // BUG-290: the full session's compound sets now come from a week WITH related lifts, so they
      // can be lower than before, while the short session sheds one accessory (D28). Measured: a
      // 30-minute 2-day transform week inherited Deadlift x4 (it was x7), shed its hamstring
      // curl, and hamstring fell to 6 of 10. So the short session is told which major muscles its
      // PASS-FREE build (the build every decision is made on, compound sets from the pass-free
      // full week) meets, and addRelatedLifts() must keep every one of them at its floor.
      if (full && related) {
        related = false;
        const freeRef = compoundSetsOf(applyGoalVolume(wrap(full, null), goal));
        keep = applyGoalVolume(wrap(generated, freeRef), goal, freeRef);
        related = true;
      }
    }
    return flagAdvanced(applyDeload(applySupersets(applyGoalVolume(wrap(generated, compoundRef, relatedTokens), goal, compoundRef), goal), rotation, weeks));
  }
  return null;
  };
  // EMPHASIS FLOOR GUARD — BUG-270 (2026-11-17, handoff step 4). The emphasis rewrite (EMPHASIS_PROGRAM in
  // buildDynamicProgram) was measured only on full gym / intermediate / 60 min / no injury.
  // Swept across the other axes it broke two cited rules: a major muscle newly below its weekly
  // MEV floor (D6b) for beginners (38 of 200 programs) and 30-minute sessions (96 of 200), and
  // extra lifts above PER_EXERCISE_SET_CEILING (D35's spread-don't-stack) on beginner, home,
  // 30-minute and lower-back-injury programs. An ENGINEERING_DEFAULT may not cost a SCIENCE_DEFAULT,
  // so the program is measured against the BALANCED build and steps back until it costs nothing:
  // full emphasis -> pool-filter-only emphasis (what 2-day programs get) -> balanced. The second
  // step exists because the older pool filter alone also stacked (Back Heavy on shoulder-injury
  // and 30-minute programs, 18 cells). One check, here at the seam, binds every goal, day-count,
  // tier, experience, duration and injury at once. Guarded by scripts/emphasis-program-smoke.mjs.
  // withGuard(extra) -> { p, level }: level 2 = full emphasis, 1 = pool-filter-only, 0 = balanced.
  // BUG-290 — the CLOCK's decisions below (how many accessories to trim, short build vs the
  // 45-minute build) are made on builds WITHOUT addRelatedLifts(), and only the chosen build is
  // then rebuilt with it (`related`). The pass spreads volume inside a build; it must not change
  // which build the clock picks. Measured when it did (claude/keen-lovelace
  // -o32fk3 and this fix's first drafts): a lift added for D35 made the 60-minute trim, or the
  // short-session comparison, choose a different build, and hamstring (2-day, lower-back, 60 min)
  // or lat_dorsi (3-5 days, 30 min) fell below MEV in programs that met it before. Deciding on
  // the pass-free build keeps each decision exactly what it was; the pass can then only add.
  const withGuard = (extra, related = true) => {
    // BUG-290: an emphasis level must pass the guard on the pass-free builds (what every clock
    // decision below compares) AND on the builds with related lifts (what the user gets).
    // Measured with only the pass-free check: the balanced week gained a related lift the
    // emphasised one could not, and 22 emphasis programs came out below a floor balanced met;
    // with only the with-pass check, 18 emphasis programs estimated longer at 30 minutes than at 45.
    const o = extra ? { extraAccessoryDrops: extra } : null;
    const costs = (a, b) => costsFloorOrSpread(buildFinal(a[0], a[1], false), buildFinal(b[0], b[1], false), goal)
      || costsFloorOrSpread(buildFinal(a[0], a[1]), buildFinal(b[0], b[1]), goal);
    let pick = [o, focus], level = 2;
    if (focus !== 'balanced' && buildFinal(o, focus, false) && buildFinal(o, 'balanced', false) && costs([o, focus], [o, 'balanced'])) {
      const plainOpts = { ...(o || {}), noEmphasisRewrite: true };
      [pick, level] = (days >= 3 && buildFinal(plainOpts, focus, false) && !costs([plainOpts, focus], [o, 'balanced'])) ? [[plainOpts, focus], 1] : [[o, 'balanced'], 0];
    }
    return { p: buildFinal(pick[0], pick[1], related), level };
  };
  // TRIM TO FIT (2026-11-17, Kerwin: "Trim to fit"). Measured before: 45/60/90-minute choices
  // produced the identical program, and a 60-minute Build Muscle day estimated ~72-85 minutes
  // (estimateSessionMinutes). Now: while the LONGEST day's estimate (slowest phase) exceeds the
  // chosen length, drop one more isolation accessory per day in D28's order — kept only if it
  // costs no D6b floor and adds no D35 stack versus the untrimmed build. The cited floors win
  // over the clock: when they stop the trim, the program stays over the chosen length and
  // Home shows the estimate, not the choice. The Zone 2 finisher is NOT trimmed — its length
  // (22 min) is itself an open, uncited question; that is the next lever, and Kerwin's call.
  // An emphasis is the user's explicit choice too: a trim that would cost it (the guard falling
  // back to a lower level than the untrimmed build reached) is refused, exactly like a floor.
  // Measured: Glute Focus 3-day untrimmed is 102 min vs balanced 89; without this the 60-minute
  // trim "fit" by quietly reverting to balanced.
  const ut = withGuard(0, false), untrimmed = ut.p;
  if (untrimmed && Number.isFinite(durationMinutes) && durationMinutes > 0) {
    const longest = (p) => Math.max(...p.map(d => estimateSessionMinutes(d, goal)));
    let best = untrimmed, bestK = 0, useAlt = false;
    for (let k = 1; k <= 4 && longest(best) > durationMinutes; k++) {
      const c = withGuard(k, false), cand = c.p;
      if (!cand || c.level < ut.level || costsFloorOrSpread(cand, untrimmed, goal) || longest(cand) >= longest(best)) break;
      best = cand; bestK = k;
    }
    // A short session (< SHORT_SESSION_MAX_MINUTES) takes D28/D33's own path (one slot shed,
    // full-length compound sets kept), and the volume pass can then give back more time than the
    // 45-minute trim saves: measured, 30-minute builds estimated LONGER than 45-minute ones in 37
    // cells. So a short session also tries the trimmed build at the cutoff and keeps whichever is
    // shorter, under the same floor/stack check. Both follow D28's order (isolation first).
    if (durationMinutes < SHORT_SESSION_MAX_MINUTES) {
      const alt = getProgram(goal, days, weeks, sex, equipment, emphasis, injuries, maxDb, rotation, experience, liftHistory, SHORT_SESSION_MAX_MINUTES, weight, targetWeight, true);
      // alt runs its own guard; for an emphasis, accept it only if it still beats balanced on the
      // area (it kept the emphasis) — compared by the same floor/stack test against untrimmed.
      if (alt && longest(alt) < longest(best) && !costsFloorOrSpread(alt, untrimmed, goal)
          && (focus === 'balanced' || ut.level === 0 || JSON.stringify(alt) !== JSON.stringify(buildFinal({ extraAccessoryDrops: 0 }, 'balanced', false)))) { best = alt; useAlt = true; }
    }
    if (decisionOnly) return best;
    return useAlt ? getProgram(goal, days, weeks, sex, equipment, emphasis, injuries, maxDb, rotation, experience, liftHistory, SHORT_SESSION_MAX_MINUTES, weight, targetWeight)
      : withGuard(bestK).p;
  }
  if (untrimmed) return decisionOnly ? untrimmed : withGuard(0).p;

  // ── Silent emergency fallback ──────────────────────────────────────────────
  // The generator should never return null in normal use. If it does (bank gap,
  // unknown goal), fall back to the curated static base so the user still gets a
  // workout. This path is NOT expected in production — warn so it's caught.
  console.warn('[getProgram] dynamic engine returned null — falling back to static base', { goal, days, tier });
  if (!activePrograms[goal]) return applyDeload(activePrograms.build_muscle?.[4] || programs.build_muscle[4], rotation, weeks);

  const base = activePrograms[goal][4] || programs.build_muscle[4];
  const built = ensureUniqueExerciseIds(days === 2 ? build2(base) : days === 3 ? ppl(base) : days === 5 ? build5(base) : days === 6 ? build6(base) : base);
  // honorAuthoredRest FIRST, so applySupersets' shorter superset window still wins:
  // pairIntoSupersets sets authoredRest explicitly and therefore overwrites it.
  return applyDeload(applySupersets(applyGoalVolume(honorAuthoredRest(built), goal), goal), rotation, weeks);
}
