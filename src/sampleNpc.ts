import { NPCData } from "./services/ai";

export const SAMPLE_NPC_ZH: NPCData = {
    "name": "席嘉妲之光·瑞恩 (Rian, Light of Sigarda)",
    "generatedAt": "2026-04-14T03:20:00.000Z",
    "profileMain": "**Name:** 席嘉妲之光·瑞恩 (Rian, Light of Sigarda)\n\n**Plane of Origin:** 依尼翠 (Innistrad)\n\n**Color Identity:** 綠白 (Green-White, 席嘉妲的蒼鷺教派色彩)\n\n**Race / Creature Type:** 阿斯莫 (Aasimar) / 騎士 (Knight)\n\n**Role / Occupation:** 蒼鷺教派聖騎士 / 邊境守護者\n\n**Appearance:** 瑞恩身著刻有蒼鷺紋章的拋光銀甲，斗篷則是如森林般的深綠色。他擁有一頭如月光般閃耀的金髮，雙眼散發著柔和的金色微光。當他戰鬥時，背後會浮現出一對由純淨靈氣構成的半透明羽翼，照亮依尼翠那永恆的陰霾。\n\n**Temperament & Quirk:** 瑞恩充滿同情心且極度自律，堅信守護弱者是神聖的職責。他有個古怪的小習慣：每當進入一個新的村莊，他都會先去當地的墓地祈禱，確保死者的靈魂安息，並在盔甲縫隙中插上一朵鮮花作為悼念。",
    "profileLore": "**Origin:** 瑞恩誕生於加渥尼的一個偏遠村莊，在艾維欣失蹤、惡魔肆虐的黑暗年代，他感受到了大天使席嘉妲的召喚。作為一名阿斯莫，他天生帶有神聖的火花，被視為席嘉妲意志在凡間的延伸。他致力於重建依尼翠的秩序，保護人類免受暗夜生物的侵害，並在蒼鷺教派中擔任巡迴執法者。\n\n**Relationship to the Party:** 瑞恩在追蹤一名墮落法師時與小隊相遇。他對**艾拉里克神父**表現出複雜的尊重與警惕，他能感受到神父體內的野性，但選擇相信席嘉妲的慈悲能引導其走向救贖。對於**灰烬之口的凯伦**，瑞恩則持保留態度，他經常試圖勸說凱倫放棄陰影中的生活，轉而投向光明的懷抱，儘管凱倫對此不屑一顧。\n\n**Self-Introduction Line:** 「我是席嘉妲的利刃，也是爾等的護盾。只要蒼鷺的翅膀還在守護這片土地，黑暗就休想前進一步。」\n\n*Flavor Text:* 在永恆夜色中，他是唯一不曾熄滅的晨曦。",
    "portraitPrompt": "Rian wears polished silver plate armor etched with heron sigils, over a forest-green cloak. He has moonlight-blonde hair and eyes that glow with a soft golden light. In battle, translucent wings of pure mana manifest behind him, illuminating the eternal gloom of Innistrad, fantasy realism, oil painting style, dramatic lighting, MTG art style, full-body vertical 9:16, no text, no frame gothic horror atmosphere, moonlit, dark mist, decaying architecture, Fantasy oil painting illustration in the style of Magic: The Gathering card art. Dramatic cinematic lighting with rich atmospheric depth. Highly detailed character portrait, painterly brushwork, vivid saturated colors with deep shadows. The composition fills the frame dynamically — character slightly off-center, environment visible in background. Epic fantasy mood. Professional concept art quality. No card border, no text, no frame, illustration only.",
    "mana_cost": "{2}{G}{W}",
    "cmc": 4,
    "power": 4,
    "toughness": 4,
    "legendary": true,
    "type_line": "Legendary Creature — Aasimar Knight",
    "dndStats": {
      "STR": 16,
      "DEX": 10,
      "CON": 14,
      "INT": 10,
      "WIS": 14,
      "CHA": 18
    },
    "alignment": "Lawful Good",
    "cr": "6",
    "crXp": 2300,
    "san": 16,
    "sanLabel": "Composed",
    "signatureItems": [
      {
        "name": "蒼鷺之祈 (Heron's Prayer)",
        "type": "Weapon",
        "rarity": "Rare",
        "description": "一把附魔的銀製長劍，對不死生物和狼人造成額外 1d8 光輝傷害。",
        "dmNote": "持有者在對抗恐懼效果的存權中具有優勢。"
      },
      {
        "name": "席嘉妲的祝福聖徽",
        "type": "Wondrous Item",
        "rarity": "Uncommon",
        "description": "一個木製的蒼鷺護身符，每天可以施放一次『防護善惡』。",
        "dmNote": "與瑞恩結盟的隊友在短休期間額外恢復 1d6 生命值。"
      }
    ],
    "questHooks": [
      {
        "type": "Aid",
        "hook": "瑞恩需要小隊協助他前往被詛咒的聖地進行淨化儀式，他擔心**艾拉里克神父**的野性會受到當地邪惡力量的干擾。"
      },
      {
        "type": "Commission",
        "hook": "瑞恩委託小隊調查一處非法的人口走私線索，他懷疑這與**灰烬之口的凯伦**熟悉的某些地下組織有關。"
      },
      {
        "type": "Conflict",
        "hook": "一名當地的領主指控瑞恩干涉世俗法律，小隊必須在教派律法與地方法律之間做出選擇。"
      }
    ],
    "voice": {
      "speakingStyle": "莊重、平穩且富有感染力，說話時帶有一種不容置疑的權威感。",
      "catchphrases": [
        "願席嘉妲的羽翼庇護你。",
        "黑暗終將散去。"
      ],
      "tell": "在感到不安或思考時，會下意識地擦拭盔甲上的蒼鷺紋章。",
      "roleplayingTip": "表現出極高的道德標準，但不要顯得傲慢。對待隊友像是一位嚴厲但慈祥的長兄。"
    },
    "mtgAbilities": [
      {
        "mtgKeyword": "Vigilance",
        "dndName": "警覺守護",
        "mechanic": "瑞恩在戰鬥中不會被夾擊，且在被突襲時仍能進行反應動作。",
        "recharge": "at-will"
      },
      {
        "mtgKeyword": "Lifelink",
        "dndName": "光輝靈魂",
        "mechanic": "當瑞恩使用長劍造成傷害時，他可以選擇讓 10 呎內的一名盟友恢復等同於該傷害一半的生命值。",
        "recharge": "short rest"
      }
    ],
    "enemy_statblock": {
      "size": "Medium",
      "ac": 18,
      "ac_source": "plate armor",
      "hp_average": 97,
      "hp_formula": "13d8 + 39",
      "speed": "30 ft., fly 30 ft. (Radiant Soul)",
      "saving_throws": {
        "WIS": "+5",
        "CHA": "+7"
      },
      "skills": {
        "Persuasion": "+7",
        "Insight": "+5",
        "Religion": "+3"
      },
      "damage_resistances": [
        "necrotic",
        "radiant"
      ],
      "damage_immunities": [],
      "condition_immunities": [
        "frightened"
      ],
      "senses": "darkvision 60 ft., passive Perception 12",
      "languages": "Common, Celestial",
      "special_traits": [
        {
          "name": "光輝爆發 (Radiant Soul)",
          "description": "以一個獎勵動作，瑞恩釋放內在的神聖能量，持續 1 分鐘。他獲得 30 呎飛行速度，且每回合一次在傷害目標時造成額外 6 點光輝傷害。"
        },
        {
          "name": "光輝光環",
          "description": "瑞恩及其 10 呎內的盟友在對抗法術的存權中具有優勢。"
        }
      ],
      "actions": [
        {
          "name": "Multiattack",
          "description": "瑞恩進行兩次蒼鷺之祈攻擊。"
        },
        {
          "name": "蒼鷺之祈 (長劍)",
          "description": "瑞恩使用他的長劍進行攻擊。",
          "type": "Melee Weapon Attack",
          "to_hit": "+6",
          "reach": "5 ft.",
          "target": "one target",
          "damage": "1d8 + 3 slashing plus 1d8 radiant"
        }
      ],
      "bonus_actions": [
        {
          "name": "神聖打擊",
          "description": "瑞恩消耗一個法術位，使下一次近戰攻擊額外造成 2d8 光輝傷害。"
        }
      ],
      "reactions": [],
      "legendary_actions": [],
      "lair_actions": []
    }
};

