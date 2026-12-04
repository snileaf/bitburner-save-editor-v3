import { useCallback, useContext, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import clsx from "clsx";
import { FileContext } from "App";
import { parseInputNumber } from "util/format";

const RAM_OPTIONS: number[] = [0, ...Array.from({ length: 21 }, (_, i) => 2 ** i)];

type ServerFilter = "all" | "network" | "purchased" | "hacknet" | "darknet";

const PORT_FIELDS = [
    { key: "sshPortOpen", label: "SSH" },
    { key: "ftpPortOpen", label: "FTP" },
    { key: "smtpPortOpen", label: "SMTP" },
    { key: "httpPortOpen", label: "HTTP" },
    { key: "sqlPortOpen", label: "SQL" },
] as const;

export default observer(function ServersSection() {
    const { servers } = useContext(FileContext);
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState<ServerFilter>("all");
    const [batchRam, setBatchRam] = useState<string>("__none__");
    const [batchCores, setBatchCores] = useState<string>("__none__");

    const purchasedHostnames = useMemo(
        () => servers.data.filter(([, s]) => (s.data as any).purchasedByPlayer && s.ctor === "Server").map(([h]) => h),
        [servers.data]
    );

    const networkHostnames = useMemo(
        () =>
            servers.data
                .filter(([h, s]) => s.ctor === "Server" && !(s.data as any).purchasedByPlayer && h !== "w0r1d_d43m0n")
                .map(([h]) => h),
        [servers.data]
    );

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        return servers.data.filter(([hostname, s]) => {
            if (typeFilter === "purchased" && !(s.data as any).purchasedByPlayer) return false;
            if (typeFilter === "hacknet" && s.ctor !== "HacknetServer") return false;
            if (typeFilter === "darknet" && s.ctor !== "DarknetServer") return false;
            if (typeFilter === "network" && (s.ctor !== "Server" || (s.data as any).purchasedByPlayer)) return false;
            return hostname.toLowerCase().includes(q);
        });
    }, [servers.data, search, typeFilter]);

    const onChangeRam = useCallback(
        (hostname: string, value: string) => {
            if (value === "__custom__") return;
            const gb = Number(value);
            if (!isNaN(gb) && gb >= 0) servers.updateServer(hostname, { maxRam: gb });
        },
        [servers]
    );

    const onChangeCores = useCallback(
        (hostname: string, value: string) => {
            const cores = Math.max(1, Math.min(128, parseInputNumber(value)));
            if (!isNaN(cores)) servers.updateServer(hostname, { cpuCores: Math.floor(cores) });
        },
        [servers]
    );

    const applyBatch = useCallback(() => {
        for (const hostname of purchasedHostnames) {
            if (batchRam !== "__none__") {
                const gb = Number(batchRam);
                if (!isNaN(gb) && gb >= 0) servers.updateServer(hostname, { maxRam: gb });
            }
            if (batchCores !== "__none__") {
                const cores = Math.max(1, Math.min(8, Number(batchCores)));
                if (!isNaN(cores)) servers.updateServer(hostname, { cpuCores: cores });
            }
        }
    }, [purchasedHostnames, batchRam, batchCores, servers]);

    const rootAllNetwork = useCallback(() => {
        for (const h of networkHostnames) {
            servers.updateServer(h, {
                hasAdminRights: true,
                sshPortOpen: true,
                ftpPortOpen: true,
                smtpPortOpen: true,
                httpPortOpen: true,
                sqlPortOpen: true,
                openPortCount: 5,
            });
        }
    }, [networkHostnames, servers]);

    const backdoorAllNetwork = useCallback(() => {
        for (const h of networkHostnames) {
            servers.updateServer(h, { hasAdminRights: true, backdoorInstalled: true });
        }
    }, [networkHostnames, servers]);

    const prepAllNetwork = useCallback(() => {
        for (const [h, s] of servers.data) {
            if (s.ctor !== "Server" || (s.data as any).purchasedByPlayer) continue;
            const d = s.data as any;
            servers.updateServer(h, {
                moneyAvailable: d.moneyMax ?? 0,
                hackDifficulty: d.minDifficulty ?? 1,
            });
        }
    }, [servers]);

    const togglePort = useCallback(
        (hostname: string, d: any, field: (typeof PORT_FIELDS)[number]["key"]) => {
            const nextVal = !d[field];
            const nextOpenCount = PORT_FIELDS.reduce(
                (cnt, p) => cnt + (p.key === field ? (nextVal ? 1 : 0) : d[p.key] ? 1 : 0),
                0
            );
            servers.updateServer(hostname, { [field]: nextVal, openPortCount: nextOpenCount });
        },
        [servers]
    );

    return (
        <div className="flex flex-col gap-4">
            {/* Batch & Network Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {purchasedHostnames.length > 0 && (
                    <div className="bg-gray-900 border border-blue-800 rounded p-3 flex flex-col gap-3">
                        <span className="text-sm font-semibold text-blue-300">
                            Batch-Edit Owned Servers ({purchasedHostnames.length})
                        </span>
                        <div className="flex flex-wrap gap-3 items-end">
                            <label className="flex flex-col gap-0.5 text-sm">
                                <span className="text-gray-400 text-xs">RAM (GB)</span>
                                <select
                                    className="bg-gray-800 rounded border border-gray-600 px-1.5 py-0.5 text-xs outline-none focus:border-blue-500"
                                    value={batchRam}
                                    onChange={(e) => setBatchRam(e.currentTarget.value)}
                                >
                                    <option value="__none__">- no change -</option>
                                    {RAM_OPTIONS.map((gb) => (
                                        <option key={gb} value={gb}>
                                            {gb} GB
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="flex flex-col gap-0.5 text-sm">
                                <span className="text-gray-400 text-xs">Cores</span>
                                <select
                                    className="bg-gray-800 rounded border border-gray-600 px-1.5 py-0.5 text-xs outline-none focus:border-blue-500"
                                    value={batchCores}
                                    onChange={(e) => setBatchCores(e.currentTarget.value)}
                                >
                                    <option value="__none__">- no change -</option>
                                    {Array.from({ length: 8 }, (_, i) => i + 1).map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <button
                                className="px-3 py-1 rounded bg-blue-900 hover:bg-blue-700 text-blue-200 hover:text-white transition-colors text-xs"
                                onClick={applyBatch}
                            >
                                Apply to Owned
                            </button>
                        </div>
                    </div>
                )}

                <div className="bg-gray-900 border border-green-900 rounded p-3 flex flex-col gap-2">
                    <span className="text-sm font-semibold text-green-300">
                        Network Server Bulk Actions ({networkHostnames.length} hackable)
                    </span>
                    <div className="flex flex-wrap gap-2">
                        <button
                            className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200"
                            onClick={rootAllNetwork}
                        >
                            Root & Open All Ports
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                            onClick={backdoorAllNetwork}
                        >
                            Backdoor All
                        </button>
                        <button
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                            onClick={prepAllNetwork}
                        >
                            Max Money & Min Security All
                        </button>
                    </div>
                </div>
            </div>

            {/* Search & Category Filter */}
            <div className="flex flex-wrap items-center gap-3">
                <input
                    className="bg-gray-800 rounded px-3 py-1 w-64 text-sm outline-none focus:ring-1 ring-green-700"
                    placeholder="Search servers..."
                    value={search}
                    onChange={(e) => setSearch(e.currentTarget.value)}
                />
                <div className="flex rounded border border-gray-700 overflow-hidden text-xs">
                    {(["all", "network", "purchased", "hacknet", "darknet"] as const).map((f) => (
                        <button
                            key={f}
                            className={clsx(
                                "px-3 py-1 capitalize transition-colors",
                                typeFilter === f ? "bg-green-800 text-green-100 font-semibold" : "bg-gray-950 text-gray-400 hover:text-gray-200"
                            )}
                            onClick={() => setTypeFilter(f)}
                        >
                            {f}
                        </button>
                    ))}
                </div>
                <span className="text-xs text-gray-500">{filtered.length} shown</span>
            </div>

            {/* Server Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
                {filtered.map(([hostname, server]) => {
                    const d = server.data as any;
                    const isPurchased: boolean = d.purchasedByPlayer ?? false;
                    const hasAdmin: boolean = d.hasAdminRights ?? false;
                    const backdoor: boolean = d.backdoorInstalled ?? false;
                    const maxRam: number = d.maxRam ?? 0;
                    const cores: number = d.cpuCores ?? 1;
                    const isStandard = server.ctor === "Server";

                    return (
                        <div
                            key={hostname}
                            className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-3 flex flex-col gap-2"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-base font-bold text-gray-100 truncate font-mono" title={hostname}>
                                    {hostname}
                                </span>
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 shrink-0">
                                    {server.ctor}
                                </span>
                            </div>

                            <div className="flex flex-wrap gap-1.5 text-xs">
                                <span
                                    className={clsx(
                                        "px-1.5 py-0.5 rounded cursor-pointer",
                                        hasAdmin ? "bg-green-900 text-green-300" : "bg-gray-700 text-gray-400"
                                    )}
                                    onClick={() => servers.updateServer(hostname, { hasAdminRights: !hasAdmin })}
                                >
                                    {hasAdmin ? "Root" : "No Root"}
                                </span>
                                {isStandard && (
                                    <span
                                        className={clsx(
                                            "px-1.5 py-0.5 rounded cursor-pointer",
                                            backdoor ? "bg-green-900 text-green-300" : "bg-gray-700 text-gray-400"
                                        )}
                                        onClick={() => servers.updateServer(hostname, { backdoorInstalled: !backdoor })}
                                    >
                                        {backdoor ? "Backdoor" : "No Backdoor"}
                                    </span>
                                )}
                                {isPurchased && <span className="px-1.5 py-0.5 rounded bg-blue-900 text-blue-300">Owned</span>}
                            </div>

                            {/* RAM & Cores */}
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">RAM (GB)</span>
                                    <select
                                        className="bg-gray-950 rounded border border-gray-600 px-1 py-0.5 outline-none focus:border-green-700"
                                        value={RAM_OPTIONS.includes(maxRam) ? maxRam : "__custom__"}
                                        onChange={(e) => onChangeRam(hostname, e.currentTarget.value)}
                                    >
                                        {!RAM_OPTIONS.includes(maxRam) && <option value="__custom__">{maxRam} GB</option>}
                                        {RAM_OPTIONS.map((gb) => (
                                            <option key={gb} value={gb}>
                                                {gb} GB
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Cores</span>
                                    <input
                                        className="bg-transparent rounded border border-gray-600 px-1.5 py-0.5 font-mono outline-none focus:border-green-700"
                                        type="number"
                                        min={1}
                                        max={128}
                                        value={cores}
                                        onChange={(e) => onChangeCores(hostname, e.currentTarget.value)}
                                    />
                                </label>
                            </div>

                            {/* Hacking & Money stats for standard non-owned servers */}
                            {isStandard && !isPurchased && (
                                <>
                                    <div className="grid grid-cols-2 gap-2 text-xs border-t border-gray-800 pt-2">
                                        <label className="flex flex-col gap-0.5">
                                            <span className="text-gray-400">Money Avail</span>
                                            <input
                                                type="number"
                                                min={0}
                                                className="bg-transparent rounded border border-gray-700 px-1.5 py-0.5 font-mono text-gray-200 outline-none focus:border-green-700"
                                                value={Math.floor(d.moneyAvailable ?? 0)}
                                                onChange={(e) => {
                                                    const n = parseInputNumber(e.currentTarget.value);
                                                    if (!isNaN(n)) servers.updateServer(hostname, { moneyAvailable: Math.max(0, n) });
                                                }}
                                            />
                                        </label>
                                        <label className="flex flex-col gap-0.5">
                                            <span className="text-gray-400">Money Max</span>
                                            <input
                                                type="number"
                                                min={0}
                                                className="bg-transparent rounded border border-gray-700 px-1.5 py-0.5 font-mono text-gray-200 outline-none focus:border-green-700"
                                                value={Math.floor(d.moneyMax ?? 0)}
                                                onChange={(e) => {
                                                    const n = parseInputNumber(e.currentTarget.value);
                                                    if (!isNaN(n)) servers.updateServer(hostname, { moneyMax: Math.max(0, n) });
                                                }}
                                            />
                                        </label>
                                        <label className="flex flex-col gap-0.5">
                                            <span className="text-gray-400">Sec / Min ({d.minDifficulty ?? 1})</span>
                                            <input
                                                type="number"
                                                min={1}
                                                step="any"
                                                className="bg-transparent rounded border border-gray-700 px-1.5 py-0.5 font-mono text-gray-200 outline-none focus:border-green-700"
                                                value={Number((d.hackDifficulty ?? 1).toFixed(2))}
                                                onChange={(e) => {
                                                    const n = parseInputNumber(e.currentTarget.value);
                                                    if (!isNaN(n)) servers.updateServer(hostname, { hackDifficulty: Math.max(1, n) });
                                                }}
                                            />
                                        </label>
                                        <label className="flex flex-col gap-0.5">
                                            <span className="text-gray-400">Req Hack</span>
                                            <input
                                                type="number"
                                                min={1}
                                                className="bg-transparent rounded border border-gray-700 px-1.5 py-0.5 font-mono text-gray-200 outline-none focus:border-green-700"
                                                value={d.requiredHackingSkill ?? 1}
                                                onChange={(e) => {
                                                    const n = parseInputNumber(e.currentTarget.value);
                                                    if (!isNaN(n)) servers.updateServer(hostname, { requiredHackingSkill: Math.max(1, Math.floor(n)) });
                                                }}
                                            />
                                        </label>
                                    </div>

                                    {/* Open Ports */}
                                    <div className="flex flex-wrap gap-1 pt-0.5">
                                        {PORT_FIELDS.map((p) => (
                                            <button
                                                key={p.key}
                                                className={clsx(
                                                    "px-1.5 py-0.5 rounded text-[10px] font-mono",
                                                    d[p.key] ? "bg-green-900/70 text-green-300" : "bg-gray-800 text-gray-500"
                                                )}
                                                onClick={() => togglePort(hostname, d, p.key)}
                                            >
                                                {p.label}
                                            </button>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
});