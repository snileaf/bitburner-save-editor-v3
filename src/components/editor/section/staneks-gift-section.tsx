import { useContext, useState } from "react";
import { runInAction } from "mobx";
import { observer } from "mobx-react-lite";
import { FileContext } from "App";
import { parseInputNumber } from "util/format";

interface StanekFragment {
    id: number;
    avgCharge: number;
    numCharge: number;
    rotation: number;
    x: number;
    y: number;
}

const FRAGMENT_LABELS: Record<number, string> = {
    0: "Hacking Skill (S)",
    1: "Hacking Skill (Z)",
    5: "Hacking Speed",
    6: "Hacking Money",
    7: "Hacking Grow",
    10: "Strength",
    12: "Defense",
    14: "Dexterity",
    16: "Agility",
    18: "Charisma",
    20: "Hacknet Production",
    21: "Hacknet Cost",
    25: "Faction & Company Rep",
    27: "Work Money",
    28: "Crime Money",
    30: "Bladeburner Stats",
    100: "Booster (T-shape)",
    101: "Booster (S-shape)",
    102: "Booster (Z-shape)",
    103: "Booster (J-shape)",
    104: "Booster (L-shape)",
    105: "Booster (I-shape)",
    106: "Booster (O-shape)",
    107: "Booster (Cross)",
};

function formatCycles(cycles: number): string {
    const sec = Math.floor(Math.max(0, cycles) / 5);
    if (sec === 0) return "0s";
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return h ? `${h}h ${m}m` : `${m}m ${sec % 60}s`;
}

export default observer(function StaneksGiftSection() {
    const ctx = useContext(FileContext);
    const raw = (ctx.save?.data as any)?.StaneksGiftSave;
    const [bulkCharge, setBulkCharge] = useState("1000");

    if (!raw?.data) return <span className="text-gray-500">No Stanek's Gift data.</span>;

    const gift = raw.data as {
        fragments: StanekFragment[];
        storedCycles: number;
        isBonusCharging?: boolean;
    };
    const fragments = gift.fragments ?? [];

    const setStoredCycles = (cycles: number) => {
        runInAction(() => {
            gift.storedCycles = Math.max(0, Math.floor(cycles));
        });
    };

    const toggleBonusCharging = () => {
        runInAction(() => {
            gift.isBonusCharging = !gift.isBonusCharging;
        });
    };

    const updateFragment = (idx: number, updates: Partial<StanekFragment>) => {
        runInAction(() => {
            Object.assign(gift.fragments[idx], updates);
        });
    };

    const boostAllFragments = () => {
        const val = parseInputNumber(bulkCharge);
        if (isNaN(val) || val < 0) return;
        runInAction(() => {
            for (const f of gift.fragments) {
                if (f.id >= 100) continue; // Booster fragments do not hold charge
                f.numCharge = val;
                f.avgCharge = Math.max(f.avgCharge ?? 0, val);
            }
        });
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Charge Storage */}
            <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3 max-w-2xl">
                <span className="text-lg font-bold text-gray-100">Stanek's Gift Charge Storage</span>
                <label className="flex flex-col gap-1">
                    <span className="text-gray-400 text-xs">
                        Stored Cycles (<span className="text-green-400 font-mono">{formatCycles(gift.storedCycles ?? 0)}</span> | 5 cycles = 1s)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                        <input
                            className="bg-transparent w-44 rounded border border-gray-600 px-2 py-1 text-sm font-mono outline-none focus:border-green-700"
                            type="number"
                            min={0}
                            value={gift.storedCycles ?? 0}
                            onChange={(e) => {
                                const n = parseInputNumber(e.currentTarget.value);
                                if (!isNaN(n)) setStoredCycles(n);
                            }}
                        />
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                            onClick={() => setStoredCycles((gift.storedCycles ?? 0) + 18000)}
                        >
                            +1h
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                            onClick={() => setStoredCycles((gift.storedCycles ?? 0) + 432000)}
                        >
                            +24h
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-red-950 text-xs text-gray-400 hover:text-red-300"
                            onClick={() => setStoredCycles(0)}
                        >
                            Zero
                        </button>
                    </div>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer text-sm">
                    <input
                        type="checkbox"
                        className="accent-green-600 w-4 h-4"
                        checked={!!gift.isBonusCharging}
                        onChange={toggleBonusCharging}
                    />
                    <span className="text-gray-300">Bonus Charging Active</span>
                </label>
            </div>

            {/* Fragments */}
            <div className="bg-gray-900 rounded border border-gray-700 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold uppercase tracking-wider text-green-400">
                        Placed Fragments ({fragments.length})
                    </span>
                    {fragments.length > 0 && (
                        <div className="flex items-center gap-2">
                            <input
                                type="number"
                                min={0}
                                className="w-24 bg-transparent rounded border border-gray-600 px-2 py-1 text-xs font-mono text-gray-100 outline-none focus:border-green-700"
                                value={bulkCharge}
                                onChange={(e) => setBulkCharge(e.currentTarget.value)}
                            />
                            <button
                                className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200"
                                onClick={boostAllFragments}
                            >
                                Set All Fragment Charges
                            </button>
                        </div>
                    )}
                </div>

                {fragments.length === 0 ? (
                    <p className="text-gray-500 text-sm italic">No fragments placed on the board.</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {fragments.map((frag, idx) => {
                            const isBooster = frag.id >= 100;
                            return (
                                <div
                                    key={`${frag.id}-${frag.x}-${frag.y}-${idx}`}
                                    className="bg-gray-950/60 rounded border border-gray-800 p-3 flex flex-col gap-2 text-xs"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-bold text-gray-100">
                                            #{frag.id}: {FRAGMENT_LABELS[frag.id] ?? "Fragment"}
                                        </span>
                                        <span className="text-gray-500 font-mono">
                                            ({frag.x}, {frag.y}) rot {frag.rotation}
                                        </span>
                                    </div>

                                    {!isBooster ? (
                                        <div className="grid grid-cols-2 gap-2">
                                            <label className="flex flex-col gap-0.5">
                                                <span className="text-gray-400">Num Charges</span>
                                                <input
                                                    type="number"
                                                    min={0}
                                                    step="any"
                                                    className="bg-transparent rounded border border-gray-700 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                                    value={frag.numCharge ?? 0}
                                                    onChange={(e) => {
                                                        const n = parseInputNumber(e.currentTarget.value);
                                                        if (!isNaN(n)) updateFragment(idx, { numCharge: Math.max(0, n) });
                                                    }}
                                                />
                                            </label>
                                            <label className="flex flex-col gap-0.5">
                                                <span className="text-gray-400">Avg Charge</span>
                                                <input
                                                    type="number"
                                                    min={0}
                                                    step="any"
                                                    className="bg-transparent rounded border border-gray-700 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                                    value={frag.avgCharge ?? 0}
                                                    onChange={(e) => {
                                                        const n = parseInputNumber(e.currentTarget.value);
                                                        if (!isNaN(n)) updateFragment(idx, { avgCharge: Math.max(0, n) });
                                                    }}
                                                />
                                            </label>
                                        </div>
                                    ) : (
                                        <div className="text-gray-500 italic">Booster fragment (enhances adjacent fragments)</div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
});