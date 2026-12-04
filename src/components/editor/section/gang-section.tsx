import { useContext, useState } from "react";
import { runInAction } from "mobx";
import { observer } from "mobx-react-lite";

import { FileContext } from "App";
import { Bitburner } from "bitburner.types";
import { formatNumber, parseInputNumber } from "util/format";

const ALL_GANG_UPGRADES = [
    // Weapons
    "Baseball Bat",
    "Katana",
    "Glock 18C",
    "P90C",
    "Steyr AUG",
    "AK-47",
    "M15A10 Assault Rifle",
    "AWM Sniper Rifle",
    "Malorian-3516",
    "Hansen-HA7",
    "Arasaka-HJSH18",
    "Militech-M251s",
    "Nokota-D5",
    // Armor
    "Bulletproof Vest",
    "Full Body Armor",
    "Liquid Body Armor",
    "Graphene Plating Armor",
    // Vehicles
    "Ford Flex V20",
    "ATX1070 Superbike",
    "Mercedes-Benz S9001",
    "White Ferrari",
    "Herrera Outlaw GTS",
    "Yaiba ASM-R250 Muramasa",
    "Rayfield Caliburn",
    "Quadra Sport R-7",
    // Rootkits
    "NUKE Rootkit",
    "Soulstealer Rootkit",
    "Demon Rootkit",
    "Hmap Node",
    "Jack the Ripper",
];

const ALL_GANG_AUGS = [
    "Bionic Arms",
    "Bionic Legs",
    "Bionic Spine",
    "BrachiBlades",
    "Nanofiber Weave",
    "Synthetic Heart",
    "Synfibril Muscle",
    "BitWire",
    "Neuralstimulator",
    "DataJack",
    "Graphene Bone Lacings",
];

function formatCycles(cycles: number): string {
    const sec = Math.floor(Math.max(0, cycles) / 5);
    if (sec === 0) return "0s";
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return h ? `${h}h ${m}m` : `${m}m ${sec % 60}s`;
}

