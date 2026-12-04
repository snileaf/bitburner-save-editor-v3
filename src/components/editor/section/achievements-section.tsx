import { useContext, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";

import { FileContext } from "App";
import { Bitburner } from "bitburner.types";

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

const KNOWN_ACHIEVEMENTS: { id: string; category: string }[] = [
    // Basics & Hacking
    { id: "NS2", category: "Basics" },
    { id: "SCRIPTS_30", category: "Basics" },
    { id: "SCRIPT_32GB", category: "Basics" },
    { id: "DRAIN_SERVER", category: "Basics" },
    { id: "TOR", category: "Basics" },
    { id: "TRAVEL", category: "Basics" },
    { id: "WORKOUT", category: "Basics" },
    { id: "HOSPITALIZED", category: "Basics" },
    { id: "FROZE", category: "Basics" },
    { id: "CONTRACT", category: "Basics" },
    { id: "INFILTRATION", category: "Basics" },
    { id: "DISCOUNT", category: "Basics" },
    { id: "DONATION", category: "Basics" },
    { id: "REPUTATION_10M", category: "Basics" },
    { id: "MONEY_1Q", category: "Basics" },
    { id: "COMBAT_3000", category: "Basics" },
    { id: "INTELLIGENCE_255", category: "Basics" },
    { id: "KARMA_1000000", category: "Basics" },
    { id: "MAX_RAM", category: "Basics" },
    { id: "MAX_CORES", category: "Basics" },
    { id: "INSTALL_1", category: "Basics" },
    { id: "QUEUE_40", category: "Basics" },
    { id: "NEUROFLUX_255", category: "Basics" },
    { id: "4S", category: "Basics" },
    { id: "FAST_BN", category: "Basics" },

    // Programs
    { id: "BRUTESSH.EXE", category: "Programs" },
    { id: "FTPCRACK.EXE", category: "Programs" },
    { id: "RELAYSMTP.EXE", category: "Programs" },
    { id: "HTTPWORM.EXE", category: "Programs" },
    { id: "SQLINJECT.EXE", category: "Programs" },
    { id: "FORMULAS.EXE", category: "Programs" },

    // Factions
    { id: "CYBERSEC", category: "Factions" },
    { id: "NITESEC", category: "Factions" },
    { id: "THE_BLACK_HAND", category: "Factions" },
    { id: "BITRUNNERS", category: "Factions" },
    { id: "DAEDALUS", category: "Factions" },
    { id: "THE_COVENANT", category: "Factions" },
    { id: "ILLUMINATI", category: "Factions" },

    // Hacknet
    { id: "FIRST_HACKNET_NODE", category: "Hacknet" },
    { id: "HACKNET_NODE_10M", category: "Hacknet" },
    { id: "MAX_HACKNET_NODE", category: "Hacknet" },
    { id: "30_HACKNET_NODE", category: "Hacknet" },
    { id: "FIRST_HACKNET_SERVER", category: "Hacknet" },
    { id: "MAX_CACHE", category: "Hacknet" },
    { id: "HACKNET_SERVER_1B", category: "Hacknet" },

    // Gang
    { id: "GANG", category: "Gang" },
    { id: "FULL_GANG", category: "Gang" },
    { id: "GANG_MEMBER_POWER", category: "Gang" },
    { id: "GANG_TERRITORY", category: "Gang" },

    // Corporation
    { id: "CORPORATION", category: "Corporation" },
    { id: "CORPORATION_BRIBE", category: "Corporation" },
    { id: "CORPORATION_PROD_1000", category: "Corporation" },
    { id: "CORPORATION_REAL_ESTATE", category: "Corporation" },

    // Bladeburner
    { id: "BLADEBURNER_DIVISION", category: "Bladeburner" },
    { id: "BLADEBURNER_OVERCLOCK", category: "Bladeburner" },
    { id: "BLADEBURNER_UNSPENT_100000", category: "Bladeburner" },

    // Sleeves, Stanek & IPvGO
    { id: "SLEEVE_8", category: "Subsystems" },
    { id: "STANEK_CHARGE", category: "Subsystems" },
    { id: "IPVGO_WINNING_STREAK", category: "Subsystems" },

    // Source Files
    { id: "SF1.1", category: "Source Files" },
    { id: "SF2.1", category: "Source Files" },
    { id: "SF3.1", category: "Source Files" },
    { id: "SF4.1", category: "Source Files" },
    { id: "SF5.1", category: "Source Files" },
    { id: "SF6.1", category: "Source Files" },
    { id: "SF7.1", category: "Source Files" },
    { id: "SF8.1", category: "Source Files" },
    { id: "SF9.1", category: "Source Files" },
    { id: "SF10.1", category: "Source Files" },
    { id: "SF11.1", category: "Source Files" },
    { id: "SF12.1", category: "Source Files" },
    { id: "SF13.1", category: "Source Files" },
    { id: "SF14.1", category: "Source Files" },
    { id: "ALL_SF", category: "Source Files" },

    // Exploit Achievements
    { id: "N00DLES", category: "Exploits" },
    { id: "BYPASS", category: "Exploits" },
    { id: "PROTOTYPETAMPERING", category: "Exploits" },
    { id: "UNCLICKABLE", category: "Exploits" },
    { id: "UNDOCUMENTEDFUNCTIONCALL", category: "Exploits" },
    { id: "TIMECOMPRESSION", category: "Exploits" },
    { id: "REALITYALTERATION", category: "Exploits" },
    { id: "EDITSAVEFILE", category: "Exploits" },
    { id: "DEVMENU", category: "Exploits" },
    { id: "RAINBOW", category: "Exploits" },
    { id: "TRUE_RECURSION", category: "Exploits" },
];

export default observer(function AchievementsSection() {
    const store = useContext(FileContext);
    const exploits = store.exploits;
    const achievements = store.achievements;

    const [search, setSearch] = useState("");
    const [filterMode, setFilterMode] = useState<"all" | "unlocked" | "locked">("all");
    const [customAchId, setCustomAchId] = useState("");

    const unlockedMap = useMemo(() => {
        const m = new Map<string, number>();
        for (const a of achievements) m.set(a.ID, a.unlockedOn);
        return m;
    }, [achievements]);

    // Merge known catalog with any additional IDs present in this save file
    const mergedAchievements = useMemo(() => {
        const knownSet = new Set(KNOWN_ACHIEVEMENTS.map((a) => a.id));
        const extras = achievements
            .filter((a) => !knownSet.has(a.ID))
            .map((a) => ({ id: a.ID, category: "Save File" }));
        return [...KNOWN_ACHIEVEMENTS, ...extras];
    }, [achievements]);

    const filteredAchievements = useMemo(() => {
        const q = search.trim().toLowerCase();
        return mergedAchievements.filter((a) => {
            const unlocked = unlockedMap.has(a.id);
            if (filterMode === "unlocked" && !unlocked) return false;
            if (filterMode === "locked" && unlocked) return false;
            if (q && !a.id.toLowerCase().includes(q) && !a.category.toLowerCase().includes(q)) return false;
            return true;
        });
    }, [mergedAchievements, unlockedMap, search, filterMode]);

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
                            Achievements ({achievements.length} unlocked / {mergedAchievements.length} listed)
                        </h2>
                        <p className="text-xs text-gray-400">
                            Search, toggle, bulk-unlock, or add custom achievement IDs.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200 transition-colors"
                            onClick={() => store.setAchievements(mergedAchievements.map((a) => a.id))}
                        >
                            Unlock All Listed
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
                        placeholder="Search ID or category..."
                        className="flex-1 min-w-[200px] bg-transparent rounded border border-gray-600 px-3 py-1 text-sm text-gray-100 outline-none focus:border-green-700"
                        value={search}
                        onChange={(e) => setSearch(e.currentTarget.value)}
                    />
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
                            placeholder="Custom ID..."
                            className="w-40 bg-transparent rounded border border-gray-600 px-2 py-1 text-xs text-gray-100 font-mono outline-none focus:border-green-700"
                            value={customAchId}
                            onChange={(e) => setCustomAchId(e.currentTarget.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && customAchId.trim()) {
                                    const id = customAchId.trim().toUpperCase();
                                    if (!unlockedMap.has(id)) store.toggleAchievement(id);
                                    setCustomAchId("");
                                }
                            }}
                        />
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                            onClick={() => {
                                const id = customAchId.trim().toUpperCase();
                                if (id && !unlockedMap.has(id)) {
                                    store.toggleAchievement(id);
                                    setCustomAchId("");
                                }
                            }}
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
                        return (
                            <label
                                key={ach.id}
                                className={`flex items-start justify-between gap-2 p-2.5 rounded border cursor-pointer transition-colors ${unlocked
                                        ? "bg-green-950/25 border-green-800"
                                        : "bg-gray-950/50 border-gray-800 hover:border-gray-700"
                                    }`}
                            >
                                <div className="flex items-start gap-2 min-w-0">
                                    <input
                                        type="checkbox"
                                        className="mt-0.5 accent-green-500"
                                        checked={unlocked}
                                        onChange={() => store.toggleAchievement(ach.id)}
                                    />
                                    <div className="min-w-0">
                                        <div className="text-xs font-mono text-gray-100 truncate" title={ach.id}>
                                            {ach.id}
                                        </div>
                                        <div className="text-[11px] text-gray-500">
                                            {ach.category}
                                            {unlocked && ts ? ` | ${new Date(ts).toLocaleDateString()}` : ""}
                                        </div>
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