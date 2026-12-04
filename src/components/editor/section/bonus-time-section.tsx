import { useContext, useState } from "react";
import { observer } from "mobx-react-lite";

import { FileContext } from "App";
import { BonusTimeEntry } from "store/file.store";
import { Bitburner } from "bitburner.types";
import { parseInputNumber } from "util/format";

// Bitburner runs at 200ms per cycle (5 cycles = 1 second of game time)
const CYCLES_PER_SECOND = 5;
const CYCLES_PER_MINUTE = CYCLES_PER_SECOND * 60;
const CYCLES_PER_HOUR = CYCLES_PER_MINUTE * 60;
const CYCLES_PER_DAY = CYCLES_PER_HOUR * 24;

const PRESETS = [
    { label: "+1h", cycles: CYCLES_PER_HOUR },
    { label: "+6h", cycles: CYCLES_PER_HOUR * 6 },
    { label: "+24h", cycles: CYCLES_PER_DAY },
    { label: "+7d", cycles: CYCLES_PER_DAY * 7 },
];

function formatCyclesAsDuration(cycles: number): string {
    const totalSec = Math.floor(Math.max(0, cycles) / CYCLES_PER_SECOND);
    if (totalSec === 0) return "0s";
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    const parts: string[] = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);
    return parts.join(" ");
}

const BonusCard = observer(function BonusCard({ entry }: { entry: BonusTimeEntry }) {
    const store = useContext(FileContext);
    const [hoursInput, setHoursInput] = useState("");

    const applyHours = () => {
        const h = parseInputNumber(hoursInput);
        if (!isNaN(h) && h >= 0) {
            store.setBonusCycles(entry.id, Math.round(h * CYCLES_PER_HOUR));
            setHoursInput("");
        }
    };

    return (
        <div
            className={`bg-gray-900 rounded border p-4 flex flex-col gap-2.5 ${entry.available
                    ? "border-gray-700 shadow shadow-green-700"
                    : "border-gray-800 opacity-50"
                }`}
        >
            <div className="flex items-start justify-between gap-2">
                <div>
                    <div className="text-base font-bold text-gray-100">{entry.label}</div>
                    {entry.note && <div className="text-xs text-gray-400">{entry.note}</div>}
                </div>
                <span
                    className={`text-xs px-2 py-0.5 rounded font-mono ${entry.available
                            ? "bg-green-950 text-green-300 border border-green-800"
                            : "bg-gray-800 text-gray-500"
                        }`}
                >
                    {entry.available ? formatCyclesAsDuration(entry.cycles) : "Inactive"}
                </span>
            </div>

            {entry.available && (
                <>
                    <label className="flex flex-col gap-1">
                        <span className="text-xs text-gray-400">Stored Cycles (5 cycles = 1s)</span>
                        <input
                            type="number"
                            min={0}
                            className="bg-transparent rounded border border-gray-600 px-2 py-1 text-sm text-gray-100 outline-none focus:border-green-700 font-mono"
                            value={entry.cycles}
                            onChange={(e) => {
                                const n = parseInputNumber(e.currentTarget.value);
                                if (!isNaN(n)) store.setBonusCycles(entry.id, n);
                            }}
                        />
                    </label>

                    <div className="flex items-center gap-1.5">
                        <input
                            type="number"
                            min={0}
                            step="any"
                            placeholder="Set hours..."
                            className="w-full bg-transparent rounded border border-gray-700 px-2 py-1 text-xs text-gray-200 outline-none focus:border-green-700"
                            value={hoursInput}
                            onChange={(e) => setHoursInput(e.currentTarget.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") applyHours();
                            }}
                        />
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200 hover:text-green-300 transition-colors shrink-0"
                            onClick={applyHours}
                        >
                            Set hrs
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                        {PRESETS.map((p) => (
                            <button
                                key={p.label}
                                className="px-2 py-0.5 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-300 hover:text-green-300 transition-colors"
                                onClick={() => store.addBonusCycles(entry.id, p.cycles)}
                            >
                                {p.label}
                            </button>
                        ))}
                        <button
                            className="px-2 py-0.5 rounded bg-gray-800 hover:bg-red-950 text-xs text-gray-400 hover:text-red-300 transition-colors ml-auto"
                            onClick={() => store.setBonusCycles(entry.id, 0)}
                        >
                            Zero
                        </button>
                    </div>
                </>
            )}
        </div>
    );
});

