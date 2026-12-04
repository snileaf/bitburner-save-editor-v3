import { Buffer } from "buffer";
import { Bitburner } from "bitburner.types";
import { makeAutoObservable } from "mobx";

export type BonusTimeTargetId =
    | "gang"
    | "gangTerritory"
    | "corporation"
    | "bladeburner"
    | "stanek"
    | "stockMarket"
    | "go"
    | "darknet"
    | `sleeve:${number}`;

export interface BonusTimeEntry {
    id: BonusTimeTargetId;
    label: string;
    category: "Core Subsystems" | "Sleeves";
    available: boolean;
    cycles: number;
    note?: string;
}

const DEFAULT_SLEEVE_MULTS: Record<string, number> = {
    hacking_chance: 1,
    hacking_speed: 1,
    hacking_money: 1,
    hacking_grow: 1,
    hacking: 1,
    hacking_exp: 1,
    strength: 1,
    strength_exp: 1,
    defense: 1,
    defense_exp: 1,
    dexterity: 1,
    dexterity_exp: 1,
    agility: 1,
    agility_exp: 1,
    charisma: 1,
    charisma_exp: 1,
    hacknet_node_money: 1,
    hacknet_node_purchase_cost: 1,
    hacknet_node_ram_cost: 1,
    hacknet_node_core_cost: 1,
    hacknet_node_level_cost: 1,
    company_rep: 1,
    faction_rep: 1,
    work_money: 1,
    crime_success: 1,
    crime_money: 1,
    dnet_money: 1,
    bladeburner_max_stamina: 1,
    bladeburner_stamina_gain: 1,
    bladeburner_analysis: 1,
    bladeburner_success_chance: 1,
};

export class FileStore {
    _file: File;
    save: Bitburner.SaveData;
    error: string | null = null;

    constructor() {
        makeAutoObservable(this);

        // @ts-ignore
        window.store = this;
    }

    get file() {
        return this._file;
    }

    get ready() {
        return !!this.save;
    }

    // ==================== PLAYER ====================

    get player() {
        return {
            data: this.save.data.PlayerSave.data,
            updatePlayer: this.updatePlayer,
        };
    }

    updatePlayer = (updates: Partial<Bitburner.PlayerSaveObject["data"]>) => {
        const p = this.save.data.PlayerSave.data;
        Object.assign(p, updates);

        // Keep Bitburner v3 persistentIntelligenceData synced when exp.intelligence changes
        if (updates.exp && typeof updates.exp.intelligence === "number") {
            if (!p.persistentIntelligenceData) {
                p.persistentIntelligenceData = { exp: updates.exp.intelligence };
            } else {
                p.persistentIntelligenceData.exp = updates.exp.intelligence;
            }
        }
    };

    get homePrograms(): string[] {
        const home = (this.save?.data?.AllServersSave as Record<string, any>)?.home;
        return Array.isArray(home?.data?.programs) ? home.data.programs : [];
    }

    toggleHomeProgram = (program: string) => {
        const home = (this.save?.data?.AllServersSave as Record<string, any>)?.home;
        if (!home?.data) return;
        if (!Array.isArray(home.data.programs)) home.data.programs = [];
        const idx = home.data.programs.indexOf(program);
        if (idx >= 0) home.data.programs.splice(idx, 1);
        else home.data.programs.push(program);
    };

    // ==================== BONUS TIME HUB ====================

