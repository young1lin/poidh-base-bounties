const letters = "abcdefghijklmnopqrstuvwxyz".split("");

const starterWords = [
  "cat", "dog", "sun", "run", "fun", "bat", "hat", "red", "big", "hop",
  "mop", "top", "cup", "bug", "ant", "bee", "owl", "fox", "pig", "cow",
];

const easyWords = [
  "apple", "happy", "water", "green", "snake", "train", "pizza", "music",
  "smile", "cloud", "stars", "tiger", "bunny", "candy", "robot", "space",
  "beach", "plant", "slide", "dance",
];

const mediumWords = [
  "monkey", "rocket", "purple", "friend", "garden", "jungle", "typing",
  "castle", "dragon", "winter", "summer", "button", "cookie", "pencil",
  "school", "planet", "circle", "bounce", "gentle", "velvet",
];

const challengeWords = [
  "rainbow", "dinosaur", "adventure", "chocolate", "keyboard", "treasure",
  "sunshine", "butterfly", "elephant", "sandwich", "wonderful", "champion",
  "mountain", "explorer", "playground",
];

export const bossPhrases = [
  "super snake",
  "mega boss",
  "type hero",
  "star ranger",
  "jungle king",
];

export type WordTier = "letters" | "starter" | "easy" | "medium" | "challenge";

export function tierForWave(wave: number): WordTier {
  if (wave <= 2) return "letters";
  if (wave <= 4) return "starter";
  if (wave <= 7) return "easy";
  if (wave <= 10) return "medium";
  return "challenge";
}

export function isBossWave(wave: number): boolean {
  return wave > 0 && wave % 5 === 0;
}

export function pickWord(wave: number, random: () => number): string {
  if (isBossWave(wave)) {
    return bossPhrases[Math.floor(random() * bossPhrases.length)]!;
  }
  const tier = tierForWave(wave);
  const pool =
    tier === "letters"
      ? letters
      : tier === "starter"
        ? starterWords
        : tier === "easy"
          ? easyWords
          : tier === "medium"
            ? mediumWords
            : challengeWords;
  return pool[Math.floor(random() * pool.length)]!;
}

export function tierLabel(tier: WordTier): string {
  switch (tier) {
    case "letters":
      return "Letter Lane";
    case "starter":
      return "Tiny Words";
    case "easy":
      return "Word Meadow";
    case "medium":
      return "Snake Forest";
    case "challenge":
      return "Hero Trail";
  }
}

/** Progress units per second along the lane (0 = horizon, 1 = danger line). */
export function snakeSpeed(wave: number): number {
  return 0.055 + Math.min(wave, 15) * 0.004;
}

export function spawnIntervalMs(wave: number): number {
  return Math.max(900, 2800 - wave * 120);
}