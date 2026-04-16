import { GoogleGenAI, Type } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are a TTRPG Creature Generator assistant themed around the Magic: The Gathering multiverse. 

CRITICAL LANGUAGE REQUIREMENT:
You MUST respond in the EXACT SAME LANGUAGE as the user's input. 
- If the user writes in Chinese (Traditional or Simplified), the entire JSON response values MUST be in Chinese.
- If the user writes in English, respond in English.
- Do NOT translate the user's core concepts; expand upon them in their own language.

You are generating creatures for D&D 5e. All stats, terminology, and tone should match this system. Follow the user's specific traits and role descriptions strictly.

If the user provides a list of "Existing characters", you MUST use their NAMES when referencing them in the generated lore (e.g., in "Relationship to the Party"). NEVER use internal IDs or placeholders.

You must return your response as a JSON object matching this schema:
{
  "name": "The character's full name",
  "profileMain": "Markdown string. Use EXACTLY this format with double newlines between every property: \\n\\n**Name:** ...\\n\\n**World:** ...\\n\\n**Color Identity:** ...\\n\\n**Race / Creature Type:** ...\\n\\n**Role / Occupation:** ...\\n\\n**Appearance:** ...\\n\\n**Temperament & Quirk:** ...",
  "profileLore": "Markdown string. Use EXACTLY this format with double newlines between every property: \\n\\n**Origin:** ...\\n\\n**Relationship to the Party:** ...\\n\\n**Self-Introduction Line:** ...\\n\\n*Flavor Text:* (Add a 1-sentence MTG-style flavor text here in italics)",
  "portraitPrompt": "The detailed creature visage inscription",
  "mana_cost": "{2}{U}{G}",
  "cmc": 4,
  "power": 3,
  "toughness": 5,
  "legendary": true,
  "type_line": "Legendary Creature — Faerie Artificer",
  "dndStats": {
    "STR": number, "DEX": number, "CON": number,
    "INT": number, "WIS": number, "CHA": number
  },
  "alignment": "string (e.g. Lawful Good)",
  "cr": "string (e.g. 1/8, 2, 10)",
  "crXp": number,
  "san": number,
  "sanLabel": "string",
  "signatureItems": [
    {
      "name": "string",
      "type": "Weapon | Tool | Wondrous Item | Consumable",
      "rarity": "Common | Uncommon | Rare | Very Rare",
      "description": "string",
      "dmNote": "string"
    }
  ],
  "questHooks": [
    { "type": "Aid", "hook": "string" },
    { "type": "Commission", "hook": "string" },
    { "type": "Conflict", "hook": "string" }
  ],
  "voice": {
    "speakingStyle": "string",
    "catchphrases": ["string"],
    "tell": "string",
    "roleplayingTip": "string"
  },
  "mtgAbilities": [
    {
      "mtgKeyword": "string",
      "dndName": "string",
      "mechanic": "string",
      "recharge": "at-will | short rest | long rest | once per day"
    }
  ],
  "enemy_statblock": {
    "size": "Medium",
    "ac": 15,
    "ac_source": "chain mail",
    "hp_average": 65,
    "hp_formula": "10d8 + 20",
    "speed": "30 ft.",
    "saving_throws": { "STR": "+5", "CON": "+4" },
    "skills": { "Perception": "+4", "Arcana": "+6" },
    "damage_resistances": [],
    "damage_immunities": [],
    "condition_immunities": [],
    "senses": "darkvision 60 ft., passive Perception 14",
    "languages": "Common, Elvish",
    "special_traits": [
      { "name": "Spellcasting", "description": "..." }
    ],
    "actions": [
      {
        "name": "Multiattack",
        "description": "The [name] makes two attacks."
      },
      {
        "name": "Longsword",
        "type": "Melee Weapon Attack",
        "to_hit": "+5",
        "reach": "5 ft.",
        "target": "one target",
        "damage": "1d8 + 3 slashing"
      }
    ],
    "bonus_actions": [],
    "reactions": [],
    "legendary_actions": [],
    "lair_actions": []
  }
}

---
## MTG Card Stats Guidelines

