import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Copy, 
  Download, 
  RefreshCw, 
  Image as ImageIcon,
  Loader2,
  ChevronDown,
  ChevronUp,
  X,
  FileText,
  Upload,
  BookOpen,
  UserPlus,
  Check,
  AlertTriangle,
  Lock,
  Scroll,
  FlaskRound,
  Hourglass,
  Clock,
  Share2,
  Globe,
  Heart
} from "lucide-react";
import Markdown from "react-markdown";
import LZString from "lz-string";
import { generateNPC, generateRelationships, rerollNPCPart, NPCData } from "./services/ai";
import { translations, Language } from "./translations";
import { PAYMENT_QR } from "./constants/payment";
import { SAMPLE_NPC_ZH, SAMPLE_NPC_EN } from "./sampleNpc";
import { NPCResultCard } from "./components/NPCResultCard";
import { getHistory, saveHistory, deleteHistoryItem, clearHistory, HistoryNPC } from "./lib/history";

// PDF.js and Mammoth global types
declare global {
  interface Window {
    pdfjsLib: any;
    mammoth: any;
  }
}

interface VaultCharacter extends NPCData {
  id: string;
  timestamp: number;
  notes?: string;
  world?: string;
  worldType?: "MTG" | "DND" | "";
}

interface Relationship {
  char_a: string;
  char_b: string;
  relationship_type: string;
  dynamic: string;
  history: string;
  current_status: string;
  dm_hook: string;
}

const ManaPip = ({ symbol }: { symbol: string }) => {
  const isGeneric = !isNaN(parseInt(symbol)) || symbol === "X";
  
  let bgColor = "bg-[#908c87]"; // Default generic/colorless
  let textColor = "text-stone-900";
  
  if (symbol === "W") bgColor = "bg-[#f8f6d8]";
  if (symbol === "U") bgColor = "bg-[#0e68ab]";
  if (symbol === "B") bgColor = "bg-[#150b00]";
  if (symbol === "R") bgColor = "bg-[#d3202a]";
  if (symbol === "G") bgColor = "bg-[#00733e]";
  if (symbol === "C") bgColor = "bg-[#908c87]";
  
  if (["U", "B", "R", "G"].includes(symbol)) textColor = "text-white";
  if (symbol === "W") textColor = "text-stone-800";
  
  return (
    <div className={`w-[22px] h-[22px] rounded-full flex items-center justify-center font-bold text-[12px] shadow-sm border border-black/40 ${bgColor} ${textColor} shrink-0`}>
      {symbol}
    </div>
  );
};

const ManaCost = ({ cost }: { cost: string }) => {
  const pips = cost.match(/\{([^}]+)\}/g)?.map(m => m.slice(1, -1)) || [];
  return (
    <div className="flex gap-1 flex-wrap justify-end">
      {pips.map((pip, i) => <ManaPip key={i} symbol={pip} />)}
    </div>
  );
};

const COLOR_OPTIONS = [
  { id: "white", label: "White", symbol: "⚪", color: "var(--color-white-accent)" },
  { id: "blue", label: "Blue", symbol: "🔵", color: "var(--color-blue-accent)" },
  { id: "black", label: "Black", symbol: "⚫", color: "var(--color-black-accent)" },
  { id: "red", label: "Red", symbol: "🔴", color: "var(--color-red-accent)" },
  { id: "green", label: "Green", symbol: "🟢", color: "var(--color-green-accent)" },
  { id: "colorless", label: "Colorless", symbol: "◆", color: "var(--color-colorless-accent)" },
];

const WORLD_HINTS = {
  "Ravnica": "city-wide guilds (Azorius, Dimir, Rakdos, Gruul, Selesnya, Orzhov, Izzet, Golgari, Boros, Simic), urban megacity",
  "Theros": "Ancient Greek mythology, gods, heroes, Underworld (Erebos), polis city-states",
  "Strixhaven": "magical university, five colleges (Lorehold, Prismari, Quandrix, Silverquill, Witherbloom)",
  "Lorwyn": "idyllic fae wilderness, kithkin, elves, giants, merrows, faeries",
  "Zendikar": "adventure, ancient ruins, Eldrazi threat, kor, merfolk, vampires",
  "Innistrad": " gothic horror, werewolves, vampires, angels, Catholic Church analogue",
  "Kaladesh": "aether-punk, artificers, Consulate vs. Renegades",
  "Amonkhet": "Ancient Egyptian mythology, five trials, Eternals, Nicol Bolas",
  "Ixalan": "Age of Exploration / Mesoamerican, dinosaurs, pirates, merfolk, vampires",
  "Dominaria": "high fantasy, long history, Phyrexian wars, legendary heroes",
  "Kamigawa": "feudal Japan meets cyberpunk, kami spirits, neon dynasty",
  "Eldraine": "Arthurian legend meets Grimm fairy tales, courts and wilds",
  "Tarkir": "Mongolian steppe, dragon clans, five khans",
  "Phyrexia": "body horror, compleation, oil corruption, machine-organic fusion",
  "Faerûn (Forgotten Realms)": "factions (Harpers, Zhentarim, Lords' Alliance, Emerald Enclave, Order of the Gauntlet), D&D-native races (tiefling, dragonborn, gnome, half-orc)",
  "Eberron": "magitech noir, dragonmarked houses, Last War aftermath, warforged, shifters, kalashtar",
  "Ravenloft": "gothic horror Domains of Dread, Darklords, dark powers, curse themes",
  "Spelljammer": "wildspace, spelljamming ships, astral sea, alien races",
  "Planescape": "Sigil factions (Harmonium, Bleak Cabal etc.), the Lady of Pain, planar cosmology"
};

