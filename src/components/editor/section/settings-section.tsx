import { useCallback, useContext, useMemo, useState } from "react";
import { runInAction } from "mobx";
import { observer } from "mobx-react-lite";
import clsx from "clsx";
import { parseInputNumber } from "util/format";
import { FileContext } from "App";

type SettingTab = "all" | "booleans" | "values" | "theme" | "styles";

function normalizeColorForPicker(color: string): string {
    const c = color.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(c)) return c;
    if (/^#[0-9a-fA-F]{3}$/.test(c)) {
        return `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}`;
    }
    return "#00ff00";
}

export default observer(function SettingsSection() {
    const { settings } = useContext(FileContext);
    const [search, setSearch] = useState("");
    const [tab, setTab] = useState<SettingTab>("all");

    const onChange = useCallback(
        (key: string, value: unknown) => {
            settings.updateSetting(key, value);
        },
        [settings]
    );

    const updateNested = useCallback(
        (parentKey: string, childKey: string, value: unknown) => {
            runInAction(() => {
                const parent = settings.data[parentKey] as Record<string, unknown> | undefined;
                if (parent && typeof parent === "object") {
                    parent[childKey] = value;
                }
            });
        },
        [settings]
    );

    const primitiveEntries = useMemo(() => {
        const q = search.trim().toLowerCase();
        return Object.entries(settings.data)
            .filter(([key, val]) => {
                const t = typeof val;
                if (t === "object" || t === "undefined") return false;
                if (tab === "booleans" && t !== "boolean") return false;
                if (tab === "values" && t === "boolean") return false;
                if (q && !key.toLowerCase().includes(q)) return false;
                return true;
            })
            .sort(([a], [b]) => a.localeCompare(b));
    }, [settings.data, search, tab]);

    const themeObj = (settings.data.theme as Record<string, string> | undefined) ?? {};
    const stylesObj = (settings.data.styles as Record<string, string | number> | undefined) ?? {};
    const monacoSticky = settings.data.MonacoStickyScroll as { enabled?: boolean } | undefined;
    const monacoMinimap = settings.data.MonacoMinimap as { enabled?: boolean } | undefined;

    const filteredTheme = useMemo(() => {
        const q = search.trim().toLowerCase();
        return Object.entries(themeObj).filter(([k]) => !q || k.toLowerCase().includes(q));
    }, [themeObj, search]);

    return (
        <div className="flex flex-col gap-5">
            {/* Filter Bar */}
            <div className="flex flex-wrap items-center gap-3">
                <input
                    type="text"
                    placeholder="Search settings or theme keys..."
                    className="bg-gray-800 rounded px-3 py-1 w-64 text-sm text-gray-100 outline-none focus:ring-1 ring-green-700"
                    value={search}
                    onChange={(e) => setSearch(e.currentTarget.value)}
                />
                <div className="flex rounded border border-gray-700 overflow-hidden text-xs">
                    {(
                        [
                            { id: "all", label: "All" },
                            { id: "booleans", label: "Toggles" },
                            { id: "values", label: "Numbers & Text" },
                            { id: "styles", label: "Styles & Editor" },
                            { id: "theme", label: "Theme Colors" },
                        ] as const
                    ).map((t) => (
                        <button
                            key={t.id}
                            className={clsx(
                                "px-3 py-1 transition-colors",
                                tab === t.id ? "bg-green-800 text-green-100 font-semibold" : "bg-gray-950 text-gray-400 hover:text-gray-200"
                            )}
                            onClick={() => setTab(t.id)}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Primitive Settings */}
            {(tab === "all" || tab === "booleans" || tab === "values") && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {primitiveEntries.map(([key, val]) => {
                        const type = typeof val;
                        if (type === "boolean") {
                            return (
                                <label
                                    key={key}
                                    className="bg-gray-900 rounded border border-gray-700 px-3 py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:border-green-800"
                                >
                                    <span className="text-xs font-mono text-gray-200 truncate" title={key}>
                                        {key}
                                    </span>
                                    <input
                                        type="checkbox"
                                        className="accent-green-500 w-4 h-4 shrink-0"
                                        checked={Boolean(val)}
                                        onChange={(e) => onChange(key, e.currentTarget.checked)}
                                    />
                                </label>
                            );
                        }

                        return (
                            <div
                                key={key}
                                className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-3 flex flex-col gap-1"
                            >
                                <span className="text-xs font-bold font-mono text-gray-200 truncate" title={key}>
                                    {key}
                                </span>
                                <input
                                    className="bg-transparent rounded border border-gray-600 px-2 py-1 text-xs font-mono text-gray-100 outline-none focus:border-green-700"
                                    type={type === "number" ? "number" : "text"}
                                    step={type === "number" ? "any" : undefined}
                                    value={String(val ?? "")}
                                    onChange={(e) => {
                                        if (type === "number") {
                                            const n = parseInputNumber(e.currentTarget.value);
                                            if (!isNaN(n)) onChange(key, n);
                                        } else {
                                            onChange(key, e.currentTarget.value);
                                        }
                                    }}
                                />
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Styles & Nested Monaco Settings */}
            {(tab === "all" || tab === "styles") && (
                <div className="bg-gray-900 rounded border border-gray-700 p-4 flex flex-col gap-3">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-green-400">
                        UI Styles & Monaco Editor Options
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                        {Object.entries(stylesObj).map(([k, v]) => (
                            <label key={k} className="flex flex-col gap-1">
                                <span className="text-gray-400 font-mono">{k}</span>
                                <input
                                    type={typeof v === "number" ? "number" : "text"}
                                    step={typeof v === "number" ? "any" : undefined}
                                    className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                    value={String(v)}
                                    onChange={(e) => {
                                        if (typeof v === "number") {
                                            const n = parseInputNumber(e.currentTarget.value);
                                            if (!isNaN(n)) updateNested("styles", k, n);
                                        } else {
                                            updateNested("styles", k, e.currentTarget.value);
                                        }
                                    }}
                                />
                            </label>
                        ))}
                    </div>

                    {(monacoSticky || monacoMinimap) && (
                        <div className="flex flex-wrap gap-4 border-t border-gray-800 pt-3 text-xs">
                            {monacoSticky && (
                                <label className="flex items-center gap-2 cursor-pointer text-gray-200">
                                    <input
                                        type="checkbox"
                                        className="accent-green-500"
                                        checked={!!monacoSticky.enabled}
                                        onChange={(e) => updateNested("MonacoStickyScroll", "enabled", e.currentTarget.checked)}
                                    />
                                    <span>Monaco Sticky Scroll</span>
                                </label>
                            )}
                            {monacoMinimap && (
                                <label className="flex items-center gap-2 cursor-pointer text-gray-200">
                                    <input
                                        type="checkbox"
                                        className="accent-green-500"
                                        checked={!!monacoMinimap.enabled}
                                        onChange={(e) => updateNested("MonacoMinimap", "enabled", e.currentTarget.checked)}
                                    />
                                    <span>Monaco Minimap</span>
                                </label>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Theme Color Pickers */}
            {(tab === "all" || tab === "theme") && filteredTheme.length > 0 && (
                <div className="bg-gray-900 rounded border border-gray-700 p-4 flex flex-col gap-3">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-green-400">
                        Theme Colors ({filteredTheme.length})
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs">
                        {filteredTheme.map(([k, color]) => (
                            <div
                                key={k}
                                className="bg-gray-950/60 rounded border border-gray-800 p-2 flex flex-col gap-1"
                            >
                                <span className="text-gray-300 font-mono truncate" title={k}>
                                    {k}
                                </span>
                                <div className="flex items-center gap-1.5">
                                    <input
                                        type="color"
                                        className="w-7 h-6 bg-transparent border-0 cursor-pointer shrink-0"
                                        value={normalizeColorForPicker(color ?? "#00ff00")}
                                        onChange={(e) => updateNested("theme", k, e.currentTarget.value)}
                                    />
                                    <input
                                        type="text"
                                        className="w-full bg-transparent rounded border border-gray-700 px-1.5 py-0.5 font-mono text-gray-100 outline-none focus:border-green-700"
                                        value={color ?? ""}
                                        onChange={(e) => updateNested("theme", k, e.currentTarget.value)}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
});