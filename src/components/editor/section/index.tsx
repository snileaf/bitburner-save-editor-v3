import React, { Component, useContext } from "react";
import { observer } from "mobx-react-lite";

import { Bitburner } from "bitburner.types";
import { FileContext } from "App";
import { parseInputNumber } from "util/format";

import PlayerSection from "./player-section";
import FactionSection from "./factions-section";
import ServersSection from "./servers-section";
import CompaniesSection from "./companies-section";
import StockMarketSection from "./stockmarket-section";
import SettingsSection from "./settings-section";
import AliasesSection from "./aliases-section";
import StaneksGiftSection from "./staneks-gift-section";
import GoSection from "./go-section";
import GangSection from "./gang-section";
import CorporationSection from "./corporation-section";
import BonusTimeSection from "./bonus-time-section";
import BitNodeSection from "./bitnode-section";
import SleevesSection from "./sleeves-section";
import AchievementsSection from "./achievements-section";
import HacknetSection from "./hacknet-section";
import BladeburnerSection from "./bladeburner-section";
import DarknetSection from "./darknet-section";
import InfiltrationsSection from "./infiltrations-section";

export const CORP_TAB_KEY = "__CorporationTab__";
export const BONUS_TIME_TAB_KEY = "__BonusTimeTab__";
export const BITNODE_TAB_KEY = "__BitNodeTab__";
export const SLEEVES_TAB_KEY = "__SleevesTab__";
export const ACHIEVEMENTS_TAB_KEY = "__AchievementsTab__";
export const HACKNET_TAB_KEY = "__HacknetTab__";
export const BLADEBURNER_TAB_KEY = "__BladeburnerTab__";

export type EditorTabKey =
    | Bitburner.SaveDataKey
    | typeof CORP_TAB_KEY
    | typeof BONUS_TIME_TAB_KEY
    | typeof BITNODE_TAB_KEY
    | typeof SLEEVES_TAB_KEY
    | typeof ACHIEVEMENTS_TAB_KEY
    | typeof HACKNET_TAB_KEY
    | typeof BLADEBURNER_TAB_KEY;

interface Props {
    tab: EditorTabKey;
    isFiltering?: boolean;
}

export default class EditorSection extends Component<Props> {
    get component() {
        const { tab, ...restProps } = this.props;
        switch (tab) {
            case Bitburner.SaveDataKey.PlayerSave:
                return <PlayerSection {...restProps} />;
            case BONUS_TIME_TAB_KEY:
                return <BonusTimeSection />;
            case BITNODE_TAB_KEY:
                return <BitNodeSection />;
            case SLEEVES_TAB_KEY:
                return <SleevesSection />;
            case ACHIEVEMENTS_TAB_KEY:
                return <AchievementsSection />;
            case HACKNET_TAB_KEY:
                return <HacknetSection />;
            case BLADEBURNER_TAB_KEY:
                return <BladeburnerSection />;
            case Bitburner.SaveDataKey.DarknetSave:
                return <DarknetSection />;
            case Bitburner.SaveDataKey.FactionsSave:
                return <FactionSection {...restProps} />;
            case Bitburner.SaveDataKey.AllServersSave:
                return <ServersSection />;
            case Bitburner.SaveDataKey.CompaniesSave:
                return <CompaniesSection />;
            case Bitburner.SaveDataKey.StockMarketSave:
                return <StockMarketSection />;
            case Bitburner.SaveDataKey.SettingsSave:
                return <SettingsSection />;
            case Bitburner.SaveDataKey.AliasesSave:
                return <AliasesSection saveKey={Bitburner.SaveDataKey.AliasesSave} />;
            case Bitburner.SaveDataKey.GlobalAliasesSave:
                return <AliasesSection saveKey={Bitburner.SaveDataKey.GlobalAliasesSave} />;
            case Bitburner.SaveDataKey.StaneksGiftSave:
                return <StaneksGiftSection />;
            case Bitburner.SaveDataKey.GoSave:
                return <GoSection />;
            case Bitburner.SaveDataKey.InfiltrationsSave:
                return <InfiltrationsSection />;
            case Bitburner.SaveDataKey.LastExportBonus:
                return <LastExportBonusView />;
            case Bitburner.SaveDataKey.VersionSave:
                return <VersionValue />;
            case Bitburner.SaveDataKey.AllGangsSave:
                return <GangSection />;
            case CORP_TAB_KEY:
                return <CorporationSection />;
            default:
                return <RawJsonView tab={tab as Bitburner.SaveDataKey} />;
        }
    }

    render() {
        return this.component;
    }
}

const VersionValue = observer(function VersionValue() {
    const ctx = useContext(FileContext);
    const val = (ctx.save?.data as any)?.[Bitburner.SaveDataKey.VersionSave];
    return <span className="text-gray-300">Game version: {String(val ?? "")}</span>;
});

const LastExportBonusView = observer(function LastExportBonusView() {
    const ctx = useContext(FileContext);
    const raw = (ctx.save?.data as any)?.[Bitburner.SaveDataKey.LastExportBonus];

    const setTs = (val: string) => {
        const n = parseInputNumber(val);
        if (!isNaN(n)) (ctx.save?.data as any)[Bitburner.SaveDataKey.LastExportBonus] = n;
    };

    const formatted = raw ? new Date(raw).toLocaleString() : "-";

    return (
        <div className="flex flex-col gap-3 max-w-sm">
            <div className="bg-gray-900 rounded border border-gray-700 shadow shadow-green-700 p-4 flex flex-col gap-2">
                <span className="text-lg font-bold text-gray-100">Last Export Bonus</span>
                <span className="text-gray-400 text-sm">{formatted}</span>
                <label className="flex flex-col gap-1">
                    <span className="text-gray-400 text-xs">Timestamp (ms)</span>
                    <input
                        className="bg-transparent rounded border border-gray-600 px-2 py-1 outline-none focus:border-green-700"
                        type="number"
                        value={raw ?? 0}
                        onChange={(e) => setTs(e.currentTarget.value)}
                    />
                </label>
                <div className="flex gap-2 mt-1">
                    <button
                        className="px-3 py-1 rounded bg-gray-800 hover:bg-green-900 text-gray-300 hover:text-green-300 transition-colors text-sm"
                        onClick={() => setTs("0")}
                    >
                        Reset Cooldown
                    </button>
                    <button
                        className="px-3 py-1 rounded bg-gray-800 hover:bg-green-900 text-gray-300 hover:text-green-300 transition-colors text-sm"
                        onClick={() => setTs(String(Date.now()))}
                    >
                        Set to Now
                    </button>
                </div>
            </div>
        </div>
    );
});

const RawJsonView = observer(function RawJsonView({ tab }: { tab: Bitburner.SaveDataKey }) {
    const ctx = useContext(FileContext);
    const raw = (ctx.save?.data as any)?.[tab];
    if (raw === null || raw === undefined || (typeof raw === "object" && Object.keys(raw).length === 0)) {
        return <span className="text-gray-500">No data for this section (may not apply to this save).</span>;
    }
    return (
        <pre className="text-xs text-gray-400 overflow-auto max-h-[60vh] bg-gray-900 rounded p-4">
            {JSON.stringify(raw, null, 2)}
        </pre>
    );
});