export default observer(function BonusTimeSection() {
    const store = useContext(FileContext);
    const [bulkHours, setBulkHours] = useState("24");

    const coreEntries = store.bonusTimeEntries.filter((e) => e.category === "Core Subsystems");
    const sleeveEntries = store.bonusTimeEntries.filter((e) => e.category === "Sleeves");

    const lastExportBonus = (store.save?.data as any)?.[Bitburner.SaveDataKey.LastExportBonus] ?? 0;

    const applyBulkSet = (category?: BonusTimeEntry["category"]) => {
        const h = parseInputNumber(bulkHours);
        if (!isNaN(h) && h >= 0) {
            store.setAllAvailableBonusCycles(Math.round(h * CYCLES_PER_HOUR), category);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Global Bulk Controls */}
            <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-lg font-bold text-gray-100">Bonus Time Control Center</h2>
                        <p className="text-xs text-gray-400">
                            Edit offline bonus cycles across every Bitburner subsystem at once (1 hour = 18,000 cycles).
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <input
                            type="number"
                            min={0}
                            step="any"
                            className="w-24 bg-transparent rounded border border-gray-600 px-2 py-1 text-sm text-gray-100 outline-none focus:border-green-700 font-mono"
                            value={bulkHours}
                            onChange={(e) => setBulkHours(e.currentTarget.value)}
                        />
                        <span className="text-xs text-gray-400">hours</span>
                        <button
                            className="px-3 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200 transition-colors"
                            onClick={() => applyBulkSet()}
                        >
                            Set All Active
                        </button>
                        <button
                            className="px-3 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200 hover:text-green-300 transition-colors"
                            onClick={() => store.addAllAvailableBonusCycles(CYCLES_PER_DAY)}
                        >
                            +24h to All
                        </button>
                        <button
                            className="px-3 py-1 rounded bg-gray-800 hover:bg-red-950 text-xs text-gray-400 hover:text-red-300 transition-colors"
                            onClick={() => store.setAllAvailableBonusCycles(0)}
                        >
                            Zero All
                        </button>
                    </div>
                </div>

                {/* Last Export Bonus quick reset */}
                <div className="border-t border-gray-800 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="text-gray-400">
                        Last Export Bonus:{" "}
                        <span className="text-gray-200 font-mono">
                            {lastExportBonus ? new Date(lastExportBonus).toLocaleString() : "Never"}
                        </span>
                    </div>
                    <div className="flex gap-2">
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-gray-300 hover:text-green-300 transition-colors"
                            onClick={() => {
                                (store.save.data as any)[Bitburner.SaveDataKey.LastExportBonus] = 0;
                            }}
                        >
                            Reset Export Bonus Cooldown
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-gray-300 hover:text-green-300 transition-colors"
                            onClick={() => {
                                (store.save.data as any)[Bitburner.SaveDataKey.LastExportBonus] = Date.now();
                            }}
                        >
                            Set to Now
                        </button>
                    </div>
                </div>
            </div>

            {/* Core Subsystems Grid */}
            <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-green-400">Subsystems</h3>
                    <button
                        className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-300 hover:text-green-300 transition-colors"
                        onClick={() => applyBulkSet("Core Subsystems")}
                    >
                        Set All Subsystems to {bulkHours || "0"}h
                    </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {coreEntries.map((entry) => (
                        <BonusCard key={entry.id} entry={entry} />
                    ))}
                </div>
            </div>

            {/* Sleeves Bonus Time Grid */}
            {sleeveEntries.length > 0 && (
                <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-green-400">
                            Sleeves ({sleeveEntries.length})
                        </h3>
                        <div className="flex gap-2">
                            <button
                                className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-300 hover:text-green-300 transition-colors"
                                onClick={() => applyBulkSet("Sleeves")}
                            >
                                Set All Sleeves to {bulkHours || "0"}h
                            </button>
                            <button
                                className="px-2.5 py-1 rounded bg-gray-800 hover:bg-red-950 text-xs text-gray-400 hover:text-red-300 transition-colors"
                                onClick={() => store.setAllAvailableBonusCycles(0, "Sleeves")}
                            >
                                Zero All Sleeves
                            </button>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {sleeveEntries.map((entry) => (
                            <BonusCard key={entry.id} entry={entry} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
});