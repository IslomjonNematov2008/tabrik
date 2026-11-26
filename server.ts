import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import JSZip from "jszip";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function splitSpeechIntoChunks(text: string, maxLen = 700): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLen) return [cleaned];

  const sentences = cleaned.split(/(?<=[.!?…])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if ((current + " " + sentence).trim().length <= maxLen) {
      current = (current + " " + sentence).trim();
    } else {
      if (current) chunks.push(current);
      if (sentence.length <= maxLen) {
        current = sentence;
      } else {
        // Split very long sentence by commas
        const parts = sentence.split(/(?<=,)\s+/);
        let sub = "";
        for (const p of parts) {
          if ((sub + " " + p).trim().length <= maxLen) {
            sub = (sub + " " + p).trim();
          } else {
            if (sub) chunks.push(sub);
            sub = p.slice(0, maxLen);
          }
        }
        current = sub;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function concatWavBuffers(wavBuffers: Buffer[]): Buffer {
  if (wavBuffers.length === 1) return wavBuffers[0];

  const headerSize = 44;
  const firstHeader = Buffer.from(wavBuffers[0].subarray(0, headerSize));
  const pcmParts: Buffer[] = [wavBuffers[0].subarray(headerSize)];

  for (let i = 1; i < wavBuffers.length; i++) {
    const buf = wavBuffers[i];
    if (buf.length > headerSize) {
      // Optional 280ms natural pause (24000 Hz * 2 bytes * 0.28s = 13440 bytes)
      const pause = Buffer.alloc(13440, 0);
      pcmParts.push(pause);
      pcmParts.push(buf.subarray(headerSize));
    }
  }

  const totalPcmLength = pcmParts.reduce((acc, b) => acc + b.length, 0);
  firstHeader.writeUInt32LE(36 + totalPcmLength, 4);
  firstHeader.writeUInt32LE(totalPcmLength, 40);

  return Buffer.concat([firstHeader, ...pcmParts]);
}

async function collectFilesForZip(
  zip: JSZip,
  dirPath: string,
  zipFolder: string
): Promise<void> {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const skipNames = new Set([
    "node_modules",
    ".git",
    ".env",
    ".env.local",
    "server.js",
  ]);

  for (const entry of entries) {
    if (skipNames.has(entry.name)) continue;
    const fullPath = path.join(dirPath, entry.name);
    const relativePath = zipFolder ? `${zipFolder}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      await collectFilesForZip(zip, fullPath, relativePath);
    } else if (entry.isFile()) {
      const data = fs.readFileSync(fullPath);
      zip.file(relativePath, data);
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true, hasGeminiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post("/api/generate-greeting", async (req: Request, res: Response) => {
    try {
      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "GEMINI_API_KEY sozlanmagan. Iltimos, Secrets bo'limida API kalitini tekshiring.",
        });
        return;
      }

      const senderRole = String(req.body?.senderRole || "Butun oila a'zolari");
      const tone = String(req.body?.tone || "mehrli va tantanali");
      const customNote = String(req.body?.customNote || "").trim();

      const prompt = `Siz o'zbek tilida nihoyatda samimiy, ta'sirli, she'riy ohangga ega tug'ilgan kun tabrigi yozuvchi muallifsiz.
Bugun 26.11.2026 — Xamidaxon onajonning 42 yoshga to'lgan muborak tug'ilgan kunlari (tug'ilgan sanalari: 26.11.1984).
Oilaviy ma'lumotlar:
- Ona ismi: Xamidaxon
- Turmush o'rtog'i: Ikromjon
- Farzandlari (2 o'g'il, 1 qiz): Islomjon, Abubakir va Rayyonaxon
- Ota-onalari: Ne'matjon va Ashurxon, hamda tug'ishgan (radnoy) ota-onalari Muhammadali va Muqaddamxon.

Tabrik yuboruvchi: ${senderRole}
Ohang va uslub: ${tone}
${customNote ? `Qo'shimcha istak: ${customNote}` : ""}

Talablar:
1. O'zbek tilida (lotin yozuvida) kamida 180-240 so'zdan iborat uzun, yurakdan chiqqan, chiroyli qiz ovozida o'qish uchun qulay va ravon tabrik matnini yozing.
2. Matnda Xamidaxon ismlarini, 26-noyabr sanasini, Ikromjon, Islomjon, Abubakir, Rayyonaxon hamda ota-onalari Ashurxon, Muqaddamxon, Ne'matjon, Muhammadali nomlarini hurmat va mehr bilan tilga oling.
3. Sarlavha, izoh, markdown yoki emoji ishlatmang — faqat chiroyli o'qiladigan tayyor nutq matnini qaytaring.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
      });

      const text = response.text?.trim();
      if (!text) {
        res.status(502).json({ error: "Tabrik matni yaratilmadi." });
        return;
      }

      res.json({ text });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Tabrik matnini yaratishda xatolik.";
      res.status(500).json({ error: message });
    }
  });

  app.post("/api/tts", async (req: Request, res: Response) => {
    try {
      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "GEMINI_API_KEY sozlanmagan. Ovozli tabrik yaratish uchun serverda kalit kerak.",
        });
        return;
      }

      const rawText = String(req.body?.text || "").trim();
      if (!rawText) {
        res.status(400).json({ error: "Tabrik matni bo'sh bo'lmasligi kerak." });
        return;
      }

      const voiceName =
        req.body?.voiceName === "Zephyr" ? "Zephyr" : "Kore";

      const chunks = splitSpeechIntoChunks(rawText, 650);
      const wavBuffers: Buffer[] = [];

      for (const chunkText of chunks) {
        const response = await ai.models.generateContent({
          model: "gemini-3.8-flash-lite-tts",
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: chunkText,
                  speechMetadata: {
                    style:
                      "Warm, gentle, loving young woman's voice speaking heartfelt Uzbek birthday wishes to a cherished mother, expressive, clear, and tender.",
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName,
                },
              },
            },
          },
        });

        const base64Audio =
          response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

        if (!base64Audio) {
          throw new Error("Ovoz ma'lumoti olinmadi.");
        }

        wavBuffers.push(Buffer.from(base64Audio, "base64"));
      }

      const combinedWav = concatWavBuffers(wavBuffers);
      res.json({
        audioBase64: combinedWav.toString("base64"),
        mimeType: "audio/wav",
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Ovoz yaratishda xatolik yuz berdi.";
      res.status(500).json({ error: message });
    }
  });

  app.get("/api/export-zip", async (_req: Request, res: Response) => {
    try {
      const zip = new JSZip();
      await collectFilesForZip(zip, __dirname, "");

      const readmeContent = `XAMIDAXON — TUG'ILGAN KUN SOVG'A SAYTI (26.11.1984)
======================================================

Ushbu sayt Onajonimiz Xamidaxonning tug'ilgan kunlariga bag'ishlab tayyorlandi.
Ichidagi bo'limlar:
- 3D Oltin Guldasta va Medalyon sahnasi (Three.js)
- "Bu mening onam" avtomatik yangrovchi musiqa
- Maxsus Tug'ilgan kun videosi (yuklab olish imkoniyati bilan)
- Chiroyli qiz ovozida uzoq ovozli tabrik xizmati
- To'liq Oila Shajarasi (Ikromjon, Islomjon, Abubakir, Rayyonaxon, Ashurxon, Muqaddamxon, Ne'matjon, Muhammadali)

Kompyuterda ishga tushirish uchun:
1. Node.js (v20+) o'rnating.
2. Terminalda: npm install
3. Muhit o'zgaruvchisiga GEMINI_API_KEY qo'shing (.env fayliga)
4. Ishga tushiring: npm run dev
5. Brauzerda oching: http://localhost:3000
`;
      zip.file("README-UZ.txt", readmeContent);

      const zipBuffer = await zip.generateAsync({
        type: "nodebuffer",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      });

      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="Xamidaxon-Tugilgan-Kun-Sayti.zip"'
      );
      res.send(zipBuffer);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "ZIP arxiv yaratishda xatolik.";
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