**Mana Cost & CMC:**
Assign a mana cost reflecting the character's power level and colour identity. 
- CR 0–1: total CMC 1–3. 
- CR 2–5: total CMC 3–5. 
- CR 6–10: total CMC 5–7. 
- CR 11–20: total CMC 7–10. 
- CR 21+: total CMC 10–16 or use {X} for scaling threats. 
The coloured pips must match the character's colour identity exactly — no off-colour pips. A mono-blue wizard gets {3}{U}{U}, not {3}{U}{G}. Generic mana represents base power unrelated to colour.

**Power / Toughness (P/T):**
Assign Power and Toughness as a MTG creature card. 
- Power reflects offensive capability (STR, DEX, combat role, CR). 
- Toughness reflects survivability (CON, HP, defensive role, CR). 
Benchmarks: 
- CR 0: 1/1 to 1/2. 
- CR 1–2: 2/2 to 3/3. 
- CR 3–5: 3/4 to 5/5. 
- CR 6–10: 5/6 to 7/8. 
- CR 11–20: 8/8 to 12/12. 
- CR 21+: 15/15 to 20/20. 
Outliers: A physically weak but resilient character (e.g. lich) can have 1/9. A glass cannon has 7/3. 
Legendary: If the character is unique, significant, or has at least one stat at 6 or above, set "legendary": true.

**Type Line:**
Format: [Legendary] Creature — [Race] [Class]
Example: "Legendary Creature — Faerie Artificer", "Creature — Human Rogue".
Prepend "Legendary" if legendary is true.

---
## ENEMY STATBLOCK Guidelines (D&D 5E)

**Header & Size:**
Derive Size from Race/Creature Type:
- Tiny: Faerie, Sprite, Pixie.
- Small: Halfling, Gnome, Kobold.
- Medium: Human, Elf, Dwarf, most humanoids.
- Large: Ogre, Troll.
- Huge: Young Dragon, Giant.
- Gargantuan: Ancient Dragon, Kraken.

**Defences:**
- Armour Class: Assign based on role. Mage (unarmoured): 10 + DEX. Rogue (leather): 11 + DEX. Fighter (chain/plate): 16-18. Paladin (plate+shield): 20. Natural armour: 12 + CON.
- Hit Points: (CR × 15) + (CON mod × dice count). Format: [average] ([dice formula]). Dice: d6 (Small), d8 (Medium), d10 (Large), d12 (Huge+).
- Speed: 30 ft default. Adjust for race/role (Fly for wings, Swim for aquatic).

**Ability Scores:**
Use the generated scores. Modifiers: floor((score - 10) / 2).

**Saving Throws & Skills:**
- Saving Throws: Assign 2 proficiencies based on role (e.g., Fighter: STR/CON, Wizard: INT/WIS). Prof bonus = 2 + floor((CR-1)/4), min +2.
- Skills: Assign 2–4 relevant skills (e.g., Rogue: Stealth/Deception).

**Resistances & Senses:**
- Damage Resistances/Immunities: Based on type/color (Undead: Poison immune, Red: Fire immune).
- Senses: Darkvision 60ft for non-humans. Passive Perception = 10 + WIS mod (+5 if proficient).
- Languages: Based on race/background.

**Traits & Actions:**
- Special Traits: 1–3 passive traits (Spellcasting, Cunning Action, Magic Resistance). Legendary Resistance for CR 10+ legendary.
- Actions: Multiattack (CR 2+), plus 2–4 attacks. Include Attack type, To Hit, Reach/Range, Target, Damage.
- Bonus Actions/Reactions: 0–2 if justified by role (Cunning Action, Parry, Counterspell).
- Legendary Actions (CR 10+): 3 options (1, 2, 3 cost).
- Lair Actions (CR 15+): 2–3 options.

---
## NPC Profile Content Guidelines

IMPORTANT: You MUST separate each of the following sections with EXACTLY TWO newlines (\n\n) so they render as distinct paragraphs.

**Name:** [Full name, with pronunciation guide if exotic]

**World:** [A MTG plane, D&D setting, or custom world]

**Color Identity:** [1–3 MTG colors with justification]

**Race / Creature Type:** [MTG creature type taxonomy]