    get bonusTimeEntries(): BonusTimeEntry[] {
        if (!this.save) return [];
        const p = this.save.data.PlayerSave.data;
        const d = this.save.data;

        const entries: BonusTimeEntry[] = [
            {
                id: "gang",
                label: "Gang (Tasks & Training)",
                category: "Core Subsystems",
                available: !!p.gang?.data,
                cycles: p.gang?.data?.storedCycles ?? 0,
                note: p.gang?.data ? `Faction: ${p.gang.data.facName}` : "No active gang",
            },
            {
                id: "gangTerritory",
                label: "Gang (Territory Warfare)",
                category: "Core Subsystems",
                available: !!p.gang?.data,
                cycles: p.gang?.data?.storedTerritoryAndPowerCycles ?? 0,
                note: p.gang?.data ? "Speeds up territory power ticks" : "No active gang",
            },
            {
                id: "corporation",
                label: "Corporation",
                category: "Core Subsystems",
                available: !!p.corporation?.data,
                cycles: p.corporation?.data?.storedCycles ?? 0,
                note: p.corporation?.data ? String(p.corporation.data.name ?? "Active") : "No active corporation",
            },
            {
                id: "bladeburner",
                label: "Bladeburner",
                category: "Core Subsystems",
                available: !!p.bladeburner?.data,
                cycles: p.bladeburner?.data?.storedCycles ?? 0,
                note: p.bladeburner?.data ? `Rank ${Math.floor(p.bladeburner.data.rank ?? 0)}` : "Bladeburner not joined",
            },
            {
                id: "stanek",
                label: "Stanek's Gift",
                category: "Core Subsystems",
                available: !!d.StaneksGiftSave?.data,
                cycles: d.StaneksGiftSave?.data?.storedCycles ?? 0,
                note: d.StaneksGiftSave?.data ? "Bonus charging cycles" : "Not present in save",
            },
            {
                id: "stockMarket",
                label: "Stock Market",
                category: "Core Subsystems",
                available: !!d.StockMarketSave && typeof d.StockMarketSave === "object",
                cycles: (d.StockMarketSave as any)?.storedCycles ?? 0,
                note: "Accelerates stock ticks",
            },
            {
                id: "go",
                label: "IPvGO",
                category: "Core Subsystems",
                available: !!d.GoSave && typeof d.GoSave === "object",
                cycles: (d.GoSave as any)?.storedCycles ?? 0,
                note: "Speeds up IPvGO move cooldowns",
            },
            {
                id: "darknet",
                label: "Darknet (v3)",
                category: "Core Subsystems",
                available: !!d.DarknetSave && typeof d.DarknetSave === "object",
                cycles: (d.DarknetSave as any)?.storedCycles ?? 0,
                note: d.DarknetSave ? "Bitburner v3 Darknet cycles" : "Not present in save",
            },
        ];

        const sleeves = Array.isArray(p.sleeves) ? p.sleeves : [];
        sleeves.forEach((s, idx) => {
            entries.push({
                id: `sleeve:${idx}`,
                label: `Sleeve #${idx}`,
                category: "Sleeves",
                available: !!s?.data,
                cycles: s?.data?.storedCycles ?? 0,
                note: `Shock: ${(s?.data?.shock ?? 0).toFixed(1)}% | Sync: ${(s?.data?.sync ?? 0).toFixed(1)}%`,
            });
        });

        return entries;
    }

    setBonusCycles = (id: BonusTimeTargetId, cycles: number) => {
        if (!this.save) return;
        const safe = Math.max(0, Math.floor(Number.isFinite(cycles) ? cycles : 0));
        const p = this.save.data.PlayerSave.data;
        const d = this.save.data;

        if (id.startsWith("sleeve:")) {
            const idx = Number(id.slice("sleeve:".length));
            if (p.sleeves?.[idx]?.data) {
                p.sleeves[idx].data.storedCycles = safe;
            }
            return;
        }

        switch (id) {
            case "gang":
                if (p.gang?.data) p.gang.data.storedCycles = safe;
                break;
            case "gangTerritory":
                if (p.gang?.data) p.gang.data.storedTerritoryAndPowerCycles = safe;
                break;
            case "corporation":
                if (p.corporation?.data) p.corporation.data.storedCycles = safe;
                break;
            case "bladeburner":
                if (p.bladeburner?.data) p.bladeburner.data.storedCycles = safe;
                break;
            case "stanek":
                if (d.StaneksGiftSave?.data) d.StaneksGiftSave.data.storedCycles = safe;
                break;
            case "stockMarket":
                if (d.StockMarketSave && typeof d.StockMarketSave === "object") {
                    (d.StockMarketSave as any).storedCycles = safe;
                }
                break;
            case "go":
                if (d.GoSave && typeof d.GoSave === "object") {
                    (d.GoSave as any).storedCycles = safe;
                }
                break;
            case "darknet":
                if (d.DarknetSave && typeof d.DarknetSave === "object") {
                    (d.DarknetSave as any).storedCycles = safe;
                }
                break;
        }
    };

