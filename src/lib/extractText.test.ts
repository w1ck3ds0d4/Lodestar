import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { extractResumeText } from "./extractText";

// mammoth's build for Node takes the file as "buffer", its build for the browser as "arrayBuffer".
// Everything after that is the same code, so the real reader runs here.
vi.mock("mammoth", async (importOriginal) => {
  const { default: real } = await importOriginal<{ default: typeof import("mammoth") }>();
  const extractRawText = (input: { arrayBuffer: ArrayBuffer }) =>
    real.extractRawText({ buffer: input.arrayBuffer as never });
  return { default: { extractRawText } };
});

// A Word file with two paragraphs: [Content_Types].xml, _rels/.rels and word/document.xml, zipped.
const DOCX =
  "UEsDBBQAAAAIAAAAIQB0JJxTuwAAAD4BAAATAAAAW0NvbnRlbnRfVHlwZXNdLnhtbJWQuQ7CMAyGX6XKiqgRAwNquwArMPACVuq2" +
  "EbkUuxxvT8o1sDHa//FZrk73SFzcnPVcq0EkrgFYD+SQyxDJZ6ULyaHkMfUQUZ+xJ1guFivQwQt5mcvUoZpqSx2OVordLa/ZBF+r" +
  "RJZVsXkZJ1atMEZrNErW4eLbH8r8TShz8unhwUSeZYOCpjpcKCXTUnHEJHt0uQ6uIbXQBj26jCgn41+80HVG0zc/tcUUNDEb3ztb" +
  "fhWHxn/ugOfbmgdQSwMEFAAAAAgAAAAhAEsevveHAAAA8AAAAAsAAABfcmVscy8ucmVsc43POw4CIRAG4KsQDrCzWlgYoLKxNXsB" +
  "AsMjLo8MGPX2UlisxsJy5p98f0ZccNU9ltxCrI090pqb5KH3egRoJmDSbSoV80hcoaT7GMlD1eaqPcJ+ng9AW4MrsTXZ2UpOO86W" +
  "Z8V/5OJcNHgq5pYw9x8FXxdD1uSxS34vZMG+19NgOSgBHw+qF1BLAwQUAAAACAAAACEAneMoJpoAAADdAAAAEQAAAHdvcmQvZG9j" +
  "dW1lbnQueG1sbY9BCsIwEEWvEroWp7hwEWrBhTsXXiG2MS1kMmEmIfVKXsOL2QgiiJs3zP/z+UxX9EhDRhuSWtAH0eXQTClFDSDD" +
  "ZNHIlqINq3cjRpPWlR0U4jEyDVZkDg497Np2D2jm0PRd0Vca73XGCq5I/dHbRZ0Wg9HbDqpSyW/G3+OzCS4bZ0WrU3B+lmmjLsQp" +
  "u/x8yJ84fErh+1D/AlBLAQIUABQAAAAIAAAAIQB0JJxTuwAAAD4BAAATAAAAAAAAAAAAAACAAQAAAABbQ29udGVudF9UeXBlc10u" +
  "eG1sUEsBAhQAFAAAAAgAAAAhAEsevveHAAAA8AAAAAsAAAAAAAAAAAAAAIAB7AAAAF9yZWxzLy5yZWxzUEsBAhQAFAAAAAgAAAAh" +
  "AJ3jKCaaAAAA3QAAABEAAAAAAAAAAAAAAIABnAEAAHdvcmQvZG9jdW1lbnQueG1sUEsFBgAAAAADAAMAuQAAAGUCAAAAAA==";

const wordFile = () => new File([Uint8Array.from(atob(DOCX), (c) => c.charCodeAt(0))], "CV.DOCX");

/** Stands in for a web worker, which Node does not have, and runs the real worker file. */
class InlineWorker {
  static made: InlineWorker[] = [];
  onmessage: ((e: { data: unknown }) => void) | null = null;
  onerror: ((e: { message: string }) => void) | null = null;
  ended = false;

  constructor(readonly url: URL) {
    InlineWorker.made.push(this);
  }

  async postMessage(data: ArrayBuffer) {
    // In a worker "self" is the global object: libraries inside mammoth look there for setImmediate.
    const scope = Object.assign(Object.create(globalThis), {
      postMessage: (reply: unknown) => this.onmessage?.({ data: reply }),
    });
    vi.stubGlobal("self", scope);
    vi.resetModules();
    try {
      await import("./docx.worker");
    } catch (err) {
      this.onerror?.({ message: String(err) });
      return;
    }
    await scope.onmessage({ data });
  }

  terminate() {
    this.ended = true;
  }
}

beforeEach(() => {
  InlineWorker.made = [];
  vi.stubGlobal("Worker", InlineWorker);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("importing a Word file", () => {
  it("reads the text in a worker and ends the worker", async () => {
    expect(await extractResumeText(wordFile())).toBe("Alex Example\n\nLanguages: English, Portugu\u00eas");
    expect(InlineWorker.made.map((w) => [w.url.pathname.split("/").pop(), w.ended])).toEqual([
      ["docx.worker.ts", true],
    ]);
  });

  it("passes on what is wrong with a file that is not a Word file", async () => {
    await expect(extractResumeText(new File(["plain text"], "cv.docx"))).rejects.toThrow(/zip file/);
    expect(InlineWorker.made[0].ended).toBe(true);
  });

  it("says so when the worker does not start", async () => {
    class DeadWorker extends InlineWorker {
      async postMessage() {
        this.onerror?.({ message: "" });
      }
    }
    vi.stubGlobal("Worker", DeadWorker);
    await expect(extractResumeText(wordFile())).rejects.toThrow("The Word reader did not start.");
    expect(InlineWorker.made[0].ended).toBe(true);
  });
});