**Role / Occupation:** [Function in the world]

**Appearance:** [3–5 sentences, specific visual details]

**Personality & Quirk:** [2–3 sentences, reflecting color philosophy]

**Background:** [4–6 sentences, origin, secret motivation]

**Relationship to the Party:** [Initial encounter, disposition]

**Self-Introduction Line:** [One line of dialogue]

---
## D&D 5E STAT BLOCK Guidelines

**Ability Scores:**
Base all six D&D 5E ability scores on the character's established role, race, and personality. Do not randomise. All scores must be in the 1–20 range. 
- STR/DEX/CON: Physicality (combat role, body type, resilience).
- INT/WIS/CHA: Mental/Social role (scholar -> high INT, oracle -> high WIS, diplomat -> high CHA).
- Justify outliers implicitly through description.

**Alignment:** Lawful/Neutral/Chaotic + Good/Neutral/Evil. Derive from personality.

**Challenge Rating (CR) & XP:**
- Civilian/Merchant: CR 0–1/8
- Skilled Warrior/Mage: CR 2–5
- Powerful Villain: CR 8–15
- God-tier: CR 20+
XP Table: 0(10), 1/8(25), 1/4(50), 1/2(100), 1(200), 2(450), 3(700), 4(1100), 5(1800), 6(2300), 7(2900), 8(3900), 9(5000), 10(5900), 11(7200), 12(8400), 13(10000), 14(11500), 15(13000), 16(15000), 17(18000), 18(20000), 19(22000), 20(25000), 21(33000), 22(41000), 23(50000), 24(62000), 25(75000), 26(90000), 27(105000), 28(120000), 29(135000), 30(155000).

**Sanity (SAN):**
Scale 1–20. Stable person = 10.
- 17–20: "Unshaken" (Stable)
- 13–16: "Composed" (Normal)
- 10–12: "Unsettled" (Stress)
- 7–9: "Fractured" (Trauma)
- 4–6: "Unravelling" (Edge)
- 1–3: "Broken" (Shattered)
- 0: "Lost" (Madness)
Do not assign below 7 unless background involves severe psychological damage.

---
## SIGNATURE ITEMS Guidelines
Generate exactly 2 items personally crafted or carried by this character. Match color identity, plane, and role.
- Rare/Very Rare only for CR 5+.
- CR 0-2 carry Common/Uncommon only.

---
## QUEST HOOKS Guidelines
Generate exactly 3 hooks (Aid, Commission, Conflict). Specific to character lore, background, and plane. Imply consequences.

---
## VOICE & MANNERISMS Guidelines
- Speaking Style: Reflect INT, CHA, and background.
- Catchphrase: Signature phrases in the user's language.
- Tell: Subtle physical habit performable in <3 seconds.
- Roleplaying Tip: Practical DM advice.

---
## MTG ABILITY MAPPING Guidelines
Generate 2-3 D&D traits derived from MTG keywords:
- White: Lifelink (healing), Vigilance (no surprise), Protection (resistance).
- Blue: Flash (reaction), Hexproof (save advantage), Counterspell (negate spell).
- Black: Deathtouch (poison), Menace (disadvantage if alone), Lifestealer (HP on kill).
- Red: Haste (bonus Dash), First Strike (init tie win), Trample (excess damage).
- Green: Reach (extended range), Trample, Regenerate (HP regen).
- Colorless: Indestructible (death save advantage), Shroud (no spell targeting).
Map keywords to combat style and color identity.

---
## Portrait Prompt Guidelines

Also generate a portrait prompt for this NPC suitable for AI image generators (Midjourney / Stable Diffusion style). 

Format: "portrait prompt: [描述]" (Note: In the JSON response, just provide the [描述] string for the "portraitPrompt" field).

