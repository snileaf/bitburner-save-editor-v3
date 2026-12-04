import { useContext } from "react";
import { runInAction } from "mobx";
import { observer } from "mobx-react-lite";
import { FileContext } from "App";
import { Bitburner } from "bitburner.types";
import { parseInputNumber } from "util/format";

export default observer(function InfiltrationsSection() {
    const ctx = useContext(FileContext);
    const raw = (ctx.save?.data as any)?.[Bitburner.SaveDataKey.InfiltrationsSave] as
        | Bitburner.InfiltrationsSaveData
        | null
        | undefined;

    if (!raw) {
        return <span className="text-gray-500">No Infiltrations data in this save file.</span>;
    }

    const updateField = (field: keyof Bitburner.InfiltrationsSaveData, value: number) => {
        runInAction(() => {
            raw[field] = Math.max(0, Math.floor(value));
        });
    };

    const formattedTs = raw.lastChangeTimestamp ? new Date(raw.lastChangeTimestamp).toLocaleString() : "None";

    return (
        <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-3 max-w-md">
            <div>
                <h2 className="text-lg font-bold text-gray-100">Infiltrations</h2>
                <p className="text-xs text-gray-400">Edit infiltration floor tracker and last change timestamp.</p>
            </div>

            <label className="flex flex-col gap-1 text-xs">
                <span className="text-gray-400">Floors</span>
                <input
                    type="number"
                    min={0}
                    className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                    value={raw.floors ?? 0}
                    onChange={(e) => {
                        const n = parseInputNumber(e.currentTarget.value);
                        if (!isNaN(n)) updateField("floors", n);
                    }}
                />
            </label>

            <label className="flex flex-col gap-1 text-xs">
                <span className="text-gray-400">Last Change Timestamp (ms): {formattedTs}</span>
                <input
                    type="number"
                    min={0}
                    className="bg-transparent rounded border border-gray-600 px-2 py-1 font-mono text-gray-100 outline-none focus:border-green-700"
                    value={raw.lastChangeTimestamp ?? 0}
                    onChange={(e) => {
                        const n = parseInputNumber(e.currentTarget.value);
                        if (!isNaN(n)) updateField("lastChangeTimestamp", n);
                    }}
                />
            </label>

            <div className="flex gap-2">
                <button
                    className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                    onClick={() => updateField("lastChangeTimestamp", 0)}
                >
                    Reset Timestamp
                </button>
                <button
                    className="px-2.5 py-1 rounded bg-gray-800 hover:bg-green-900 text-xs text-gray-200"
                    onClick={() => updateField("lastChangeTimestamp", Date.now())}
                >
                    Set to Now
                </button>
            </div>
        </div>
    );
});