export default observer(function GangSection() {
    const ctx = useContext(FileContext);

    const allGangs = ctx.save?.data?.[Bitburner.SaveDataKey.AllGangsSave];
    const playerGang = ctx.save?.data?.PlayerSave?.data?.gang as Bitburner.GangSaveObject | null;
    const [bulkAscPoints, setBulkAscPoints] = useState("1000000");

    if (!allGangs && !playerGang) {
        return <span className="text-gray-500">No gang data in this save file.</span>;
    }

    const updateGang = (updater: (g: Bitburner.GangSaveObject["data"]) => void) => {
        if (!playerGang?.data) return;
        runInAction(() => updater(playerGang.data));
    };

    const updateMember = (idx: number, updater: (m: Bitburner.GangMemberSaveObject["data"]) => void) => {
        const member = playerGang?.data?.members?.[idx];
        if (!member?.data) return;
        runInAction(() => updater(member.data));
    };

    const equipMemberAll = (m: Bitburner.GangMemberSaveObject["data"]) => {
        m.upgrades = Array.from(new Set([...m.upgrades, ...ALL_GANG_UPGRADES]));
        m.augmentations = Array.from(new Set([...m.augmentations, ...ALL_GANG_AUGS]));
    };

    const applyBulkAscPoints = () => {
        const pts = parseInputNumber(bulkAscPoints);
        if (isNaN(pts) || pts < 0) return;
        updateGang((g) => {
            for (const m of g.members) {
                m.data.hack_asc_points = pts;
                m.data.str_asc_points = pts;
                m.data.def_asc_points = pts;
                m.data.dex_asc_points = pts;
                m.data.agi_asc_points = pts;
                m.data.cha_asc_points = pts;
            }
        });
    };

    const claimAllTerritory = () => {
        if (!allGangs || !playerGang?.data) return;
        runInAction(() => {
            for (const name of Object.keys(allGangs)) {
                allGangs[name].territory = name === playerGang.data.facName ? 1 : 0;
            }
        });
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Player's own gang */}
            {playerGang?.data && (
                <div className="flex flex-col gap-4">
                    <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-lg font-bold text-gray-100">
                                Your Gang: {playerGang.data.facName}
                                <span className="ml-2 text-sm font-normal text-gray-400">
                                    ({playerGang.data.isHackingGang ? "Hacking" : "Combat"})
                                </span>
                            </h2>
                            <div className="flex flex-wrap items-center gap-3 text-xs">
                                <label className="flex items-center gap-1.5 cursor-pointer text-gray-300">
                                    <input
                                        type="checkbox"
                                        className="accent-green-500"
                                        checked={playerGang.data.territoryWarfareEngaged}
                                        onChange={(e) => {
                                            const v = e.currentTarget.checked;
                                            updateGang((g) => {
                                                g.territoryWarfareEngaged = v;
                                            });
                                        }}
                                    />
                                    <span>Territory Warfare</span>
                                </label>
                                <label className="flex items-center gap-1.5 cursor-pointer text-gray-300">
                                    <input
                                        type="checkbox"
                                        className="accent-green-500"
                                        checked={playerGang.data.notifyMemberDeath}
                                        onChange={(e) => {
                                            const v = e.currentTarget.checked;
                                            updateGang((g) => {
                                                g.notifyMemberDeath = v;
                                            });
                                        }}
                                    />
                                    <span>Death Notifications</span>
                                </label>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                            <label className="flex flex-col gap-1">
                                <span className="text-gray-400">Respect</span>
                                <input
                                    type="number"
                                    min={0}
                                    step="any"
                                    className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                    value={playerGang.data.respect}
                                    onChange={(e) => {
                                        const n = parseInputNumber(e.currentTarget.value);
                                        if (!isNaN(n)) updateGang((g) => (g.respect = Math.max(0, n)));
                                    }}
                                />
                            </label>

                            <label className="flex flex-col gap-1">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Wanted Level</span>
                                    <button
                                        className="text-green-400 hover:text-green-300"
                                        onClick={() => updateGang((g) => (g.wanted = 1))}
                                    >
                                        Reset to 1
                                    </button>
                                </div>
                                <input
                                    type="number"
                                    min={1}
                                    step="any"
                                    className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                    value={playerGang.data.wanted}
                                    onChange={(e) => {
                                        const n = parseInputNumber(e.currentTarget.value);
                                        if (!isNaN(n)) updateGang((g) => (g.wanted = Math.max(1, n)));
                                    }}
                                />
                            </label>

                            <label className="flex flex-col gap-1">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">
                                        Bonus Cycles ({formatCycles(playerGang.data.storedCycles ?? 0)})
                                    </span>
                                    <button
                                        className="text-green-400 hover:text-green-300"
                                        onClick={() => updateGang((g) => (g.storedCycles = (g.storedCycles ?? 0) + 432000))}
                                    >
                                        +24h
                                    </button>
                                </div>
                                <input
                                    type="number"
                                    min={0}
                                    className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                    value={playerGang.data.storedCycles ?? 0}
                                    onChange={(e) => {
                                        const n = parseInputNumber(e.currentTarget.value);
                                        if (!isNaN(n)) updateGang((g) => (g.storedCycles = Math.max(0, Math.floor(n))));
                                    }}
                                />
                            </label>

                            <label className="flex flex-col gap-1">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">
                                        Territory Cycles ({formatCycles(playerGang.data.storedTerritoryAndPowerCycles ?? 0)})
                                    </span>
                                    <button
                                        className="text-green-400 hover:text-green-300"
                                        onClick={() =>
                                            updateGang(
                                                (g) => (g.storedTerritoryAndPowerCycles = (g.storedTerritoryAndPowerCycles ?? 0) + 432000)
                                            )
                                        }
                                    >
                                        +24h
                                    </button>
                                </div>
                                <input
                                    type="number"
                                    min={0}
                                    className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                    value={playerGang.data.storedTerritoryAndPowerCycles ?? 0}
                                    onChange={(e) => {
                                        const n = parseInputNumber(e.currentTarget.value);
                                        if (!isNaN(n)) {
                                            updateGang((g) => (g.storedTerritoryAndPowerCycles = Math.max(0, Math.floor(n))));
                                        }
                                    }}
                                />
                            </label>
                        </div>

                        {/* Bulk Member Controls */}
                        {playerGang.data.members.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 border-t border-gray-800 pt-3">
                                <button
                                    className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200"
                                    onClick={() =>
                                        updateGang((g) => {
                                            g.members.forEach((m) => equipMemberAll(m.data));
                                        })
                                    }
                                >
                                    Equip All Gear & Augs on Everyone
                                </button>
                                <div className="flex items-center gap-1.5 ml-auto">
                                    <span className="text-xs text-gray-400">Ascension Points:</span>
                                    <input
                                        type="number"
                                        min={0}
                                        className="w-28 bg-transparent rounded border border-gray-600 px-2 py-1 text-xs font-mono text-gray-100 outline-none focus:border-green-700"
                                        value={bulkAscPoints}
                                        onChange={(e) => setBulkAscPoints(e.currentTarget.value)}
                                    />
                                    <button
                                        className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                                        onClick={applyBulkAscPoints}
                                    >
                                        Set All Members
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Editable Members Table */}
                    {playerGang.data.members.length > 0 && (
                        <div className="overflow-x-auto bg-gray-900 rounded border border-gray-700 p-3">
                            <table className="w-full text-xs text-left border-collapse">
                                <thead>
                                    <tr className="text-gray-400 border-b border-gray-700">
                                        <th className="py-1.5 pr-3">Name</th>
                                        <th className="py-1.5 pr-2">Task</th>
                                        <th className="py-1.5 pr-2 text-right">Hack</th>
                                        <th className="py-1.5 pr-2 text-right">Str</th>
                                        <th className="py-1.5 pr-2 text-right">Def</th>
                                        <th className="py-1.5 pr-2 text-right">Dex</th>
                                        <th className="py-1.5 pr-2 text-right">Agi</th>
                                        <th className="py-1.5 pr-2 text-right">Cha</th>
                                        <th className="py-1.5 pr-2 text-right">Gear</th>
                                        <th className="py-1.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {playerGang.data.members.map((m, idx) => (
                                        <tr key={`${m.data.name}-${idx}`} className="border-b border-gray-800 hover:bg-gray-800/40">
                                            <td className="py-1.5 pr-3">
                                                <input
                                                    type="text"
                                                    className="w-28 bg-transparent rounded border border-gray-700 px-1.5 py-0.5 text-gray-200 outline-none focus:border-green-700"
                                                    value={m.data.name}
                                                    onChange={(e) => {
                                                        const v = e.currentTarget.value;
                                                        updateMember(idx, (d) => (d.name = v));
                                                    }}
                                                />
                                            </td>
                                            <td className="py-1.5 pr-2 text-gray-400 whitespace-nowrap">{m.data.task}</td>
                                            {(["hack", "str", "def", "dex", "agi", "cha"] as const).map((stat) => (
                                                <td key={stat} className="py-1.5 pr-2 text-right">
                                                    <input
                                                        type="number"
                                                        min={1}
                                                        className="w-16 bg-transparent rounded border border-gray-700 px-1 py-0.5 text-right font-mono text-gray-200 outline-none focus:border-green-700"
                                                        value={Math.floor(m.data[stat])}
                                                        onChange={(e) => {
                                                            const n = parseInputNumber(e.currentTarget.value);
                                                            if (!isNaN(n)) updateMember(idx, (d) => (d[stat] = Math.max(1, Math.floor(n))));
                                                        }}
                                                    />
                                                </td>
                                            ))}
                                            <td className="py-1.5 pr-2 text-right text-gray-300 font-mono whitespace-nowrap">
                                                {m.data.upgrades.length}u / {m.data.augmentations.length}a
                                            </td>
                                            <td className="py-1.5 text-right">
                                                <button
                                                    className="px-2 py-0.5 rounded bg-gray-800 hover:bg-green-900 text-gray-200"
                                                    onClick={() => updateMember(idx, equipMemberAll)}
                                                >
                                                    Max Gear
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* All gangs territory & power */}
            {allGangs && Object.keys(allGangs).length > 0 && (
                <div className="bg-gray-900 rounded border border-gray-700 p-4 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-base font-bold text-gray-100">All Gangs: Territory & Power</h2>
                        {playerGang?.data && (
                            <button
                                className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200"
                                onClick={claimAllTerritory}
                            >
                                Give {playerGang.data.facName} 100% Territory
                            </button>
                        )}
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse">
                            <thead>
                                <tr className="text-gray-400 border-b border-gray-700 text-xs">
                                    <th className="py-1.5 pr-6">Gang</th>
                                    <th className="py-1.5 pr-6 text-right">Territory (%)</th>
                                    <th className="py-1.5 text-right">Power</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Object.entries(allGangs)
                                    .sort(([, a], [, b]) => b.territory - a.territory)
                                    .map(([name, info]) => {
                                        const isPlayer = playerGang?.data?.facName === name;
                                        return (
                                            <tr
                                                key={name}
                                                className={`border-b border-gray-800 ${isPlayer ? "text-green-400" : "text-gray-300"} hover:bg-gray-800/40`}
                                            >
                                                <td className="py-1.5 pr-6 font-medium">
                                                    {name}
                                                    {isPlayer && <span className="ml-2 text-xs text-green-600">(yours)</span>}
                                                </td>
                                                <td className="py-1.5 pr-6 text-right">
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        max={100}
                                                        step="any"
                                                        className="w-24 bg-transparent rounded border border-gray-700 px-1.5 py-0.5 text-right font-mono text-xs outline-none focus:border-green-700"
                                                        value={Number((info.territory * 100).toFixed(4))}
                                                        onChange={(e) => {
                                                            const pct = parseInputNumber(e.currentTarget.value);
                                                            if (!isNaN(pct)) {
                                                                runInAction(() => {
                                                                    allGangs[name].territory = Math.max(0, Math.min(1, pct / 100));
                                                                });
                                                            }
                                                        }}
                                                    />
                                                </td>
                                                <td className="py-1.5 text-right">
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        step="any"
                                                        className="w-32 bg-transparent rounded border border-gray-700 px-1.5 py-0.5 text-right font-mono text-xs outline-none focus:border-green-700"
                                                        value={info.power}
                                                        onChange={(e) => {
                                                            const p = parseInputNumber(e.currentTarget.value);
                                                            if (!isNaN(p)) {
                                                                runInAction(() => {
                                                                    allGangs[name].power = Math.max(0, p);
                                                                });
                                                            }
                                                        }}
                                                    />
                                                </td>
                                            </tr>
                                        );
                                    })}
                            </tbody>
                        </table>
                    </div>
                    <div className="text-xs text-gray-500">
                        Total territory sum: {formatNumber(Object.values(allGangs).reduce((s, g) => s + g.territory * 100, 0))}%
                    </div>
                </div>
            )}
        </div>
    );
});