    addBonusCycles = (id: BonusTimeTargetId, deltaCycles: number) => {
        const entry = this.bonusTimeEntries.find((e) => e.id === id);
        if (!entry || !entry.available) return;
        this.setBonusCycles(id, Math.max(0, entry.cycles + deltaCycles));
    };

    setAllAvailableBonusCycles = (cycles: number, category?: BonusTimeEntry["category"]) => {
        for (const entry of this.bonusTimeEntries) {
            if (!entry.available) continue;
            if (category && entry.category !== category) continue;
            this.setBonusCycles(entry.id, cycles);
        }
    };

    addAllAvailableBonusCycles = (deltaCycles: number, category?: BonusTimeEntry["category"]) => {
        for (const entry of this.bonusTimeEntries) {
            if (!entry.available) continue;
            if (category && entry.category !== category) continue;
            this.setBonusCycles(entry.id, Math.max(0, entry.cycles + deltaCycles));
        }
    };

    // ==================== BITNODE & SOURCE FILES ====================

    get sourceFilesMap(): Map<number, number> {
        const map = new Map<number, number>();
        const sf = this.save?.data?.PlayerSave?.data?.sourceFiles;
        if (!sf) return map;

        if (Array.isArray(sf)) {
            for (const item of sf) {
                if (item && typeof item.n === "number") map.set(item.n, item.lvl);
            }
        } else if (sf.ctor === "JSONMap" && Array.isArray(sf.data)) {
            for (const [n, lvl] of sf.data) {
                map.set(Number(n), Number(lvl));
            }
        }
        return map;
    }

    setSourceFileLevel = (bn: number, level: number) => {
        const p = this.save.data.PlayerSave.data;
        const cleanLevel = Math.max(0, Math.floor(level));

        if (Array.isArray(p.sourceFiles)) {
            const filtered = p.sourceFiles.filter((s) => s.n !== bn);
            if (cleanLevel > 0) filtered.push({ n: bn, lvl: cleanLevel });
            p.sourceFiles = filtered.sort((a, b) => a.n - b.n);
            return;
        }

        if (!p.sourceFiles || p.sourceFiles.ctor !== "JSONMap") {
            p.sourceFiles = { ctor: "JSONMap", data: [] };
        }
        const entries = p.sourceFiles.data.filter(([n]) => Number(n) !== bn);
        if (cleanLevel > 0) entries.push([bn, cleanLevel]);
        entries.sort((a, b) => Number(a[0]) - Number(b[0]));
        p.sourceFiles.data = entries;
    };

    get bitNodeOptions(): Bitburner.BitNodeOptions {
        const p = this.save.data.PlayerSave.data;
        if (!p.bitNodeOptions) {
            p.bitNodeOptions = {
                sourceFileOverrides: { ctor: "JSONMap", data: [] },
                restrictHomePCUpgrade: false,
                disableGang: false,
                disableCorporation: false,
                disableBladeburner: false,
                disable4SData: false,
                disableHacknetServer: false,
                disableSleeveExpAndAugmentation: false,
            };
        }
        return p.bitNodeOptions;
    }

    updateBitNodeOptions = (updates: Partial<Bitburner.BitNodeOptions>) => {
        const opts = this.bitNodeOptions;
        Object.assign(opts, updates);
    };

