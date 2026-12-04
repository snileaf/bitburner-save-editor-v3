import { useContext, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import clsx from "clsx";

import { FileContext } from "App";
import { parseInputNumber } from "util/format";

function formatCycles(cycles: number): string {
    const sec = Math.floor(Math.max(0, cycles) / 5);
    if (sec === 0) return "0s";
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h ? `${h}h` : "", m ? `${m}m` : "", s || (!h && !m) ? `${s}s` : ""].filter(Boolean).join(" ");
}

export default observer(function DarknetSection() {
    const store = useContext(FileContext);
    const darknet = store.darknet;
    const nodes = store.darknetServers;

    const [search, setSearch] = useState("");
    const [onlyUncracked, setOnlyUncracked] = useState(false);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return nodes.filter(([hostname, srv]) => {
            if (onlyUncracked && srv.data.hasAdminRights) return false;
            if (!q) return true;
            return (
                hostname.toLowerCase().includes(q) ||
                (srv.data.modelId ?? "").toLowerCase().includes(q) ||
                (srv.data.password ?? "").toLowerCase().includes(q)
            );
        });
    }, [nodes, search, onlyUncracked]);

    const crackedCount = nodes.filter(([, s]) => s.data.hasAdminRights).length;
    const stasisCount = nodes.filter(([, s]) => s.data.hasStasisLink).length;
    const totalBlockedRam = nodes.reduce((sum, [, s]) => sum + (s.data.blockedRam ?? 0), 0);

    if (!darknet && nodes.length === 0) {
        return <span className="text-gray-500">No Darknet data found in this save file (Bitburner v3 feature).</span>;
    }

    return (
        <div className="flex flex-col gap-5">
            {/* Global Darknet Panel */}
            <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-lg font-bold text-gray-100">Darknet (Bitburner v3)</h2>
                        <p className="text-xs text-gray-400">
                            Nodes: {nodes.length} | Cracked: {crackedCount} | Stasis Linked: {stasisCount} | Blocked RAM:{" "}
                            {totalBlockedRam.toFixed(1)} GB
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200"
                            onClick={() => {
                                for (const [h] of nodes) store.updateServer(h, { hasAdminRights: true });
                            }}
                        >
                            Crack All Nodes
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                            onClick={() => {
                                for (const [h] of nodes) store.updateServer(h, { blockedRam: 0 });
                            }}
                        >
                            Clear All Blocked RAM
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-red-950 text-xs text-gray-400 hover:text-red-300"
                            onClick={() => {
                                for (const [h] of nodes) store.updateServer(h, { hasStasisLink: false });
                            }}
                        >
                            Clear Stasis Links
                        </button>
                    </div>
                </div>

                {darknet && (
                    <div className="flex flex-wrap items-center gap-4 border-t border-gray-800 pt-3 text-xs">
                        <label className="flex items-center gap-2">
                            <span className="text-gray-400">
                                Stored Cycles (<span className="text-green-400 font-mono">{formatCycles(darknet.data.storedCycles ?? 0)}</span>):
                            </span>
                            <input
                                type="number"
                                min={0}
                                className="w-28 bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                value={darknet.data.storedCycles ?? 0}
                                onChange={(e) => {
                                    const n = parseInputNumber(e.currentTarget.value);
                                    if (!isNaN(n)) darknet.updateDarknet({ storedCycles: Math.max(0, Math.floor(n)) });
                                }}
                            />
                            <button
                                className="px-2 py-1 rounded bg-gray-800 hover:bg-green-900 text-gray-200"
                                onClick={() => darknet.updateDarknet({ storedCycles: (darknet.data.storedCycles ?? 0) + 432000 })}
                            >
                                +24h
                            </button>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer text-gray-300">
                            <input
                                type="checkbox"
                                className="accent-green-500"
                                checked={!!darknet.data.hasUsedHeartbleed}
                                onChange={(e) => darknet.updateDarknet({ hasUsedHeartbleed: e.currentTarget.checked })}
                            />
                            <span>Has Used Heartbleed</span>
                        </label>
                    </div>
                )}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3">
                <input
                    type="text"
                    placeholder="Search hostname, modelId, or password..."
                    className="w-72 bg-gray-800 rounded px-3 py-1 text-sm text-gray-100 outline-none focus:ring-1 ring-green-700"
                    value={search}
                    onChange={(e) => setSearch(e.currentTarget.value)}
                />
                <label className="flex items-center gap-1.5 text-xs text-gray-300 cursor-pointer">
                    <input
                        type="checkbox"
                        className="accent-green-500"
                        checked={onlyUncracked}
                        onChange={(e) => setOnlyUncracked(e.currentTarget.checked)}
                    />
                    <span>Uncracked only</span>
                </label>
            </div>

            {/* Nodes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {filtered.map(([hostname, srv]) => {
                    const d = srv.data;
                    return (
                        <div
                            key={hostname}
                            className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-3 flex flex-col gap-2 text-xs"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <div className="text-sm font-bold text-gray-100 font-mono truncate" title={hostname}>
                                        {hostname}
                                    </div>
                                    <div className="text-[11px] text-gray-400">
                                        Depth {d.depth} | {d.modelId || "Unknown"} | Cha req: {d.requiredCharismaSkill}
                                    </div>
                                </div>
                                <div className="flex gap-1 shrink-0">
                                    <button
                                        className={clsx(
                                            "px-1.5 py-0.5 rounded font-semibold",
                                            d.hasAdminRights ? "bg-green-900 text-green-300" : "bg-gray-800 text-gray-400"
                                        )}
                                        onClick={() => store.updateServer(hostname, { hasAdminRights: !d.hasAdminRights })}
                                    >
                                        {d.hasAdminRights ? "Cracked" : "Locked"}
                                    </button>
                                    <button
                                        className={clsx(
                                            "px-1.5 py-0.5 rounded font-semibold",
                                            d.hasStasisLink ? "bg-purple-900 text-purple-200" : "bg-gray-800 text-gray-400"
                                        )}
                                        onClick={() => store.updateServer(hostname, { hasStasisLink: !d.hasStasisLink })}
                                    >
                                        Stasis
                                    </button>
                                </div>
                            </div>

                            {d.staticPasswordHint && (
                                <div className="text-[11px] text-gray-400 bg-gray-950/60 rounded px-2 py-1 border border-gray-800">
                                    Hint: <span className="text-gray-200">{d.staticPasswordHint}</span>
                                    {d.passwordHintData ? <span className="text-green-400 ml-1">[{d.passwordHintData}]</span> : null}
                                </div>
                            )}

                            <div className="grid grid-cols-3 gap-2">
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Password</span>
                                    <input
                                        type="text"
                                        className="bg-transparent rounded border border-gray-700 px-1.5 py-1 font-mono text-green-300 outline-none focus:border-green-700"
                                        value={d.password ?? ""}
                                        onChange={(e) => store.updateServer(hostname, { password: e.currentTarget.value })}
                                    />
                                </label>
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Max RAM</span>
                                    <input
                                        type="number"
                                        min={0}
                                        step="any"
                                        className="bg-transparent rounded border border-gray-700 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                        value={d.maxRam ?? 0}
                                        onChange={(e) => {
                                            const n = parseInputNumber(e.currentTarget.value);
                                            if (!isNaN(n)) store.updateServer(hostname, { maxRam: Math.max(0, n) });
                                        }}
                                    />
                                </label>
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Blocked RAM</span>
                                    <input
                                        type="number"
                                        min={0}
                                        step="any"
                                        className="bg-transparent rounded border border-gray-700 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                        value={d.blockedRam ?? 0}
                                        onChange={(e) => {
                                            const n = parseInputNumber(e.currentTarget.value);
                                            if (!isNaN(n)) store.updateServer(hostname, { blockedRam: Math.max(0, n) });
                                        }}
                                    />
                                </label>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
});