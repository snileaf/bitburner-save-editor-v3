import { useContext, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import clsx from "clsx";

import { FileContext } from "App";
import { Bitburner } from "bitburner.types";
import { parseInputNumber } from "util/format";

const ALL_FACTIONS: string[] = [
    "CyberSec",
    "Tian Di Hui",
    "Netburners",
    "Sector-12",
    "Chongqing",
    "New Tokyo",
    "Ishima",
    "Aevum",
    "Volhaven",
    "NiteSec",
    "The Black Hand",
    "BitRunners",
    "ECorp",
    "MegaCorp",
    "KuaiGong International",
    "Four Sigma",
    "NWO",
    "Blade Industries",
    "OmniTek Incorporated",
    "Bachman & Associates",
    "Clarke Incorporated",
    "Fulcrum Secret Technologies",
    "Slum Snakes",
    "Tetrads",
    "Silhouette",
    "Speakers for the Dead",
    "The Dark Army",
    "The Syndicate",
    "The Covenant",
    "Daedalus",
    "Illuminati",
    "Bladeburners",
    "Church of the Machine God",
    "Shadows of Anarchy",
];

type SortKey = "reputation" | "favor" | "name";

export default observer(function FactionSection() {
    const { factions, player } = useContext(FileContext);
    const [search, setSearch] = useState("");
    const [filterMode, setFilterMode] = useState<"all" | "joined" | "invited">("all");
    const [sortBy, setSortBy] = useState<SortKey>("reputation");
    const [bulkRep, setBulkRep] = useState("10000000");
    const [bulkFavor, setBulkFavor] = useState("150");

    const rumorList = player.data.factionRumors?.data ?? [];
    const rumorSet = useMemo(() => new Set(rumorList), [rumorList]);

    const mergedFactions = useMemo(() => {
        const map = new Map<string, Bitburner.FactionView>();
        for (const name of ALL_FACTIONS) {
            map.set(name, {
                name,
                playerReputation: 0,
                favor: 0,
                discovery: "unknown",
                isMember: false,
                alreadyInvited: false,
            });
        }
        for (const [name, view] of factions.data) {
            map.set(name, view);
        }
        return Array.from(map.values());
    }, [factions.data]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return mergedFactions
            .filter((f) => {
                if (filterMode === "joined" && !f.isMember) return false;
                if (filterMode === "invited" && !f.alreadyInvited) return false;
                if (q && !f.name.toLowerCase().includes(q)) return false;
                return true;
            })
            .sort((a, b) => {
                if (sortBy === "name") return a.name.localeCompare(b.name);
                if (sortBy === "favor") return b.favor - a.favor || a.name.localeCompare(b.name);
                return b.playerReputation - a.playerReputation || (b.isMember ? 1 : 0) - (a.isMember ? 1 : 0) || a.name.localeCompare(b.name);
            });
    }, [mergedFactions, search, filterMode, sortBy]);

    const toggleRumor = (name: string) => {
        const next = new Set(rumorList);
        if (next.has(name)) next.delete(name);
        else next.add(name);
        player.updatePlayer({
            factionRumors: { ctor: "JSONSet", data: Array.from(next) },
        });
    };

    const discoverAll = () => {
        for (const f of mergedFactions) {
            factions.updateFaction(f.name, { discovery: "known" });
        }
        player.updatePlayer({
            factionRumors: { ctor: "JSONSet", data: Array.from(new Set([...rumorList, ...ALL_FACTIONS])) },
        });
    };

    const applyBulkToJoined = (field: "playerReputation" | "favor", raw: string) => {
        const num = parseInputNumber(raw);
        if (isNaN(num) || num < 0) return;
        for (const f of mergedFactions) {
            if (f.isMember) factions.updateFaction(f.name, { [field]: num });
        }
    };

    return (
        <div className="flex flex-col gap-5">
            {/* Toolbar */}
            <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-lg font-bold text-gray-100">
                            Factions ({mergedFactions.filter((f) => f.isMember).length} joined / {mergedFactions.length} total)
                        </h2>
                        <p className="text-xs text-gray-400">
                            Edit reputation, favor, membership, invitations, discovery state, and rumors.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-gray-200"
                            onClick={discoverAll}
                        >
                            Discover & Rumor All
                        </button>
                        <input
                            type="number"
                            min={0}
                            className="w-28 bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                            value={bulkRep}
                            onChange={(e) => setBulkRep(e.currentTarget.value)}
                        />
                        <button
                            className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-green-200"
                            onClick={() => applyBulkToJoined("playerReputation", bulkRep)}
                        >
                            Set Rep (Joined)
                        </button>
                        <input
                            type="number"
                            min={0}
                            className="w-20 bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                            value={bulkFavor}
                            onChange={(e) => setBulkFavor(e.currentTarget.value)}
                        />
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-gray-200"
                            onClick={() => applyBulkToJoined("favor", bulkFavor)}
                        >
                            Set Favor (Joined)
                        </button>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-gray-800 pt-3">
                    <input
                        type="text"
                        placeholder="Search factions..."
                        className="bg-gray-800 rounded px-3 py-1 w-64 text-sm text-gray-100 outline-none focus:ring-1 ring-green-700"
                        value={search}
                        onChange={(e) => setSearch(e.currentTarget.value)}
                    />
                    <div className="flex rounded border border-gray-700 overflow-hidden text-xs">
                        {(["all", "joined", "invited"] as const).map((m) => (
                            <button
                                key={m}
                                className={clsx(
                                    "px-3 py-1 capitalize transition-colors",
                                    filterMode === m ? "bg-green-800 text-green-100 font-semibold" : "bg-gray-950 text-gray-400 hover:text-gray-200"
                                )}
                                onClick={() => setFilterMode(m)}
                            >
                                {m}
                            </button>
                        ))}
                    </div>
                    <label className="flex items-center gap-1.5 text-xs text-gray-400">
                        <span>Sort:</span>
                        <select
                            className="bg-gray-950 rounded border border-gray-700 px-2 py-1 text-gray-200 outline-none"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.currentTarget.value as SortKey)}
                        >
                            <option value="reputation">Reputation</option>
                            <option value="favor">Favor</option>
                            <option value="name">Name</option>
                        </select>
                    </label>
                    <span className="text-xs text-gray-500 ml-auto">{filtered.length} shown</span>
                </div>
            </div>

            {/* Faction Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
                {filtered.map((f) => {
                    const rumored = rumorSet.has(f.name);
                    return (
                        <div
                            key={f.name}
                            className={clsx(
                                "bg-gray-900 rounded border p-3 flex flex-col gap-2 text-xs",
                                f.isMember ? "border-green-700 shadow shadow-green-700" : "border-gray-700"
                            )}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-bold text-gray-100 truncate" title={f.name}>
                                    {f.name}
                                </span>
                                <select
                                    className="bg-gray-950 rounded border border-gray-700 px-1.5 py-0.5 text-[11px] text-gray-300 outline-none"
                                    value={f.discovery}
                                    onChange={(e) =>
                                        factions.updateFaction(f.name, {
                                            discovery: e.currentTarget.value as Bitburner.FactionView["discovery"],
                                        })
                                    }
                                    title="Discovery state"
                                >
                                    <option value="unknown">Unknown</option>
                                    <option value="rumored">Rumored</option>
                                    <option value="known">Known</option>
                                </select>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <label className="flex items-center gap-1 cursor-pointer text-gray-300">
                                    <input
                                        type="checkbox"
                                        className="accent-green-500"
                                        checked={f.isMember}
                                        onChange={(e) =>
                                            factions.updateFaction(f.name, {
                                                isMember: e.currentTarget.checked,
                                                discovery: e.currentTarget.checked ? "known" : f.discovery,
                                            })
                                        }
                                    />
                                    <span>Joined</span>
                                </label>
                                <label className="flex items-center gap-1 cursor-pointer text-gray-300">
                                    <input
                                        type="checkbox"
                                        className="accent-green-500"
                                        checked={f.alreadyInvited}
                                        onChange={(e) =>
                                            factions.updateFaction(f.name, {
                                                alreadyInvited: e.currentTarget.checked,
                                                isMember: e.currentTarget.checked ? f.isMember : false,
                                            })
                                        }
                                    />
                                    <span>Invited</span>
                                </label>
                                <label className="flex items-center gap-1 cursor-pointer text-gray-400 ml-auto">
                                    <input
                                        type="checkbox"
                                        className="accent-green-500"
                                        checked={rumored}
                                        onChange={() => toggleRumor(f.name)}
                                    />
                                    <span>Rumor</span>
                                </label>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Reputation</span>
                                    <input
                                        type="number"
                                        min={0}
                                        step="any"
                                        className="bg-transparent rounded border border-gray-600 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                        value={f.playerReputation}
                                        onChange={(e) => {
                                            const n = parseInputNumber(e.currentTarget.value);
                                            if (!isNaN(n)) factions.updateFaction(f.name, { playerReputation: Math.max(0, n) });
                                        }}
                                    />
                                </label>
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Favor</span>
                                    <input
                                        type="number"
                                        min={0}
                                        step="any"
                                        className="bg-transparent rounded border border-gray-600 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                        value={f.favor}
                                        onChange={(e) => {
                                            const n = parseInputNumber(e.currentTarget.value);
                                            if (!isNaN(n)) factions.updateFaction(f.name, { favor: Math.max(0, n) });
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