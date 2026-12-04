import { MouseEventHandler, useCallback, useContext, useState } from "react";
import clsx from "clsx";
import { observer } from "mobx-react-lite";

import { Bitburner } from "bitburner.types";
import { FileContext } from "App";
import EditorSection, {
    ACHIEVEMENTS_TAB_KEY,
    BITNODE_TAB_KEY,
    BLADEBURNER_TAB_KEY,
    BONUS_TIME_TAB_KEY,
    CORP_TAB_KEY,
    EditorTabKey,
    HACKNET_TAB_KEY,
    SLEEVES_TAB_KEY,
} from "components/editor/section";

import IconFilter from "icons/filter.svg?react";

const TAB_LABELS: Record<EditorTabKey, string> = {
    [Bitburner.SaveDataKey.PlayerSave]: "Player",
    [BONUS_TIME_TAB_KEY]: "Bonus Time",
    [BITNODE_TAB_KEY]: "BitNode & SFs",
    [SLEEVES_TAB_KEY]: "Sleeves",
    [ACHIEVEMENTS_TAB_KEY]: "Achievements",
    [HACKNET_TAB_KEY]: "Hacknet",
    [BLADEBURNER_TAB_KEY]: "Bladeburner",
    [Bitburner.SaveDataKey.FactionsSave]: "Factions",
    [Bitburner.SaveDataKey.AllServersSave]: "Servers",
    [Bitburner.SaveDataKey.CompaniesSave]: "Companies",
    [Bitburner.SaveDataKey.StockMarketSave]: "Stock Market",
    [Bitburner.SaveDataKey.AllGangsSave]: "Gang",
    [CORP_TAB_KEY]: "Corporation",
    [Bitburner.SaveDataKey.StaneksGiftSave]: "Stanek's Gift",
    [Bitburner.SaveDataKey.GoSave]: "IPvGO",
    [Bitburner.SaveDataKey.DarknetSave]: "Darknet",
    [Bitburner.SaveDataKey.InfiltrationsSave]: "Infiltrations",
    [Bitburner.SaveDataKey.AliasesSave]: "Aliases",
    [Bitburner.SaveDataKey.GlobalAliasesSave]: "Global Aliases",
    [Bitburner.SaveDataKey.SettingsSave]: "Settings",
    [Bitburner.SaveDataKey.LastExportBonus]: "Export Bonus",
    [Bitburner.SaveDataKey.VersionSave]: "Version",
};

const ALWAYS_ENABLED_VIRTUAL_TABS = new Set<EditorTabKey>([
    BONUS_TIME_TAB_KEY,
    BITNODE_TAB_KEY,
    SLEEVES_TAB_KEY,
    ACHIEVEMENTS_TAB_KEY,
    HACKNET_TAB_KEY,
    Bitburner.SaveDataKey.CompaniesSave,
    Bitburner.SaveDataKey.FactionsSave,
]);

export default observer(function EditorContainer() {
    const fileContext = useContext(FileContext);

    const [isFiltering, setIsFiltering] = useState(false);
    const toggleFiltering = useCallback(() => {
        setIsFiltering((f) => !f);
    }, []);

    const [activeTab, setActiveTab] = useState<EditorTabKey>(Bitburner.SaveDataKey.PlayerSave);
    const onClickTab = useCallback<MouseEventHandler<HTMLButtonElement>>((event) => {
        setActiveTab(event.currentTarget.value as EditorTabKey);
        setIsFiltering(false);
    }, []);

    const orderedTabs: EditorTabKey[] = [
        Bitburner.SaveDataKey.PlayerSave,
        BONUS_TIME_TAB_KEY,
        BITNODE_TAB_KEY,
        SLEEVES_TAB_KEY,
        ACHIEVEMENTS_TAB_KEY,
        HACKNET_TAB_KEY,
        Bitburner.SaveDataKey.AllServersSave,
        Bitburner.SaveDataKey.FactionsSave,
        Bitburner.SaveDataKey.CompaniesSave,
        Bitburner.SaveDataKey.StockMarketSave,
        Bitburner.SaveDataKey.AllGangsSave,
        ...(fileContext.corporation ? [CORP_TAB_KEY as EditorTabKey] : []),
        ...(fileContext.bladeburner ? [BLADEBURNER_TAB_KEY as EditorTabKey] : []),
        Bitburner.SaveDataKey.StaneksGiftSave,
        Bitburner.SaveDataKey.GoSave,
        Bitburner.SaveDataKey.DarknetSave,
        Bitburner.SaveDataKey.InfiltrationsSave,
        Bitburner.SaveDataKey.AliasesSave,
        Bitburner.SaveDataKey.GlobalAliasesSave,
        Bitburner.SaveDataKey.SettingsSave,
        Bitburner.SaveDataKey.LastExportBonus,
        Bitburner.SaveDataKey.VersionSave,
    ];

    return (
        <div className="h-full w-full mt-4 flex flex-col">
            <nav className="w-full flex flex-wrap gap-1 border-b border-green-900 pb-1 items-center">
                {orderedTabs.map((key) => {
                    const hasData = fileContext.ready
                        ? ALWAYS_ENABLED_VIRTUAL_TABS.has(key)
                            ? true
                            : key === CORP_TAB_KEY
                                ? !!fileContext.corporation
                                : key === BLADEBURNER_TAB_KEY
                                    ? !!fileContext.bladeburner
                                    : key === Bitburner.SaveDataKey.DarknetSave
                                        ? !!fileContext.darknet || fileContext.darknetServers.length > 0
                                        : (() => {
                                            const val = (fileContext.save?.data as any)?.[key];
                                            if (val === null || val === undefined) return false;
                                            if (typeof val === "object" && Object.keys(val).length === 0) return false;
                                            return true;
                                        })()
                        : true;

                    return (
                        <div
                            className={clsx(
                                "flex items-center",
                                "border-b-2 border-transparent transition-colors duration-200 ease-in",
                                activeTab === key && "border-green-400 text-green-300",
                                !hasData && "opacity-30"
                            )}
                            key={key}
                        >
                            <button
                                property={key}
                                className="px-3 py-1.5 text-sm font-semibold whitespace-nowrap"
                                value={key}
                                onClick={onClickTab}
                                disabled={!hasData}
                                title={!hasData ? "No data in this save file" : undefined}
                            >
                                {TAB_LABELS[key] ?? key}
                            </button>
                            {activeTab === key && hasData && (
                                <button className={clsx(isFiltering && "text-green-700")} onClick={toggleFiltering}>
                                    <IconFilter />
                                </button>
                            )}
                        </div>
                    );
                })}
            </nav>

            <div
                className="w-full h-full flex-1 mt-4 p-4 rounded border border-green-900 shadow-neon"
                style={{ backgroundColor: "rgba(0, 0, 0, 0.75)" }}
            >
                {fileContext.error && <span className="text-red-400">Error: {fileContext.error}</span>}
                {!fileContext.ready && !fileContext.error && <span>Upload a file to begin...</span>}
                {fileContext.ready && <EditorSection tab={activeTab} isFiltering={isFiltering} />}
            </div>
        </div>
    );
});