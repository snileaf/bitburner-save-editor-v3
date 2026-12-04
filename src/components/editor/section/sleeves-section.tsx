import { useContext, useState } from "react";
import { observer } from "mobx-react-lite";

import { FileContext } from "App";
import { Bitburner } from "bitburner.types";
import { parseInputNumber } from "util/format";
import { calculateExp } from "util/game";
import { getBitNodeSkillMult, getSf12Level } from "util/bitnode-mults";

const CITIES = Object.values(Bitburner.CityName);

const COMMON_SLEEVE_AUGS = [
    "Augmented Targeting I",
    "Augmented Targeting II",
    "Augmented Targeting III",
    "Synthetic Heart",
    "Synfibril Muscle",
    "Combat Rib I",
    "Combat Rib II",
    "Combat Rib III",
    "Nanofiber Weave",
    "NEMEAN Subdermal Weave",
    "Wired Reflexes",
    "Graphene Bone Lacings",
    "Bionic Spine",
    "Graphene Bionic Spine Upgrade",
    "Bionic Legs",
    "Graphene Bionic Legs Upgrade",
    "Speech Processor Implant",
    "TITN-41 Gene-Modification Injection",
    "Enhanced Social Interaction Implant",
    "BitWire",
    "Artificial Bio-neural Network Implant",
    "Artificial Synaptic Potentiation",
    "Enhanced Myelin Sheathing",
    "Synaptic Enhancement Implant",
    "Neural-Retention Enhancement",
    "DataJack",
    "ENM",
    "ENM Core",
    "ENM Core V2",
    "ENM Core V3",
    "ENM Core V4",
    "ENM Core V5",
    "Cranial Signal Processors - Gen I",
    "Cranial Signal Processors - Gen II",
    "Cranial Signal Processors - Gen III",
    "Cranial Signal Processors - Gen IV",
    "Cranial Signal Processors - Gen V",
    "Neuronal Densification",
    "Nuoptimal Nootropic Injector Implant",
    "Speech Enhancement",
    "FocusWire",
    "PC Direct-Neural Interface",
    "PC Direct-Neural Interface Optimization Submodule",
    "PC Direct-Neural Interface NeuroNet Injector",
    "ADR-V1 Pheromone Gene",
    "ADR-V2 Pheromone Gene",
    "The Shadow's Simulacrum",
    "SPTN-97 Gene Modification",
    "Embedded Netburner Module",
    "BrachiBlades",
    "Bionic Arms",
    "Social Negotiation Assistant (S.N.A)",
    "Hydroflame Left Arm",
];

function formatCycles(cycles: number): string {
    const sec = Math.floor(Math.max(0, cycles) / 5);
    if (sec === 0) return "0s";
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h ? `${h}h` : "", m ? `${m}m` : "", s || (!h && !m) ? `${s}s` : ""].filter(Boolean).join(" ");
}

function describeWork(work: { ctor: string; data: Record<string, unknown> } | null): string {
    if (!work?.data) return "Idle";
    const t = String(work.data.type ?? work.ctor);
    if (t === "CRIME") return `Crime: ${String(work.data.crimeType ?? "Unknown")}`;
    if (t === "FACTION") return `Faction: ${String(work.data.factionName ?? "")} (${String(work.data.factionWorkType ?? "")})`;
    if (t === "COMPANY") return `Company: ${String(work.data.companyName ?? "")}`;
    if (t === "CLASS") return `Class: ${String(work.data.classType ?? "")}`;
    if (t === "RECOVERY") return "Shock Recovery";
    if (t === "SYNCHRO") return "Synchronize";
    return t;
}

