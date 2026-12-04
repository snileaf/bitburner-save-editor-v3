import { useCallback, useContext } from "react";
import { observer } from "mobx-react-lite";
import clsx from "clsx";

import { Bitburner } from "bitburner.types";
import EditableSection from "./properties/editable";
import StatSection from "./properties/stat";
import { FileContext } from "App";
import { formatMoney, formatNumber, parseInputNumber } from "util/format";
import AugmentationsSection from "./augmentations-section";

export type PlayerDataKey = keyof Bitburner.PlayerSaveObject["data"];

const CITIES = Object.values(Bitburner.CityName);
const HOME_PROGRAMS = [
    "NUKE.exe",
    "BruteSSH.exe",
    "FTPCrack.exe",
    "relaySMTP.exe",
    "HTTPWorm.exe",
    "SQLInject.exe",
    "Formulas.exe",
    "AutoLink.exe",
    "DeepscanV1.exe",
    "DeepscanV2.exe",
    "ServerProfiler.exe",
    "DarkscapeNavigator.exe",
    "b1t_flum3.exe",
    "fl1ght.exe",
];

function formatMs(ms: number): string {
    const totalSec = Math.floor(Math.max(0, ms) / 1000);
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    return [d ? `${d}d` : "", h ? `${h}h` : "", `${m}m`].filter(Boolean).join(" ");
}