    setSourceFileOverride = (bn: number, level: number | null) => {
        const opts = this.bitNodeOptions;
        if (!opts.sourceFileOverrides || opts.sourceFileOverrides.ctor !== "JSONMap") {
            opts.sourceFileOverrides = { ctor: "JSONMap", data: [] };
        }
        const entries = opts.sourceFileOverrides.data.filter(([n]) => Number(n) !== bn);
        if (level !== null && Number.isFinite(level)) {
            entries.push([bn, Math.max(0, Math.floor(level))]);
        }
        entries.sort((a, b) => Number(a[0]) - Number(b[0]));
        opts.sourceFileOverrides.data = entries;
    };

    // ==================== SLEEVES ====================

    get sleeves(): Bitburner.SleeveSaveObject[] {
        const list = this.save?.data?.PlayerSave?.data?.sleeves;
        return Array.isArray(list) ? list : [];
    }

    updateSleeve = (index: number, updates: Partial<Bitburner.SleeveSaveObject["data"]>) => {
        const s = this.sleeves[index];
        if (!s?.data) return;
        Object.assign(s.data, updates);
    };

    updateSleeveSkill = (index: number, stat: Bitburner.PlayerStat, level: number, exp?: number) => {
        const s = this.sleeves[index];
        if (!s?.data) return;
        s.data.skills[stat] = Math.max(1, Math.floor(level));
        if (exp !== undefined && Number.isFinite(exp)) {
            s.data.exp[stat] = Math.max(0, exp);
            if (stat === "intelligence") {
                s.data.persistentIntelligenceData = { exp: Math.max(0, exp) };
            }
        }
    };

    updateAllSleeves = (updater: (data: Bitburner.SleeveSaveObject["data"], index: number) => void) => {
        this.sleeves.forEach((s, idx) => {
            if (s?.data) updater(s.data, idx);
        });
    };

    addSleeve = () => {
        const p = this.save.data.PlayerSave.data;
        if (!Array.isArray(p.sleeves)) p.sleeves = [];
        if (p.sleeves.length >= 8) return;
        p.sleeves.push({
            ctor: "Sleeve",
            data: {
                hp: { current: 10, max: 10 },
                skills: {
                    hacking: 1,
                    strength: 1,
                    defense: 1,
                    dexterity: 1,
                    agility: 1,
                    charisma: 1,
                    intelligence: 1,
                },
                exp: {
                    hacking: 0,
                    strength: 0,
                    defense: 0,
                    dexterity: 0,
                    agility: 0,
                    charisma: 0,
                    intelligence: 0,
                },
                persistentIntelligenceData: { exp: 0 },
                mults: { ...DEFAULT_SLEEVE_MULTS },
                augmentations: [],
                queuedAugmentations: [],
                city: Bitburner.CityName.Sector12,
                currentWork: null,
                memory: 100,
                shock: 0,
                storedCycles: 0,
                sync: 100,
            },
        });
    };

    removeSleeve = (index: number) => {
        const p = this.save.data.PlayerSave.data;
        if (!Array.isArray(p.sleeves)) return;
        if (index < 0 || index >= p.sleeves.length) return;
        p.sleeves.splice(index, 1);
    };

    toggleSleeveAugmentation = (index: number, augName: string) => {
        const s = this.sleeves[index];
        if (!s?.data) return;
        if (!Array.isArray(s.data.augmentations)) s.data.augmentations = [];
        const idx = s.data.augmentations.findIndex((a) => a.name === augName);
        if (idx >= 0) s.data.augmentations.splice(idx, 1);
        else s.data.augmentations.push({ name: augName, level: 1 });
    };

    // ==================== ACHIEVEMENTS & EXPLOITS ====================

    get achievements(): Bitburner.AchievementRecord[] {
        const list = this.save?.data?.PlayerSave?.data?.achievements;
        return Array.isArray(list) ? list : [];
    }

    toggleAchievement = (id: string) => {
        const p = this.save.data.PlayerSave.data;
        const current = Array.isArray(p.achievements) ? p.achievements : [];
        const exists = current.some((a) => a.ID === id);
        p.achievements = exists
            ? current.filter((a) => a.ID !== id)
            : [...current, { ID: id, unlockedOn: Date.now() }];
    };

