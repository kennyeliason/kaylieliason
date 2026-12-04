import { useEffect, useRef, useState } from "react";

type Question = {
  question: string;
  choices: string[];
  answer: string;
  explanation: string;
  answerMode?: "choice" | "type";
  elementGroup?: "metals" | "nonmetals";
};
type GameStat = { correct: number; attempts: number };

type SavedChemistryGame = {
  selectedUnit?: string;
  selectedGame?: string | null;
  questionIndex?: number;
  showAnswer?: boolean;
  choice?: string | null;
  checked?: boolean;
  correctCount?: number;
  attemptCount?: number;
  jeopardyQuestion?: number | null;
  jeopardyUsed?: number[];
  bombSet?: Question[];
  gameQuestionSet?: Question[];
  matchRound?: number;
  jeopardySet?: Question[];
  bombComplete?: boolean;
  bombExploded?: boolean;
  gameComplete?: boolean;
  missedQuestion?: Question | null;
};

// Bump this when question content changes so an old saved round cannot keep showing removed wording.
const chemistryGameStorageKey = "chemistry-current-game-v3";
const loadSavedChemistryGame = (): SavedChemistryGame => {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.sessionStorage.getItem(chemistryGameStorageKey) || "{}") as SavedChemistryGame;
  } catch {
    return {};
  }
};

const unit5Questions: Question[] = [
  {
    question: "What do all electromagnetic waves have in common?",
    choices: [
      "They travel at the speed of light in a vacuum",
      "They have the same wavelength",
      "They have the same frequency",
      "They need matter to travel",
    ],
    answer: "They travel at the speed of light in a vacuum",
    explanation:
      "All electromagnetic waves travel at the speed of light in a vacuum.",
  },
  {
    question:
      "What equation connects the speed of light, frequency, and wavelength?",
    choices: ["c = λν", "E = mc²", "PV = nRT", "m = dV"],
    answer: "c = λν",
    explanation:
      "c is the speed of light, λ is wavelength, and ν is frequency.",
  },
  {
    question: "A frequency of 6.9 × 10¹⁷ s⁻¹ has a wavelength closest to…",
    choices: [
      "4.35 × 10⁻¹⁰ m",
      "4.35 × 10¹⁰ m",
      "2.07 × 10⁻²⁶ m",
      "6.9 × 10¹⁷ m",
    ],
    answer: "4.35 × 10⁻¹⁰ m",
    explanation: "λ = c ÷ ν = 3.00 × 10⁸ ÷ 6.9 × 10¹⁷.",
  },
  {
    question:
      "Which kind of radiation has a very short wavelength and high frequency?",
    choices: ["X-rays", "Radio waves", "Microwaves", "Infrared waves"],
    answer: "X-rays",
    explanation:
      "X-rays have much shorter wavelengths and higher frequencies than radio, microwave, or infrared waves.",
  },
  {
    question: "What is a photon?",
    choices: [
      "A quantum of electromagnetic energy",
      "A negatively charged atom",
      "An orbital in the p sublevel",
      "A measurement of wavelength",
    ],
    answer: "A quantum of electromagnetic energy",
    explanation:
      "A photon is one packet, or quantum, of electromagnetic energy.",
  },
  {
    question: "Which formula finds the energy of one photon?",
    choices: ["E = hν", "c = λν", "2n²", "E = mc²"],
    answer: "E = hν",
    explanation: "Photon energy equals Planck’s constant times frequency.",
  },
  {
    question: "If frequency increases, what happens to wavelength?",
    choices: [
      "It decreases",
      "It increases",
      "It stays the same",
      "It becomes zero",
    ],
    answer: "It decreases",
    explanation: "Frequency and wavelength are inversely related.",
  },
  {
    question: "Which type of radiation has the longest wavelength?",
    choices: ["Radio waves", "Visible light", "X-rays", "Gamma rays"],
    answer: "Radio waves",
    explanation:
      "Radio waves are at the long-wavelength end of the electromagnetic spectrum.",
  },
  {
    question: "Which type of radiation has the greatest energy?",
    choices: ["Gamma rays", "Radio waves", "Microwaves", "Infrared waves"],
    answer: "Gamma rays",
    explanation: "Gamma rays have the greatest frequency and energy.",
  },
  {
    question: "What is an orbital?",
    choices: [
      "A region where an electron is likely to be found",
      "The path an electron travels in a circle",
      "A positively charged particle",
      "A type of ion",
    ],
    answer: "A region where an electron is likely to be found",
    explanation: "Orbitals show probable locations, not a fixed circular path.",
  },
  {
    question: "How many electrons can one s orbital hold?",
    choices: ["2", "1", "6", "10"],
    answer: "2",
    explanation: "One orbital holds at most two electrons.",
  },
  {
    question: "How many orbitals are in a p sublevel?",
    choices: ["3", "1", "5", "7"],
    answer: "3",
    explanation: "The p sublevel has three orbitals.",
  },
  {
    question: "How many electrons can a full p sublevel hold?",
    choices: ["6", "2", "3", "10"],
    answer: "6",
    explanation: "Three p orbitals × two electrons each = six electrons.",
  },
  {
    question: "What does the formula 2n² tell you?",
    choices: [
      "The maximum electrons in an energy level",
      "The number of neutrons in an atom",
      "The wavelength of light",
      "The atomic radius",
    ],
    answer: "The maximum electrons in an energy level",
    explanation:
      "Use 2n² to find the maximum electrons in a principal energy level.",
  },
  {
    question: "How many electrons can the second energy level hold?",
    choices: ["8", "2", "18", "32"],
    answer: "8",
    explanation: "2(2²) = 8 electrons.",
  },
  {
    question: "What is the first ionization energy?",
    choices: [
      "Energy required to remove an electron from an atom",
      "Energy released when an electron is added",
      "Energy needed to fill a p orbital",
      "Energy of a neutron",
    ],
    answer: "Energy required to remove an electron from an atom",
    explanation:
      "Ionization energy measures how hard it is to remove an electron.",
  },
  {
    question: "What is electron affinity?",
    choices: [
      "The energy change when an atom gains an electron",
      "Energy needed to remove an electron",
      "The size of an atom",
      "The number of valence electrons",
    ],
    answer: "The energy change when an atom gains an electron",
    explanation: "Electron affinity is connected to adding an electron.",
  },
  {
    question:
      "How does atomic radius change across a period from left to right?",
    choices: [
      "It decreases",
      "It increases",
      "It stays identical",
      "It becomes negative",
    ],
    answer: "It decreases",
    explanation:
      "More protons pull the electrons closer as you move across a period.",
  },
  {
    question: "How does atomic radius change down a group?",
    choices: [
      "It increases",
      "It decreases",
      "It stays identical",
      "It becomes zero",
    ],
    answer: "It increases",
    explanation: "More energy levels are added down a group.",
  },
  {
    question: "A positive ion is called a…",
    choices: ["Cation", "Anion", "Photon", "Isotope"],
    answer: "Cation",
    explanation: "A cation has a positive charge because it lost electrons.",
  },
  {
    question: "A negative ion is called an…",
    choices: ["Anion", "Cation", "Orbital", "Nucleus"],
    answer: "Anion",
    explanation: "An anion has a negative charge because it gained electrons.",
  },
  {
    question:
      "Which electrons are usually gained or lost when a compound forms?",
    choices: ["Valence electrons", "Core electrons", "Neutrons", "Protons"],
    answer: "Valence electrons",
    explanation:
      "Valence electrons are the outer electrons involved in bonding.",
  },
  {
    question: "What is an atom in its ground state?",
    choices: [
      "Its lowest-energy, most stable state",
      "An atom with no electrons",
      "An atom that absorbed energy",
      "A positive ion",
    ],
    answer: "Its lowest-energy, most stable state",
    explanation: "Ground state is the lowest possible energy arrangement.",
  },
  {
    question:
      "When an electron moves from ground state to excited state, energy is…",
    choices: ["Absorbed", "Released", "Destroyed", "Turned into neutrons"],
    answer: "Absorbed",
    explanation: "An electron must absorb energy to move higher.",
  },
  {
    question:
      "When an electron falls from an excited state to ground state, energy is…",
    choices: ["Released", "Absorbed", "Destroyed", "Changed into protons"],
    answer: "Released",
    explanation: "Moving down to a lower level releases energy as light.",
  },
  {
    question: "How is a line spectrum produced?",
    choices: [
      "Electrons release light while moving from excited to lower levels",
      "Protons move between orbitals",
      "Atoms gain neutrons",
      "Wavelength becomes constant",
    ],
    answer: "Electrons release light while moving from excited to lower levels",
    explanation: "Each energy jump releases a specific amount of light energy.",
  },
  {
    question: "Which electron configuration is nitrogen?",
    choices: ["1s² 2s² 2p³", "1s² 2s² 2p⁶", "1s² 2s¹", "1s² 2s² 2p⁵"],
    answer: "1s² 2s² 2p³",
    explanation: "Nitrogen has 7 electrons: 2 + 2 + 3.",
  },
  {
    question: "How many valence electrons does nitrogen have?",
    choices: ["5", "3", "7", "2"],
    answer: "5",
    explanation: "Nitrogen’s outer level has 2s² 2p³: five valence electrons.",
  },
  {
    question: "What ion does nitrogen most commonly form?",
    choices: ["N³⁻", "N³⁺", "N⁻", "N²⁺"],
    answer: "N³⁻",
    explanation: "Nitrogen gains three electrons to reach a full outer level.",
  },
  {
    question: "How many electrons does nitrogen gain to become stable?",
    choices: ["3", "1", "2", "5"],
    answer: "3",
    explanation:
      "Nitrogen has five valence electrons and needs three more for an octet.",
  },
  {
    question: "What is the electron configuration for N³⁻?",
    choices: ["1s² 2s² 2p⁶", "1s² 2s² 2p³", "1s² 2s² 2p⁵", "1s² 2s¹"],
    answer: "1s² 2s² 2p⁶",
    explanation: "N³⁻ has 10 electrons, the same configuration as neon.",
  },
  {
    question: "Which is nitrogen’s noble-gas configuration?",
    choices: ["[He] 2s² 2p³", "[Ne] 3s²", "[He] 2s² 2p⁶", "[Ar] 4s²"],
    answer: "[He] 2s² 2p³",
    explanation:
      "Start from helium, then add nitrogen’s remaining five electrons.",
  },
  {
    question: "What does a Lewis dot diagram show?",
    choices: [
      "Valence electrons",
      "All neutrons",
      "Electron wavelengths",
      "Atomic radius",
    ],
    answer: "Valence electrons",
    explanation: "Lewis dots show the outer electrons used in bonding.",
  },
  {
    question: "Which statement correctly compares wavelength and frequency?",
    choices: [
      "Wavelength measures distance; frequency measures cycles per second",
      "Both measure time",
      "Both measure distance",
      "Frequency measures mass",
    ],
    answer:
      "Wavelength measures distance; frequency measures cycles per second",
    explanation: "Wavelength is a length; frequency counts waves each second.",
  },
];

const exactUnit5Questions: Question[] = [
  {
    question: "What do all electromagnetic energy waves have in common?",
    choices: [
      "They all travel at the speed of light in a vacuum",
      "They all have the same wavelength in a vacuum",
      "They all have the same frequency in a vacuum",
      "They need matter in order to travel",
    ],
    answer: "They all travel at the speed of light in a vacuum",
    explanation:
      "All electromagnetic waves travel through a vacuum at the speed of light.",
  },
  {
    question: "What is the speed of light?",
    choices: [
      "3.00 × 10⁸ m/s",
      "3.00 × 10⁶ m/s",
      "3.00 × 10¹⁰ m/s",
      "3.00 × 10⁸ km/s",
    ],
    answer: "3.00 × 10⁸ m/s",
    explanation: "c = 3.00 × 10⁸ m/s.",
  },
  {
    question:
      "What is the formula relating speed of light, frequency, and wavelength?",
    choices: ["c = λν", "E = hν", "E = mc²", "2n²"],
    answer: "c = λν",
    explanation: "c is speed of light, λ is wavelength, and ν is frequency.",
  },
  {
    question: "What is an orbital?",
    choices: [
      "A three-dimensional space where an electron might be found",
      "A three-dimensional path an electron always follows",
      "A central region containing all the protons",
      "A positively charged atom after electron loss",
    ],
    answer: "A three-dimensional space where an electron might be found",
    explanation: "Orbitals show likely electron locations.",
  },
  {
    question: "What is a photon?",
    choices: [
      "A quantum of electromagnetic energy",
      "A negatively charged atom",
      "A proton in the nucleus",
      "A measurement of wavelength",
    ],
    answer: "A quantum of electromagnetic energy",
    explanation: "A photon is a packet of electromagnetic energy.",
  },
  {
    question: "What is the difference between wavelength and frequency?",
    choices: [
      "Wavelength measures distance; frequency measures waves passing a point each second",
      "Wavelength measures time; frequency measures distance per second",
      "They both measure the number of waves each second",
      "Frequency measures the mass carried by each wave",
    ],
    answer:
      "Wavelength measures distance; frequency measures waves passing a point each second",
    explanation: "Wavelength is distance. Frequency is waves per second.",
  },
  {
    question: "What is the formula for the energy of a photon?",
    choices: ["E = hν", "c = λν", "E = mc²", "2n²"],
    answer: "E = hν",
    explanation: "E is energy, h is Planck’s constant, and ν is frequency.",
  },
  {
    question: "How is a line spectrum produced?",
    choices: [
      "Energy is released as an electron moves from an excited state to the ground state",
      "Energy is absorbed as an electron moves to a higher state",
      "Neutrons are gained as atoms form an ion",
      "A proton changes position inside the nucleus",
    ],
    answer:
      "Energy is released as an electron moves from an excited state to the ground state",
    explanation: "Each electron drop gives off a specific amount of light.",
  },
  {
    question: "What is electronegativity?",
    choices: [
      "The ability of an atom to attract an electron",
      "The energy required to remove an electron from an atom",
      "The size of an atom measured from nucleus outward",
      "The number of neutrons found inside an atom",
    ],
    answer: "The ability of an atom to attract an electron",
    explanation: "Electronegativity is an atom’s pull on electrons.",
  },
  {
    question: "What is first ionization energy?",
    choices: [
      "The amount of energy required to remove an electron from an atom",
      "The amount of energy released when an electron is added",
      "The amount of energy needed to fill a p orbital",
      "The amount of energy stored in one neutron",
    ],
    answer: "The amount of energy required to remove an electron from an atom",
    explanation: "Ionization energy means removing an electron.",
  },
  {
    question: "How many electrons can fill the s and p orbitals?",
    choices: [
      "s: 2; p: 6; combined: 8",
      "s: 1; p: 3; combined: 4",
      "s: 2; p: 3; combined: 5",
      "s: 6; p: 2; combined: 8",
    ],
    answer: "s: 2; p: 6; combined: 8",
    explanation: "The s sublevel holds 2 and the p sublevel holds 6.",
  },
  {
    question: "How many electrons can each energy level hold?",
    choices: ["2n²", "n²", "2n", "n + 2"],
    answer: "2n²",
    explanation: "n is the energy-level number.",
  },
  {
    question: "How many electrons are in the s and p orbitals of a noble gas?",
    choices: [
      "s has 2 and p has 6, for 8 total",
      "s has 1 and p has 3, for 4 total",
      "s has 2 and p has 3, for 5 total",
      "s has 6 and p has 2, for 8 total",
    ],
    answer: "s has 2 and p has 6, for 8 total",
    explanation: "A full s and p outer level has 8 electrons.",
  },
  {
    question:
      "What is the difference between the ground state and excited state?",
    choices: [
      "Ground state is lowest and stable; excited state has absorbed energy and moved higher",
      "Ground state is highest and unstable; excited state is lowest",
      "Ground state has no electrons; excited state has extra protons",
      "They both describe the same electron energy level",
    ],
    answer:
      "Ground state is lowest and stable; excited state has absorbed energy and moved higher",
    explanation: "Electrons absorb energy to enter an excited state.",
  },
  {
    question: "What happens when an electron changes states?",
    choices: [
      "It absorbs energy going up and releases energy coming down",
      "It releases energy going up and absorbs energy coming down",
      "It changes into a proton as it moves to another level",
      "Nothing changes in the atom’s energy at all",
    ],
    answer: "It absorbs energy going up and releases energy coming down",
    explanation:
      "Ground → excited absorbs energy. Excited → ground releases energy.",
  },
  {
    question: "What is an atom’s radius?",
    choices: [
      "Half the distance between nuclei of two identical bonded atoms",
      "The distance around an electron",
      "The number of energy levels in an atom",
      "The distance between protons and neutrons",
    ],
    answer: "Half the distance between nuclei of two identical bonded atoms",
    explanation: "Atomic radius uses two identical bonded atoms.",
  },
  {
    question: "How does atomic radius change across a period and down a group?",
    choices: [
      "It decreases left to right and increases top to bottom",
      "It increases left to right and decreases top to bottom",
      "It increases in both directions",
      "It decreases in both directions",
    ],
    answer: "It decreases left to right and increases top to bottom",
    explanation:
      "Across a period nuclear pull increases; down a group more levels are added.",
  },
  {
    question: "What are the two types of ions?",
    choices: [
      "Cation (+) and anion (−)",
      "Cation (−) and anion (+)",
      "Photon and orbital",
      "Proton and neutron",
    ],
    answer: "Cation (+) and anion (−)",
    explanation: "Cations are positive; anions are negative.",
  },
  {
    question: "Which electrons can be lost or gained when a compound forms?",
    choices: ["Valence electrons", "Core electrons", "Neutrons", "Protons"],
    answer: "Valence electrons",
    explanation: "Valence electrons are the outer electrons used in bonding.",
  },
  {
    question: "What are valence electrons?",
    choices: [
      "Outermost energy-level electrons that can be lost, gained, or shared when bonds form",
      "Innermost energy-level electrons that remain inside the atom",
      "Electrons that cannot ever be gained, lost, or shared",
      "The number of protons found in an atom’s nucleus",
    ],
    answer:
      "Outermost energy-level electrons that can be lost, gained, or shared when bonds form",
    explanation: "Valence electrons are involved in bonds.",
  },
  {
    question:
      "Find the wavelength of light with a frequency of 6.90 × 10¹⁷ s⁻¹.",
    choices: [
      "4.35 × 10⁻¹⁰ m",
      "4.35 × 10¹⁰ m",
      "2.07 × 10⁻²⁶ m",
      "6.90 × 10¹⁷ m",
    ],
    answer: "4.35 × 10⁻¹⁰ m",
    explanation: "λ = c ÷ ν.",
  },
  {
    question:
      "Find the energy of a photon with a frequency of 3.12 × 10¹⁶ s⁻¹.",
    choices: [
      "2.07 × 10⁻¹⁷ J",
      "9.36 × 10²⁴ J",
      "4.81 × 10⁻³⁵ J",
      "1.04 × 10⁻⁸ J",
    ],
    answer: "2.07 × 10⁻¹⁷ J",
    explanation: "E = hν.",
  },
  {
    question:
      "Find the frequency of light with a wavelength of 1.78 × 10⁻¹⁵ m.",
    choices: [
      "1.69 × 10²³ s⁻¹",
      "5.34 × 10⁻⁷ s⁻¹",
      "2.68 × 10⁸ s⁻¹",
      "1.78 × 10⁻¹⁵ s⁻¹",
    ],
    answer: "1.69 × 10²³ s⁻¹",
    explanation: "ν = c ÷ λ.",
  },
  {
    question:
      "Find the frequency of a wave with a wavelength of 7.05 × 10¹⁶ m.",
    choices: [
      "4.26 × 10⁻⁹ s⁻¹",
      "4.26 × 10²⁴ s⁻¹",
      "2.12 × 10⁸ s⁻¹",
      "7.05 × 10¹⁶ s⁻¹",
    ],
    answer: "4.26 × 10⁻⁹ s⁻¹",
    explanation: "ν = c ÷ λ.",
  },
  {
    question:
      "Find the energy of a photon with a wavelength of 7.65 × 10⁻¹⁸ m.",
    choices: [
      "2.60 × 10⁻⁸ J",
      "3.92 × 10²⁵ J",
      "7.65 × 10⁻¹⁸ J",
      "2.60 × 10⁻²⁶ J",
    ],
    answer: "2.60 × 10⁻⁸ J",
    explanation: "Find frequency first, then use E = hν.",
  },
  {
    question: "Find the frequency of light with a wavelength of 4.00 × 10⁻⁷ m.",
    choices: [
      "7.50 × 10¹⁴ s⁻¹",
      "1.20 × 10² s⁻¹",
      "7.50 × 10⁻¹⁴ s⁻¹",
      "4.00 × 10¹⁵ s⁻¹",
    ],
    answer: "7.50 × 10¹⁴ s⁻¹",
    explanation: "ν = c ÷ λ.",
  },
  {
    question:
      "Find the energy of a photon with a frequency of 5.00 × 10¹⁴ s⁻¹.",
    choices: [
      "3.32 × 10⁻¹⁹ J",
      "1.50 × 10²³ J",
      "6.63 × 10⁻³⁴ J",
      "1.66 × 10⁻²⁶ J",
    ],
    answer: "3.32 × 10⁻¹⁹ J",
    explanation: "E = hν.",
  },
  {
    question:
      "Find the wavelength of light with a frequency of 3.00 × 10⁸ s⁻¹.",
    choices: ["1.00 m", "1.00 × 10⁻¹⁶ m", "9.00 × 10¹⁶ m", "3.00 × 10⁸ m"],
    answer: "1.00 m",
    explanation: "λ = c ÷ ν.",
  },
  {
    question:
      "Find the energy of a photon with a frequency of 9.00 × 10¹⁶ s⁻¹.",
    choices: [
      "5.97 × 10⁻¹⁷ J",
      "1.36 × 10⁻²⁵ J",
      "2.70 × 10²⁵ J",
      "9.00 × 10¹⁶ J",
    ],
    answer: "5.97 × 10⁻¹⁷ J",
    explanation: "E = hν.",
  },
  {
    question: "Find the frequency of light with a wavelength of 2.00 × 10⁻⁶ m.",
    choices: [
      "1.50 × 10¹⁴ s⁻¹",
      "6.00 × 10² m",
      "1.50 × 10⁻¹⁴ s⁻¹",
      "2.00 × 10⁻⁶ s⁻¹",
    ],
    answer: "1.50 × 10¹⁴ s⁻¹",
    explanation: "ν = c ÷ λ.",
  },
];

type StudyItem = {
  prompt: string;
  answer: string;
  explanation: string;
  topic: string;
  /** Hand-picked wrong answers. When set, these replace the auto-picked ones. */
  choices?: string[];
};

const unit2Items: StudyItem[] = [
  { prompt: "What is a physical property?", answer: "A characteristic that can be observed without changing a substance's identity", explanation: "Examples include color, density, melting point, and state of matter.", topic: "Properties & Changes" },
  { prompt: "What is a chemical property?", answer: "A description of how a substance can change into a new substance", explanation: "Chemical properties describe a substance's ability to react or form something new.", topic: "Properties & Changes" },
  { prompt: "What is the difference between a physical change and a chemical change?", answer: "A physical change changes form; a chemical change creates a new substance", explanation: "Melting is physical; burning is chemical.", topic: "Properties & Changes" },
  { prompt: "What is matter?", answer: "Anything that has mass and takes up space", explanation: "Matter has both mass and volume.", topic: "Properties & Changes" },
  { prompt: "What does the kinetic-molecular theory say?", answer: "Matter is made of tiny particles that are constantly moving", explanation: "Particles in matter are always in motion.", topic: "Properties & Changes" },
  { prompt: "What is density?", answer: "The amount of mass packed into a certain volume", explanation: "Density = mass ÷ volume.", topic: "Density & Measurement" },
  { prompt: "Which formula finds density?", answer: "density = mass ÷ volume", explanation: "Use D = m/V, with grams divided by milliliters.", topic: "Density & Measurement" },
  { prompt: "Which formula finds mass?", answer: "mass = density × volume", explanation: "Multiply density by volume to find mass.", topic: "Density & Measurement" },
  { prompt: "Which formula finds volume?", answer: "volume = mass ÷ density", explanation: "Divide mass by density to find volume.", topic: "Density & Measurement" },
  { prompt: "What are common metric units for mass, volume, and length?", answer: "grams, milliliters (or cm³), and meters", explanation: "Mass is measured in grams, volume in mL or cm³, and length in meters.", topic: "Density & Measurement" },
  { prompt: "What is the difference between mass and weight?", answer: "Mass is the amount of matter; weight is the force of gravity acting on it", explanation: "Mass does not depend on location, while weight does.", topic: "Density & Measurement" },
  { prompt: "A sample has a mass of 85.0 g and a volume of 116 mL. What is its density?", answer: "0.733 g/mL", explanation: "85.0 ÷ 116 = 0.733 g/mL.", topic: "Density & Measurement" },
  { prompt: "What is the mass of 168 mL of a liquid with a density of 0.755 g/mL?", answer: "127 g", explanation: "0.755 × 168 = 126.84 g, which rounds to 127 g.", topic: "Density & Measurement" },
  { prompt: "A sample has a density of 2.85 g/mL and a mass of 52.0 g. What is its volume?", answer: "18.2 mL", explanation: "52.0 ÷ 2.85 = 18.2 mL.", topic: "Density & Measurement" },
  { prompt: "What is the difference between extensive and intensive properties?", answer: "Extensive properties depend on amount; intensive properties do not", explanation: "Mass and volume are extensive; density, color, and temperature are intensive.", topic: "Mixtures & States" },
  { prompt: "What is a heterogeneous mixture?", answer: "A mixture that is not evenly mixed and may have visible different parts", explanation: "The composition varies from place to place.", topic: "Mixtures & States" },
  { prompt: "What is a homogeneous mixture?", answer: "A mixture that is evenly mixed throughout", explanation: "A homogeneous mixture looks the same throughout.", topic: "Mixtures & States" },
  { prompt: "What is a compound?", answer: "A substance made of two or more different elements chemically bonded together", explanation: "Compounds have a fixed composition.", topic: "Mixtures & States" },
  { prompt: "Which description matches a solid?", answer: "It has a fixed shape and fixed volume", explanation: "Solids keep both their shape and volume.", topic: "Mixtures & States" },
  { prompt: "Which description matches a liquid?", answer: "It has a fixed volume but takes the shape of its container", explanation: "Liquids flow and change shape but keep their volume.", topic: "Mixtures & States" },
  { prompt: "Which description matches a gas?", answer: "It has no fixed shape or fixed volume", explanation: "Gases spread out to fill their containers.", topic: "Mixtures & States" },
  { prompt: "In the density lab, what is the density of the blue liquid?", answer: "1.35 g/mL", explanation: "13.5 g ÷ 10.0 mL = 1.35 g/mL.", topic: "Density Lab" },
  { prompt: "In the density lab, what is the density of the green liquid?", answer: "1.00 g/mL", explanation: "10.0 g ÷ 10.0 mL = 1.00 g/mL.", topic: "Density Lab" },
  { prompt: "In the density lab, what is the density of the yellow liquid?", answer: "0.70 g/mL", explanation: "7.0 g ÷ 10.0 mL = 0.70 g/mL.", topic: "Density Lab" },
  { prompt: "On a mass-versus-volume graph, what does the slope represent?", answer: "Density", explanation: "Slope = change in mass ÷ change in volume, which is density.", topic: "Density Lab" },
  { prompt: "What is the layer order in a test tube, from bottom to top?", answer: "Blue, green, yellow", explanation: "The most dense liquid settles on bottom: blue (1.35), then green (1.00), then yellow (0.70).", topic: "Density Lab" },
];