export const SAMPLE_NPC_EN: NPCData = {
    "name": "Rian, Light of Sigarda",
    "generatedAt": "2026-04-14T03:20:00.000Z",
    "profileMain": "**Name:** Rian, Light of Sigarda\n\n**Plane of Origin:** Innistrad\n\n**Color Identity:** Green-White (Sigarda's Heron Sect colors)\n\n**Race / Creature Type:** Aasimar / Knight\n\n**Role / Occupation:** Heron Sect Paladin / Frontier Guardian\n\n**Appearance:** Rian wears polished silver plate armor etched with heron sigils, over a forest-green cloak. He has moonlight-blonde hair and eyes that glow with a soft golden light. In battle, translucent wings of pure mana manifest behind him, illuminating the eternal gloom of Innistrad.\n\n**Temperament & Quirk:** Compassionate and highly disciplined, Rian believes protecting the weak is a sacred duty. He has a peculiar habit: whenever he enters a new village, he first visits the local graveyard to pray, ensuring the spirits are at rest, and tucks a fresh flower into a gap in his armor as a memorial.",
    "profileLore": "**Origin:** Born in a remote village in Gavony during the dark years of Avacyn's absence, Rian felt the call of the Archangel Sigarda. As an Aasimar, he carries a divine spark, seen as an extension of Sigarda's will on the mortal plane. He is dedicated to restoring order to Innistrad and protecting humanity from the creatures of the night.\n\n**Relationship to the Party:** Rian encountered the party while tracking a fallen mage. He shows a complex mix of respect and caution toward **Father Alaric**, sensing the wildness within the priest but trusting Sigarda's mercy to guide him toward redemption. Toward **Kaelen of the Ash Mouth**, Rian remains reserved, often attempting to persuade Kaelen to abandon a life in the shadows for the light, despite Kaelen's dismissive attitude.\n\n**Self-Introduction Line:** \"I am Sigarda's blade and your shield. As long as the heron's wings watch over this land, the darkness shall not advance.\"\n\n*Flavor Text:* In the eternal night, he is the only dawn that never fades.",
    "portraitPrompt": "Rian wears polished silver plate armor etched with heron sigils, over a forest-green cloak. He has moonlight-blonde hair and eyes that glow with a soft golden light. In battle, translucent wings of pure mana manifest behind him, illuminating the eternal gloom of Innistrad, fantasy realism, oil painting style, dramatic lighting, MTG art style, full-body vertical 9:16, no text, no frame gothic horror atmosphere, moonlit, dark mist, decaying architecture, Fantasy oil painting illustration in the style of Magic: The Gathering card art. Dramatic cinematic lighting with rich atmospheric depth. Highly detailed character portrait, painterly brushwork, vivid saturated colors with deep shadows. The composition fills the frame dynamically — character slightly off-center, environment visible in background. Epic fantasy mood. Professional concept art quality. No card border, no text, no frame, illustration only.",
    "mana_cost": "{2}{G}{W}",
    "cmc": 4,
    "power": 4,
    "toughness": 4,
    "legendary": true,
    "type_line": "Legendary Creature — Aasimar Knight",
    "dndStats": {
      "STR": 16,
      "DEX": 10,
      "CON": 14,
      "INT": 10,
      "WIS": 14,
      "CHA": 18
    },
    "alignment": "Lawful Good",
    "cr": "6",
    "crXp": 2300,
    "san": 16,
    "sanLabel": "Composed",
    "signatureItems": [
      {
        "name": "Heron's Prayer",
        "type": "Weapon",
        "rarity": "Rare",
        "description": "An enchanted silver longsword that deals an extra 1d8 radiant damage to undead and lycanthropes.",
        "dmNote": "Holder has advantage on saves against being frightened."
      },
      {
        "name": "Sigarda's Blessed Sigil",
        "type": "Wondrous Item",
        "rarity": "Uncommon",
        "description": "A wooden heron amulet that can cast 'Protection from Evil and Good' once per day.",
        "dmNote": "Allies allied with Rian recover an extra 1d6 HP during a short rest."
      }
    ],
    "questHooks": [
      {
        "type": "Aid",
        "hook": "Rian needs the party's help to reach a cursed holy site for a purification ritual; he worries Father Alaric's wildness might be disturbed by the local evil."
      },
      {
        "type": "Commission",
        "hook": "Rian commissions the party to investigate an illegal trafficking lead he suspects is linked to underground organizations Kaelen is familiar with."
      },
      {
        "type": "Conflict",
        "hook": "A local lord accuses Rian of interfering with secular law; the party must choose between sect law and local law."
      }
    ],
    "voice": {
      "speakingStyle": "Solemn, steady, and inspiring, with an unquestionable air of authority.",
      "catchphrases": [
        "May Sigarda's wings protect you.",
        "The darkness will eventually fade."
      ],
      "tell": "Subconsciously polishes the heron sigil on his armor when uneasy or thinking.",
      "roleplayingTip": "Display high moral standards without being arrogant. Treat teammates like a stern but kind elder brother."
    },
    "mtgAbilities": [
      {
        "mtgKeyword": "Vigilance",
        "dndName": "Vigilant Guardian",
        "mechanic": "Rian cannot be flanked in combat and can still take reactions when surprised.",
        "recharge": "at-will"
      },
      {
        "mtgKeyword": "Lifelink",
        "dndName": "Radiant Soul",
        "mechanic": "When Rian deals damage with his longsword, he can choose one ally within 10 feet to recover HP equal to half the damage dealt.",
        "recharge": "short rest"
      }
    ],
    "enemy_statblock": {
      "size": "Medium",
      "ac": 18,
      "ac_source": "plate armor",
      "hp_average": 97,
      "hp_formula": "13d8 + 39",
      "speed": "30 ft., fly 30 ft. (Radiant Soul)",
      "saving_throws": {
        "WIS": "+5",
        "CHA": "+7"
      },
      "skills": {
        "Persuasion": "+7",
        "Insight": "+5",
        "Religion": "+3"
      },
      "damage_resistances": [
        "necrotic",
        "radiant"
      ],
      "damage_immunities": [],
      "condition_immunities": [
        "frightened"
      ],
      "senses": "darkvision 60 ft., passive Perception 12",
      "languages": "Common, Celestial",
      "special_traits": [
        {
          "name": "Radiant Soul",
          "description": "As a bonus action, Rian releases divine energy for 1 minute. He gains 30ft fly speed and deals 6 extra radiant damage once per turn."
        },
        {
          "name": "Radiant Aura",
          "description": "Rian and allies within 10ft have advantage on saves against spells."
        }
      ],
      "actions": [
        {
          "name": "Multiattack",
          "description": "Rian makes two Heron's Prayer attacks."
        },
        {
          "name": "Heron's Prayer (Longsword)",
          "description": "Rian makes an attack with his longsword.",
          "type": "Melee Weapon Attack",
          "to_hit": "+6",
          "reach": "5 ft.",
          "target": "one target",
          "damage": "1d8 + 3 slashing plus 1d8 radiant"
        }
      ],
      "bonus_actions": [
        {
          "name": "Divine Smite",
          "description": "Rian consumes a spell slot to deal an extra 2d8 radiant damage on his next melee attack."
        }
      ],
      "reactions": [],
      "legendary_actions": [],
      "lair_actions": []
    }
};
