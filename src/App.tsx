import { createContext, useContext } from "react";
import { observer } from "mobx-react-lite";

import FileLoader from "components/file-loader";
import Editor from "components/editor";
import fileStore from "store/file.store";
import type { FileStore } from "store/file.store";
import MatrixRain from "components/matrix-rain";
import { Bitburner } from "bitburner.types";

import DownloadIcon from "icons/download.svg?react";

export const FileContext = createContext<FileStore>(fileStore);

function App() {
    const store = useContext(FileContext);
    const hasEditSaveExploit = store.ready && store.exploits.includes(Bitburner.Exploit.EditSaveFile);
    const bitNodeN = store.ready ? store.player.data.bitNodeN : null;
    const version = store.ready ? store.save?.data?.[Bitburner.SaveDataKey.VersionSave] : null;

    return (
        <FileContext.Provider value={store}>
            <MatrixRain />
            <div className="flex flex-col h-full w-full" style={{ position: "relative", zIndex: 1 }}>
                <header>
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                        <h1 className="text-4xl text-green-400 tracking-widest uppercase">
                            Bitburner Save Editor v3
                        </h1>
                        {store.ready && (
                            <>
                                <button
                                    className="p-2 rounded border border-green-700 bg-gray-900 hover:bg-gray-800 hover:shadow-neon transition-all"
                                    onClick={store.downloadFile}
                                    title="Download modified save file"
                                >
                                    <DownloadIcon className="h-7 w-7 text-green-400" />
                                </button>
                                <span className="text-xs font-mono px-2.5 py-1 rounded bg-gray-900 border border-green-900 text-green-300">
                                    BN{bitNodeN ?? "?"} | Save v{String(version ?? "?")}
                                </span>
                                <label
                                    className="flex items-center gap-1.5 text-xs text-gray-300 bg-gray-900/90 border border-gray-700 rounded px-2.5 py-1.5 cursor-pointer select-none"
                                    title="Toggle the EditSaveFile SF-1 exploit in this save"
                                >
                                    <input
                                        type="checkbox"
                                        className="accent-green-500"
                                        checked={hasEditSaveExploit}
                                        onChange={() => store.toggleExploit(Bitburner.Exploit.EditSaveFile)}
                                    />
                                    <span>EditSaveFile Exploit</span>
                                </label>
                            </>
                        )}
                        <a
                            href="https://github.com/snileaf/bitburner-save-editor-v3"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-auto text-sm font-normal tracking-normal text-green-500 hover:text-green-300 border border-green-700 hover:border-green-400 px-4 py-2 rounded transition-colors hover:shadow-neon"
                        >
                            GitHub
                        </a>
                    </div>
                    <FileLoader />
                </header>
                <Editor />
            </div>
        </FileContext.Provider>
    );
}

export default observer(App);