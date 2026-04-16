import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Copy, 
  Check, 
  ChevronUp, 
  ChevronDown,
  UserPlus,
  Download,
  FileText,
  RefreshCw,
  Loader2,
  Share2
} from "lucide-react";
import Markdown from "react-markdown";
import { NPCData } from "../services/ai";

interface NPCResultCardProps {
  npc: NPCData;
  t: (key: any) => any;
  isSample?: boolean;
  promptCopied: boolean;
  fullNpcCopied: boolean;
  statblockCopied: boolean;
  shareLinkCopied: boolean;
  copyToClipboard: (text: string) => void;
  copyFullNPC: (npc: NPCData) => void;
  copyStatblockText: (npc: NPCData) => void;
  shareNPC: (npc: NPCData) => void;
  statsExpanded: boolean;
  setStatsExpanded: (val: boolean) => void;
  enemyStatblockExpanded: boolean;
  setEnemyStatblockExpanded: (val: boolean) => void;
  abilitiesExpanded: boolean;
  setAbilitiesExpanded: (val: boolean) => void;
  itemsExpanded: boolean;
  setItemsExpanded: (val: boolean) => void;
  voiceExpanded: boolean;
  setVoiceExpanded: (val: boolean) => void;
  hooksExpanded: boolean;
  setHooksExpanded: (val: boolean) => void;
  bindToVault?: () => void;
  isBound?: boolean;
  exportVault?: () => void;
  exportMarkdown?: () => void;
  handleExportPDF?: () => void;
  generateOwnButton?: React.ReactNode;
  onReroll?: (part: 'personality' | 'backstory' | 'statblock') => void;
  rerollLoading?: { personality: boolean; backstory: boolean; statblock: boolean };
  canReroll?: boolean;
  applyMtgStyle: boolean;
  setApplyMtgStyle: (val: boolean) => void;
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

export const NPCResultCard: React.FC<NPCResultCardProps> = ({
  npc,
  t,
  isSample = false,
  promptCopied,
  fullNpcCopied,
  statblockCopied,
  shareLinkCopied,
  copyToClipboard,
  copyFullNPC,
  copyStatblockText,
  shareNPC,
  statsExpanded,
  setStatsExpanded,
  enemyStatblockExpanded,
  setEnemyStatblockExpanded,
  abilitiesExpanded,
  setAbilitiesExpanded,
  itemsExpanded,
  setItemsExpanded,
  voiceExpanded,
  setVoiceExpanded,
  hooksExpanded,
  setHooksExpanded,
  bindToVault,
  isBound,
  exportVault,
  exportMarkdown,
  handleExportPDF,
  generateOwnButton,
  onReroll,
  rerollLoading,
  canReroll = true,
  applyMtgStyle,
  setApplyMtgStyle
}) => {
  const RerollButton = ({ part }: { part: 'personality' | 'backstory' | 'statblock' }) => {
    if (isSample || !onReroll || !rerollLoading) return null;
    const isLoading = rerollLoading[part];
    
    return (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onReroll(part);
        }}
        disabled={isLoading || !canReroll}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-mtg-gold/20 border border-mtg-gold/50 text-mtg-gold hover:bg-mtg-gold/30 transition-all rounded-sm font-label text-[10px] uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed no-print shadow-lg backdrop-blur-sm"
        title={t("reroll")}
      >
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <RefreshCw className="w-3.5 h-3.5" />
        )}
        <span className="font-bold">{isLoading ? t("rerolling") : t("reroll")}</span>
      </button>
    );
  };

  return (
    <div className="space-y-12 print-content">
      {/* NPC Card */}
      <div className="parchment-container overflow-hidden npc-card-print relative">
        {isSample && (
          <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-mtg-gold text-black px-4 py-1 font-label text-[10px] uppercase font-bold tracking-widest z-20 rounded-b-sm shadow-lg no-print">
            {t("sampleLabel")}
          </div>
        )}
        
        <span className="corner-ornament top-2 left-2">❧</span>
        <span className="corner-ornament top-2 right-2">❧</span>
        <span className="corner-ornament bottom-2 left-2">❧</span>
        <span className="corner-ornament bottom-2 right-2">❧</span>

        <div className="flex flex-col gap-8">
          {/* Action Buttons */}
          <div className="flex justify-end gap-2 mb-4 no-print">
            <button 
              onClick={() => copyFullNPC(npc)}
              className="flex items-center gap-2 px-3 py-1.5 bg-mtg-gold/20 border border-mtg-gold/40 text-mtg-gold hover:bg-mtg-gold/30 transition-all rounded-sm font-label text-[10px] uppercase tracking-widest"
            >
              {promptCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {promptCopied ? t("copied") : t("copyAll")}
            </button>
            <button 
              onClick={() => shareNPC(npc)}
              className="flex items-center gap-2 px-3 py-1.5 bg-mtg-gold/20 border border-mtg-gold/40 text-mtg-gold hover:bg-mtg-gold/30 transition-all rounded-sm font-label text-[10px] uppercase tracking-widest"
            >
              {shareLinkCopied ? <Check className="w-3 h-3" /> : <Share2 className="w-3 h-3" />}
              {shareLinkCopied ? t("linkCopied") : t("shareLink")}
            </button>
          </div>

          {/* Portrait Prompt Section */}
          <div className="w-full max-w-[500px] mx-auto bg-black/40 border-2 border-mtg-gold p-6 rounded-sm shadow-2xl relative prompt-box-print">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading text-lg text-mtg-gold-light uppercase tracking-widest flex items-center gap-2">
                {t("portraitPromptTitle")}
              </h3>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyMtgStyle}
                    onChange={(e) => setApplyMtgStyle(e.target.checked)}
                    className="w-4 h-4 accent-mtg-gold"
                  />
                  <span className="font-label text-[10px] text-mtg-gold uppercase tracking-widest">
                    {t("applyMtgStyle")}
                  </span>
                </label>
                <button 
                  onClick={() => {
                    if (!npc.portraitPrompt) return;
                    let finalPrompt = npc.portraitPrompt;
                    if (applyMtgStyle) {
                      const world = npc.profileMain.match(/\*\*World:\*\* (.*)/)?.[1] || 
                                    npc.profileMain.match(/\*\*Plane of Origin:\*\* (.*)/)?.[1] || "";
                      
                      let envKeyword = "";
                      const w = world.toLowerCase();
                      if (w.includes("ravnica")) envKeyword = "urban gothic architecture, cobblestone, guild insignia ambient glow, ";
                      else if (w.includes("innistrad")) envKeyword = "gothic horror atmosphere, moonlit, dark mist, decaying architecture, ";
                      else if (w.includes("zendikar")) envKeyword = "ancient floating ruins, overgrown stone, adventurous warm lighting, ";
                      else if (w.includes("phyrexia")) envKeyword = "biomechanical horror, oil-slicked metal, sickly green glow, corruption, ";
                      else if (w.includes("eldraine")) envKeyword = "storybook fairy tale, enchanted forest, soft golden magic light, ";
                      
                      const styleSuffix = ` ${envKeyword}Fantasy oil painting illustration in the style of Magic: The Gathering card art. Dramatic cinematic lighting with rich atmospheric depth. Highly detailed character portrait, painterly brushwork, vivid saturated colors with deep shadows. The composition fills the frame dynamically — character slightly off-center, environment visible in background. Epic fantasy mood. Professional concept art quality. No card border, no text, no frame, illustration only.`;
                      finalPrompt += styleSuffix;
                    }
                    copyToClipboard(finalPrompt);
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 bg-mtg-gold/20 border border-mtg-gold/40 text-mtg-gold hover:bg-mtg-gold/30 transition-all rounded-sm font-label text-[10px] uppercase tracking-widest"
                >
                  {promptCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {promptCopied ? t("promptCopied") : t("copyPromptButton")}
                </button>
              </div>
            </div>
            
            <div className="bg-black/60 border border-mtg-gold/20 p-4 rounded-sm mb-4">
              <p className="font-body text-sm text-mtg-parchment leading-relaxed italic select-all">
                {(() => {
                  if (!applyMtgStyle) return npc.portraitPrompt;
                  
                  const world = npc.profileMain.match(/\*\*World:\*\* (.*)/)?.[1] || 
                                npc.profileMain.match(/\*\*Plane of Origin:\*\* (.*)/)?.[1] || "";
                  
                  let envKeyword = "";
                  const w = world.toLowerCase();
                  if (w.includes("ravnica")) envKeyword = "urban gothic architecture, cobblestone, guild insignia ambient glow, ";
                  else if (w.includes("innistrad")) envKeyword = "gothic horror atmosphere, moonlit, dark mist, decaying architecture, ";
                  else if (w.includes("zendikar")) envKeyword = "ancient floating ruins, overgrown stone, adventurous warm lighting, ";
                  else if (w.includes("phyrexia")) envKeyword = "biomechanical horror, oil-slicked metal, sickly green glow, corruption, ";
                  else if (w.includes("eldraine")) envKeyword = "storybook fairy tale, enchanted forest, soft golden magic light, ";
                  
                  const styleSuffix = ` ${envKeyword}Fantasy oil painting illustration in the style of Magic: The Gathering card art. Dramatic cinematic lighting with rich atmospheric depth. Highly detailed character portrait, painterly brushwork, vivid saturated colors with deep shadows. The composition fills the frame dynamically — character slightly off-center, environment visible in background. Epic fantasy mood. Professional concept art quality. No card border, no text, no frame, illustration only.`;
                  
                  return `${npc.portraitPrompt}${styleSuffix}`;
                })()}
              </p>
            </div>
            
            <p className="font-label text-[10px] text-mtg-text-muted text-center italic">
              {t("copyPromptHint")}
            </p>
          </div>

          {/* Profile Details */}
          <div className="prose prose-invert max-w-none">
            {/* MTG Card Stats Header */}
            <div className="mtg-card-header mb-8 p-5 border-2 border-mtg-gold bg-black/40 rounded-sm relative shadow-[inset_0_0_30px_rgba(0,0,0,0.7)] overflow-hidden">
              {npc.legendary && (
                <div className="absolute -top-0 left-0 px-3 py-1 bg-gradient-to-r from-mtg-gold to-mtg-gold-light text-black font-heading text-[10px] uppercase tracking-[0.2em] shadow-lg border-b border-r border-mtg-gold-light z-10">
                  ✦ {t("legendary")}
                </div>
              )}
              
              <div className="flex justify-between items-start gap-4 mb-2 mt-2">
                <h2 className="font-heading text-2xl text-mtg-parchment tracking-tight leading-tight">
                  {npc.name}
                </h2>
                <ManaCost cost={npc.mana_cost} />
              </div>
              
              <div className="font-label text-sm text-mtg-gold-light border-t border-mtg-gold/30 pt-2 mb-8 italic tracking-wide">
                {npc.type_line}
              </div>

              <div className="absolute bottom-3 right-3 flex items-center gap-3 bg-black/80 border border-mtg-gold/40 px-4 py-1.5 rounded-sm shadow-2xl">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs opacity-70">⚔️</span>
                  <span className="font-heading text-2xl text-mtg-parchment leading-none">{npc.power}</span>
                </div>
                <span className="text-mtg-gold/40 font-bold text-xl">/</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs opacity-70">🛡️</span>
                  <span className="font-heading text-2xl text-mtg-parchment leading-none">{npc.toughness}</span>
                </div>
              </div>
            </div>

            <div className="markdown-body relative group min-h-[40px]">
              {!isSample && (
                <div className="absolute -top-2 -right-2 z-20">
                  <RerollButton part="personality" />
                </div>
              )}
              <Markdown>{npc.profileMain}</Markdown>
            </div>

            {/* D&D 5E Stat Block Section */}
            <div className="mt-8 mb-8 border border-mtg-gold/30 rounded-sm overflow-hidden bg-black/20 relative group">
              <div className="absolute top-2 right-2 z-20 no-print">
                <button 
                  onClick={() => copyStatblockText(npc)}
                  className="flex items-center gap-2 px-2 py-1 bg-mtg-gold/20 border border-mtg-gold/40 text-mtg-gold hover:bg-mtg-gold/30 transition-all rounded-sm font-label text-[9px] uppercase tracking-widest"
                >
                  {statblockCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {statblockCopied ? t("copied") : t("copyStatblock")}
                </button>
              </div>
              {!isSample && statsExpanded && (
                <div className="absolute top-2 right-10 z-20">
                  <RerollButton part="statblock" />
                </div>
              )}
              <button 
                onClick={() => setStatsExpanded(!statsExpanded)}
                className="w-full p-3 flex items-center justify-between font-heading text-sm text-mtg-gold-light bg-mtg-gold/5 hover:bg-mtg-gold/10 transition-colors border-b border-mtg-gold/20"
              >
                <span className="flex items-center gap-2">
                  ⚔️ {t("dndStatBlock")}
                </span>
                {statsExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              
              <AnimatePresence>
                {statsExpanded && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-6 space-y-6">
                      {/* Alignment & CR */}
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <span className="font-label text-[10px] text-mtg-gold/60 uppercase tracking-widest">{t("alignment")}:</span>
                          <span className="px-2 py-0.5 bg-mtg-gold/10 border border-mtg-gold/30 text-mtg-gold text-[10px] uppercase font-bold tracking-wider rounded-sm">
                            {npc.alignment}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-label text-[10px] text-mtg-gold/60 uppercase tracking-widest">{t("challenge")}:</span>
                          <span className="text-mtg-parchment font-bold text-xs">
                            CR {npc.cr} <span className="text-mtg-text-muted font-normal">({npc.crXp.toLocaleString()} XP)</span>
                          </span>
                        </div>
                      </div>

                      {/* Ability Scores Grid */}
                      <div className="grid grid-cols-3 gap-3">
                        {["STR", "DEX", "CON", "INT", "WIS", "CHA"].map((stat) => {
                          const score = npc.dndStats[stat as keyof typeof npc.dndStats];
                          const mod = Math.floor((score - 10) / 2);
                          const modStr = mod >= 0 ? `+${mod}` : `${mod}`;
                          return (
                            <div key={stat} className="bg-black/40 border border-mtg-gold/20 p-2 text-center rounded-sm">
                              <div className="font-label text-[10px] text-mtg-gold/60 uppercase mb-1">{stat}</div>
                              <div className="font-heading text-lg text-mtg-parchment leading-none mb-1">{score}</div>
                              <div className="font-body text-[10px] text-mtg-text-muted">({modStr})</div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Sanity Stat */}
                      <div className="pt-4 border-t border-mtg-gold/10">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">🧠</span>
                            <span className="font-label text-xs text-mtg-gold/80 uppercase tracking-widest">{t("sanityLabel")}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-heading text-lg text-mtg-parchment mr-2">{npc.san}</span>
                            <span className="font-label text-[10px] text-mtg-gold uppercase tracking-widest px-2 py-0.5 bg-mtg-gold/10 border border-mtg-gold/20 rounded-full">
                              {npc.sanLabel}
                            </span>
                          </div>
                        </div>
                        <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden border border-mtg-gold/10">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${(npc.san / 20) * 100}%` }}
                            className="h-full bg-gradient-to-r from-mtg-gold/40 to-mtg-gold"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="markdown-body relative group min-h-[40px]">
              {!isSample && (
                <div className="absolute -top-2 -right-2 z-20">
                  <RerollButton part="backstory" />
                </div>
              )}
              <Markdown>{npc.profileLore}</Markdown>
            </div>

            {/* Enemy Statblock Section */}
            <div className="mt-8 border border-mtg-gold/30 rounded-sm overflow-hidden bg-[#fdf1dc] text-[#2e2418] stat-block-print">
              <button 
                onClick={() => setEnemyStatblockExpanded(!enemyStatblockExpanded)}
                className="w-full p-3 flex items-center justify-between font-heading text-sm text-white bg-[#7a200d] hover:bg-[#8b2a15] transition-colors border-b-2 border-[#c8860a]"
              >
                <span className="flex items-center gap-2">
                  🐉 {t("enemyStatblock")}
                </span>
                {enemyStatblockExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              
              <AnimatePresence>
                {enemyStatblockExpanded && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-6 font-serif">
                      {/* Header */}
                      <div className="mb-2">
                        <h3 className="text-2xl font-bold text-[#7a200d] uppercase leading-tight">{npc.name}</h3>
                        <p className="italic text-sm">{npc.enemy_statblock.size} {npc.type_line.split(' — ')[1] || npc.type_line}, {npc.alignment}</p>
                      </div>
                      
                      <div className="h-1 bg-[#7a200d] my-2" />
                      
                      {/* Defences */}
                      <div className="space-y-1 text-sm">
                        <p><strong className="text-[#7a200d]">{t("armorClass")}</strong> {npc.enemy_statblock.ac} ({npc.enemy_statblock.ac_source})</p>
                        <p><strong className="text-[#7a200d]">{t("hitPoints")}</strong> {npc.enemy_statblock.hp_average} ({npc.enemy_statblock.hp_formula})</p>
                        <p><strong className="text-[#7a200d]">{t("speed")}</strong> {npc.enemy_statblock.speed}</p>
                      </div>
                      
                      <div className="h-1 bg-[#7a200d] my-2" />
                      
                      {/* Ability Scores */}
                      <div className="grid grid-cols-6 gap-2 text-center py-1">
                        {["STR", "DEX", "CON", "INT", "WIS", "CHA"].map(s => {
                          const score = npc.dndStats[s as keyof typeof npc.dndStats];
                          const mod = Math.floor((score - 10) / 2);
                          return (
                            <div key={s}>
                              <div className="font-bold text-[#7a200d]">{s}</div>
                              <div className="text-sm">{score} ({mod >= 0 ? `+${mod}` : mod})</div>
                            </div>
                          );
                        })}
                      </div>
                      
                      <div className="h-1 bg-[#7a200d] my-2" />
                      
                      {/* Stats */}
                      <div className="space-y-1 text-sm">
                        {Object.keys(npc.enemy_statblock.saving_throws).length > 0 && (
                          <p><strong className="text-[#7a200d]">{t("savingThrows")}</strong> {Object.entries(npc.enemy_statblock.saving_throws).map(([k, v]) => `${k} ${v}`).join(', ')}</p>
                        )}
                        {Object.keys(npc.enemy_statblock.skills).length > 0 && (
                          <p><strong className="text-[#7a200d]">{t("skills")}</strong> {Object.entries(npc.enemy_statblock.skills).map(([k, v]) => `${k} ${v}`).join(', ')}</p>
                        )}
                        {npc.enemy_statblock.damage_resistances.length > 0 && (
                          <p><strong className="text-[#7a200d]">{t("damageResistances")}</strong> {npc.enemy_statblock.damage_resistances.join(', ')}</p>
                        )}
                        {npc.enemy_statblock.damage_immunities.length > 0 && (
                          <p><strong className="text-[#7a200d]">{t("damageImmunities")}</strong> {npc.enemy_statblock.damage_immunities.join(', ')}</p>
                        )}
                        {npc.enemy_statblock.condition_immunities.length > 0 && (
                          <p><strong className="text-[#7a200d]">{t("conditionImmunities")}</strong> {npc.enemy_statblock.condition_immunities.join(', ')}</p>
                        )}
                        <p><strong className="text-[#7a200d]">{t("senses")}</strong> {npc.enemy_statblock.senses}</p>
                        <p><strong className="text-[#7a200d]">{t("languages")}</strong> {npc.enemy_statblock.languages}</p>
                        <p><strong className="text-[#7a200d]">{t("challenge")}</strong> {npc.cr} ({npc.crXp.toLocaleString()} XP)</p>
                      </div>
                      
                      <div className="h-1 bg-[#7a200d] my-2" />
                      
                      {/* Special Traits */}
                      <div className="space-y-3 text-sm mt-4">
                        {npc.enemy_statblock.special_traits.map((t, i) => (
                          <p key={i}><strong><em>{t.name}.</em></strong> {t.description}</p>
                        ))}
                      </div>
                      
                      {/* Actions */}
                      <div className="mt-4">
                        <h4 className="text-xl border-b border-[#7a200d] text-[#7a200d] font-bold mb-2 uppercase">{t("actions")}</h4>
                        <div className="space-y-3 text-sm">
                          {npc.enemy_statblock.actions.map((a, i) => (
                            <p key={i}>
                              <strong><em>{a.name}.</em></strong> {a.type && <span className="italic">{a.type}: </span>}
                              {a.to_hit && <span>{a.to_hit} {t("toHit")}, </span>}
                              {a.reach && <span>{t("reach")} {a.reach}, </span>}
                              {a.target && <span>{a.target}. </span>}
                              {a.damage && <span><em>{t("hit")}:</em> {a.damage}. </span>}
                              {a.description}
                            </p>
                          ))}
                        </div>
                      </div>

                      {/* Bonus Actions */}
                      {npc.enemy_statblock.bonus_actions.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-xl border-b border-[#7a200d] text-[#7a200d] font-bold mb-2 uppercase">{t("bonusActions")}</h4>
                          <div className="space-y-3 text-sm">
                            {npc.enemy_statblock.bonus_actions.map((a, i) => (
                              <p key={i}><strong><em>{a.name}.</em></strong> {a.description}</p>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Reactions */}
                      {npc.enemy_statblock.reactions.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-xl border-b border-[#7a200d] text-[#7a200d] font-bold mb-2 uppercase">{t("reactions")}</h4>
                          <div className="space-y-3 text-sm">
                            {npc.enemy_statblock.reactions.map((a, i) => (
                              <p key={i}><strong><em>{a.name}.</em></strong> {a.description}</p>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Legendary Actions */}
                      {npc.enemy_statblock.legendary_actions.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-xl border-b border-[#7a200d] text-[#7a200d] font-bold mb-2 uppercase">{t("legendaryActions")}</h4>
                          <p className="text-sm mb-2">{t("legendaryActionsDesc")}</p>
                          <div className="space-y-3 text-sm ml-2">
                            {npc.enemy_statblock.legendary_actions.map((a, i) => (
                              <p key={i}><strong><em>{a.name}{a.cost ? ` (Costs ${a.cost} Actions)` : ''}.</em></strong> {a.description}</p>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Lair Actions */}
                      {npc.enemy_statblock.lair_actions.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-xl border-b border-[#7a200d] text-[#7a200d] font-bold mb-2 uppercase">{t("lairActions")}</h4>
                          <div className="space-y-3 text-sm">
                            {npc.enemy_statblock.lair_actions.map((a, i) => (
                              <p key={i}>{a}</p>
                            ))}
                          </div>
                        </div>
                      )}

                      <button 
                        onClick={() => copyStatblockText(npc)}
                        className="mt-8 w-full py-2 border border-[#7a200d] text-[#7a200d] font-heading text-xs uppercase hover:bg-[#7a200d]/10 transition-all flex items-center justify-center gap-2 no-print"
                      >
                        {promptCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {t("copyStatblock")}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* MTG Ability Mapping Section */}
            <div className="mt-8 border border-mtg-gold/30 rounded-sm overflow-hidden bg-black/20">
              <button 
                onClick={() => setAbilitiesExpanded(!abilitiesExpanded)}
                className="w-full p-3 flex items-center justify-between font-heading text-sm text-mtg-gold-light bg-mtg-gold/5 hover:bg-mtg-gold/10 transition-colors border-b border-mtg-gold/20"
              >
                <span className="flex items-center gap-2">
                  ✨ {t("mtgAbilities")}
                </span>
                {abilitiesExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <AnimatePresence>
                {abilitiesExpanded && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="p-6 space-y-4">
                      {npc.mtgAbilities.map((ability, idx) => (
                        <div key={idx} className="bg-black/40 border border-mtg-gold/10 p-4 rounded-sm">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-heading text-mtg-parchment text-sm">{ability.dndName}</h4>
                            <span className="text-[10px] text-mtg-gold/60 uppercase tracking-widest bg-mtg-gold/5 px-2 py-0.5 border border-mtg-gold/20 rounded-full">
                              {ability.mtgKeyword}
                            </span>
                          </div>
                          <p className="text-xs text-mtg-text leading-relaxed mb-2 italic">{ability.mechanic}</p>
                          <div className="text-[10px] text-mtg-gold/40 uppercase tracking-[0.2em]">{t("recharge")}: {ability.recharge}</div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Signature Items Section */}
            <div className="mt-4 border border-mtg-gold/30 rounded-sm overflow-hidden bg-black/20">
              <button 
                onClick={() => setItemsExpanded(!itemsExpanded)}
                className="w-full p-3 flex items-center justify-between font-heading text-sm text-mtg-gold-light bg-mtg-gold/5 hover:bg-mtg-gold/10 transition-colors border-b border-mtg-gold/20"
              >
                <span className="flex items-center gap-2">
                  🎒 {t("signatureItems")}
                </span>
                {itemsExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <AnimatePresence>
                {itemsExpanded && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="p-6 space-y-4">
                      {npc.signatureItems.map((item, idx) => (
                        <div key={idx} className="bg-black/40 border border-mtg-gold/10 p-4 rounded-sm">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-heading text-mtg-parchment text-sm">{item.name}</h4>
                            <span className="text-[10px] text-mtg-gold/60 uppercase tracking-widest">{item.rarity} {item.type}</span>
                          </div>
                          <p className="text-xs text-mtg-text leading-relaxed mb-3">{item.description}</p>
                          <div className="p-2 bg-mtg-gold/5 border-l-2 border-mtg-gold text-[10px] text-mtg-text-muted italic">
                            {t("dmNote")}: {item.dmNote}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Voice & Mannerisms Section */}
            <div className="mt-4 border border-mtg-gold/30 rounded-sm overflow-hidden bg-black/20">
              <button 
                onClick={() => setVoiceExpanded(!voiceExpanded)}
                className="w-full p-3 flex items-center justify-between font-heading text-sm text-mtg-gold-light bg-mtg-gold/5 hover:bg-mtg-gold/10 transition-colors border-b border-mtg-gold/20"
              >
                <span className="flex items-center gap-2">
                  🗣️ {t("voiceMannerisms")}
                </span>
                {voiceExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <AnimatePresence>
                {voiceExpanded && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="p-6 space-y-6">
                      <div>
                        <h4 className="font-label text-[10px] text-mtg-gold/60 uppercase tracking-widest mb-2">{t("speakingStyle")}</h4>
                        <p className="text-sm text-mtg-text italic">"{npc.voice.speakingStyle}"</p>
                      </div>
                      <div>
                        <h4 className="font-label text-[10px] text-mtg-gold/60 uppercase tracking-widest mb-2">{t("catchphrases")}</h4>
                        <div className="space-y-2">
                          {npc.voice.catchphrases.map((phrase, idx) => (
                            <p key={idx} className="text-sm text-mtg-parchment font-body italic">"{phrase}"</p>
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-label text-[10px] text-mtg-gold/60 uppercase tracking-widest mb-2">{t("theTell")}</h4>
                          <p className="text-xs text-mtg-text-muted">{npc.voice.tell}</p>
                        </div>
                        <div>
                          <h4 className="font-label text-[10px] text-mtg-gold/60 uppercase tracking-widest mb-2">{t("roleplayingTip")}</h4>
                          <p className="text-xs text-mtg-text-muted">{npc.voice.roleplayingTip}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quest Hooks Section */}
            <div className="mt-4 border border-mtg-gold/30 rounded-sm overflow-hidden bg-black/20">
              <button 
                onClick={() => setHooksExpanded(!hooksExpanded)}
                className="w-full p-3 flex items-center justify-between font-heading text-sm text-mtg-gold-light bg-mtg-gold/5 hover:bg-mtg-gold/10 transition-colors border-b border-mtg-gold/20"
              >
                <span className="flex items-center gap-2">
                  🗺️ {t("questHooks")}
                </span>
                {hooksExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <AnimatePresence>
                {hooksExpanded && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="p-6 space-y-4">
                      {npc.questHooks.map((hook, idx) => (
                        <div key={idx} className="bg-black/40 border border-mtg-gold/10 p-4 rounded-sm">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs">
                              {hook.type === "Aid" ? "🤝" : hook.type === "Commission" ? "📜" : "⚔️"}
                            </span>
                            <h4 className="font-label text-[10px] text-mtg-gold uppercase tracking-[0.2em]">{hook.type}</h4>
                          </div>
                          <p className="text-xs text-mtg-text leading-relaxed">{hook.hook}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      {!isSample ? (
        <div className="flex flex-wrap justify-center gap-4 no-print">
          <button 
            onClick={bindToVault}
            disabled={isBound}
            className="flex items-center gap-2 px-8 py-3 border-2 border-mtg-gold text-mtg-gold font-heading uppercase tracking-widest hover:bg-mtg-gold/10 transition-all disabled:opacity-50"
          >
            {isBound ? (
              <>
                <Check className="w-5 h-5" />
                <span>✓ {t("bound")}</span>
              </>
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                <span>✦ {t("bindToVault")} ✦</span>
              </>
            )}
          </button>

          <button 
            onClick={exportVault}
            className="flex items-center gap-2 px-8 py-3 border-2 border-mtg-gold/40 text-mtg-gold/80 font-heading uppercase tracking-widest hover:bg-mtg-gold/10 transition-all"
          >
            <Download className="w-5 h-5" />
            <span>{t("exportVault")}</span>
          </button>

          <button 
            onClick={exportMarkdown}
            className="flex items-center gap-2 px-8 py-3 border-2 border-mtg-gold/40 text-mtg-gold/80 font-heading uppercase tracking-widest hover:bg-mtg-gold/10 transition-all"
          >
            <FileText className="w-5 h-5" />
            <span>{t("exportMarkdown")}</span>
          </button>

          <button 
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-8 py-3 border-2 border-mtg-gold/40 text-mtg-gold/80 font-heading uppercase tracking-widest hover:bg-mtg-gold/10 transition-all"
          >
            <Download className="w-5 h-5" />
            <span>{t("exportPDF")}</span>
          </button>
        </div>
      ) : (
        <div className="flex justify-center no-print">
          {generateOwnButton}
        </div>
      )}
    </div>
  );
};
