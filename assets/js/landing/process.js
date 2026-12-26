// The six process steps shared by the landing page, the home screen navigator and the build (data/landing.json).
// `match` picks the reference processes a step covers.
export const STEPS = [
  { k: "wafer", short: "Wafer", t: "Start with bare silicon", d: "A crystal is grown, sliced and polished until the wafer is a mirror.", u: "wafer-making models", match: /^(crystal growth|wafer slicing|wafer polishing)/i },
  { k: "deposition", short: "Deposition", t: "Deposit a film", d: "Layers thinner than a wavelength of light go down. Their thickness is what gives the wafer its colour.", u: "deposition models", match: /^deposition/i },
  { k: "lithography", short: "Lithography", t: "Print the pattern", d: "Under yellow light, which leaves the resist unexposed, a scanner steps from die to die.", u: "lithography and resist models", match: /^(lithography|photoresist|develop)/i },
  { k: "etch", short: "Etch", t: "Etch it in", d: "Plasma removes what the resist leaves open, and the pattern becomes structure.", u: "etch models", match: /^etch/i },
  { k: "test", short: "Probe", t: "Probe every die", d: "Needles touch down on each die and sort the good ones from the bad.", u: "wafer probe models", match: /^wafer probe/i },
  { k: "dicing", short: "Dicing", t: "Cut it apart", d: "A blade or laser runs down the streets, and one wafer becomes hundreds of chips.", u: "dicing models", match: /^dicing/i },
];
// Wafer state (shader uniforms, 0..1): a finished wafer, then the state at the end of each step.
export const HERO = { film: 1, print: 1, etch: 1, amber: 0, test: 0, dice: 0 };
export const KEYS = [
  { film: 0, print: 0, etch: 0, amber: 0, test: 0, dice: 0 },
  { film: 1, print: 0, etch: 0, amber: 0, test: 0, dice: 0 },
  { film: 1, print: 1, etch: 0, amber: 1, test: 0, dice: 0 },
  { film: 1, print: 1, etch: 1, amber: 0, test: 0, dice: 0 },
  { film: 1, print: 1, etch: 1, amber: 0, test: 1, dice: 0 },
  { film: 1, print: 1, etch: 1, amber: 0, test: 1, dice: 1 },
];
// Reference processes of a step, the one with most models first (its page is where the step links to).
export const stepProcesses = (step, processes) => processes.filter(p => step.match.test(p.name)).sort((a, b) => (step.k === "lithography" ? /^litho/i.test(b.name) - /^litho/i.test(a.name) : 0) || b.model_ids.length - a.model_ids.length);