const unit3Items: StudyItem[] = [
  { prompt: "What are the vertical columns on the periodic table called?", answer: "Groups or families", explanation: "Elements in a vertical column are called groups, or families.", topic: "Periodic Table Map" },
  { prompt: "What are the horizontal rows on the periodic table called?", answer: "Periods", explanation: "The horizontal rows are periods.", topic: "Periodic Table Map" },
  { prompt: "Why do elements in the same group often have similar properties?", answer: "They have similar valence-electron patterns", explanation: "Valence electrons strongly affect how elements react.", topic: "Periodic Table Map" },
  { prompt: "Where are metals found on the periodic table?", answer: "Mostly on the left and center", explanation: "Metals fill the left side and center of the periodic table.", topic: "Periodic Table Map" },
  { prompt: "Where are nonmetals found on the periodic table?", answer: "Mostly on the upper right", explanation: "Nonmetals are mostly to the right of the stair-step line.", topic: "Periodic Table Map" },
  { prompt: "Where are metalloids found on the periodic table?", answer: "Along the stair-step line", explanation: "Metalloids border the zigzag stair-step line between metals and nonmetals.", topic: "Periodic Table Map" },
  { prompt: "Who arranged elements by properties and predicted undiscovered elements?", answer: "Dmitri Mendeleev", explanation: "Mendeleev organized an early periodic table and left spaces for elements not yet discovered.", topic: "Periodic Table Map" },
  { prompt: "Why is an atom electrically neutral?", answer: "Its protons and electrons are equal", explanation: "Positive protons and negative electrons cancel when their numbers are equal.", topic: "Atomic Structure" },
  { prompt: "What charge does a proton have?", answer: "Positive", explanation: "A proton has a +1 charge.", topic: "Atomic Structure" },
  { prompt: "What charge does a neutron have?", answer: "No charge", explanation: "Neutrons are neutral.", topic: "Atomic Structure" },
  { prompt: "What charge does an electron have?", answer: "Negative", explanation: "An electron has a −1 charge.", topic: "Atomic Structure" },
  { prompt: "Which part of an atom mainly determines its size?", answer: "The electron cloud", explanation: "The electron cloud determines an atom’s diameter and therefore its size.", topic: "Atomic Structure" },
  { prompt: "What does an element’s atomic number tell you?", answer: "Its number of protons", explanation: "Every atom of an element has the same number of protons.", topic: "Atomic Structure" },
  { prompt: "What does an element’s mass number tell you?", answer: "Protons plus neutrons", explanation: "Mass number counts the particles in the nucleus: protons + neutrons.", topic: "Atomic Structure" },
  { prompt: "What does the atomic mass on the periodic table represent?", answer: "The weighted average of its isotopes", explanation: "Atomic mass is an average that considers each natural isotope and its abundance.", topic: "Atomic Structure" },
  { prompt: "How many neutrons does carbon-14 have?", answer: "8", explanation: "Carbon has 6 protons, so 14 − 6 = 8 neutrons.", topic: "Atomic Structure" },
  { prompt: "What is an isotope?", answer: "Atoms of one element with different neutrons", explanation: "Isotopes have the same number of protons but different numbers of neutrons.", topic: "Isotopes" },
  { prompt: "What is the same in every isotope of an element?", answer: "The number of protons", explanation: "The proton number identifies the element, so it cannot change.", topic: "Isotopes" },
  { prompt: "What can change between two isotopes of the same element?", answer: "The number of neutrons", explanation: "Different neutron counts give isotopes different masses.", topic: "Isotopes" },
  { prompt: "How is average atomic mass calculated?", answer: "Add each isotope’s mass times its abundance", explanation: "Multiply every isotope’s mass by its decimal abundance, then add the results.", topic: "Isotopes" },
  { prompt: "An element is 75% isotope-35 and 25% isotope-37. What is its average atomic mass?", answer: "35.5 amu", explanation: "(35 × 0.75) + (37 × 0.25) = 35.5 amu.", topic: "Isotopes" },
  { prompt: "Which group contains the alkali metals?", answer: "Group 1", explanation: "Alkali metals are the first column, excluding hydrogen.", topic: "Element Families" },
  { prompt: "Which group contains the alkaline earth metals?", answer: "Group 2", explanation: "Alkaline earth metals are in the second column.", topic: "Element Families" },
  { prompt: "Which group contains the halogens?", answer: "Group 17", explanation: "Halogens are the second-to-last column.", topic: "Element Families" },
  { prompt: "Which group contains the noble gases?", answer: "Group 18", explanation: "Noble gases are in the far-right column.", topic: "Element Families" },
  { prompt: "Which property best describes most metals?", answer: "Shiny and good conductors", explanation: "Metals are usually lustrous and conduct heat and electricity well.", topic: "Element Families" },
  { prompt: "Which property best describes most nonmetals?", answer: "Poor conductors and often dull", explanation: "Nonmetals generally do not conduct heat or electricity well.", topic: "Element Families" },
  { prompt: "What is a compound?", answer: "Elements chemically bonded in a fixed ratio", explanation: "A compound’s elements combine in a specific ratio that gives it consistent properties.", topic: "Compounds" },
  { prompt: "Why does water always have the formula H₂O?", answer: "Its elements combine in a fixed ratio", explanation: "A compound has a definite composition, so water always has two H atoms for one O atom.", topic: "Compounds" },
  { prompt: "Can a compound keep the same properties if its element ratio changes?", answer: "No, changing the ratio makes a different substance", explanation: "Compounds have fixed ratios; a different ratio creates a different substance.", topic: "Compounds" },
];

const unit4Items: StudyItem[] = [
  { prompt: "In isotope notation, where is the mass number written?", answer: "At the upper left of the symbol", explanation: "The mass number is the superscript on the left of an element symbol.", topic: "Isotope Notation" },
  { prompt: "In isotope notation, where is the atomic number written?", answer: "At the lower left of the symbol", explanation: "The atomic number is the subscript on the left of an element symbol.", topic: "Isotope Notation" },
  { prompt: "What does the mass number equal?", answer: "Protons plus neutrons", explanation: "Mass number counts the protons and neutrons in the nucleus.", topic: "Isotope Notation" },
  { prompt: "What does the atomic number equal?", answer: "The number of protons", explanation: "An element is defined by its proton count.", topic: "Isotope Notation" },
  { prompt: "What is the mass defect?", answer: "Mass lost when nucleons form a nucleus", explanation: "A nucleus has slightly less mass than its separate protons and neutrons added together.", topic: "Nuclear Energy" },
  { prompt: "What equation is used to calculate energy from a mass defect?", answer: "E = mc²", explanation: "Einstein’s equation relates a small amount of mass to a large amount of energy.", topic: "Nuclear Energy" },
  { prompt: "What is nuclear binding energy?", answer: "Energy released when a nucleus forms", explanation: "Binding energy is released as nucleons join to make a stable nucleus.", topic: "Nuclear Energy" },
  { prompt: "What proton-to-neutron ratio tends to make light isotopes stable?", answer: "About 1 proton to 1 neutron", explanation: "Light stable nuclei usually have nearly equal numbers of protons and neutrons.", topic: "Nuclear Energy" },
  { prompt: "What kind of reaction changes an isotope’s nucleus?", answer: "A nuclear reaction", explanation: "Nuclear reactions change the nucleus, unlike chemical reactions involving electrons.", topic: "Nuclear Energy" },
  { prompt: "What happens when an unstable isotope undergoes nuclear decay?", answer: "It changes into a more stable nucleus", explanation: "An unstable nucleus emits radiation and becomes a daughter isotope or a more stable nucleus.", topic: "Radioactivity" },
  { prompt: "What is radioactive decay?", answer: "The spontaneous disintegration of an unstable nucleus", explanation: "Radioactive decay happens naturally when an unstable nucleus changes.", topic: "Radioactivity" },
  { prompt: "What are the mass number and charge of a proton?", answer: "Mass 1 and charge +1", explanation: "A proton is written as ¹₁p.", topic: "Nuclear Particles" },
  { prompt: "What are the mass number and charge of a neutron?", answer: "Mass 1 and charge 0", explanation: "A neutron is written as ¹₀n.", topic: "Nuclear Particles" },
  { prompt: "What is the symbol for an alpha particle?", answer: "⁴₂He", explanation: "An alpha particle is a helium nucleus with 2 protons and 2 neutrons.", topic: "Nuclear Particles" },
  { prompt: "What is the symbol for beta-negative emission?", answer: "⁰₋₁e", explanation: "A beta-negative particle is an electron emitted from the nucleus.", topic: "Nuclear Particles" },
  { prompt: "What is the symbol for beta-positive emission?", answer: "⁰₊₁e", explanation: "A beta-positive particle is a positron emitted from the nucleus.", topic: "Nuclear Particles" },
  { prompt: "What particle is used in electron capture?", answer: "⁰₋₁e", explanation: "The nucleus captures an inner electron, written as ⁰₋₁e on the reactant side.", topic: "Nuclear Particles" },
  { prompt: "What is the symbol for gamma radiation?", answer: "⁰₀γ", explanation: "Gamma radiation has no mass number and no charge.", topic: "Nuclear Particles" },
  { prompt: "What are gamma rays?", answer: "High-energy electromagnetic radiation", explanation: "Gamma rays are energy waves emitted by a nucleus; they have no mass or charge.", topic: "Radioactivity" },
  { prompt: "Radon-222 decays to polonium-218. What particle was emitted?", answer: "An alpha particle", explanation: "The mass drops by 4 and atomic number drops by 2, which is alpha decay.", topic: "Nuclear Equations" },
  { prompt: "Copper-61 emits a beta-positive particle. What is the daughter isotope?", answer: "Nickel-61", explanation: "Beta-positive emission lowers the atomic number by 1: Cu-61 becomes Ni-61.", topic: "Nuclear Equations" },
  { prompt: "Iodine-123 captures an electron. What is the daughter isotope?", answer: "Tellurium-123", explanation: "Electron capture lowers the atomic number by 1: I-123 becomes Te-123.", topic: "Nuclear Equations" },
  { prompt: "Uranium-238 emits an alpha particle. What is the daughter isotope?", answer: "Thorium-234", explanation: "Subtract 4 from mass number and 2 from atomic number: U-238 becomes Th-234.", topic: "Nuclear Equations" },
  { prompt: "Phosphorus-32 emits a beta-negative particle. What is the daughter isotope?", answer: "Sulfur-32", explanation: "Beta-negative emission increases the atomic number by 1: P-32 becomes S-32.", topic: "Nuclear Equations" },
  { prompt: "Oxygen-15 emits a beta-positive particle. What is the daughter isotope?", answer: "Nitrogen-15", explanation: "Beta-positive emission lowers the atomic number by 1: O-15 becomes N-15.", topic: "Nuclear Equations" },
  { prompt: "What is a decay series?", answer: "A sequence of decays from parent to stable isotope", explanation: "A radioactive parent may decay through several daughters before reaching stability.", topic: "Half-Life & Dating" },
  { prompt: "What is a half-life?", answer: "The time for half a radioactive sample to decay", explanation: "After each half-life, half of the unstable nuclei remain.", topic: "Half-Life & Dating" },
  { prompt: "What is the parent isotope?", answer: "The original unstable isotope", explanation: "The parent is the isotope that begins a radioactive decay.", topic: "Half-Life & Dating" },
  { prompt: "What is the daughter isotope?", answer: "The isotope produced by decay", explanation: "A daughter isotope forms when a parent isotope decays.", topic: "Half-Life & Dating" },
  { prompt: "What is usually produced at the end of a decay series?", answer: "A stable isotope", explanation: "The series ends once the nucleus no longer needs to decay.", topic: "Half-Life & Dating" },
  { prompt: "What information is needed for radioactive dating?", answer: "A half-life and parent-to-daughter amounts", explanation: "Scientists compare the amount of parent and daughter material using the known half-life.", topic: "Half-Life & Dating" },
  { prompt: "Why are radioactive tracers useful?", answer: "They let scientists follow substances through a system", explanation: "Radiation can be detected, so tracers can show where a substance travels.", topic: "Half-Life & Dating" },
  { prompt: "A 100 g sample has a 3.8-day half-life. How much remains after 15.2 days?", answer: "6.25 g", explanation: "15.2 ÷ 3.8 = 4 half-lives: 100 → 50 → 25 → 12.5 → 6.25 g.", topic: "Half-Life Problems" },
  { prompt: "Four half-lives leave 25.0 mg of a sample. How much was present at the beginning?", answer: "400 mg", explanation: "Work backward four times: 25 → 50 → 100 → 200 → 400 mg.", topic: "Half-Life Problems" },
  { prompt: "A sample drops from 200.0 g to 6.25 g in 13.5 days. What is its half-life?", answer: "2.7 days", explanation: "200 → 100 → 50 → 25 → 12.5 → 6.25 is 5 half-lives, so 13.5 ÷ 5 = 2.7 days.", topic: "Half-Life Problems" },
  { prompt: "A 1000.0 g sample decays to 125 g. If its half-life is 80 hours, how much time passed?", answer: "240 hours", explanation: "1000 → 500 → 250 → 125 is 3 half-lives; 3 × 80 = 240 hours.", topic: "Half-Life Problems" },
];

const unit6Items: StudyItem[] = [
  { prompt: "Write the formula for sulfur tetroxide.", answer: "SO₄", explanation: "No prefix on sulfur means 1 sulfur; tetra- means 4 oxygens.", topic: "Molecular Formulas" },
  { prompt: "Write the formula for phosphorus trifluoride.", answer: "PF₃", explanation: "Tri- means 3 fluorines.", topic: "Molecular Formulas" },
  { prompt: "Write the formula for iodine monobromide.", answer: "IBr", explanation: "Mono- means 1 bromine.", topic: "Molecular Formulas" },
  { prompt: "Write the formula for silicon tetrahydride.", answer: "SiH₄", explanation: "Tetra- means 4 hydrogens.", topic: "Molecular Formulas" },
  { prompt: "Write the formula for selenium dioxide.", answer: "SeO₂", explanation: "Di- means 2 oxygens.", topic: "Molecular Formulas" },
  { prompt: "Write the formula for oxygen dichloride.", answer: "OCl₂", explanation: "Di- means 2 chlorines.", topic: "Molecular Formulas" },
  { prompt: "Write the formula for bromine pentachloride.", answer: "BrCl₅", explanation: "Penta- means 5 chlorines.", topic: "Molecular Formulas" },
  { prompt: "Write the formula for oxygen difluoride.", answer: "OF₂", explanation: "Di- means 2 fluorines.", topic: "Molecular Formulas" },
  { prompt: "Write the formula for phosphorus pentachloride.", answer: "PCl₅", explanation: "Penta- means 5 chlorines.", topic: "Molecular Formulas" },
  { prompt: "Write the formula for nitrogen monoxide.", answer: "NO", explanation: "Mono- means 1 oxygen.", topic: "Molecular Formulas" },
  { prompt: "Name CO₂.", answer: "carbon dioxide", explanation: "One carbon does not use mono-. Two oxygens is dioxide.", topic: "Molecular Names" },
  { prompt: "Name SO₃.", answer: "sulfur trioxide", explanation: "Three oxygens is trioxide.", topic: "Molecular Names" },
  { prompt: "Name N₂O₃.", answer: "dinitrogen trioxide", explanation: "Di- is 2 nitrogen atoms; tri- is 3 oxygens.", topic: "Molecular Names" },
  { prompt: "Name N₂O₅.", answer: "dinitrogen pentoxide", explanation: "Di- is 2 nitrogen atoms; penta- plus oxide becomes pentoxide.", topic: "Molecular Names" },
  { prompt: "Name PCl₃.", answer: "phosphorus trichloride", explanation: "Three chlorines is trichloride.", topic: "Molecular Names" },
  { prompt: "Name NH₃.", answer: "nitrogen trihydride", explanation: "Three hydrogens is trihydride.", topic: "Molecular Names" },
  { prompt: "Name SCl₆.", answer: "sulfur hexachloride", explanation: "Six chlorines is hexachloride.", topic: "Molecular Names" },
  { prompt: "Name P₂O₅.", answer: "diphosphorus pentoxide", explanation: "Di- is 2 phosphorus atoms; penta- plus oxide becomes pentoxide.", topic: "Molecular Names" },
  { prompt: "Name CCl₄.", answer: "carbon tetrachloride", explanation: "Four chlorines is tetrachloride.", topic: "Molecular Names" },
  { prompt: "Name SiO₂.", answer: "silicon dioxide", explanation: "Two oxygens is dioxide.", topic: "Molecular Names" },
  { prompt: "Write the formula for magnesium sulfide.", answer: "MgS", explanation: "Mg²⁺ and S²⁻ balance in a 1:1 ratio.", topic: "Ionic Formulas" },
  { prompt: "Write the formula for silver oxide.", answer: "Ag₂O", explanation: "Two Ag⁺ ions balance one O²⁻ ion.", topic: "Ionic Formulas" },
  { prompt: "Write the formula for lead(IV) sulfide.", answer: "PbS₂", explanation: "Pb⁴⁺ needs two S²⁻ ions.", topic: "Ionic Formulas" },
  { prompt: "Write the formula for ammonium sulfate.", answer: "(NH₄)₂SO₄", explanation: "Two NH₄⁺ ions balance one SO₄²⁻ ion.", topic: "Ionic Formulas" },
  { prompt: "Write the formula for potassium acetate.", answer: "KC₂H₃O₂", explanation: "K⁺ and acetate, C₂H₃O₂⁻, balance 1:1.", topic: "Ionic Formulas" },
  { prompt: "Name BaCl₂.", answer: "barium chloride", explanation: "Barium is a group 2 metal, so no Roman numeral is needed.", topic: "Ionic Names" },
  { prompt: "Name Li₃N.", answer: "lithium nitride", explanation: "Lithium has a fixed +1 charge and nitrogen becomes nitride.", topic: "Ionic Names" },
  { prompt: "Name CuS.", answer: "copper(II) sulfide", explanation: "S²⁻ means Cu must be +2.", topic: "Ionic Names" },
  { prompt: "Name CrS.", answer: "chromium(II) sulfide", explanation: "S²⁻ means Cr must be +2.", topic: "Ionic Names" },
  { prompt: "Name Cu₂CO₃.", answer: "copper(I) carbonate", explanation: "CO₃²⁻ is balanced by two Cu⁺ ions.", topic: "Ionic Names" },
  { prompt: "Name HNO₃.", answer: "nitric acid", explanation: "Nitrate (ending -ate) becomes nitric acid.", topic: "Acid Names" },
  { prompt: "Name HCl.", answer: "hydrochloric acid", explanation: "A binary acid uses hydro- plus the root chlor- plus -ic acid.", topic: "Acid Names" },
  { prompt: "Name HC₂H₃O₂.", answer: "acetic acid", explanation: "HC₂H₃O₂ is acetic acid.", topic: "Acid Names" },
  { prompt: "Name HBr.", answer: "hydrobromic acid", explanation: "A binary acid uses hydro- plus the root brom- plus -ic acid.", topic: "Acid Names" },
  { prompt: "Name HNO₂.", answer: "nitrous acid", explanation: "Nitrite (ending -ite) becomes nitrous acid.", topic: "Acid Names" },
  { prompt: "Write the formula for sulfuric acid.", answer: "H₂SO₄", explanation: "Sulfuric acid has the formula H₂SO₄.", topic: "Acid Formulas" },
  { prompt: "Write the formula for hydrofluoric acid.", answer: "HF", explanation: "Hydrofluoric acid has the formula HF.", topic: "Acid Formulas" },
  { prompt: "Write the formula for carbonic acid.", answer: "H₂CO₃", explanation: "Carbonic acid has the formula H₂CO₃.", topic: "Acid Formulas" },
  { prompt: "Write the formula for hydrosulfuric acid.", answer: "H₂S", explanation: "Hydrosulfuric acid has the formula H₂S.", topic: "Acid Formulas" },
  { prompt: "Write the formula for nitric acid.", answer: "HNO₃", explanation: "Nitric acid has the formula HNO₃.", topic: "Acid Formulas" },
];

// Keep this list to Kayli's Bonding Study Guide only until she sends more Unit 7 material.
const unit7Items: StudyItem[] = [
  { prompt: "What electrons are involved in a chemical bond?", answer: "Valence electrons", explanation: "Valence electrons are the outer electrons involved in bonding.", topic: "Bonding Basics", choices: ["Core electrons", "Electrons closest to the nucleus", "All of the atom's electrons"] },
  { prompt: "Why do atoms form chemical bonds?", answer: "To decrease their potential energy and become more stable", explanation: "Bonding lowers potential energy and makes atoms more stable.", topic: "Bonding Basics", choices: ["To increase their potential energy and become more stable", "To decrease their potential energy and become more reactive", "To increase their kinetic energy and become more stable"] },
  { prompt: "What type of bond forms from a diatomic molecule?", answer: "Covalent", explanation: "A diatomic molecule is held together by a covalent bond.", topic: "Bonding Basics", choices: ["Ionic", "Metallic", "Polar covalent"] },
  { prompt: "What type of bond forms when atoms do not share electrons equally?", answer: "Polar covalent", explanation: "Unequal sharing of electrons makes a covalent bond polar.", topic: "Bonding Basics", choices: ["Nonpolar covalent", "Ionic", "Metallic"] },
  { prompt: "What is shared when atoms form a bond?", answer: "Valence electrons", explanation: "Bonds involve an atom's valence electrons.", topic: "Bonding Basics", choices: ["Core electrons", "Protons", "Inner-level electrons"] },
  { prompt: "Using an electronegativity chart, which atoms form the greatest and least ionic bonds?", answer: "Greatest: Li and F; least: Al and F", explanation: "Li and F have the greatest electronegativity difference; Al and F have the least of the two pairs.", topic: "Electronegativity", choices: ["Greatest: Al and F; least: Li and F", "Greatest: Li and Al; least: Al and F", "Greatest: Li and F; least: Li and Al"] },
  { prompt: "Know the difference between a molecule and a compound.", answer: "A molecule is composed of one type of atom or many; a compound is composed of more than one type of atom", explanation: "This is the wording from the Unit 7 study guide.", topic: "Bonding Basics", choices: ["A compound is composed of one type of atom or many; a molecule is composed of more than one type of atom", "A molecule is composed of only one type of atom; a compound is composed of more than one type of atom", "A molecule and a compound must both be composed of more than one type of atom"] },
  { prompt: "What happens to potential energy when two or more atoms form a bond?", answer: "It decreases", explanation: "Bond formation decreases potential energy.", topic: "Bonding Basics", choices: ["It increases", "It stays the same", "It increases, then returns to the same level"] },
  { prompt: "How many electrons are in the outer energy level when atoms form a bond?", answer: "8", explanation: "Atoms generally form bonds to reach a stable octet of 8 valence electrons.", topic: "Bonding Basics", choices: ["2", "6", "18"] },
  { prompt: "What group of atoms generally do not form bonds?", answer: "Noble gases", explanation: "Noble gases already have full outer energy levels.", topic: "Bonding Basics", choices: ["Halogens", "Alkali metals", "Alkaline earth metals"] },
  { prompt: "When drawing a Lewis structure, how do you determine which atom to place in the center?", answer: "Choose the atom with the smallest electronegativity value", explanation: "The least electronegative atom is usually the central atom.", topic: "Lewis Structures", choices: ["Choose the atom with the largest electronegativity value", "Choose the atom with the most valence electrons", "Choose the atom written first in the formula"] },
  { prompt: "What must you first determine to draw a Lewis structure?", answer: "The total number of valence electrons for each atom", explanation: "Start by counting all available valence electrons.", topic: "Lewis Structures", choices: ["The shape of the molecule", "The number of lone pairs on the central atom", "Whether the molecule is polar or nonpolar"] },
  { prompt: "What does a molecule have if it can be drawn more than one way correctly?", answer: "Resonance", explanation: "Resonance means there is more than one correct Lewis structure.", topic: "Lewis Structures", choices: ["Polarity", "An expanded octet", "Isomers"] },
  { prompt: "What shape do ionic compounds form?", answer: "Crystals", explanation: "Ionic compounds form crystal lattices.", topic: "Ionic and Metallic Bonds", choices: ["Individual molecules", "Tetrahedral molecules", "Linear chains"] },
  { prompt: "Metals or nonmetals have a greater number of valence electrons?", answer: "Nonmetals", explanation: "Nonmetals usually have more valence electrons than metals.", topic: "Ionic and Metallic Bonds", choices: ["Metals", "They always have the same number", "It depends on the number of neutrons"] },
  { prompt: "What is the name given to valence electrons when forming a metallic bond?", answer: "Sea of electrons", explanation: "Metallic bonding has a sea of mobile valence electrons.", topic: "Ionic and Metallic Bonds", choices: ["Lone pairs", "Bonding pairs", "Electron cloud"] },
  { prompt: "What does the VSEPR model predict?", answer: "Three-dimensional shape", explanation: "VSEPR predicts a molecule's 3D shape.", topic: "Molecular Shape", choices: ["Number of valence electrons", "Bond polarity", "Electronegativity difference"] },
  { prompt: "What is a polar molecule?", answer: "A covalent bond between 2 nonmetals where valence electrons are not shared equally", explanation: "Unequal sharing of valence electrons makes a bond polar covalent.", topic: "Molecular Shape", choices: ["A covalent bond between 2 nonmetals where valence electrons are shared equally", "An ionic bond between a metal and a nonmetal where electrons are transferred", "A bond between 2 metals where valence electrons form a sea of electrons"] },
  { prompt: "Classify CaS as ionic, covalent, or both.", answer: "Ionic", explanation: "Calcium is a metal and sulfur is a nonmetal, so CaS is ionic.", topic: "Compound Classification", choices: ["Covalent", "Both"] },
  { prompt: "Classify H₂O as ionic, covalent, or both.", answer: "Covalent", explanation: "Hydrogen and oxygen are both nonmetals, so H₂O is covalent.", topic: "Compound Classification", choices: ["Ionic", "Both"] },
  { prompt: "Classify BaSO₄ as ionic, covalent, or both.", answer: "Both", explanation: "Barium and sulfate form an ionic compound, while sulfate has covalent bonds inside it.", topic: "Compound Classification", choices: ["Ionic", "Covalent"] },
  { prompt: "Classify Zn(ClO)₂ as ionic, covalent, or both.", answer: "Both", explanation: "Zinc and hypochlorite form an ionic compound, while hypochlorite has covalent bonds inside it.", topic: "Compound Classification", choices: ["Ionic", "Covalent"] },
  { prompt: "Classify MgO as ionic, covalent, or both.", answer: "Ionic", explanation: "Magnesium is a metal and oxygen is a nonmetal, so MgO is ionic.", topic: "Compound Classification", choices: ["Covalent", "Both"] },
  { prompt: "Classify Na₃PO₄ as ionic, covalent, or both.", answer: "Both", explanation: "Sodium and phosphate form an ionic compound, while phosphate has covalent bonds inside it.", topic: "Compound Classification", choices: ["Ionic", "Covalent"] },
  { prompt: "Classify CO₂ as ionic, covalent, or both.", answer: "Covalent", explanation: "Carbon and oxygen are both nonmetals, so CO₂ is covalent.", topic: "Compound Classification", choices: ["Ionic", "Both"] },
  { prompt: "Classify KCl as ionic, covalent, or both.", answer: "Ionic", explanation: "Potassium is a metal and chlorine is a nonmetal, so KCl is ionic.", topic: "Compound Classification", choices: ["Covalent", "Both"] },
  { prompt: "Classify SO₃ as ionic, covalent, or both.", answer: "Covalent", explanation: "Sulfur and oxygen are both nonmetals, so SO₃ is covalent.", topic: "Compound Classification", choices: ["Ionic", "Both"] },
  { prompt: "Classify Fe₂O₃ as ionic, covalent, or both.", answer: "Ionic", explanation: "Iron is a metal and oxygen is a nonmetal, so Fe₂O₃ is ionic.", topic: "Compound Classification", choices: ["Covalent", "Both"] },
];

const games = [
  ["Flashcards", "Flip to reveal"],
  ["Quiz", "Multiple choice"],
  ["Orbital Lab", "Build electron arrows"],
  ["Match", "Pair Q&A"],
  ["Millionaire", "Rising stakes"],
  ["Jeopardy", "Pick points"],
  ["Bomb", "Defuse or boom!"],
  ["Snake", "Eat & grow"],
  ["My Stats", "See progress"],
];

const unit7Games = [
  ...games.filter(([name]) => ["Flashcards", "Quiz", "Match"].includes(name)),
  ["VSEPR Lab", "Build molecular models"],
  ...games.filter(
    ([name]) => !["Flashcards", "Quiz", "Match", "Orbital Lab"].includes(name),
  ),
];

const jeopardyBoard = [
  { title: "EM WAVES", indexes: [0, 1, 2, 3, 4] },
  { title: "LIGHT ENERGY", indexes: [5, 6, 7, 8, 24] },
  { title: "ORBITALS", indexes: [9, 10, 11, 12, 13] },
  { title: "ATOMIC TRENDS", indexes: [14, 15, 16, 17, 18] },
  { title: "IONS & NITROGEN", indexes: [19, 20, 21, 22, 26] },
];

