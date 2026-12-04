import { useContext, useState } from "react";
import { runInAction } from "mobx";
import { observer } from "mobx-react-lite";
import { FileContext } from "App";
import { parseInputNumber } from "util/format";

interface GoOpponentStats {
    rep?: number;
    favor?: number;
    wins?: number;
    losses?: number;
    nodes?: number;
    nodePower?: number;
    winStreak?: number;
    oldWinStreak?: number;
    highestWinStreak?: number;
}

function formatCycles(cycles: number): string {
    const sec = Math.floor(Math.max(0, cycles) / 5);
    if (sec === 0) return "0s";
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return h ? `${h}h ${m}m` : `${m}m ${sec % 60}s`;
}

export default observer(function GoSection() {
    const ctx = useContext(FileContext);
    const raw = (ctx.save?.data as any)?.GoSave;
    const [bulkPower, setBulkPower] = useState("100000");

    if (!raw) return <span className="text-gray-500">No IPvGO data.</span>;

    const stats: Record<string, GoOpponentStats> = raw.stats ?? {};
    const storedCycles: number = raw.storedCycles ?? 0;

    const setStoredCycles = (cycles: number) => {
        runInAction(() => {
            raw.storedCycles = Math.max(0, Math.floor(cycles));
        });
    };

    const updateStat = (opponent: string, field: keyof GoOpponentStats, val: string) => {
        const n = parseInputNumber(val);
        if (isNaN(n)) return;
        runInAction(() => {
            if (!raw.stats[opponent]) raw.stats[opponent] = {};
            raw.stats[opponent][field] = n;
        });
    };

    const boostAllOpponents = () => {
        const power = parseInputNumber(bulkPower);
        if (isNaN(power) || power < 0) return;
        runInAction(() => {
            for (const opp of Object.keys(stats)) {
                raw.stats[opp].nodePower = power;
                raw.stats[opp].nodes = Math.max(raw.stats[opp].nodes ?? 0, Math.floor(power));
            }
        });
    };

    const resetCheatCounters = () => {
        if (!raw.currentGame) return;
        runInAction(() => {
            raw.currentGame.cheatCount = 0;
            raw.currentGame.cheatCountForWhite = 0;
        });
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Global IPvGO Controls */}
            <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-lg font-bold text-gray-100">IPvGO</h2>
                        <p className="text-xs text-gray-400">
                            Edit offline bonus cycles, opponent stats, node power, reputation, and cheat state.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <input
                            type="number"
                            min={0}
                            className="w-28 bg-transparent rounded border border-gray-600 px-2 py-1 text-xs font-mono text-gray-100 outline-none focus:border-green-700"
                            value={bulkPower}
                            onChange={(e) => setBulkPower(e.currentTarget.value)}
                        />
                        <button
                            className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200"
                            onClick={boostAllOpponents}
                        >
                            Set All Node Power
                        </button>
                        {raw.currentGame && (
                            <button
                                className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                                onClick={resetCheatCounters}
                            >
                                Reset Cheat Count
                            </button>
                        )}
                    </div>
                </div>

                <div className="flex flex-wrap items-end gap-4 border-t border-gray-800 pt-3 text-xs">
                    <label className="flex flex-col gap-1">
                        <span className="text-gray-400">
                            Stored Cycles (<span className="text-green-400 font-mono">{formatCycles(storedCycles)}</span>)
                        </span>
                        <div className="flex gap-1.5">
                            <input
                                className="bg-transparent w-36 rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                type="number"
                                min={0}
                                value={storedCycles}
                                onChange={(e) => {
                                    const n = parseInputNumber(e.currentTarget.value);
                                    if (!isNaN(n)) setStoredCycles(n);
                                }}
                            />
                            <button
                                className="px-2 py-1 rounded bg-gray-800 hover:bg-green-900 text-gray-200"
                                onClick={() => setStoredCycles(storedCycles + 432000)}
                            >
                                +24h
                            </button>
                            <button
                                className="px-2 py-1 rounded bg-gray-800 hover:bg-red-950 text-gray-400 hover:text-red-300"
                                onClick={() => setStoredCycles(0)}
                            >
                                Zero
                            </button>
                        </div>
                    </label>

                    <label className="flex items-center gap-2 pb-1.5 cursor-pointer text-gray-300">
                        <input
                            type="checkbox"
                            className="accent-green-500"
                            checked={!!raw.moveOrCheatViaApi}
                            onChange={(e) => {
                                const v = e.currentTarget.checked;
                                runInAction(() => {
                                    raw.moveOrCheatViaApi = v;
                                });
                            }}
                        />
                        <span>Move or Cheat Via API</span>
                    </label>
                </div>
            </div>

            {/* Opponent Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(stats).map(([opponent, s]) => {
                    // Bitburner v3 uses `rep`; older v2 saves used `favor`
                    const repField: keyof GoOpponentStats = "rep" in s || !("favor" in s) ? "rep" : "favor";
                    const fields: { key: keyof GoOpponentStats; label: string }[] = [
                        { key: "wins", label: "Wins" },
                        { key: "losses", label: "Losses" },
                        { key: "winStreak", label: "Win Streak" },
                        { key: "highestWinStreak", label: "Best Streak" },
                        { key: "nodes", label: "Nodes" },
                        { key: "nodePower", label: "Node Power" },
                        { key: repField, label: repField === "rep" ? "Faction Rep" : "Favor" },
                        { key: "oldWinStreak", label: "Prev Streak" },
                    ];

                    return (
                        <div
                            key={opponent}
                            className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-3 flex flex-col gap-2"
                        >
                            <span className="text-base font-bold text-gray-100">{opponent}</span>
                            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                                {fields.map(({ key, label }) => (
                                    <label key={key} className="flex flex-col gap-0.5">
                                        <span className="text-gray-400">{label}</span>
                                        <input
                                            className="bg-transparent rounded border border-gray-600 px-1.5 py-0.5 font-mono text-gray-100 outline-none focus:border-green-700"
                                            type="number"
                                            step="any"
                                            value={s[key] ?? 0}
                                            onChange={(e) => updateStat(opponent, key, e.currentTarget.value)}
                                        />
                                    </label>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
});