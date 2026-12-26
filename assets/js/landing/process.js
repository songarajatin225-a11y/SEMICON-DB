// The process steps, from bare silicon to a tested package, shared by the landing page, the home screen navigator and the build (data/landing.json).
// `match` picks the reference processes a step covers; `at: 1` marks assembly and test (ATMP), the rest is the wafer fab.
export const PHASES = ["Wafer fab", "Assembly and test (ATMP)"];
export const STEPS = [
  { k: "wafer", short: "Wafer", t: "Start with bare silicon", d: "A crystal is grown, sliced and polished until the wafer is a mirror.", u: "wafer-making models", match: /^(crystal growth|wafer slicing|wafer polishing)/i },
  { k: "deposition", short: "Deposition", t: "Deposit a film", d: "Layers thinner than a wavelength of light go down. Their thickness is what gives the wafer its colour.", u: "deposition models", match: /^deposition/i },
  { k: "lithography", short: "Lithography", t: "Print the pattern", d: "Under yellow light, which leaves the resist unexposed, a scanner steps from die to die.", u: "lithography and resist models", match: /^(lithography|photoresist|develop)/i },
  { k: "etch", short: "Etch", t: "Etch it in", d: "Plasma removes what the resist leaves open, and the pattern becomes structure.", u: "etch models", match: /^etch/i },
  { k: "test", short: "Probe", t: "Probe every die", d: "Needles touch down on each die and sort the good ones from the bad.", u: "wafer probe models", match: /^wafer probe/i },
  { k: "thin", at: 1, short: "Thinning", t: "Thin it from behind", d: "The wafer leaves the fab for assembly and test. A wheel grinds the back until it is thin enough to package.", u: "thinning and mounting models", match: /^(back-grinding|wafer mounting)/i },
  { k: "dicing", at: 1, short: "Dicing", t: "Cut it apart", d: "A blade or laser runs down the streets, and one wafer becomes hundreds of chips.", u: "dicing models", match: /^dicing/i },
  { k: "attach", at: 1, short: "Die attach", t: "Place the good dies", d: "Dies that passed probe are picked up and fixed to a substrate, many to a strip.", u: "die attach models", match: /^die attach/i },
  { k: "stack", at: 1, short: "Stacking", t: "Stack them up", d: "Some packages go upwards. High-bandwidth memory joins thinned dies through the silicon itself.", u: "stacking and hybrid bonding models", match: /^(through-silicon|2\.5D|3D stacking|hybrid)/i },
  { k: "bond", at: 1, short: "Bonding", t: "Wire it up", d: "Gold or copper wires, or solder bumps under a flipped die, connect the chip to the outside world.", u: "wire and flip-chip bonding models", match: /^(wire bonding|flip-chip)/i },
  { k: "mold", at: 1, short: "Moulding", t: "Seal it in", d: "Resin flows over the strip and hardens, protecting the die and its wires.", u: "moulding models", match: /^molding/i },
  { k: "finish", at: 1, short: "Mark and cut", t: "Mark it and cut it free", d: "Solder balls go on, a laser writes the name, and the strip is cut into single packages.", u: "marking and singulation models", match: /^(marking|package singulation|lead plating)/i },
  { k: "final", at: 1, short: "Final test", t: "Test it one last time", d: "Each package is stressed, tested and inspected. The ones that pass are finished chips, ready to ship.", u: "final test, burn-in and inspection models", match: /^(final|burn-in|package inspection)/i },
];
// Scene state (0..1 each): a finished wafer, then the state at the end of each step. Each entry of DONE lists what its step changes.
const BARE = { film: 0, print: 0, etch: 0, amber: 0, test: 0, thin: 0, dice: 0, attach: 0, stack: 0, bond: 0, mold: 0, finish: 0, final: 0 };
export const HERO = { ...BARE, film: 1, print: 1, etch: 1 };
const DONE = [{}, { film: 1 }, { print: 1, amber: 1 }, { etch: 1, amber: 0 }, { test: 1 }, { thin: 1 }, { thin: 0, dice: 1 }, { attach: 1 }, { stack: 1 }, { bond: 1 }, { mold: 1 }, { finish: 1 }, { final: 1 }];
export const KEYS = DONE.reduce((a, d) => [...a, { ...(a.at(-1) || BARE), ...d }], []);
// Values that sweep across the wafer or around the die run at constant speed; the rest ease.
export const SWEEP = new Set(["print", "test", "bond"]);
// Reference processes of a step, the one with most models first (its page is where the step links to).
export const stepProcesses = (step, processes) => processes.filter(p => step.match.test(p.name)).sort((a, b) => (step.k === "lithography" ? /^litho/i.test(b.name) - /^litho/i.test(a.name) : 0) || b.model_ids.length - a.model_ids.length);
