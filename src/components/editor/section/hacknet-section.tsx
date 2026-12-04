import { useContext, useState } from "react";
import { observer } from "mobx-react-lite";

import { FileContext } from "App";
import { formatNumber, parseInputNumber } from "util/format";

const DEFAULT_HASH_UPGRADES = [
    "Sell for Money",
    "Sell for Corporation Funds",
    "Reduce Minimum Security",
    "Increase Maximum Money",
    "Improve Studying",
    "Improve Gym Training",
    "Exchange for Corporation Research",
    "Exchange for Bladeburner Rank",
    "Exchange for Bladeburner SP",
    "Generate Coding Contract",
    "Company Favor",
];

const SERVER_RAM_OPTIONS = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192];
const NODE_RAM_OPTIONS = [1, 2, 4, 8, 16, 32, 64];

function calcHashCapacity(cacheLevel: number): number {
    return 32 * Math.pow(2, Math.max(0, cacheLevel));
}

export default observer(function HacknetSection() {
    const store = useContext(FileContext);
    const hm = store.hashManager;
    const hnServers = store.hacknetServers;
    const hnNodes = store.hacknetNodes;

    const [bulkSrvLvl, setBulkSrvLvl] = useState("300");
    const [bulkSrvRam, setBulkSrvRam] = useState("8192");
    const [bulkSrvCores, setBulkSrvCores] = useState("128");
    const [bulkSrvCache, setBulkSrvCache] = useState("15");

    const syncTotalHashCapacity = () => {
        if (!hm || hnServers.length === 0) return;
        const total = hnServers.reduce((sum, [, s]) => sum + (s.data.hashCapacity ?? calcHashCapacity(s.data.cache ?? 1)), 0);
        hm.updateHashManager({ capacity: total });
    };

    const updateServerCache = (hostname: string, cacheLevel: number) => {
        const clean = Math.max(1, Math.floor(cacheLevel));
        const cap = calcHashCapacity(clean);
        store.updateServer(hostname, { cache: clean, hashCapacity: cap });
        syncTotalHashCapacity();
    };

    const applyBulkHacknetServers = () => {
        const lvl = Math.max(1, Math.floor(parseInputNumber(bulkSrvLvl) || 1));
        const ram = Math.max(1, Math.floor(parseInputNumber(bulkSrvRam) || 1));
        const cores = Math.max(1, Math.floor(parseInputNumber(bulkSrvCores) || 1));
        const cache = Math.max(1, Math.floor(parseInputNumber(bulkSrvCache) || 1));
        const cap = calcHashCapacity(cache);

        for (const [hostname] of hnServers) {
            store.updateServer(hostname, {
                level: lvl,
                maxRam: ram,
                cores,
                cpuCores: cores,
                cache,
                hashCapacity: cap,
            });
        }
        syncTotalHashCapacity();
    };

    const maxAllHacknetNodes = () => {
        hnNodes.forEach((_, idx) => {
            store.updateHacknetNode(idx, { level: 200, ram: 64, cores: 16 });
        });
    };

    const upgradeKeys = hm
        ? Array.from(new Set([...DEFAULT_HASH_UPGRADES, ...Object.keys(hm.data.upgrades ?? {})]))
        : [];

    return (
        <div className="flex flex-col gap-6">
            {/* Hash Manager */}
            {hm && (
                <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-lg font-bold text-gray-100">Hash Manager</h2>
                            <p className="text-xs text-gray-400">
                                Edit stored hashes, hash capacity, and purchased hash upgrade counts.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button
                                className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200"
                                onClick={() => hm.updateHashManager({ hashes: hm.data.capacity })}
                            >
                                Fill to Capacity
                            </button>
                            <button
                                className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                                onClick={() => hm.updateHashManager({ hashes: (hm.data.hashes ?? 0) + 10000 })}
                            >
                                +10k Hashes
                            </button>
                            {hnServers.length > 0 && (
                                <button
                                    className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                                    onClick={syncTotalHashCapacity}
                                >
                                    Recalc Capacity
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex flex-col gap-1">
                            <span className="text-xs text-gray-400">Current Hashes</span>
                            <input
                                type="number"
                                min={0}
                                step="any"
                                className="bg-transparent rounded border border-gray-600 px-2 py-1 text-sm text-gray-100 font-mono outline-none focus:border-green-700"
                                value={hm.data.hashes ?? 0}
                                onChange={(e) => {
                                    const n = parseInputNumber(e.currentTarget.value);
                                    if (!isNaN(n)) hm.updateHashManager({ hashes: Math.max(0, n) });
                                }}
                            />
                        </label>
                        <label className="flex flex-col gap-1">
                            <span className="text-xs text-gray-400">Hash Capacity</span>
                            <input
                                type="number"
                                min={0}
                                className="bg-transparent rounded border border-gray-600 px-2 py-1 text-sm text-gray-100 font-mono outline-none focus:border-green-700"
                                value={hm.data.capacity ?? 0}
                                onChange={(e) => {
                                    const n = parseInputNumber(e.currentTarget.value);
                                    if (!isNaN(n)) hm.updateHashManager({ capacity: Math.max(0, Math.floor(n)) });
                                }}
                            />
                        </label>
                    </div>

                    <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-green-400 mb-2">
                            Hash Upgrades
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                            {upgradeKeys.map((name) => (
                                <label
                                    key={name}
                                    className="flex items-center justify-between gap-2 bg-gray-950/60 rounded border border-gray-800 px-2.5 py-1.5"
                                >
                                    <span className="text-xs text-gray-200 truncate" title={name}>
                                        {name}
                                    </span>
                                    <input
                                        type="number"
                                        min={0}
                                        className="w-20 bg-transparent rounded border border-gray-700 px-1.5 py-0.5 text-xs text-right text-gray-100 font-mono outline-none focus:border-green-700"
                                        value={hm.data.upgrades?.[name] ?? 0}
                                        onChange={(e) => {
                                            const n = parseInputNumber(e.currentTarget.value);
                                            if (!isNaN(n)) hm.updateHashUpgrade(name, n);
                                        }}
                                    />
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Hacknet Servers (BN9 / SF9) */}
            {hnServers.length > 0 && (
                <div className="flex flex-col gap-3">
                    <div className="bg-gray-900 rounded border border-gray-700 p-4 flex flex-col gap-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-base font-bold text-green-400">
                                Hacknet Servers ({hnServers.length})
                            </h3>
                            <button
                                className="px-3 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200"
                                onClick={applyBulkHacknetServers}
                            >
                                Apply Bulk Stats to All Servers
                            </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <label className="flex flex-col gap-0.5 text-xs">
                                <span className="text-gray-400">Level (1-300)</span>
                                <input
                                    type="number"
                                    min={1}
                                    className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                    value={bulkSrvLvl}
                                    onChange={(e) => setBulkSrvLvl(e.currentTarget.value)}
                                />
                            </label>
                            <label className="flex flex-col gap-0.5 text-xs">
                                <span className="text-gray-400">RAM (GB)</span>
                                <select
                                    className="bg-gray-950 rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                    value={bulkSrvRam}
                                    onChange={(e) => setBulkSrvRam(e.currentTarget.value)}
                                >
                                    {SERVER_RAM_OPTIONS.map((r) => (
                                        <option key={r} value={r}>
                                            {r} GB
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="flex flex-col gap-0.5 text-xs">
                                <span className="text-gray-400">Cores (1-128)</span>
                                <input
                                    type="number"
                                    min={1}
                                    className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                    value={bulkSrvCores}
                                    onChange={(e) => setBulkSrvCores(e.currentTarget.value)}
                                />
                            </label>
                            <label className="flex flex-col gap-0.5 text-xs">
                                <span className="text-gray-400">Cache (1-15)</span>
                                <input
                                    type="number"
                                    min={1}
                                    className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                    value={bulkSrvCache}
                                    onChange={(e) => setBulkSrvCache(e.currentTarget.value)}
                                />
                            </label>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {hnServers.map(([hostname, srv]) => {
                            const d = srv.data;
                            return (
                                <div
                                    key={hostname}
                                    className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-3 flex flex-col gap-2"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-bold text-sm text-gray-100 font-mono">{hostname}</span>
                                        <span className="text-xs text-green-400 font-mono">
                                            Cap: {formatNumber(d.hashCapacity ?? 0)}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <label className="flex flex-col gap-0.5">
                                            <span className="text-gray-400">Level</span>
                                            <input
                                                type="number"
                                                min={1}
                                                className="bg-transparent rounded border border-gray-600 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                                value={d.level}
                                                onChange={(e) => {
                                                    const n = parseInputNumber(e.currentTarget.value);
                                                    if (!isNaN(n)) store.updateServer(hostname, { level: Math.max(1, Math.floor(n)) });
                                                }}
                                            />
                                        </label>
                                        <label className="flex flex-col gap-0.5">
                                            <span className="text-gray-400">RAM (GB)</span>
                                            <select
                                                className="bg-gray-950 rounded border border-gray-600 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                                value={SERVER_RAM_OPTIONS.includes(d.maxRam) ? d.maxRam : "__custom__"}
                                                onChange={(e) => {
                                                    const n = Number(e.currentTarget.value);
                                                    if (!isNaN(n)) store.updateServer(hostname, { maxRam: n });
                                                }}
                                            >
                                                {!SERVER_RAM_OPTIONS.includes(d.maxRam) && (
                                                    <option value="__custom__">{d.maxRam} GB</option>
                                                )}
                                                {SERVER_RAM_OPTIONS.map((r) => (
                                                    <option key={r} value={r}>
                                                        {r} GB
                                                    </option>
                                                ))}
                                            </select>
                                        </label>
                                        <label className="flex flex-col gap-0.5">
                                            <span className="text-gray-400">Cores</span>
                                            <input
                                                type="number"
                                                min={1}
                                                className="bg-transparent rounded border border-gray-600 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                                value={d.cores}
                                                onChange={(e) => {
                                                    const n = parseInputNumber(e.currentTarget.value);
                                                    if (!isNaN(n)) {
                                                        const c = Math.max(1, Math.floor(n));
                                                        store.updateServer(hostname, { cores: c, cpuCores: c });
                                                    }
                                                }}
                                            />
                                        </label>
                                        <label className="flex flex-col gap-0.5">
                                            <span className="text-gray-400">Cache</span>
                                            <input
                                                type="number"
                                                min={1}
                                                className="bg-transparent rounded border border-gray-600 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                                value={d.cache}
                                                onChange={(e) => {
                                                    const n = parseInputNumber(e.currentTarget.value);
                                                    if (!isNaN(n)) updateServerCache(hostname, n);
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

            {/* Standard Hacknet Nodes */}
            {hnNodes.length > 0 && (
                <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                        <h3 className="text-base font-bold text-green-400">Hacknet Nodes ({hnNodes.length})</h3>
                        <button
                            className="px-3 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200"
                            onClick={maxAllHacknetNodes}
                        >
                            Max All Nodes (200 / 64GB / 16c)
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {hnNodes.map((node, idx) => {
                            const d = node.data;
                            return (
                                <div
                                    key={d.name || idx}
                                    className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-3 flex flex-col gap-2"
                                >
                                    <div className="font-bold text-sm text-gray-100 font-mono">
                                        {d.name || `hacknet-node-${idx}`}
                                    </div>
                                    <div className="grid grid-cols-3 gap-2 text-xs">
                                        <label className="flex flex-col gap-0.5">
                                            <span className="text-gray-400">Level</span>
                                            <input
                                                type="number"
                                                min={1}
                                                className="bg-transparent rounded border border-gray-600 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                                value={d.level}
                                                onChange={(e) => {
                                                    const n = parseInputNumber(e.currentTarget.value);
                                                    if (!isNaN(n)) store.updateHacknetNode(idx, { level: Math.max(1, Math.floor(n)) });
                                                }}
                                            />
                                        </label>
                                        <label className="flex flex-col gap-0.5">
                                            <span className="text-gray-400">RAM</span>
                                            <select
                                                className="bg-gray-950 rounded border border-gray-600 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                                value={NODE_RAM_OPTIONS.includes(d.ram) ? d.ram : "__custom__"}
                                                onChange={(e) => {
                                                    const n = Number(e.currentTarget.value);
                                                    if (!isNaN(n)) store.updateHacknetNode(idx, { ram: n });
                                                }}
                                            >
                                                {!NODE_RAM_OPTIONS.includes(d.ram) && <option value="__custom__">{d.ram} GB</option>}
                                                {NODE_RAM_OPTIONS.map((r) => (
                                                    <option key={r} value={r}>
                                                        {r} GB
                                                    </option>
                                                ))}
                                            </select>
                                        </label>
                                        <label className="flex flex-col gap-0.5">
                                            <span className="text-gray-400">Cores</span>
                                            <input
                                                type="number"
                                                min={1}
                                                className="bg-transparent rounded border border-gray-600 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                                value={d.cores}
                                                onChange={(e) => {
                                                    const n = parseInputNumber(e.currentTarget.value);
                                                    if (!isNaN(n)) store.updateHacknetNode(idx, { cores: Math.max(1, Math.floor(n)) });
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

            {!hm && hnServers.length === 0 && hnNodes.length === 0 && (
                <span className="text-gray-500">No Hacknet nodes, servers, or Hash Manager found in this save.</span>
            )}
        </div>
    );
});