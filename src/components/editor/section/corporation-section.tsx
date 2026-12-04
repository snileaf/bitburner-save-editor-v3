import { useCallback, useContext, useState } from "react";
import { observer } from "mobx-react-lite";
import { FileContext } from "App";
import { formatMoney, formatNumber, parseInputNumber } from "util/format";

const ALL_UNLOCKS: string[] = [
    "Export",
    "Smart Supply",
    "Market Research - Demand",
    "Market Data - Competition",
    "VeChain",
    "Shady Accounting",
    "Government Partnership",
    "Warehouse API",
    "Office API",
];

const ALL_UPGRADES: string[] = [
    "Smart Factories",
    "Smart Storage",
    "DreamSense",
    "Wilson Analytics",
    "Nuoptimal Nootropic Injector Implants",
    "Speech Processor Implants",
    "Neural Accelerators",
    "FocusWires",
    "ABC SalesBots",
    "Project Insight",
];

function formatCycles(cycles: number): string {
    const sec = Math.floor(Math.max(0, cycles) / 5);
    if (sec === 0) return "0s";
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return h ? `${h}h ${m}m` : `${m}m ${sec % 60}s`;
}

function NumField({
    label,
    value,
    displayValue,
    onChange,
}: {
    label: string;
    value: number;
    displayValue?: string;
    onChange: (v: number) => void;
}) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(String(value));

    const commit = () => {
        const n = parseInputNumber(draft);
        if (!isNaN(n)) onChange(n);
        setEditing(false);
    };

    if (editing) {
        return (
            <div className="flex flex-col gap-1">
                <span className="text-xs text-gray-400">{label}</span>
                <input
                    autoFocus
                    className="w-36 bg-gray-900 border border-green-700 text-green-300 px-2 py-1 text-sm font-mono rounded focus:outline-none focus:border-green-400"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onBlur={commit}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") commit();
                        if (e.key === "Escape") setEditing(false);
                    }}
                />
            </div>
        );
    }

    return (
        <button
            className="flex flex-col gap-1 text-left border border-gray-700 rounded px-3 py-2 hover:border-green-700 hover:bg-gray-800 transition-colors"
            onClick={() => {
                setDraft(String(value));
                setEditing(true);
            }}
            title="Click to edit"
        >
            <span className="text-xs text-gray-400">{label}</span>
            <span className="text-green-300 text-sm font-mono">{displayValue ?? formatNumber(value)}</span>
        </button>
    );
}