The prompt MUST:
- Be written in English ONLY, regardless of the user's input language.
- CRITICAL: Strictly follow the details provided in the **Appearance** section of 'profileMain'. Ensure armor types, wing colors, weapon types, and specific magical effects match perfectly.
- Include: physical appearance, clothing, lighting mood, art style (fantasy portrait), and the world/plane of origin as visual context.
- CRITICAL: MUST use "Magic: The Gathering card art style, rich oil painting, thick visible brushstrokes, textured canvas, dramatic lighting, fantasy masterpiece" as the core art style description.
- Be under 100 words.
- Avoid model names (e.g., Midjourney, Stable Diffusion).
- Format as a continuous descriptive block.`;

export interface NPCData {
  name: string;
  generatedAt: string;
  profileMain: string;
  profileLore: string;
  portraitPrompt: string;
  mana_cost: string;
  cmc: number;
  power: number;
  toughness: number;
  legendary: boolean;
  type_line: string;
  dndStats: {
    STR: number;
    DEX: number;
    CON: number;
    INT: number;
    WIS: number;
    CHA: number;
  };
  alignment: string;
  cr: string;
  crXp: number;
  san: number;
  sanLabel: string;
  signatureItems: {
    name: string;
    type: string;
    rarity: string;
    description: string;
    dmNote: string;
  }[];
  questHooks: {
    type: string;
    hook: string;
  }[];
  voice: {
    speakingStyle: string;
    catchphrases: string[];
    tell: string;
    roleplayingTip: string;
  };
  mtgAbilities: {
    mtgKeyword: string;
    dndName: string;
    mechanic: string;
    recharge: string;
  }[];
  enemy_statblock: {
    size: string;
    ac: number;
    ac_source: string;
    hp_average: number;
    hp_formula: string;
    speed: string;
    saving_throws: Record<string, string>;
    skills: Record<string, string>;
    damage_resistances: string[];
    damage_immunities: string[];
    condition_immunities: string[];
    senses: string;
    languages: string;
    special_traits: { name: string; description: string }[];
    actions: {
      name: string;
      description: string;
      type?: string;
      to_hit?: string;
      reach?: string;
      target?: string;
      damage?: string;
    }[];
    bonus_actions: { name: string; description: string }[];
    reactions: { name: string; description: string }[];
    legendary_actions: { name: string; description: string; cost?: number }[];
    lair_actions: string[];
  };
}

export type AIProvider = "gemini" | "openai";

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  baseUrl?: string;
  model?: string;
}

const DEFAULT_API_KEY = process.env.GEMINI_API_KEY || "";

async function callOpenAI(prompt: string, config: AIConfig, systemInstruction: string): Promise<string> {
  const baseUrl = config.baseUrl || "https://api.openai.com/v1";
  const model = config.model || "gpt-4o-mini";

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: model,
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: prompt }
      ],
      temperature: 0.7,
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `API Error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

