import { useContext, useState } from "react";
import { observer } from "mobx-react-lite";

import { FileContext } from "App";
import { Bitburner } from "bitburner.types";
import { parseInputNumber } from "util/format";

const CITIES = Object.values(Bitburner.CityName);

export default observer(function BladeburnerSection() {
    const store = useContext(FileContext);
    const bb = store.bladeburner;
    const [bulkSkillLvl, setBulkSkillLvl] = useState("100");

    if (!bb) {
        return (
            <span className="text-gray-500">
                Bladeburner is not active in this save file (join the Bladeburner division in-game first).
            </span>
        );
    }

    const d = bb.data;
    const skillEntries = Object.entries(d.skills ?? {});
    const cityEntries = Object.entries(d.cities ?? {});
    const contractEntries = Object.entries(d.contracts ?? {});
    const operationEntries = Object.entries(d.operations ?? {});

    const setAllSkills = (level: number) => {
        for (const [name] of skillEntries) {
            bb.updateBladeburnerSkill(name, level);
        }
    };

    const zeroAllCityChaos = () => {
        for (const [cityName] of cityEntries) {
            bb.updateBladeburnerCity(cityName, { chaos: 0 });
        }
    };

    const boostActionCounts = (group: "contracts" | "operations", delta: number) => {
        const entries = group === "contracts" ? contractEntries : operationEntries;
        for (const [name, obj] of entries) {
            bb.updateBladeburnerAction(group, name, { count: Math.max(0, (obj.count ?? 0) + delta) });
        }
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Core Stats */}
            <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-gray-100">Bladeburner Division</h2>
                    <div className="flex gap-2">
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                            onClick={() => bb.updateBladeburner({ storedCycles: (d.storedCycles ?? 0) + 432000 })}
                        >
                            +24h Bonus Time
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                            onClick={() => bb.updateBladeburner({ stamina: d.maxStamina ?? d.stamina })}
                        >
                            Refill Stamina
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                    <label className="flex flex-col gap-1">
                        <span className="text-gray-400">Rank</span>
                        <input
                            type="number"
                            min={0}
                            step="any"
                            className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                            value={d.rank ?? 0}
                            onChange={(e) => {
                                const n = parseInputNumber(e.currentTarget.value);
                                if (!isNaN(n)) bb.updateBladeburner({ rank: Math.max(0, n) });
                            }}
                        />
                    </label>
                    <label className="flex flex-col gap-1">
                        <span className="text-gray-400">Skill Points</span>
                        <input
                            type="number"
                            min={0}
                            className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                            value={d.skillPoints ?? 0}
                            onChange={(e) => {
                                const n = parseInputNumber(e.currentTarget.value);
                                if (!isNaN(n)) bb.updateBladeburner({ skillPoints: Math.max(0, Math.floor(n)) });
                            }}
                        />
                    </label>
                    <label className="flex flex-col gap-1">
                        <span className="text-gray-400">Stamina</span>
                        <input
                            type="number"
                            min={0}
                            step="any"
                            className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                            value={d.stamina ?? 0}
                            onChange={(e) => {
                                const n = parseInputNumber(e.currentTarget.value);
                                if (!isNaN(n)) bb.updateBladeburner({ stamina: Math.max(0, n) });
                            }}
                        />
                    </label>
                    <label className="flex flex-col gap-1">
                        <span className="text-gray-400">BlackOps Done</span>
                        <input
                            type="number"
                            min={0}
                            className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                            value={d.numBlackOpsComplete ?? 0}
                            onChange={(e) => {
                                const n = parseInputNumber(e.currentTarget.value);
                                if (!isNaN(n)) bb.updateBladeburner({ numBlackOpsComplete: Math.max(0, Math.floor(n)) });
                            }}
                        />
                    </label>
                    <label className="flex flex-col gap-1">
                        <span className="text-gray-400">Stored Cycles</span>
                        <input
                            type="number"
                            min={0}
                            className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                            value={d.storedCycles ?? 0}
                            onChange={(e) => {
                                const n = parseInputNumber(e.currentTarget.value);
                                if (!isNaN(n)) bb.updateBladeburner({ storedCycles: Math.max(0, Math.floor(n)) });
                            }}
                        />
                    </label>
                    <label className="flex flex-col gap-1">
                        <span className="text-gray-400">Current City</span>
                        <select
                            className="bg-gray-950 rounded border border-gray-600 px-2 py-1 text-gray-100 outline-none focus:border-green-700"
                            value={d.city ?? Bitburner.CityName.Sector12}
                            onChange={(e) => bb.updateBladeburner({ city: e.currentTarget.value })}
                        >
                            {CITIES.map((c) => (
                                <option key={c} value={c}>
                                    {c}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
            </div>

            {/* Skills */}
            {skillEntries.length > 0 && (
                <div className="bg-gray-900 rounded border border-gray-700 p-4 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-green-400">Skills</h3>
                        <div className="flex items-center gap-1.5">
                            <input
                                type="number"
                                min={0}
                                className="w-20 bg-transparent rounded border border-gray-600 px-2 py-1 text-xs font-mono text-gray-100 outline-none focus:border-green-700"
                                value={bulkSkillLvl}
                                onChange={(e) => setBulkSkillLvl(e.currentTarget.value)}
                            />
                            <button
                                className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200"
                                onClick={() => {
                                    const n = parseInputNumber(bulkSkillLvl);
                                    if (!isNaN(n)) setAllSkills(n);
                                }}
                            >
                                Set All Skills
                            </button>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {skillEntries.map(([name, lvl]) => (
                            <label
                                key={name}
                                className="flex items-center justify-between gap-2 bg-gray-950/60 rounded border border-gray-800 px-2.5 py-1.5 text-xs"
                            >
                                <span className="text-gray-200 truncate">{name}</span>
                                <input
                                    type="number"
                                    min={0}
                                    className="w-20 bg-transparent rounded border border-gray-700 px-1.5 py-0.5 text-right font-mono text-gray-100 outline-none focus:border-green-700"
                                    value={lvl}
                                    onChange={(e) => {
                                        const n = parseInputNumber(e.currentTarget.value);
                                        if (!isNaN(n)) bb.updateBladeburnerSkill(name, n);
                                    }}
                                />
                            </label>
                        ))}
                    </div>
                </div>
            )}

            {/* Cities */}
            {cityEntries.length > 0 && (
                <div className="bg-gray-900 rounded border border-gray-700 p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-green-400">Cities</h3>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                            onClick={zeroAllCityChaos}
                        >
                            Zero Chaos All Cities
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {cityEntries.map(([cityName, rawCity]) => {
                            const c = rawCity.data ?? rawCity;
                            return (
                                <div
                                    key={cityName}
                                    className="bg-gray-950/60 rounded border border-gray-800 p-3 flex flex-col gap-2 text-xs"
                                >
                                    <div className="font-bold text-gray-100">{cityName}</div>
                                    <div className="grid grid-cols-3 gap-1.5">
                                        <label className="flex flex-col gap-0.5">
                                            <span className="text-gray-400">Chaos</span>
                                            <input
                                                type="number"
                                                min={0}
                                                step="any"
                                                className="bg-transparent rounded border border-gray-700 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                                value={c.chaos ?? 0}
                                                onChange={(e) => {
                                                    const n = parseInputNumber(e.currentTarget.value);
                                                    if (!isNaN(n)) bb.updateBladeburnerCity(cityName, { chaos: Math.max(0, n) });
                                                }}
                                            />
                                        </label>
                                        <label className="flex flex-col gap-0.5">
                                            <span className="text-gray-400">Comms</span>
                                            <input
                                                type="number"
                                                min={0}
                                                className="bg-transparent rounded border border-gray-700 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                                value={c.comms ?? 0}
                                                onChange={(e) => {
                                                    const n = parseInputNumber(e.currentTarget.value);
                                                    if (!isNaN(n)) bb.updateBladeburnerCity(cityName, { comms: Math.max(0, Math.floor(n)) });
                                                }}
                                            />
                                        </label>
                                        <label className="flex flex-col gap-0.5">
                                            <span className="text-gray-400">Pop</span>
                                            <input
                                                type="number"
                                                min={0}
                                                className="bg-transparent rounded border border-gray-700 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                                value={Math.floor(c.pop ?? 0)}
                                                onChange={(e) => {
                                                    const n = parseInputNumber(e.currentTarget.value);
                                                    if (!isNaN(n)) bb.updateBladeburnerCity(cityName, { pop: Math.max(0, Math.floor(n)) });
                                                }}
                                            />
                                        </label>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Contracts & Operations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {(
                    [
                        { title: "Contracts", group: "contracts", entries: contractEntries },
                        { title: "Operations", group: "operations", entries: operationEntries },
                    ] as const
                ).map(({ title, group, entries }) =>
                    entries.length > 0 ? (
                        <div key={group} className="bg-gray-900 rounded border border-gray-700 p-4 flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-bold uppercase tracking-wider text-green-400">{title}</h3>
                                <button
                                    className="px-2 py-0.5 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                                    onClick={() => boostActionCounts(group, 100)}
                                >
                                    +100 All Counts
                                </button>
                            </div>
                            <div className="flex flex-col gap-1.5">
                                {entries.map(([name, obj]) => (
                                    <div
                                        key={name}
                                        className="flex items-center justify-between gap-2 bg-gray-950/60 rounded border border-gray-800 px-2.5 py-1.5 text-xs"
                                    >
                                        <span className="text-gray-200 truncate">{name}</span>
                                        <div className="flex items-center gap-2">
                                            <label className="flex items-center gap-1">
                                                <span className="text-gray-500">Cnt</span>
                                                <input
                                                    type="number"
                                                    min={0}
                                                    className="w-16 bg-transparent rounded border border-gray-700 px-1 py-0.5 text-right font-mono text-gray-100 outline-none focus:border-green-700"
                                                    value={obj.count ?? 0}
                                                    onChange={(e) => {
                                                        const n = parseInputNumber(e.currentTarget.value);
                                                        if (!isNaN(n)) bb.updateBladeburnerAction(group, name, { count: Math.max(0, Math.floor(n)) });
                                                    }}
                                                />
                                            </label>
                                            {obj.level !== undefined && (
                                                <label className="flex items-center gap-1">
                                                    <span className="text-gray-500">Lv</span>
                                                    <input
                                                        type="number"
                                                        min={1}
                                                        className="w-14 bg-transparent rounded border border-gray-700 px-1 py-0.5 text-right font-mono text-gray-100 outline-none focus:border-green-700"
                                                        value={obj.level}
                                                        onChange={(e) => {
                                                            const n = parseInputNumber(e.currentTarget.value);
                                                            if (!isNaN(n)) bb.updateBladeburnerAction(group, name, { level: Math.max(1, Math.floor(n)) });
                                                        }}
                                                    />
                                                </label>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : null
                )}
            </div>
        </div>
    );
});