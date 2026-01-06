// src/words.ts
// Add/extend these lists any time. Must be UPPERCASE A–Z only.

const W4 = [
  "FISH", "WIND", "TIME", "NOTE", "MATH", "BIRD", "LION", "FROG", "SHIP", "COLD"
];

const W5 = [
  "PLANT", "BRICK", "SHEEP", "LIGHT", "WATER", "SOUND", "CHAIR", "SMILE", "HONEY", "WORLD"
];

const W6 = [
  "ORANGE", "PLANET", "POCKET", "PEOPLE", "SPRING", "FLOWER", "BOTTLE", "FRIEND", "CANDLE", "GARDEN"
];

const W7 = [
  "MORNING", "FANTASY", "PICTURE", "ANCIENT", "KITCHEN", "CAPTAIN", "JOURNEY", "FREEDOM", "ANOTHER", "BALANCE"
];

const W8 = [
  "NOTEBOOK", "SUNLIGHT", "TREASURE", "ELEPHANT", "HOSPITAL", "BASEBALL", "KEYBOARD", "LANGUAGE", "MOUNTAIN", "PAINTING"
];

const W9 = [
  "IMPORTANT", "CHOCOLATES", "HAPPINESS", "ELECTRICAL", "ADVENTURE", "DICTIONARY", "DISCOVERY", "WONDERFUL", "GARDENING", "EXCELLENT"
];

const W10 = [
  "PROGRAMMER", "MICROSCOPE", "IMAGINATION", "CELEBRATION", "WATERPROOF", "HEADPHONES", "BLACKSMITH", "DEVELOPMENT", "PLAYGROUND", "PHOTOGRAPH"
];

// For 11–20: include at least a few real-ish candidates.
// You can expand these massively later (or load from a file/endpoint).
const W11 = ["ARCHITECTURE", "CONFIDENTLY", "TRANSCRIBER"];
const W12 = ["COMMUNICATION", "UNDERSTANDING", "AUTHENTICATE"];
const W13 = ["RESPONSIVENESS", "CHARACTERISTIC", "CONFIGURATION"];
const W14 = ["INTEROPERABLES", "MISINTERPRETING", "TRANSCRIPTIONAL"];
const W15 = ["CYBERSECURITYLAB", "INTERNATIONALIS", "DETERMINATIONX"];
const W16 = ["MICROCONTROLLERS", "MULTIPLATFORMWORK", "HYPERPARAMETERSS"];
const W17 = ["ELECTROCHEMISTRYX", "INTERCOMMUNICATOR", "CHARACTERISATION"];
const W18 = ["MISCONFIGURATIONSS", "INTERPRETATIONALLY", "TRANSFORMATIONALS"];
const W19 = ["COMPARTMENTALISATIONS", "INTERRELATIONSHIPSX", "CHARACTERISATIONSS"];
const W20 = ["INTERNATIONALISATIONX", "COMPARTMENTALISATION", "INTERCOMMUNICATIONSS"];

export function wordsForLength(len: number): string[] {
  switch (len) {
    case 4: return W4;
    case 5: return W5;
    case 6: return W6;
    case 7: return W7;
    case 8: return W8;
    case 9: return W9;
    case 10: return W10;
    case 11: return W11;
    case 12: return W12;
    case 13: return W13;
    case 14: return W14;
    case 15: return W15;
    case 16: return W16;
    case 17: return W17;
    case 18: return W18;
    case 19: return W19;
    case 20: return W20;
    default: return [];
  }
}