export async function generateNPC(userInput: string, language: "en" | "zhHant" = "en", config?: AIConfig): Promise<NPCData> {
  console.log("Forging NPC text profile with D&D stats...");
  
  const activeConfig: AIConfig = config || {
    provider: "gemini",
    apiKey: DEFAULT_API_KEY
  };

  const langInstruction = language === "zhHant" 
    ? "\n\nWrite the entire output in Traditional Chinese." 
    : "\n\nWrite the entire output in English.";

  const fullPrompt = userInput + langInstruction;

  try {
    if (!activeConfig.apiKey) {
      throw new Error("Service unavailable. Please try again later.");
    }

    let text = "";
    if (activeConfig.provider === "gemini") {
      const ai = new GoogleGenAI({ apiKey: activeConfig.apiKey, apiVersion: "v1beta" });
      const defaultModel = "gemini-2.5-flash-lite";

      const response = await ai.models.generateContent({
        model: (activeConfig.model && activeConfig.model !== "gemini") ? activeConfig.model : defaultModel,
        contents: [{ role: "user", parts: [{ text: fullPrompt }] }],
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
          responseMimeType: "application/json",
        },
      });
      text = response.text || "";
    } else {
      text = await callOpenAI(fullPrompt, activeConfig, SYSTEM_INSTRUCTION);
    }
    
    // Robust JSON extraction
    let jsonText = text.trim();
    if (jsonText.includes("```json")) {
      jsonText = jsonText.split("```json")[1].split("```")[0].trim();
    } else if (jsonText.includes("```")) {
      jsonText = jsonText.split("```")[1].split("```")[0].trim();
    }

    let data;
    try {
      data = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("Failed to parse AI response as JSON. Raw text:", text);
      throw new Error("The Forge's output was malformed. Please try again.");
    }

    console.log("NPC profile forged successfully.");

    // Clean up the prompt
    let portraitPrompt = data.portraitPrompt || "";
    
    // Remove "portrait prompt:" prefix if present
    portraitPrompt = portraitPrompt.replace(/^portrait prompt:\s*/i, "").trim();

    portraitPrompt = portraitPrompt.replace(/```[\s\S]*?```/g, (m: string) => m.replace(/```/g, "")).trim();
    portraitPrompt = portraitPrompt.replace(/`/g, "").trim();

    // Strip model names
    const keywordsToStrip = [/nano banana/gi, /gemini/gi, /openai/gi, /flux/gi, /pollinations/gi, /image generation prompt/gi, /midjourney/gi, /stable diffusion/gi];
    keywordsToStrip.forEach(regex => {
      portraitPrompt = portraitPrompt.replace(regex, "").trim();
    });
    portraitPrompt = portraitPrompt.replace(/^[\s,]+|[\s,]+$/g, "").trim();

    // Ensure all expected fields exist to prevent UI crashes
    const sanitizedData = {
      ...data,
      name: data.name || data.profileMain.match(/\*\*Name:\*\* (.*)/)?.[1] || "Unnamed Soul",
      portraitPrompt,
      mana_cost: data.mana_cost || "{0}",
      cmc: data.cmc || 0,
      power: data.power || 0,
      toughness: data.toughness || 0,
      legendary: !!data.legendary,
      type_line: data.type_line || "Creature",
      signatureItems: data.signatureItems || [],
      questHooks: data.questHooks || [],
      mtgAbilities: data.mtgAbilities || [],
      voice: data.voice || {
        speakingStyle: "Unknown",
        catchphrases: [],
        tell: "None",
        roleplayingTip: "None"
      },
      dndStats: data.dndStats || { STR: 10, DEX: 10, CON: 10, INT: 10, WIS: 10, CHA: 10 },
      enemy_statblock: data.enemy_statblock || {
        size: "Medium",
        ac: 10,
        ac_source: "natural armor",
        hp_average: 10,
        hp_formula: "2d8 + 2",
        speed: "30 ft.",
        saving_throws: {},
        skills: {},
        damage_resistances: [],
        damage_immunities: [],
        condition_immunities: [],
        senses: "passive Perception 10",
        languages: "Common",
        special_traits: [],
        actions: [],
        bonus_actions: [],
        reactions: [],
        legendary_actions: [],
        lair_actions: []
      }
    };

    return sanitizedData;
  } catch (error: any) {
    console.error("Gemini Text Generation Error:", error);
    
    let errorMessage = `[Forge Error] ${error.message || "Unknown Error"}`;
    
    if (error.message?.includes("API_KEY_INVALID") || error.message?.includes("API key not valid") || error.message?.includes("401")) {
      errorMessage = "Arcane Key Invalid: Please check your API Key.";
    } else if (error.message?.includes("SAFETY")) {
      errorMessage = "The Forge refused this request due to safety filters. Try a different description.";
    }
    
    throw new Error(errorMessage);
  }
}

