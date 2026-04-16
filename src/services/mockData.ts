import { NPCData, Relationship } from "./ai";

export const MOCK_NPC: NPCData = {
  name: "Mock Character",
  generatedAt: new Date().toISOString(),
  profileMain: "**Name:** Mock Character\n\n**World:** Dominaria\n\n**Color Identity:** Blue/Green\n\n**Race / Creature Type:** Faerie Artificer\n\n**Role / Occupation:** Tinkerer\n\n**Appearance:** Small, winged, glowing.\n\n**Temperament & Quirk:** Curious, obsessed with gears.",
  profileLore: "**Origin:** Born in a workshop.\n\n**Relationship to the Party:** Helpful.\n\n**Self-Introduction Line:** Hello!",
  portraitPrompt: "A small faerie artificer.",
  mana_cost: "{2}{U}{G}",
  cmc: 4,
  power: 3,
  toughness: 5,
  legendary: true,
  type_line: "Legendary Creature — Faerie Artificer",
  dndStats: { STR: 10, DEX: 18, CON: 12, INT: 20, WIS: 14, CHA: 10 },
  alignment: "Chaotic Good",
  cr: "5",
  crXp: 1800,
  san: 10,
  sanLabel: "Stable",
  signatureItems: [{ name: "Gear", type: "Tool", rarity: "Common", description: "A shiny gear.", dmNote: "None" }],
  questHooks: [{ type: "Aid", hook: "Help me fix this." }],
  voice: { speakingStyle: "Fast", catchphrases: ["Zap!"], tell: "Twitches", roleplayingTip: "Be fast." },
  mtgAbilities: [{ mtgKeyword: "Flying", dndName: "Fly", mechanic: "Can fly.", recharge: "at-will" }],
  enemy_statblock: {
    size: "Small",
    ac: 15,
    ac_source: "natural armor",
    hp_average: 40,
    hp_formula: "8d6 + 8",
    speed: "30 ft., fly 60 ft.",
    saving_throws: { DEX: "+5", INT: "+8" },
    skills: { Arcana: "+8", Perception: "+4" },
    damage_resistances: [],
    damage_immunities: [],
    condition_immunities: [],
    senses: "darkvision 60 ft.",
    languages: "Common, Sylvan",
    special_traits: [{ name: "Magic Resistance", description: "Advantage on saves." }],
    actions: [{ name: "Zap", description: "Ranged spell attack." }],
    bonus_actions: [],
    reactions: [],
    legendary_actions: [],
    lair_actions: []
  }
};

export const MOCK_RELATIONSHIPS: Relationship[] = [
  {
    char_a: "Mock Character",
    char_b: "Other Character",
    relationship_type: "Ally",
    dynamic: "They work well together.",
    history: "Met in a workshop.",
    current_status: "Close",
    dm_hook: "They are planning a new invention."
  }
];
