import { ClueInput } from "@/lib/crosswordBuilder";

export interface FallbackTopic {
  topic: string;
  clues: ClueInput[];
}

export const FALLBACK_TOPICS: Record<string, FallbackTopic> = {
  "harry potter": {
    topic: "Harry Potter Books",
    clues: [
      { answer: "HOGWARTS", clue: "The magical Scottish school attended by young wizards", funFact: "Its motto is 'Draco dormiens nunquam titillandus' — never tickle a sleeping dragon." },
      { answer: "QUIDDITCH", clue: "Wizarding sport played on flying broomsticks", funFact: "J.K. Rowling invented the game after an argument in a Manchester hotel room." },
      { answer: "HEDWIG", clue: "Harry's loyal snowy owl", funFact: "Hedwig was a birthday gift from Hagrid in Diagon Alley." },
      { answer: "VOLDEMORT", clue: "The dark wizard whose name most fear to speak", funFact: "His name loosely translates from French as 'flight of death'." },
      { answer: "HAGRID", clue: "Half-giant Keeper of Keys and Grounds", funFact: "He has a soft spot for dangerous magical creatures like dragons and Blast-Ended Skrewts." },
      { answer: "GRYFFINDOR", clue: "Hogwarts house symbolized by a lion", funFact: "Founded by Godric Gryffindor, it values bravery, nerve, and chivalry." },
      { answer: "WAND", clue: "Magical wooden focus that chooses the wizard", funFact: "Harry's holly wand shares a phoenix feather core with Voldemort's." },
      { answer: "DOBBY", clue: "Free house-elf who loves wearing socks", funFact: "Dobby was freed when Harry tricked Lucius Malfoy into handing him a sock." },
    ],
  },
  twilight: {
    topic: "Twilight Movie",
    clues: [
      { answer: "FORKS", clue: "Rainy Washington town where the story takes place", funFact: "Real-life Forks receives over 100 inches of rain every year." },
      { answer: "EDWARD", clue: "Century-old vampire who sparkles in the sun", funFact: "Edward Cullen can read the minds of almost everyone except Bella." },
      { answer: "BELLA", clue: "Teenager who moves from Phoenix to live with her dad", funFact: "Kristen Stewart wore brown contact lenses to match Bella's eyes from the book." },
      { answer: "CULLEN", clue: "Last name of the 'vegetarian' vampire family", funFact: "The Cullens hunt only animals so they can live peacefully among humans." },
      { answer: "JACOB", clue: "Bella's childhood friend from the Quileute reservation", funFact: "Jacob loves rebuilding vintage motorcycles and a red Volkswagen Rabbit." },
      { answer: "VOLTURI", clue: "Ancient Italian coven that enforces vampire laws", funFact: "They live beneath the historic Tuscan hill town of Volterra." },
      { answer: "VAMPIRE", clue: "Immortal supernatural creature with marble-like skin", funFact: "In Twilight lore, vampires don't burn in sunlight—their skin shimmers like diamonds." },
      { answer: "CHARLIE", clue: "Bella's father and the local Chief of Police", funFact: "Charlie's favorite dinner is usually served at the local Forks Diner." },
    ],
  },
  poland: {
    topic: "Partitions of Poland",
    clues: [
      { answer: "PRUSSIA", clue: "German kingdom led by Frederick the Great in the partitions", funFact: "Prussia initiated the idea of the First Partition in 1772 to link its territories." },
      { answer: "RUSSIA", clue: "Empire ruled by Catherine the Great that took eastern lands", funFact: "The Russian Empire gained the largest share of territory across all three partitions." },
      { answer: "AUSTRIA", clue: "Habsburg empire that annexed southern Poland (Galicia)", funFact: "Empress Maria Theresa reportedly wept over the partition, yet still signed the treaty." },
      { answer: "WARSAW", clue: "Historic Polish capital captured during the uprising", funFact: "Following the third partition, Warsaw briefly fell under Prussian administration." },
      { answer: "KOSCIUSZKO", clue: "Polish general who led the 1794 uprising", funFact: "Tadeusz Kościuszko had previously fought as a hero in the American Revolutionary War." },
      { answer: "COMMONWEALTH", clue: "The Polish-Lithuanian union dissolved in 1795", funFact: "It was once one of the largest and most populous countries in Europe." },
      { answer: "SEJM", clue: "The historic Polish parliament pressured to ratify treaties", funFact: "The Four-Year Sejm passed the famous Constitution of May 3, 1791." },
      { answer: "FREEDOM", clue: "What Poland regained 123 years later in 1918", funFact: "Independence Day is celebrated every November 11 across Poland." },
    ],
  },
};

export function pickFallbackTopic(query: string): FallbackTopic {
  const q = query.toLowerCase();
  if (q.includes("harry") || q.includes("potter") || q.includes("hogwarts")) {
    return FALLBACK_TOPICS["harry potter"];
  }
  if (q.includes("twilight") || q.includes("edward") || q.includes("bella") || q.includes("twiglight")) {
    return FALLBACK_TOPICS["twilight"];
  }
  return FALLBACK_TOPICS["poland"];
}
