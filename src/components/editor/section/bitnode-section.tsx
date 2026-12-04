import { useContext, useState } from "react";
import { observer } from "mobx-react-lite";

import { FileContext } from "App";
import { Bitburner } from "bitburner.types";
import { parseInputNumber } from "util/format";

const BITNODES: { n: number; name: string; maxSf: number; note: string }[] = [
    { n: 1, name: "Source Genesis", maxSf: 3, note: "Core stat and rep multipliers" },
    { n: 2, name: "Rise of the Underworld", maxSf: 3, note: "Unlocks Gangs in all BitNodes" },
    { n: 3, name: "Corporatocracy", maxSf: 3, note: "Unlocks Corporation API and management" },
    { n: 4, name: "The Singularity", maxSf: 3, note: "Unlocks Singularity NS functions (lower RAM at Lv2/3)" },
    { n: 5, name: "Artificial Intelligence", maxSf: 3, note: "Unlocks Intelligence, Formulas.exe, and getBitNodeMultipliers" },
    { n: 6, name: "Bladeburners", maxSf: 3, note: "Unlocks Bladeburner division in all BitNodes" },
    { n: 7, name: "Bladeburners 2079", maxSf: 3, note: "Unlocks Bladeburner NS API" },
    { n: 8, name: "Ghost of Wall Street", maxSf: 3, note: "WSE account, shorting (Lv2), limit/stop orders (Lv3)" },
    { n: 9, name: "Hacktocracy", maxSf: 3, note: "Unlocks Hacknet Servers and starting upgraded server" },
    { n: 10, name: "Digital Carbon", maxSf: 3, note: "Unlocks Sleeves and Sleeve API" },
    { n: 11, name: "The Big Crash", maxSf: 3, note: "Boosts company salary, rep gain, and reduces aug cost scaling" },
    { n: 12, name: "The Recursion", maxSf: 9999, note: "Uncapped level; boosts NeuroFlux Governor and weakens BN12" },
    { n: 13, name: "They're lunatics", maxSf: 3, note: "Unlocks Stanek's Gift and expands grid size" },
    { n: 14, name: "IPvGO Subnet Takeover", maxSf: 3, note: "Boosts IPvGO bonuses, unlocks cheat API and bonus power" },
    { n: 15, name: "The Darknet", maxSf: 3, note: "Unlocks TOR, DarkscapeNavigator.exe, full darknet, and Charisma/auth speed bonuses" },
];

type BooleanBitNodeOption = Exclude<
    keyof Bitburner.BitNodeOptions,
    "sourceFileOverrides" | "intelligenceOverride"
>;

const BITNODE_OPTION_FLAGS: { key: BooleanBitNodeOption; label: string; desc: string }[] = [
    {
        key: "restrictHomePCUpgrade",
        label: "Restrict Home PC Upgrades",
        desc: "Prevents upgrading home RAM and cores beyond starting caps",
    },
    {
        key: "disableGang",
        label: "Disable Gang",
        desc: "Disables gang mechanics in the current BitNode",
    },
    {
        key: "disableCorporation",
        label: "Disable Corporation",
        desc: "Disables creating or managing a Corporation",
    },
    {
        key: "disableBladeburner",
        label: "Disable Bladeburner",
        desc: "Disables joining or running Bladeburner",
    },
    {
        key: "disable4SData",
        label: "Disable 4S Market Data",
        desc: "Disables purchasing 4S Market Data and TIX API access",
    },
    {
        key: "disableHacknetServer",
        label: "Disable Hacknet Servers",
        desc: "Forces standard Hacknet Nodes instead of Hacknet Servers",
    },
    {
        key: "disableSleeveExpAndAugmentation",
        label: "Disable Sleeve Exp & Augs",
        desc: "Disables sleeve experience gain and sleeve augmentations",
    },
];

