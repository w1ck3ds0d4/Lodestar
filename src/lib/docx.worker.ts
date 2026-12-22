// Reads the text of a Word file, in a worker of its own. mammoth cannot load in the app window: there
// Object.prototype is frozen (freezePrototype in tauri.conf.json), and the libraries inside mammoth
// assign names like valueOf and toString to their own prototypes, which throws. A worker is not frozen.
import mammoth from "mammoth";

/** What the worker answers: the text of the file, or why there is none. */
export type DocxReply = { text: string } | { error: string };

self.onmessage = async (e: MessageEvent<ArrayBuffer>) => {
  let reply: DocxReply;
  try {
    reply = { text: (await mammoth.extractRawText({ arrayBuffer: e.data })).value };
  } catch (err) {
    reply = { error: err instanceof Error ? err.message : String(err) };
  }
  self.postMessage(reply);
};