const unit6JeopardyBoard = [
  { title: "MOLECULAR FORMULAS", indexes: [0, 1, 2, 3, 4] },
  { title: "MOLECULAR NAMES", indexes: [10, 11, 12, 13, 14] },
  { title: "IONIC FORMULAS", indexes: [20, 21, 22, 23, 24] },
  { title: "IONIC NAMES", indexes: [25, 26, 27, 28, 29] },
  { title: "ACIDS", indexes: [30, 31, 32, 35, 36] },
];

const unit7JeopardyBoard = [
  { title: "BONDING", indexes: [0, 1, 2, 3, 4] },
  { title: "STABILITY", indexes: [5, 6, 7, 8, 9] },
  { title: "LEWIS STRUCTURES", indexes: [10, 11, 12] },
  { title: "SHAPES & BONDS", indexes: [13, 14, 15, 16, 17] },
];

const unit2JeopardyBoard = [
  { title: "PROPERTIES", indexes: [0, 1, 2, 3, 4] },
  { title: "DENSITY", indexes: [5, 6, 7, 8, 9] },
  { title: "MEASUREMENT", indexes: [10, 11, 12, 13, 14] },
  { title: "MATTER", indexes: [15, 16, 17, 18, 19] },
  { title: "DENSITY LAB", indexes: [21, 22, 23, 24, 25] },
];

const unit3JeopardyBoard = [
  { title: "TABLE MAP", indexes: [0, 1, 2, 3, 4] },
  { title: "ATOMIC PARTS", indexes: [7, 8, 9, 10, 11] },
  { title: "ATOMIC NUMBERS", indexes: [12, 13, 14, 15, 16] },
  { title: "ISOTOPES", indexes: [17, 18, 19, 20, 21] },
  { title: "FAMILIES", indexes: [22, 23, 24, 25, 26] },
];

const unit4JeopardyBoard = [
  { title: "NUCLEAR BASICS", indexes: [0, 1, 2, 3, 4] },
  { title: "NUCLEAR ENERGY", indexes: [5, 6, 7, 8, 9] },
  { title: "PARTICLES", indexes: [11, 12, 13, 14, 15] },
  { title: "DECAY EQUATIONS", indexes: [19, 20, 21, 22, 23] },
  { title: "HALF-LIFE", indexes: [26, 27, 28, 32, 33] },
];

const millionaireLevels = [
  "$100",
  "$200",
  "$300",
  "$500",
  "$1,000",
  "$2,000",
  "$4,000",
  "$8,000",
  "$16,000",
  "$32,000",
  "$64,000",
  "$125,000",
  "$250,000",
  "$500,000",
  "$1,000,000",
];

const shuffle = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5);
const shuffleChoices = (question: Question): Question => ({
  ...question,
  choices: shuffle(question.choices),
});
const buildMultipleChoiceQuestions = (
  items: StudyItem[],
  mixedAnswerModes = false,
): Question[] =>
  items.map((item, index) => {
    const sameTopic = items.filter(
      (candidate) =>
        candidate.topic === item.topic && candidate.answer !== item.answer,
    );
    const otherItems = items.filter(
      (candidate) =>
        candidate.topic !== item.topic && candidate.answer !== item.answer,
    );
    // Unique answers only: several items share answers (e.g. "Both"), and
    // duplicate choices break the answer buttons, which are keyed by text.
    const distractors = [
      ...new Set([...sameTopic, ...otherItems].map((candidate) => candidate.answer)),
    ].slice(0, 3);
    return {
      question: item.prompt,
      answer: item.answer,
      explanation: item.explanation,
      choices: [item.answer, ...(item.choices ?? distractors)],
      answerMode: mixedAnswerModes && index % 2 === 1 ? "type" : "choice",
    };
  });
const unit2Questions = buildMultipleChoiceQuestions(unit2Items);
const unit3Questions = buildMultipleChoiceQuestions(unit3Items);
const unit4Questions = buildMultipleChoiceQuestions(unit4Items);
const unit6Questions = buildMultipleChoiceQuestions(unit6Items, true);
const unit7Questions = buildMultipleChoiceQuestions(unit7Items);
const isTypedQuestion = (question: Question) => question.answerMode === "type";
const normalizeAnswer = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (digit) => "₀₁₂₃₄₅₆₇₈₉".indexOf(digit).toString())
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (digit) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(digit).toString())
    .replace(/[^a-z0-9]/g, "");
const answersMatch = (answer: string, expected: string) =>
  normalizeAnswer(answer) === normalizeAnswer(expected);
const isFormulaAnswer = (answer: string) => /[₀₁₂₃₄₅₆₇₈₉0-9]/.test(answer);
/** Keeps every Unit 6 game as close to half typed and half multiple choice as possible. */
const mixQuestionModes = (questions: Question[], count = questions.length) => {
  const typed = shuffle(questions.filter(isTypedQuestion));
  const choice = shuffle(questions.filter((question) => !isTypedQuestion(question)));
  if (!typed.length || !choice.length) return shuffle(questions).slice(0, count);
  const mixed: Question[] = [];
  while (mixed.length < count && (typed.length || choice.length)) {
    if (choice.length) mixed.push(choice.shift()!);
    if (mixed.length < count && typed.length) mixed.push(typed.shift()!);
  }
  return mixed;
};
const makeBombSet = (questionSet: Question[]) =>
  mixQuestionModes(questionSet, 10).map(shuffleChoices);
const makeGameSet = (questionSet: Question[]) =>
  mixQuestionModes(questionSet).map(shuffleChoices);
const unitTopicGroups: Record<string, string[]> = {
  "Unit 2": [
    "Properties & Changes",
    "Density & Measurement",
    "Mixtures & States",
    "Density Lab",
  ],
  "Unit 3": [
    "Periodic Table Map",
    "Atomic Structure",
    "Isotopes",
    "Element Families",
    "Compounds",
  ],
  "Unit 4": [
    "Isotope Notation",
    "Nuclear Energy",
    "Radioactivity",
    "Nuclear Particles",
    "Nuclear Equations",
    "Half-Life & Dating",
    "Half-Life Problems",
  ],
  "Unit 5": [
    "Electromagnetic Energy & Light",
    "Electrons & Energy Levels",
    "Atomic Structure & Trends",
    "Ions & Valence Electrons",
  ],
  "Unit 6": [
    "Molecular Formulas",
    "Molecular Names",
    "Ionic Formulas",
    "Ionic Names",
    "Acid Names",
    "Acid Formulas",
  ],
  "Unit 7": [
    "Bonding Basics",
    "Electronegativity",
    "Lewis Structures",
    "Ionic and Metallic Bonds",
    "Molecular Shape",
    "Compound Classification",
    "Periodic Table Groups",
  ],
};
const topicForQuestion = (question: Question) => {
  if (question.elementGroup) return "Periodic Table Groups";
  const unit2Item = unit2Items.find((item) => item.prompt === question.question);
  if (unit2Item) return unit2Item.topic;
  const unit3Item = unit3Items.find((item) => item.prompt === question.question);
  if (unit3Item) return unit3Item.topic;
  const unit4Item = unit4Items.find((item) => item.prompt === question.question);
  if (unit4Item) return unit4Item.topic;
  const unit6Item = unit6Items.find((item) => item.prompt === question.question);
  if (unit6Item) return unit6Item.topic;
  const unit7Item = unit7Items.find((item) => item.prompt === question.question);
  if (unit7Item) return unit7Item.topic;
  const index = exactUnit5Questions.findIndex(
    (item) => item.question === question.question,
  );
  if ([3, 10, 11, 12, 13, 14].includes(index))
    return "Electrons & Energy Levels";
  if ([8, 9, 15, 16].includes(index)) return "Atomic Structure & Trends";
  if ([17, 18, 19].includes(index)) return "Ions & Valence Electrons";
  return "Electromagnetic Energy & Light";
};

function AnswerChoices({
  question,
  value,
  checked,
  onChange,
  onEnter,
}: {
  question: Question;
  value: string | null;
  checked: boolean;
  onChange: (answer: string) => void;
  onEnter?: (answer: string) => void;
}) {
  if (isTypedQuestion(question)) {
    const right = value ? answersMatch(value, question.answer) : false;
    return <>
      <input
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        disabled={checked}
        placeholder={isFormulaAnswer(question.answer) ? "Type formula (ex: H2SO4)" : "Type your answer"}
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !checked && value?.trim()) {
            event.preventDefault();
            onEnter?.(value);
          }
        }}
        style={{
          ...styles.textAnswer,
          ...(checked ? right ? styles.correctInput : styles.incorrectInput : {}),
        }}
      />
      {isFormulaAnswer(question.answer) && <small style={styles.formulaHint}>Use regular keyboard numbers — H2SO4 counts as H₂SO₄.</small>}
    </>;
  }
  return <>
    {question.choices.map((answer) => (
      <button
        key={answer}
        onClick={() => !checked && onChange(answer)}
        style={{
          ...styles.choice,
          ...(value === answer
            ? checked
              ? answer === question.answer
                ? styles.correct
                : styles.incorrect
              : styles.selected
            : {}),
        }}
      >
        {answer}
      </button>
    ))}
  </>;
}

function BombGame({
  question,
  questionIndex,
  choice,
  checked,
  onChoose,
  onCheck,
  onNext,
  onExpire,
}: {
  question: Question;
  questionIndex: number;
  choice: string | null;
  checked: boolean;
  onChoose: (answer: string) => void;
  onCheck: (answer?: string) => void;
  onNext: () => void;
  onExpire: (timedOut?: boolean) => void;
}) {
  const [seconds, setSeconds] = useState(30);
  useEffect(() => {
    if (checked) return;
    setSeconds(30);
    const timer = window.setInterval(
      () =>
        setSeconds((current) => {
          if (current <= 1) {
            window.clearInterval(timer);
            window.setTimeout(() => onExpire(true), 0);
            return 0;
          }
          return current - 1;
        }),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [questionIndex, checked]);
  return (
    <>
      <div style={styles.gameName}>BOMB</div>
      <div style={styles.bombTimer}>{seconds}s</div>
      <div style={styles.progress}>
        Question {questionIndex + 1} of 10 · Defuse it before time runs out
      </div>
      <h2 style={styles.question}>{question.question}</h2>
      <div style={styles.choices}>
        <AnswerChoices question={question} value={choice} checked={checked} onChange={onChoose} onEnter={onCheck} />
        {checked && choice && (
          <p style={styles.explanation}>
            {answersMatch(choice, question.answer) ? (
              "Defused! "
            ) : (
              <>
                Not quite.{" "}
                <strong>Correct answer: {question.answer}.</strong>{" "}
              </>
            )}
            {question.explanation}
          </p>
        )}
        {!checked ? (
          <button
            disabled={!choice}
            style={{
              ...styles.closeButton,
              opacity: choice ? 1 : 0.45,
              cursor: choice ? "pointer" : "default",
            }}
            onClick={() => onCheck()}
          >
            Check Answer
          </button>
        ) : (
          <button style={styles.closeButton} onClick={onNext}>
            Next question
          </button>
        )}
      </div>
    </>
  );
}

function MatchGame({ questions, onComplete }: { questions: Question[]; onComplete: (matches: number, attempts: number) => void }) {
  const [cards] = useState(() => shuffle(questions.slice(0, 10).flatMap((question, id) => [
    { id, side: "question", text: question.question },
    { id, side: "answer", text: question.answer },
  ])));
  const [selected, setSelected] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [attempts, setAttempts] = useState(0);

  const chooseCard = (index: number) => {
    if (selected.includes(index) || matched.includes(cards[index].id)) return;
    // Leave a wrong pair face-up so it can be read. A third tap turns both over
    // and starts the next try with that card.
    if (selected.length === 2) {
      setSelected([index]);
      return;
    }
    const nextSelected = [...selected, index];
    setSelected(nextSelected);
    if (nextSelected.length !== 2) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    const [first, second] = nextSelected.map(cardIndex => cards[cardIndex]);
    if (first.id === second.id && first.side !== second.side) {
      const nextMatches = [...matched, first.id];
      setMatched(nextMatches);
      setSelected([]);
      if (nextMatches.length === 10) onComplete(10, 10);
    }
  };

  return <>
    <div style={styles.gameName}>MATCH</div>
    <p style={styles.modalText}>Flip two cards to match each question with its answer.</p>
    <div style={styles.matchProgress}>{matched.length} of 10 matches · {attempts} tries</div>
    <div style={styles.matchGrid}>{cards.map((card, index) => {
      const isMatched = matched.includes(card.id);
      const isOpen = selected.includes(index) || isMatched;
      return <button key={`${card.id}-${card.side}`} onClick={() => chooseCard(index)} style={{...styles.matchCard,...(isOpen ? styles.matchCardOpen : {}),...(isMatched ? styles.matchCardMatched : {})}}>
        {isOpen ? <><small style={styles.matchSide}>{card.side === "question" ? "QUESTION" : "ANSWER"}</small><span>{card.text}</span></> : <strong style={styles.matchBack}>?</strong>}
      </button>;
    })}</div>
  </>;
}

type SnakePoint = { x: number; y: number };

function SnakeGame({ questions }: { questions: Question[] }) {
  const [body, setBody] = useState<SnakePoint[]>([{ x: 10, y: 10 }]);
  const [direction, setDirection] = useState<"up" | "down" | "left" | "right">("right");
  const directionRef = useRef<"up" | "down" | "left" | "right">("right");
  const [food, setFood] = useState<SnakePoint>({ x: 15, y: 10 });
  const [running, setRunning] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [questionOpen, setQuestionOpen] = useState(false);
  const [snakeCountdown, setSnakeCountdown] = useState<number | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [wrongAnswer, setWrongAnswer] = useState(false);
  const [typedAnswer, setTypedAnswer] = useState("");
  const question = questions[questionIndex % questions.length];

  const changeDirection = (next: "up" | "down" | "left" | "right") => {
    const opposite = { up: "down", down: "up", left: "right", right: "left" } as const;
    if (opposite[next] === directionRef.current) return;
    directionRef.current = next;
    setDirection(next);
  };
  const newFood = (snake: SnakePoint[]) => {
    let next: SnakePoint;
    do {
      next = { x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20) };
    } while (snake.some((part) => part.x === next.x && part.y === next.y));
    return next;
  };
  const restart = () => {
    const fresh = [{ x: 10, y: 10 }];
    setBody(fresh);
    directionRef.current = "right";
    setDirection("right");
    setFood({ x: 15, y: 10 });
    setRunning(true);
    setGameOver(false);
    setScore(0);
    setQuestionOpen(false);
    setSnakeCountdown(null);
    setQuestionIndex(0);
    setWrongAnswer(false);
    setTypedAnswer("");
  };
  const submitTypedAnswer = () => {
    if (!typedAnswer.trim()) return;
    if (answersMatch(typedAnswer, question.answer)) {
      setScore((current) => current + 10);
      setFood(newFood(body));
      setQuestionIndex((current) => current + 1);
      setTypedAnswer("");
      setSnakeCountdown(2);
      setQuestionOpen(false);
    } else {
      setWrongAnswer(true);
      setRunning(false);
      setGameOver(true);
    }
  };

  useEffect(() => {
    if (!running || questionOpen || (snakeCountdown !== null && snakeCountdown > 0)) return;
    const timer = window.setTimeout(() => {
      setBody((current) => {
        const head = current[0];
        const next = { ...head };
        if (directionRef.current === "up") next.y -= 1;
        if (directionRef.current === "down") next.y += 1;
        if (directionRef.current === "left") next.x -= 1;
        if (directionRef.current === "right") next.x += 1;
        if (next.x < 0 || next.x >= 20 || next.y < 0 || next.y >= 20 || current.some((part) => part.x === next.x && part.y === next.y)) {
          setRunning(false);
          setGameOver(true);
          return current;
        }
        if (next.x === food.x && next.y === food.y) {
          setQuestionOpen(true);
          return [next, ...current];
        }
        return [next, ...current.slice(0, -1)];
      });
    }, 150);
    return () => window.clearTimeout(timer);
  }, [running, body, questionOpen, snakeCountdown, food]);

  useEffect(() => {
    if (snakeCountdown === null) return;
    const timer = window.setTimeout(
      () => setSnakeCountdown((count) => count === null ? null : count > 0 ? count - 1 : null),
      snakeCountdown > 0 ? 1000 : 400,
    );
    return () => window.clearTimeout(timer);
  }, [snakeCountdown]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const controls: Record<string, "up" | "down" | "left" | "right"> = {
        ArrowUp: "up", w: "up", ArrowDown: "down", s: "down", ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right",
      };
      const next = controls[event.key];
      if (!next || questionOpen || (snakeCountdown !== null && snakeCountdown > 0) || gameOver) return;
      event.preventDefault();
      changeDirection(next);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [questionOpen, snakeCountdown, gameOver]);

  if (gameOver) {
    return (
      <>
        <div style={styles.gameName}>SNAKE</div>
        <h2 style={styles.modalTitle}>Game Over!</h2>
        <p style={styles.modalText}>Score: {score} · Length: {body.length}</p>
        {wrongAnswer && (
          <div style={styles.missedAnswer}>
            <strong>What you missed</strong>
            <span>{question.question}</span>
            <small>Correct answer: {question.answer}</small>
          </div>
        )}
        <button style={styles.closeButton} onClick={restart}>Play Again</button>
      </>
    );
  }

  return (
    <>
      <div style={styles.gameName}>SNAKE</div>
      <div style={styles.snakeScore}><span>Length: <strong>{body.length}</strong></span><span>Score: <strong>{score}</strong></span></div>
      {questionOpen ? (
        <div style={styles.snakeQuestion}>
          <strong style={styles.snakeTag}>Answer to grow!</strong>
          <h2 style={styles.question}>{question.question}</h2>
          <div style={styles.choices}>
            {isTypedQuestion(question) ? <>
              <input
                autoCapitalize="none"
                autoComplete="off"
                placeholder="Type your answer"
                value={typedAnswer}
                onChange={(event) => setTypedAnswer(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    submitTypedAnswer();
                  }
                }}
                style={styles.textAnswer}
              />
              <button style={styles.closeButton} disabled={!typedAnswer.trim()} onClick={submitTypedAnswer}>Check Answer</button>
            </> : question.choices.map((answer) => (
              <button key={answer} style={styles.choice} onClick={() => {
                if (answer === question.answer) {
                  setScore((current) => current + 10);
                  setFood(newFood(body));
                  setQuestionIndex((current) => current + 1);
                  setSnakeCountdown(2);
                  setQuestionOpen(false);
                } else {
                  setWrongAnswer(true);
                  setRunning(false);
                  setGameOver(true);
                }
              }}>{answer}</button>
            ))}
          </div>
          {wrongAnswer && <p style={styles.explanation}>Correct answer: {question.answer}</p>}
        </div>
      ) : (
        <>
          <div style={styles.snakeBoard}>
            {Array.from({ length: 400 }).map((_, index) => {
              const x = index % 20;
              const y = Math.floor(index / 20);
              const isHead = body[0]?.x === x && body[0]?.y === y;
              const isBody = body.slice(1).some((part) => part.x === x && part.y === y);
              const isFood = food.x === x && food.y === y;
              return <div key={index} style={{ ...styles.snakeCell, ...(isHead ? styles.snakeHead : isBody ? styles.snakeBody : isFood ? styles.snakeFood : {}) }} />;
            })}
          </div>
          <div style={styles.snakeControls}>
            <span /> <button onClick={() => changeDirection("up")}>↑</button> <span />
            <button onClick={() => changeDirection("left")}>←</button> <span style={styles.snakeDirection}>{direction[0].toUpperCase()}</span> <button onClick={() => changeDirection("right")}>→</button>
            <span /> <button onClick={() => changeDirection("down")}>↓</button> <span />
          </div>
          <p style={styles.snakeHint}>Use the arrow keys or buttons. Eat the red dot, then answer a question to grow.</p>
          {snakeCountdown !== null && <p style={styles.snakeHint}>{snakeCountdown === 0 ? "GO!" : `Correct! ${snakeCountdown}...`}</p>}
        </>
      )}
    </>
  );
}