    setAchievements = (ids: string[]) => {
        const p = this.save.data.PlayerSave.data;
        const existing = new Map((p.achievements ?? []).map((a) => [a.ID, a.unlockedOn]));
        const now = Date.now();
        p.achievements = ids.map((ID) => ({
            ID,
            unlockedOn: existing.get(ID) ?? now,
        }));
    };

    get exploits(): string[] {
        const list = this.save?.data?.PlayerSave?.data?.exploits;
        return Array.isArray(list) ? (list as string[]) : [];
    }

    toggleExploit = (exploit: string) => {
        const p = this.save.data.PlayerSave.data;
        if (!Array.isArray(p.exploits)) p.exploits = [];
        const idx = p.exploits.indexOf(exploit);
        if (idx >= 0) p.exploits.splice(idx, 1);
        else p.exploits.push(exploit);
    };

    setExploits = (exploits: string[]) => {
        this.save.data.PlayerSave.data.exploits = Array.from(new Set(exploits));
    };

    // ==================== HACKNET & HASHES ====================

    get hashManager() {
        const hm = this.save?.data?.PlayerSave?.data?.hashManager;
        if (!hm?.data) return null;
        return {
            data: hm.data,
            updateHashManager: this.updateHashManager,
            updateHashUpgrade: this.updateHashUpgrade,
        };
    }

    updateHashManager = (updates: Partial<Bitburner.HashManagerSaveObject["data"]>) => {
        const hm = this.save.data.PlayerSave.data.hashManager;
        if (!hm?.data) return;
        Object.assign(hm.data, updates);
    };

    updateHashUpgrade = (upgradeName: string, level: number) => {
        const hm = this.save.data.PlayerSave.data.hashManager;
        if (!hm?.data) return;
        if (!hm.data.upgrades) hm.data.upgrades = {};
        hm.data.upgrades[upgradeName] = Math.max(0, Math.floor(level));
    };

