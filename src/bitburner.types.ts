export namespace Bitburner {
    export enum SaveDataKey {
        PlayerSave = "PlayerSave",
        FactionsSave = "FactionsSave",
        AllServersSave = "AllServersSave",
        CompaniesSave = "CompaniesSave",
        AliasesSave = "AliasesSave",
        GlobalAliasesSave = "GlobalAliasesSave",
        StockMarketSave = "StockMarketSave",
        SettingsSave = "SettingsSave",
        VersionSave = "VersionSave",
        AllGangsSave = "AllGangsSave",
        LastExportBonus = "LastExportBonus",
        StaneksGiftSave = "StaneksGiftSave",
        GoSave = "GoSave",
        DarknetSave = "DarknetSave",
        InfiltrationsSave = "InfiltrationsSave",
    }

    export const enum Ctor {
        BitburnerSaveObject = "BitburnerSaveObject",
        Bladeburner = "Bladeburner",
        CodingContract = "CodingContract",
        Company = "Company",
        Corporation = "Corporation",
        DarknetServer = "DarknetServer",
        Faction = "Faction",
        Gang = "Gang",
        GangMember = "GangMember",
        HacknetNode = "HacknetNode",
        HacknetServer = "HacknetServer",
        HashManager = "HashManager",
        JSONMap = "JSONMap",
        JSONSet = "JSONSet",
        Message = "Message",
        MoneySourceTracker = "MoneySourceTracker",
        PlayerObject = "PlayerObject",
        RunningScript = "RunningScript",
        Script = "Script",
        Server = "Server",
        Sleeve = "Sleeve",
        StaneksGift = "StaneksGift",
    }

    export interface JSONMap<K, V> {
        ctor: "JSONMap";
        data: [K, V][];
    }

    export interface JSONSet<T> {
        ctor: "JSONSet";
        data: T[];
    }

    export interface RawSaveData extends SaveObject<Ctor.BitburnerSaveObject> {
        ctor: Ctor.BitburnerSaveObject;
        data: Record<string, string>;
    }

    export interface SaveObject<T extends string> {
        ctor: T;
        data: {};
    }

    export interface SaveData extends SaveObject<Ctor.BitburnerSaveObject> {
        ctor: Ctor.BitburnerSaveObject;
        data: {
            [SaveDataKey.AliasesSave]: Record<string, string>;
            [SaveDataKey.AllGangsSave]: AllGangsSaveData;
            [SaveDataKey.AllServersSave]: Record<string, AnyServerSaveObject>;
            [SaveDataKey.CompaniesSave]: Record<string, CompanySaveObject>;
            [SaveDataKey.FactionsSave]: Record<string, FactionsSaveObject>;
            [SaveDataKey.GlobalAliasesSave]: Record<string, string>;
            [SaveDataKey.GoSave]: GoSaveData | null;
            [SaveDataKey.LastExportBonus]: number;
            [SaveDataKey.PlayerSave]: PlayerSaveObject;
            [SaveDataKey.SettingsSave]: SettingsSaveData;
            [SaveDataKey.StaneksGiftSave]: StaneksGiftSaveObject | null;
            [SaveDataKey.StockMarketSave]: StockMarketSaveData | null;
            [SaveDataKey.VersionSave]: number;
            [SaveDataKey.DarknetSave]?: DarknetSaveData | null;
            [SaveDataKey.InfiltrationsSave]?: InfiltrationsSaveData | null;
            [key: string]: unknown;
        };
    }

    export interface DarknetSaveData {
        storedCycles: number;
        hasUsedHeartbleed: boolean;
        [key: string]: unknown;
    }

    export interface InfiltrationsSaveData {
        lastChangeTimestamp: number;
        floors: number;
        [key: string]: unknown;
    }

    export interface GoOpponentStats {
        rep?: number;
        highestWinStreak?: number;
        losses?: number;
        nodes?: number;
        wins?: number;
        oldWinStreak?: number;
        winStreak?: number;
        nodePower?: number;
    }

    export interface GoSaveData {
        previousGame?: Record<string, unknown> | null;
        currentGame?: Record<string, unknown> | null;
        stats?: Record<string, GoOpponentStats>;
        storedCycles?: number;
        moveOrCheatViaApi?: boolean;
        [key: string]: unknown;
    }

    export interface ServerSaveObject extends SaveObject<Ctor.Server> {
        data: {
            backdoorInstalled: boolean;
            baseDifficulty: number;
            contracts: CodingContractSaveObject[];
            cpuCores: number;
            ftpPortOpen: boolean;
            hackDifficulty: number;
            hasAdminRights: boolean;
            hostname: string;
            httpPortOpen: boolean;
            ip: string;
            isConnectedTo: boolean;
            maxRam: number;
            messages: string[];
            minDifficulty: number;
            moneyAvailable: number;
            moneyMax: number;
            numOpenPortsRequired: number;
            openPortCount: number;
            organizationName: string;
            programs: string[];
            purchasedByPlayer: boolean;
            ramUsed?: number;
            requiredHackingSkill: number;
            runningScripts: unknown[];
            scripts: ScriptSaveObject[] | JSONMap<string, ScriptSaveObject>;
            serverGrowth: number;
            serversOnNetwork: string[];
            smtpPortOpen: boolean;
            sqlPortOpen: boolean;
            sshPortOpen: boolean;
            textFiles: string[] | JSONMap<string, unknown>;
        };
    }

    export interface HacknetServerSaveObject extends SaveObject<Ctor.HacknetServer> {
        data: {
            contracts: CodingContractSaveObject[];
            cpuCores: number;
            ftpPortOpen: boolean;
            hasAdminRights: boolean;
            hostname: string;
            httpPortOpen: boolean;
            ip: string;
            isConnectedTo: boolean;
            maxRam: number;
            messages: string[];
            organizationName: string;
            programs: string[];
            purchasedByPlayer: boolean;
            scripts: JSONMap<string, ScriptSaveObject>;
            serversOnNetwork: string[];
            smtpPortOpen: boolean;
            sqlPortOpen: boolean;
            sshPortOpen: boolean;
            textFiles: JSONMap<string, unknown>;
            runningScripts: unknown[];
            cache: number;
            cores: number;
            hashCapacity: number;
            hashRate: number;
            level: number;
            onlineTimeSeconds: number;
            totalHashesGenerated: number;
        };
    }

    export interface DarknetServerSaveObject extends SaveObject<Ctor.DarknetServer> {
        data: {
            contracts: CodingContractSaveObject[];
            cpuCores: number;
            ftpPortOpen: boolean;
            hasAdminRights: boolean;
            hostname: string;
            httpPortOpen: boolean;
            ip: string;
            isConnectedTo: boolean;
            maxRam: number;
            messages: string[];
            organizationName: string;
            programs: string[];
            purchasedByPlayer: boolean;
            backdoorInstalled: boolean;
            scripts: JSONMap<string, ScriptSaveObject>;
            serversOnNetwork: string[];
            smtpPortOpen: boolean;
            sqlPortOpen: boolean;
            sshPortOpen: boolean;
            textFiles: JSONMap<string, unknown>;
            runningScripts: unknown[];
            caches: unknown[];
            password: string;
            modelId: string;
            staticPasswordHint: string;
            passwordHintData: string;
            difficulty: number;
            depth: number;
            leftOffset: number;
            hasStasisLink: boolean;
            blockedRam: number;
            logTrafficInterval: number;
            requiredCharismaSkill: number;
            isStationary: boolean;
        };
    }

    export type AnyServerSaveObject = ServerSaveObject | HacknetServerSaveObject | DarknetServerSaveObject;

    export interface CodingContractSaveObject extends SaveObject<Ctor.CodingContract> {
        data: {
            data?: any;
            state?: any;
            fn: string;
            reward: { name?: string; type: number } | null;
            rewardScaling?: number;
            tries: number;
            type: string;
        };
    }

    /** Bitburner v2.8+ flat company save format */
    export interface CompanySaveObject {
        favor?: number;
        playerReputation?: number;
    }

    /** Bitburner v2.8+ flat faction save format */
    export interface FactionsSaveObject {
        playerReputation?: number;
        favor?: number;
        discovery?: "unknown" | "rumored" | "known";
    }

    /** Merged view used in the editor (combines FactionsSave + PlayerSave) */
    export interface FactionView {
        name: string;
        playerReputation: number;
        favor: number;
        discovery: "unknown" | "rumored" | "known";
        isMember: boolean;
        alreadyInvited: boolean;
    }

    export interface HacknetNodeSaveObject extends SaveObject<Ctor.HacknetNode> {
        data: {
            cores: number;
            level: number;
            moneyGainRatePerSecond: number;
            name: string;
            onlineTimeSeconds: number;
            ram: number;
            totalMoneyGenerated: number;
        };
    }

    export interface HashManagerSaveObject extends SaveObject<Ctor.HashManager> {
        data: {
            capacity: number;
            hashes: number;
            upgrades: Record<string, number>;
        };
    }

    export interface MessageSaveObject extends SaveObject<Ctor.Message> {
        data: {
            filename: string;
            msg: string;
            recvd: boolean;
        };
    }

    export interface MoneySourceSaveObject extends SaveObject<Ctor.MoneySourceTracker> {
        data: {
            [key: string]: number;
            bladeburner: number;
            casino: number;
            class: number;
            codingcontract: number;
            corporation: number;
            crime: number;
            darknet?: number;
            gang: number;
            gang_expenses?: number;
            hacking: number;
            hacknet: number;
            hacknet_expenses: number;
            hospitalization: number;
            infiltration: number;
            sleeves: number;
            stock: number;
            total: number;
            work: number;
            servers: number;
            other: number;
            augmentations: number;
        };
    }

    export interface ScriptSaveObject extends SaveObject<Ctor.Script> {
        data: {
            code: string;
            dependencies?: { filename: string; url: string }[];
            filename: string;
            module?: object | string;
            moduleSequenceNumber?: number;
            ramUsage?: number;
            server: string;
            url?: string;
            metadata?: unknown;
        };
    }

    export interface AllGangsSaveData {
        [gangName: string]: {
            power: number;
            territory: number;
        };
    }

    export interface GangMemberSaveObject {
        ctor: "GangMember";
        data: {
            name: string;
            task: string;
            earnedRespect: number;
            hack: number;
            str: number;
            def: number;
            dex: number;
            agi: number;
            cha: number;
            hack_exp: number;
            str_exp: number;
            def_exp: number;
            dex_exp: number;
            agi_exp: number;
            cha_exp: number;
            hack_mult: number;
            str_mult: number;
            def_mult: number;
            dex_mult: number;
            agi_mult: number;
            cha_mult: number;
            hack_asc_points: number;
            str_asc_points: number;
            def_asc_points: number;
            dex_asc_points: number;
            agi_asc_points: number;
            cha_asc_points: number;
            upgrades: string[];
            augmentations: string[];
        };
    }

    export interface GangSaveObject {
        ctor: "Gang";
        data: {
            facName: string;
            members: GangMemberSaveObject[];
            wanted: number;
            respect: number;
            isHackingGang: boolean;
            respectGainRate: number;
            wantedGainRate: number;
            moneyGainRate: number;
            storedCycles: number;
            storedTerritoryAndPowerCycles: number;
            territoryClashChance: number;
            territoryWarfareEngaged: boolean;
            notifyMemberDeath: boolean;
        };
    }

    export interface SkillLevels {
        hacking: number;
        strength: number;
        defense: number;
        dexterity: number;
        agility: number;
        charisma: number;
        intelligence: number;
    }

    export interface HealthData {
        current: number;
        max: number;
    }

    export interface SleeveSaveObject {
        ctor: "Sleeve";
        data: {
            hp: HealthData;
            skills: SkillLevels;
            exp: SkillLevels;
            persistentIntelligenceData?: { exp: number };
            mults: Record<string, number>;
            augmentations: { level: number; name: string }[];
            queuedAugmentations: { level: number; name: string }[];
            city: CityName | string;
            currentWork: { ctor: string; data: Record<string, unknown> } | null;
            memory: number;
            shock: number;
            storedCycles: number;
            sync: number;
        };
    }

    export interface BladeburnerCityData {
        chaos: number;
        comms: number;
        name: string;
        pop: number;
        popEst: number;
    }

    export interface BladeburnerSaveObject {
        ctor: "Bladeburner";
        data: {
            action: unknown;
            actionTimeCurrent: number;
            actionTimeOverflow: number;
            actionTimeToComplete: number;
            automateAction: unknown;
            blackops: Record<string, { count: number; level?: number }>;
            city: CityName | string;
            cities: Record<string, { ctor?: string; data?: BladeburnerCityData } & Partial<BladeburnerCityData>>;
            consoleLogs?: string[];
            contracts: Record<string, { count: number; level?: number; autoLevel?: boolean }>;
            generalActions?: Record<string, unknown>;
            inBitnode?: boolean;
            maxRank?: number;
            numBlackOpsComplete: number;
            operations: Record<string, { count: number; level?: number; autoLevel?: boolean }>;
            rank: number;
            skillPoints: number;
            skills: Record<string, number>;
            stamina: number;
            maxStamina?: number;
            staminaPenalty?: number;
            storedCycles: number;
            teamSize?: number;
            totalSkillPoints?: number;
            [key: string]: unknown;
        };
    }

    export interface BitNodeOptions {
        sourceFileOverrides: JSONMap<number, number>;
        restrictHomePCUpgrade: boolean;
        disableGang: boolean;
        disableCorporation: boolean;
        disableBladeburner: boolean;
        disable4SData: boolean;
        disableHacknetServer: boolean;
        disableSleeveExpAndAugmentation: boolean;
        intelligenceOverride?: number;
    }

    export interface AchievementRecord {
        ID: string;
        unlockedOn: number;
    }

    export interface StaneksGiftSaveObject extends SaveObject<Ctor.StaneksGift> {
        data: {
            fragments: {
                id: number;
                avgCharge: number;
                numCharge: number;
                rotation: number;
                x: number;
                y: number;
            }[];
            isBonusCharging?: boolean;
            storedCycles: number;
        };
    }

    export interface PlayerSaveObject extends SaveObject<Ctor.PlayerObject> {
        data: {
            augmentations: { level: number; name: string }[];
            bitNodeN: number;
            bitNodeOptions?: BitNodeOptions;
            city: CityName | string;
            companyName?: string;
            corporation: { ctor: string; data: Record<string, any> } | null;
            gang: GangSaveObject | null;
            bladeburner: BladeburnerSaveObject | null;
            currentServer: string;
            currentWork?: { ctor: string; data: Record<string, unknown> } | null;
            factions: string[];
            factionInvitations: string[];
            factionRumors?: JSONSet<string>;
            hacknetNodes: (HacknetNodeSaveObject | string)[];
            has4SData: boolean;
            has4SDataTixApi: boolean;
            hashManager: HashManagerSaveObject;
            hasTixApiAccess: boolean;
            hasWseAccount: boolean;
            hp: HealthData | number;
            jobs: Record<string, string>;
            isWorking?: boolean;
            karma: number;
            numPeopleKilled: number;
            location: LocationName | string;
            max_hp?: number;
            money: number;
            moneySourceA: MoneySourceSaveObject;
            moneySourceB: MoneySourceSaveObject;
            playtimeSinceLastAug: number;
            playtimeSinceLastBitnode: number;
            lastAugReset?: number;
            lastNodeReset?: number;
            purchasedServers: string[];
            queuedAugmentations: { level: number; name: string }[];
            resleeves?: unknown[];
            scriptProdSinceLastAug: number;
            sleeves: SleeveSaveObject[];
            sleevesFromCovenant: number;
            sourceFiles: JSONMap<number, number> | { lvl: number; n: number }[];
            exploits: (Exploit | string)[];
            achievements?: AchievementRecord[];
            terminalCommandHistory?: string[];
            lastUpdate: number;
            lastSave?: number;
            totalPlaytime: number;
            identifier?: string;

            // v2 / v3 nested stats, exp, and multipliers
            skills?: SkillLevels;
            exp?: SkillLevels;
            persistentIntelligenceData?: { exp: number };
            mults?: Record<string, number>;

            // Legacy v1 flat stat fields (kept optional for backward compatibility)
            hacking?: number;
            strength?: number;
            defense?: number;
            dexterity?: number;
            agility?: number;
            charisma?: number;
            intelligence?: number;

            hacking_exp?: number;
            strength_exp?: number;
            defense_exp?: number;
            dexterity_exp?: number;
            agility_exp?: number;
            charisma_exp?: number;
            intelligence_exp?: number;

            entropy: number;
            hacking_chance_mult?: number;
            hacking_speed_mult?: number;
            hacking_money_mult?: number;
            hacking_grow_mult?: number;
            hacking_mult?: number;
            hacking_exp_mult?: number;
            strength_mult?: number;
            strength_exp_mult?: number;
            defense_mult?: number;
            defense_exp_mult?: number;
            dexterity_mult?: number;
            dexterity_exp_mult?: number;
            agility_mult?: number;
            agility_exp_mult?: number;
            charisma_mult?: number;
            charisma_exp_mult?: number;
            hacknet_node_money_mult?: number;
            hacknet_node_purchase_cost_mult?: number;
            hacknet_node_ram_cost_mult?: number;
            hacknet_node_core_cost_mult?: number;
            hacknet_node_level_cost_mult?: number;
            company_rep_mult?: number;
            faction_rep_mult?: number;
            work_money_mult?: number;
            crime_success_mult?: number;
            crime_money_mult?: number;
            bladeburner_max_stamina_mult?: number;
            bladeburner_stamina_gain_mult?: number;
            bladeburner_analysis_mult?: number;
            bladeburner_success_chance_mult?: number;

            focus: boolean;
            [key: string]: unknown;
        };
    }

    export type PlayerStat = "hacking" | "strength" | "defense" | "dexterity" | "agility" | "charisma" | "intelligence";

    export const PLAYER_STATS: PlayerStat[] = [
        "hacking",
        "strength",
        "defense",
        "dexterity",
        "agility",
        "charisma",
        "intelligence",
    ];

    export interface SettingsSaveData {
        ActiveScriptsServerPageSize: number;
        ActiveScriptsScriptPageSize: number;
        AutosaveInterval: number;
        CodeInstructionRunTime: number;
        DisableASCIIArt: boolean;
        DisableHotkeys: boolean;
        DisableTextEffects: boolean;
        EnableBashHotkeys: boolean;
        EnableTimestamps?: boolean;
        Locale: string;
        MaxLogCapacity: number;
        MaxPortCapacity: number;
        MaxTerminalCapacity: number;
        SaveGameOnFileSave: boolean;
        SuppressBuyAugmentationConfirmation: boolean;
        SuppressFactionInvites: boolean;
        SuppressHospitalizationPopup?: boolean;
        SuppressMessages: boolean;
        SuppressTravelConfirmation: boolean;
        SuppressBladeburnerPopup: boolean;
        theme: {
            [key: string]: string | undefined;
            primarylight: string;
            primary: string;
            primarydark: string;
            errorlight: string;
            error: string;
            errordark: string;
            secondarylight: string;
            secondary: string;
            secondarydark: string;
            warninglight: string;
            warning: string;
            warningdark: string;
            infolight: string;
            info: string;
            infodark: string;
            welllight: string;
            well: string;
            white: string;
            black: string;
            hp: string;
            money: string;
            hack: string;
            combat: string;
            cha: string;
            int: string;
            rep: string;
            disabled: string;
        };
        [key: string]: unknown;
    }

    export enum LocationName {
        Aevum = "Aevum",
        Chongqing = "Chongqing",
        Ishima = "Ishima",
        NewTokyo = "New Tokyo",
        Sector12 = "Sector-12",
        Volhaven = "Volhaven",

        AevumAeroCorp = "AeroCorp",
        AevumBachmanAndAssociates = "Bachman & Associates",
        AevumClarkeIncorporated = "Clarke Incorporated",
        AevumCrushFitnessGym = "Crush Fitness Gym",
        AevumECorp = "ECorp",
        AevumFulcrumTechnologies = "Fulcrum Technologies",
        AevumGalacticCybersystems = "Galactic Cybersystems",
        AevumNetLinkTechnologies = "NetLink Technologies",
        AevumPolice = "Aevum Police Headquarters",
        AevumRhoConstruction = "Rho Construction",
        AevumSnapFitnessGym = "Snap Fitness Gym",
        AevumSummitUniversity = "Summit University",
        AevumWatchdogSecurity = "Watchdog Security",
        AevumCasino = "Iker Molina Casino",

        ChongqingKuaiGongInternational = "KuaiGong International",
        ChongqingSolarisSpaceSystems = "Solaris Space Systems",
        ChongqingChurchOfTheMachineGod = "Church of the Machine God",

        Sector12AlphaEnterprises = "Alpha Enterprises",
        Sector12BladeIndustries = "Blade Industries",
        Sector12CIA = "Central Intelligence Agency",
        Sector12CarmichaelSecurity = "Carmichael Security",
        Sector12CityHall = "Sector-12 City Hall",
        Sector12DeltaOne = "DeltaOne",
        Sector12FoodNStuff = "FoodNStuff",
        Sector12FourSigma = "Four Sigma",
        Sector12IcarusMicrosystems = "Icarus Microsystems",
        Sector12IronGym = "Iron Gym",
        Sector12JoesGuns = "Joe's Guns",
        Sector12MegaCorp = "MegaCorp",
        Sector12NSA = "National Security Agency",
        Sector12PowerhouseGym = "Powerhouse Gym",
        Sector12RothmanUniversity = "Rothman University",
        Sector12UniversalEnergy = "Universal Energy",

        NewTokyoDefComm = "DefComm",
        NewTokyoGlobalPharmaceuticals = "Global Pharmaceuticals",
        NewTokyoNoodleBar = "Noodle Bar",
        NewTokyoVitaLife = "VitaLife",

        IshimaNovaMedical = "Nova Medical",
        IshimaOmegaSoftware = "Omega Software",
        IshimaStormTechnologies = "Storm Technologies",
        IshimaGlitch = "0x6C1",

        VolhavenCompuTek = "CompuTek",
        VolhavenHeliosLabs = "Helios Labs",
        VolhavenLexoCorp = "LexoCorp",
        VolhavenMilleniumFitnessGym = "Millenium Fitness Gym",
        VolhavenNWO = "NWO",
        VolhavenOmniTekIncorporated = "OmniTek Incorporated",
        VolhavenOmniaCybersystems = "Omnia Cybersystems",
        VolhavenSysCoreSecurities = "SysCore Securities",
        VolhavenZBInstituteOfTechnology = "ZB Institute of Technology",

        Hospital = "Hospital",
        Slums = "The Slums",
        TravelAgency = "Travel Agency",
        WorldStockExchange = "World Stock Exchange",
        Void = "The Void",
    }

    export const StockSymbols: Record<LocationName | string, string> = {
        [LocationName.AevumECorp]: "ECP",
        [LocationName.Sector12MegaCorp]: "MGCP",
        [LocationName.Sector12BladeIndustries]: "BLD",
        [LocationName.AevumClarkeIncorporated]: "CLRK",
        [LocationName.VolhavenOmniTekIncorporated]: "OMTK",
        [LocationName.Sector12FourSigma]: "FSIG",
        [LocationName.ChongqingKuaiGongInternational]: "KGI",
        [LocationName.AevumFulcrumTechnologies]: "FLCM",
        [LocationName.IshimaStormTechnologies]: "STM",
        [LocationName.NewTokyoDefComm]: "DCOMM",
        [LocationName.VolhavenHeliosLabs]: "HLS",
        [LocationName.NewTokyoVitaLife]: "VITA",
        [LocationName.Sector12IcarusMicrosystems]: "ICRS",
        [LocationName.Sector12UniversalEnergy]: "UNV",
        [LocationName.AevumAeroCorp]: "AERO",
        [LocationName.VolhavenOmniaCybersystems]: "OMN",
        [LocationName.ChongqingSolarisSpaceSystems]: "SLRS",
        [LocationName.NewTokyoGlobalPharmaceuticals]: "GPH",
        [LocationName.IshimaNovaMedical]: "NVMD",
        [LocationName.AevumWatchdogSecurity]: "WDS",
        [LocationName.VolhavenLexoCorp]: "LXO",
        [LocationName.AevumRhoConstruction]: "RHOC",
        [LocationName.Sector12AlphaEnterprises]: "APHE",
        [LocationName.VolhavenSysCoreSecurities]: "SYSC",
        [LocationName.VolhavenCompuTek]: "CTK",
        [LocationName.AevumNetLinkTechnologies]: "NTLK",
        [LocationName.IshimaOmegaSoftware]: "OMGA",
        [LocationName.Sector12FoodNStuff]: "FNS",
        "Sigma Cosmetics": "SGC",
        "Joes Guns": "JGN",
        "Catalyst Ventures": "CTYS",
        "Microdyne Technologies": "MDYN",
        "Titan Laboratories": "TITN",
    };

    export interface StockMarketSaveData {
        Orders: Record<
            string,
            {
                pos: PositionTypes;
                price: number;
                shares: number;
                stockSymbol: keyof typeof StockSymbols;
                type: OrderTypes;
            }[]
        >;
        lastUpdate: number;
        storedCycles: number;
        ticksUntilCycle: number;
        [stockName: string]: unknown;
    }

    export enum CityName {
        Aevum = "Aevum",
        Chongqing = "Chongqing",
        Ishima = "Ishima",
        NewTokyo = "New Tokyo",
        Sector12 = "Sector-12",
        Volhaven = "Volhaven",
    }

    export enum Exploit {
        Bypass = "Bypass",
        PrototypeTampering = "PrototypeTampering",
        Unclickable = "Unclickable",
        UndocumentedFunctionCall = "UndocumentedFunctionCall",
        TimeCompression = "TimeCompression",
        RealityAlteration = "RealityAlteration",
        N00dles = "N00dles",
        EditSaveFile = "EditSaveFile",
        YoureNotMeantToAccessThis = "YoureNotMeantToAccessThis",
        TrueRecursion = "TrueRecursion",
        INeedARainbow = "INeedARainbow",
    }

    export enum OrderTypes {
        LimitBuy = "Limit Buy Order",
        LimitSell = "Limit Sell Order",
        StopBuy = "Stop Buy Order",
        StopSell = "Stop Sell Order",
    }

    export enum PositionTypes {
        Long = "L",
        Short = "S",
    }
}