function MillionaireGame({
  question,
  questionIndex,
  choice,
  checked,
  onChoose,
  onCheck,
  onNext,
}: {
  question: Question;
  questionIndex: number;
  choice: string | null;
  checked: boolean;
  onChoose: (answer: string) => void;
  onCheck: (answer?: string) => void;
  onNext: () => void;
}) {
  return (
    <div style={styles.millionaireLayout}>
      <aside style={styles.moneyLadder}>
        {[...millionaireLevels].reverse().map((amount, reverseIndex) => {
          const level = millionaireLevels.length - reverseIndex - 1;
          const isMilestone = level === 4 || level === 9;
          return (
            <div
              key={amount}
              style={{
                ...styles.moneyStep,
                ...(level === questionIndex ? styles.moneyStepActive : {}),
                ...(isMilestone && level !== questionIndex
                  ? styles.moneyMilestone
                  : {}),
              }}
            >
              <span>{level + 1}</span>
              <strong>{amount}</strong>
            </div>
          );
        })}
      </aside>
      <div style={styles.millionaireQuestion}>
        <div style={styles.gameName}>MILLIONAIRE</div>
        <div style={styles.progress}>Question {questionIndex + 1} of 15</div>
        <h2 style={styles.question}>{question.question}</h2>
        <div style={styles.choices}>
          <AnswerChoices question={question} value={choice} checked={checked} onChange={onChoose} onEnter={onCheck} />
          {checked && choice && (
            <p style={styles.explanation}>
              {answersMatch(choice, question.answer) ? (
                "Correct! "
              ) : (
                <>
                  Not quite.{" "}
                  <strong>Correct answer: {question.answer}.</strong>{" "}
                </>
              )}
              {question.explanation}
            </p>
          )}
          {!checked ? (
            <button
              disabled={!choice}
              style={{
                ...styles.closeButton,
                opacity: choice ? 1 : 0.45,
                cursor: choice ? "pointer" : "default",
              }}
              onClick={() => onCheck()}
            >
              Check Answer
            </button>
          ) : (
            <button style={styles.closeButton} onClick={onNext}>
              {questionIndex === millionaireLevels.length - 1
                ? "Play again"
                : "Next question"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

type OrbitalElement = {
  name: string;
  symbol: string;
  dots: number;
  dotPositions: string[];
  longhand: string;
  noble: string;
  initial: string[][];
  gain: number;
  ion: string;
  configuration: string;
};
const orbitalElements: OrbitalElement[] = [
  {
    name: "Nitrogen",
    symbol: "N",
    dots: 5,
    dotPositions: ["dotTopA", "dotTopB", "dotLeftA", "dotRightA", "dotBottomA"],
    longhand: "1s² 2s² 2p³",
    noble: "[He] 2s² 2p³",
    initial: [["↑"], ["↑"], ["↑"]],
    gain: 3,
    ion: "N³⁻",
    configuration: "1s² 2s² 2p⁶",
  },
  {
    name: "Oxygen",
    symbol: "O",
    dots: 6,
    dotPositions: [
      "dotTopA",
      "dotTopB",
      "dotLeftA",
      "dotRightA",
      "dotRightB",
      "dotBottomA",
    ],
    longhand: "1s² 2s² 2p⁴",
    noble: "[He] 2s² 2p⁴",
    initial: [["↑", "↓"], ["↑"], ["↑"]],
    gain: 2,
    ion: "O²⁻",
    configuration: "1s² 2s² 2p⁶",
  },
  {
    name: "Chlorine",
    symbol: "Cl",
    dots: 7,
    dotPositions: [
      "dotTopA",
      "dotTopB",
      "dotLeftA",
      "dotRightA",
      "dotRightB",
      "dotBottomA",
      "dotBottomB",
    ],
    longhand: "1s² 2s² 2p⁶ 3s² 3p⁵",
    noble: "[Ne] 3s² 3p⁵",
    initial: [["↑", "↓"], ["↑", "↓"], ["↑"]],
    gain: 1,
    ion: "Cl⁻",
    configuration: "1s² 2s² 2p⁶ 3s² 3p⁶",
  },
  {
    name: "Bromine",
    symbol: "Br",
    dots: 7,
    dotPositions: [
      "dotTopA",
      "dotTopB",
      "dotLeftA",
      "dotRightA",
      "dotRightB",
      "dotBottomA",
      "dotBottomB",
    ],
    longhand: "1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰ 4p⁵",
    noble: "[Ar] 4s² 3d¹⁰ 4p⁵",
    initial: [["↑", "↓"], ["↑", "↓"], ["↑"]],
    gain: 1,
    ion: "Br⁻",
    configuration: "1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰ 4p⁶",
  },
  {
    name: "Rubidium",
    symbol: "Rb",
    dots: 1,
    dotPositions: ["dotTopA"],
    longhand: "1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰ 4p⁶ 5s¹",
    noble: "[Kr] 5s¹",
    initial: [["↑"]],
    gain: 1,
    ion: "Rb⁺",
    configuration: "1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰ 4p⁶",
  },
];

function LewisDot({ element }: { element: OrbitalElement }) {
  return (
    <div
      style={styles.lewisBox}
      aria-label={`${element.name} Lewis dot notation`}
    >
      <strong style={styles.lewisSymbol}>{element.symbol}</strong>
      {element.dotPositions.map((position, index) => (
        <i
          key={index}
          style={{ ...styles.lewisDot, ...(styles[position] || {}) }}
        >
          •
        </i>
      ))}
    </div>
  );
}

const orbitalOrder = [
  ["1s", 1],
  ["2s", 1],
  ["2p", 3],
  ["3s", 1],
  ["3p", 3],
  ["4s", 1],
  ["3d", 5],
  ["4p", 3],
  ["5s", 1],
] as const;
const atomicElectrons: Record<string, number> = { N: 7, O: 8, Cl: 17, Br: 35, Rb: 37 };
const normalizeElectronAnswer = (value: string) =>
  value
    .toLowerCase()
    .replace(
      /[¹²³⁴⁵⁶⁷⁸⁹⁰]/g,
      (digit) =>
        ({
          "¹": "1",
          "²": "2",
          "³": "3",
          "⁴": "4",
          "⁵": "5",
          "⁶": "6",
          "⁷": "7",
          "⁸": "8",
          "⁹": "9",
          "⁰": "0",
        })[digit] || digit,
    )
    .replace(/[\s^]/g, "");

function ExponentBubbles({
  labels,
  values,
  onChange,
  core,
  coreValue,
  onCoreChange,
}: {
  labels: string[];
  values: Record<string, string>;
  onChange: (label: string, value: string) => void;
  core?: string;
  coreValue?: string;
  onCoreChange?: (value: string) => void;
}) {
  return (
    <div style={styles.configBubbles}>
      {core && (
        <>
          <span>[</span>
          <input
            aria-label="Noble gas"
            maxLength={2}
            value={coreValue || ""}
            onChange={(event) =>
              onCoreChange?.(event.target.value.replace(/[^A-Za-z]/g, ""))
            }
            style={styles.coreInput}
          />
          <span>]</span>
        </>
      )}
      {labels.map((label) => {
        const [base = "", exponent = ""] = (values[label] || "|").split("|");
        return (
          <label key={label} style={styles.configPiece}>
            <input
              aria-label={`${label} orbital`}
              maxLength={2}
              value={base}
              onChange={(event) =>
                onChange(
                  label,
                  `${event.target.value.replace(/[^A-Za-z0-9]/g, "")}|${exponent}`,
                )
              }
              style={styles.baseBubble}
            />
            <input
              aria-label={`${label} exponent`}
              inputMode="numeric"
              maxLength={2}
              value={exponent}
              onChange={(event) =>
                onChange(
                  label,
                  `${base}|${event.target.value.replace(/[^0-9]/g, "")}`,
                )
              }
              style={styles.exponentBubble}
            />
          </label>
        );
      })}
    </div>
  );
}

function WorksheetOrbitalLab() {
  const [setIndex, setSetIndex] = useState(() =>
    Math.floor(Math.random() * orbitalElements.length),
  );
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [longhandBubbles, setLonghandBubbles] = useState<
    Record<string, string>
  >({});
  const [nobleBubbles, setNobleBubbles] = useState<Record<string, string>>({});
  const [nobleCore, setNobleCore] = useState("");
  const [finalBubbles, setFinalBubbles] = useState<Record<string, string>>({});
  const [longhand, setLonghand] = useState("");
  const [noble, setNoble] = useState("");
  const [partThree, setPartThree] = useState("");
  const [gainLose, setGainLose] = useState("");
  const [amount, setAmount] = useState("");
  const [ion, setIon] = useState("");
  const [newConfiguration, setNewConfiguration] = useState("");
  const [checked, setChecked] = useState(false);
  const element = orbitalElements[setIndex];
  let remaining = atomicElectrons[element.symbol];
  const expected: Record<string, boolean> = {};
  orbitalOrder.forEach(([label, slotCount]) => {
    // Follow Hund's rule: place one ↑ in each orbital before pairing with ↓.
    for (let slot = 0; slot < slotCount; slot++) {
      const upKey = `${label}-${slot}-up`;
      if (remaining > 0) {
        expected[upKey] = true;
        remaining--;
      }
    }
    for (let slot = 0; slot < slotCount; slot++) {
      const downKey = `${label}-${slot}-down`;
      if (remaining > 0) {
        expected[downKey] = true;
        remaining--;
      }
    }
  });
  const isCorrect =
    Object.keys(expected).every((key) => Boolean(selected[key])) &&
    Object.entries(selected)
      .filter(([, isSelected]) => isSelected)
      .every(([key]) => expected[key]);
  const reset = (next: number) => {
    setSetIndex(next);
    setSelected({});
    setLonghandBubbles({});
    setNobleBubbles({});
    setNobleCore("");
    setFinalBubbles({});
    setLonghand("");
    setNoble("");
    setPartThree("");
    setGainLose("");
    setAmount("");
    setIon("");
    setNewConfiguration("");
    setChecked(false);
  };
  const isRb = element.symbol === "Rb";
  const isBr = element.symbol === "Br";
  const outerPLabel = isRb ? "5s" : isBr ? "4p" : element.symbol === "Cl" ? "3p" : "2p";
  const longhandLabels = isRb
    ? ["1s", "2s", "2p", "3s", "3p", "4s", "3d", "4p", "5s"]
    : isBr
      ? ["1s", "2s", "2p", "3s", "3p", "4s", "3d", "4p"]
      : element.symbol === "Cl"
        ? ["1s", "2s", "2p", "3s", "3p"]
        : ["1s", "2s", "2p"];
  const longhandExpected = isRb
    ? ["2", "2", "6", "2", "6", "2", "10", "6", "1"]
    : isBr
      ? ["2", "2", "6", "2", "6", "2", "10", "5"]
      : element.symbol === "N"
        ? ["2", "2", "3"]
        : element.symbol === "O"
          ? ["2", "2", "4"]
          : ["2", "2", "6", "2", "5"];
  const nobleCoreExpected = isRb ? "kr" : isBr ? "ar" : element.symbol === "Cl" ? "ne" : "he";
  const nobleLabels = isRb ? ["5s"] : isBr ? ["4s", "3d", "4p"] : element.symbol === "Cl" ? ["3s", "3p"] : ["2s", "2p"];
  const nobleExpected = isRb ? ["1"] : isBr ? ["2", "10", "5"] : element.symbol === "N" ? ["2", "3"] : element.symbol === "O" ? ["2", "4"] : ["2", "5"];
  const finalLabels = isRb
    ? ["1s", "2s", "2p", "3s", "3p", "4s", "3d", "4p"]
    : isBr
      ? ["1s", "2s", "2p", "3s", "3p", "4s", "3d", "4p"]
      : element.symbol === "Cl"
        ? ["1s", "2s", "2p", "3s", "3p"]
        : ["1s", "2s", "2p"];
  const finalExpected = isRb || isBr
    ? ["2", "2", "6", "2", "6", "2", "10", "6"]
    : element.symbol === "Cl"
      ? ["2", "2", "6", "2", "6"]
      : ["2", "2", "6"];
  const bubblesMatch = (
    values: Record<string, string>,
    labels: string[],
    expectedValues: string[],
  ) =>
    labels.every(
      (label, index) => values[label] === `${label}|${expectedValues[index]}`,
    );
  const longhandCorrect = bubblesMatch(
    longhandBubbles,
    longhandLabels,
    longhandExpected,
  );
  const nobleCorrect =
    nobleCore.toLowerCase() === nobleCoreExpected &&
    bubblesMatch(nobleBubbles, nobleLabels, nobleExpected);
  const finalCorrect = bubblesMatch(finalBubbles, finalLabels, finalExpected);
  const questionChecks = [
    partThree === outerPLabel,
    gainLose === (isRb ? "lose" : "gain"),
    amount === String(element.gain),
    ion === element.ion,
  ];
  const allCorrect =
    isCorrect &&
    longhandCorrect &&
    nobleCorrect &&
    finalCorrect &&
    questionChecks.every(Boolean);
  const orbitalNotation = (
    <div style={styles.notationRow}>
      <b>c)</b>
      <div style={styles.orbitalRail}>
        {orbitalOrder.map(([label, slotCount]) => (
          <div key={label} style={styles.orbitalRailGroup}>
            {Array.from({ length: slotCount }, (_, slot) => (
              <div key={slot} style={styles.orbitalLine}>
                <button
                  onClick={() =>
                    !checked &&
                    setSelected((current) => ({
                      ...current,
                      [`${label}-${slot}-up`]: !current[`${label}-${slot}-up`],
                    }))
                  }
                  style={{
                    ...styles.arrowGlyph,
                    ...(selected[`${label}-${slot}-up`]
                      ? styles.arrowBlack
                      : {}),
                  }}
                >
                  ↑
                </button>
                <button
                  onClick={() =>
                    !checked &&
                    setSelected((current) => ({
                      ...current,
                      [`${label}-${slot}-down`]:
                        !current[`${label}-${slot}-down`],
                    }))
                  }
                  style={{
                    ...styles.arrowGlyph,
                    ...(selected[`${label}-${slot}-down`]
                      ? styles.arrowBlack
                      : {}),
                  }}
                >
                  ↓
                </button>
              </div>
            ))}
            <small style={styles.orbitalUnderLabel}>{label}</small>
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <>
      <div style={styles.gameName}>ORBITAL LAB</div>
      <p style={styles.modalText}>
        Fill in a and b with the exponent bubbles, then build part c exactly
        like the worksheet.
      </p>
      <div style={styles.worksheet}>
        <div style={styles.worksheetTop}>
          <div>
            <h2 style={styles.orbitalHeading}>1. {element.symbol}</h2>
            <div style={styles.answerLine}>
              <b>a)</b>
              <span>Longhand:</span>
              <ExponentBubbles
                labels={longhandLabels}
                values={longhandBubbles}
                onChange={(label, value) =>
                  !checked &&
                  setLonghandBubbles((current) => ({
                    ...current,
                    [label]: value,
                  }))
                }
              />
            </div>
            <div style={styles.answerLine}>
              <b>b)</b>
              <span>Noble gas:</span>
              <ExponentBubbles
                core={`${nobleCoreExpected[0].toUpperCase()}${nobleCoreExpected.slice(1)}`}
                coreValue={nobleCore}
                onCoreChange={(value) => !checked && setNobleCore(value)}
                labels={nobleLabels}
                values={nobleBubbles}
                onChange={(label, value) =>
                  !checked &&
                  setNobleBubbles((current) => ({ ...current, [label]: value }))
                }
              />
            </div>
          </div>
          <div>
            <h2 style={styles.orbitalHeading}>2. Lewis Dot</h2>
            <LewisDot element={element} />
          </div>
        </div>
        {orbitalNotation}
      </div>
      <p style={styles.orbitalHint}>
        Gray arrows turn black when you click them. Click again to remove one.
      </p>
      <div style={styles.labQuestions}>
        <p style={styles.labLabel}>
          3. Which sublevel would {element.name} gain or lose electrons in?
        </p>
        <div style={styles.labOptions}>
          {[outerPLabel, "1s", "2s", "3d"].map((option) => (
            <button
              key={option}
              disabled={checked}
              onClick={() => setPartThree(option)}
              style={{
                ...styles.labOption,
                ...(partThree === option ? styles.selected : {}),
              }}
            >
              {option}
            </button>
          ))}
        </div>
        <p style={styles.labLabel}>
          4. Does this atom gain or lose electrons to become an ion?
        </p>
        <div style={styles.labOptions}>
          {["gain", "lose"].map((option) => (
            <button
              key={option}
              disabled={checked}
              onClick={() => setGainLose(option)}
              style={{
                ...styles.labOption,
                ...(gainLose === option ? styles.selected : {}),
              }}
            >
              {option}
            </button>
          ))}
        </div>
        <p style={styles.labLabel}>5. How many electrons are gained or lost?</p>
        <div style={styles.labOptions}>
          {[1, 2, 3].map((number) => (
            <button
              key={number}
              disabled={checked}
              onClick={() => setAmount(String(number))}
              style={{
                ...styles.labOption,
                ...(amount === String(number) ? styles.selected : {}),
              }}
            >
              {number}
            </button>
          ))}
        </div>
        <p style={styles.labLabel}>6. Write the symbol for the ion.</p>
        <div style={styles.labOptions}>
          {[
            element.ion,
            `${element.symbol}³⁺`,
            `${element.symbol}⁺`,
            `${element.symbol}²⁺`,
          ]
            .filter((value, index, array) => array.indexOf(value) === index)
            .map((option) => (
              <button
                key={option}
                disabled={checked}
                onClick={() => setIon(option)}
                style={{
                  ...styles.labOption,
                  ...(ion === option ? styles.selected : {}),
                }}
              >
                {option}
              </button>
            ))}
        </div>
        <p style={styles.labLabel}>
          7. Write the new electron configuration for the ion.
        </p>
        <ExponentBubbles
          labels={finalLabels}
          values={finalBubbles}
          onChange={(label, value) =>
            !checked &&
            setFinalBubbles((current) => ({ ...current, [label]: value }))
          }
        />
      </div>
      {!checked ? (
        <button style={styles.closeButton} onClick={() => setChecked(true)}>
          Check Lab
        </button>
      ) : (
        <>
          <div style={styles.labResults}>
            <strong style={allCorrect ? styles.resultGood : styles.resultNeedsWork}>
              {allCorrect
                ? "Perfect — every part is correct!"
                : "Here is exactly what to fix:"}
            </strong>
            {[
              ["a) Longhand", longhandCorrect, element.longhand],
              ["b) Noble gas", nobleCorrect, element.noble],
              ["c) Orbital notation", isCorrect, "Use one ↑ in each orbital line before adding ↓ arrows."],
              ["3", questionChecks[0], outerPLabel],
              ["4", questionChecks[1], isRb ? "lose" : "gain"],
              ["5", questionChecks[2], String(element.gain)],
              ["6", questionChecks[3], element.ion],
              ["7", finalCorrect, element.configuration],
            ].map(([label, correct, answer]) => (
              <div key={String(label)} style={correct ? styles.resultRowGood : styles.resultRowBad}>
                <strong>{correct ? "✓" : "✕"} {label}</strong>
                {!correct && <span>Correct answer: {answer}</span>}
              </div>
            ))}
          </div>
          <button
            style={styles.closeButton}
            onClick={() => reset((setIndex + 1) % orbitalElements.length)}
          >
            Next element
          </button>
        </>
      )}
    </>
  );
  return (
    <>
      <div style={styles.gameName}>ORBITAL LAB</div>
      <p style={styles.modalText}>
        Answer a and b yourself, then build part c exactly like the worksheet by
        clicking the thin gray arrows you want to use.
      </p>
      <div style={styles.worksheet}>
        <div style={styles.worksheetTop}>
          <div>
            <h2 style={styles.orbitalHeading}>1. {element.symbol}</h2>
            <label style={styles.answerLine}>
              <b>a)</b>
              <span>Longhand:</span>
              <input
                disabled={checked}
                value={longhand}
                onChange={(event) => setLonghand(event.target.value)}
                placeholder="Type electron configuration"
                style={styles.orbitalInput}
              />
            </label>
            <label style={styles.answerLine}>
              <b>b)</b>
              <span>Noble gas:</span>
              <input
                disabled={checked}
                value={noble}
                onChange={(event) => setNoble(event.target.value)}
                placeholder="Type noble gas configuration"
                style={styles.orbitalInput}
              />
            </label>
          </div>
          <div>
            <h2 style={styles.orbitalHeading}>2. Lewis Dot</h2>
            <LewisDot element={element} />
          </div>
        </div>
        <div style={styles.notationRow}>
          <b>c)</b>
          <div style={styles.orbitalRail}>
            {orbitalOrder.map(([label, slotCount]) => (
              <div key={label} style={styles.orbitalRailGroup}>
                {Array.from({ length: slotCount }, (_, slot) => (
                  <div key={slot} style={styles.orbitalLine}>
                    <button
                      onClick={() =>
                        !checked &&
                        setSelected((current) => ({
                          ...current,
                          [`${label}-${slot}-up`]:
                            !current[`${label}-${slot}-up`],
                        }))
                      }
                      style={{
                        ...styles.arrowGlyph,
                        ...(selected[`${label}-${slot}-up`]
                          ? styles.arrowBlack
                          : {}),
                      }}
                    >
                      ↑
                    </button>
                    <button
                      onClick={() =>
                        !checked &&
                        setSelected((current) => ({
                          ...current,
                          [`${label}-${slot}-down`]:
                            !current[`${label}-${slot}-down`],
                        }))
                      }
                      style={{
                        ...styles.arrowGlyph,
                        ...(selected[`${label}-${slot}-down`]
                          ? styles.arrowBlack
                          : {}),
                      }}
                    >
                      ↓
                    </button>
                  </div>
                ))}
                <small style={styles.orbitalUnderLabel}>{label}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p style={styles.orbitalHint}>
        Gray arrows turn black when you click them. Click again to remove one.
      </p>
      <div style={styles.labQuestions}>
        <p style={styles.labLabel}>
          3. Which sublevel would {element.name} gain or lose electrons in?
        </p>
        <div style={styles.labOptions}>
          {[outerPLabel, "1s", "2s", "3d"].map((option) => (
            <button
              key={option}
              disabled={checked}
              onClick={() => setPartThree(option)}
              style={{
                ...styles.labOption,
                ...(partThree === option ? styles.selected : {}),
              }}
            >
              {option}
            </button>
          ))}
        </div>
        <p style={styles.labLabel}>
          4. Does this atom gain or lose electrons to become an ion?
        </p>
        <div style={styles.labOptions}>
          {["gain", "lose"].map((option) => (
            <button
              key={option}
              disabled={checked}
              onClick={() => setGainLose(option)}
              style={{
                ...styles.labOption,
                ...(gainLose === option ? styles.selected : {}),
              }}
            >
              {option}
            </button>
          ))}
        </div>
        <p style={styles.labLabel}>5. How many electrons are gained or lost?</p>
        <div style={styles.labOptions}>
          {[1, 2, 3].map((number) => (
            <button
              key={number}
              disabled={checked}
              onClick={() => setAmount(String(number))}
              style={{
                ...styles.labOption,
                ...(amount === String(number) ? styles.selected : {}),
              }}
            >
              {number}
            </button>
          ))}
        </div>
        <p style={styles.labLabel}>6. Write the symbol for the ion.</p>
        <div style={styles.labOptions}>
          {[
            element.ion,
            `${element.symbol}³⁺`,
            `${element.symbol}⁺`,
            `${element.symbol}²⁺`,
          ]
            .filter((value, index, array) => array.indexOf(value) === index)
            .map((option) => (
              <button
                key={option}
                disabled={checked}
                onClick={() => setIon(option)}
                style={{
                  ...styles.labOption,
                  ...(ion === option ? styles.selected : {}),
                }}
              >
                {option}
              </button>
            ))}
        </div>
        <p style={styles.labLabel}>
          7. Write the new electron configuration for the ion.
        </p>
        <input
          disabled={checked}
          value={newConfiguration}
          onChange={(event) => setNewConfiguration(event.target.value)}
          placeholder="Type new electron configuration"
          style={styles.orbitalInput}
        />
      </div>
      {!checked ? (
        <button style={styles.closeButton} onClick={() => setChecked(true)}>
          Check Lab
        </button>
      ) : (
        <>
          <p style={styles.explanation}>
            {allCorrect ? (
              "Perfect — all of parts a–c and questions 3–7 are correct!"
            ) : (
              <>
                Not quite. Correct answers: a){" "}
                <strong>{element.longhand}</strong>, b){" "}
                <strong>{element.noble}</strong>, 3){" "}
                <strong>{outerPLabel}</strong>, 4) <strong>gain</strong>, 5){" "}
                <strong>{element.gain}</strong>, 6){" "}
                <strong>{element.ion}</strong>, 7){" "}
                <strong>{element.configuration}</strong>.
              </>
            )}
          </p>
          <button
            style={styles.closeButton}
            onClick={() => reset((setIndex + 1) % orbitalElements.length)}
          >
            Next element
          </button>
        </>
      )}
    </>
  );
  return (
    <>
      <div style={styles.gameName}>ORBITAL LAB</div>
      <p style={styles.modalText}>
        Build the orbital notation exactly like the worksheet. Every thin gray
        arrow is clickable—click only the arrows that belong for this atom.
      </p>
      <div style={styles.worksheet}>
        <div style={styles.worksheetTop}>
          <div>
            <h2 style={styles.orbitalHeading}>1. {element.symbol}</h2>
            <p style={styles.notationRow}>
              <b>a)</b> Longhand: <strong>{element.longhand}</strong>
            </p>
            <p style={styles.notationRow}>
              <b>b)</b> Noble gas: <strong>{element.noble}</strong>
            </p>
          </div>
          <div>
            <h2 style={styles.orbitalHeading}>2. Lewis Dot</h2>
            <LewisDot element={element} />
          </div>
        </div>
        <div style={styles.notationRow}>
          <b>c)</b>
          <div style={styles.orbitalRail}>
            {orbitalOrder.map(([label, slotCount]) => (
              <div key={label} style={styles.orbitalRailGroup}>
                {Array.from({ length: slotCount }, (_, slot) => (
                  <div key={slot} style={styles.orbitalLine}>
                    <button
                      onClick={() =>
                        !checked &&
                        setSelected((current) => ({
                          ...current,
                          [`${label}-${slot}-up`]:
                            !current[`${label}-${slot}-up`],
                        }))
                      }
                      style={{
                        ...styles.arrowGlyph,
                        ...(selected[`${label}-${slot}-up`]
                          ? styles.arrowBlack
                          : {}),
                      }}
                    >
                      ↑
                    </button>
                    <button
                      onClick={() =>
                        !checked &&
                        setSelected((current) => ({
                          ...current,
                          [`${label}-${slot}-down`]:
                            !current[`${label}-${slot}-down`],
                        }))
                      }
                      style={{
                        ...styles.arrowGlyph,
                        ...(selected[`${label}-${slot}-down`]
                          ? styles.arrowBlack
                          : {}),
                      }}
                    >
                      ↓
                    </button>
                  </div>
                ))}
                <small style={styles.orbitalUnderLabel}>{label}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p style={styles.orbitalHint}>
        The arrows begin light gray. Click one and it turns black. You can click
        it again to remove it.
      </p>
      {!checked ? (
        <button style={styles.closeButton} onClick={() => setChecked(true)}>
          Check orbital notation
        </button>
      ) : (
        <>
          <p style={styles.explanation}>
            {isCorrect ? (
              "Correct! That orbital notation matches the atom."
            ) : (
              <>
                Not quite. Use the electron configuration above to decide which
                arrows should be black.{" "}
                <strong>
                  {element.name} has {atomicElectrons[element.symbol]} total
                  electrons.
                </strong>
              </>
            )}
          </p>
          <button
            style={styles.closeButton}
            onClick={() => reset((setIndex + 1) % orbitalElements.length)}
          >
            Next element
          </button>
        </>
      )}
    </>
  );
}

const vseprLabProblems = [
  { formula: "HBr", name: "hydrogen bromide", kind: "Molecule · no overall charge", electrons: "8", shape: "Linear", polarity: "Polar", resonance: "No", model: "H—Br", note: "Br has 3 lone pairs." },
  { formula: "Cl₂", name: "chlorine gas", kind: "Molecule · no overall charge", electrons: "14", shape: "Linear", polarity: "Nonpolar", resonance: "No", model: "Cl—Cl", note: "Each Cl has 3 lone pairs." },
  { formula: "SCl₂", name: "sulfur dichloride", kind: "Molecule · no overall charge", electrons: "20", shape: "Bent", polarity: "Polar", resonance: "No", model: "Cl—S—Cl", note: "S has 2 lone pairs, so the molecule is bent." },
  { formula: "CCl₄", name: "carbon tetrachloride", kind: "Molecule · no overall charge", electrons: "32", shape: "Tetrahedral", polarity: "Nonpolar", resonance: "No", model: "  Cl\n  |\nCl—C—Cl\n  |\n  Cl", note: "The four identical bonds balance out." },
  { formula: "NO₃⁻", name: "nitrate", kind: "Polyatomic ion · overall charge −1", electrons: "24", shape: "Trigonal planar", polarity: "Nonpolar", resonance: "Yes", model: "  O\n  |\nO—N=O", note: "It has 3 resonance forms and an overall −1 charge." },
] as const;

type LewisMark = { id: string; x1: number; y1: number; x2: number; y2: number };
type LewisPair = { id: string; x: number; y: number };
type LewisLayout = { atoms: Array<{ symbol: string; x: number; y: number }>; bonds: Array<[number, number]>; lines: LewisMark[]; pairs: LewisPair[]; expectedLines: number; expectedPairs: number; ion?: boolean };

const lewisLayouts: Record<string, LewisLayout> = {
  HBr: { atoms: [{ symbol: "H", x: 90, y: 170 }, { symbol: "Br", x: 300, y: 170 }], bonds: [[0, 1]], lines: [{ id: "bond", x1: 130, y1: 170, x2: 250, y2: 170 }], pairs: [{ id: "a", x: 285, y: 105 }, { id: "b", x: 355, y: 130 }, { id: "c", x: 350, y: 215 }], expectedLines: 1, expectedPairs: 3 },
  "Cl₂": { atoms: [{ symbol: "Cl", x: 125, y: 170 }, { symbol: "Cl", x: 305, y: 170 }], bonds: [[0, 1]], lines: [{ id: "bond", x1: 170, y1: 170, x2: 260, y2: 170 }], pairs: [{ id: "a", x: 105, y: 105 }, { id: "b", x: 55, y: 170 }, { id: "c", x: 105, y: 235 }, { id: "d", x: 325, y: 105 }, { id: "e", x: 375, y: 170 }, { id: "f", x: 325, y: 235 }], expectedLines: 1, expectedPairs: 6 },
  "SCl₂": { atoms: [{ symbol: "Cl", x: 90, y: 200 }, { symbol: "S", x: 220, y: 130 }, { symbol: "Cl", x: 350, y: 200 }], bonds: [[0, 1], [1, 2]], lines: [{ id: "left", x1: 130, y1: 180, x2: 180, y2: 150 }, { id: "right", x1: 260, y1: 150, x2: 310, y2: 180 }], pairs: [{ id: "a", x: 190, y: 65 }, { id: "b", x: 245, y: 65 }, { id: "c", x: 70, y: 130 }, { id: "d", x: 30, y: 210 }, { id: "e", x: 100, y: 265 }, { id: "f", x: 370, y: 130 }, { id: "g", x: 410, y: 210 }, { id: "h", x: 340, y: 265 }], expectedLines: 2, expectedPairs: 8 },
  "CCl₄": { atoms: [{ symbol: "Cl", x: 220, y: 45 }, { symbol: "Cl", x: 85, y: 170 }, { symbol: "C", x: 220, y: 170 }, { symbol: "Cl", x: 355, y: 170 }, { symbol: "Cl", x: 220, y: 295 }], bonds: [[0, 2], [1, 2], [2, 3], [2, 4]], lines: [{ id: "top", x1: 220, y1: 85, x2: 220, y2: 125 }, { id: "left", x1: 130, y1: 170, x2: 175, y2: 170 }, { id: "right", x1: 265, y1: 170, x2: 310, y2: 170 }, { id: "bottom", x1: 220, y1: 215, x2: 220, y2: 255 }], pairs: [{ id: "a", x: 180, y: 32 }, { id: "b", x: 260, y: 32 }, { id: "c", x: 220, y: 8 }, { id: "d", x: 52, y: 125 }, { id: "e", x: 30, y: 200 }, { id: "f", x: 100, y: 235 }, { id: "g", x: 388, y: 125 }, { id: "h", x: 410, y: 200 }, { id: "i", x: 340, y: 235 }, { id: "j", x: 180, y: 308 }, { id: "k", x: 260, y: 308 }, { id: "l", x: 220, y: 332 }], expectedLines: 4, expectedPairs: 12 },
  "NO₃⁻": { atoms: [{ symbol: "O", x: 220, y: 55 }, { symbol: "O", x: 85, y: 245 }, { symbol: "N", x: 220, y: 185 }, { symbol: "O", x: 355, y: 245 }], bonds: [[0, 2], [1, 2], [2, 3]], lines: [{ id: "top1", x1: 214, y1: 95, x2: 214, y2: 140 }, { id: "top2", x1: 228, y1: 95, x2: 228, y2: 140 }, { id: "left1", x1: 180, y1: 205, x2: 125, y2: 230 }, { id: "left2", x1: 185, y1: 216, x2: 130, y2: 241 }, { id: "right1", x1: 260, y1: 205, x2: 315, y2: 230 }, { id: "right2", x1: 255, y1: 216, x2: 310, y2: 241 }], pairs: [{ id: "a", x: 180, y: 42 }, { id: "b", x: 260, y: 42 }, { id: "c", x: 55, y: 200 }, { id: "d", x: 70, y: 285 }, { id: "e", x: 125, y: 295 }, { id: "f", x: 385, y: 200 }, { id: "g", x: 370, y: 285 }, { id: "h", x: 315, y: 295 }], expectedLines: 4, expectedPairs: 8, ion: true },
};

function LewisBuilder({ formula, selected, onToggle, brackets, onBrackets }: { formula: string; selected: string[]; onToggle: (id: string) => void; brackets: boolean; onBrackets: () => void }) {
  const layout = lewisLayouts[formula];
  const on = (id: string) => selected.includes(id);
  const allLines = layout.bonds.flatMap(([startIndex, endIndex], bondIndex) => {
    const start = layout.atoms[startIndex];
    const end = layout.atoms[endIndex];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const distance = Math.hypot(dx, dy);
    const ux = dx / distance;
    const uy = dy / distance;
    const px = -uy;
    const py = ux;
    // Keep each possible bond line short, with plenty of white space around the atoms.
    const inset = Math.max(28, (distance - 70) / 2);
    return [-8, 0, 8].map((offset, lineIndex) => ({
      id: `line-${bondIndex}-${lineIndex}`,
      x1: start.x + ux * inset + px * offset,
      y1: start.y + uy * inset + py * offset,
      x2: end.x - ux * inset + px * offset,
      y2: end.y - uy * inset + py * offset,
    }));
  });
  const pairSlots: Record<string, number[]> = {
    HBr: [3, 3],
    "Cl₂": [3, 3],
    "SCl₂": [3, 2, 3],
    "CCl₄": [3, 3, 0, 3, 3],
    "NO₃⁻": [3, 3, 1, 3],
  };
  const allPairs = layout.atoms.flatMap((atom, atomIndex) => {
    const connected = layout.bonds
      .filter(([left, right]) => left === atomIndex || right === atomIndex)
      .map(([left, right]) => layout.atoms[left === atomIndex ? right : left]);
    const outward = connected.length === 1
      ? Math.atan2(atom.y - connected[0].y, atom.x - connected[0].x)
      : -Math.PI / 2;
    const count = pairSlots[formula][atomIndex];
    if (!count) return [];
    const angles = formula === "NO₃⁻" && atomIndex === 2
      ? [Math.PI / 2]
      : formula === "SCl₂" && atomIndex === 1
      ? [-Math.PI / 2, Math.PI / 2]
      : connected.length === 1
      ? count === 3 ? [outward - 0.9, outward, outward + 0.9] : [outward - 0.35, outward + 0.35]
      : count === 2 ? [-Math.PI / 2 - 0.35, -Math.PI / 2 + 0.35] : [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
    return angles.map((angle, pairIndex) => ({
      id: `pair-${atomIndex}-${pairIndex}`,
      x: atom.x + Math.cos(angle) * 43,
      y: atom.y + Math.sin(angle) * 43,
      dx: Math.cos(angle + Math.PI / 2) * 4.5,
      dy: Math.sin(angle + Math.PI / 2) * 4.5,
    }));
  });
  return <div style={{ textAlign: "center" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 8 }}>
      <strong style={{ color: "#115e59" }}>Tap the gray lines and dot pairs to build it.</strong>
      <button onClick={onBrackets} style={{ border: "2px solid #99f6e4", borderRadius: 999, background: brackets ? "#0f766e" : "#fff", color: brackets ? "#fff" : "#0f766e", padding: "8px 12px", fontWeight: 800, cursor: "pointer" }}>Brackets: {brackets ? "ON" : "OFF"}</button>
    </div>
    <svg viewBox="0 0 440 340" style={{ width: "100%", maxHeight: 350, borderRadius: 18, background: "#fff" }} aria-label={`Build the Lewis structure for ${formula}`}>
      {brackets && <><path d="M25 28h-14v285h14" fill="none" stroke="#115e59" strokeWidth="4"/><path d="M415 28h14v285h-14" fill="none" stroke="#115e59" strokeWidth="4"/>{layout.ion && <text x="406" y="28" fill="#115e59" fontSize="24" fontWeight="800">−</text>}</>}
      {allLines.map((line) => <line key={line.id} onClick={() => onToggle(line.id)} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} stroke={on(line.id) ? "#111827" : "#cbd5e1"} strokeWidth="4" strokeLinecap="round" style={{ cursor: "pointer" }} />)}
      {allPairs.map((pair) => <g key={pair.id} onClick={() => onToggle(pair.id)} style={{ cursor: "pointer" }}><circle cx={pair.x - pair.dx} cy={pair.y - pair.dy} r="4.5" fill={on(pair.id) ? "#111827" : "#cbd5e1"}/><circle cx={pair.x + pair.dx} cy={pair.y + pair.dy} r="4.5" fill={on(pair.id) ? "#111827" : "#cbd5e1"}/></g>)}
      {layout.atoms.map((atom, index) => <text key={`${atom.symbol}-${index}`} x={atom.x} y={atom.y} textAnchor="middle" dominantBaseline="middle" fill="#111827" fontSize="44" fontWeight="800">{atom.symbol}</text>)}
    </svg>
  </div>;
}

function VSEPRLab() {
  const [problemIndex, setProblemIndex] = useState(() => Math.floor(Math.random() * vseprLabProblems.length));
  const [answers, setAnswers] = useState({ electrons: "", shape: "", polarity: "", resonance: "" });
  const [marks, setMarks] = useState<string[]>([]);
  const [brackets, setBrackets] = useState(false);
  const [checked, setChecked] = useState(false);
  const problem = vseprLabProblems[problemIndex];
  const correct = Object.entries(answers).every(([key, value]) => value.trim().toLowerCase() === problem[key as keyof typeof answers].toLowerCase());
  const layout = lewisLayouts[problem.formula];
  const lewisCorrect = marks.filter((mark) => mark.startsWith("line-")).length === layout.expectedLines && marks.filter((mark) => mark.startsWith("pair-")).length === layout.expectedPairs && (layout.ion ? brackets : !brackets);
  const reset = (next: number) => {
    setProblemIndex(next);
    setAnswers({ electrons: "", shape: "", polarity: "", resonance: "" });
    setMarks([]);
    setBrackets(false);
    setChecked(false);
  };
  const nextProblem = () => {
    let next = Math.floor(Math.random() * vseprLabProblems.length);
    if (vseprLabProblems.length > 1 && next === problemIndex)
      next = (next + 1) % vseprLabProblems.length;
    reset(next);
  };
  const fields: Array<[keyof typeof answers, string, readonly string[]]> = [
    ["electrons", "Number of valence electrons", ["8", "14", "20", "24", "32"]],
    ["shape", "Shape", ["Linear", "Bent", "Trigonal planar", "Tetrahedral"]],
    ["polarity", "Polarity", ["Polar", "Nonpolar"]],
    ["resonance", "Resonance", ["Yes", "No"]],
  ];
  return (
    <div style={{ textAlign: "left", maxWidth: 760, margin: "0 auto" }}>
      <h2 style={styles.modalTitle}>VSEPR LAB</h2>
      <p style={styles.modalText}>Build the model, then check your work.</p>
      <div style={{ border: "2px solid #99f6e4", background: "#f0fdfa", padding: "22px", borderRadius: 20 }}>
        <div style={{ color: "#0f766e", fontWeight: 900, letterSpacing: 1 }}>ROTATING QUESTION</div>
        <div style={{ marginTop: 6, color: "#115e59", fontSize: 40, fontWeight: 900, lineHeight: 1.1 }}>{problem.formula} <span style={{ fontSize: 20, fontWeight: 700 }}>({problem.name})</span></div>
        <div style={{ marginTop: 4, color: "#17433f", fontWeight: 800 }}>{problem.kind}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 22, alignItems: "start", marginTop: 18 }}>
        <div><h3 style={{ color: "#115e59", fontSize: 22, margin: "0 0 14px" }}>VSEPR questions</h3><div style={{ display: "grid", gap: 14 }}>
          {fields.map(([key, label, options]) => {
            const right = answers[key].trim().toLowerCase() === problem[key].toLowerCase();
            const typing = key === "electrons" || key === "shape";
            return <label key={key} style={{ display: "grid", gap: 7, color: "#17433f", fontWeight: 800 }}>
              {label}
              {typing ? <input value={answers[key]} disabled={checked} onChange={(event) => setAnswers((current) => ({ ...current, [key]: event.target.value }))} placeholder={key === "electrons" ? "Type the number" : "Type the shape"} style={{ border: `2px solid ${checked ? (right ? "#22c55e" : "#f87171") : "#99f6e4"}`, borderRadius: 12, background: "#fff", padding: "12px", color: "#17433f", fontFamily: "Montserrat,sans-serif", fontSize: 16, fontWeight: 700 }} /> : <select value={answers[key]} disabled={checked} onChange={(event) => setAnswers((current) => ({ ...current, [key]: event.target.value }))} style={{ border: `2px solid ${checked ? (right ? "#22c55e" : "#f87171") : "#99f6e4"}`, borderRadius: 12, background: "#fff", padding: "12px", color: "#17433f", fontFamily: "Montserrat,sans-serif", fontSize: 16, fontWeight: 700 }}>
                <option value="">Choose one…</option>
                {options.map((option) => <option key={option}>{option}</option>)}
              </select>}
            </label>;
          })}
        </div></div>
        <LewisBuilder formula={problem.formula} selected={marks} onToggle={(id) => !checked && setMarks((current) => current.includes(id) ? current.filter((mark) => mark !== id) : [...current, id])} brackets={brackets} onBrackets={() => !checked && setBrackets((value) => !value)} />
        </div>
        {checked && <div style={{ marginTop: 18, borderRadius: 14, padding: 16, background: correct && lewisCorrect ? "#dcfce7" : "#fff1f2", color: correct && lewisCorrect ? "#166534" : "#9f1239", fontWeight: 750 }}>
          <strong>{correct && lewisCorrect ? "✓ Perfect!" : "Not quite — here are the correct answers:"}</strong>
          <pre style={{ margin: "12px 0 6px", whiteSpace: "pre-wrap", fontFamily: "Montserrat,sans-serif", fontSize: 18, lineHeight: 1.35 }}>{problem.model}</pre>
          <div>{problem.electrons} valence electrons · {problem.shape} · {problem.polarity} · Resonance: {problem.resonance}</div>
          <small style={{ display: "block", marginTop: 6 }}>{problem.note}</small>
        </div>}
        {!checked ? <button disabled={Object.values(answers).some((value) => !value)} style={{ ...styles.closeButton, opacity: Object.values(answers).some((value) => !value) ? .45 : 1 }} onClick={() => setChecked(true)}>Submit answer</button> : <button style={styles.closeButton} onClick={nextProblem}>Next question</button>}
      </div>
    </div>
  );
}