export default observer(function BitNodeSection() {
    const store = useContext(FileContext);
    const player = store.player.data;
    const sfMap = store.sourceFilesMap;
    const bnOpts = store.bitNodeOptions;

    const [overrideBn, setOverrideBn] = useState("1");
    const [overrideLvl, setOverrideLvl] = useState("0");

    const currentBn = player.bitNodeN ?? 1;
    const overrides = bnOpts.sourceFileOverrides?.data ?? [];

    const setAllSourceFiles = (level: number) => {
        for (const bn of BITNODES) {
            store.setSourceFileLevel(bn.n, level);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Active BitNode */}
            <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-gray-100">Active BitNode</h2>
                        <p className="text-xs text-gray-400">
                            Changes your current BitNode number (`bitNodeN`). Game multipliers and stat formulas recalculate on reload.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <select
                            className="bg-gray-950 rounded border border-gray-600 px-3 py-1.5 text-sm text-gray-100 outline-none focus:border-green-700"
                            value={BITNODES.some((b) => b.n === currentBn) ? currentBn : "custom"}
                            onChange={(e) => {
                                const v = Number(e.currentTarget.value);
                                if (!isNaN(v)) store.updatePlayer({ bitNodeN: v });
                            }}
                        >
                            {BITNODES.map((bn) => (
                                <option key={bn.n} value={bn.n}>
                                    BN{bn.n}: {bn.name}
                                </option>
                            ))}
                            {!BITNODES.some((b) => b.n === currentBn) && (
                                <option value="custom">Custom (BN{currentBn})</option>
                            )}
                        </select>
                        <input
                            type="number"
                            min={1}
                            className="w-20 bg-transparent rounded border border-gray-600 px-2 py-1.5 text-sm text-gray-100 font-mono outline-none focus:border-green-700"
                            value={currentBn}
                            onChange={(e) => {
                                const n = parseInputNumber(e.currentTarget.value);
                                if (!isNaN(n) && n >= 1) store.updatePlayer({ bitNodeN: Math.floor(n) });
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Owned Source Files */}
            <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-green-400">
                            Owned Source Files ({sfMap.size} unlocked)
                        </h3>
                        <p className="text-xs text-gray-400">
                            Set level to 0 to remove a Source File. BN12 supports arbitrary levels above 3.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200 transition-colors"
                            onClick={() => setAllSourceFiles(3)}
                        >
                            All Lv 3
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-300 hover:text-green-300 transition-colors"
                            onClick={() => setAllSourceFiles(1)}
                        >
                            All Lv 1
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-red-950 text-xs text-gray-400 hover:text-red-300 transition-colors"
                            onClick={() => setAllSourceFiles(0)}
                        >
                            Clear All
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {BITNODES.map((bn) => {
                        const lvl = sfMap.get(bn.n) ?? 0;
                        const isUncapped = bn.n === 12;
                        return (
                            <div
                                key={bn.n}
                                className={`bg-gray-900 rounded border p-3 flex flex-col gap-2 ${lvl > 0 ? "border-green-800 shadow shadow-green-900/50" : "border-gray-800"
                                    }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <div className="text-sm font-bold text-gray-100">
                                            SF-{bn.n}: {bn.name}
                                        </div>
                                        <div className="text-xs text-gray-400">{bn.note}</div>
                                    </div>
                                    <span
                                        className={`text-xs px-2 py-0.5 rounded font-mono shrink-0 ${lvl > 0
                                                ? "bg-green-950 text-green-300 border border-green-800"
                                                : "bg-gray-800 text-gray-500"
                                            }`}
                                    >
                                        Lv {lvl}
                                    </span>
                                </div>

                                <div className="flex items-center gap-1.5 mt-auto pt-1">
                                    {!isUncapped ? (
                                        [0, 1, 2, 3].map((preset) => (
                                            <button
                                                key={preset}
                                                className={`flex-1 py-1 rounded text-xs font-mono transition-colors ${lvl === preset
                                                        ? "bg-green-800 text-green-100 font-bold"
                                                        : "bg-gray-800 hover:bg-gray-700 text-gray-300"
                                                    }`}
                                                onClick={() => store.setSourceFileLevel(bn.n, preset)}
                                            >
                                                {preset}
                                            </button>
                                        ))
                                    ) : (
                                        <>
                                            <button
                                                className="px-2.5 py-1 rounded bg-gray-800 hover:bg-gray-700 text-xs text-gray-200"
                                                onClick={() => store.setSourceFileLevel(12, Math.max(0, lvl - 1))}
                                            >
                                                -1
                                            </button>
                                            <input
                                                type="number"
                                                min={0}
                                                className="w-full bg-transparent rounded border border-gray-600 px-2 py-1 text-xs text-gray-100 font-mono text-center outline-none focus:border-green-700"
                                                value={lvl}
                                                onChange={(e) => {
                                                    const n = parseInputNumber(e.currentTarget.value);
                                                    if (!isNaN(n)) store.setSourceFileLevel(12, n);
                                                }}
                                            />
                                            <button
                                                className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                                                onClick={() => store.setSourceFileLevel(12, lvl + 1)}
                                            >
                                                +1
                                            </button>
                                            <button
                                                className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                                                onClick={() => store.setSourceFileLevel(12, lvl + 10)}
                                            >
                                                +10
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* BitNode Options & Overrides */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Challenge Flags */}
                <div className="bg-gray-900 rounded border border-gray-700 p-4 flex flex-col gap-3">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-green-400">
                        BitNode Options (`bitNodeOptions`)
                    </h3>
                    <div className="flex flex-col gap-2">
                        {BITNODE_OPTION_FLAGS.map((flag) => (
                            <label
                                key={flag.key}
                                className="flex items-start gap-2.5 p-2 rounded bg-gray-950/60 hover:bg-gray-800/70 cursor-pointer"
                            >
                                <input
                                    type="checkbox"
                                    className="mt-0.5 accent-green-500"
                                    checked={!!bnOpts[flag.key]}
                                    onChange={(e) =>
                                        store.updateBitNodeOptions({ [flag.key]: e.currentTarget.checked })
                                    }
                                />
                                <div>
                                    <div className="text-sm text-gray-100 font-medium">{flag.label}</div>
                                    <div className="text-xs text-gray-400">{flag.desc}</div>
                                </div>
                            </label>
                        ))}
                    </div>

                    <div className="border-t border-gray-800 pt-3 flex items-center justify-between gap-2">
                        <div>
                            <div className="text-sm text-gray-200 font-medium">Intelligence Override</div>
                            <div className="text-xs text-gray-400">Leave blank for normal Intelligence</div>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <input
                                type="number"
                                min={0}
                                placeholder="None"
                                className="w-24 bg-transparent rounded border border-gray-600 px-2 py-1 text-xs text-gray-100 font-mono outline-none focus:border-green-700"
                                value={bnOpts.intelligenceOverride ?? ""}
                                onChange={(e) => {
                                    const raw = e.currentTarget.value.trim();
                                    if (raw === "") {
                                        const next = { ...bnOpts };
                                        delete next.intelligenceOverride;
                                        store.updatePlayer({ bitNodeOptions: next });
                                    } else {
                                        const n = parseInputNumber(raw);
                                        if (!isNaN(n)) store.updateBitNodeOptions({ intelligenceOverride: Math.max(0, Math.floor(n)) });
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* Source File Overrides */}
                <div className="bg-gray-900 rounded border border-gray-700 p-4 flex flex-col gap-3">
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-green-400">
                            Source File Overrides
                        </h3>
                        <p className="text-xs text-gray-400">
                            Temporarily cap or disable owned Source Files for the current BitNode run.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            className="bg-gray-950 rounded border border-gray-600 px-2 py-1 text-xs text-gray-100 outline-none focus:border-green-700"
                            value={overrideBn}
                            onChange={(e) => setOverrideBn(e.currentTarget.value)}
                        >
                            {BITNODES.map((bn) => (
                                <option key={bn.n} value={bn.n}>
                                    SF-{bn.n} ({bn.name})
                                </option>
                            ))}
                        </select>
                        <input
                            type="number"
                            min={0}
                            className="w-20 bg-transparent rounded border border-gray-600 px-2 py-1 text-xs text-gray-100 font-mono outline-none focus:border-green-700"
                            value={overrideLvl}
                            onChange={(e) => setOverrideLvl(e.currentTarget.value)}
                            placeholder="Level"
                        />
                        <button
                            className="px-3 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200 transition-colors"
                            onClick={() => {
                                const bn = Number(overrideBn);
                                const lvl = parseInputNumber(overrideLvl);
                                if (!isNaN(bn) && !isNaN(lvl)) {
                                    store.setSourceFileOverride(bn, lvl);
                                }
                            }}
                        >
                            Add / Update
                        </button>
                    </div>

                    {overrides.length === 0 ? (
                        <div className="text-xs text-gray-500 italic py-2">No active Source File overrides.</div>
                    ) : (
                        <div className="flex flex-col gap-1.5">
                            {overrides.map(([bn, lvl]) => (
                                <div
                                    key={bn}
                                    className="flex items-center justify-between bg-gray-950/70 rounded border border-gray-800 px-3 py-1.5 text-xs"
                                >
                                    <span className="text-gray-200 font-mono">
                                        SF-{bn} overridden to Lv {lvl}
                                    </span>
                                    <button
                                        className="text-red-400 hover:text-red-300"
                                        onClick={() => store.setSourceFileOverride(Number(bn), null)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
});