import { ClueInput } from "@/lib/crosswordBuilder";

export interface FallbackTopic {
  topic: string;
  clues: ClueInput[];
}

export const STARTER_TOPICS = [
  "Ancient Egypt",
  "Italian Cuisine",
  "Space Exploration",
  "Ocean Wonders",
  "World Capitals",
];

export const FALLBACK_TOPICS: Record<string, FallbackTopic> = {
  egypt: {
    topic: "Ancient Egypt",
    clues: [
      { answer: "PYRAMID", clue: "Monumental triangular stone tomb built for pharaohs", funFact: "The Great Pyramid of Giza was the tallest human-made structure on Earth for over 3,800 years." },
      { answer: "PHARAOH", clue: "Ruler of ancient Egypt considered a living god", funFact: "The word originally meant 'Great House', referring to the royal palace." },
      { answer: "NILE", clue: "Longest African river that sustained Egyptian crops", funFact: "Annual flooding left behind rich black silt that made desert farming possible." },
      { answer: "SPHINX", clue: "Limestone statue with a lion body and human head", funFact: "It faces directly east toward the rising sun on the Giza plateau." },
      { answer: "PAPYRUS", clue: "Reed plant pressed into early writing sheets", funFact: "Ancient Egyptians also used papyrus stalks to weave boats, sandals, and baskets." },
      { answer: "MUMMY", clue: "Preserved body wrapped in linen for the afterlife", funFact: "Embalming a royal body took about 70 days using natural natron salt." },
      { answer: "SCARAB", clue: "Sacred beetle symbol of rebirth and the morning sun", funFact: "Egyptians wore scarab amulets for protection and placed them over the heart in tombs." },
      { answer: "OSIRIS", clue: "Green-skinned god of the underworld and harvest", funFact: "He was one of the most widely worshipped deities throughout Egyptian history." },
    ],
  },
  italian: {
    topic: "Italian Cuisine",
    clues: [
      { answer: "RISOTTO", clue: "Creamy northern rice dish stirred slowly with broth", funFact: "Arborio and Carnaroli rice release starch that creates risotto's signature velvety texture." },
      { answer: "ESPRESSO", clue: "Concentrated coffee brewed under high pressure", funFact: "In Italy, espresso is traditionally drunk standing at the bar in just a few sips." },
      { answer: "TIRAMISU", clue: "Layered coffee dessert whose name means 'pick me up'", funFact: "It originated in the Veneto region in the late 1960s using mascarpone and ladyfingers." },
      { answer: "PESTO", clue: "Vibrant green sauce made from basil, garlic, and pine nuts", funFact: "The name comes from the Genoese verb 'pestare', meaning to crush in a mortar." },
      { answer: "GNOCCHI", clue: "Soft pillowy dumplings often made with potatoes", funFact: "In Rome, Thursday is traditionally known as gnocchi day ('Giovedì gnocchi')." },
      { answer: "MOZZARELLA", clue: "Fresh stretched-curd cheese essential for pizza", funFact: "Authentic Mozzarella di Bufala comes from water buffalo milk in southern Italy." },
      { answer: "GELATO", clue: "Dense, slow-churned Italian frozen dessert", funFact: "Gelato has less air and is served slightly warmer than ice cream, intensifying its flavor." },
      { answer: "OLIVE", clue: "Mediterranean fruit pressed for golden cooking oil", funFact: "Italy produces over 500 distinct varieties of olives across its regions." },
    ],
  },
  space: {
    topic: "Space Exploration",
    clues: [
      { answer: "APOLLO", clue: "NASA program that first landed humans on the Moon", funFact: "Apollo 11 landed on the Sea of Tranquility on July 20, 1969." },
      { answer: "ORBIT", clue: "Curved path a satellite follows around a planet", funFact: "The International Space Station completes roughly 16 orbits around Earth every day." },
      { answer: "ROVER", clue: "Robotic wheeled vehicle that explores Martian soil", funFact: "NASA's Perseverance rover carried a small helicopter named Ingenuity to Mars." },
      { answer: "NEBULA", clue: "Giant glowing cloud of interstellar gas and dust", funFact: "Nebulae are often called stellar nurseries because new stars form inside them." },
      { answer: "GRAVITY", clue: "Invisible force keeping planets circling the Sun", funFact: "On the Moon, gravity is only about one-sixth as strong as on Earth." },
      { answer: "ROCKET", clue: "Powerful launch vehicle that escapes Earth's atmosphere", funFact: "To reach orbit, a rocket must accelerate to about 28,000 kilometers per hour." },
      { answer: "SATURN", clue: "Gas giant famous for its icy, glittering rings", funFact: "Saturn's average density is lower than liquid water." },
      { answer: "TELESCOPE", clue: "Optical instrument used to observe distant galaxies", funFact: "The James Webb Space Telescope orbits the Sun a million miles beyond Earth." },
    ],
  },
  ocean: {
    topic: "Ocean Wonders",
    clues: [
      { answer: "CORAL", clue: "Living marine organism that builds colorful reefs", funFact: "Although they look like plants, corals are colonies of tiny animals related to jellyfish." },
      { answer: "TRENCH", clue: "Deepest type of canyon on the ocean floor", funFact: "The Mariana Trench plunges nearly 11 kilometers beneath the Pacific surface." },
      { answer: "OCTOPUS", clue: "Clever eight-armed sea creature with three hearts", funFact: "Octopuses have blue copper-based blood and can change skin color in milliseconds." },
      { answer: "WHALE", clue: "Largest mammal on Earth, known for haunting songs", funFact: "A blue whale's tongue alone can weigh as much as an elephant." },
      { answer: "PLANKTON", clue: "Microscopic drifting life that feeds marine food webs", funFact: "Photosynthetic plankton produce more than half of the oxygen we breathe." },
      { answer: "TIDE", clue: "Daily rise and fall of sea levels pulled by the Moon", funFact: "The Bay of Fundy in Canada experiences tidal shifts of up to 16 meters." },
      { answer: "KELP", clue: "Tall underwater seaweed forming lush marine forests", funFact: "Giant kelp can grow up to half a meter in a single day under sunny waters." },
      { answer: "DOLPHIN", clue: "Playful marine mammal that navigates via echolocation", funFact: "Dolphins give each other unique signature whistles that work like names." },
    ],
  },
  capitals: {
    topic: "World Capitals",
    clues: [
      { answer: "TOKYO", clue: "Bustling Japanese capital on Honshu island", funFact: "Formerly called Edo, Tokyo is the most populous metropolitan area in the world." },
      { answer: "PARIS", clue: "French capital bisected by the Seine River", funFact: "Paris has over 30 bridges spanning the Seine, with Pont Neuf ironically being the oldest." },
      { answer: "OTTAWA", clue: "Canadian capital famous for its frozen winter canal", funFact: "The Rideau Canal becomes a 7.8-kilometer public skating rink every winter." },
      { answer: "LISBON", clue: "Hilly Portuguese capital known for yellow trams", funFact: "Lisbon is one of the oldest cities in Western Europe, predating Rome by centuries." },
      { answer: "NAIROBI", clue: "Kenyan capital with a wildlife national park inside it", funFact: "Lions, giraffes, and rhinos roam just minutes from Nairobi's skyscrapers." },
      { answer: "VIENNA", clue: "Austrian capital celebrated for classical music and cafes", funFact: "Mozart, Beethoven, and Haydn all composed masterpieces in Vienna." },
      { answer: "SEOUL", clue: "High-tech South Korean capital framed by mountains", funFact: "Five grand Joseon-era palaces still stand amid Seoul's modern skyline." },
      { answer: "ATHENS", clue: "Greek capital crowned by the ancient Acropolis", funFact: "Named after the goddess Athena, it is widely considered the birthplace of democracy." },
    ],
  },
};

export function matchDemoTopic(query: string): FallbackTopic | null {
  const q = query.toLowerCase();
  if (q.includes("egypt") || q.includes("egipt") || q.includes("pyramid")) return FALLBACK_TOPICS.egypt;
  if (q.includes("italian") || q.includes("italy") || q.includes("cuisine") || q.includes("pasta") || q.includes("pizza")) return FALLBACK_TOPICS.italian;
  if (q.includes("space") || q.includes("kosmos") || q.includes("planet") || q.includes("nasa")) return FALLBACK_TOPICS.space;
  if (q.includes("ocean") || q.includes("sea") || q.includes("morze") || q.includes("marine")) return FALLBACK_TOPICS.ocean;
  if (q.includes("capital") || q.includes("stolic") || q.includes("world")) return FALLBACK_TOPICS.capitals;
  return null;
}
