import { useContext, useState } from "react";
import { observer } from "mobx-react-lite";

import { FileContext } from "App";
import { Bitburner } from "bitburner.types";

interface AchievementEntry {
    id: string;
    name: string;
    description: string;
    category: string;
}

const ALL_EXPLOITS: { id: Bitburner.Exploit; label: string; desc: string }[] = [
    { id: Bitburner.Exploit.N00dles, label: "N00dles", desc: "Eat noodles at the Noodle Bar" },
    { id: Bitburner.Exploit.Bypass, label: "Bypass", desc: "Pass document to ns.bypass()" },
    { id: Bitburner.Exploit.PrototypeTampering, label: "PrototypeTampering", desc: "Tamper with Number.prototype.toExponential" },
    { id: Bitburner.Exploit.Unclickable, label: "Unclickable", desc: "Click the hidden unclickable element" },
    { id: Bitburner.Exploit.UndocumentedFunctionCall, label: "UndocumentedFunctionCall", desc: "Call ns.exploit()" },
    { id: Bitburner.Exploit.TimeCompression, label: "TimeCompression", desc: "Compress setTimeout / game time" },
    { id: Bitburner.Exploit.RealityAlteration, label: "RealityAlteration", desc: "Alter reality via ns.alterReality()" },
    { id: Bitburner.Exploit.EditSaveFile, label: "EditSaveFile", desc: "Modify and re-import a save file" },
    { id: Bitburner.Exploit.YoureNotMeantToAccessThis, label: "YoureNotMeantToAccessThis", desc: "Access the Dev Menu" },
    { id: Bitburner.Exploit.TrueRecursion, label: "TrueRecursion", desc: "Beat Bitburner inside Bitburner" },
    { id: Bitburner.Exploit.INeedARainbow, label: "INeedARainbow", desc: "Guess the rainbow string via ns.rainbow()" },
];