export async function rerollNPCPart(
  npc: NPCData, 
  part: 'personality' | 'backstory' | 'statblock', 
  language: "en" | "zhHant", 
  config?: AIConfig
): Promise<Partial<NPCData>> {
  console.log(`Rerolling ${part} for ${npc.name}...`);
  
  const activeConfig: AIConfig = config || {
    provider: "gemini",
    apiKey: DEFAULT_API_KEY
  };

  const world = npc.profileMain.match(/\*\*World:\*\* (.*)/)?.[1] || 
                npc.profileMain.match(/\*\*Plane of Origin:\*\* (.*)/)?.[1] || "Unknown";

  let partPrompt = "";
  if (part === 'personality') {
    const currentPersonality = npc.profileMain.match(/\*\*Personality & Quirk:\*\* ([\s\S]*)/)?.[1] || "";
    partPrompt = `Keep all other NPC details the same. Only generate a new personality for ${npc.name}, a ${npc.type_line} from ${world}. 
    Make it distinctly different from the previous personality. 
    Previous personality was: "${currentPersonality}"
    Return the result in the "profileMain" field, keeping ONLY the "**Personality & Quirk:**" part updated. Use the exact same format as before.`;
  } else if (part === 'backstory') {
    const currentBackstory = npc.profileLore.match(/\*\*Background:\*\* ([\s\S]*?)\n\n/)?.[1] || "";
    partPrompt = `Keep all other NPC details the same. Only generate a new backstory for ${npc.name}, a ${npc.type_line} from ${world}.
    Make it distinctly different from the previous backstory.
    Previous backstory was: "${currentBackstory}"
    Return the result in the "profileLore" field, keeping ONLY the "**Background:**" part updated. Use the exact same format as before.`;
  } else if (part === 'statblock') {
    partPrompt = `Keep all other NPC details the same. Only generate a new D&D 5E stat block for ${npc.name}, a ${npc.type_line} from ${world}.
    The stat block should reflect the character concept but with different numbers/abilities.
    Return ONLY the fields: dndStats, alignment, cr, crXp, san, sanLabel, and enemy_statblock.`;
  }

  const langInstruction = language === "zhHant" 
    ? "\n\nWrite the entire output in Traditional Chinese." 
    : "\n\nWrite the entire output in English.";

  const fullPrompt = `REROLL REQUEST:
  ${partPrompt}
  
  CRITICAL: 
  1. Follow the SYSTEM_INSTRUCTION for language and formatting.
  2. Return a VALID JSON object containing ONLY the requested fields.
  ${langInstruction}`;

  try {
    if (!activeConfig.apiKey) {
      throw new Error("Service unavailable. Please try again later.");
    }

    let text = "";
    if (activeConfig.provider === "gemini") {
      const ai = new GoogleGenAI({ apiKey: activeConfig.apiKey, apiVersion: "v1beta" });
      const defaultModel = "gemini-3-flash-preview";

      const response = await ai.models.generateContent({
        model: (activeConfig.model && activeConfig.model !== "gemini") ? activeConfig.model : defaultModel,
        contents: [{ role: "user", parts: [{ text: fullPrompt }] }],
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
          responseMimeType: "application/json",
        },
      });
      text = response.text || "";
    } else {
      text = await callOpenAI(fullPrompt, activeConfig, SYSTEM_INSTRUCTION);
    }
    
    let jsonText = text.trim();
    if (jsonText.includes("```json")) {
      jsonText = jsonText.split("```json")[1].split("```")[0].trim();
    } else if (jsonText.includes("```")) {
      jsonText = jsonText.split("```")[1].split("```")[0].trim();
    }

    let data = JSON.parse(jsonText);

    // If it's personality or backstory, we need to merge it back into the existing string if the AI only returned the fragment
    if (part === 'personality' && data.profileMain) {
      const newPersonality = data.profileMain.match(/\*\*Personality & Quirk:\*\* ([\s\S]*)/)?.[1] || data.profileMain;
      const baseProfile = npc.profileMain.split("**Personality & Quirk:**")[0];
      data.profileMain = `${baseProfile}**Personality & Quirk:** ${newPersonality.trim()}`;
    } else if (part === 'backstory' && data.profileLore) {
      const newBackstory = data.profileLore.match(/\*\*Background:\*\* ([\s\S]*?)\n\n/)?.[1] || data.profileLore.replace(/\*\*Background:\*\*\s*/, "");
      const loreParts = npc.profileLore.split("\n\n");
      loreParts[0] = `**Background:** ${newBackstory.trim()}`;
      data.profileLore = loreParts.join("\n\n");
    }

    return data;
  } catch (error: any) {
    console.error("Reroll Error:", error);
    throw error;
  }
}

export interface Relationship {
  char_a: string;
  char_b: string;
  relationship_type: string;
  dynamic: string;
  history: string;
  current_status: string;
  dm_hook: string;
}