export default observer(function PlayerSection() {
    const store = useContext(FileContext);
    const { player } = store;
    const p = player.data;
    const homePrograms = store.homePrograms;

    const onSubmit = useCallback(
        (key: PlayerDataKey, value: any) => {
            player.updatePlayer({
                [key]: value,
            });
        },
        [player]
    );

    const isHpObject = typeof p.hp === "object" && p.hp !== null;
    const curHp = isHpObject ? (p.hp as Bitburner.HealthData).current : Number(p.hp ?? 10);
    const maxHp = isHpObject ? (p.hp as Bitburner.HealthData).max : Number(p.max_hp ?? 10);

    const setHp = (nextCur: number, nextMax: number) => {
        if (isHpObject) {
            player.updatePlayer({ hp: { current: nextCur, max: nextMax } });
        } else {
            player.updatePlayer({ hp: nextCur, max_hp: nextMax });
        }
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Core Editable Stat Cards */}
            <div className="flex flex-wrap gap-4">
                <EditableSection
                    type="number"
                    label="Money"
                    property="money"
                    value={p.money}
                    formatter={formatMoney}
                    onSubmit={onSubmit}
                />
                {Bitburner.PLAYER_STATS.map((stat) => (
                    <StatSection
                        // @ts-ignore
                        key={stat}
                        property={stat}
                        onSubmit={onSubmit}
                    />
                ))}
                <EditableSection
                    type="number"
                    label="Karma"
                    property="karma"
                    value={p.karma}
                    formatter={formatNumber}
                    onSubmit={onSubmit}
                />
                <EditableSection
                    type="number"
                    label="Entropy"
                    property="entropy"
                    value={p.entropy}
                    onSubmit={onSubmit}
                />
                <EditableSection
                    type="number"
                    label="People Killed"
                    property="numPeopleKilled"
                    value={p.numPeopleKilled ?? 0}
                    formatter={formatNumber}
                    onSubmit={onSubmit}
                />
            </div>

            {/* Vitals, Location, Playtime & Stock Access */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 border-t border-gray-700 pt-4">
                <div className="bg-gray-900 rounded border border-gray-700 p-4 flex flex-col gap-3 text-xs">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-green-400">
                        Vitals, Location & Playtime
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <label className="flex flex-col gap-1">
                            <span className="text-gray-400">HP</span>
                            <input
                                type="number"
                                min={1}
                                className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                value={curHp}
                                onChange={(e) => {
                                    const n = parseInputNumber(e.currentTarget.value);
                                    if (!isNaN(n)) setHp(Math.max(1, Math.floor(n)), maxHp);
                                }}
                            />
                        </label>
                        <label className="flex flex-col gap-1">
                            <span className="text-gray-400">Max HP</span>
                            <input
                                type="number"
                                min={1}
                                className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                value={maxHp}
                                onChange={(e) => {
                                    const n = parseInputNumber(e.currentTarget.value);
                                    if (!isNaN(n)) setHp(curHp, Math.max(1, Math.floor(n)));
                                }}
                            />
                        </label>
                        <label className="flex flex-col gap-1 col-span-2">
                            <span className="text-gray-400">City</span>
                            <select
                                className="bg-gray-950 rounded border border-gray-600 px-2 py-1 text-gray-100 outline-none focus:border-green-700"
                                value={String(p.city ?? Bitburner.CityName.Sector12)}
                                onChange={(e) => player.updatePlayer({ city: e.currentTarget.value })}
                            >
                                {CITIES.map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {(
                            [
                                { key: "playtimeSinceLastAug", label: "Since Aug (ms)" },
                                { key: "playtimeSinceLastBitnode", label: "Since BN (ms)" },
                                { key: "totalPlaytime", label: "Total Playtime (ms)" },
                            ] as const
                        ).map(({ key, label }) => (
                            <label key={key} className="flex flex-col gap-1">
                                <span className="text-gray-400">
                                    {label} (<span className="text-green-400">{formatMs(Number(p[key] ?? 0))}</span>)
                                </span>
                                <input
                                    type="number"
                                    min={0}
                                    className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                    value={Number(p[key] ?? 0)}
                                    onChange={(e) => {
                                        const n = parseInputNumber(e.currentTarget.value);
                                        if (!isNaN(n)) player.updatePlayer({ [key]: Math.max(0, Math.floor(n)) });
                                    }}
                                />
                            </label>
                        ))}
                    </div>
                </div>

                {/* Stock Market Access & Home Programs */}
                <div className="bg-gray-900 rounded border border-gray-700 p-4 flex flex-col gap-3 text-xs">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-green-400">
                            Market APIs & Home Programs
                        </h3>
                        <div className="flex gap-1.5">
                            <button
                                className="px-2 py-0.5 rounded bg-gray-800 hover:bg-green-900 text-gray-200"
                                onClick={() =>
                                    player.updatePlayer({
                                        hasWseAccount: true,
                                        hasTixApiAccess: true,
                                        has4SData: true,
                                        has4SDataTixApi: true,
                                    })
                                }
                            >
                                Unlock All Stock APIs
                            </button>
                            <button
                                className="px-2 py-0.5 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-green-200"
                                onClick={() => {
                                    for (const prog of HOME_PROGRAMS) {
                                        if (!homePrograms.includes(prog)) store.toggleHomeProgram(prog);
                                    }
                                }}
                            >
                                All .exe
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {(
                            [
                                { key: "hasWseAccount", label: "WSE Account" },
                                { key: "hasTixApiAccess", label: "TIX API" },
                                { key: "has4SData", label: "4S Data" },
                                { key: "has4SDataTixApi", label: "4S TIX API" },
                            ] as const
                        ).map(({ key, label }) => (
                            <label
                                key={key}
                                className="flex items-center gap-1.5 bg-gray-950/60 rounded border border-gray-800 px-2 py-1.5 cursor-pointer"
                            >
                                <input
                                    type="checkbox"
                                    className="accent-green-500"
                                    checked={!!p[key]}
                                    onChange={(e) => player.updatePlayer({ [key]: e.currentTarget.checked })}
                                />
                                <span className="text-gray-200">{label}</span>
                            </label>
                        ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                        {HOME_PROGRAMS.map((prog) => {
                            const owned = homePrograms.includes(prog);
                            return (
                                <button
                                    key={prog}
                                    className={clsx(
                                        "px-2 py-1 rounded border font-mono text-[11px] transition-colors",
                                        owned
                                            ? "bg-green-950/60 border-green-700 text-green-300"
                                            : "bg-gray-950/60 border-gray-800 text-gray-500 hover:border-gray-600"
                                    )}
                                    onClick={() => store.toggleHomeProgram(prog)}
                                >
                                    {prog}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Augmentations */}
            <div className="w-full border-t border-gray-700 pt-4">
                <AugmentationsSection />
            </div>
        </div>
    );
});