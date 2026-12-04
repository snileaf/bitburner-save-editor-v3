import { useCallback, useContext, useMemo, useState } from "react";
import { runInAction } from "mobx";
import { observer } from "mobx-react-lite";
import clsx from "clsx";
import { FileContext } from "App";
import { formatMoney, formatNumber, parseInputNumber } from "util/format";

function formatCycles(cycles: number): string {
    const sec = Math.floor(Math.max(0, cycles) / 5);
    if (sec === 0) return "0s";
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return h ? `${h}h ${m}m` : `${m}m ${sec % 60}s`;
}

export default observer(function StockMarketSection() {
    const ctx = useContext(FileContext);
    const { stocks } = ctx;
    const rawMarket = ctx.save?.data?.StockMarketSave as any;
    const [search, setSearch] = useState("");
    const [onlyOwned, setOnlyOwned] = useState(false);

    const stockEntries = useMemo(() => {
        return stocks.data.filter(
            ([, stock]) => typeof stock === "object" && stock !== null && "ctor" in stock && "data" in stock
        );
    }, [stocks.data]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return stockEntries.filter(([key, stock]) => {
            const d = stock.data as any;
            if (onlyOwned && (d.playerShares ?? 0) <= 0 && (d.playerShortShares ?? 0) <= 0) return false;
            if (!q) return true;
            return (
                key.toLowerCase().includes(q) ||
                String(d.name ?? "").toLowerCase().includes(q) ||
                String(d.symbol ?? "").toLowerCase().includes(q)
            );
        });
    }, [stockEntries, search, onlyOwned]);

    const onChangeNum = useCallback(
        (key: string, field: string, value: string) => {
            const num = parseInputNumber(value);
            if (!isNaN(num) && num >= 0) stocks.updateStock(key, { [field]: num });
        },
        [stocks]
    );

    const setMarketField = (field: string, value: number) => {
        if (!rawMarket) return;
        runInAction(() => {
            rawMarket[field] = Math.max(0, Math.floor(value));
        });
    };

    const makeAllBullish = () => {
        for (const [key] of stockEntries) {
            stocks.updateStock(key, { b: true, otlkMag: 30, otlkMagForecast: 80 });
        }
    };

    const maxAllLongs = () => {
        for (const [key, stock] of stockEntries) {
            const d = stock.data as any;
            stocks.updateStock(key, {
                playerShares: d.maxShares ?? 0,
                playerAvgPx: Math.max(1, Math.min(d.price ?? 1, 1)),
                playerShortShares: 0,
                playerAvgShortPx: 0,
            });
        }
    };

    const clearAllPositions = () => {
        for (const [key] of stockEntries) {
            stocks.updateStock(key, {
                playerShares: 0,
                playerAvgPx: 0,
                playerShortShares: 0,
                playerAvgShortPx: 0,
            });
        }
    };

    return (
        <div className="flex flex-col gap-5">
            {/* Market Controls */}
            {rawMarket && (
                <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-lg font-bold text-gray-100">World Stock Exchange</h2>
                            <p className="text-xs text-gray-400">
                                Edit positions, stock prices, volatility, forecast direction, and market bonus cycles.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button
                                className="px-2.5 py-1 rounded bg-green-900/60 hover:bg-green-800 border border-green-700 text-xs text-green-200"
                                onClick={makeAllBullish}
                            >
                                Make All Strong Bullish
                            </button>
                            <button
                                className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                                onClick={maxAllLongs}
                            >
                                Max All Longs ($1 Avg)
                            </button>
                            <button
                                className="px-2.5 py-1 rounded bg-gray-800 hover:bg-red-950 text-xs text-gray-400 hover:text-red-300"
                                onClick={clearAllPositions}
                            >
                                Clear All Positions
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-end gap-4 border-t border-gray-800 pt-3 text-xs">
                        <label className="flex flex-col gap-1">
                            <span className="text-gray-400">
                                Stored Cycles (<span className="text-green-400 font-mono">{formatCycles(rawMarket.storedCycles ?? 0)}</span>)
                            </span>
                            <div className="flex gap-1.5">
                                <input
                                    type="number"
                                    min={0}
                                    className="w-32 bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                    value={rawMarket.storedCycles ?? 0}
                                    onChange={(e) => {
                                        const n = parseInputNumber(e.currentTarget.value);
                                        if (!isNaN(n)) setMarketField("storedCycles", n);
                                    }}
                                />
                                <button
                                    className="px-2 py-1 rounded bg-gray-800 hover:bg-green-900 text-gray-200"
                                    onClick={() => setMarketField("storedCycles", (rawMarket.storedCycles ?? 0) + 432000)}
                                >
                                    +24h
                                </button>
                                <button
                                    className="px-2 py-1 rounded bg-gray-800 hover:bg-red-950 text-gray-400 hover:text-red-300"
                                    onClick={() => setMarketField("storedCycles", 0)}
                                >
                                    Zero
                                </button>
                            </div>
                        </label>

                        <label className="flex flex-col gap-1">
                            <span className="text-gray-400">Ticks Until Cycle Inversion (0-75)</span>
                            <input
                                type="number"
                                min={0}
                                className="w-32 bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                                value={rawMarket.ticksUntilCycle ?? 0}
                                onChange={(e) => {
                                    const n = parseInputNumber(e.currentTarget.value);
                                    if (!isNaN(n)) setMarketField("ticksUntilCycle", n);
                                }}
                            />
                        </label>
                    </div>
                </div>
            )}

            {/* Search & Filter */}
            <div className="flex flex-wrap items-center gap-3">
                <input
                    className="bg-gray-800 rounded px-3 py-1 w-64 text-sm outline-none focus:ring-1 ring-green-700"
                    placeholder="Search stock name or ticker..."
                    value={search}
                    onChange={(e) => setSearch(e.currentTarget.value)}
                />
                <label className="flex items-center gap-1.5 text-xs text-gray-300 cursor-pointer">
                    <input
                        type="checkbox"
                        className="accent-green-500"
                        checked={onlyOwned}
                        onChange={(e) => setOnlyOwned(e.currentTarget.checked)}
                    />
                    <span>Owned positions only</span>
                </label>
                <span className="text-xs text-gray-500">{filtered.length} stocks</span>
            </div>

            {/* Stock Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
                {filtered.map(([key, stock]) => {
                    const d = stock.data as any;
                    const name: string = d.name ?? key;
                    const ticker: string = d.symbol ?? key;
                    const price: number = d.price ?? 0;
                    const maxShares: number = d.maxShares ?? 0;
                    const bullish: boolean = !!d.b;

                    return (
                        <div
                            key={key}
                            className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-3 flex flex-col gap-2 text-xs"
                        >
                            <div className="flex justify-between items-start gap-2">
                                <div className="min-w-0">
                                    <div className="text-sm font-bold text-gray-100 truncate" title={name}>
                                        {name}
                                    </div>
                                    <div className="text-[11px] text-gray-400 font-mono">
                                        {ticker} | Max: {formatNumber(maxShares)}
                                    </div>
                                </div>
                                <button
                                    className={clsx(
                                        "px-2 py-0.5 rounded font-semibold shrink-0",
                                        bullish ? "bg-green-900 text-green-300" : "bg-red-950 text-red-300"
                                    )}
                                    onClick={() => stocks.updateStock(key, { b: !bullish })}
                                    title="Toggle Bullish / Bearish outlook"
                                >
                                    {bullish ? "Bullish" : "Bearish"}
                                </button>
                            </div>

                            <div className="flex items-center justify-between text-green-400 font-mono text-xs">
                                <span>{formatMoney(price)}</span>
                                <div className="flex gap-1">
                                    <button
                                        className="px-1.5 py-0.5 rounded bg-gray-800 hover:bg-green-900 text-[11px] text-gray-200"
                                        onClick={() =>
                                            stocks.updateStock(key, {
                                                playerShares: maxShares,
                                                playerAvgPx: Math.min(price, 1),
                                            })
                                        }
                                    >
                                        Max Long
                                    </button>
                                    <button
                                        className="px-1.5 py-0.5 rounded bg-gray-800 hover:bg-red-950 text-[11px] text-gray-400 hover:text-red-300"
                                        onClick={() =>
                                            stocks.updateStock(key, {
                                                playerShares: 0,
                                                playerAvgPx: 0,
                                                playerShortShares: 0,
                                                playerAvgShortPx: 0,
                                            })
                                        }
                                    >
                                        Clear
                                    </button>
                                </div>
                            </div>

                            {/* Price, Volatility & Outlook Magnitude */}
                            <div className="grid grid-cols-3 gap-1.5 border-t border-gray-800 pt-2">
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Price</span>
                                    <input
                                        className="bg-transparent rounded border border-gray-700 px-1 py-0.5 font-mono text-gray-100 outline-none focus:border-green-700"
                                        type="number"
                                        min={0}
                                        step="any"
                                        value={Number(price.toFixed(2))}
                                        onChange={(e) => onChangeNum(key, "price", e.currentTarget.value)}
                                    />
                                </label>
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Volatility</span>
                                    <input
                                        className="bg-transparent rounded border border-gray-700 px-1 py-0.5 font-mono text-gray-100 outline-none focus:border-green-700"
                                        type="number"
                                        min={0}
                                        step="any"
                                        value={d.mv ?? 0}
                                        onChange={(e) => onChangeNum(key, "mv", e.currentTarget.value)}
                                    />
                                </label>
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Otlk Mag</span>
                                    <input
                                        className="bg-transparent rounded border border-gray-700 px-1 py-0.5 font-mono text-gray-100 outline-none focus:border-green-700"
                                        type="number"
                                        min={0}
                                        step="any"
                                        value={Number((d.otlkMag ?? 0).toFixed(2))}
                                        onChange={(e) => onChangeNum(key, "otlkMag", e.currentTarget.value)}
                                    />
                                </label>
                            </div>

                            {/* Long & Short Positions */}
                            <div className="grid grid-cols-2 gap-1.5 border-t border-gray-800 pt-2">
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Shares (Long)</span>
                                    <input
                                        className="bg-transparent rounded border border-gray-600 px-1 py-0.5 font-mono text-gray-100 outline-none focus:border-green-700"
                                        type="number"
                                        min={0}
                                        value={d.playerShares ?? 0}
                                        onChange={(e) => onChangeNum(key, "playerShares", e.currentTarget.value)}
                                    />
                                </label>
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Avg Buy Px</span>
                                    <input
                                        className="bg-transparent rounded border border-gray-600 px-1 py-0.5 font-mono text-gray-100 outline-none focus:border-green-700"
                                        type="number"
                                        min={0}
                                        step="any"
                                        value={d.playerAvgPx ?? 0}
                                        onChange={(e) => onChangeNum(key, "playerAvgPx", e.currentTarget.value)}
                                    />
                                </label>
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Shares (Short)</span>
                                    <input
                                        className="bg-transparent rounded border border-gray-600 px-1 py-0.5 font-mono text-gray-100 outline-none focus:border-green-700"
                                        type="number"
                                        min={0}
                                        value={d.playerShortShares ?? 0}
                                        onChange={(e) => onChangeNum(key, "playerShortShares", e.currentTarget.value)}
                                    />
                                </label>
                                <label className="flex flex-col gap-0.5">
                                    <span className="text-gray-400">Avg Short Px</span>
                                    <input
                                        className="bg-transparent rounded border border-gray-600 px-1 py-0.5 font-mono text-gray-100 outline-none focus:border-green-700"
                                        type="number"
                                        min={0}
                                        step="any"
                                        value={d.playerAvgShortPx ?? 0}
                                        onChange={(e) => onChangeNum(key, "playerAvgShortPx", e.currentTarget.value)}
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