const KNOWN_ACHIEVEMENTS: AchievementEntry[] = [
    // Factions (7)
    { id: "CYBERSEC", name: "CyberSec", description: "Join CyberSec.", category: "Factions" },
    { id: "NITESEC", name: "avmnite-02h", description: "Join NiteSec.", category: "Factions" },
    { id: "THE_BLACK_HAND", name: "I.I.I.I", description: "Join The Black Hand.", category: "Factions" },
    { id: "BITRUNNERS", name: "run4theh111z", description: "Join the BitRunners.", category: "Factions" },
    { id: "DAEDALUS", name: "fl1ght.exe", description: "Join Daedalus.", category: "Factions" },
    { id: "THE_COVENANT", name: "The Covenant", description: "Join The Covenant.", category: "Factions" },
    { id: "ILLUMINATI", name: "Illuminati", description: "Join the Illuminati.", category: "Factions" },

    // Programs (6)
    { id: "BRUTESSH.EXE", name: "BruteSSH.exe", description: "Acquire BruteSSH.exe", category: "Programs" },
    { id: "FTPCRACK.EXE", name: "FTPCrack.exe", description: "Acquire FTPCrack.exe", category: "Programs" },
    { id: "RELAYSMTP.EXE", name: "relaySMTP.exe", description: "Acquire relaySMTP.exe", category: "Programs" },
    { id: "HTTPWORM.EXE", name: "HTTPWorm.exe", description: "Acquire HTTPWorm.exe", category: "Programs" },
    { id: "SQLINJECT.EXE", name: "SQLInject.exe", description: "Acquire SQLInject.exe", category: "Programs" },
    { id: "FORMULAS.EXE", name: "Formulas.exe", description: "Acquire Formulas.exe", category: "Programs" },

    // Source Files (15)
    { id: "SF1.1", name: "Source Genesis", description: "Acquire SF1.1", category: "Source Files" },
    { id: "SF2.1", name: "Rise of the Underworld", description: "Acquire SF2.1", category: "Source Files" },
    { id: "SF3.1", name: "Corporatocracy", description: "Acquire SF3.1", category: "Source Files" },
    { id: "SF4.1", name: "The Singularity", description: "Acquire SF4.1", category: "Source Files" },
    { id: "SF5.1", name: "Artificial Intelligence", description: "Acquire SF5.1", category: "Source Files" },
    { id: "SF6.1", name: "Bladeburners", description: "Acquire SF6.1", category: "Source Files" },
    { id: "SF7.1", name: "Bladeburners 2079", description: "Acquire SF7.1", category: "Source Files" },
    { id: "SF8.1", name: "Ghost of Wall Street", description: "Acquire SF8.1", category: "Source Files" },
    { id: "SF9.1", name: "Hacktocracy", description: "Acquire SF9.1", category: "Source Files" },
    { id: "SF10.1", name: "Digital Carbon", description: "Acquire SF10.1", category: "Source Files" },
    { id: "SF11.1", name: "The Big Crash", description: "Acquire SF11.1", category: "Source Files" },
    { id: "SF12.1", name: "The Recursion", description: "Acquire SF12.1", category: "Source Files" },
    { id: "SF13.1", name: "They're lunatics", description: "Acquire SF13.1", category: "Source Files" },
    { id: "SF14.1", name: "IPvGO Subnet Takeover", description: "Acquire SF14.1", category: "Source Files" },
    { id: "SF15.1", name: "The Secrets of the Dark Net", description: "Acquire SF15.1", category: "Source Files" },

    // Core & Progression (31)
    { id: "MONEY_1Q", name: "Here comes the money!", description: "Have $1Q (not $1q) on your home computer.", category: "Progression" },
    { id: "MONEY_M1B", name: "Massive debt", description: "Be $1b in debt.", category: "Progression" },
    { id: "INSTALL_1", name: "I never asked for this", description: "Install your first augmentation.", category: "Progression" },
    { id: "INSTALL_100", name: "I asked for this", description: "Have 100 augmentations installed at once.", category: "Progression" },
    { id: "QUEUE_40", name: "It's time to install", description: "Have 40 augmentations queued at once.", category: "Progression" },
    { id: "HACKING_100000", name: "Power Overwhelming", description: "Achieve 100 000 hacking skill.", category: "Progression" },
    { id: "COMBAT_3000", name: "One punch man", description: "Achieve 3000 in all combat stats.", category: "Progression" },
    { id: "NEUROFLUX_255", name: "Neuroflux is love, Neuroflux is life", description: "Install Neuroflux Governor level 255", category: "Progression" },
    { id: "NS2", name: "Maximum speed!", description: "Write an ns2 script.", category: "Progression" },
    { id: "FROZE", name: "while(true);", description: "Restart the game using the reload & kill all option because you froze it with an infinite loop.", category: "Progression" },
    { id: "RUNNING_SCRIPTS_1000", name: "Need more real life ram", description: "Run 1000 scripts simultaneously.", category: "Progression" },
    { id: "DRAIN_SERVER", name: "Big trouble", description: "Drain a server of all its money.", category: "Progression" },
    { id: "MAX_RAM", name: "Download more ram", description: "Maximize your home computer ram.", category: "Progression" },
    { id: "MAX_CORES", name: "Download more cores?", description: "Maximize your home computer cores.", category: "Progression" },
    { id: "SCRIPTS_30", name: "Thank you folders!", description: "Have 30 scripts on your home computer.", category: "Progression" },
    { id: "KARMA_1000000", name: "Wretched hive of scum and villainy", description: "Reach -1m karma.", category: "Progression" },
    { id: "STOCK_1q", name: "Wolf of Wall Street", description: "Make 1q on the stock market.", category: "Progression" },
    { id: "DISCOUNT", name: "Discount!", description: "Get a discount at Powerhouse Gym by backdooring their server.", category: "Progression" },
    { id: "SCRIPT_32GB", name: "You'll need upgrade for this one", description: "Write a script that costs 32GB per thread.", category: "Progression" },
    { id: "REPUTATION_10M", name: "Well liked", description: "Reach 10m reputation with a faction.", category: "Progression" },
    { id: "DONATION", name: "Donate!", description: "Unlock donations with a faction.", category: "Progression" },
    { id: "TRAVEL", name: "World explorer", description: "Travel anywhere.", category: "Progression" },
    { id: "WORKOUT", name: "Gains!", description: "Workout at a gym.", category: "Progression" },
    { id: "TOR", name: "The Onion Network", description: "Purchase the TOR router.", category: "Progression" },
    { id: "HOSPITALIZED", name: "Ouch!", description: "Go to the hospital.", category: "Progression" },
    { id: "INTELLIGENCE_255", name: "Smart!", description: "Reach intelligence level 255.", category: "Progression" },
    { id: "4S", name: "4S", description: "Purchase the 4S market data.", category: "Progression" },
    { id: "INDECISIVE", name: "Too many options", description: "Spend 1h straight on the BitVerse.", category: "Progression" },
    { id: "FAST_BN", name: "Speed demon", description: "Destroy a BitNode in under 2 days.", category: "Progression" },
    { id: "BN_DESTROYER", name: "More BitNodes, please!", description: "Reach SF x.3 in each BitNode.", category: "Progression" },
    { id: "THE_VOID", name: "The Void", description: "Visit The Void", category: "Progression" },

    // Hacknet (9)
    { id: "FIRST_HACKNET_NODE", name: "Free money!", description: "Purchase your first hacknet node.", category: "Hacknet" },
    { id: "30_HACKNET_NODE", name: "Big network", description: "Have 30 hacknet nodes.", category: "Hacknet" },
    { id: "MAX_HACKNET_NODE", name: "That's the limit", description: "Maximize a hacknet node.", category: "Hacknet" },
    { id: "HACKNET_NODE_10M", name: "The original hacker", description: "Make 10m from hacknet nodes.", category: "Hacknet" },
    { id: "FIRST_HACKNET_SERVER", name: "The improved hacker", description: "Purchase your first hacknet server.", category: "Hacknet" },
    { id: "ALL_HACKNET_SERVER", name: "Full network", description: "Buy all hacknet servers.", category: "Hacknet" },
    { id: "MAX_HACKNET_SERVER", name: "That's the new limit", description: "Maximize a hacknet server.", category: "Hacknet" },
    { id: "HACKNET_SERVER_1B", name: "Not passive anymore", description: "Make $1b with hacknet servers.", category: "Hacknet" },
    { id: "MAX_CACHE", name: "What a waste", description: "Cap your hashes.", category: "Hacknet" },

    // Gang (4)
    { id: "GANG", name: "Gangster", description: "Form a gang.", category: "Gang" },
    { id: "FULL_GANG", name: "Don", description: "Recruit all gang members.", category: "Gang" },
    { id: "GANG_TERRITORY", name: "Stay out of my territory", description: "Have 100% of the territory.", category: "Gang" },
    { id: "GANG_MEMBER_POWER", name: "One punch guy", description: "Have a gang member with 10 000 in 1 skill.", category: "Gang" },

    // Corporation (5)
    { id: "CORPORATION", name: "A small 150b loan", description: "Create a corporation.", category: "Corporation" },
    { id: "CORPORATION_BRIBE", name: "Lobbying is great!", description: "Lower your tribute through lobbying.", category: "Corporation" },
    { id: "CORPORATION_PROD_1000", name: "Streamlined manufacturing", description: "Have a division with a production multiplier of 1000.", category: "Corporation" },
    { id: "CORPORATION_EMPLOYEE_3000", name: "Small town", description: "Have a division with 3000 employees.", category: "Corporation" },
    { id: "CORPORATION_REAL_ESTATE", name: "Own the land", description: "Expand to the Real Estate division.", category: "Corporation" },

    // Bladeburner (3)
    { id: "BLADEBURNER_DIVISION", name: "Bladeburners", description: "Join the Bladeburner division.", category: "Bladeburner" },
    { id: "BLADEBURNER_OVERCLOCK", name: "Overclock!", description: "Reach maximum level of Overclock.", category: "Bladeburner" },
    { id: "BLADEBURNER_UNSPENT_100000", name: "You should really spend those...", description: "Have 100 000 unspent Bladeburner skill points.", category: "Bladeburner" },

    // Sleeves, IPvGO & Darknet (5)
    { id: "SLEEVE_8", name: "You and what army?", description: "Acquire all 8 sleeves.", category: "Subsystems" },
    { id: "IPVGO_ANTICHEAT", name: "IPvGO anticheat", description: "Fail to cheat an IPvGO game and be ejected from the subnet.", category: "Subsystems" },
    { id: "IPVGO_WINNING_STREAK", name: "Ten Steps Ahead", description: "Get a winning streak of 10 against Illuminati.", category: "Subsystems" },
    { id: "DARKNET_BACKDOOR", name: "Make your Own Network", description: "Install a backdoor on 50 or more darknet servers at once.", category: "Subsystems" },
    { id: "DARKNET_DEPTHS", name: "Into the Depths", description: "Install the augment from the deepest server.", category: "Subsystems" },

    // BitNode Challenges (12)
    { id: "CHALLENGE_BN1", name: "BN1: Challenge", description: "Destroy BN1 with at most 128GB and 1 core.", category: "Challenges" },
    { id: "CHALLENGE_BN2", name: "BN2: Challenge", description: "Destroy BN2 without forming a gang.", category: "Challenges" },
    { id: "CHALLENGE_BN3", name: "BN3: Challenge", description: "Destroy BN3 without creating a corporation.", category: "Challenges" },
    { id: "CHALLENGE_BN6", name: "BN6: Challenge", description: "Destroy BN6 without joining the Bladeburner division.", category: "Challenges" },
    { id: "CHALLENGE_BN7", name: "BN7: Challenge", description: "Destroy BN7 without joining the Bladeburner division.", category: "Challenges" },
    { id: "CHALLENGE_BN8", name: "BN8: Challenge", description: "Destroy BN8 without purchasing the 4S market data.", category: "Challenges" },
    { id: "CHALLENGE_BN9", name: "BN9: Challenge", description: "Destroy BN9 without converting hashes from hacknet servers into money or using hacknet nodes.", category: "Challenges" },
    { id: "CHALLENGE_BN10", name: "BN10: Challenge", description: "Destroy BN10 without using sleeves.", category: "Challenges" },
    { id: "CHALLENGE_BN12", name: "BN12: Challenge", description: "Destroy BN12 50 times.", category: "Challenges" },
    { id: "CHALLENGE_BN13", name: "BN13: Challenge", description: "Complete BN13 without Stanek's Gift.", category: "Challenges" },
    { id: "CHALLENGE_BN14", name: "BN14: Challenge", description: "Destroy BN14 without making a move or cheating via IPvGO APIs.", category: "Challenges" },
    { id: "CHALLENGE_BN15", name: "BN15: Challenge", description: "Complete BN15 without ever calling dnet.heartbleed.", category: "Challenges" },

    // Exploits & Secret (12)
    { id: "BYPASS", name: "Exploit: bypass", description: "Circumventing the ram cost of document.", category: "Exploits" },
    { id: "PROTOTYPETAMPERING", name: "Exploit: prototype tampering", description: "Tamper with the Numbers prototype.", category: "Exploits" },
    { id: "UNCLICKABLE", name: "Exploit: unclickable", description: "Click the unclickable.", category: "Exploits" },
    { id: "UNDOCUMENTEDFUNCTIONCALL", name: "Exploit: undocumented", description: "Call the undocumented function.", category: "Exploits" },
    { id: "TIMECOMPRESSION", name: "Exploit: time compression", description: "Compress time.", category: "Exploits" },
    { id: "REALITYALTERATION", name: "Exploit: reality alteration", description: "Alter reality.", category: "Exploits" },
    { id: "N00DLES", name: "Exploit: noodles", description: "Harness the power of the noodles.", category: "Exploits" },
    { id: "EDITSAVEFILE", name: "Exploit: edit", description: "Edit your savefile.", category: "Exploits" },
    { id: "DEVMENU", name: "Exploit: you're not meant to access this", description: "Open the dev menu.", category: "Exploits" },
    { id: "RAINBOW", name: "Exploit: rainbow", description: "Make good use of the rainbow.", category: "Exploits" },
    { id: "TRUE_RECURSION", name: "Exploit: true recursion", description: "Beat BN1 in megabyteburner 2000.", category: "Exploits" },
    { id: "UNACHIEVABLE", name: "UNACHIEVABLE", description: "This achievement cannot be unlocked.", category: "Exploits" },
];