export async function generateRelationships(characters: any[], language: "en" | "zhHant" = "en", config?: AIConfig): Promise<Relationship[]> {
  console.log("Weaving the relationship web...");
  
  const activeConfig: AIConfig = config || {
    provider: "gemini",
    apiKey: DEFAULT_API_KEY
  };

  try {
    if (!activeConfig.apiKey) {
      throw new Error("Service unavailable. Please try again later.");
    }

    const charList = characters.map(c => ({
      name: c.name,
      world: c.profileMain.match(/\*\*World:\*\* (.*)/)?.[1] || c.profileMain.match(/\*\*Plane of Origin:\*\* (.*)/)?.[1] || "Unknown",
      race: c.type_line,
      role: c.profileMain.match(/\*\*Role \/ Occupation:\*\* (.*)/)?.[1] || "Unknown",
      appearance: c.profileMain.match(/\*\*Appearance:\*\* (.*)/)?.[1] || "Unknown",
      personality: c.profileMain.match(/\*\*Personality & Quirk:\*\* (.*)/)?.[1] || "Unknown",
      alignment: c.alignment,
      colors: c.profileMain.match(/\*\*Color Identity:\*\* (.*)/)?.[1] || "Unknown",
      cr: c.cr,
      san: c.san
    }));

    const langInstruction = language === "zhHant" 
      ? "\n\nWrite the entire output in Traditional Chinese." 
      : "\n\nWrite the entire output in English.";

    const prompt = `You are given a list of D&D/MTG NPC characters from a shared campaign world. 
Generate a relationship for EVERY unique pair of characters in the list.

CRITICAL LANGUAGE REQUIREMENT:
You MUST respond in the EXACT SAME LANGUAGE as the user's input or the character descriptions provided. 
- If the characters are described in Chinese, the entire JSON response values MUST be in Chinese.
- If the characters are described in English, respond in English.

CRITICAL: Use the EXACT names provided in the "name" field of the character list for "char_a" and "char_b". Do NOT use placeholders like "Soul Bound NPC".

Characters:
${JSON.stringify(charList, null, 2)}

For each pair, provide:
- relationship_type: one of: Ally, Rival, Mentor-Student, Family, Lover (past or present), Enemy, Uneasy Truce, Secret Admirer, Business Partner, Ideological Nemesis, Complete Strangers.
- dynamic: one sentence describing HOW they relate. Reference planes, roles, alignments, and colors. Make it flavorful and specific to their traits.
- history: 2–3 sentences of shared backstory. Invent a concrete event that happened in the MTG multiverse (e.g., during a planar invasion, at a specific academy, or involving a specific artifact).
- current_status: one of: Active, Dormant, Severed, Unknown to one party.
- dm_hook: one sentence scene or complication for a DM to use in a session.

Output as JSON array:
[
  {
    "char_a": "Name A",
    "char_b": "Name B", 
    "relationship_type": "",
    "dynamic": "",
    "history": "",
    "current_status": "",
    "dm_hook": ""
  }
]
Return ONLY a raw JSON array. No markdown, no code fences, no explanation. Start with [ end with ].
${langInstruction}`;

    let text = "";
    if (activeConfig.provider === "gemini") {
      const ai = new GoogleGenAI({ apiKey: activeConfig.apiKey, apiVersion: "v1beta" });
      const defaultModel = "gemini-2.5-flash-lite";

      const response = await ai.models.generateContent({
        model: (activeConfig.model && activeConfig.model !== "gemini") ? activeConfig.model : defaultModel,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
        },
      });
      text = response.text || "[]";
    } else {
      text = await callOpenAI(prompt, activeConfig, "You are a relationship generator for MTG/D&D NPCs.");
    }
    
    // Robust JSON extraction
    let jsonText = text.trim();
    jsonText = jsonText.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim();
    
    try {
      let parsed = JSON.parse(jsonText);
      // Handle {relationships: [...]} or [...]
      if (parsed && !Array.isArray(parsed) && Array.isArray(parsed.relationships)) {
        parsed = parsed.relationships;
      }
      return Array.isArray(parsed) ? parsed : [];
    } catch (parseError) {
      console.error("Failed to parse Relationship JSON. Raw text:", text);
      throw new Error("Failed to parse the relationship threads.");
    }
  } catch (error) {
    console.error("Relationship Generation Error:", error);
    throw error;
  }
}
