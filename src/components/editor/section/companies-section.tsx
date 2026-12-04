import { useCallback, useContext, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { FileContext } from "App";
import { parseInputNumber } from "util/format";

const ALL_COMPANIES: string[] = [
    "ECorp",
    "MegaCorp",
    "KuaiGong International",
    "Four Sigma",
    "NWO",
    "Blade Industries",
    "OmniTek Incorporated",
    "Bachman & Associates",
    "Clarke Incorporated",
    "Fulcrum Technologies",
    "Storm Technologies",
    "DefComm",
    "Helios Labs",
    "VitaLife",
    "Icarus Microsystems",
    "Universal Energy",
    "Galactic Cybersystems",
    "AeroCorp",
    "Omnia Cybersystems",
    "Solaris Space Systems",
    "DeltaOne",
    "Global Pharmaceuticals",
    "Nova Medical",
    "Central Intelligence Agency",
    "National Security Agency",
    "Watchdog Security",
    "LexoCorp",
    "Rho Construction",
    "Alpha Enterprises",
    "Aevum Police Headquarters",
    "SysCore Securities",
    "CompuTek",
    "NetLink Technologies",
    "Carmichael Security",
    "FoodNStuff",
    "Joe's Guns",
    "Omega Software",
    "Noodle Bar",
];

const COMMON_JOB_TITLES: string[] = [
    "",
    "Software Engineering Intern",
    "Junior Software Engineer",
    "Senior Software Engineer",
    "Lead Software Developer",
    "Head of Software",
    "Head of Engineering",
    "Vice President of Technology",
    "Chief Technology Officer",
    "IT Intern",
    "IT Analyst",
    "IT Manager",
    "Systems Administrator",
    "Security Engineer",
    "Network Engineer",
    "Network Administrator",
    "Business Intern",
    "Business Analyst",
    "Business Manager",
    "Operations Manager",
    "Chief Financial Officer",
    "Chief Executive Officer",
    "Security Guard",
    "Field Agent",
    "Secret Agent",
    "Special Operative",
    "Employee",
    "Waiter",
];

export default observer(function CompaniesSection() {
    const { companies, player } = useContext(FileContext);
    const [search, setSearch] = useState("");
    const [onlyActive, setOnlyActive] = useState(false);
    const [bulkRep, setBulkRep] = useState("400000");
    const [bulkFavor, setBulkFavor] = useState("150");

    const jobs = player.data.jobs ?? {};

    const companyMap = useMemo(() => {
        const map = new Map<string, { playerReputation: number; favor: number }>();
        for (const name of ALL_COMPANIES) {
            map.set(name, { playerReputation: 0, favor: 0 });
        }
        for (const [name, c] of companies.data) {
            map.set(name, {
                playerReputation: c.playerReputation ?? 0,
                favor: c.favor ?? 0,
            });
        }
        for (const name of Object.keys(jobs)) {
            if (!map.has(name)) map.set(name, { playerReputation: 0, favor: 0 });
        }
        return map;
    }, [companies.data, jobs]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return Array.from(companyMap.entries())
            .filter(([name, c]) => {
                const hasJob = !!jobs[name];
                if (onlyActive && c.playerReputation <= 0 && c.favor <= 0 && !hasJob) return false;
                if (!q) return true;
                return name.toLowerCase().includes(q) || (jobs[name] ?? "").toLowerCase().includes(q);
            })
            .sort(([a, ca], [b, cb]) => {
                const aScore = (jobs[a] ? 1 : 0) + (ca.playerReputation > 0 ? 1 : 0);
                const bScore = (jobs[b] ? 1 : 0) + (cb.playerReputation > 0 ? 1 : 0);
                return bScore - aScore || cb.playerReputation - ca.playerReputation || a.localeCompare(b);
            });
    }, [companyMap, jobs, search, onlyActive]);

    const onChange = useCallback(
        (name: string, field: "favor" | "playerReputation", value: string) => {
            const num = parseInputNumber(value);
            if (!isNaN(num) && num >= 0) companies.updateCompany(name, { [field]: num });
        },
        [companies]
    );

    const setJob = useCallback(
        (companyName: string, title: string) => {
            const next = { ...(player.data.jobs ?? {}) };
            if (!title.trim()) {
                delete next[companyName];
            } else {
                next[companyName] = title;
            }
            player.updatePlayer({ jobs: next });
        },
        [player]
    );

    const applyBulk = (field: "playerReputation" | "favor", raw: string) => {
        const num = parseInputNumber(raw);
        if (isNaN(num) || num < 0) return;
        for (const [name] of filtered) {
            companies.updateCompany(name, { [field]: num });
        }
    };

    return (
        <div className="flex flex-col gap-4">
            {/* Bulk Toolbar */}
            <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-lg font-bold text-gray-100">
                            Companies & Jobs ({Object.keys(jobs).length} active jobs)
                        </h2>
                        <p className="text-xs text-gray-400">
                            Edit reputation, favor, and employment titles for any Bitburner company (even if unvisited).
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                        <input
                            type="number"
                            min={0}
                            className="w-24 bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                            value={bulkRep}
                            onChange={(e) => setBulkRep(e.currentTarget.value)}
                        />
                        <button
                            className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-green-200"
                            onClick={() => applyBulk("playerReputation", bulkRep)}
                        >
                            Set Rep (Shown)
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
                            onClick={() => applyBulk("favor", bulkFavor)}
                        >
                            Set Favor (Shown)
                        </button>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-gray-800 pt-3">
                    <input
                        className="bg-gray-800 rounded px-3 py-1 w-64 text-sm outline-none focus:ring-1 ring-green-700"
                        placeholder="Search company or job..."
                        value={search}
                        onChange={(e) => setSearch(e.currentTarget.value)}
                    />
                    <label className="flex items-center gap-1.5 text-xs text-gray-300 cursor-pointer">
                        <input
                            type="checkbox"
                            className="accent-green-500"
                            checked={onlyActive}
                            onChange={(e) => setOnlyActive(e.currentTarget.checked)}
                        />
                        <span>Active / non-zero only</span>
                    </label>
                    <span className="text-xs text-gray-500">{filtered.length} shown</span>
                </div>
            </div>

            {/* Company Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
                {filtered.map(([name, company]) => {
                    const currentJob = jobs[name] ?? "";
                    return (
                        <div
                            key={name}
                            className={`bg-gray-900 rounded border p-3 flex flex-col gap-2 text-xs ${currentJob ? "border-green-700 shadow shadow-green-700" : "border-gray-700"
                                }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-bold text-gray-100 truncate" title={name}>
                                    {name}
                                </span>
                                {currentJob && (
                                    <span className="px-1.5 py-0.5 rounded bg-green-950 text-green-300 text-[10px] shrink-0">
                                        Employed
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Reputation</span>
                                    <input
                                        className="bg-transparent rounded border border-gray-600 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                        type="number"
                                        min={0}
                                        step="any"
                                        value={company.playerReputation}
                                        onChange={(e) => onChange(name, "playerReputation", e.currentTarget.value)}
                                    />
                                </label>
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Favor</span>
                                    <input
                                        className="bg-transparent rounded border border-gray-600 px-1.5 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                        type="number"
                                        min={0}
                                        step="any"
                                        value={company.favor}
                                        onChange={(e) => onChange(name, "favor", e.currentTarget.value)}
                                    />
                                </label>
                            </div>

                            <label className="flex flex-col gap-0.5">
                                <span className="text-gray-400">Job Title</span>
                                <div className="flex gap-1">
                                    <select
                                        className="w-full bg-gray-950 rounded border border-gray-700 px-1.5 py-1 text-gray-200 outline-none focus:border-green-700"
                                        value={COMMON_JOB_TITLES.includes(currentJob) ? currentJob : "__custom__"}
                                        onChange={(e) => {
                                            if (e.currentTarget.value !== "__custom__") setJob(name, e.currentTarget.value);
                                        }}
                                    >
                                        <option value="">None (Unemployed)</option>
                                        {!COMMON_JOB_TITLES.includes(currentJob) && currentJob && (
                                            <option value="__custom__">{currentJob}</option>
                                        )}
                                        {COMMON_JOB_TITLES.filter(Boolean).map((title) => (
                                            <option key={title} value={title}>
                                                {title}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </label>
                        </div>
                    );
                })}
            </div>
        </div>
    );
});