function OrbitalLab() {
  return <WorksheetOrbitalLab />;
  const [setIndex, setSetIndex] = useState(0);
  const [arrow, setArrow] = useState<"↑" | "↓">("↓");
  const [orbitals, setOrbitals] = useState<string[][]>(() =>
    orbitalElements[0].initial.map((box) => [...box]),
  );
  const [gainLose, setGainLose] = useState("");
  const [amount, setAmount] = useState("");
  const [ion, setIon] = useState("");
  const [configuration, setConfiguration] = useState("");
  const [checked, setChecked] = useState(false);
  const element = orbitalElements[setIndex];
  const reset = (nextIndex: number) => {
    const next = orbitalElements[nextIndex];
    setSetIndex(nextIndex);
    setOrbitals(next.initial.map((box) => [...box]));
    setGainLose("");
    setAmount("");
    setIon("");
    setConfiguration("");
    setChecked(false);
  };
  const addDownArrow = (boxIndex: number) => {
    if (checked) return;
    setOrbitals((current) =>
      current.map((box, index) =>
        index !== boxIndex || box.includes("↓") || box.length === 2
          ? box
          : [...box, "↓"],
      ),
    );
  };
  const addArrow = addDownArrow;
  const arrowsCorrect = orbitals.every(
    (box) => box.includes("↑") && box.includes("↓"),
  );
  const correct =
    arrowsCorrect &&
    gainLose === "gain" &&
    amount === String(element.gain) &&
    ion === element.ion &&
    configuration === element.configuration;
  const filledGroups =
    element.symbol === "Cl"
      ? [
          ["1s", 1],
          ["2s", 1],
          ["2p", 3],
          ["3s", 1],
        ]
      : [
          ["1s", 1],
          ["2s", 1],
        ];
  const outerPLabel = element.symbol === "Cl" ? "3p" : "2p";
  return (
    <>
      <div style={styles.gameName}>ORBITAL LAB</div>
      <p style={styles.modalText}>
        This is the same setup as your worksheet. Click the gray ↓ arrows in the
        last p sublevel to add electrons.
      </p>
      <div style={styles.notationPaper}>
        <h2 style={styles.orbitalHeading}>1. {element.symbol}</h2>
        <div style={styles.notationRow}>
          <b>a)</b>
          <span>{element.longhand}</span>
        </div>
        <div style={styles.notationRow}>
          <b>b)</b>
          <span>{element.noble}</span>
        </div>
        <div style={styles.notationRow}>
          <b>c)</b>
          <div style={styles.orbitalSequence}>
            {filledGroups.map(([label, count]) => (
              <div key={label as string} style={styles.orbitalGroup}>
                {Array.from({ length: count as number }, (_, index) => (
                  <div key={index} style={styles.orbitalBox}>
                    <span style={styles.blackArrow}>↑</span>
                    <span style={styles.blackArrow}>↓</span>
                  </div>
                ))}
                <small>{label}</small>
              </div>
            ))}
            <div
              style={{ ...styles.orbitalGroup, ...styles.activeOrbitalGroup }}
            >
              {orbitals.map((box, index) => (
                <div key={index} style={styles.orbitalBox}>
                  <span style={styles.blackArrow}>↑</span>
                  {box.includes("↓") ? (
                    <span style={styles.blackArrow}>↓</span>
                  ) : (
                    <button
                      aria-label={`Add down arrow to ${outerPLabel} orbital ${index + 1}`}
                      onClick={() => addDownArrow(index)}
                      style={styles.grayArrow}
                    >
                      ↓
                    </button>
                  )}
                </div>
              ))}
              <small>{outerPLabel}</small>
            </div>
            <div style={styles.orbitalRest}>
              <span>—</span>
              <span>—</span>
              <span>—</span>
              <span>—</span>
              <small>
                {element.symbol === "Cl"
                  ? "4s · 3d · 4p"
                  : "3s · 3p · 4s · 3d · 4p"}
              </small>
            </div>
          </div>
        </div>
        <p style={styles.orbitalHint}>
          Gray arrows are the missing electrons. Click them to turn them black.
        </p>
      </div>
      <div style={styles.orbitalLabGrid}>
        <div style={styles.totalStatsDetails}>
          <h2 style={styles.orbitalHeading}>{element.name} · Lewis Dot</h2>
          <LewisDot element={element} />
          <p style={styles.orbitalHint}>
            {element.name} has {element.dots} valence electrons.
          </p>
        </div>
      </div>
      <div style={styles.labQuestions}>
        <p style={styles.labLabel}>
          3. Where would {element.name} gain or lose electrons?
        </p>
        <p style={styles.labAnswer}>
          In the highlighted outer {outerPLabel} boxes above.
        </p>
        <p style={styles.labLabel}>
          4. Does this atom gain or lose electrons to become an ion?
        </p>
        <div style={styles.labOptions}>
          {["gain", "lose"].map((option) => (
            <button
              key={option}
              onClick={() => !checked && setGainLose(option)}
              style={{
                ...styles.labOption,
                ...(gainLose === option ? styles.selected : {}),
              }}
            >
              {option}
            </button>
          ))}
        </div>
        <p style={styles.labLabel}>5. How many electrons are gained or lost?</p>
        <div style={styles.labOptions}>
          {[1, 2, 3].map((number) => (
            <button
              key={number}
              onClick={() => !checked && setAmount(String(number))}
              style={{
                ...styles.labOption,
                ...(amount === String(number) ? styles.selected : {}),
              }}
            >
              {number}
            </button>
          ))}
        </div>
        <p style={styles.labLabel}>6. Write the symbol for the ion.</p>
        <div style={styles.labOptions}>
          {[
            element.ion,
            `${element.symbol}³⁺`,
            `${element.symbol}⁺`,
            `${element.symbol}²⁺`,
          ]
            .filter((value, index, array) => array.indexOf(value) === index)
            .map((option) => (
              <button
                key={option}
                onClick={() => !checked && setIon(option)}
                style={{
                  ...styles.labOption,
                  ...(ion === option ? styles.selected : {}),
                }}
              >
                {option}
              </button>
            ))}
        </div>
        <p style={styles.labLabel}>
          7. Write the new electron configuration for the ion.
        </p>
        <div style={styles.labOptions}>
          {shuffle([
            element.configuration,
            "1s² 2s² 2p³",
            "1s² 2s² 2p⁵",
            "1s² 2s¹",
          ]).map((option) => (
            <button
              key={option}
              onClick={() => !checked && setConfiguration(option)}
              style={{
                ...styles.labOption,
                ...(configuration === option ? styles.selected : {}),
              }}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
      {!checked ? (
        <button style={styles.closeButton} onClick={() => setChecked(true)}>
          Check Lab
        </button>
      ) : (
        <>
          <p style={styles.explanation}>
            {correct ? (
              "Perfect — you filled the orbital and answered all five parts correctly!"
            ) : (
              <>
                Almost. {element.name}{" "}
                <strong>gains {element.gain} electrons</strong>, becomes{" "}
                <strong>{element.ion}</strong>, and has the configuration{" "}
                <strong>{element.configuration}</strong>. The outer p boxes
                should each have ↑↓.
              </>
            )}
          </p>
          <button
            style={styles.closeButton}
            onClick={() => reset((setIndex + 1) % orbitalElements.length)}
          >
            Next element
          </button>
        </>
      )}
    </>
  );
  return (
    <>
      <div style={styles.gameName}>ORBITAL LAB</div>
      <p style={styles.modalText}>
        Click each gray arrow to turn it black and fill the outer p orbital.
        Then answer questions 3–7.
      </p>
      <div style={styles.orbitalLabGrid}>
        <div style={styles.totalStatsDetails}>
          <h2 style={styles.orbitalHeading}>{element.name} · Lewis Dot</h2>
          <LewisDot element={element} />
          <p style={styles.orbitalHint}>
            {element.name} has {element.dots} valence electrons.
          </p>
        </div>
        <div>
          <h2 style={styles.orbitalHeading}>Fill the outer p orbital</h2>
          <div style={styles.orbitalBoxes}>
            {orbitals.map((box, index) => (
              <div key={index} style={styles.orbitalBox}>
                <span style={styles.blackArrow}>↑</span>
                {box.includes("↓") ? (
                  <span style={styles.blackArrow}>↓</span>
                ) : (
                  <button
                    aria-label={`Add down arrow to p orbital ${index + 1}`}
                    onClick={() => addDownArrow(index)}
                    style={styles.grayArrow}
                  >
                    ↓
                  </button>
                )}
              </div>
            ))}
          </div>
          <div style={styles.orbitalLabels}>
            <span>p</span>
            <span>p</span>
            <span>p</span>
          </div>
          <p style={styles.orbitalHint}>
            Tap every gray ↓ arrow so each box has ↑↓.
          </p>
        </div>
      </div>
      <div style={styles.labQuestions}>
        <p style={styles.labLabel}>
          3. Where would {element.name} gain or lose electrons?
        </p>
        <p style={styles.labAnswer}>In the outer p orbital boxes above.</p>
        <p style={styles.labLabel}>
          4. Does this atom gain or lose electrons to become an ion?
        </p>
        <div style={styles.labOptions}>
          {["gain", "lose"].map((option) => (
            <button
              key={option}
              onClick={() => !checked && setGainLose(option)}
              style={{
                ...styles.labOption,
                ...(gainLose === option ? styles.selected : {}),
              }}
            >
              {option}
            </button>
          ))}
        </div>
        <p style={styles.labLabel}>5. How many electrons are gained or lost?</p>
        <div style={styles.labOptions}>
          {[1, 2, 3].map((number) => (
            <button
              key={number}
              onClick={() => !checked && setAmount(String(number))}
              style={{
                ...styles.labOption,
                ...(amount === String(number) ? styles.selected : {}),
              }}
            >
              {number}
            </button>
          ))}
        </div>
        <p style={styles.labLabel}>6. Write the symbol for the ion.</p>
        <div style={styles.labOptions}>
          {[
            element.ion,
            `${element.symbol}³⁺`,
            `${element.symbol}⁺`,
            `${element.symbol}²⁺`,
          ]
            .filter((value, index, array) => array.indexOf(value) === index)
            .map((option) => (
              <button
                key={option}
                onClick={() => !checked && setIon(option)}
                style={{
                  ...styles.labOption,
                  ...(ion === option ? styles.selected : {}),
                }}
              >
                {option}
              </button>
            ))}
        </div>
        <p style={styles.labLabel}>
          7. Write the new electron configuration for the ion.
        </p>
        <div style={styles.labOptions}>
          {shuffle([
            element.configuration,
            "1s² 2s² 2p³",
            "1s² 2s² 2p⁵",
            "1s² 2s¹",
          ]).map((option) => (
            <button
              key={option}
              onClick={() => !checked && setConfiguration(option)}
              style={{
                ...styles.labOption,
                ...(configuration === option ? styles.selected : {}),
              }}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
      {!checked ? (
        <button style={styles.closeButton} onClick={() => setChecked(true)}>
          Check Lab
        </button>
      ) : (
        <>
          <p style={styles.explanation}>
            {correct ? (
              "Perfect — you filled the orbital and answered all five parts correctly!"
            ) : (
              <>
                Almost. {element.name}{" "}
                <strong>gains {element.gain} electrons</strong>, becomes{" "}
                <strong>{element.ion}</strong>, and has the configuration{" "}
                <strong>{element.configuration}</strong>. The outer p boxes
                should each have ↑↓.
              </>
            )}
          </p>
          <button
            style={styles.closeButton}
            onClick={() => reset((setIndex + 1) % orbitalElements.length)}
          >
            Next element
          </button>
        </>
      )}
    </>
  );
  return (
    <>
      <div style={styles.gameName}>ORBITAL LAB</div>
      <p style={styles.modalText}>
        Use the Lewis dot picture and the orbital diagram to answer questions
        3–7. Tap an arrow, then tap an outer p box to add that electron.
      </p>
      <div style={styles.orbitalLabGrid}>
        <div>
          <h2 style={styles.orbitalHeading}>{element.name} · Lewis Dot</h2>
          <LewisDot element={element} />
          <p style={styles.orbitalHint}>
            {element.name} has {element.dots} valence electrons.
          </p>
        </div>
        <div>
          <h2 style={styles.orbitalHeading}>Fill the outer p orbital</h2>
          <div style={styles.arrowPicker}>
            <button
              onClick={() => setArrow("↑")}
              style={{
                ...styles.arrowButton,
                ...(arrow === "↑" ? styles.arrowActive : {}),
              }}
            >
              ↑ add up
            </button>
            <button
              onClick={() => setArrow("↓")}
              style={{
                ...styles.arrowButton,
                ...(arrow === "↓" ? styles.arrowActive : {}),
              }}
            >
              ↓ add down
            </button>
          </div>
          <div style={styles.orbitalBoxes}>
            {orbitals.map((box, index) => (
              <button
                key={index}
                onClick={() => addArrow(index)}
                style={styles.orbitalBox}
              >
                {box.map((mark, markIndex) => (
                  <span key={markIndex}>{mark}</span>
                ))}
              </button>
            ))}
          </div>
          <div style={styles.orbitalLabels}>
            <span>p</span>
            <span>p</span>
            <span>p</span>
          </div>
          <p style={styles.orbitalHint}>
            Make a full outer level before checking.
          </p>
        </div>
      </div>
      <div style={styles.labQuestions}>
        <p style={styles.labLabel}>
          3. Where would {element.name} gain or lose electrons?
        </p>
        <p style={styles.labAnswer}>In the outer p orbital boxes above.</p>
        <p style={styles.labLabel}>
          4. Does this atom gain or lose electrons to become an ion?
        </p>
        <div style={styles.labOptions}>
          {["gain", "lose"].map((option) => (
            <button
              key={option}
              onClick={() => !checked && setGainLose(option)}
              style={{
                ...styles.labOption,
                ...(gainLose === option ? styles.selected : {}),
              }}
            >
              {option}
            </button>
          ))}
        </div>
        <p style={styles.labLabel}>5. How many electrons are gained or lost?</p>
        <div style={styles.labOptions}>
          {[1, 2, 3].map((number) => (
            <button
              key={number}
              onClick={() => !checked && setAmount(String(number))}
              style={{
                ...styles.labOption,
                ...(amount === String(number) ? styles.selected : {}),
              }}
            >
              {number}
            </button>
          ))}
        </div>
        <p style={styles.labLabel}>6. Write the symbol for the ion.</p>
        <div style={styles.labOptions}>
          {[
            element.ion,
            `${element.symbol}³⁺`,
            `${element.symbol}⁺`,
            `${element.symbol}²⁺`,
          ]
            .filter((value, index, array) => array.indexOf(value) === index)
            .map((option) => (
              <button
                key={option}
                onClick={() => !checked && setIon(option)}
                style={{
                  ...styles.labOption,
                  ...(ion === option ? styles.selected : {}),
                }}
              >
                {option}
              </button>
            ))}
        </div>
        <p style={styles.labLabel}>
          7. Write the new electron configuration for the ion.
        </p>
        <div style={styles.labOptions}>
          {shuffle([
            element.configuration,
            "1s² 2s² 2p³",
            "1s² 2s² 2p⁵",
            "1s² 2s¹",
          ]).map((option) => (
            <button
              key={option}
              onClick={() => !checked && setConfiguration(option)}
              style={{
                ...styles.labOption,
                ...(configuration === option ? styles.selected : {}),
              }}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
      {!checked ? (
        <button style={styles.closeButton} onClick={() => setChecked(true)}>
          Check Lab
        </button>
      ) : (
        <>
          <p style={styles.explanation}>
            {correct ? (
              "Perfect — you filled the orbital and answered all five parts correctly!"
            ) : (
              <>
                Almost. {element.name}{" "}
                <strong>gains {element.gain} electrons</strong>, becomes{" "}
                <strong>{element.ion}</strong>, and has the configuration{" "}
                <strong>{element.configuration}</strong>. The outer p boxes
                should each have ↑↓.
              </>
            )}
          </p>
          <button
            style={styles.closeButton}
            onClick={() => reset((setIndex + 1) % orbitalElements.length)}
          >
            Next element
          </button>
        </>
      )}
    </>
  );
}

function StatsScreen({
  stats,
  topics,
  unit,
  resetOpen,
  resetCode,
  onCodeChange,
  onOpenReset,
  onCancelReset,
  onReset,
}: {
  stats: Record<string, GameStat>;
  topics: string[];
  unit: string;
  resetOpen: boolean;
  resetCode: string;
  onCodeChange: (value: string) => void;
  onOpenReset: () => void;
  onCancelReset: () => void;
  onReset: () => void;
}) {
  const total = topics.reduce(
    (sum, topic) => {
      const stat = stats[topic] || { correct: 0, attempts: 0 };
      return {
        correct: sum.correct + stat.correct,
        attempts: sum.attempts + stat.attempts,
      };
    },
    { correct: 0, attempts: 0 },
  );
  const totalPercent = total.attempts
    ? Math.round((total.correct / total.attempts) * 100)
    : 0;
  return (
    <>
      <h2 style={styles.modalTitle}>{unit} Stats</h2>
      <p style={styles.modalText}>Your score for each topic in this unit.</p>
      <div style={styles.totalStatsCard}>
        <div>
          <strong>{unit} Total</strong>
          <small>Every question you have answered in this unit</small>
        </div>
        <div style={styles.totalStatsScore}>
          <strong>{total.attempts ? `${totalPercent}%` : "—"}</strong>
          <small>
            {total.attempts
              ? `${total.correct} / ${total.attempts} correct`
              : "Not studied yet"}
          </small>
        </div>
      </div>
      <div style={styles.statsGrid}>
        {topics.length ? topics.map((name) => {
          const stat = stats[name] || { correct: 0, attempts: 0 };
          const percent = stat.attempts
            ? Math.round((stat.correct / stat.attempts) * 100)
            : 0;
          return (
            <div key={name} style={styles.statCard}>
              <strong>{name}</strong>
              <span style={styles.statPercent}>
                {stat.attempts ? `${percent}%` : "—"}
              </span>
              <small>
                {stat.attempts
                  ? `${stat.correct} / ${stat.attempts} correct`
                  : "Not studied yet"}
              </small>
            </div>
          );
        }) : <p style={styles.modalText}>Stats will appear when this unit has study games.</p>}
      </div>
      <button style={styles.resetStatsButton} onClick={onOpenReset}>
        Reset Stats
      </button>
      {resetOpen && (
        <div style={styles.resetBubble}>
          <h3 style={styles.resetTitle}>Reset all your stats?</h3>
          <p style={styles.modalText}>
            Type <strong>XRAY</strong> to clear every topic score.
          </p>
          <input
            value={resetCode}
            onChange={(event) => onCodeChange(event.target.value)}
            placeholder="Type XRAY"
            style={styles.resetInput}
          />
          <div style={styles.resetActions}>
            <button style={styles.cancelButton} onClick={onCancelReset}>
              Cancel
            </button>
            <button
              disabled={resetCode !== "XRAY"}
              style={{
                ...styles.resetConfirmButton,
                opacity: resetCode === "XRAY" ? 1 : 0.45,
              }}
              onClick={onReset}
            >
              Clear Stats
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function GameEndScreen({
  game,
  correct,
  attempts,
  onPlayAgain,
  onBackHome,
  exploded = false,
  millionaireWon = false,
  missedQuestion,
}: {
  game: string;
  correct: number;
  attempts: number;
  onPlayAgain: () => void;
  onBackHome: () => void;
  exploded?: boolean;
  millionaireWon?: boolean;
  missedQuestion?: Question | null;
}) {
  if (game === "Millionaire") {
    return (
      <>
        {millionaireWon && (
          <div style={styles.confetti} aria-hidden="true">
            {Array.from({ length: 26 }, (_, index) => (
              <span key={index} style={{ position: "absolute", top: 0, left: `${(index * 37) % 100}%`, animation: "chem-confetti-fall 2.3s ease-in infinite", animationDelay: `${(index % 7) * 0.12}s` }}>
                {index % 3 === 0 ? "🎉" : index % 3 === 1 ? "✨" : "⭐"}
              </span>
            ))}
          </div>
        )}
        <h2 style={{ ...styles.modalTitle, ...(millionaireWon ? styles.millionaireWinTitle : styles.millionaireOutTitle) }}>
          {millionaireWon ? "YOU WON A MILLION!" : "YOU’RE OUT!"}
        </h2>
        <div style={{ ...styles.statsNumber, ...(millionaireWon ? styles.millionaireWinAmount : styles.millionaireOutAmount) }}>
          {millionaireWon ? "$1,000,000" : "💥"}
        </div>
        <p style={styles.modalText}>
          {millionaireWon
            ? "You answered all 15 questions correctly."
            : `${correct} correct out of ${attempts} questions.`}
        </p>
        {!millionaireWon && missedQuestion && (
          <div style={styles.missedAnswer}>
            <strong>What you missed</strong>
            <span>{missedQuestion.question}</span>
            <small>Correct answer: {missedQuestion.answer}</small>
          </div>
        )}
        <div style={styles.endActions}>
          <button style={styles.closeButton} onClick={onPlayAgain}>Play Again</button>
          <button style={styles.resetStatsButton} onClick={onBackHome}>Back to Home</button>
        </div>
      </>
    );
  }
  return (
    <>
      <h2 style={styles.modalTitle}>
        {exploded
          ? "💥 Bomb Exploded!"
          : game === "Bomb"
            ? "💣 Bomb Defused!"
            : `${game} Complete!`}
      </h2>
      <div style={styles.statsNumber}>
        {attempts ? `${correct}/${attempts}` : "10"}
      </div>
      <p style={styles.modalText}>
        {attempts
          ? `${correct} correct out of ${attempts} questions`
          : "10 cards reviewed"}
      </p>
      {missedQuestion && (
        <div style={styles.missedAnswer}>
          <strong>What you missed</strong>
          <span>{missedQuestion.question}</span>
          <small>Correct answer: {missedQuestion.answer}</small>
        </div>
      )}
      <div style={styles.endActions}>
        <button style={styles.closeButton} onClick={onPlayAgain}>
          Play Again
        </button>
        <button style={styles.resetStatsButton} onClick={onBackHome}>
          Back to Home
        </button>
      </div>
    </>
  );
}

function useDraggablePanel() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const start = useRef<{ x: number; y: number } | null>(null);
  const startOffset = useRef({ x: 0, y: 0 });
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { x: event.clientX, y: event.clientY };
    startOffset.current = offset;
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    setOffset({
      x: startOffset.current.x + event.clientX - start.current.x,
      y: startOffset.current.y + event.clientY - start.current.y,
    });
  };
  const onPointerUp = () => {
    start.current = null;
  };
  return {
    panelStyle: { transform: `translate(${offset.x}px, ${offset.y}px)` },
    dragProps: { onPointerDown, onPointerMove, onPointerUp },
  };
}

function EquationCheatSheet({
  title = "Equation Cheat Sheet",
  buttonLabel = "Equation Cheat Sheet",
  headers = ["Given", "Find", "Equation"],
  notice,
  compact = false,
  hideExamples = false,
  rows = [
    ["Frequency", "Wavelength", "λ = c / ν"],
    ["Wavelength", "Frequency", "ν = c / λ"],
    ["Frequency", "Energy", "E = hν"],
    ["Energy", "Frequency", "ν = E / h"],
    ["Wavelength", "Energy", "E = hc / λ"],
    ["Energy", "Wavelength", "λ = hc / E"],
  ],
}: {
  title?: string;
  buttonLabel?: string;
  headers?: [string, string, string];
  notice?: string;
  compact?: boolean;
  hideExamples?: boolean;
  rows?: string[][];
}) {
  const [open, setOpen] = useState(false);
  const onToggle = () => setOpen((current) => !current);
  const { panelStyle, dragProps } = useDraggablePanel();
  return (
    <div style={styles.cheatDock}>
      {open && (
        <aside style={{ ...styles.cheatSheet, ...(compact ? styles.compactCheatSheet : {}), ...panelStyle }} aria-label="Equation cheat sheet">
          <div style={styles.panelDragHandle} {...dragProps}>
            <button
              type="button"
              aria-label={`Close ${title.toLowerCase()}`}
              style={styles.panelClose}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={onToggle}
            >
              ×
            </button>
            <strong style={styles.cheatTitle}>{title}</strong>
            <span style={styles.dragHint}>Drag me</span>
          </div>
          {notice && <p style={styles.cheatNotice}>{notice}</p>}
          <div style={{ ...styles.cheatHeader, ...(hideExamples ? styles.twoColumnCheatGrid : {}) }}>
            <span>{headers[0]}</span><span>{headers[1]}</span>{!hideExamples && <span>{headers[2]}</span>}
          </div>
          <div style={compact ? styles.cheatRows : undefined}>
            {rows.map(([given, find, equation]) => (
              <div key={equation} style={{ ...styles.cheatRow, ...(hideExamples ? styles.twoColumnCheatGrid : {}) }}>
                <span>{given}</span><span>{find}</span>{!hideExamples && <em>{equation}</em>}
              </div>
            ))}
          </div>
        </aside>
      )}
      {!open && <button style={styles.cheatButton} onClick={onToggle}>{buttonLabel}</button>}
    </div>
  );
}

function ChemistryCalculator() {
  const [open, setOpen] = useState(false);
  const onToggle = () => setOpen((current) => !current);
  const { panelStyle, dragProps } = useDraggablePanel();
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("");
  const add = (value: string) => {
    setExpression((current) => current + value);
    setResult("");
  };
  const calculate = () => {
    if (!expression) return;
    try {
      if (!/^[0-9+\-*/().^\s]+$/.test(expression)) throw new Error("Invalid input");
      const value = Function(`"use strict"; return (${expression.replaceAll("^", "**")})`)();
      if (!Number.isFinite(value)) throw new Error("Invalid result");
      setResult(Number(value).toExponential(6).replace("e+", " × 10^"));
    } catch {
      setResult("Check your equation");
    }
  };
  const keys = [
    ["7", "7"], ["8", "8"], ["9", "9"], ["÷", "/"],
    ["4", "4"], ["5", "5"], ["6", "6"], ["×", "*"],
    ["1", "1"], ["2", "2"], ["3", "3"], ["−", "-"],
    ["0", "0"], [".", "."], ["+", "+"], ["=", "="],
  ];
  return (
    <div style={styles.calculatorDock}>
      {open && (
        <aside style={{ ...styles.calculator, ...panelStyle }} aria-label="Chemistry calculator">
          <div style={styles.panelDragHandle} {...dragProps}>
            <button
              type="button"
              aria-label="Close chemistry calculator"
              style={styles.panelClose}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={onToggle}
            >
              ×
            </button>
            <strong style={styles.calculatorTitle}>Chem Calculator</strong>
            <span style={styles.dragHint}>Drag me</span>
          </div>
          <div style={styles.calculatorDisplay} aria-live="polite">
            <span>{expression || "0"}</span>
            {result && <small>{result}</small>}
          </div>
          <div style={styles.calculatorKeys}>
            <button style={styles.calcSpecial} onClick={() => add("3*10^8")}>C = 3 × 10⁸</button>
            <button style={styles.calcSpecial} onClick={() => add("6.63*10^-34")}>H = 6.63 × 10⁻³⁴</button>
            <button style={styles.calcSpecial} onClick={() => add("10^(")}>10^()</button>
            <button style={styles.calcSpecial} onClick={() => add("(")}>(</button>
            <button style={styles.calcSpecial} onClick={() => add(")")}>)</button>
            {keys.map(([label, value]) => (
              <button
                key={label}
                style={label === "=" ? styles.calcEquals : styles.calcKey}
                onClick={() => (value === "=" ? calculate() : add(value))}
              >
                {label}
              </button>
            ))}
            <button style={styles.calcWideKey} onClick={() => { setExpression(""); setResult(""); }}>Clear</button>
            <button style={styles.calcWideKey} onClick={() => { setExpression((current) => current.slice(0, -1)); setResult(""); }}>Delete</button>
          </div>
        </aside>
      )}
      {!open && <button style={styles.cheatButton} onClick={onToggle}>Chem Calculator</button>}
    </div>
  );
}

const periodicRows = [
  ["H", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "He"],
  ["Li", "Be", "", "", "", "", "", "", "", "", "", "", "B", "C", "N", "O", "F", "Ne"],
  ["Na", "Mg", "", "", "", "", "", "", "", "", "", "", "Al", "Si", "P", "S", "Cl", "Ar"],
  ["K", "Ca", "Sc", "Ti", "V", "Cr", "Mn", "Fe", "Co", "Ni", "Cu", "Zn", "Ga", "Ge", "As", "Se", "Br", "Kr"],
  ["Rb", "Sr", "Y", "Zr", "Nb", "Mo", "Tc", "Ru", "Rh", "Pd", "Ag", "Cd", "In", "Sn", "Sb", "Te", "I", "Xe"],
  ["Cs", "Ba", "La", "Hf", "Ta", "W", "Re", "Os", "Ir", "Pt", "Au", "Hg", "Tl", "Pb", "Bi", "Po", "At", "Rn"],
  ["Fr", "Ra", "Ac", "Rf", "Db", "Sg", "Bh", "Hs", "Mt", "Ds", "Rg", "Cn", "Nh", "Fl", "Mc", "Lv", "Ts", "Og"],
];
const lanthanides = ["La", "Ce", "Pr", "Nd", "Pm", "Sm", "Eu", "Gd", "Tb", "Dy", "Ho", "Er", "Tm", "Yb", "Lu"];
const actinides = ["Ac", "Th", "Pa", "U", "Np", "Pu", "Am", "Cm", "Bk", "Cf", "Es", "Fm", "Md", "No", "Lr"];
const nonmetals = new Set(["H", "C", "N", "O", "P", "S", "Se", "F", "Cl", "Br", "I", "At", "Ts", "He", "Ne", "Ar", "Kr", "Xe", "Rn", "Og"]);
const metalloids = new Set(["B", "Si", "Ge", "As", "Sb", "Te", "Po"]);
const elementList = [
  ["H", "Hydrogen"], ["He", "Helium"], ["Li", "Lithium"], ["Be", "Beryllium"], ["B", "Boron"], ["C", "Carbon"], ["N", "Nitrogen"], ["O", "Oxygen"], ["F", "Fluorine"], ["Ne", "Neon"],
  ["Na", "Sodium"], ["Mg", "Magnesium"], ["Al", "Aluminum"], ["Si", "Silicon"], ["P", "Phosphorus"], ["S", "Sulfur"], ["Cl", "Chlorine"], ["Ar", "Argon"],
  ["K", "Potassium"], ["Ca", "Calcium"], ["Sc", "Scandium"], ["Ti", "Titanium"], ["V", "Vanadium"], ["Cr", "Chromium"], ["Mn", "Manganese"], ["Fe", "Iron"], ["Co", "Cobalt"], ["Ni", "Nickel"], ["Cu", "Copper"], ["Zn", "Zinc"], ["Ga", "Gallium"], ["Ge", "Germanium"], ["As", "Arsenic"], ["Se", "Selenium"], ["Br", "Bromine"], ["Kr", "Krypton"],
  ["Rb", "Rubidium"], ["Sr", "Strontium"], ["Y", "Yttrium"], ["Zr", "Zirconium"], ["Nb", "Niobium"], ["Mo", "Molybdenum"], ["Tc", "Technetium"], ["Ru", "Ruthenium"], ["Rh", "Rhodium"], ["Pd", "Palladium"], ["Ag", "Silver"], ["Cd", "Cadmium"], ["In", "Indium"], ["Sn", "Tin"], ["Sb", "Antimony"], ["Te", "Tellurium"], ["I", "Iodine"], ["Xe", "Xenon"],
  ["Cs", "Cesium"], ["Ba", "Barium"], ["La", "Lanthanum"], ["Ce", "Cerium"], ["Pr", "Praseodymium"], ["Nd", "Neodymium"], ["Pm", "Promethium"], ["Sm", "Samarium"], ["Eu", "Europium"], ["Gd", "Gadolinium"], ["Tb", "Terbium"], ["Dy", "Dysprosium"], ["Ho", "Holmium"], ["Er", "Erbium"], ["Tm", "Thulium"], ["Yb", "Ytterbium"], ["Lu", "Lutetium"], ["Hf", "Hafnium"], ["Ta", "Tantalum"], ["W", "Tungsten"], ["Re", "Rhenium"], ["Os", "Osmium"], ["Ir", "Iridium"], ["Pt", "Platinum"], ["Au", "Gold"], ["Hg", "Mercury"], ["Tl", "Thallium"], ["Pb", "Lead"], ["Bi", "Bismuth"], ["Po", "Polonium"], ["At", "Astatine"], ["Rn", "Radon"],
  ["Fr", "Francium"], ["Ra", "Radium"], ["Ac", "Actinium"], ["Th", "Thorium"], ["Pa", "Protactinium"], ["U", "Uranium"], ["Np", "Neptunium"], ["Pu", "Plutonium"], ["Am", "Americium"], ["Cm", "Curium"], ["Bk", "Berkelium"], ["Cf", "Californium"], ["Es", "Einsteinium"], ["Fm", "Fermium"], ["Md", "Mendelevium"], ["No", "Nobelium"], ["Lr", "Lawrencium"], ["Rf", "Rutherfordium"], ["Db", "Dubnium"], ["Sg", "Seaborgium"], ["Bh", "Bohrium"], ["Hs", "Hassium"], ["Mt", "Meitnerium"], ["Ds", "Darmstadtium"], ["Rg", "Roentgenium"], ["Cn", "Copernicium"], ["Nh", "Nihonium"], ["Fl", "Flerovium"], ["Mc", "Moscovium"], ["Lv", "Livermorium"], ["Ts", "Tennessine"], ["Og", "Oganesson"],
] as const;
const elementInfo = new Map(elementList.map(([symbol, name], index) => [symbol, { name, number: index + 1 }]));
const metals = new Set(
  elementList
    .map(([symbol]) => symbol)
    .filter((symbol) => !nonmetals.has(symbol) && !metalloids.has(symbol)),
);

function PeriodicTable() {
  const [open, setOpen] = useState(false);
  const onToggle = () => setOpen((current) => !current);
  const { panelStyle, dragProps } = useDraggablePanel();
  const [activeElement, setActiveElement] = useState("H");
  const activeInfo = elementInfo.get(activeElement) || { name: activeElement, number: 0 };
  const elementStyle = (element: string): React.CSSProperties => ({
    ...styles.element,
    ...(activeElement === element ? styles.elementActive : {}),
    ...(nonmetals.has(element) ? styles.nonmetal : metalloids.has(element) ? styles.metalloid : {}),
  });
  const elementButton = (element: string, key: string) => <button key={key} type="button" aria-label={`${elementInfo.get(element)?.name || element}, atomic number ${elementInfo.get(element)?.number || ""}`} onMouseEnter={() => setActiveElement(element)} onFocus={() => setActiveElement(element)} onClick={() => setActiveElement(element)} style={elementStyle(element)}>{element}</button>;
  return <div style={styles.periodicDock}>
    {open && <aside style={{ ...styles.periodicPanel, ...panelStyle }} aria-label="Periodic table">
      <div style={styles.panelDragHandle} {...dragProps}>
        <button type="button" aria-label="Close periodic table" style={styles.panelClose} onPointerDown={(event) => event.stopPropagation()} onClick={onToggle}>×</button>
        <strong style={styles.calculatorTitle}>Periodic Table</strong>
        <span style={styles.dragHint}>Drag me</span>
      </div>
      <div style={styles.periodicLegend}><span style={styles.legendMetal}>Metal</span><span style={styles.legendNonmetal}>Nonmetal</span><span style={styles.legendMetalloid}>Metalloid</span></div>
      <div style={styles.elementPreview}><span>{activeInfo.number}</span><strong>{activeElement}</strong><b>{activeInfo.name}</b></div>
      <div style={styles.periodicGrid}>{periodicRows.flatMap((row, rowIndex) => row.map((element, columnIndex) => element ? elementButton(element, `${rowIndex}-${columnIndex}`) : <span key={`${rowIndex}-${columnIndex}`} />))}</div>
      <div style={styles.periodicSeries}><small>Lanthanides</small>{lanthanides.map((element) => elementButton(element, `lan-${element}`))}</div>
      <div style={styles.periodicSeries}><small>Actinides</small>{actinides.map((element) => elementButton(element, `act-${element}`))}</div>
    </aside>}
    {!open && <button style={styles.cheatButton} onClick={onToggle}>Periodic Table</button>}
  </div>;
}

function ElementSort({ group, checked, onCheck, onNext }: { group: "metals" | "nonmetals"; checked: boolean; onCheck: (correct: boolean) => void; onNext: () => void }) {
  const prompt = group === "metals"
    ? { label: "Select all the metals", answers: metals }
    : { label: "Select all the nonmetals", answers: nonmetals };
  const [selected, setSelected] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const selectedSet = new Set(selected);
  const correct =
    selectedSet.size === prompt.answers.size &&
    [...prompt.answers].every((element) => selectedSet.has(element));
  const choose = (element: string, addOnly = false) => {
    if (checked) return;
    setSelected((current) => {
      if (current.includes(element)) return addOnly ? current : current.filter((item) => item !== element);
      return [...current, element];
    });
  };
  useEffect(() => {
    const stopDragging = () => setDragging(false);
    window.addEventListener("pointerup", stopDragging);
    return () => window.removeEventListener("pointerup", stopDragging);
  }, []);
  useEffect(() => {
    setSelected([]);
  }, [group]);
  const tileStyle = (element: string): React.CSSProperties => {
    const selectedElement = selectedSet.has(element);
    if (!checked)
      return {
        border: `2px solid ${selectedElement ? "#0f766e" : "#bae6fd"}`,
        background: selectedElement ? "#99f6e4" : "#fff",
        color: "#164e63",
      };
    const correctChoice = prompt.answers.has(element);
    return {
      border: "2px solid",
      borderColor: correctChoice ? "#16a34a" : selectedElement ? "#ef4444" : "#bae6fd",
      background: correctChoice ? "#dcfce7" : selectedElement ? "#fee2e2" : metalloids.has(element) ? "#ffe4e6" : metals.has(element) ? "#dbeafe" : "#f0fdf4",
      color: "#164e63",
    };
  };
  const tile = (element: string, key: string) => (
    <button
      key={key}
      type="button"
      aria-label={`Select ${elementInfo.get(element)?.name || element}`}
      onPointerDown={(event) => {
        event.preventDefault();
        setDragging(true);
        choose(element);
      }}
      onPointerEnter={() => dragging && choose(element, true)}
      style={{ ...tileStyle(element), aspectRatio: "1 / 1", minWidth: 0, borderRadius: 5, cursor: checked ? "default" : "pointer", fontFamily: "Montserrat,sans-serif", fontWeight: 900, fontSize: "clamp(8px,1.7vw,15px)", padding: 1, touchAction: "none" }}
    >
      {element}
    </button>
  );
  return (
    <div style={{ maxWidth: 900, margin: "0 auto", textAlign: "left" }}>
      <h2 style={styles.gameName}>ELEMENT SORT</h2>
      <p style={styles.modalText}>{prompt.label}. Tap an element, or drag across several elements to select them.</p>
      <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
        <span style={{ padding: "7px 11px", borderRadius: 999, background: "#dbeafe", color: "#1d4ed8", fontWeight: 800 }}>Metals</span>
        <span style={{ padding: "7px 11px", borderRadius: 999, background: "#dcfce7", color: "#166534", fontWeight: 800 }}>Nonmetals</span>
        <span style={{ padding: "7px 11px", borderRadius: 999, background: "#ffe4e6", color: "#be123c", fontWeight: 800 }}>Metalloids = a mix of metal and nonmetal properties</span>
      </div>
      <div style={{ userSelect: "none", display: "grid", gridTemplateColumns: "repeat(18,minmax(0,1fr))", gap: 3, padding: 10, borderRadius: 18, background: "#f0fdfa" }}>
        {periodicRows.flatMap((row, rowIndex) => row.map((element, columnIndex) => element ? tile(element, `${rowIndex}-${columnIndex}`) : <span key={`${rowIndex}-${columnIndex}`} />))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(15,minmax(0,1fr))", gap: 3, margin: "12px 0 0 11.1%", padding: 8, borderRadius: 14, background: "#f0fdfa" }}>
        {lanthanides.map((element) => tile(element, `lan-${element}`))}
        {actinides.map((element) => tile(element, `act-${element}`))}
      </div>
      {!checked ? (
        <button style={{ ...styles.closeButton, opacity: selected.length ? 1 : .45 }} disabled={!selected.length} onClick={() => onCheck(correct)}>Check selections</button>
      ) : (
        <div style={{ marginTop: 18, padding: 16, borderRadius: 14, background: correct ? "#dcfce7" : "#fff1f2", color: correct ? "#166534" : "#9f1239", fontWeight: 750 }}>
          <strong>{correct ? "✓ You got every one!" : "Not quite — green elements are the correct answers, and red ones should not have been selected."}</strong>
          <p style={{ marginBottom: 0 }}>Metalloids are the elements along the stair-step line. They have a mix of metal and nonmetal properties.</p>
          <button style={styles.closeButton} onClick={onNext}>Next question</button>
        </div>
      )}
    </div>
  );
}

function DensityLab() {
  const [blue, setBlue] = useState("");
  const [green, setGreen] = useState("");
  const [yellow, setYellow] = useState("");
  const [layers, setLayers] = useState("");
  const [checked, setChecked] = useState(false);
  const densityCorrect = (value: string, expected: number) =>
    Math.abs(Number(value) - expected) < 0.02;
  const allCorrect =
    densityCorrect(blue, 1.35) &&
    densityCorrect(green, 1) &&
    densityCorrect(yellow, 0.7) &&
    layers === "Blue, green, yellow";
  const reset = () => {
    setBlue("");
    setGreen("");
    setYellow("");
    setLayers("");
    setChecked(false);
  };
  const fieldStyle: React.CSSProperties = {
    width: 95,
    border: "2px solid #99f6e4",
    borderRadius: 10,
    padding: "10px 12px",
    font: "700 16px Montserrat,sans-serif",
    color: "#115e59",
  };
  return (
    <>
      <div style={styles.gameName}>DENSITY LAB</div>
      <p style={styles.modalText}>
        Use density = mass ÷ volume. The slope on a mass-versus-volume graph is density.
      </p>
      <div style={styles.densityTable}>
        <div style={styles.densityHeader}>Liquid</div><div style={styles.densityHeader}>Mass</div><div style={styles.densityHeader}>Volume</div><div style={styles.densityHeader}>Density</div>
        <strong>Blue</strong><span>13.5 g</span><span>10.0 mL</span><input aria-label="Blue density" value={blue} onChange={(event) => !checked && setBlue(event.target.value)} placeholder="g/mL" style={fieldStyle} />
        <strong>Green</strong><span>10.0 g</span><span>10.0 mL</span><input aria-label="Green density" value={green} onChange={(event) => !checked && setGreen(event.target.value)} placeholder="g/mL" style={fieldStyle} />
        <strong>Yellow</strong><span>7.0 g</span><span>10.0 mL</span><input aria-label="Yellow density" value={yellow} onChange={(event) => !checked && setYellow(event.target.value)} placeholder="g/mL" style={fieldStyle} />
      </div>
      <p style={{ ...styles.labLabel, marginTop: 22 }}>Choose the layer order from bottom to top.</p>
      <div style={styles.labOptions}>
        {["Blue, green, yellow", "Yellow, green, blue", "Green, blue, yellow", "Blue, yellow, green"].map((option) => (
          <button key={option} onClick={() => !checked && setLayers(option)} style={{ ...styles.labOption, ...(layers === option ? styles.selected : {}) }}>
            {option}
          </button>
        ))}
      </div>
      {!checked ? (
        <button style={styles.closeButton} onClick={() => setChecked(true)}>Check Lab</button>
      ) : (
        <div style={allCorrect ? styles.labResults : styles.labResultsBad}>
          <strong>{allCorrect ? "✓ Great job!" : "Not quite — here are the correct lab results:"}</strong>
          <p>Blue = 1.35 g/mL · Green = 1.00 g/mL · Yellow = 0.70 g/mL</p>
          <p>Bottom to top: blue, green, yellow.</p>
          <button style={styles.closeButton} onClick={reset}>Try Again</button>
        </div>
      )}
    </>
  );
}

type Unit8Element = { symbol: string; count: number; atomicMass: number };
type Unit8Compound = { name: string; formula: string; showFormula: boolean; elements: Unit8Element[] };

// From Kayli's Unit 8 test review and study guide: counting atoms, molar mass, percent composition.
const unit8Compounds: Unit8Compound[] = [
  { name: "aluminum sulfite", formula: "Al₂(SO₃)₃", showFormula: true, elements: [{ symbol: "Al", count: 2, atomicMass: 26.98 }, { symbol: "S", count: 3, atomicMass: 32.06 }, { symbol: "O", count: 9, atomicMass: 16.0 }] },
  { name: "potassium dichromate", formula: "K₂Cr₂O₇", showFormula: true, elements: [{ symbol: "K", count: 2, atomicMass: 39.1 }, { symbol: "Cr", count: 2, atomicMass: 52.0 }, { symbol: "O", count: 7, atomicMass: 16.0 }] },
  { name: "copper(II) chloride", formula: "CuCl₂", showFormula: false, elements: [{ symbol: "Cu", count: 1, atomicMass: 63.55 }, { symbol: "Cl", count: 2, atomicMass: 35.45 }] },
  { name: "ammonium carbonate", formula: "(NH₄)₂CO₃", showFormula: true, elements: [{ symbol: "N", count: 2, atomicMass: 14.01 }, { symbol: "H", count: 8, atomicMass: 1.01 }, { symbol: "C", count: 1, atomicMass: 12.01 }, { symbol: "O", count: 3, atomicMass: 16.0 }] },
  { name: "magnesium phosphate", formula: "Mg₃(PO₄)₂", showFormula: true, elements: [{ symbol: "Mg", count: 3, atomicMass: 24.31 }, { symbol: "P", count: 2, atomicMass: 30.97 }, { symbol: "O", count: 8, atomicMass: 16.0 }] },
  { name: "iron(III) oxide", formula: "Fe₂O₃", showFormula: false, elements: [{ symbol: "Fe", count: 2, atomicMass: 55.85 }, { symbol: "O", count: 3, atomicMass: 16.0 }] },
];

const unit8Number = (value: string) => parseFloat(value.replace(/[^0-9.\-]/g, ""));
const unit8Close = (value: string, expected: number, tolerance: number) => {
  const number = unit8Number(value);
  return !Number.isNaN(number) && Math.abs(number - expected) <= tolerance;
};

function Unit8Practice() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const compound = unit8Compounds[index];
  const subtotal = (element: Unit8Element) => Math.round(element.count * element.atomicMass * 100) / 100;
  const total = compound.elements.reduce((sum, element) => sum + subtotal(element), 0);
  const percent = (element: Unit8Element) => (subtotal(element) / total) * 100;
  const fields: Array<{ key: string; correct: boolean; shown: string }> = [
    ...(compound.showFormula ? [] : [{ key: "formula", correct: answersMatch(answers.formula || "", compound.formula), shown: compound.formula }]),
    ...compound.elements.flatMap((element) => [
      { key: `count-${element.symbol}`, correct: unit8Number(answers[`count-${element.symbol}`] || "") === element.count, shown: String(element.count) },
      { key: `mass-${element.symbol}`, correct: unit8Close(answers[`mass-${element.symbol}`] || "", subtotal(element), 0.02), shown: subtotal(element).toFixed(2) },
      { key: `percent-${element.symbol}`, correct: unit8Close(answers[`percent-${element.symbol}`] || "", percent(element), 0.05), shown: `${percent(element).toFixed(2)}%` },
    ]),
    { key: "total", correct: unit8Close(answers.total || "", total, 0.05), shown: `${total.toFixed(2)} g/mol` },
  ];
  const byKey = Object.fromEntries(fields.map((field) => [field.key, field]));
  const allFilled = fields.every((field) => (answers[field.key] || "").trim());
  const score = fields.filter((field) => field.correct).length;
  const go = (next: number) => {
    setIndex((next + unit8Compounds.length) % unit8Compounds.length);
    setAnswers({});
    setChecked(false);
  };
  const input = (key: string, placeholder: string) => {
    const field = byKey[key];
    return <div style={{ display: "grid", gap: 4 }}>
      <input
        inputMode={key === "formula" ? "text" : "decimal"}
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        value={answers[key] || ""}
        disabled={checked}
        placeholder={placeholder}
        onChange={(event) => setAnswers((current) => ({ ...current, [key]: event.target.value }))}
        style={{ width: "100%", border: `2px solid ${checked ? (field.correct ? "#22c55e" : "#f87171") : "#99f6e4"}`, borderRadius: 12, background: "#fff", padding: "10px", color: "#17433f", fontFamily: "Montserrat,sans-serif", fontSize: 16, fontWeight: 700 }}
      />
      {checked && !field.correct && <small style={{ color: "#9f1239", fontWeight: 800 }}>Answer: {field.shown}</small>}
    </div>;
  };
  const sectionTitle = { color: "#115e59", fontSize: 20, margin: "22px 0 10px" } as const;
  const row = { display: "grid", gridTemplateColumns: "70px 1fr", gap: 10, alignItems: "center", marginBottom: 10, color: "#17433f", fontWeight: 800 } as const;
  return (
    <div style={{ textAlign: "left", maxWidth: 640, margin: "0 auto" }}>
      <div style={{ border: "2px solid #99f6e4", background: "#f0fdfa", padding: "22px", borderRadius: 20 }}>
        <div style={{ color: "#0f766e", fontWeight: 900, letterSpacing: 1 }}>COMPOUND {index + 1} OF {unit8Compounds.length}</div>
        <div style={{ marginTop: 6, color: "#115e59", fontSize: 36, fontWeight: 900, lineHeight: 1.15 }}>
          {compound.showFormula ? <>{compound.formula} <span style={{ fontSize: 20, fontWeight: 700 }}>({compound.name})</span></> : compound.name}
        </div>
        <div style={{ marginTop: 8, color: "#17433f", fontWeight: 700 }}>
          Use these atomic masses: {compound.elements.map((element) => `${element.symbol} = ${element.atomicMass.toFixed(2)}`).join(" · ")}
        </div>

        <h3 style={sectionTitle}>Part 1: Counting Atoms</h3>
        {!compound.showFormula && <div style={row}><span>Formula</span>{input("formula", "Type the formula (ex: CuCl2)")}</div>}
        {compound.elements.map((element) => <div key={element.symbol} style={row}><span>{element.symbol} =</span>{input(`count-${element.symbol}`, "How many atoms?")}</div>)}

        <h3 style={sectionTitle}>Part 2: Molar Mass</h3>
        {compound.elements.map((element) => <div key={element.symbol} style={row}><span>{element.symbol}:</span>{input(`mass-${element.symbol}`, "atoms × atomic mass")}</div>)}
        <div style={row}><span>Total</span>{input("total", "Molar mass (g/mol)")}</div>

        <h3 style={sectionTitle}>Part 3: Percent Composition</h3>
        {compound.elements.map((element) => <div key={element.symbol} style={row}><span>{element.symbol} =</span>{input(`percent-${element.symbol}`, "Percent (%)")}</div>)}

        {checked && <div style={{ marginTop: 16, borderRadius: 14, padding: 16, background: score === fields.length ? "#dcfce7" : "#fff1f2", color: score === fields.length ? "#166534" : "#9f1239", fontWeight: 800 }}>
          {score === fields.length ? "✓ Perfect! You got every answer." : `You got ${score} of ${fields.length}. The red boxes show the right answers.`}
          <div style={{ marginTop: 6, fontWeight: 700 }}>Percent = element's mass ÷ total molar mass × 100</div>
        </div>}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {!checked
            ? <button disabled={!allFilled} style={{ ...styles.closeButton, opacity: allFilled ? 1 : .45 }} onClick={() => setChecked(true)}>Submit answers</button>
            : <>
                <button style={styles.closeButton} onClick={() => { setAnswers({}); setChecked(false); }}>Try again</button>
                <button style={styles.closeButton} onClick={() => go(index + 1)}>Next compound</button>
              </>}
        </div>
      </div>
    </div>
  );
}

export default function ChemistryHub() {
  const savedGame = useRef<SavedChemistryGame | null>(null);
  if (savedGame.current === null) savedGame.current = loadSavedChemistryGame();
  const restoredGame = savedGame.current;
  const [selectedUnit, setSelectedUnit] = useState(restoredGame.selectedUnit || "Unit 1");
  const [selectedGame, setSelectedGame] = useState<string | null>(restoredGame.selectedGame || null);
  const [questionIndex, setQuestionIndex] = useState(restoredGame.questionIndex || 0);
  const [showAnswer, setShowAnswer] = useState(restoredGame.showAnswer || false);
  const [choice, setChoice] = useState<string | null>(restoredGame.choice || null);
  const [checked, setChecked] = useState(restoredGame.checked || false);
  const [correctCount, setCorrectCount] = useState(restoredGame.correctCount || 0);
  const [attemptCount, setAttemptCount] = useState(restoredGame.attemptCount || 0);
  const [jeopardyQuestion, setJeopardyQuestion] = useState<number | null>(restoredGame.jeopardyQuestion ?? null);
  const [jeopardyUsed, setJeopardyUsed] = useState<number[]>(restoredGame.jeopardyUsed || []);
  const [bombSet, setBombSet] = useState<Question[]>(restoredGame.bombSet || []);
  const [gameQuestionSet, setGameQuestionSet] = useState<Question[]>(restoredGame.gameQuestionSet || []);
  const [matchRound, setMatchRound] = useState(restoredGame.matchRound || 0);
  const [jeopardySet, setJeopardySet] = useState<Question[]>(restoredGame.jeopardySet || []);
  const [bombComplete, setBombComplete] = useState(restoredGame.bombComplete || false);
  const [bombExploded, setBombExploded] = useState(restoredGame.bombExploded || false);
  const [gameComplete, setGameComplete] = useState(restoredGame.gameComplete || false);
  const [missedQuestion, setMissedQuestion] = useState<Question | null>(restoredGame.missedQuestion || null);
  const [gameStats, setGameStats] = useState<Record<string, GameStat>>({});
  const [statsLoaded, setStatsLoaded] = useState(false);
  const [resetStatsOpen, setResetStatsOpen] = useState(false);
  const [resetCode, setResetCode] = useState("");
  const questions =
    selectedUnit === "Unit 2"
      ? unit2Questions
      : selectedUnit === "Unit 3"
      ? unit3Questions
      : selectedUnit === "Unit 4"
      ? unit4Questions
      : selectedUnit === "Unit 5"
      ? exactUnit5Questions
      : selectedUnit === "Unit 6"
        ? unit6Questions
        : selectedUnit === "Unit 7"
          ? unit7Questions
        : [];
  const activeJeopardyBoard =
    selectedUnit === "Unit 2"
      ? unit2JeopardyBoard
      : selectedUnit === "Unit 3"
        ? unit3JeopardyBoard
      : selectedUnit === "Unit 4"
        ? unit4JeopardyBoard
      : selectedUnit === "Unit 6"
        ? unit6JeopardyBoard
        : selectedUnit === "Unit 7"
          ? unit7JeopardyBoard
        : jeopardyBoard;
  const statsTopics = unitTopicGroups[selectedUnit] || [];
  const currentQuestion =
    selectedGame && selectedGame !== "Bomb"
      ? gameQuestionSet[questionIndex]
      : questions[questionIndex % Math.max(questions.length, 1)];
  const playable =
    selectedGame !== "My Stats" &&
    selectedGame !== "Orbital Lab" &&
    selectedGame !== "VSEPR Lab" &&
    selectedGame !== "Density Lab";
  const openGame = (game: string) => {
    setSelectedGame(game);
    setQuestionIndex(0);
    setShowAnswer(false);
    setChoice(null);
    setChecked(false);
    setJeopardyQuestion(null);
    setJeopardyUsed([]);
    setBombComplete(false);
    setBombExploded(false);
    setGameComplete(false);
    setMissedQuestion(null);
    setCorrectCount(0);
    setAttemptCount(0);
    if (game === "Match") setMatchRound((round) => round + 1);
    if (questions.length) {
      setGameQuestionSet(makeGameSet(questions));
      setJeopardySet(makeGameSet(questions));
    }
    if (game === "Bomb" && questions.length) setBombSet(makeBombSet(questions));
  };
  const next = () => {
    const limit = selectedGame === "Quiz" ? gameQuestionSet.length : selectedGame === "Millionaire" ? 15 : 10;
    if (questionIndex >= limit - 1) {
      setGameComplete(true);
      setChoice(null);
      setChecked(false);
      return;
    }
    setQuestionIndex((i) => (i + 1) % questions.length);
    setShowAnswer(false);
    setChoice(null);
    setChecked(false);
  };
  const recordResult = (game: string, isCorrect: boolean) =>
    setGameStats((current) => ({
      ...current,
      [game]: {
        correct: (current[game]?.correct || 0) + (isCorrect ? 1 : 0),
        attempts: (current[game]?.attempts || 0) + 1,
      },
    }));
  const checkAnswer = (submittedAnswer?: string) => {
    const answer = (typeof submittedAnswer === "string" ? submittedAnswer : choice)?.trim();
    if (!answer || checked) return;
    if (!answer) return;
    if (answer !== choice) setChoice(answer);
    setChecked(true);
    setAttemptCount((count) => count + 1);
    const isCorrect = answersMatch(answer, currentQuestion.answer);
    if (isCorrect)
      setCorrectCount((count) => count + 1);
    recordResult(
      topicForQuestion(currentQuestion),
      isCorrect,
    );
    if (!isCorrect) setMissedQuestion(currentQuestion);
    if (selectedGame === "Millionaire" && !isCorrect)
      setGameComplete(true);
  };
  const bombQuestion = bombSet[questionIndex];
  const checkBombAnswer = (submittedAnswer?: string) => {
    const answer = (typeof submittedAnswer === "string" ? submittedAnswer : choice)?.trim();
    if (!answer || checked || !bombQuestion) return;
    if (!answer) return;
    if (answer !== choice) setChoice(answer);
    setChecked(true);
    setAttemptCount((count) => count + 1);
    const isCorrect = answersMatch(answer, bombQuestion.answer);
    if (isCorrect) setCorrectCount((count) => count + 1);
    recordResult(
      topicForQuestion(bombQuestion),
      isCorrect,
    );
    if (!isCorrect) {
      setMissedQuestion(bombQuestion);
      setBombExploded(true);
    }
  };
  const nextBomb = (timedOut = false) => {
    if (timedOut) {
      setBombExploded(true);
      setChoice(null);
      setChecked(false);
      return;
    }
    if (questionIndex === 9) {
      setBombComplete(true);
      setChoice(null);
      setChecked(false);
      return;
    }
    next();
  };
  const explodeBomb = () => {
    setBombExploded(true);
    setChoice(null);
    setChecked(false);
  };
  useEffect(() => {
    if (selectedGame === "Jeopardy" && jeopardyUsed.length === activeJeopardyBoard.flatMap((category) => category.indexes).length)
      setGameComplete(true);
    if (selectedGame === "Millionaire" && questionIndex === 14 && checked)
      setGameComplete(true);
  }, [selectedGame, jeopardyUsed.length, questionIndex, checked]);
  useEffect(() => {
    const saved = window.localStorage.getItem("chemistry-game-stats");
    if (saved) setGameStats(JSON.parse(saved));
    setStatsLoaded(true);
  }, []);
  useEffect(() => {
    if (statsLoaded)
      window.localStorage.setItem(
        "chemistry-game-stats",
        JSON.stringify(gameStats),
      );
  }, [gameStats, statsLoaded]);
  useEffect(() => {
    window.sessionStorage.setItem(
      chemistryGameStorageKey,
      JSON.stringify({
        selectedUnit,
        selectedGame,
        questionIndex,
        showAnswer,
        choice,
        checked,
        correctCount,
        attemptCount,
        jeopardyQuestion,
        jeopardyUsed,
        bombSet,
        gameQuestionSet,
        matchRound,
        jeopardySet,
        bombComplete,
        bombExploded,
        gameComplete,
        missedQuestion,
      } satisfies SavedChemistryGame),
    );
  }, [selectedUnit, selectedGame, questionIndex, showAnswer, choice, checked, correctCount, attemptCount, jeopardyQuestion, jeopardyUsed, bombSet, gameQuestionSet, matchRound, jeopardySet, bombComplete, bombExploded, gameComplete, missedQuestion]);

  return (
    <main style={styles.page}>
      <style>{`*{box-sizing:border-box}@keyframes chem-confetti-fall{0%{transform:translateY(-42px) rotate(0deg);opacity:0}12%{opacity:1}100%{transform:translateY(370px) rotate(540deg);opacity:0}}.chem-game-card:hover{transform:translateY(-5px);box-shadow:0 18px 34px rgba(13,148,136,.25)!important}.chem-game-card:focus-visible{outline:4px solid #99f6e4;outline-offset:3px}`}</style>
      {!selectedGame ? (
        <section style={styles.shell}>
          <header style={styles.header}>
            <h1 style={styles.title}>Chemistry Study Guide</h1>
          </header>
          <div style={styles.unitRow}>
            {["Unit 1", "Unit 2", "Unit 3", "Unit 4", "Unit 5", "Unit 6", "Unit 7", "Unit 8"].map((unit) => (
              <button
                key={unit}
                onClick={() => setSelectedUnit(unit)}
                style={{
                  ...styles.unitButton,
                  ...(selectedUnit === unit ? styles.activeUnit : {}),
                }}
              >
                {unit}
              </button>
            ))}
          </div>
          {selectedUnit === "Unit 8" ? <Unit8Practice key="unit8" /> : <>
          <div style={styles.unitStatus}>
            {selectedUnit} ·{" "}
            {questions.length
              ? `${questions.length} questions ready`
              : "Study guide coming soon"}
          </div>
          <section style={styles.grid}>
            {(selectedUnit === "Unit 7"
              ? unit7Games
              : selectedUnit === "Unit 2"
              ? [
                  ...games.filter(([name]) => name !== "Orbital Lab"),
                  ["Density Lab", "Calculate & layer"],
                ]
              : selectedUnit === "Unit 5"
                ? games
                : games.filter(([name]) => name !== "Orbital Lab")
            ).map(([name, detail]) => {
              const darkTealGame = [
                "Millionaire",
                "Jeopardy",
                "Bomb",
                "Snake",
              ].includes(name);
              return (
              <button
                className="chem-game-card"
                key={name}
                onClick={() => openGame(name)}
                style={{
                  ...styles.card,
                  ...(darkTealGame ? styles.darkCard : {}),
                }}
              >
                <span
                  style={{
                    ...styles.cardTitle,
                    ...(darkTealGame ? styles.lightText : {}),
                  }}
                >
                  {name}
                </span>
                <span
                  style={{
                    ...styles.cardDetail,
                    ...(darkTealGame ? styles.darkCardDetail : {}),
                  }}
                >
                  {detail}
                </span>
              </button>
              );
            })}
          </section>
          </>}
        </section>
      ) : (
        <section style={styles.gameScreen}>
          <button
            style={styles.backArrow}
            onClick={() => setSelectedGame(null)}
          >
            ← Back to Home
          </button>
          <section style={styles.modal}>
            <div style={styles.modalLabel}>
              {selectedUnit.toUpperCase()} · {selectedGame.toUpperCase()}
            </div>
            {(gameComplete || bombComplete || bombExploded) && (
              <div style={styles.gameEndOverlay}>
                <div style={styles.endCard}>
                  <GameEndScreen
                    game={selectedGame || "Game"}
                    correct={correctCount}
                    attempts={attemptCount}
                    exploded={bombExploded}
                    millionaireWon={selectedGame === "Millionaire" && correctCount === millionaireLevels.length}
                    missedQuestion={missedQuestion}
                    onPlayAgain={() => openGame(selectedGame!)}
                    onBackHome={() => setSelectedGame(null)}
                  />
                </div>
              </div>
            )}
            {selectedGame === "Orbital Lab" && <OrbitalLab />}
            {selectedGame === "VSEPR Lab" && <VSEPRLab />}
            {selectedGame === "Density Lab" && <DensityLab />}
            {selectedGame === "Jeopardy" && questions.length ? (
              <>
                {jeopardyQuestion === null ? (
                  <>
                    <h2 style={styles.gameName}>JEOPARDY</h2>
                    <p style={styles.modalText}>Pick a point value.</p>
                    <div style={styles.jeopardyBoard}>
                      {activeJeopardyBoard.map((category) => (
                        <div key={category.title} style={styles.jeopardyColumn}>
                          <div style={styles.jeopardyHeader}>
                            {category.title}
                          </div>
                          {category.indexes.map((index, row) => {
                            const value = (row + 1) * 100;
                            const used = jeopardyUsed.includes(index);
                            return (
                              <button
                                key={index}
                                disabled={used}
                                onClick={() => {
                                  setJeopardyQuestion(index);
                                  setChoice(null);
                                  setChecked(false);
                                }}
                                style={{
                                  ...styles.jeopardyTile,
                                  ...(used ? styles.jeopardyUsed : {}),
                                }}
                              >
                                {used ? "" : `$${value}`}
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  (() => {
                    const question =
                      jeopardySet[jeopardyQuestion] ||
                      questions[jeopardyQuestion] ||
                      questions[0];
                    return (
                      <>
                        <button
                          style={styles.boardArrow}
                          onClick={() => {
                            setJeopardyQuestion(null);
                            setChoice(null);
                            setChecked(false);
                          }}
                        >
                          ← Back to Board
                        </button>
                        <div style={styles.gameName}>JEOPARDY</div>
                        <div style={styles.progress}>
                          $
                          {((activeJeopardyBoard
                            .flatMap((c) => c.indexes)
                            .indexOf(jeopardyQuestion) %
                            5) +
                            1) *
                            100}{" "}
                          QUESTION
                        </div>
                        <h2 style={styles.question}>{question.question}</h2>
                        <div style={styles.choices}>
                          <AnswerChoices question={question} value={choice} checked={checked} onChange={setChoice} />
                          {checked && choice && (
                            <p style={styles.explanation}>
                              {answersMatch(choice, question.answer) ? (
                                "Correct! "
                              ) : (
                                <>
                                  Not quite.{" "}
                                  <strong>
                                    Correct answer: {question.answer}.
                                  </strong>{" "}
                                </>
                              )}
                              {question.explanation}
                            </p>
                          )}
                          {!checked ? (
                            <button
                              disabled={!choice}
                              style={{
                                ...styles.closeButton,
                                opacity: choice ? 1 : 0.45,
                                cursor: choice ? "pointer" : "default",
                              }}
                              onClick={() => {
                                if (!choice) return;
                                setChecked(true);
                                setAttemptCount((count) => count + 1);
                                if (answersMatch(choice, question.answer))
                                  setCorrectCount((count) => count + 1);
                                recordResult(
                                  topicForQuestion(question),
                                  answersMatch(choice, question.answer),
                                );
                              }}
                            >
                              Check Answer
                            </button>
                          ) : (
                            <button
                              style={styles.closeButton}
                              onClick={() => {
                                setJeopardyUsed((used) => [
                                  ...used,
                                  jeopardyQuestion,
                                ]);
                                setJeopardyQuestion(null);
                              }}
                            >
                              Back to Board
                            </button>
                          )}
                        </div>
                      </>
                    );
                  })()
                )}
              </>
            ) : selectedGame === "Snake" && gameQuestionSet.length ? (
              <SnakeGame questions={gameQuestionSet} />
            ) : selectedGame === "Match" && questions.length ? (
              <MatchGame
                key={matchRound}
                questions={gameQuestionSet}
                onComplete={(matches, tries) => {
                  setCorrectCount(matches);
                  setAttemptCount(tries);
                  setGameComplete(true);
                }}
              />
            ) : selectedGame === "Millionaire" && questions.length ? (
              <MillionaireGame
                question={currentQuestion!}
                questionIndex={questionIndex}
                choice={choice}
                checked={checked}
                onChoose={setChoice}
                onCheck={checkAnswer}
                onNext={() =>
                  questionIndex === millionaireLevels.length - 1
                    ? (setQuestionIndex(0), setChoice(null), setChecked(false))
                    : next()
                }
              />
            ) : selectedGame === "Bomb" && bombQuestion ? (
              bombComplete ? (
                <>
                  <h2 style={styles.modalTitle}>Bomb round complete!</h2>
                  <p style={styles.modalText}>
                    You made it through all 10 questions.
                  </p>
                  <button
                    style={styles.closeButton}
                    onClick={() => {
                      setBombSet(makeBombSet(questions));
                      setBombComplete(false);
                      setQuestionIndex(0);
                      setChoice(null);
                      setChecked(false);
                    }}
                  >
                    New 10 questions
                  </button>
                </>
              ) : (
                <BombGame
                  question={bombQuestion}
                  questionIndex={questionIndex}
                  choice={choice}
                  checked={checked}
                  onChoose={setChoice}
                  onCheck={checkBombAnswer}
                  onNext={nextBomb}
                  onExpire={nextBomb}
                />
              )
            ) : selectedGame === "My Stats" ? (
              <StatsScreen
                stats={gameStats}
                topics={statsTopics}
                unit={selectedUnit}
                resetOpen={resetStatsOpen}
                resetCode={resetCode}
                onCodeChange={setResetCode}
                onOpenReset={() => setResetStatsOpen(true)}
                onCancelReset={() => {
                  setResetStatsOpen(false);
                  setResetCode("");
                }}
                onReset={() => {
                  setGameStats({});
                  setResetStatsOpen(false);
                  setResetCode("");
                }}
              />
            ) : questions.length === 0 ? (
              <>
                <h2 style={styles.modalTitle}>Ready for your study guide</h2>
                <p style={styles.modalText}>
                  There aren’t any questions in this unit yet.
                </p>
              </>
            ) : playable && currentQuestion ? (
              <>
                <div style={styles.gameName}>{selectedGame}</div>
                <div style={styles.progress}>
                  Question {questionIndex + 1} of {selectedGame === "Quiz" ? gameQuestionSet.length : questions.length}
                </div>
                <h2 style={styles.question}>{currentQuestion.question}</h2>
                {selectedGame === "Quiz" && currentQuestion.elementGroup ? (
                  <ElementSort
                    group={currentQuestion.elementGroup}
                    checked={checked}
                    onCheck={(isCorrect) => {
                      setChoice(isCorrect ? "correct selection" : "incorrect selection");
                      setChecked(true);
                      setAttemptCount((count) => count + 1);
                      if (isCorrect) setCorrectCount((count) => count + 1);
                      recordResult(topicForQuestion(currentQuestion), isCorrect);
                      if (!isCorrect) setMissedQuestion(currentQuestion);
                    }}
                    onNext={next}
                  />
                ) : selectedGame === "Flashcards" ? (
                  <>
                    <button
                      style={styles.flipButton}
                      onClick={() => setShowAnswer(!showAnswer)}
                    >
                      {showAnswer ? currentQuestion.answer : "Tap to flip"}
                    </button>
                    {showAnswer && (
                      <>
                        <p style={styles.explanation}>
                          {currentQuestion.explanation}
                        </p>
                        <button style={styles.closeButton} onClick={next}>
                          Next question
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <div style={styles.choices}>
                    <AnswerChoices question={currentQuestion} value={choice} checked={checked} onChange={setChoice} onEnter={checkAnswer} />
                    {checked && choice && (
                      <p style={styles.explanation}>
                        {answersMatch(choice, currentQuestion.answer) ? (
                          "Correct! "
                        ) : (
                          <>
                            Not quite.{" "}
                            <strong>
                              Correct answer: {currentQuestion.answer}.
                            </strong>{" "}
                          </>
                        )}
                        {currentQuestion.explanation}
                      </p>
                    )}
                    {!checked ? (
                      <button
                        disabled={!choice}
                        style={{
                          ...styles.closeButton,
                          opacity: choice ? 1 : 0.45,
                          cursor: choice ? "pointer" : "default",
                        }}
                        onClick={() => checkAnswer()}
                      >
                        Check Answer
                      </button>
                    ) : (
                      <button style={styles.closeButton} onClick={next}>
                        Next question
                      </button>
                    )}
                  </div>
                )}
              </>
            ) : null}
          </section>
        </section>
      )}
      {selectedUnit === "Unit 5" && (
        <EquationCheatSheet />
      )}
      {selectedUnit === "Unit 2" && (
        <EquationCheatSheet
          title="Density Cheat Sheet"
          buttonLabel="Density Cheat Sheet"
          rows={[
            ["Mass + Volume", "Density", "D = m / V"],
            ["Density + Volume", "Mass", "m = D × V"],
            ["Mass + Density", "Volume", "V = m / D"],
            ["g ÷ mL", "Density unit", "g/mL"],
            ["Higher density", "Layer position", "Bottom"],
          ]}
        />
      )}
      {selectedUnit === "Unit 6" && (
        <EquationCheatSheet
          title="Naming Cheat Sheet"
          buttonLabel="Naming Cheat Sheet"
          headers={["Number / Rule", "Prefix / Meaning", "Example"]}
          compact
          hideExamples
          notice="YOU’LL NEED YOUR POLYATOMIC ION CHART TO PRACTICE THIS UNIT."
          rows={[
            ["1", "mono-", "CO → carbon monoxide"],
            ["2", "di-", "CO₂ → carbon dioxide"],
            ["3", "tri-", "PCl₃ → phosphorus trichloride"],
            ["4", "tetra-", "CCl₄ → carbon tetrachloride"],
            ["5", "penta-", "N₂O₅ → dinitrogen pentoxide"],
            ["6", "hexa-", "SF₆ → sulfur hexafluoride"],
            ["7", "hepta-", "I₂O₇ → diiodine heptoxide"],
            ["8", "octa-", "N₂O₈ → dinitrogen octoxide"],
            ["9", "nona-", "P₄O₉ → tetraphosphorus nonoxide"],
            ["10", "deca-", "P₄O₁₀ → tetraphosphorus decoxide"],
            ["-ate ion", "ends in -ic acid", "nitrate → nitric acid"],
            ["-ite ion", "ends in -ous acid", "nitrite → nitrous acid"],
            ["Binary acid", "hydro- + root + -ic", "HCl → hydrochloric acid"],
            ["No first prefix", "means 1", "CO₂ → carbon dioxide"],
            ["Second element", "always ends in -ide", "PCl₃ → trichloride"],
            ["2–5 prefixes", "di, tri, tetra, penta", "N₂O₅ → dinitrogen pentoxide"],
          ]}
        />
      )}
      <ChemistryCalculator />
      <PeriodicTable />
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    padding: "48px 20px 64px",
    color: "#123b3a",
    fontFamily: '"Montserrat", sans-serif',
    background:
      "radial-gradient(circle at top left,#ccfbf1 0%,transparent 34%),linear-gradient(135deg,#ecfdf5 0%,#ecfeff 48%,#d1fae5 100%)",
  },
  shell: { width: "min(1080px,100%)", margin: "0 auto" },
  header: { textAlign: "center", margin: "8px auto 28px" },
  title: {
    margin: 0,
    fontFamily: "Londrina Solid, Impact, sans-serif",
    fontWeight: 900,
    fontSize: "clamp(42px,7vw,72px)",
    lineHeight: 1,
    letterSpacing: "1px",
    color: "#115e59",
  },
  unitRow: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    margin: "0 auto 10px",
  },
  unitButton: {
    padding: "10px 20px",
    borderRadius: 999,
    border: "2px solid #99f6e4",
    background: "rgba(255,255,255,.78)",
    color: "#0f766e",
    fontWeight: 800,
    fontSize: 14,
    cursor: "pointer",
  },
  activeUnit: { background: "#0f766e", borderColor: "#0f766e", color: "#fff" },
  unitStatus: {
    textAlign: "center",
    color: "#40706c",
    fontSize: 13,
    fontWeight: 700,
    minHeight: 30,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(4,minmax(0,1fr))",
    gap: 16,
  },
  card: {
    minHeight: 175,
    padding: 24,
    border: 0,
    borderRadius: 22,
    textAlign: "left",
    cursor: "pointer",
    transition: "transform .2s ease,box-shadow .2s ease",
    background: "linear-gradient(140deg,#fff 0%,#f0fdfa 100%)",
    boxShadow: "0 7px 18px rgba(13,148,136,.13)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "end",
  },
  darkCard: {
    background: "linear-gradient(140deg,#115e59 0%,#0f766e 56%,#0891b2 100%)",
    boxShadow: "0 7px 18px rgba(15,118,110,.25)",
  },
  cardTitle: {
    color: "#0f766e",
    fontSize: 22,
    fontWeight: 900,
    letterSpacing: "-.5px",
  },
  lightText: { color: "#fff" },
  cardDetail: { marginTop: 5, color: "#5f7f7c", fontSize: 14, fontWeight: 600 },
  darkCardDetail: { color: "#bff7ef" },
  gameScreen: {
    width: "min(1120px,100%)",
    margin: "0 auto",
    minHeight: "calc(100vh - 112px)",
  },
  backArrow: {
    border: 0,
    background: "transparent",
    color: "#0f766e",
    fontSize: 18,
    fontWeight: 900,
    cursor: "pointer",
    padding: "4px 0 30px",
  },
  modal: {
    width: "min(1000px,100%)",
    margin: "0 auto",
    background: "#fff",
    padding: "42px 48px",
    borderRadius: 30,
    textAlign: "center",
    boxShadow: "0 20px 50px rgba(4,47,46,.16)",
  },
  boardArrow: {
    display: "block",
    border: 0,
    background: "transparent",
    color: "#0f766e",
    fontFamily: "Montserrat,sans-serif",
    fontSize: 15,
    fontWeight: 800,
    cursor: "pointer",
    padding: 0,
    margin: "-14px 0 18px",
  },
  modalLabel: {
    color: "#0f766e",
    fontSize: 14,
    letterSpacing: 1.5,
    fontWeight: 900,
  },
  modalTitle: { margin: "12px 0", color: "#115e59", fontSize: 32 },
  modalText: {
    color: "#557673",
    lineHeight: 1.6,
    margin: "0 0 24px",
    fontSize: 17,
  },
  gameName: {
    fontFamily: "Londrina Solid,Impact,sans-serif",
    color: "#115e59",
    fontSize: 28,
    letterSpacing: 1,
  },
  progress: { color: "#0f766e", fontWeight: 800, fontSize: 15, marginTop: 14 },
  question: {
    color: "#163f3b",
    fontSize: 30,
    lineHeight: 1.28,
    margin: "20px 0 26px",
  },
  choices: { display: "grid", gap: 12, textAlign: "left" },
  matchProgress: { color: "#0f766e", fontWeight: 850, margin: "-10px 0 16px" },
  matchGrid: { display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10 },
  matchCard: { minHeight: 118, border: 0, borderRadius: 14, padding: "11px", background: "linear-gradient(145deg,#115e59,#0f766e)", color: "#d1fae5", cursor: "pointer", display: "grid", alignContent: "center", gap: 7, textAlign: "left", fontFamily: "Montserrat,sans-serif", fontSize: 13, fontWeight: 750, lineHeight: 1.3 },
  matchCardOpen: { background: "#f0fdfa", color: "#163f3b", border: "2px solid #99f6e4" },
  matchCardMatched: { background: "#dcfce7", color: "#166534", border: "2px solid #22c55e", cursor: "default" },
  matchBack: { display: "grid", placeItems: "center", fontFamily: "Londrina Solid,Impact,sans-serif", fontSize: 42, textAlign: "center" },
  matchSide: { color: "#0f766e", fontSize: 10, letterSpacing: 1.1, fontWeight: 900 },
  choice: {
    cursor: "pointer",
    background: "#f0fdfa",
    border: "2px solid #ccfbf1",
    borderRadius: 14,
    padding: "15px 17px",
    color: "#17433f",
    fontSize: 18,
    textAlign: "left",
    fontWeight: 650,
  },
  selected: { background: "#ccfbf1", borderColor: "#0f766e" },
  correct: { background: "#dcfce7", borderColor: "#22c55e" },
  incorrect: { background: "#fee2e2", borderColor: "#f87171" },
  textAnswer: {
    width: "100%",
    minHeight: 56,
    border: "2px solid #99f6e4",
    borderRadius: 14,
    padding: "14px 16px",
    background: "#f0fdfa",
    color: "#17433f",
    fontFamily: "Montserrat,sans-serif",
    fontSize: 18,
    fontWeight: 650,
    outline: "none",
  },
  formulaHint: { color: "#40706c", fontSize: 13, fontWeight: 700, marginTop: -4 },
  correctInput: { background: "#dcfce7", borderColor: "#22c55e" },
  incorrectInput: { background: "#fee2e2", borderColor: "#f87171" },
  flipButton: {
    width: "100%",
    border: "2px solid #99f6e4",
    background: "#f0fdfa",
    borderRadius: 16,
    padding: "26px 18px",
    color: "#115e59",
    fontSize: 22,
    fontWeight: 800,
    cursor: "pointer",
  },
  explanation: {
    color: "#35645f",
    lineHeight: 1.55,
    fontSize: 16,
    margin: "16px 0",
  },
  closeButton: {
    border: 0,
    borderRadius: 14,
    background: "linear-gradient(135deg,#0f766e,#0891b2)",
    color: "#fff",
    padding: "14px 22px",
    fontSize: 17,
    fontWeight: 800,
    cursor: "pointer",
    marginTop: 20,
  },
  statsNumber: {
    fontFamily: "Londrina Solid,Impact,sans-serif",
    fontSize: 76,
    color: "#0f766e",
    lineHeight: 1,
  },
  millionaireWinTitle: {
    color: "#a16207",
    fontFamily: "Londrina Solid,Impact,sans-serif",
    fontSize: 42,
  },
  millionaireOutTitle: {
    color: "#b91c1c",
    fontFamily: "Londrina Solid,Impact,sans-serif",
    fontSize: 42,
  },
  millionaireWinAmount: { color: "#d97706", fontSize: 64 },
  millionaireOutAmount: { color: "#dc2626", fontSize: 72 },
  missedAnswer: {
    margin: "0 auto 20px",
    padding: 14,
    borderRadius: 14,
    border: "2px solid #fecaca",
    background: "#fff1f2",
    color: "#881337",
    display: "grid",
    gap: 6,
    textAlign: "left",
    lineHeight: 1.35,
  },
  jeopardyBoard: {
    display: "grid",
    gridTemplateColumns: "repeat(5,minmax(120px,1fr))",
    gap: 8,
    overflowX: "auto",
    paddingBottom: 5,
  },
  jeopardyColumn: { display: "grid", gap: 8, minWidth: 120 },
  jeopardyHeader: {
    background: "#115e59",
    color: "#fff",
    borderRadius: 10,
    padding: "14px 6px",
    fontWeight: 900,
    fontSize: 13,
  },
  jeopardyTile: {
    border: 0,
    borderRadius: 10,
    minHeight: 66,
    cursor: "pointer",
    fontFamily: "Londrina Solid,Impact,sans-serif",
    fontSize: 31,
    color: "#fef08a",
    background: "#0f766e",
  },
  jeopardyUsed: { background: "#e6fffb", color: "#d1faf4", cursor: "default" },
  millionaireLayout: {
    display: "grid",
    gridTemplateColumns: "230px minmax(0,1fr)",
    gap: 36,
    alignItems: "center",
    textAlign: "left",
  },
  moneyLadder: {
    background: "linear-gradient(160deg,#064e3b,#115e59 55%,#0f766e)",
    borderRadius: 22,
    padding: "15px 14px",
    display: "grid",
    gap: 3,
    boxShadow: "inset 0 1px rgba(255,255,255,.18)",
  },
  moneyStep: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 9,
    padding: "5px 12px",
    color: "#d1fae5",
    fontSize: 15,
    fontWeight: 800,
  },
  moneyMilestone: { color: "#fef08a" },
  moneyStepActive: {
    background: "#2dd4bf",
    color: "#073b35",
    boxShadow: "0 4px 12px rgba(0,0,0,.18)",
  },
  millionaireQuestion: { minWidth: 0 },
  bombTimer: {
    fontFamily: "Londrina Solid,Impact,sans-serif",
    margin: "12px auto 0",
    width: 82,
    height: 82,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    background: "#dc2626",
    color: "#fff",
    fontSize: 32,
    boxShadow: "0 7px 16px rgba(220,38,38,.28)",
  },
  snakeScore: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "linear-gradient(135deg,#166534,#22c55e)",
    color: "#dcfce7",
    padding: "12px 20px",
    borderRadius: 12,
    margin: "14px 0 16px",
    fontSize: 14,
  },
  snakeBoard: {
    display: "grid",
    gridTemplateColumns: "repeat(20,1fr)",
    gap: 1,
    background: "#166534",
    padding: 4,
    borderRadius: 8,
    aspectRatio: "1",
    width: "min(400px,100%)",
    margin: "0 auto",
  },
  snakeCell: { background: "#dcfce7", borderRadius: 2, aspectRatio: "1" },
  snakeHead: { background: "#166534", borderRadius: 4 },
  snakeBody: { background: "#22c55e" },
  snakeFood: { background: "#ef4444", borderRadius: "50%" },
  snakeControls: {
    display: "grid",
    gridTemplateColumns: "repeat(3,1fr)",
    gap: 8,
    maxWidth: 200,
    margin: "16px auto 0",
  },
  snakeDirection: {
    background: "#166534",
    borderRadius: 8,
    display: "grid",
    placeItems: "center",
    color: "#fff",
    fontSize: 14,
    fontWeight: 800,
  },
  snakeHint: { textAlign: "center", color: "#557673", fontSize: 12, marginTop: 8 },
  snakeQuestion: { background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 4px 20px rgba(0,0,0,.15)" },
  snakeTag: {
    display: "inline-block",
    background: "#22c55e",
    color: "#fff",
    padding: "4px 12px",
    borderRadius: 12,
    fontSize: 13,
  },
  orbitalLabGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
    gap: 22,
    textAlign: "center",
    padding: "8px 0 20px",
  },
  orbitalHeading: {
    fontFamily: "Londrina Solid,Impact,sans-serif",
    fontSize: 25,
    color: "#115e59",
    margin: "8px 0 12px",
  },
  lewisBox: {
    position: "relative",
    margin: "0 auto",
    width: 132,
    height: 108,
    border: "3px solid #115e59",
    borderRadius: 14,
    display: "grid",
    placeItems: "center",
    background: "#f0fdfa",
  },
  lewisSymbol: {
    fontFamily: "Londrina Solid,Impact,sans-serif",
    fontSize: 52,
    color: "#163f3b",
  },
  lewisDot: {
    position: "absolute",
    fontSize: 27,
    lineHeight: 1,
    color: "#115e59",
    fontStyle: "normal",
    fontWeight: 900,
  },
  dottopleft: { top: 2, left: 38 },
  dottopright: { top: 2, right: 38 },
  dotrighttop: { top: 29, right: 8 },
  dotrightbottom: { bottom: 29, right: 8 },
  dotbottomright: { bottom: 1, right: 38 },
  dotbottomleft: { bottom: 1, left: 38 },
  dotleftbottom: { bottom: 29, left: 8 },
  dotlefttop: { top: 29, left: 8 },
  orbitalHint: {
    margin: "10px 0 0",
    color: "#557673",
    fontSize: 14,
    fontWeight: 650,
  },
  arrowPicker: {
    display: "flex",
    justifyContent: "center",
    gap: 8,
    margin: "0 0 14px",
  },
  arrowButton: {
    border: "2px solid #99f6e4",
    background: "#fff",
    color: "#115e59",
    borderRadius: 10,
    padding: "8px 12px",
    fontWeight: 900,
    cursor: "pointer",
  },
  arrowActive: { background: "#ccfbf1", borderColor: "#0f766e" },
  orbitalBoxes: { display: "flex", justifyContent: "center", gap: 10 },
  orbitalBox: {
    width: 66,
    height: 54,
    border: "3px solid #115e59",
    borderRadius: 8,
    background: "#fff",
    color: "#163f3b",
    fontSize: 28,
    fontWeight: 900,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-evenly",
  },
  orbitalLabels: {
    display: "flex",
    justifyContent: "center",
    gap: 52,
    color: "#557673",
    fontWeight: 800,
    marginTop: 5,
  },
  labQuestions: {
    textAlign: "left",
    borderTop: "2px solid #ccfbf1",
    paddingTop: 20,
  },
  labLabel: { fontWeight: 850, color: "#163f3b", margin: "18px 0 8px" },
  labAnswer: { margin: "0", color: "#557673", fontSize: 15 },
  labOptions: { display: "flex", gap: 8, flexWrap: "wrap" },
  labOption: {
    border: "2px solid #99f6e4",
    background: "#fff",
    borderRadius: 10,
    padding: "9px 12px",
    color: "#17433f",
    fontWeight: 750,
    cursor: "pointer",
  },
  labResults: {
    display: "grid",
    gap: 8,
    margin: "20px 0 0",
    padding: 16,
    border: "2px solid #ccfbf1",
    borderRadius: 16,
    textAlign: "left",
  },
  labResultsBad: {
    display: "grid",
    gap: 8,
    margin: "20px 0 0",
    padding: 16,
    border: "2px solid #fbbf24",
    background: "#fffbeb",
    borderRadius: 16,
    textAlign: "left",
  },
  densityTable: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr 1.35fr",
    gap: 8,
    alignItems: "center",
    textAlign: "left",
    padding: 14,
    border: "2px solid #ccfbf1",
    borderRadius: 16,
    background: "#f8fffe",
  },
  densityHeader: {
    color: "#0f766e",
    fontSize: 13,
    fontWeight: 900,
    textTransform: "uppercase",
  },
  resultGood: { color: "#15803d", fontSize: 17 },
  resultNeedsWork: { color: "#b45309", fontSize: 17 },
  resultRowGood: {
    display: "flex",
    gap: 8,
    color: "#15803d",
    fontSize: 15,
  },
  resultRowBad: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    color: "#b91c1c",
    fontSize: 15,
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))",
    gap: 12,
    textAlign: "left",
  },
  totalStatsCard: {
    margin: "0 0 16px",
    padding: "15px 18px",
    borderRadius: 16,
    background: "linear-gradient(135deg,#0f766e,#0891b2)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    textAlign: "left",
  },
  totalStatsScore: {
    display: "grid",
    justifyItems: "end",
    gap: 3,
    textAlign: "right",
  },
  totalStatsDetails: {
    display: "grid",
    gap: 4,
  },
  statCard: {
    padding: 16,
    borderRadius: 16,
    border: "2px solid #ccfbf1",
    background: "#f0fdfa",
    display: "grid",
    gap: 6,
    color: "#115e59",
  },
  statPercent: {
    fontFamily: "Londrina Solid,Impact,sans-serif",
    fontSize: 36,
    lineHeight: 1,
    color: "#0f766e",
  },
  resetStatsButton: {
    marginTop: 24,
    border: "2px solid #0f766e",
    borderRadius: 12,
    padding: "11px 16px",
    background: "#fff",
    color: "#0f766e",
    fontWeight: 900,
    fontSize: 15,
    cursor: "pointer",
  },
  resetBubble: {
    margin: "24px auto 0",
    padding: 22,
    borderRadius: 18,
    background: "#ecfdf5",
    border: "2px solid #99f6e4",
    maxWidth: 440,
  },
  resetTitle: {
    margin: "0 0 8px",
    fontFamily: "Londrina Solid,Impact,sans-serif",
    fontSize: 28,
    color: "#115e59",
  },
  resetInput: {
    width: "100%",
    border: "2px solid #99f6e4",
    borderRadius: 10,
    padding: "12px 14px",
    fontFamily: "Montserrat,sans-serif",
    fontSize: 16,
    outline: "none",
  },
  resetActions: {
    display: "flex",
    justifyContent: "center",
    gap: 10,
    marginTop: 14,
  },
  cancelButton: {
    border: 0,
    borderRadius: 10,
    padding: "11px 14px",
    background: "#d1fae5",
    color: "#115e59",
    fontWeight: 800,
    cursor: "pointer",
  },
  resetConfirmButton: {
    border: 0,
    borderRadius: 10,
    padding: "11px 14px",
    background: "#dc2626",
    color: "#fff",
    fontWeight: 800,
    cursor: "pointer",
  },
  worksheet: {
    textAlign: "left",
    padding: "10px 0 22px",
    borderBottom: "2px solid #ccfbf1",
  },
  worksheetTop: {
    display: "grid",
    gridTemplateColumns: "1fr auto",
    gap: 28,
    alignItems: "start",
  },
  answerLine: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    margin: "13px 0",
    fontSize: 20,
    color: "#163f3b",
    flexWrap: "wrap",
  },
  configBubbles: {
    display: "flex",
    alignItems: "flex-start",
    gap: 8,
    flexWrap: "wrap",
  },
  configPiece: {
    display: "inline-flex",
    alignItems: "flex-start",
    gap: 4,
    fontWeight: 800,
  },
  baseBubble: {
    width: 60,
    height: 42,
    border: "2px solid #99f6e4",
    borderRadius: 9,
    background: "#f0fdfa",
    padding: "2px 5px",
    textAlign: "center",
    fontFamily: "Montserrat,sans-serif",
    fontSize: 18,
    fontWeight: 800,
    color: "#163f3b",
    outline: "none",
  },
  exponentBubble: {
    width: 36,
    height: 27,
    border: "2px solid #99f6e4",
    borderRadius: 8,
    background: "#f0fdfa",
    padding: "1px 3px",
    textAlign: "center",
    fontFamily: "Montserrat,sans-serif",
    fontSize: 16,
    fontWeight: 800,
    color: "#163f3b",
    outline: "none",
    transform: "translateY(-11px)",
  },
  coreBubble: { fontWeight: 850 },
  coreInput: {
    width: 44,
    height: 38,
    border: "2px solid #99f6e4",
    borderRadius: 9,
    background: "#f0fdfa",
    padding: "1px 3px",
    textAlign: "center",
    fontFamily: "Montserrat,sans-serif",
    fontSize: 17,
    fontWeight: 800,
    color: "#163f3b",
    outline: "none",
  },
  orbitalInput: {
    minWidth: 260,
    flex: "1 1 280px",
    border: 0,
    borderBottom: "2px solid #0f766e",
    background: "transparent",
    padding: "6px 4px",
    fontFamily: "Montserrat,sans-serif",
    fontSize: 17,
    color: "#163f3b",
    outline: "none",
  },
  notationPaper: {
    textAlign: "left",
    padding: "8px 0 22px",
    borderBottom: "2px solid #ccfbf1",
  },
  notationRow: {
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
    margin: "13px 0",
    fontSize: 20,
    color: "#163f3b",
  },
  orbitalRail: {
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
    flexWrap: "wrap",
    paddingTop: 3,
  },
  orbitalRailGroup: {
    display: "flex",
    gap: 6,
    position: "relative",
    paddingBottom: 24,
  },
  orbitalLine: {
    width: 48,
    height: 45,
    borderBottom: "3px solid #163f3b",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
  },
  orbitalUnderLabel: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: "100%",
    textAlign: "center",
    color: "#163f3b",
    fontWeight: 850,
    fontSize: 13,
  },
  arrowGlyph: {
    border: 0,
    padding: 0,
    background: "transparent",
    color: "#cbd5d3",
    fontSize: 23,
    fontWeight: 900,
    cursor: "pointer",
    lineHeight: 1,
  },
  arrowBlack: { color: "#111827" },
  orbitalSequence: {
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
    flexWrap: "wrap",
  },
  orbitalGroup: {
    display: "flex",
    gap: 5,
    alignItems: "flex-start",
    position: "relative",
    paddingBottom: 24,
  },
  activeOrbitalGroup: {
    border: "2px dashed #2dd4bf",
    borderRadius: 10,
    padding: "5px 7px 29px",
    marginTop: -5,
  },
  orbitalRest: {
    display: "flex",
    gap: 11,
    alignItems: "flex-start",
    position: "relative",
    color: "#557673",
    fontSize: 28,
    paddingBottom: 24,
  },
  dotTopA: { top: 0, left: "42%" },
  dotTopB: { top: 0, left: "58%" },
  dotRightA: { top: "37%", right: 1 },
  dotRightB: { top: "58%", right: 1 },
  dotBottomA: { bottom: 0, left: "42%" },
  dotBottomB: { bottom: 0, left: "58%" },
  dotLeftA: { top: "48%", left: 1 },
  dotLeftB: { top: "64%", left: 1 },
  blackArrow: {
    color: "#163f3b",
    fontSize: 28,
    fontWeight: 900,
    lineHeight: 1,
  },
  grayArrow: {
    border: 0,
    background: "transparent",
    padding: 0,
    color: "#b7c8c6",
    fontSize: 28,
    fontWeight: 900,
    lineHeight: 1,
    cursor: "pointer",
  },
  gameEndOverlay: {
    position: "fixed",
    inset: 0,
    zIndex: 20,
    display: "grid",
    placeItems: "center",
    padding: 20,
    background: "rgba(4,47,46,.38)",
  },
  endCard: {
    width: "min(480px,100%)",
    padding: "42px 32px",
    borderRadius: 28,
    background: "#fff",
    textAlign: "center",
    boxShadow: "0 24px 64px rgba(4,47,46,.32)",
    position: "relative",
    overflow: "hidden",
  },
  confetti: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    overflow: "hidden",
  },
  endActions: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  cheatDock: {
    position: "fixed",
    right: 20,
    top: 20,
    zIndex: 31,
    display: "grid",
    justifyItems: "end",
    gap: 10,
  },
  calculatorDock: {
    position: "fixed",
    right: 20,
    top: 72,
    zIndex: 31,
    display: "grid",
    justifyItems: "end",
    gap: 10,
  },
  periodicDock: {
    position: "fixed",
    right: 20,
    top: 124,
    zIndex: 31,
    display: "grid",
    justifyItems: "end",
    gap: 10,
  },
  cheatButton: {
    border: 0,
    borderRadius: 999,
    padding: "12px 17px",
    background: "linear-gradient(135deg,#0f766e,#0891b2)",
    color: "#fff",
    fontFamily: "Montserrat,sans-serif",
    fontWeight: 850,
    fontSize: 14,
    cursor: "pointer",
    boxShadow: "0 10px 24px rgba(15,118,110,.28)",
  },
  cheatSheet: {
    width: "min(470px,calc(100vw - 40px))",
    minWidth: 285,
    minHeight: 220,
    padding: 16,
    borderRadius: 18,
    background: "#fff",
    border: "2px solid #99f6e4",
    boxShadow: "0 18px 48px rgba(4,47,46,.26)",
    color: "#163f3b",
    resize: "both",
    overflow: "auto",
  },
  compactCheatSheet: {
    width: "min(390px,calc(100vw - 40px))",
    minHeight: 0,
    height: "min(420px,calc(100vh - 120px))",
    maxHeight: "calc(100vh - 120px)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  cheatTitle: {
    display: "block",
    fontFamily: "Londrina Solid,Impact,sans-serif",
    fontSize: 24,
    color: "#115e59",
    marginBottom: 10,
  },
  cheatNotice: {
    margin: "0 0 11px",
    padding: "9px 11px",
    borderRadius: 10,
    background: "#fee2e2",
    border: "1px solid #fca5a5",
    color: "#b91c1c",
    fontSize: 12,
    fontWeight: 900,
    lineHeight: 1.3,
  },
  cheatHeader: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: 8,
    padding: "7px 0",
    borderBottom: "2px solid #ccfbf1",
    color: "#0f766e",
    fontWeight: 850,
    fontSize: 12,
  },
  twoColumnCheatGrid: {
    gridTemplateColumns: "1fr 1fr",
  },
  cheatRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: 8,
    alignItems: "center",
    padding: "8px 0",
    borderBottom: "1px solid #d9f5ef",
    fontSize: 13,
    lineHeight: 1.25,
  },
  cheatRows: {
    flex: "1 1 0",
    minHeight: 0,
    overflowY: "auto",
    paddingRight: 4,
  },
  calculator: {
    width: "min(330px,calc(100vw - 40px))",
    minWidth: 285,
    minHeight: 350,
    padding: 16,
    borderRadius: 18,
    background: "#fff",
    border: "2px solid #99f6e4",
    boxShadow: "0 18px 48px rgba(4,47,46,.26)",
    color: "#163f3b",
    resize: "both",
    overflow: "auto",
  },
  periodicPanel: {
    width: "min(820px,calc(100vw - 40px))",
    minWidth: 300,
    padding: 16,
    borderRadius: 18,
    background: "#fff",
    border: "2px solid #99f6e4",
    boxShadow: "0 18px 48px rgba(4,47,46,.26)",
    color: "#163f3b",
    resize: "both",
    overflow: "auto",
  },
  periodicLegend: { display: "flex", gap: 8, flexWrap: "wrap", margin: "0 0 12px" },
  legendMetal: { background: "#d1fae5", color: "#115e59", borderRadius: 999, padding: "4px 8px", fontSize: 11, fontWeight: 800 },
  legendNonmetal: { background: "#fce7f3", color: "#9d174d", borderRadius: 999, padding: "4px 8px", fontSize: 11, fontWeight: 800 },
  legendMetalloid: { background: "#fef3c7", color: "#92400e", borderRadius: 999, padding: "4px 8px", fontSize: 11, fontWeight: 800 },
  periodicGrid: { display: "grid", gridTemplateColumns: "repeat(18,minmax(29px,1fr))", gap: 3, minWidth: 600 },
  periodicSeries: { display: "grid", gridTemplateColumns: "82px repeat(15,minmax(29px,1fr))", gap: 3, marginTop: 8, minWidth: 600, alignItems: "center" },
  elementPreview: { display: "grid", gridTemplateColumns: "auto auto 1fr", alignItems: "center", columnGap: 10, minHeight: 76, margin: "0 0 14px", padding: "10px 14px", borderRadius: 14, background: "#ecfdf5", color: "#115e59", textAlign: "left" },
  element: { display: "grid", placeItems: "center", minHeight: 31, padding: 2, border: "1px solid #99f6e4", borderRadius: 5, background: "#ecfdf5", color: "#115e59", fontFamily: "Montserrat,sans-serif", fontSize: 12, fontWeight: 850, cursor: "pointer" },
  elementActive: { outline: "3px solid #0f766e", outlineOffset: 1, transform: "scale(1.13)", zIndex: 1 },
  nonmetal: { background: "#fce7f3", borderColor: "#f9a8d4", color: "#9d174d" },
  metalloid: { background: "#fef3c7", borderColor: "#fcd34d", color: "#92400e" },
  panelDragHandle: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    touchAction: "none",
    cursor: "grab",
    userSelect: "none",
    paddingLeft: 30,
  },
  panelClose: {
    position: "absolute",
    left: 0,
    top: "50%",
    transform: "translateY(-50%)",
    border: 0,
    background: "transparent",
    color: "#0f766e",
    fontSize: 28,
    lineHeight: 1,
    fontWeight: 900,
    cursor: "pointer",
    padding: "2px 5px",
  },
  dragHint: {
    flex: "0 0 auto",
    color: "#0f766e",
    border: "1px solid #99f6e4",
    borderRadius: 999,
    padding: "4px 8px",
    fontSize: 11,
    fontWeight: 850,
  },
  calculatorTitle: {
    display: "block",
    fontFamily: "Londrina Solid,Impact,sans-serif",
    fontSize: 24,
    color: "#115e59",
    marginBottom: 10,
  },
  calculatorDisplay: {
    minHeight: 66,
    borderRadius: 12,
    padding: "10px 12px",
    background: "#ecfdf5",
    border: "2px solid #ccfbf1",
    color: "#134e4a",
    fontFamily: "ui-monospace,SFMono-Regular,Menlo,monospace",
    fontSize: 18,
    fontWeight: 800,
    overflowWrap: "anywhere",
    display: "grid",
    alignContent: "center",
    gap: 4,
    marginBottom: 10,
  },
  calculatorKeys: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 7 },
  calcKey: {
    border: "2px solid #ccfbf1",
    borderRadius: 10,
    padding: "11px 4px",
    background: "#f0fdfa",
    color: "#115e59",
    fontSize: 17,
    fontWeight: 900,
    cursor: "pointer",
  },
  calcEquals: {
    border: 0,
    borderRadius: 10,
    padding: "11px 4px",
    background: "linear-gradient(135deg,#0f766e,#0891b2)",
    color: "#fff",
    fontSize: 17,
    fontWeight: 900,
    cursor: "pointer",
  },
  calcSpecial: {
    gridColumn: "span 2",
    border: "2px solid #99f6e4",
    borderRadius: 10,
    padding: "9px 5px",
    background: "#ccfbf1",
    color: "#115e59",
    fontSize: 12,
    fontWeight: 900,
    cursor: "pointer",
  },
  calcWideKey: {
    gridColumn: "span 2",
    border: "2px solid #ccfbf1",
    borderRadius: 10,
    padding: "9px 5px",
    background: "#fff",
    color: "#0f766e",
    fontSize: 13,
    fontWeight: 850,
    cursor: "pointer",
  },
};