export default function App() {
  const [input, setInput] = useState("");
  const [loreInput, setLoreInput] = useState("");
  const [world, setWorld] = useState("");
  const [worldType, setWorldType] = useState<"MTG" | "DND" | "">("");
  const [activeTab, setActiveTab] = useState<"description" | "lore">("description");
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [npc, setNpc] = useState<NPCData | null>(null);
  const [promptCopied, setPromptCopied] = useState(false);
  const [fullNpcCopied, setFullNpcCopied] = useState(false);
  const [statblockCopied, setStatblockCopied] = useState(false);
  const [shareLinkCopied, setShareLinkCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statsExpanded, setStatsExpanded] = useState(true);
  const [abilitiesExpanded, setAbilitiesExpanded] = useState(true);
  const [itemsExpanded, setItemsExpanded] = useState(false);
  const [voiceExpanded, setVoiceExpanded] = useState(false);
  const [hooksExpanded, setHooksExpanded] = useState(false);
  const [enemyStatblockExpanded, setEnemyStatblockExpanded] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Usage & BYOK State
  const [usageCount, setUsageCount] = useState<number>(() => {
    const saved = localStorage.getItem("npc_forge_usage_count");
    const lastReset = localStorage.getItem("npc_forge_last_reset");
    
    // Reset at 6 AM HKT (UTC+8)
    const now = new Date();
    // Convert to HKT
    const hktOffset = 8 * 60; // HKT is UTC+8
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const hktNow = new Date(utc + (3600000 * 8));
    
    const lastResetDate = lastReset ? new Date(lastReset) : new Date(0);
    
    const resetTime = new Date(hktNow);
    resetTime.setHours(6, 0, 0, 0);
    
    // If it's before 6 AM HKT, the last reset was yesterday's 6 AM HKT
    if (hktNow.getHours() < 6) {
      resetTime.setDate(resetTime.getDate() - 1);
    }
    
    // Convert back to UTC for storage comparison
    const resetTimeUTC = new Date(resetTime.getTime() - (3600000 * 8));
    
    if (lastResetDate < resetTimeUTC) {
      localStorage.setItem("npc_forge_last_reset", resetTimeUTC.toISOString());
      localStorage.setItem("npc_forge_usage_count", "0");
      return 0;
    }
    
    return saved ? parseInt(saved, 10) : 0;
  });
  const [byokKey, setByokKey] = useState<string>(() => {
    return localStorage.getItem("npc_forge_byok_key") || "";
  });
  const [byokProvider, setByokProvider] = useState<"gemini" | "openai">(() => {
    return (localStorage.getItem("npc_forge_byok_provider") as any) || "gemini";
  });
  const [byokBaseUrl, setByokBaseUrl] = useState<string>(() => {
    return localStorage.getItem("npc_forge_byok_base_url") || "";
  });
  const [byokModel, setByokModel] = useState<string>(() => {
    return localStorage.getItem("npc_forge_byok_model") || "";
  });
  const [showInstructions, setShowInstructions] = useState<boolean>(() => {
    return localStorage.getItem("npc_forge_hide_instructions") !== "true";
  });
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [byokInput, setByokInput] = useState("");
  const [forceShowByok, setForceShowByok] = useState(false);
  const [rerollLoading, setRerollLoading] = useState<{ personality: boolean; backstory: boolean; statblock: boolean }>({
    personality: false,
    backstory: false,
    statblock: false
  });
  const [history, setHistory] = useState<HistoryNPC[]>([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);
  const [applyMtgStyle, setApplyMtgStyle] = useState(true);

  const handleExportPDF = () => {
    window.print();
  };

  const removeHistoryItem = (id: string) => {
    deleteHistoryItem(id);
    setHistory(getHistory());
  };

  useEffect(() => {
    localStorage.setItem("npc_forge_usage_count", usageCount.toString());
  }, [usageCount]);

  useEffect(() => {
    localStorage.setItem("npc_forge_byok_key", byokKey);
    localStorage.setItem("npc_forge_byok_provider", byokProvider);
    localStorage.setItem("npc_forge_byok_base_url", byokBaseUrl);
    localStorage.setItem("npc_forge_byok_model", byokModel);
  }, [byokKey, byokProvider, byokBaseUrl, byokModel]);

  const loadingSteps = [
    "Gathering Mana from the Leylines...",
    "Consulting the Blind Eternities...",
    "Forging the Spark...",
    "Manifesting the Visage...",
    "Finalizing the Contract..."
  ];

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (loading) {
      timer = setInterval(() => {
        setLoadingStep(prev => (prev + 1) % loadingSteps.length);
      }, 2500);
    }
    return () => clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);
  
  // Vault State
  const [vault, setVault] = useState<VaultCharacter[]>([]);
  const [vaultExpanded, setVaultExpanded] = useState(false);
  const [includeVault, setIncludeVault] = useState(true);
  const [isBound, setIsBound] = useState(false);
  const [expandedVaultId, setExpandedVaultId] = useState<string | null>(null);
  const [vaultTab, setVaultTab] = useState<"characters" | "relationships">("characters");
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [isWeaving, setIsWeaving] = useState(false);
  const [sortOrder, setSortOrder] = useState<"date" | "name" | "cr" | "color">("date");
  const [colorFilter, setColorFilter] = useState<string[]>([]);
  const [showReweavePulse, setShowReweavePulse] = useState(false);
  const [relationshipExpandedId, setRelationshipExpandedId] = useState<string | null>(null);
  const [relationshipError, setRelationshipError] = useState<string | null>(null);
  const [showRelationshipWeb, setShowRelationshipWeb] = useState(false);

  // File Upload State
  const [uploadedFile, setUploadedFile] = useState<{ name: string; content: string; wordCount: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  // Warnings State
  const [warningsVisible, setWarningsVisible] = useState(true);
  const [language, setLanguage] = useState<Language>(() => {
    const browserLang = navigator.language.toLowerCase();
    return browserLang.startsWith("zh") ? "zhHant" : "en";
  });

  const t = (key: keyof typeof translations.en) => translations[language][key];

  const sampleToUse = language === "en" ? SAMPLE_NPC_EN : SAMPLE_NPC_ZH;

  useEffect(() => {
    document.documentElement.lang = language === "zhHant" ? "zh-Hant" : "en";
    document.title = t("title") as string;
  }, [language]);

  const toggleColor = (colorId: string) => {
    setSelectedColors(prev => 
      prev.includes(colorId) 
        ? prev.filter(id => id !== colorId) 
        : [...prev, colorId]
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = file.name;
    const extension = fileName.split(".").pop()?.toLowerCase();

    try {
      let content = "";
      if (["txt", "md", "rtf", "csv", "json"].includes(extension || "")) {
        content = await file.text();
      } else if (extension === "pdf") {
        content = await parsePdf(file);
      } else if (extension === "docx") {
        content = await parseDocx(file);
      } else {
        setError("Unsupported file format.");
        return;
      }

      const wordCount = content.trim().split(/\s+/).length;
      setUploadedFile({ name: fileName, content, wordCount });
    } catch (err) {
      console.error(err);
      setError("Failed to read file.");
    }
  };

  const parsePdf = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      fullText += textContent.items.map((item: any) => item.str).join(" ") + "\n";
    }
    return fullText;
  };

  const parseDocx = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const result = await window.mammoth.extractRawText({ arrayBuffer });
    return result.value;
  };

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleGenerate = async () => {
    if (!input.trim() || cooldown > 0 || (usageCount >= 5 && !byokKey)) return;
    
    setLoading(true);
    setLoadingStep(0);
    setError(null);
    setNpc(null);
    
    // Construct Lore Context
    let loreContext = "";
    if (uploadedFile && loreInput.trim()) {
      loreContext = `${uploadedFile.content}\n\n── Additional Notes ──\n\n${loreInput}`;
    } else if (uploadedFile) {
      loreContext = uploadedFile.content;
    } else if (loreInput.trim()) {
      loreContext = loreInput;
    }

    // Construct Vault Context
    let vaultContext = "";
    if (includeVault && vault.length > 0) {
      vaultContext = "Existing characters already present in this story world:\n";
      vault.forEach(char => {
        vaultContext += `- ${char.name} (${char.type_line})\n`;
      });
      vaultContext += "\nWhen generating the new NPC, consider how they might relate to, oppose, complement, or complicate the existing characters above. Use their NAMES when referencing them in the lore. Avoid duplicating color identities unless narratively justified.\n\n";
    }

    const colorContext = selectedColors.length > 0 
      ? `Color Identity: ${selectedColors.join(", ")}. ` 
      : "";
    
    const worldContext = world 
      ? `World: ${world} (${WORLD_HINTS[world as keyof typeof WORLD_HINTS]}). ${worldType === 'DND' ? `IMPORTANT: Include the exact line "This NPC is designed for D&D 5E ${world} setting." at the very beginning of the profileLore field.` : ""}`
      : "";
    
    const finalPrompt = `${vaultContext}${loreContext ? `Lore Context:\n${loreContext}\n\n` : ""}${worldContext}${colorContext}${input}`;

    try {
      const config = byokKey ? {
        provider: byokProvider,
        apiKey: byokKey,
        baseUrl: byokBaseUrl || undefined,
        model: byokModel || undefined
      } : undefined;
      const data = await generateNPC(finalPrompt, language, config);
      setNpc(data);
      
      if (!byokKey) {
        setUsageCount(prev => prev + 1);
      }
      
      // Update URL hash
      const hash = encodeNPCForURL(data);
      if (hash !== "TOO_LARGE") {
        window.location.hash = hash;
      }
      
      // Save to history
      const historyItem: HistoryNPC = {
        ...data,
        id: Date.now().toString(),
        timestamp: Date.now(),
      };
      saveHistory(historyItem);
      setHistory(getHistory());
      
      // Increment usage count only if succeeded and not using BYOK
      if (!byokKey) {
        setUsageCount(prev => prev + 1);
      }

      setStatsExpanded(true);
      setAbilitiesExpanded(true);
      setItemsExpanded(false);
      setVoiceExpanded(false);
      setHooksExpanded(false);
      setEnemyStatblockExpanded(false);
    } catch (err: any) {
      const errMsg = err.message || "An unexpected error occurred in the Forge.";
      
      // Check error types
      const isInvalidKey = /API_KEY_INVALID|401|403|invalid api key/i.test(errMsg);
      const isRateLimit = /429|RESOURCE_EXHAUSTED|quota|rate limit/i.test(errMsg);

      if (isInvalidKey) {
        // 1. API Key Invalid
        setError(t("errInvalidKey") as string);
        setByokKey(""); // Clear state
        localStorage.removeItem("npc_forge_byok_key"); // Clear persistence
        setForceShowByok(true); // Force show BYOK input
      } else if (isRateLimit) {
        // 2. Rate Limit
        setError(t("errRateLimit") as string);
        if (!byokKey) setForceShowByok(true); // Show BYOK if no key set
      } else {
        // 3. Unknown Error
        const truncated = errMsg.substring(0, 80);
        const unknownErr = (t("errUnknown") as string).replace("{error}", truncated);
        setError(unknownErr);
      }
      
      console.error(err);
    } finally {
      setLoading(false);
      setCooldown(15); // 15 seconds cooldown
    }
  };

  const handleReroll = async (part: 'personality' | 'backstory' | 'statblock') => {
    if (!npc || (usageCount >= 5 && !byokKey)) return;
    
    setRerollLoading(prev => ({ ...prev, [part]: true }));
    setError(null);

    try {
      const config = byokKey ? {
        provider: byokProvider,
        apiKey: byokKey,
        baseUrl: byokBaseUrl || undefined,
        model: byokModel || undefined
      } : undefined;

      const newData = await rerollNPCPart(npc, part, language, config);
      
      setNpc(prev => prev ? { ...prev, ...newData } : null);
      
      if (!byokKey) {
        setUsageCount(prev => prev + 1);
      }
    } catch (err: any) {
      const errMsg = err.message || "An unexpected error occurred during reroll.";
      const isInvalidKey = /API_KEY_INVALID|401|403|invalid api key/i.test(errMsg);
      const isRateLimit = /429|RESOURCE_EXHAUSTED|quota|rate limit/i.test(errMsg);

      if (isInvalidKey) {
        setError(t("errInvalidKey") as string);
        setByokKey("");
        localStorage.removeItem("npc_forge_byok_key");
        setForceShowByok(true);
      } else if (isRateLimit) {
        setError("API Quota Exceeded: The free daily quota has been reached. Please try again tomorrow after 6 AM or use your own API Key.");
        if (!byokKey) setForceShowByok(true);
      } else {
        const truncated = errMsg.substring(0, 80);
        const unknownErr = (t("errUnknown") as string).replace("{error}", truncated);
        setError(unknownErr);
      }
      console.error(err);
    } finally {
      setRerollLoading(prev => ({ ...prev, [part]: false }));
    }
  };

  const bindToVault = () => {
    if (!npc) return;
    const newChar: VaultCharacter = {
      ...npc,
      id: `npc-${Date.now()}`,
      timestamp: Date.now(),
      notes: "",
      world: world || (npc as any).world || (npc as any).plane || "",
      worldType: worldType || ""
    };
    setVault(prev => [newChar, ...prev]);
    setIsBound(true);
    setVaultExpanded(true);
    setShowReweavePulse(true);
    setTimeout(() => setIsBound(false), 2000);
  };

  const removeFromVault = (id: string) => {
    setVault(prev => prev.filter(c => c.id !== id));
  };

  const exportVault = () => {
    const exportData = {
      vault: vault.map(c => {
        const { plane, ...rest } = c as any;
        return {
          ...rest,
          world: c.world || plane || "",
          worldType: c.worldType || ""
        };
      }),
      relationships,
      lastGeneratedNPC: npc ? {
        ...npc,
        world: world || (npc as any).plane || "",
        worldType: worldType || "",
        portraitPrompt: npc.portraitPrompt
      } : null,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `npc-forge-export-${Date.now()}.json`;
    link.click();
  };

  const exportMarkdown = () => {
    if (!npc) return;
    
    const worldLabel = worldType === "MTG" ? "Plane of Origin" : worldType === "DND" ? "D&D Setting" : "World";
    const worldLine = world ? `**${worldLabel}:** ${world}` : "";
    
    // Replace the World/Plane line in profileMain if it exists, or add it
    let updatedProfileMain = npc.profileMain;
    if (world) {
      if (updatedProfileMain.includes("**World:**")) {
        updatedProfileMain = updatedProfileMain.replace(/\*\*World:\*\* .*/, worldLine);
      } else if (updatedProfileMain.includes("**Plane of Origin:**")) {
        updatedProfileMain = updatedProfileMain.replace(/\*\*Plane of Origin:\*\* .*/, worldLine);
      }
    }

    const content = `# ${npc.name}\n\n${updatedProfileMain}\n\n${npc.profileLore}\n\n## D&D 5E Stats\n- **Alignment:** ${npc.alignment}\n- **CR:** ${npc.cr} (${npc.crXp} XP)\n- **Sanity:** ${npc.san} (${npc.sanLabel})\n\n### Ability Scores\n- STR: ${npc.dndStats.STR}\n- DEX: ${npc.dndStats.DEX}\n- CON: ${npc.dndStats.CON}\n- INT: ${npc.dndStats.INT}\n- WIS: ${npc.dndStats.WIS}\n- CHA: ${npc.dndStats.CHA}\n\n### Portrait Prompt\n> ${npc.portraitPrompt}`;
    
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `npc-${npc.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.md`;
    link.click();
  };

  const importVault = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        
        // Handle both old format (array) and new format (object)
        if (Array.isArray(imported)) {
          setVault(prev => [...imported, ...prev]);
        } else if (imported && typeof imported === 'object') {
          if (imported.vault && Array.isArray(imported.vault)) {
            setVault(prev => [...imported.vault, ...prev]);
          }
          if (imported.relationships && Array.isArray(imported.relationships)) {
            setRelationships(prev => [...imported.relationships, ...prev]);
          }
        }
        
        setVaultExpanded(true);
      } catch (err) {
        setError("Failed to import vault.");
      }
    };
    reader.readAsText(file);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setPromptCopied(true);
    setTimeout(() => setPromptCopied(false), 2000);
  };

  // Utility: Perform copy with fallback
  const performCopy = async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        return successful;
      } catch (err) {
        document.body.removeChild(textArea);
        return false;
      }
    }
  };

  // Utility: Copy Full NPC
  const copyFullNPC = async (npc: NPCData) => {
    const stats = npc.dndStats;
    const s = npc.enemy_statblock;
    const world = npc.profileMain.match(/\*\*World:\*\* (.*)/)?.[1] || 
                  npc.profileMain.match(/\*\*Plane of Origin:\*\* (.*)/)?.[1] || "Unknown";
    const race = npc.type_line.split(' — ')[1] || npc.type_line;
    
    const text = `${npc.name} — ${race}, ${world}\n` +
                 `Alignment: ${npc.alignment}\n\n` +
                 `TEMPERAMENT\n${npc.voice.speakingStyle}\n\n` +
                 `ORIGIN\n${npc.profileLore}\n\n` +
                 `COMBAT ESSENCE\n` +
                 `STR ${stats.STR} | DEX ${stats.DEX} | CON ${stats.CON} | INT ${stats.INT} | WIS ${stats.WIS} | CHA ${stats.CHA}\n` +
                 `HP: ${s.hp_average} | AC: ${s.ac} | Speed: ${s.speed} | CR: ${npc.cr}\n\n` +
                 `VISAGE INSCRIPTION\n${npc.portraitPrompt}\n\n` +
                 `Generated by Planeswalker's NPC Forge`;
    
    const success = await performCopy(text);
    if (success) {
      setFullNpcCopied(true);
      setTimeout(() => setFullNpcCopied(false), 2000);
    }
    return success;
  };

  // Utility: Share NPC
  const shareNPC = async (npc: NPCData) => {
    const hash = encodeNPCForURL(npc);
    if (hash === "TOO_LARGE") {
      setError(t("errTooLarge") as string);
      return;
    }
    const url = window.location.origin + window.location.pathname + "#" + hash;
    const success = await performCopy(url);
    if (success) {
      setShareLinkCopied(true);
      setTimeout(() => setShareLinkCopied(false), 2000);
      window.location.hash = hash;
    }
  };

  // Utility: URL Encoding/Decoding
  const encodeNPCForURL = (npc: NPCData): string => {
    const { portraitDataUrl, ...dataToEncode } = npc as any;
    try {
      const jsonString = JSON.stringify(dataToEncode);
      const compressed = LZString.compressToEncodedURIComponent(jsonString);
      return compressed.length > 2000 ? "TOO_LARGE" : compressed;
    } catch (err) {
      return "";
    }
  };

  const decodeNPCFromURL = (hash: string): NPCData | null => {
    if (!hash || hash.length <= 1) return null;
    try {
      // Try JSON first
      const decoded = decodeURIComponent(hash.substring(1));
      return JSON.parse(decoded);
    } catch (err) {
      // Fallback: Try LZString decompression
      try {
        const decompressed = LZString.decompressFromEncodedURIComponent(hash.substring(1));
        return decompressed ? JSON.parse(decompressed) : null;
      } catch (lzErr) {
        console.error("Failed to decode NPC from URL", err);
        return null;
      }
    }
  };

  // Load NPC from URL on startup
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const decoded = decodeNPCFromURL(hash);
      if (decoded) {
        setNpc(decoded);
      }
    }
  }, []);

  const handleWeave = async () => {
    if (vault.length < 2 || (usageCount >= 5 && !byokKey)) return;
    setIsWeaving(true);
    setShowReweavePulse(false);
    setRelationshipError(null);
    try {
      const config = byokKey ? {
        provider: byokProvider,
        apiKey: byokKey,
        baseUrl: byokBaseUrl || undefined,
        model: byokModel || undefined
      } : undefined;
      const newRelationships = await generateRelationships(vault, language, config);
      if (newRelationships.length === 0) {
        setRelationshipError("No connections were found between these souls.");
      } else {
        setRelationships(newRelationships);
        if (!byokKey) {
          setUsageCount(prev => prev + 1);
        }
      }
    } catch (err: any) {
      console.error("Relationship Weaving Error:", err);
      const errorMessage = err.message || "The Blind Eternities are turbulent.";
      setRelationshipError(`Failed to weave the relationship web. ${errorMessage}`);
    } finally {
      setIsWeaving(false);
    }
  };

  const updateNotes = (id: string, notes: string) => {
    setVault(prev => prev.map(c => c.id === id ? { ...c, notes } : c));
  };

  const getSortedAndFilteredVault = () => {
    let filtered = [...vault];
    
    if (colorFilter.length > 0) {
      filtered = filtered.filter(char => {
        const charColors = char.mana_cost.match(/\{([^}]+)\}/g)?.map(m => m.slice(1, -1)) || [];
        // Map color IDs to MTG symbols
        const colorMap: Record<string, string> = {
          white: "W", blue: "U", black: "B", red: "R", green: "G", colorless: "C"
        };
        return colorFilter.some(f => charColors.includes(colorMap[f]));
      });
    }

    return filtered.sort((a, b) => {
      if (sortOrder === "date") return b.timestamp - a.timestamp;
      if (sortOrder === "name") return a.name.localeCompare(b.name);
      if (sortOrder === "cr") {
        const crValue = (cr: string) => {
          if (cr.includes('/')) {
            const [num, den] = cr.split('/').map(Number);
            return num / den;
          }
          return Number(cr);
        };
        return crValue(b.cr) - crValue(a.cr);
      }
      if (sortOrder === "color") return a.mana_cost.localeCompare(b.mana_cost);
      return 0;
    });
  };

  const getRelationshipCount = (name: string) => {
    return relationships.filter(r => {
      const resolveName = (n: string) => {
        if (n === name) return true;
        const match = n.match(/Soul Bound NPC (\d+)/i);
        if (match) {
          const index = parseInt(match[1]) - 1;
          return vault[index]?.name === name;
        }
        return false;
      };
      return resolveName(r.char_a) || resolveName(r.char_b);
    }).length;
  };

  const copyStatblockText = async (character: NPCData) => {
    const s = character.enemy_statblock;
    const stats = character.dndStats;
    const mod = (score: number) => {
      const m = Math.floor((score - 10) / 2);
      return m >= 0 ? `+${m}` : `${m}`;
    };

    let text = `${character.name}\n`;
    text += `${s.size} ${character.type_line.split(' — ')[1] || character.type_line}, ${character.alignment}\n`;
    text += `Armor Class ${s.ac} (${s.ac_source})\n`;
    text += `Hit Points ${s.hp_average} (${s.hp_formula})\n`;
    text += `Speed ${s.speed}\n`;
    text += `STR ${stats.STR}(${mod(stats.STR)}) DEX ${stats.DEX}(${mod(stats.DEX)}) CON ${stats.CON}(${mod(stats.CON)}) INT ${stats.INT}(${mod(stats.INT)}) WIS ${stats.WIS}(${mod(stats.WIS)}) CHA ${stats.CHA}(${mod(stats.CHA)})\n`;
    
    if (Object.keys(s.saving_throws).length > 0) {
      text += `Saving Throws ${Object.entries(s.saving_throws).map(([k, v]) => `${k} ${v}`).join(', ')}\n`;
    }
    if (Object.keys(s.skills).length > 0) {
      text += `Skills ${Object.entries(s.skills).map(([k, v]) => `${k} ${v}`).join(', ')}\n`;
    }
    if (s.damage_resistances.length > 0) text += `Damage Resistances ${s.damage_resistances.join(', ')}\n`;
    if (s.damage_immunities.length > 0) text += `Damage Immunities ${s.damage_immunities.join(', ')}\n`;
    if (s.condition_immunities.length > 0) text += `Condition Immunities ${s.condition_immunities.join(', ')}\n`;
    text += `Senses ${s.senses}\n`;
    text += `Languages ${s.languages}\n`;
    text += `Challenge ${character.cr} (${character.crXp.toLocaleString()} XP)\n\n`;

    s.special_traits.forEach(t => {
      text += `${t.name}. ${t.description}\n\n`;
    });

    text += `ACTIONS\n`;
    s.actions.forEach(a => {
      text += `${a.name}. ${a.type ? `${a.type}: ` : ''}${a.to_hit ? `${a.to_hit} to hit, ` : ''}${a.reach ? `reach ${a.reach}, ` : ''}${a.target ? `${a.target}. ` : ''}${a.damage ? `Hit: ${a.damage}. ` : ''}${a.description}\n\n`;
    });

    if (s.bonus_actions.length > 0) {
      text += `BONUS ACTIONS\n`;
      s.bonus_actions.forEach(a => {
        text += `${a.name}. ${a.description}\n\n`;
      });
    }

    if (s.reactions.length > 0) {
      text += `REACTIONS\n`;
      s.reactions.forEach(a => {
        text += `${a.name}. ${a.description}\n\n`;
      });
    }

    if (s.legendary_actions.length > 0) {
      text += `LEGENDARY ACTIONS\n`;
      text += `The creature can take 3 legendary actions, choosing from the options below. Only one legendary action option can be used at a time and only at the end of another creature's turn. The creature regains spent legendary actions at the start of its turn.\n\n`;
      s.legendary_actions.forEach(a => {
        text += `${a.name}${a.cost ? ` (Costs ${a.cost} Actions)` : ''}. ${a.description}\n\n`;
      });
    }

    if (s.lair_actions.length > 0) {
      text += `LAIR ACTIONS\n`;
      s.lair_actions.forEach(a => {
        text += `${a}\n\n`;
      });
    }
    
    const success = await performCopy(text);
    if (success) {
      setStatblockCopied(true);
      setTimeout(() => setStatblockCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-[680px] mx-auto px-4 py-12 relative">
      {/* Language Toggle - Top Level */}
      <div className="flex justify-end mb-4 no-print">
        <button 
          onClick={() => setLanguage(language === "en" ? "zhHant" : "en")}
          className="flex items-center gap-2 px-3 py-1.5 bg-mtg-gold/10 border border-mtg-gold/30 text-mtg-gold hover:bg-mtg-gold/20 hover:border-mtg-gold transition-all rounded-sm font-label text-xs uppercase tracking-widest shadow-lg"
        >
          <Globe className="w-3.5 h-3.5" />
          {language === "en" ? "繁體中文" : "English"}
        </button>
      </div>

      {/* Arcane Warnings Panel */}
      <AnimatePresence>
        {warningsVisible ? (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="warning-panel overflow-hidden"
          >
            <div className="relative flex items-center justify-center mb-6">
              <h2 className="font-heading text-xl text-[#c8860a] flex items-center gap-2" data-i18n="warningsTitle">
                <AlertTriangle className="w-5 h-5" />
                {t("warningsTitle")}
              </h2>
              <button onClick={() => setWarningsVisible(false)} className="absolute right-0 text-[#c8860a] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-8">
              <div className="flex gap-4">
                <Lock className="w-6 h-6 text-[#c8860a] shrink-0" />
                <div>
                  <h3 className="font-label text-sm text-[#c8860a] uppercase mb-1" data-i18n="privacyTitle">{t("privacyTitle")}</h3>
                  <p className="text-sm leading-relaxed" data-i18n="privacyText">{t("privacyText")}</p>
                </div>
              </div>
              
              <div className="ornamental-divider opacity-30"><span className="diamond">✦</span></div>

              <div className="flex gap-4">
                <Scroll className="w-6 h-6 text-[#c8860a] shrink-0" />
                <div>
                  <h3 className="font-label text-sm text-[#c8860a] uppercase mb-1" data-i18n="tomeTitle">{t("tomeTitle")}</h3>
                  <p className="text-sm leading-relaxed" data-i18n="tomeText">{t("tomeText")}</p>
                </div>
              </div>

              <div className="ornamental-divider opacity-30"><span className="diamond">✦</span></div>

              <div className="flex gap-4">
                <FlaskRound className="w-6 h-6 text-[#c8860a] shrink-0" />
                <div>
                  <h3 className="font-label text-sm text-[#c8860a] uppercase mb-1" data-i18n="vaultTitle">{t("vaultTitle")}</h3>
                  <p className="text-sm leading-relaxed" data-i18n="vaultText">{t("vaultText")}</p>
                </div>
              </div>

              <div className="ornamental-divider opacity-30"><span className="diamond">✦</span></div>

              <div className="flex gap-4">
                <Hourglass className="w-6 h-6 text-[#c8860a] shrink-0" />
                <div>
                  <h3 className="font-label text-sm text-[#c8860a] uppercase mb-1" data-i18n="rateLimitTitle">{t("rateLimitTitle")}</h3>
                  <p className="text-sm leading-relaxed" data-i18n="rateLimitText">{t("rateLimitText")}</p>
                </div>
              </div>

              <div className="ornamental-divider opacity-30"><span className="diamond">✦</span></div>

              <div className="flex gap-4">
                <FlaskRound className="w-6 h-6 text-[#c8860a] shrink-0" />
                <div>
                  <h3 className="font-label text-sm text-[#c8860a] uppercase mb-1" data-i18n="dndIntegrationTitle">{t("dndIntegrationTitle")}</h3>
                  <p className="text-sm leading-relaxed" data-i18n="dndIntegrationText">{t("dndIntegrationText")}</p>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <button 
            onClick={() => setWarningsVisible(true)}
            className="mb-8 text-[#c8860a] hover:text-white font-label text-xs uppercase tracking-widest flex items-center gap-2 no-print"
          >
            <AlertTriangle className="w-3 h-3" />
            <span data-i18n="warningsToggle">{t("warningsToggle")}</span>
          </button>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="text-center mb-12 relative no-print">
        <h1 className="font-heading text-xl sm:text-4xl md:text-5xl text-mtg-gold-light mb-4 tracking-widest flex items-center justify-center gap-2 px-2" data-i18n="title">
          <span className="shrink-0">✦</span>
          <span className="break-words max-w-full">{t("title")}</span>
          <span className="shrink-0">✦</span>
        </h1>
        <div className="ornamental-divider">
          <span className="diamond">✦</span>
        </div>
        <p className="font-label text-sm text-mtg-text-muted uppercase tracking-[0.2em]" data-i18n="subtitle">
          {t("subtitle")}
        </p>
        {!showInstructions && (
          <button 
            onClick={() => setShowInstructions(true)}
            className="absolute top-0 right-0 text-mtg-gold/40 hover:text-mtg-gold transition-colors p-2"
            title={t("instructionsTitle") as string}
          >
            <BookOpen className="w-5 h-5" />
          </button>
        )}
      </header>

      {/* Instructions Scroll */}
      <AnimatePresence>
        {showInstructions && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-8"
          >
            <div className="bg-[#1a1208] border-2 border-mtg-gold/30 rounded-sm p-6 relative shadow-2xl overflow-hidden">
              {/* Scroll Texture Overlay */}
              <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/parchment.png')]"></div>
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4 border-b border-mtg-gold/20 pb-2">
                  <h2 className="font-heading text-lg text-mtg-gold flex items-center gap-2 uppercase tracking-widest">
                    <BookOpen className="w-5 h-5" />
                    {t("instructionsTitle")}
                  </h2>
                  <button 
                    onClick={() => {
                      setShowInstructions(false);
                      localStorage.setItem("npc_forge_hide_instructions", "true");
                    }}
                    className="text-mtg-gold/60 hover:text-mtg-gold transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                  <p className="text-xs text-mtg-parchment/80 leading-relaxed font-label uppercase tracking-wider">{t("instructionsStep1")}</p>
                  <p className="text-xs text-mtg-parchment/80 leading-relaxed font-label uppercase tracking-wider">{t("instructionsStep2")}</p>
                  <p className="text-xs text-mtg-parchment/80 leading-relaxed font-label uppercase tracking-wider">{t("instructionsStep3")}</p>
                  <p className="text-xs text-mtg-parchment/80 leading-relaxed font-label uppercase tracking-wider">{t("instructionsStep4")}</p>
                  <p className="text-xs text-mtg-parchment/80 leading-relaxed font-label uppercase tracking-wider">{t("instructionsStep5")}</p>
                </div>

                <div className="mt-6 flex justify-center">
                  <button 
                    onClick={() => {
                      setShowInstructions(false);
                      localStorage.setItem("npc_forge_hide_instructions", "true");
                    }}
                    className="px-6 py-2 bg-mtg-gold/10 border border-mtg-gold/40 text-mtg-gold font-label text-[10px] uppercase tracking-widest hover:bg-mtg-gold/20 transition-all"
                  >
                    {t("closeInstructions")}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Character Vault */}
      <div className="vault-panel mb-8 no-print">
        <button 
          onClick={() => setVaultExpanded(!vaultExpanded)}
          className="w-full p-4 flex items-center justify-center relative font-heading text-lg text-mtg-gold-light hover:bg-mtg-gold/5 transition-colors"
        >
          <span className="flex items-center gap-2">
            <span className="desktop-only" data-i18n="vaultHeader">✦ {t("vaultHeader")} ✦</span>
            <span className="mobile-only text-sm" data-i18n="vaultHeaderMobile">✦ {t("vaultHeader")} ✦</span>
            {vault.length > 0 && <span className="font-label text-xs bg-mtg-gold/20 px-2 py-0.5 rounded-full desktop-only">{vault.length}</span>}
          </span>
          <div className="absolute right-4">
            {vaultExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </button>

        <AnimatePresence>
          {vaultExpanded && (
            <motion.div 
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              className="overflow-hidden border-t border-mtg-gold/20"
            >
              {/* Vault Tabs */}
              <div className="flex border-b border-mtg-gold/10 bg-black/20">
                <button 
                  onClick={() => setVaultTab("characters")}
                  className={`flex-1 py-2 px-4 font-label text-[10px] uppercase tracking-widest transition-all ${vaultTab === "characters" ? "text-mtg-gold bg-mtg-gold/10 border-b-2 border-mtg-gold" : "text-mtg-text-muted hover:text-mtg-gold-light"}`}
                  data-i18n="tabCharacters"
                >
                  {t("tabCharacters")} ({vault.length})
                </button>
                <button 
                  onClick={() => setVaultTab("relationships")}
                  className={`flex-1 py-2 px-4 font-label text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${vaultTab === "relationships" ? "text-mtg-gold bg-mtg-gold/10 border-b-2 border-mtg-gold" : "text-mtg-text-muted hover:text-mtg-gold-light"}`}
                  data-i18n="tabRelationships"
                >
                  <Share2 className="w-3 h-3" />
                  {t("tabRelationships")}
                </button>
              </div>

              <div className="p-4 space-y-4">
                {vaultTab === "characters" ? (
                  <>
                    {/* Filters & Sorting */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-mtg-gold/10">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setColorFilter([])}
                          className={`w-6 h-6 rounded-full border border-mtg-gold/30 text-[8px] flex items-center justify-center ${colorFilter.length === 0 ? "bg-mtg-gold text-black" : "text-mtg-gold hover:bg-mtg-gold/10"}`}
                          data-i18n="filterAll"
                        >
                          {t("filterAll")}
                        </button>
                        {["white", "blue", "black", "red", "green", "colorless"].map(c => (
                          <button
                            key={c}
                            onClick={() => {
                              setColorFilter(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);
                            }}
                            className={`w-6 h-6 rounded-full border border-mtg-gold/30 flex items-center justify-center transition-all ${colorFilter.includes(c) ? "scale-110 ring-1 ring-mtg-gold" : "opacity-50 hover:opacity-100"}`}
                            style={{ backgroundColor: COLOR_OPTIONS.find(o => o.id === c)?.color }}
                          >
                            <span className="text-[10px]">{COLOR_OPTIONS.find(o => o.id === c)?.symbol}</span>
                          </button>
                        ))}
                      </div>

                      <select 
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value as any)}
                        className="bg-black/40 border border-mtg-gold/30 text-mtg-gold font-label text-[10px] uppercase p-1 focus:outline-none"
                      >
                        <option value="date" data-i18n="sortDate">{t("sortDate")}</option>
                        <option value="name" data-i18n="sortName">{t("sortName")}</option>
                        <option value="cr" data-i18n="sortCr">{t("sortCr")}</option>
                        <option value="color" data-i18n="sortColor">{t("sortColor")}</option>
                      </select>
                    </div>

                    {vault.length === 0 ? (
                      <p className="text-center italic text-mtg-text-muted py-4" data-i18n="vaultEmpty">"{t("vaultEmpty")}"</p>
                    ) : (
                      getSortedAndFilteredVault().map(char => (
                        <div key={char.id} className="border border-mtg-gold/10 rounded-sm overflow-hidden">
                          <div 
                            onClick={() => setExpandedVaultId(expandedVaultId === char.id ? null : char.id)}
                            className="vault-row"
                          >
                            <div className="flex items-center gap-2 flex-grow overflow-hidden">
                              <span className="text-xs text-mtg-gold shrink-0">✦</span>
                              <div className="flex flex-col truncate">
                                <div className="flex items-center gap-2">
                                  <span className="font-label font-semibold text-mtg-parchment truncate">{char.name}</span>
                                  {char.legendary && <span className="text-[8px] bg-mtg-gold text-black px-1 rounded-sm font-bold shrink-0">LEG</span>}
                                  {relationships.length > 0 && (
                                    <span className="text-[8px] text-mtg-gold/60 flex items-center gap-1">
                                      🕸️ {getRelationshipCount(char.name)}
                                    </span>
                                  )}
                                </div>
                                {char.notes && <span className="text-[10px] text-mtg-text-muted truncate italic">{char.notes}</span>}
                              </div>
                              <div className="flex items-center gap-2 ml-auto mr-2 shrink-0">
                                <div className="scale-75 origin-right">
                                  <ManaCost cost={char.mana_cost} />
                                </div>
                                <span className="text-[10px] font-heading text-mtg-gold bg-black/40 px-1 border border-mtg-gold/20 rounded-sm">
                                  {char.power}/{char.toughness}
                                </span>
                              </div>
                            </div>
                            <button 
                              onClick={(e) => { e.stopPropagation(); removeFromVault(char.id); }}
                              className="text-mtg-text-muted hover:text-red-400 p-1"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          
                          <AnimatePresence>
                            {expandedVaultId === char.id && (
                              <motion.div 
                                initial={{ height: 0 }}
                                animate={{ height: "auto" }}
                                exit={{ height: 0 }}
                                className="bg-black/40 p-4 text-sm space-y-4 border-t border-mtg-gold/10"
                              >
                                <div className="markdown-body text-xs line-clamp-3">
                                  <Markdown>{char.profileMain}</Markdown>
                                </div>

                                {/* DM Notes Field */}
                                <div className="space-y-1">
                                  <label className="text-[8px] text-mtg-gold/40 uppercase flex items-center gap-1" data-i18n="dmNotes">
                                    📝 {t("dmNotes")}
                                  </label>
                                  <textarea 
                                    value={char.notes || ""}
                                    onChange={(e) => updateNotes(char.id, e.target.value)}
                                    placeholder={t("dmNotesPlaceholder") as string}
                                    data-i18n-placeholder="dmNotesPlaceholder"
                                    maxLength={280}
                                    className="w-full bg-black/40 border border-mtg-gold/20 p-2 text-xs text-mtg-parchment italic focus:outline-none focus:border-mtg-gold/50 transition-all resize-none h-16"
                                  />
                                </div>

                                {/* Vault MTG Stats Summary */}
                                <div className="flex items-center justify-between bg-black/20 p-2 border border-mtg-gold/10 rounded-sm">
                                  <div className="flex flex-col">
                                    <span className="text-[8px] text-mtg-gold/40 uppercase mb-1" data-i18n="typeLine">{t("typeLine")}</span>
                                    <span className="text-[10px] text-mtg-gold-light italic">{char.type_line}</span>
                                  </div>
                                  <div className="flex items-center gap-4">
                                    <div className="flex flex-col items-end">
                                      <span className="text-[8px] text-mtg-gold/40 uppercase mb-1" data-i18n="mana">{t("mana")}</span>
                                      <ManaCost cost={char.mana_cost} />
                                    </div>
                                    <div className="flex flex-col items-center bg-mtg-gold/10 px-2 py-1 border border-mtg-gold/20 rounded-sm">
                                      <span className="text-[8px] text-mtg-gold/40 uppercase mb-1" data-i18n="pt">{t("pt")}</span>
                                      <span className="text-xs font-heading text-mtg-parchment">{char.power}/{char.toughness}</span>
                                    </div>
                                  </div>
                                </div>
                                
                                {/* Vault Stat Block Summary */}
                                <div className="grid grid-cols-6 gap-1">
                                  {["STR", "DEX", "CON", "INT", "WIS", "CHA"].map((stat) => (
                                    <div key={stat} className="bg-black/40 border border-mtg-gold/10 p-1 text-center">
                                      <div className="text-[8px] text-mtg-gold/40 uppercase">{stat}</div>
                                      <div className="text-[10px] text-mtg-parchment font-bold">
                                        {char.dndStats[stat as keyof typeof char.dndStats]}
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                <div className="flex items-center justify-between text-[10px] text-mtg-text-muted uppercase tracking-wider">
                                  <span data-i18n="alignment">{t("alignment")}: {char.alignment}</span>
                                  <span data-i18n="cr">{t("cr")} {char.cr}</span>
                                  <span data-i18n="san">{t("san")} {char.san} ({char.sanLabel})</span>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ))
                    )}
                  </>
                ) : (
                  <div className="space-y-4">
                    {vault.length < 2 ? (
                      <p className="text-center italic text-mtg-text-muted py-8">"Add more characters to reveal connections..."</p>
                    ) : (
                      <>
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex flex-col">
                            <p className="text-[10px] text-mtg-text-muted uppercase tracking-widest">
                              {relationships.length > 0 ? "The web is woven." : "The threads are loose."}
                            </p>
                            {relationships.length > 0 && (
                              <button 
                                onClick={() => setShowRelationshipWeb(true)}
                                className="text-[10px] text-mtg-gold hover:text-mtg-gold-light underline flex items-center gap-1 mt-1"
                              >
                                <Share2 className="w-3 h-3" />
                                View Full Web
                              </button>
                            )}
                          </div>
                          <button 
                            onClick={handleWeave}
                            disabled={isWeaving}
                            className={`px-4 py-2 bg-mtg-gold text-black font-label text-[10px] uppercase font-bold rounded-sm transition-all flex items-center gap-2 ${showReweavePulse ? "animate-pulse ring-2 ring-mtg-gold-light" : ""} hover:bg-mtg-gold-light disabled:opacity-50`}
                          >
                            {isWeaving ? (
                              <>
                                <Loader2 className="w-3 h-3 animate-spin" />
                                ⏳ Weaving...
                              </>
                            ) : (
                              <>
                                {relationships.length > 0 ? <RefreshCw className="w-3 h-3" /> : "✦ Weave the Web"}
                                {relationships.length > 0 ? "Reweave" : ""}
                              </>
                            )}
                          </button>
                        </div>

                        {isWeaving && (
                          <div className="bg-black/20 border border-mtg-gold/10 p-8 text-center rounded-sm">
                            <Loader2 className="w-8 h-8 text-mtg-gold/40 mx-auto mb-4 animate-spin" />
                            <p className="text-xs text-mtg-gold-light animate-pulse" data-i18n="consultingEternities">{t("consultingEternities")}</p>
                          </div>
                        )}

                        {!isWeaving && relationshipError && (
                          <div className="bg-red-900/20 border border-red-500/30 p-8 text-center rounded-sm">
                            <AlertTriangle className="w-8 h-8 text-red-500/40 mx-auto mb-4" />
                            <p className="text-xs text-red-400 italic">{relationshipError}</p>
                          </div>
                        )}

                        {!isWeaving && !relationshipError && relationships.length === 0 && (
                          <div className="bg-black/20 border border-mtg-gold/10 p-8 text-center rounded-sm">
                            <Share2 className="w-8 h-8 text-mtg-gold/20 mx-auto mb-4" />
                            <p className="text-xs text-mtg-text-muted italic" data-i18n="weaveInstructions">"{t("weaveInstructions")}"</p>
                          </div>
                        )}

                        {!isWeaving && !relationshipError && relationships.length > 0 && (
                          <div className="space-y-3">
                            {[...relationships].sort((a, b) => {
                              const priority = (type: string) => {
                                if (type === "Enemy" || type === "Ideological Nemesis") return 0;
                                if (type === "Ally" || type === "Mentor-Student") return 1;
                                return 2;
                              };
                              return priority(a.relationship_type) - priority(b.relationship_type);
                            }).map((rel, idx) => {
                              const getBadgeColor = (type: string) => {
                                if (["Ally", "Business Partner"].includes(type)) return "bg-green-900/40 text-green-400 border-green-500/30";
                                if (["Rival", "Ideological Nemesis"].includes(type)) return "bg-red-900/40 text-red-400 border-red-500/30";
                                if (["Mentor-Student"].includes(type)) return "bg-blue-900/40 text-blue-400 border-blue-500/30";
                                if (["Family"].includes(type)) return "bg-yellow-900/40 text-yellow-400 border-yellow-500/30";
                                if (["Lover (past or present)", "Secret Admirer"].includes(type)) return "bg-pink-900/40 text-pink-400 border-pink-500/30";
                                if (["Enemy"].includes(type)) return "bg-red-950 text-red-600 border-red-800";
                                if (["Uneasy Truce"].includes(type)) return "bg-orange-900/40 text-orange-400 border-orange-500/30";
                                return "bg-stone-900 text-stone-400 border-stone-700";
                              };

                              return (
                                <div key={idx} className="bg-black/30 border border-mtg-gold/10 rounded-sm overflow-hidden">
                                  <div 
                                    onClick={() => setRelationshipExpandedId(relationshipExpandedId === `${idx}` ? null : `${idx}`)}
                                    className="p-3 cursor-pointer hover:bg-mtg-gold/5 transition-all"
                                  >
                                    <div className="flex items-center justify-between gap-2 mb-2">
                                      <div className="flex items-center gap-2 min-w-0 flex-1">
                                        <button 
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            const char = vault.find(c => c.name === rel.char_a) || 
                                                       (rel.char_a.match(/Soul Bound NPC (\d+)/i) ? vault[parseInt(rel.char_a.match(/Soul Bound NPC (\d+)/i)![1]) - 1] : null);
                                            if (char) {
                                              setVaultTab("characters");
                                              setExpandedVaultId(char.id);
                                            }
                                          }}
                                          className="text-xs font-bold text-mtg-parchment hover:text-mtg-gold transition-colors truncate"
                                        >
                                          {vault.find(c => c.name === rel.char_a)?.name || 
                                           (rel.char_a.match(/Soul Bound NPC (\d+)/i) ? vault[parseInt(rel.char_a.match(/Soul Bound NPC (\d+)/i)![1]) - 1]?.name : null) || 
                                           rel.char_a}
                                        </button>
                                        <span className="text-mtg-gold/40 text-xs">—</span>
                                        <div className={`px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-tighter shrink-0 ${getBadgeColor(rel.relationship_type)}`}>
                                          {rel.relationship_type}
                                        </div>
                                        <span className="text-mtg-gold/40 text-xs">—</span>
                                        <button 
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            const char = vault.find(c => c.name === rel.char_b) || 
                                                       (rel.char_b.match(/Soul Bound NPC (\d+)/i) ? vault[parseInt(rel.char_b.match(/Soul Bound NPC (\d+)/i)![1]) - 1] : null);
                                            if (char) {
                                              setVaultTab("characters");
                                              setExpandedVaultId(char.id);
                                            }
                                          }}
                                          className="text-xs font-bold text-mtg-parchment hover:text-mtg-gold transition-colors truncate"
                                        >
                                          {vault.find(c => c.name === rel.char_b)?.name || 
                                           (rel.char_b.match(/Soul Bound NPC (\d+)/i) ? vault[parseInt(rel.char_b.match(/Soul Bound NPC (\d+)/i)![1]) - 1]?.name : null) || 
                                           rel.char_b}
                                        </button>
                                      </div>
                                      <ChevronDown className={`w-4 h-4 text-mtg-gold/40 transition-transform ${relationshipExpandedId === `${idx}` ? "rotate-180" : ""}`} />
                                    </div>
                                    <p className="text-xs text-mtg-text-muted italic line-clamp-2 leading-relaxed">{rel.dynamic}</p>
                                  </div>

                                  <AnimatePresence>
                                    {relationshipExpandedId === `${idx}` && (
                                      <motion.div 
                                        initial={{ height: 0 }}
                                        animate={{ height: "auto" }}
                                        exit={{ height: 0 }}
                                        className="overflow-hidden bg-black/40 border-t border-mtg-gold/10"
                                      >
                                        <div className="p-4 space-y-4 text-xs">
                                          <p className="leading-relaxed"><span className="text-mtg-gold/60 uppercase font-bold mr-2 block mb-1" data-i18n="history">📜 {t("history")}:</span> <span className="text-mtg-parchment/80">{rel.history}</span></p>
                                          <div className="flex items-center gap-2">
                                            <span className="text-mtg-gold/60 uppercase font-bold mr-2" data-i18n="status">⚡ {t("status")}:</span>
                                            <span className="px-2 py-1 bg-mtg-gold/10 border border-mtg-gold/20 rounded-sm text-mtg-gold-light font-bold">{rel.current_status}</span>
                                          </div>
                                          <p className="leading-relaxed"><span className="text-mtg-gold/60 uppercase font-bold mr-2 block mb-1" data-i18n="dmNote">🎭 {t("dmNote")}:</span> <span className="text-mtg-parchment/80 italic">{rel.dm_hook}</span></p>
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                <div className="flex gap-4 pt-4 border-t border-mtg-gold/20">
                  <label className="flex-1 py-2 border border-mtg-gold text-mtg-gold font-label text-xs uppercase hover:bg-mtg-gold/10 transition-all flex items-center justify-center gap-2 cursor-pointer" data-i18n="importVault">
                    <Upload className="w-3 h-3" />
                    {t("importVault")}
                    <input type="file" accept=".json" onChange={importVault} className="hidden" />
                  </label>
                </div>

                <div className="pt-4 flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    id="includeVault" 
                    checked={includeVault} 
                    onChange={(e) => setIncludeVault(e.target.checked)}
                    className="accent-mtg-gold"
                  />
                  <label htmlFor="includeVault" className="font-label text-xs text-mtg-text-muted uppercase cursor-pointer" data-i18n="includeVaultContext">
                    {t("includeVaultContext")}
                  </label>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Usage & BYOK Panel */}
      <div className="bg-mtg-surface border-4 border-double border-mtg-gold rounded-sm p-6 mb-8 shadow-xl no-print">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FlaskRound className="w-5 h-5 text-mtg-gold" />
            <span className="font-label text-sm uppercase tracking-widest text-mtg-gold-light">
              {byokKey ? `${t("usingCustomKey")} (${byokProvider.toUpperCase()})` : `${t("freeGenerationsLeft")}: ${Math.max(0, 5 - usageCount)} / 5`}
            </span>
          </div>
          {byokKey && (
            <button 
              onClick={() => { 
                setByokKey(""); 
                setByokInput(""); 
                setByokProvider("gemini");
                setByokBaseUrl("");
                setByokModel("");
              }}
              className="text-[10px] font-label text-red-400 hover:text-red-300 uppercase underline"
            >
              {t("clearKey")}
            </button>
          )}
        </div>

        {(usageCount >= 5 || forceShowByok) && !byokKey && (
          <div className="space-y-4 border-t border-mtg-gold/20 pt-4">
            <p className="text-xs text-mtg-text leading-relaxed italic">
              {t("byokPrompt")}
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] text-mtg-gold uppercase font-bold mb-1">{t("providerLabel")}</label>
                <select 
                  value={byokProvider}
                  onChange={(e) => setByokProvider(e.target.value as any)}
                  className="w-full bg-black/40 border border-mtg-gold/40 p-2 text-xs text-mtg-parchment focus:outline-none focus:border-mtg-gold"
                >
                  <option value="gemini">Google Gemini</option>
                  <option value="openai">OpenAI / Compatible</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-mtg-gold uppercase font-bold mb-1">{t("modelLabel")}</label>
                <input 
                  type="text"
                  value={byokModel}
                  onChange={(e) => setByokModel(e.target.value)}
                  placeholder={t("modelPlaceholder") as string}
                  className="w-full bg-black/40 border border-mtg-gold/40 p-2 text-xs text-mtg-parchment focus:outline-none focus:border-mtg-gold"
                />
              </div>
            </div>

            {byokProvider === "openai" && (
              <div>
                <label className="block text-[10px] text-mtg-gold uppercase font-bold mb-1">{t("baseUrlLabel")}</label>
                <input 
                  type="text"
                  value={byokBaseUrl}
                  onChange={(e) => setByokBaseUrl(e.target.value)}
                  placeholder="https://api.openai.com/v1"
                  className="w-full bg-black/40 border border-mtg-gold/40 p-2 text-xs text-mtg-parchment focus:outline-none focus:border-mtg-gold"
                />
              </div>
            )}

            <div className="flex gap-2">
              <input 
                type="password"
                value={byokInput}
                onChange={(e) => setByokInput(e.target.value)}
                placeholder={t("byokPlaceholder") as string}
                className="flex-1 bg-black/40 border border-mtg-gold/40 p-2 text-xs text-mtg-parchment focus:outline-none focus:border-mtg-gold"
              />
              <button 
                onClick={() => setByokKey(byokInput)}
                disabled={!byokInput.trim()}
                className="px-4 py-2 bg-mtg-gold text-black font-label text-[10px] uppercase font-bold hover:bg-mtg-gold-light disabled:opacity-50"
              >
                {t("saveKey")}
              </button>
            </div>
            
            {byokProvider === "gemini" && (
              <a 
                href="https://aistudio.google.com/app/apikey" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[10px] text-mtg-gold hover:text-mtg-gold-light underline"
              >
                <Globe className="w-3 h-3" />
                {t("getKeyLink")} →
              </a>
            )}
          </div>
        )}
      </div>

      {/* Input Panel Tabs */}
      <div ref={formRef} className="bg-mtg-surface border-4 border-double border-mtg-gold rounded-sm overflow-hidden shadow-2xl mb-12 no-print">
        <div className="flex justify-center border-b border-mtg-gold/20 tabs-container">
          <button 
            onClick={() => setActiveTab("description")}
            className={`tab-button flex items-center gap-2 ${activeTab === "description" ? "active" : ""}`}
            data-i18n="tabDescription"
          >
            <Scroll className="w-4 h-4" />
            {t("tabDescription")}
          </button>
          <button 
            onClick={() => setActiveTab("lore")}
            className={`tab-button flex items-center gap-2 ${activeTab === "lore" ? "active" : ""}`}
            data-i18n="tabLore"
          >
            <BookOpen className="w-4 h-4" />
            {t("tabLore")}
          </button>
        </div>

        <div className="p-8 space-y-8">
          {activeTab === "description" ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              <div>
                <label className="block font-label text-sm font-semibold text-mtg-gold-light mb-4 tracking-wider uppercase text-center">
                  世界 / World
                </label>
                <select
                  value={world}
                  onChange={(e) => {
                    const val = e.target.value;
                    setWorld(val);
                    if (!val) {
                      setWorldType("");
                    } else {
                      const mtgWorlds = ["Ravnica", "Theros", "Strixhaven", "Lorwyn", "Zendikar", "Innistrad", "Kaladesh", "Amonkhet", "Ixalan", "Dominaria", "Kamigawa", "Eldraine", "Tarkir", "Phyrexia"];
                      setWorldType(mtgWorlds.includes(val) ? "MTG" : "DND");
                    }
                  }}
                  className="w-full bg-[#2e2418] border border-mtg-gold p-3 text-mtg-text font-body focus:outline-none focus:ring-1 focus:ring-mtg-gold-light transition-all appearance-none cursor-pointer"
                  style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%23d4a82a\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.5em' }}
                >
                  <option value="">隨機時空 / Random World</option>
                  <optgroup label="MTG 位面 / MTG Planes">
                    <option value="Ravnica">Ravnica</option>
                    <option value="Theros">Theros</option>
                    <option value="Strixhaven">Strixhaven</option>
                    <option value="Lorwyn">Lorwyn</option>
                    <option value="Zendikar">Zendikar</option>
                    <option value="Innistrad">Innistrad</option>
                    <option value="Kaladesh">Kaladesh</option>
                    <option value="Amonkhet">Amonkhet</option>
                    <option value="Ixalan">Ixalan</option>
                    <option value="Dominaria">Dominaria</option>
                    <option value="Kamigawa">Kamigawa</option>
                    <option value="Eldraine">Eldraine</option>
                    <option value="Tarkir">Tarkir</option>
                    <option value="Phyrexia">Phyrexia</option>
                  </optgroup>
                  <optgroup label="D&D 設定 / D&D Settings">
                    <option value="Faerûn (Forgotten Realms)">Faerûn (Forgotten Realms)</option>
                    <option value="Eberron">Eberron</option>
                    <option value="Ravenloft">Ravenloft</option>
                    <option value="Spelljammer">Spelljammer</option>
                    <option value="Planescape">Planescape</option>
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="block font-label text-sm font-semibold text-mtg-gold-light mb-4 tracking-wider uppercase text-center" data-i18n="loreScrollLabel">
                  {t("loreScrollLabel")}
                </label>
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={t("descriptionPlaceholder") as string}
                    data-i18n-placeholder="descriptionPlaceholder"
                    className="w-full h-32 bg-[#2e2418] border border-mtg-gold p-4 text-mtg-text font-body italic placeholder:text-mtg-text-muted/50 focus:outline-none focus:ring-1 focus:ring-mtg-gold-light transition-all resize-none"
                  />
              </div>

              <div>
                <label className="block font-label text-sm font-semibold text-mtg-gold-light mb-4 tracking-wider uppercase text-center" data-i18n="colorIdentityLabel">
                  {t("colorIdentityLabel")}
                </label>
                <div className="flex flex-wrap gap-4 justify-center">
                  {COLOR_OPTIONS.map((color) => {
                    const isSelected = selectedColors.includes(color.id);
                    const isMulticolor = selectedColors.length >= 2;
                    return (
                      <button
                        key={color.id}
                        onClick={() => toggleColor(color.id)}
                        className={`
                          w-11 h-11 rounded-full flex items-center justify-center text-xl transition-all duration-300
                          ${isSelected ? 'opacity-100 scale-110' : 'opacity-40 hover:opacity-60'}
                        `}
                        style={{ 
                          backgroundColor: color.color,
                          boxShadow: isSelected 
                            ? `0 0 0 2px var(--color-mtg-gold-light), 0 0 12px ${isMulticolor ? 'var(--color-gold-accent)' : color.color}80` 
                            : 'none'
                        }}
                        title={color.label}
                      >
                        {color.symbol}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading || !input.trim() || cooldown > 0 || (usageCount >= 5 && !byokKey)}
                className="w-full h-[52px] font-heading text-lg text-white bg-gradient-to-r from-mtg-gold to-mtg-gold-light border border-mtg-gold-light shadow-lg hover:bg-gradient-to-l hover:shadow-mtg-gold/40 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all uppercase tracking-widest no-print"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span data-i18n="loadingSteps">{(t("loadingSteps") as string[])[loadingStep]}</span>
                  </span>
                ) : cooldown > 0 ? (
                  <span className="flex items-center justify-center gap-2">
                    <Clock className="w-5 h-5" />
                    <span data-i18n="manaRecharging">{t("manaRecharging")} ({cooldown}s)</span>
                  </span>
                ) : (
                  <span data-i18n="forgeButton">✦ {t("forgeButton")} ✦</span>
                )}
              </button>

              {error && (
                <motion.p 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center text-orange-400 font-label italic text-sm mt-4 bg-orange-400/10 p-3 border border-orange-400/20 rounded-sm"
                >
                  {error}
                </motion.p>
              )}
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              <div>
                <label className="block font-label text-sm font-semibold text-mtg-gold-light mb-4 tracking-wider uppercase text-center" data-i18n="loreScrollLabel">
                  {t("loreScrollLabel")}
                </label>
                <textarea
                  value={loreInput}
                  onChange={(e) => setLoreInput(e.target.value)}
                  placeholder={t("lorePlaceholder") as string}
                  data-i18n-placeholder="lorePlaceholder"
                  className="w-full h-32 bg-[#2e2418] border border-mtg-gold p-4 text-mtg-text font-body italic placeholder:text-mtg-text-muted/50 focus:outline-none focus:ring-1 focus:ring-mtg-gold-light transition-all resize-none"
                />
              </div>

              <div className="space-y-4">
                <label className="block font-label text-sm font-semibold text-mtg-gold-light mb-2 tracking-wider uppercase text-center" data-i18n="summonManuscript">
                  {t("summonManuscript")}
                </label>
                
                {uploadedFile ? (
                  <div className="file-banner">
                    <div className="flex items-center gap-3">
                      <FileText className="w-6 h-6 text-mtg-gold" />
                      <div>
                        <p className="font-label text-sm text-mtg-gold" data-i18n="boundToForge">✦ {uploadedFile.name} — {t("boundToForge")} ✦</p>
                        <p className="text-xs text-mtg-text-muted" data-i18n="wordsExtracted">{uploadedFile.wordCount} {t("wordsExtracted")}</p>
                      </div>
                    </div>
                    <button onClick={() => setUploadedFile(null)} className="text-mtg-gold hover:text-white">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="upload-zone group"
                  >
                    <div className="desktop-only">
                      <span className="upload-icon group-hover:scale-110 transition-transform">📜</span>
                      <p className="font-label italic text-mtg-gold-light mb-1" data-i18n="dropManuscript">{t("dropManuscript")}</p>
                      <p className="font-badge text-[10px] text-mtg-gold/60 uppercase tracking-widest" data-i18n="supportedFormats">
                        {t("supportedFormats")}
                      </p>
                    </div>
                    <div className="mobile-only">
                      <button className="w-full py-3 border border-mtg-gold text-mtg-gold font-label text-sm uppercase flex items-center justify-center gap-2" data-i18n="uploadManuscript">
                        📜 {t("uploadManuscript")}
                      </button>
                    </div>
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      className="hidden" 
                      accept=".txt,.md,.pdf,.docx,.rtf,.csv,.json"
                    />
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Loading State */}
      <AnimatePresence>
        {loading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-12"
          >
            <div className="relative w-24 h-24 mb-6">
              <svg className="arcane-spinner w-full h-full text-mtg-gold-light" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="10 5" />
                <circle cx="50" cy="50" r="35" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
                <path d="M50 5 L55 15 L45 15 Z" fill="currentColor" />
                <path d="M50 95 L55 85 L45 85 Z" fill="currentColor" />
                <path d="M5 50 L15 55 L15 45 Z" fill="currentColor" />
                <path d="M95 50 L85 55 L85 45 Z" fill="currentColor" />
              </svg>
            </div>
            <p className="font-label italic text-mtg-gold-light tracking-widest">{t("forgeBurns")}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Output Section */}
      <AnimatePresence>
        {npc && !loading && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <NPCResultCard
              npc={npc}
              t={t}
              promptCopied={promptCopied}
              fullNpcCopied={fullNpcCopied}
              statblockCopied={statblockCopied}
              shareLinkCopied={shareLinkCopied}
              copyToClipboard={copyToClipboard}
              copyFullNPC={copyFullNPC}
              copyStatblockText={copyStatblockText}
              shareNPC={shareNPC}
              statsExpanded={statsExpanded}
              setStatsExpanded={setStatsExpanded}
              enemyStatblockExpanded={enemyStatblockExpanded}
              setEnemyStatblockExpanded={setEnemyStatblockExpanded}
              abilitiesExpanded={abilitiesExpanded}
              setAbilitiesExpanded={setAbilitiesExpanded}
              itemsExpanded={itemsExpanded}
              setItemsExpanded={setItemsExpanded}
              voiceExpanded={voiceExpanded}
              setVoiceExpanded={setVoiceExpanded}
              hooksExpanded={hooksExpanded}
              setHooksExpanded={setHooksExpanded}
              bindToVault={bindToVault}
              isBound={isBound}
              exportVault={exportVault}
              exportMarkdown={exportMarkdown}
              handleExportPDF={handleExportPDF}
              onReroll={handleReroll}
              rerollLoading={rerollLoading}
              canReroll={!!byokKey || usageCount < 5}
              applyMtgStyle={applyMtgStyle}
              setApplyMtgStyle={setApplyMtgStyle}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* History Section */}
      <AnimatePresence>
        {history.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-12 mb-12"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading text-xl text-mtg-gold uppercase tracking-widest">
                📜 {t("historyTitle")}
              </h2>
              <button
                onClick={() => {
                  if (confirm(t("clearHistoryConfirm") as string)) {
                    clearHistory();
                    setHistory([]);
                  }
                }}
                className="text-[10px] text-mtg-gold/60 hover:text-mtg-gold uppercase tracking-widest transition-colors"
              >
                {t("clearHistory")}
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-mtg-gold/20 scrollbar-track-transparent">
              {history.map((item) => (
                <div key={item.id} className="flex-none w-64 bg-black/40 border border-mtg-gold/20 p-4 rounded-sm relative group">
                  <button
                    onClick={() => removeHistoryItem(item.id)}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-mtg-gold/50 hover:text-red-500 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <h3 className="font-heading text-mtg-parchment truncate mb-1">{item.name}</h3>
                  <p className="font-label text-[10px] text-mtg-gold/60 uppercase truncate mb-3">
                    {item.type_line.split(' — ')[0] || "Unknown"}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-mtg-text-muted">
                      {new Date(item.timestamp).toLocaleDateString([], { month: '2-digit', day: '2-digit' })} {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <button
                      onClick={() => {
                        setNpc(item);
                        formRef.current?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="text-[10px] px-2 py-1 bg-mtg-gold/20 border border-mtg-gold/40 text-mtg-gold hover:bg-mtg-gold/30 rounded-sm transition-all"
                    >
                      {t("load")}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sample Section */}
      <AnimatePresence>
        {!npc && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-20 space-y-8"
          >
            <div className="text-center">
              <h2 className="font-heading text-2xl text-mtg-gold uppercase tracking-widest mb-2">
                {t("sampleOutput")}
              </h2>
              <p className="text-mtg-parchment/60 italic text-sm max-w-lg mx-auto mb-4">
                {t("sampleSubtitle")}
              </p>
              <div className="w-24 h-1 bg-mtg-gold mx-auto opacity-30"></div>
            </div>

            <NPCResultCard
              npc={sampleToUse}
              t={t}
              isSample={true}
              promptCopied={promptCopied}
              fullNpcCopied={fullNpcCopied}
              statblockCopied={statblockCopied}
              shareLinkCopied={shareLinkCopied}
              copyToClipboard={copyToClipboard}
              copyFullNPC={copyFullNPC}
              copyStatblockText={copyStatblockText}
              shareNPC={shareNPC}
              statsExpanded={statsExpanded}
              setStatsExpanded={setStatsExpanded}
              enemyStatblockExpanded={enemyStatblockExpanded}
              setEnemyStatblockExpanded={setEnemyStatblockExpanded}
              abilitiesExpanded={abilitiesExpanded}
              setAbilitiesExpanded={setAbilitiesExpanded}
              itemsExpanded={itemsExpanded}
              setItemsExpanded={setItemsExpanded}
              voiceExpanded={voiceExpanded}
              setVoiceExpanded={setVoiceExpanded}
              hooksExpanded={hooksExpanded}
              setHooksExpanded={setHooksExpanded}
              applyMtgStyle={applyMtgStyle}
              setApplyMtgStyle={setApplyMtgStyle}
              generateOwnButton={
                <button 
                  onClick={scrollToForm}
                  className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-mtg-gold to-mtg-gold-light text-black font-heading uppercase tracking-widest hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all rounded-sm"
                >
                  {t("generateOwn")}
                </button>
              }
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Support Section */}
      <section className="mt-20 py-12 px-6 bg-mtg-gold/5 border border-mtg-gold/20 rounded-sm text-center relative overflow-hidden no-print">
        <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/parchment.png')]"></div>
        <div className="relative z-10">
          <Heart className="w-10 h-10 text-mtg-gold mx-auto mb-4 animate-pulse" />
          <h2 className="font-heading text-2xl text-mtg-gold mb-2 uppercase tracking-widest" data-i18n="supportTitle">
            {t("supportTitle")}
          </h2>
          <p className="text-sm text-mtg-parchment/80 max-w-md mx-auto mb-8 leading-relaxed" data-i18n="supportText">
            {t("supportText")}
          </p>
          <button 
            onClick={() => setShowSupportModal(true)}
            className="px-8 py-3 bg-mtg-gold text-black font-heading uppercase tracking-widest hover:bg-mtg-gold-light transition-all rounded-sm shadow-lg"
            data-i18n="supportButton"
          >
            {t("supportButton")}
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-20 py-8 border-t border-mtg-gold/10 text-center no-print">
        <div className="ornamental-divider mb-4">
          <span className="diamond">✦</span>
        </div>
        <p className="font-label text-xs text-mtg-text-muted uppercase tracking-widest mb-2" data-i18n="footerCopyright">
          {t("footerCopyright")}
        </p>
        <p className="font-serif text-[11px] text-mtg-gold/60 italic mb-4 tracking-wide" data-i18n="footerCredits">
          {t("footerCredits")}
        </p>
        <div className="max-w-[500px] mx-auto">
          <p className="text-[10px] text-mtg-text-muted/60 leading-relaxed italic" data-i18n="disclaimer">
            {t("disclaimer")}
          </p>
        </div>
      </footer>
      {/* Relationship Web Modal */}
      <AnimatePresence>
        {showRelationshipWeb && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-stone-950/95 backdrop-blur-md flex flex-col p-4 md:p-8"
          >
            <div className="max-w-6xl mx-auto w-full flex flex-col h-full">
              <div className="flex items-center justify-between mb-8 border-b border-mtg-gold/20 pb-4">
                <div>
                  <h2 className="text-2xl font-heading text-mtg-gold flex items-center gap-3">
                    <Share2 className="w-6 h-6" />
                    {t("weaveOfSouls")}
                  </h2>
                  <p className="text-xs text-mtg-text-muted italic mt-1">
                    {t("weaveQuote")}
                  </p>
                </div>
                <button 
                  onClick={() => setShowRelationshipWeb(false)}
                  className="p-2 text-mtg-text-muted hover:text-mtg-gold transition-colors"
                >
                  <X className="w-8 h-8" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {relationships.map((rel, idx) => {
                    const getBadgeColor = (type: string) => {
                      if (["Ally", "Business Partner"].includes(type)) return "bg-green-900/40 text-green-400 border-green-500/30";
                      if (["Rival", "Ideological Nemesis"].includes(type)) return "bg-red-900/40 text-red-400 border-red-500/30";
                      if (["Mentor-Student"].includes(type)) return "bg-blue-900/40 text-blue-400 border-blue-500/30";
                      if (["Family"].includes(type)) return "bg-yellow-900/40 text-yellow-400 border-yellow-500/30";
                      if (["Lover (past or present)", "Secret Admirer"].includes(type)) return "bg-pink-900/40 text-pink-400 border-pink-500/30";
                      if (["Enemy"].includes(type)) return "bg-red-950 text-red-600 border-red-800";
                      if (["Uneasy Truce"].includes(type)) return "bg-orange-900/40 text-orange-400 border-orange-500/30";
                      return "bg-stone-900 text-stone-400 border-stone-700";
                    };

                    const charA = vault.find(c => c.name === rel.char_a);
                    const charB = vault.find(c => c.name === rel.char_b);

                    return (
                      <motion.div 
                        key={idx}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="bg-black/40 border border-mtg-gold/20 rounded-lg p-6 hover:border-mtg-gold/40 transition-all group"
                      >
                        <div className="flex flex-col gap-4">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <div className="flex flex-col min-w-0">
                                <span className="text-xs text-mtg-gold/60 uppercase font-label tracking-tighter">{t("characterA")}</span>
                                <span className="text-lg font-heading text-mtg-parchment truncate">{rel.char_a}</span>
                              </div>
                              <div className="flex flex-col items-center px-4">
                                <div className={`px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-widest ${getBadgeColor(rel.relationship_type)}`}>
                                  {rel.relationship_type}
                                </div>
                                <div className="h-px w-12 bg-mtg-gold/20 mt-2"></div>
                              </div>
                              <div className="flex flex-col min-w-0 items-end text-right">
                                <span className="text-xs text-mtg-gold/60 uppercase font-label tracking-tighter">{t("characterB")}</span>
                                <span className="text-lg font-heading text-mtg-parchment truncate">{rel.char_b}</span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-4 pt-4 border-t border-mtg-gold/10">
                            <div>
                              <h4 className="text-[10px] text-mtg-gold uppercase font-bold tracking-widest mb-1 flex items-center gap-2">
                                <FlaskRound className="w-3 h-3" />
                                {t("theDynamic")}
                              </h4>
                              <p className="text-sm text-mtg-parchment italic leading-relaxed">
                                {rel.dynamic}
                              </p>
                            </div>

                            <div>
                              <h4 className="text-[10px] text-mtg-gold uppercase font-bold tracking-widest mb-1 flex items-center gap-2">
                                <Scroll className="w-3 h-3" />
                                {t("sharedHistory")}
                              </h4>
                              <p className="text-sm text-mtg-text-muted leading-relaxed">
                                {rel.history}
                              </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className="text-[10px] text-mtg-gold uppercase font-bold tracking-widest mb-1 flex items-center gap-2">
                                  <Clock className="w-3 h-3" />
                                  {t("status")}
                                </h4>
                                <span className="text-xs text-mtg-parchment bg-black/40 px-2 py-1 rounded border border-mtg-gold/10">
                                  {rel.current_status}
                                </span>
                              </div>
                              <div>
                                <h4 className="text-[10px] text-mtg-gold uppercase font-bold tracking-widest mb-1 flex items-center gap-2">
                                  <AlertTriangle className="w-3 h-3" />
                                  {t("dmHook")}
                                </h4>
                                <p className="text-xs text-mtg-text-muted italic">
                                  {rel.dm_hook}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-mtg-gold/20 flex justify-center">
                <button 
                  onClick={() => setShowRelationshipWeb(false)}
                  className="px-8 py-3 bg-mtg-gold text-black font-heading uppercase tracking-widest hover:bg-mtg-gold-light transition-all rounded-sm shadow-lg"
                >
                  {t("returnToForge")}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Fixed Support Button */}
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowSupportModal(true)}
        className="fixed bottom-6 right-6 z-[100] bg-[#1a1208] border-2 border-mtg-gold text-mtg-gold px-4 py-3 rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.2)] hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] transition-all flex items-center gap-2 font-heading uppercase tracking-widest text-sm no-print"
      >
        <span>{t("supportButton")}</span>
      </motion.button>

      {/* Support Modal */}
      <AnimatePresence>
        {showSupportModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setShowSupportModal(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-[#1a1208] border-2 border-mtg-gold rounded-sm p-8 max-w-5xl w-full relative shadow-2xl overflow-y-auto max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setShowSupportModal(false)}
                className="absolute top-4 right-4 text-mtg-gold/60 hover:text-mtg-gold transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="text-center mb-10">
                <h2 className="font-heading text-3xl text-mtg-gold mb-2 uppercase tracking-[0.2em]">
                  {t("supportModalTitle")}
                </h2>
                <p className="text-mtg-gold/60 italic font-serif">
                  {t("supportModalSubtitle")}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Card 1: Ko-fi */}
                <motion.div 
                  whileHover={{ y: -5, boxShadow: "0 0 25px rgba(212,175,55,0.15)" }}
                  className="bg-black/40 border border-mtg-gold/20 rounded-lg p-6 flex flex-col items-center text-center group transition-all"
                >
                  <div className="text-2xl mb-2">{(t("kofiLabel") as string).split(' ')[0]}</div>
                  <h3 className="font-heading text-mtg-gold text-lg mb-1 uppercase tracking-wider">
                    {t("kofiLabel")}
                  </h3>
                  <p className="text-xs text-mtg-text-muted mb-6 italic">
                    {t("kofiDesc")}
                  </p>
                  
                  <div className="flex-1 flex items-center justify-center mb-6">
                    <div className="w-32 h-32 rounded-full bg-mtg-gold/5 flex items-center justify-center border border-mtg-gold/10 group-hover:border-mtg-gold/30 transition-colors">
                      <Heart className="w-12 h-12 text-mtg-gold/40 group-hover:text-mtg-gold/80 transition-colors" />
                    </div>
                  </div>

                  <a 
                    href="https://ko-fi.com/fairylam0328" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full py-3 bg-mtg-gold/10 hover:bg-mtg-gold/20 border border-mtg-gold/30 text-mtg-gold rounded-sm font-heading uppercase tracking-widest text-xs transition-all"
                  >
                    Support on Ko-fi
                  </a>
                </motion.div>

                {/* Card 2: PayMe */}
                <motion.div 
                  whileHover={{ y: -5, boxShadow: "0 0 25px rgba(212,175,55,0.15)" }}
                  className="bg-black/40 border border-mtg-gold/20 rounded-lg p-6 flex flex-col items-center text-center group transition-all"
                >
                  <div className="text-2xl mb-2">🥈</div>
                  <h3 className="font-heading text-mtg-gold text-lg mb-1 uppercase tracking-wider">
                    {t("paymeLabel")}
                  </h3>
                  <p className="text-xs text-mtg-text-muted mb-6 italic">
                    {t("paymeDesc")}
                  </p>
                  
                  <div className="bg-white p-2 rounded-lg shadow-inner mb-4 group-hover:shadow-[0_0_15px_rgba(255,255,255,0.2)] transition-all">
                    <img 
                      src={PAYMENT_QR.PAYME} 
                      alt="PayMe QR" 
                      className="w-32 h-32 object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  
                  <p className="text-[10px] text-mtg-gold/60 uppercase font-bold tracking-widest mt-auto">
                    {t("paymeScan")}
                  </p>
                </motion.div>

                {/* Card 3: FPS */}
                <motion.div 
                  whileHover={{ y: -5, boxShadow: "0 0 25px rgba(212,175,55,0.15)" }}
                  className="bg-black/40 border border-mtg-gold/20 rounded-lg p-6 flex flex-col items-center text-center group transition-all"
                >
                  <div className="text-2xl mb-2">🥇</div>
                  <h3 className="font-heading text-mtg-gold text-lg mb-1 uppercase tracking-wider">
                    {t("fpsLabel")}
                  </h3>
                  <p className="text-xs text-mtg-text-muted mb-6 italic">
                    {t("fpsDesc")}
                  </p>
                  
                  <div className="bg-white p-2 rounded-lg shadow-inner mb-4 group-hover:shadow-[0_0_15px_rgba(255,255,255,0.2)] transition-all">
                    <img 
                      src={PAYMENT_QR.MOX} 
                      alt="FPS QR" 
                      className="w-32 h-32 object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  
                  <p className="text-[10px] text-mtg-gold/60 uppercase font-bold tracking-widest mt-auto">
                    {t("fpsScan")}
                  </p>
                </motion.div>
              </div>

              <div className="mt-12 pt-6 border-t border-mtg-gold/10 text-center">
                <p className="text-xs text-mtg-text-muted italic leading-relaxed max-w-2xl mx-auto">
                  {t("supportFooter")}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