export default observer(function CorporationSection() {
    const { corporation } = useContext(FileContext);
    const [bulkUpgradeLvl, setBulkUpgradeLvl] = useState("50");

    const setFunds = useCallback((v: number) => corporation!.updateCorporation({ funds: v }), [corporation]);
    const setName = useCallback((v: string) => corporation!.updateCorporation({ name: v }), [corporation]);

    if (!corporation) return null;

    const corp = corporation.data;
    const unlockSet = new Set<string>(corp.unlocks?.data ?? []);
    const upgrades: Record<string, { level: number }> = corp.upgrades ?? {};
    const divisions: [string, any][] = corp.divisions?.data ?? [];

    const unlockAll = () => {
        for (const u of ALL_UNLOCKS) {
            if (!unlockSet.has(u)) corporation.toggleCorporationUnlock(u);
        }
    };

    const setAllUpgrades = () => {
        const lvl = parseInputNumber(bulkUpgradeLvl);
        if (isNaN(lvl) || lvl < 0) return;
        for (const u of ALL_UPGRADES) {
            if (upgrades[u]) corporation.updateCorporationUpgrade(u, Math.floor(lvl));
        }
    };

    return (
        <div className="w-full flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-green-900 pb-1">
                <h2 className="text-green-400 text-lg font-bold tracking-wider uppercase">Corporation</h2>
                <div className="flex gap-2">
                    <button
                        className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                        onClick={() => corporation.updateCorporation({ storedCycles: (corp.storedCycles ?? 0) + 432000 })}
                    >
                        +24h Bonus Time
                    </button>
                    <button
                        className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                        onClick={() => corporation.updateCorporation({ shareSaleCooldown: 0 })}
                    >
                        Clear Share Cooldown
                    </button>
                </div>
            </div>

            {/* General */}
            <section className="flex flex-col gap-3">
                <h3 className="text-green-500 text-sm font-semibold uppercase tracking-wider">General</h3>
                <div className="flex flex-wrap gap-3 items-start">
                    <NameField label="Name" value={corp.name ?? ""} onChange={setName} />
                    <NumField
                        label="Funds"
                        value={corp.funds ?? 0}
                        displayValue={formatMoney(corp.funds ?? 0)}
                        onChange={setFunds}
                    />
                    <NumField
                        label={`Stored Cycles (${formatCycles(corp.storedCycles ?? 0)})`}
                        value={corp.storedCycles ?? 0}
                        onChange={(v) => corporation.updateCorporation({ storedCycles: Math.max(0, Math.floor(v)) })}
                    />
                    <NumField
                        label="Owned Shares"
                        value={corp.numShares ?? 0}
                        onChange={(v) => corporation.updateCorporation({ numShares: Math.max(0, Math.floor(v)) })}
                    />
                    <NumField
                        label="Issued Shares"
                        value={corp.issuedShares ?? 0}
                        onChange={(v) => corporation.updateCorporation({ issuedShares: Math.max(0, Math.floor(v)) })}
                    />
                    <NumField
                        label="Dividend Rate (0-1)"
                        value={corp.dividendRate ?? 0}
                        displayValue={`${((corp.dividendRate ?? 0) * 100).toFixed(1)}%`}
                        onChange={(v) => corporation.updateCorporation({ dividendRate: Math.max(0, Math.min(1, v)) })}
                    />
                    <NumField
                        label="Share Sale Cooldown"
                        value={corp.shareSaleCooldown ?? 0}
                        onChange={(v) => corporation.updateCorporation({ shareSaleCooldown: Math.max(0, Math.floor(v)) })}
                    />
                    <div className="flex flex-col gap-1 border border-gray-700 rounded px-3 py-2">
                        <span className="text-xs text-gray-400">Public</span>
                        <select
                            className="bg-gray-900 text-green-300 text-sm border-none focus:outline-none"
                            value={corp.public ? "true" : "false"}
                            onChange={(e) => corporation.updateCorporation({ public: e.target.value === "true" })}
                        >
                            <option value="false">Private</option>
                            <option value="true">Public</option>
                        </select>
                    </div>
                </div>
            </section>

            {/* Upgrades */}
            <section className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-green-500 text-sm font-semibold uppercase tracking-wider">Upgrades</h3>
                    <div className="flex items-center gap-1.5">
                        <input
                            type="number"
                            min={0}
                            className="w-20 bg-transparent rounded border border-gray-600 px-2 py-0.5 text-xs font-mono text-gray-100 outline-none focus:border-green-700"
                            value={bulkUpgradeLvl}
                            onChange={(e) => setBulkUpgradeLvl(e.currentTarget.value)}
                        />
                        <button
                            className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200"
                            onClick={setAllUpgrades}
                        >
                            Set All Upgrades
                        </button>
                    </div>
                </div>
                <div className="flex flex-wrap gap-3">
                    {ALL_UPGRADES.map((name) => {
                        const current = upgrades[name]?.level ?? 0;
                        return (
                            <NumField
                                key={name}
                                label={name}
                                value={current}
                                onChange={(v) => corporation.updateCorporationUpgrade(name, Math.max(0, Math.floor(v)))}
                            />
                        );
                    })}
                </div>
            </section>

            {/* Unlocks */}
            <section className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                    <h3 className="text-green-500 text-sm font-semibold uppercase tracking-wider">Unlocks</h3>
                    <button
                        className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200"
                        onClick={unlockAll}
                    >
                        Unlock All
                    </button>
                </div>
                <div className="flex flex-wrap gap-2">
                    {ALL_UNLOCKS.map((name) => {
                        const active = unlockSet.has(name);
                        return (
                            <button
                                key={name}
                                onClick={() => corporation.toggleCorporationUnlock(name)}
                                className={`px-3 py-1.5 rounded border text-sm transition-colors ${active
                                        ? "border-green-500 bg-green-900/30 text-green-300"
                                        : "border-gray-700 bg-transparent text-gray-500 hover:border-gray-500"
                                    }`}
                            >
                                {name}
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Divisions */}
            {divisions.length > 0 && (
                <section className="flex flex-col gap-3">
                    <h3 className="text-green-500 text-sm font-semibold uppercase tracking-wider">Divisions</h3>
                    <div className="flex flex-col gap-4">
                        {divisions.map(([divName, divObj]) => {
                            const d = divObj?.data ?? {};
                            return (
                                <div key={divName} className="border border-gray-700 rounded p-3 flex flex-col gap-3">
                                    <span className="text-green-400 font-semibold">
                                        {divName} <span className="text-gray-500 font-normal text-xs">({d.type})</span>
                                    </span>
                                    <div className="flex flex-wrap gap-3">
                                        <NumField
                                            label="Research Points"
                                            value={d.researchPoints ?? 0}
                                            onChange={(v) => corporation.updateCorporationDivision(divName, { researchPoints: v })}
                                        />
                                        <NumField
                                            label="Awareness"
                                            value={d.awareness ?? 0}
                                            onChange={(v) => corporation.updateCorporationDivision(divName, { awareness: v })}
                                        />
                                        <NumField
                                            label="Popularity"
                                            value={d.popularity ?? 0}
                                            onChange={(v) => corporation.updateCorporationDivision(divName, { popularity: v })}
                                        />
                                        <NumField
                                            label="Production Mult"
                                            value={d.productionMult ?? 1}
                                            onChange={(v) => corporation.updateCorporationDivision(divName, { productionMult: v })}
                                        />
                                        {typeof d.numAdVerts === "number" && (
                                            <NumField
                                                label="AdVerts"
                                                value={d.numAdVerts}
                                                onChange={(v) =>
                                                    corporation.updateCorporationDivision(divName, { numAdVerts: Math.max(0, Math.floor(v)) })
                                                }
                                            />
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}
        </div>
    );
});

function NameField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(value);

    const commit = () => {
        onChange(draft);
        setEditing(false);
    };

    if (editing) {
        return (
            <div className="flex flex-col gap-1">
                <span className="text-xs text-gray-400">{label}</span>
                <input
                    autoFocus
                    className="bg-gray-900 border border-green-700 text-green-300 px-2 py-1 text-sm rounded focus:outline-none focus:border-green-400"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onBlur={commit}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") commit();
                        if (e.key === "Escape") setEditing(false);
                    }}
                />
            </div>
        );
    }

    return (
        <button
            className="flex flex-col gap-1 text-left border border-gray-700 rounded px-3 py-2 hover:border-green-700 hover:bg-gray-800 transition-colors"
            onClick={() => {
                setDraft(value);
                setEditing(true);
            }}
            title="Click to edit"
        >
            <span className="text-xs text-gray-400">{label}</span>
            <span className="text-green-300 text-sm font-mono">{value}</span>
        </button>
    );
}