export default observer(function AchievementsSection() {
    const store = useContext(FileContext);
    const exploits = store.exploits;
    const achievements = store.achievements;

    const [search, setSearch] = useState("");
    const [filterMode, setFilterMode] = useState<"all" | "unlocked" | "locked">("all");
    const [categoryFilter, setCategoryFilter] = useState<string>("All");
    const [customAchId, setCustomAchId] = useState("");

    const unlockedMap = new Map<string, number>();
    for (const a of achievements) {
        unlockedMap.set(a.ID, a.unlockedOn);
    }

    const knownSet = new Set(KNOWN_ACHIEVEMENTS.map((a) => a.id));
    const extras: AchievementEntry[] = achievements
        .filter((a) => !knownSet.has(a.ID))
        .map((a) => ({
            id: a.ID,
            name: a.ID,
            description: "Custom or future achievement found in save file.",
            category: "Save File",
        }));
    const mergedAchievements = [...KNOWN_ACHIEVEMENTS, ...extras];

    const categories = ["All", ...Array.from(new Set(mergedAchievements.map((a) => a.category)))];

    const q = search.trim().toLowerCase();
    const filteredAchievements = mergedAchievements.filter((a) => {
        const unlocked = unlockedMap.has(a.id);
        if (filterMode === "unlocked" && !unlocked) return false;
        if (filterMode === "locked" && unlocked) return false;
        if (categoryFilter !== "All" && a.category !== categoryFilter) return false;
        if (
            q &&
            !a.id.toLowerCase().includes(q) &&
            !a.name.toLowerCase().includes(q) &&
            !a.description.toLowerCase().includes(q) &&
            !a.category.toLowerCase().includes(q)
        ) {
            return false;
        }
        return true;
    });

    const addCustomAchievement = () => {
        const id = customAchId.trim();
        if (id && !unlockedMap.has(id)) {
            store.toggleAchievement(id);
            setCustomAchId("");
        }
    };

    return (
        <div className="flex flex-col gap-6">
            {/* SF-1 Exploits */}
            <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-lg font-bold text-gray-100">
                            Source-File -1 Exploits ({exploits.length} / {ALL_EXPLOITS.length})
                        </h2>
                        <p className="text-xs text-gray-400">
                            Toggle any secret exploit on or off, including EditSaveFile if you want a clean flag list.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200 transition-colors"
                            onClick={() => store.setExploits(ALL_EXPLOITS.map((e) => e.id))}
                        >
                            Unlock All Exploits
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-red-950 text-xs text-gray-400 hover:text-red-300 transition-colors"
                            onClick={() => store.setExploits([])}
                        >
                            Clear All
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {ALL_EXPLOITS.map((ex) => {
                        const active = exploits.includes(ex.id);
                        return (
                            <label
                                key={ex.id}
                                className={`flex items-start gap-2.5 p-2.5 rounded border cursor-pointer transition-colors ${active
                                        ? "bg-green-950/30 border-green-800"
                                        : "bg-gray-950/50 border-gray-800 hover:border-gray-700"
                                    }`}
                            >
                                <input
                                    type="checkbox"
                                    className="mt-0.5 accent-green-500"
                                    checked={active}
                                    onChange={() => store.toggleExploit(ex.id)}
                                />
                                <div className="min-w-0">
                                    <div className="text-sm font-mono text-gray-100 truncate">{ex.label}</div>
                                    <div className="text-xs text-gray-400">{ex.desc}</div>
                                </div>
                            </label>
                        );
                    })}
                </div>
            </div>

            {/* Achievements */}
            <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-lg font-bold text-gray-100">
                            Achievements ({achievements.length} / {mergedAchievements.length} unlocked)
                        </h2>
                        <p className="text-xs text-gray-400">
                            All 109 Bitburner achievements. Search by name, description, or ID.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200 transition-colors"
                            onClick={() =>
                                store.setAchievements(
                                    mergedAchievements.filter((a) => a.id !== "UNACHIEVABLE").map((a) => a.id)
                                )
                            }
                            title="Unlocks every achievable achievement except UNACHIEVABLE"
                        >
                            Unlock Achievable (108)
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200 transition-colors"
                            onClick={() => store.setAchievements(mergedAchievements.map((a) => a.id))}
                        >
                            Unlock All ({mergedAchievements.length})
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-red-950 text-xs text-gray-400 hover:text-red-300 transition-colors"
                            onClick={() => store.setAchievements([])}
                        >
                            Clear All
                        </button>
                    </div>
                </div>

                {/* Filter & Custom Adder */}
                <div className="flex flex-wrap items-center gap-2">
                    <input
                        type="text"
                        placeholder="Search name, description, or ID..."
                        className="flex-1 min-w-[200px] bg-transparent rounded border border-gray-600 px-3 py-1 text-sm text-gray-100 outline-none focus:border-green-700"
                        value={search}
                        onChange={(e) => setSearch(e.currentTarget.value)}
                    />
                    <select
                        className="bg-gray-950 rounded border border-gray-700 px-2 py-1 text-xs text-gray-200 outline-none focus:border-green-700"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.currentTarget.value)}
                    >
                        {categories.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </select>
                    <div className="flex rounded border border-gray-700 overflow-hidden text-xs">
                        {(["all", "unlocked", "locked"] as const).map((mode) => (
                            <button
                                key={mode}
                                className={`px-3 py-1 capitalize transition-colors ${filterMode === mode
                                        ? "bg-green-800 text-green-100 font-semibold"
                                        : "bg-gray-950 text-gray-400 hover:text-gray-200"
                                    }`}
                                onClick={() => setFilterMode(mode)}
                            >
                                {mode}
                            </button>
                        ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                        <input
                            type="text"
                            placeholder="Custom ID (case-sensitive)..."
                            className="w-44 bg-transparent rounded border border-gray-600 px-2 py-1 text-xs text-gray-100 font-mono outline-none focus:border-green-700"
                            value={customAchId}
                            onChange={(e) => setCustomAchId(e.currentTarget.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") addCustomAchievement();
                            }}
                        />
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                            onClick={addCustomAchievement}
                        >
                            Add ID
                        </button>
                    </div>
                </div>

                {/* Checklist Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[55vh] overflow-auto pr-1">
                    {filteredAchievements.map((ach) => {
                        const ts = unlockedMap.get(ach.id);
                        const unlocked = ts !== undefined;
                        const isUnachievable = ach.id === "UNACHIEVABLE";
                        return (
                            <label
                                key={ach.id}
                                className={`flex items-start gap-2.5 p-2.5 rounded border cursor-pointer transition-colors ${unlocked
                                        ? isUnachievable
                                            ? "bg-yellow-950/30 border-yellow-700"
                                            : "bg-green-950/25 border-green-800"
                                        : "bg-gray-950/50 border-gray-800 hover:border-gray-700"
                                    }`}
                            >
                                <input
                                    type="checkbox"
                                    className="mt-1 accent-green-500 shrink-0"
                                    checked={unlocked}
                                    onChange={() => store.toggleAchievement(ach.id)}
                                />
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold text-gray-100 truncate" title={ach.name}>
                                            {ach.name}
                                        </span>
                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 shrink-0">
                                            {ach.category}
                                        </span>
                                    </div>
                                    <div className="text-[11px] text-gray-400 leading-snug mt-0.5">{ach.description}</div>
                                    <div className="text-[10px] font-mono text-gray-500 mt-1 truncate" title={ach.id}>
                                        {ach.id}
                                        {unlocked && ts ? ` | ${new Date(ts).toLocaleDateString()}` : ""}
                                    </div>
                                </div>
                            </label>
                        );
                    })}
                </div>
            </div>
        </div>
    );
});