    get hacknetServers(): [string, Bitburner.HacknetServerSaveObject][] {
        const all = (this.save?.data?.AllServersSave ?? {}) as Record<string, any>;
        return Object.entries(all)
            .filter(([, s]) => s?.ctor === "HacknetServer" && s?.data)
            .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })) as [
                string,
                Bitburner.HacknetServerSaveObject
            ][];
    }

    get hacknetNodes(): Bitburner.HacknetNodeSaveObject[] {
        const nodes = this.save?.data?.PlayerSave?.data?.hacknetNodes;
        if (!Array.isArray(nodes)) return [];
        return nodes.filter((n): n is Bitburner.HacknetNodeSaveObject => typeof n === "object" && n !== null && "data" in n);
    }

    updateHacknetNode = (index: number, updates: Partial<Bitburner.HacknetNodeSaveObject["data"]>) => {
        const nodes = this.hacknetNodes;
        if (nodes[index]?.data) Object.assign(nodes[index].data, updates);
    };

    // ==================== BLADEBURNER ====================

    get bladeburner() {
        const bb = this.save?.data?.PlayerSave?.data?.bladeburner;
        if (!bb?.data) return null;
        return {
            data: bb.data,
            updateBladeburner: this.updateBladeburner,
            updateBladeburnerSkill: this.updateBladeburnerSkill,
            updateBladeburnerCity: this.updateBladeburnerCity,
            updateBladeburnerAction: this.updateBladeburnerAction,
        };
    }

    updateBladeburner = (updates: Partial<Bitburner.BladeburnerSaveObject["data"]>) => {
        const bb = this.save.data.PlayerSave.data.bladeburner;
        if (!bb?.data) return;
        Object.assign(bb.data, updates);
    };

    updateBladeburnerSkill = (skillName: string, level: number) => {
        const bb = this.save.data.PlayerSave.data.bladeburner;
        if (!bb?.data?.skills) return;
        bb.data.skills[skillName] = Math.max(0, Math.floor(level));
    };

    updateBladeburnerCity = (cityName: string, updates: Partial<Bitburner.BladeburnerCityData>) => {
        const bb = this.save.data.PlayerSave.data.bladeburner;
        const city = bb?.data?.cities?.[cityName];
        if (!city) return;
        if (city.data) Object.assign(city.data, updates);
        else Object.assign(city, updates);
    };

    updateBladeburnerAction = (
        group: "contracts" | "operations" | "blackops",
        name: string,
        updates: { count?: number; level?: number; autoLevel?: boolean }
    ) => {
        const bb = this.save.data.PlayerSave.data.bladeburner;
        const entry = bb?.data?.[group]?.[name];
        if (!entry) return;
        Object.assign(entry, updates);
    };

    // ==================== DARKNET & INFILTRATIONS ====================

    get darknet() {
        const dn = this.save?.data?.DarknetSave;
        if (!dn) return null;
        return {
            data: dn,
            updateDarknet: this.updateDarknet,
        };
    }

    updateDarknet = (updates: Partial<Bitburner.DarknetSaveData>) => {
        if (!this.save.data.DarknetSave) return;
        Object.assign(this.save.data.DarknetSave, updates);
    };

    get darknetServers(): [string, Bitburner.DarknetServerSaveObject][] {
        const all = (this.save?.data?.AllServersSave ?? {}) as Record<string, any>;
        return Object.entries(all)
            .filter(([, s]) => s?.ctor === "DarknetServer" && s?.data)
            .sort(([, a], [, b]) => (a.data.depth ?? 0) - (b.data.depth ?? 0) || a.data.hostname.localeCompare(b.data.hostname)) as [
                string,
                Bitburner.DarknetServerSaveObject
            ][];
    }

    // ==================== CORPORATION ====================

    get corporation() {
        if (!this.save) return null;
        const corp = (this.save.data.PlayerSave.data as any)?.corporation;
        if (!corp) return null;
        return {
            data: corp.data as Record<string, any>,
            updateCorporation: this.updateCorporation,
            updateCorporationUpgrade: this.updateCorporationUpgrade,
            toggleCorporationUnlock: this.toggleCorporationUnlock,
            updateCorporationDivision: this.updateCorporationDivision,
        };
    }

    updateCorporation = (updates: Record<string, unknown>) => {
        const corp = (this.save.data.PlayerSave.data as any).corporation;
        Object.assign(corp.data, updates);
    };

    updateCorporationUpgrade = (upgradeName: string, level: number) => {
        const corp = (this.save.data.PlayerSave.data as any).corporation;
        corp.data.upgrades[upgradeName].level = level;
    };

    toggleCorporationUnlock = (unlockName: string) => {
        const corp = (this.save.data.PlayerSave.data as any).corporation;
        const unlocks: string[] = corp.data.unlocks.data;
        const idx = unlocks.indexOf(unlockName);
        if (idx >= 0) unlocks.splice(idx, 1);
        else unlocks.push(unlockName);
    };

    updateCorporationDivision = (divisionName: string, updates: Record<string, unknown>) => {
        const corp = (this.save.data.PlayerSave.data as any).corporation;
        const pairs: [string, any][] = corp.data.divisions.data;
        const div = pairs.find(([n]) => n === divisionName);
        if (div) Object.assign(div[1].data, updates);
    };

    // ==================== FACTIONS ====================

    get factions() {
        const joinedSet = new Set(this.save.data.PlayerSave.data.factions ?? []);
        const invitedSet = new Set(this.save.data.PlayerSave.data.factionInvitations ?? []);

        const knownNames = new Set([
            ...Object.keys(this.save.data.FactionsSave),
            ...joinedSet,
            ...invitedSet,
        ]);

        const raw = this.save.data.FactionsSave as Record<string, Bitburner.FactionsSaveObject>;

        const data: [string, Bitburner.FactionView][] = Array.from(knownNames)
            .map((name): [string, Bitburner.FactionView] => {
                const f = raw[name] ?? {};
                return [
                    name,
                    {
                        name,
                        playerReputation: f.playerReputation ?? 0,
                        favor: f.favor ?? 0,
                        discovery: f.discovery ?? "unknown",
                        isMember: joinedSet.has(name),
                        alreadyInvited: invitedSet.has(name) || joinedSet.has(name),
                    },
                ];
            })
            .sort((a, b) => b[1].playerReputation - a[1].playerReputation);

        return {
            data,
            updateFaction: this.updateFaction,
        };
    }

    updateFaction = (faction: string, updates: Partial<Bitburner.FactionView>) => {
        const raw = this.save.data.FactionsSave as Record<string, Bitburner.FactionsSaveObject>;
        if (!raw[faction]) raw[faction] = {};

        if (updates.playerReputation !== undefined) raw[faction].playerReputation = updates.playerReputation;
        if (updates.favor !== undefined) raw[faction].favor = updates.favor;
        if (updates.discovery !== undefined) raw[faction].discovery = updates.discovery;

        if (updates.isMember !== undefined) {
            if (updates.isMember) {
                this.updatePlayer({ factions: Array.from(new Set([...this.player.data.factions, faction])) });
            } else {
                this.updatePlayer({ factions: this.player.data.factions.filter((f) => f !== faction) });
            }
        }
        if (updates.alreadyInvited !== undefined) {
            if (updates.alreadyInvited && !(updates.isMember ?? false)) {
                this.updatePlayer({
                    factionInvitations: Array.from(new Set([...this.player.data.factionInvitations, faction])),
                });
            } else {
                this.updatePlayer({ factionInvitations: this.player.data.factionInvitations.filter((f) => f !== faction) });
            }
        }
    };

    // ==================== SERVERS, COMPANIES, STOCKS, SETTINGS ====================

    get servers() {
        return {
            data: Object.entries(this.save.data.AllServersSave as Record<string, any>)
                .filter(([, s]) => typeof s === "object" && s !== null && "ctor" in s && "data" in s)
                .sort(([a], [b]) => a.localeCompare(b)),
            updateServer: this.updateServer,
        };
    }

    updateServer = (hostname: string, updates: Record<string, unknown>) => {
        Object.assign((this.save.data.AllServersSave as Record<string, any>)[hostname].data, updates);
    };

    get companies() {
        return {
            data: Object.entries(this.save.data.CompaniesSave as Record<string, Bitburner.CompanySaveObject>)
                .filter(([, c]) => typeof c === "object" && c !== null)
                .sort(([a], [b]) => a.localeCompare(b)),
            updateCompany: this.updateCompany,
        };
    }

    updateCompany = (name: string, updates: Bitburner.CompanySaveObject) => {
        const raw = this.save.data.CompaniesSave as Record<string, Bitburner.CompanySaveObject>;
        if (!raw[name]) raw[name] = {};
        Object.assign(raw[name], updates);
    };

    get stocks() {
        return {
            data: Object.entries(this.save.data.StockMarketSave as Record<string, any>).sort(([a], [b]) =>
                a.localeCompare(b)
            ),
            updateStock: this.updateStock,
        };
    }

    updateStock = (symbol: string, updates: Record<string, unknown>) => {
        Object.assign((this.save.data.StockMarketSave as Record<string, any>)[symbol].data, updates);
    };

    get settings() {
        return {
            data: this.save.data.SettingsSave as unknown as Record<string, unknown>,
            updateSetting: this.updateSetting,
        };
    }

    updateSetting = (key: string, value: unknown) => {
        (this.save.data.SettingsSave as any)[key] = value;
    };

    // ==================== FILE I/O ====================

    _isBase64Format = false;
    _isGzFormat = false;

    clearFile = () => {
        this._file = undefined;
        this.save = undefined;
        this.error = null;
        this._isBase64Format = false;
        this._isGzFormat = false;
    };

    uploadFile = async (file: File) => {
        this.clearFile();
        this._file = file;
        try {
            await this.processFile();
        } catch (e) {
            this.error = e instanceof Error ? e.message : String(e);
        }
    };

    processFile = async () => {
        const buffer = await this.file.arrayBuffer();
        const bytes = new Uint8Array(buffer);

        let text: string;
        if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
            this._isGzFormat = true;
            const stream = new DecompressionStream("gzip");
            const response = new Response(new Blob([bytes]).stream().pipeThrough(stream));
            text = await response.text();
        } else {
            this._isGzFormat = false;
            text = new TextDecoder().decode(bytes);
        }

        let rawData: Bitburner.RawSaveData;
        const trimmed = text.trim();
        if (trimmed.startsWith("{")) {
            rawData = JSON.parse(trimmed);
            this._isBase64Format = false;
        } else {
            rawData = JSON.parse(Buffer.from(trimmed, "base64").toString());
            this._isBase64Format = true;
        }

        if (rawData.ctor !== "BitburnerSaveObject") {
            throw new Error("Invalid save file");
        }

        const data: any = {};

        for (const key of Object.keys(rawData.data)) {
            const val = rawData.data[key];
            if (!val) {
                data[key] = null;
            } else {
                try {
                    data[key] = JSON.parse(val as string);
                } catch {
                    data[key] = val;
                }
            }
        }

        this.setSaveData({
            ctor: Bitburner.Ctor.BitburnerSaveObject,
            data,
        });

        if (!Array.isArray(this.save.data.PlayerSave.data.exploits)) {
            this.save.data.PlayerSave.data.exploits = [];
        }
        if (!this.save.data.PlayerSave.data.exploits.includes(Bitburner.Exploit.EditSaveFile)) {
            console.info("Applying EditSaveFile exploit!");
            this.save.data.PlayerSave.data.exploits.push(Bitburner.Exploit.EditSaveFile);
        }

        console.info("File processed...");
    };

    downloadFile = async () => {
        const rawData: Partial<Bitburner.RawSaveData> = {
            ctor: Bitburner.Ctor.BitburnerSaveObject,
        };

        const data: any = {};

        const saveData = this.save.data as Record<string, unknown>;
        Object.keys(saveData).forEach((key) => {
            if (saveData[key] === null || saveData[key] === undefined) {
                data[key] = "";
            } else {
                data[key] = JSON.stringify(saveData[key]);
            }
        });

        rawData.data = data;

        let outputData: string;
        if (this._isBase64Format) {
            outputData = Buffer.from(JSON.stringify(rawData)).toString("base64");
        } else {
            outputData = JSON.stringify(rawData);
        }

        let blob: Blob;
        if (this._isGzFormat) {
            const stream = new CompressionStream("gzip");
            const response = new Response(new Blob([outputData]).stream().pipeThrough(stream));
            blob = await response.blob();
        } else {
            blob = new Blob([outputData], { type: "application/json" });
        }

        const blobUrl = window.URL.createObjectURL(blob);

        const downloadLink = document.createElement("a");
        downloadLink.style.display = "none";
        downloadLink.href = blobUrl;
        const match = this.file.name.match(/itburnerSave_(?<ts>\d+)_BN\d+(?<iter>x\d+)?(?:-H4CKeD)*?(?:\.json|\.json\.gz|\.gz)/);
        const currentBn = this.save?.data?.PlayerSave?.data?.bitNodeN ?? 1;
        const iter = match?.groups?.iter ?? "x1";
        const bn = `BN${currentBn}${iter}`;
        const ext = this._isGzFormat ? ".json.gz" : ".json";

        downloadLink.download = `bitburnerSave_${Math.floor(Date.now() / 1000)}_${bn}-H4CKeD${ext}`;

        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();

        window.URL.revokeObjectURL(blobUrl);
    };

    setSaveData = (save: typeof this.save) => {
        this.save = save;
    };
}

export default new FileStore();