const SleeveCard = observer(function SleeveCard({
    index,
    sleeve,
    bitNodeN,
    sf12Level,
}: {
    index: number;
    sleeve: Bitburner.SleeveSaveObject;
    bitNodeN: number;
    sf12Level: number;
}) {
    const store = useContext(FileContext);
    const d = sleeve.data;

    const [showAugs, setShowAugs] = useState(false);
    const [selectedAug, setSelectedAug] = useState(COMMON_SLEEVE_AUGS[0]);
    const [customAug, setCustomAug] = useState("");

    const setSkillLevel = (stat: Bitburner.PlayerStat, raw: string) => {
        const lvl = parseInputNumber(raw);
        if (isNaN(lvl) || lvl < 1) return;
        const clamped = Math.min(Number.MAX_SAFE_INTEGER, Math.floor(lvl));
        const skillMult = stat === "intelligence" ? 1 : (d.mults?.[stat] ?? 1);
        const bnMult = stat === "intelligence" ? 1 : getBitNodeSkillMult(stat, bitNodeN, sf12Level);
        const expVal = calculateExp(clamped, skillMult * bnMult);
        store.updateSleeveSkill(index, stat, clamped, expVal);
    };

    return (
        <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-2">
                <div>
                    <span className="text-base font-bold text-gray-100">Sleeve #{index}</span>
                    <span className="ml-2 text-xs text-gray-400 font-mono">{describeWork(d.currentWork)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                    {d.currentWork && (
                        <button
                            className="px-2 py-0.5 rounded bg-gray-800 hover:bg-yellow-900/60 text-xs text-gray-300 hover:text-yellow-200 transition-colors"
                            onClick={() => store.updateSleeve(index, { currentWork: null })}
                        >
                            Set Idle
                        </button>
                    )}
                    <button
                        className="px-2 py-0.5 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-300 hover:text-green-300 transition-colors"
                        onClick={() => store.updateSleeve(index, { memory: 100, sync: 100, shock: 0 })}
                    >
                        Max Core
                    </button>
                    <button
                        className="px-2 py-0.5 rounded bg-gray-800 hover:bg-red-950 text-xs text-gray-400 hover:text-red-300 transition-colors"
                        onClick={() => store.removeSleeve(index)}
                        title="Remove this sleeve"
                    >
                        Remove
                    </button>
                </div>
            </div>

            {/* Core Properties */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <label className="flex flex-col gap-0.5">
                    <span className="text-xs text-gray-400">Memory (1-100)</span>
                    <input
                        type="number"
                        min={1}
                        max={100}
                        step="any"
                        className="bg-transparent rounded border border-gray-600 px-2 py-1 text-xs text-gray-100 font-mono outline-none focus:border-green-700"
                        value={d.memory}
                        onChange={(e) => {
                            const n = parseInputNumber(e.currentTarget.value);
                            if (!isNaN(n)) store.updateSleeve(index, { memory: Math.max(1, Math.min(100, n)) });
                        }}
                    />
                </label>

                <label className="flex flex-col gap-0.5">
                    <span className="text-xs text-gray-400">Sync (0-100)</span>
                    <input
                        type="number"
                        min={0}
                        max={100}
                        step="any"
                        className="bg-transparent rounded border border-gray-600 px-2 py-1 text-xs text-gray-100 font-mono outline-none focus:border-green-700"
                        value={d.sync}
                        onChange={(e) => {
                            const n = parseInputNumber(e.currentTarget.value);
                            if (!isNaN(n)) store.updateSleeve(index, { sync: Math.max(0, Math.min(100, n)) });
                        }}
                    />
                </label>

                <label className="flex flex-col gap-0.5">
                    <span className="text-xs text-gray-400">Shock (0-100)</span>
                    <input
                        type="number"
                        min={0}
                        max={100}
                        step="any"
                        className="bg-transparent rounded border border-gray-600 px-2 py-1 text-xs text-gray-100 font-mono outline-none focus:border-green-700"
                        value={Number(d.shock.toFixed(3))}
                        onChange={(e) => {
                            const n = parseInputNumber(e.currentTarget.value);
                            if (!isNaN(n)) store.updateSleeve(index, { shock: Math.max(0, Math.min(100, n)) });
                        }}
                    />
                </label>

                <label className="flex flex-col gap-0.5">
                    <span className="text-xs text-gray-400">City</span>
                    <select
                        className="bg-gray-950 rounded border border-gray-600 px-2 py-1 text-xs text-gray-100 outline-none focus:border-green-700"
                        value={d.city}
                        onChange={(e) => store.updateSleeve(index, { city: e.currentTarget.value })}
                    >
                        {CITIES.map((c) => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            {/* Bonus Time & HP */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <label className="flex flex-col gap-0.5 sm:col-span-2">
                    <span className="text-xs text-gray-400">
                        Bonus Time Cycles (<span className="text-green-400 font-mono">{formatCycles(d.storedCycles)}</span>)
                    </span>
                    <div className="flex gap-1.5">
                        <input
                            type="number"
                            min={0}
                            className="w-full bg-transparent rounded border border-gray-600 px-2 py-1 text-xs text-gray-100 font-mono outline-none focus:border-green-700"
                            value={d.storedCycles}
                            onChange={(e) => {
                                const n = parseInputNumber(e.currentTarget.value);
                                if (!isNaN(n)) store.updateSleeve(index, { storedCycles: Math.max(0, Math.floor(n)) });
                            }}
                        />
                        <button
                            className="px-2 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-300 shrink-0"
                            onClick={() => store.updateSleeve(index, { storedCycles: d.storedCycles + 18000 })}
                        >
                            +1h
                        </button>
                        <button
                            className="px-2 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-300 shrink-0"
                            onClick={() => store.updateSleeve(index, { storedCycles: d.storedCycles + 432000 })}
                        >
                            +24h
                        </button>
                    </div>
                </label>

                <div className="grid grid-cols-2 gap-1.5">
                    <label className="flex flex-col gap-0.5">
                        <span className="text-xs text-gray-400">HP</span>
                        <input
                            type="number"
                            min={1}
                            className="bg-transparent rounded border border-gray-600 px-2 py-1 text-xs text-gray-100 font-mono outline-none focus:border-green-700"
                            value={d.hp?.current ?? 10}
                            onChange={(e) => {
                                const n = parseInputNumber(e.currentTarget.value);
                                if (!isNaN(n)) store.updateSleeve(index, { hp: { ...d.hp, current: Math.max(1, Math.floor(n)) } });
                            }}
                        />
                    </label>
                    <label className="flex flex-col gap-0.5">
                        <span className="text-xs text-gray-400">Max HP</span>
                        <input
                            type="number"
                            min={1}
                            className="bg-transparent rounded border border-gray-600 px-2 py-1 text-xs text-gray-100 font-mono outline-none focus:border-green-700"
                            value={d.hp?.max ?? 10}
                            onChange={(e) => {
                                const n = parseInputNumber(e.currentTarget.value);
                                if (!isNaN(n)) store.updateSleeve(index, { hp: { ...d.hp, max: Math.max(1, Math.floor(n)) } });
                            }}
                        />
                    </label>
                </div>
            </div>

            {/* Skills */}
            <div className="border-t border-gray-800 pt-2">
                <div className="text-xs text-gray-400 mb-1.5">Skills (auto-recalculates XP for BN{bitNodeN})</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                    {Bitburner.PLAYER_STATS.map((stat) => (
                        <label key={stat} className="flex flex-col gap-0.5">
                            <span className="text-[11px] text-gray-400 capitalize">{stat.slice(0, 4)}</span>
                            <input
                                type="number"
                                min={1}
                                className="bg-transparent rounded border border-gray-700 px-1.5 py-1 text-xs text-gray-100 font-mono outline-none focus:border-green-700"
                                value={d.skills?.[stat] ?? 1}
                                onChange={(e) => setSkillLevel(stat, e.currentTarget.value)}
                            />
                        </label>
                    ))}
                </div>
            </div>

            {/* Sleeve Augmentations */}
            <div className="border-t border-gray-800 pt-2 flex flex-col gap-2">
                <button
                    className="text-left text-xs font-semibold text-green-400 hover:text-green-300 flex items-center justify-between"
                    onClick={() => setShowAugs((v) => !v)}
                >
                    <span>Installed Augmentations ({d.augmentations?.length ?? 0})</span>
                    <span className="text-gray-400">{showAugs ? "Hide" : "Edit"}</span>
                </button>

                {showAugs && (
                    <div className="flex flex-col gap-2 bg-gray-950/60 p-2.5 rounded border border-gray-800">
                        <div className="flex flex-wrap gap-1.5">
                            <select
                                className="flex-1 min-w-[180px] bg-gray-900 rounded border border-gray-700 px-2 py-1 text-xs text-gray-100 outline-none"
                                value={selectedAug}
                                onChange={(e) => setSelectedAug(e.currentTarget.value)}
                            >
                                {COMMON_SLEEVE_AUGS.map((name) => (
                                    <option key={name} value={name}>
                                        {name}
                                    </option>
                                ))}
                            </select>
                            <button
                                className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 text-xs text-green-200"
                                onClick={() => {
                                    if (!d.augmentations.some((a) => a.name === selectedAug)) {
                                        store.toggleSleeveAugmentation(index, selectedAug);
                                    }
                                }}
                            >
                                Add
                            </button>
                        </div>

                        <div className="flex gap-1.5">
                            <input
                                type="text"
                                placeholder="Custom augmentation name..."
                                className="flex-1 bg-transparent rounded border border-gray-700 px-2 py-1 text-xs text-gray-100 outline-none focus:border-green-700"
                                value={customAug}
                                onChange={(e) => setCustomAug(e.currentTarget.value)}
                            />
                            <button
                                className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                                onClick={() => {
                                    const trimmed = customAug.trim();
                                    if (trimmed && !d.augmentations.some((a) => a.name === trimmed)) {
                                        store.toggleSleeveAugmentation(index, trimmed);
                                        setCustomAug("");
                                    }
                                }}
                            >
                                Add Custom
                            </button>
                        </div>

                        {d.augmentations.length === 0 ? (
                            <div className="text-xs text-gray-500 italic">No augmentations installed on this sleeve.</div>
                        ) : (
                            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-auto">
                                {d.augmentations.map((aug) => (
                                    <span
                                        key={aug.name}
                                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-gray-900 border border-gray-700 text-xs text-gray-200"
                                    >
                                        {aug.name}
                                        <button
                                            className="text-red-400 hover:text-red-300 font-bold"
                                            onClick={() => store.toggleSleeveAugmentation(index, aug.name)}
                                        >
                                            x
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
});

export default observer(function SleevesSection() {
    const store = useContext(FileContext);
    const player = store.player.data;
    const sleeves = store.sleeves;

    const bitNodeN = player.bitNodeN ?? 1;
    const sf12Level = getSf12Level(player.sourceFiles);

    const [bulkSkillLevel, setBulkSkillLevel] = useState("1000");

    const setAllSleeveSkills = () => {
        const lvl = parseInputNumber(bulkSkillLevel);
        if (isNaN(lvl) || lvl < 1) return;
        const clamped = Math.floor(lvl);
        sleeves.forEach((s, idx) => {
            for (const stat of Bitburner.PLAYER_STATS) {
                const skillMult = stat === "intelligence" ? 1 : (s.data.mults?.[stat] ?? 1);
                const bnMult = stat === "intelligence" ? 1 : getBitNodeSkillMult(stat, bitNodeN, sf12Level);
                const expVal = calculateExp(clamped, skillMult * bnMult);
                store.updateSleeveSkill(idx, stat, clamped, expVal);
            }
        });
    };

    return (
        <div className="flex flex-col gap-5">
            {/* Bulk Toolbar */}
            <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-gray-100">Sleeves ({sleeves.length} / 8)</h2>
                        <p className="text-xs text-gray-400">
                            Edit sleeve core stats, shock, sync, bonus time, skills, and augmentations.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <label className="flex items-center gap-1.5 text-xs text-gray-300 bg-gray-950 px-2.5 py-1 rounded border border-gray-700">
                            <span>From Covenant (0-5):</span>
                            <input
                                type="number"
                                min={0}
                                max={5}
                                className="w-12 bg-transparent text-center font-mono text-gray-100 outline-none"
                                value={player.sleevesFromCovenant ?? 0}
                                onChange={(e) => {
                                    const n = parseInputNumber(e.currentTarget.value);
                                    if (!isNaN(n)) {
                                        store.updatePlayer({ sleevesFromCovenant: Math.max(0, Math.min(5, Math.floor(n))) });
                                    }
                                }}
                            />
                        </label>
                        <button
                            className="px-3 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200 disabled:opacity-40 transition-colors"
                            disabled={sleeves.length >= 8}
                            onClick={store.addSleeve}
                        >
                            + Add Sleeve
                        </button>
                    </div>
                </div>

                {sleeves.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 border-t border-gray-800 pt-3">
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200 hover:text-green-300 transition-colors"
                            onClick={() =>
                                store.updateAllSleeves((d) => {
                                    d.memory = 100;
                                    d.sync = 100;
                                })
                            }
                        >
                            Max Sync & Memory All
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200 hover:text-green-300 transition-colors"
                            onClick={() =>
                                store.updateAllSleeves((d) => {
                                    d.shock = 0;
                                })
                            }
                        >
                            Zero Shock All
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200 hover:text-green-300 transition-colors"
                            onClick={() =>
                                store.updateAllSleeves((d) => {
                                    d.storedCycles = (d.storedCycles ?? 0) + 432000;
                                })
                            }
                        >
                            +24h Bonus Time All
                        </button>

                        <div className="flex items-center gap-1.5 ml-auto">
                            <input
                                type="number"
                                min={1}
                                className="w-20 bg-transparent rounded border border-gray-600 px-2 py-1 text-xs text-gray-100 font-mono outline-none focus:border-green-700"
                                value={bulkSkillLevel}
                                onChange={(e) => setBulkSkillLevel(e.currentTarget.value)}
                            />
                            <button
                                className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200 hover:text-green-300 transition-colors"
                                onClick={setAllSleeveSkills}
                            >
                                Set All Skills
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Sleeve Cards */}
            {sleeves.length === 0 ? (
                <div className="text-sm text-gray-400">
                    No sleeves in this save. Click "+ Add Sleeve" above to create one.
                </div>
            ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {sleeves.map((sleeve, idx) => (
                        <SleeveCard
                            key={idx}
                            index={idx}
                            sleeve={sleeve}
                            bitNodeN={bitNodeN}
                            sf12Level={sf12Level}
                        />
                    ))}
                </div>
            )}
        </div>
    );
});