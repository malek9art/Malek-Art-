var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  app.post("/api/ai-formulate", async (req, res) => {
    try {
      const { type, title, description, keywords } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      const inputHint = `${title || ""} ${description || ""} ${keywords || ""}`.trim();
      const hasTopic = (term) => inputHint.toLowerCase().includes(term);
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        console.warn("GEMINI_API_KEY is not configured for formulate system. Using responsive fallback design.");
        if (type === "project") {
          const isEcommerce = hasTopic("\u0645\u062A\u062C\u0631") || hasTopic("\u062A\u0633\u0648\u0642") || hasTopic("e-commerce") || hasTopic("store") || hasTopic("shop");
          const isBranding = hasTopic("\u0634\u0639\u0627\u0631") || hasTopic("\u0647\u0648\u064A\u0629") || hasTopic("brand") || hasTopic("logo") || hasTopic("identity");
          const isApp = hasTopic("\u062A\u0637\u0628\u064A\u0642") || hasTopic("\u062C\u0648\u0627\u0644") || hasTopic("app") || hasTopic("mobile");
          if (isEcommerce) {
            return res.json({
              titleAr: "\u0645\u062A\u062C\u0631 \u0627\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u062A\u0641\u0627\u0639\u0644\u064A \u0645\u062A\u0643\u0627\u0645\u0644",
              titleEn: "Fully Integrated Interactive E-Commerce Platform",
              descriptionAr: "\u0645\u0646\u0635\u0629 \u062A\u062C\u0627\u0631\u0629 \u062C\u064A\u0644 \u062C\u062F\u064A\u062F \u062A\u0645\u062A\u0627\u0632 \u0628\u0623\u062F\u0627\u0621 \u0628\u0631\u0645\u064A\u0648\u0645 \u0648\u062D\u0631\u0643\u0627\u062A \u0646\u0627\u0639\u0645\u0629 \u0648\u062A\u0643\u0627\u0645\u0644 \u0645\u0639 \u0627\u0644\u0633\u064A\u0631\u0641\u0631.",
              descriptionEn: "Next-gen storefront with high performance, fluid motion layouts and backend integration.",
              contentAr: "\u062A\u0645 \u0627\u0628\u062A\u0643\u0627\u0631 \u0647\u0630\u0627 \u0627\u0644\u0645\u062A\u062C\u0631 \u0644\u064A\u0645\u0646\u062D \u0627\u0644\u0645\u0633\u062A\u0647\u0644\u0643\u064A\u0646 \u062A\u062C\u0631\u0628\u0629 \u063A\u0627\u0645\u0631\u0629 \u0648\u0645\u0631\u064A\u062D\u0629. \u062A\u0645 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u062A\u0642\u0646\u064A\u0627\u062A React \u0648 Tailwind CSS v4 \u0644\u0628\u0646\u0627\u0621 \u0628\u0637\u0627\u0642\u0627\u062A \u0627\u0644\u0645\u0646\u062A\u062C\u0627\u062A \u0645\u0639 \u062F\u0645\u062C Motion \u0644\u0644\u0623\u0644\u0639\u0627\u0628 \u0627\u0644\u062D\u0631\u0643\u064A\u0629 \u0648\u0625\u062A\u0645\u0627\u0645 \u0627\u0644\u062F\u0641\u0639 \u0627\u0644\u0633\u0631\u064A\u0639 \u0648\u0627\u0644\u0622\u0645\u0646. \u064A\u062F\u0639\u0645 \u0627\u0644\u0646\u0638\u0627\u0645 \u0644\u063A\u062A\u064A\u0646 \u0648\u062A\u062E\u0635\u064A\u0635 \u0633\u0647\u0644 \u0644\u0644\u0645\u0646\u062A\u062C\u0627\u062A.",
              contentEn: "Constructed to offer high efficiency. Integrated with React and Tailwind CSS v4, utilizing custom micro-interaction shaders for high attention to detail. This e-commerce setup guarantees load speeds below 1.2s.",
              categoryAr: "\u062A\u0637\u0648\u064A\u0631 \u0648\u0627\u062C\u0647\u0627\u062A / \u062A\u062C\u0627\u0631\u0629 \u0631\u0642\u0645\u064A\u0629",
              categoryEn: "Frontend Dev / E-Commerce",
              date: "2026-06"
            });
          } else if (isBranding) {
            return res.json({
              titleAr: "\u0625\u0639\u0627\u062F\u0629 \u0628\u0646\u0627\u0621 \u0627\u0644\u0647\u0648\u064A\u0629 \u0627\u0644\u0628\u0635\u0631\u064A\u0629 \u0648\u0634\u0639\u0627\u0631\u0627\u062A \u0627\u0644\u0628\u0631\u0627\u0646\u062F",
              titleEn: "Premium Brand Identity System & Creative Assets",
              descriptionAr: "\u062D\u0632\u0645\u0629 \u0634\u0639\u0627\u0631\u0627\u062A \u0648\u0647\u0648\u064A\u0629 \u0643\u0627\u0645\u0644\u0629 \u062A\u0639\u0628\u0631 \u0639\u0646 \u0627\u0644\u0631\u0648\u062D \u0627\u0644\u0641\u0646\u064A\u0629 \u0648\u0627\u0644\u062A\u0642\u0646\u064A\u0629 \u0644\u0644\u0645\u0634\u0631\u0648\u0639 \u0627\u0644\u062C\u062F\u064A\u062F.",
              descriptionEn: "Premium brand suite with modern logos, design matrices, and design language documentation.",
              contentAr: "\u062A\u062C\u0633\u062F \u0647\u0630\u0647 \u0627\u0644\u0647\u0648\u064A\u0629 \u0627\u0644\u0628\u0635\u064A\u0631\u0629 \u0641\u0644\u0633\u0641\u0629 \u0627\u0644\u0639\u0645\u064A\u0644 \u0648\u062A\u0644\u0628\u064A \u062A\u0637\u0644\u0639\u0627\u062A\u0647 \u0639\u0628\u0631 \u0623\u0644\u0648\u0627\u0646 \u0645\u062A\u0642\u0627\u0637\u0639\u0629 \u0648\u062A\u062F\u0631\u062C\u0627\u062A \u0646\u064A\u0648\u0646 \u0641\u062E\u0645\u0629. \u0642\u0645\u0646\u0627 \u0628\u0631\u0633\u0645 \u0627\u0644\u062F\u0644\u0627\u0626\u0644 \u0627\u0644\u0627\u0631\u0634\u0627\u062F\u064A\u0629 \u0648\u062A\u0635\u0645\u064A\u0645 \u0627\u0644\u0623\u0648\u0631\u0627\u0642 \u0627\u0644\u0631\u0633\u0645\u064A\u0629 \u0648\u0627\u0644\u0645\u0646\u0634\u0648\u0631\u0627\u062A \u0627\u0644\u0627\u062C\u062A\u0645\u0627\u0639\u064A\u0629 \u0648\u0642\u0648\u0627\u0644\u0628 \u0627\u0644\u0645\u0648\u0634\u0646 \u0628\u062C\u0648\u062F\u0629 \u0644\u0627 \u062A\u0636\u0627\u0647\u0649 \u0644\u062A\u062A\u0631\u0643 \u0627\u0646\u0637\u0628\u0627\u0639\u0627\u064B \u062F\u0627\u0626\u0645\u0627\u064B.",
              contentEn: "A complete visual reinvention. Formulated a pristine and scalable design matrix around neon layout styles. Created custom guidelines, social vectors, and interactive mockup styles for ultimate branding leverage.",
              categoryAr: "\u062A\u062C\u062F\u064A\u062F \u0647\u0648\u064A\u0627\u062A \u0648\u0634\u0639\u0627\u0631\u0627\u062A",
              categoryEn: "Branding & Visual Arts",
              date: "2026-06"
            });
          } else if (isApp) {
            return res.json({
              titleAr: "\u062A\u0637\u0628\u064A\u0642 \u0645\u0648\u0628\u0627\u064A\u0644 \u062A\u0641\u0627\u0639\u0644\u064A \u0631\u0627\u0626\u062F",
              titleEn: "Immersive Smart Mobile App Prototype",
              descriptionAr: "\u062A\u062C\u0631\u0628\u0629 \u062A\u0637\u0628\u064A\u0642 \u0644\u0644\u0647\u0648\u0627\u062A\u0641 \u0627\u0644\u0630\u0643\u064A\u0629 \u0645\u0639 \u0646\u0638\u0627\u0645 \u0645\u0644\u0627\u062D\u0629 \u0627\u0646\u0633\u064A\u0627\u0628\u064A \u0648\u0648\u0627\u062C\u0647\u0627\u062A \u062A\u0641\u0627\u0639\u0644\u064A\u0629 \u0645\u0630\u0647\u0644\u0629.",
              descriptionEn: "High-fidelity mobile application interface featuring fluid gestures and unified dark themes.",
              contentAr: "\u062A\u0645 \u062A\u062E\u0635\u064A\u0635 \u0647\u0630\u0627 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0644\u062A\u0642\u062F\u064A\u0645 \u062E\u062F\u0645\u0629 \u0633\u0644\u0633\u0629 \u0644\u0644\u0645\u0633\u062A\u062E\u062F\u0645\u064A\u0646 \u0628\u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F \u0639\u0644\u0649 \u062F\u0631\u0627\u0633\u0627\u062A \u062A\u062C\u0631\u0628\u0629 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0639\u0645\u064A\u0642\u0629. \u0627\u0644\u0648\u0627\u062C\u0647\u0627\u062A \u062A\u062A\u0628\u0639 \u0623\u0641\u0636\u0644 \u0645\u0648\u062C\u0647\u0627\u062A \u0627\u0644\u062A\u0635\u0645\u064A\u0645 \u0627\u0644\u0639\u0635\u0631\u064A\u0629 \u0628\u0644\u0645\u0633\u0627\u062A \u0645\u0627\u0644\u0643 \u0627\u0644\u0641\u0646\u064A\u0629 \u0648\u062D\u0631\u0643\u0627\u062A \u0646\u0627\u0639\u0645\u0629 \u062A\u0628\u0631\u0632 \u0643\u0644 \u062A\u0641\u0635\u064A\u0644 \u0645\u0647\u0645.",
              contentEn: "A magnificent mobile interface built around fluid human gestures. Leveraging dark ambient layout variables and high visual density, it sets a gold standard in modern user experience.",
              categoryAr: "\u062A\u0635\u0645\u064A\u0645 \u0648\u0627\u062C\u0647\u0627\u062A \u062A\u0637\u0628\u064A\u0642\u0627\u062A",
              categoryEn: "Mobile UI/UX Design",
              date: "2026-06"
            });
          } else {
            const cleanTitle = title || "\u0645\u0634\u0631\u0648\u0639 \u0631\u0642\u0645\u064A \u0625\u0628\u062F\u0627\u0639\u064A \u0645\u062E\u0635\u0635";
            const cleanTitleEn = title ? `${title} Custom Implementation` : "Creative Custom Digital Implementation";
            return res.json({
              titleAr: cleanTitle,
              titleEn: cleanTitleEn,
              descriptionAr: description || "\u0639\u0645\u0644 \u0641\u0646\u064A \u0648\u0631\u0642\u0645\u064A \u062A\u0645 \u062A\u0646\u0641\u064A\u0630\u0647 \u0628\u0647\u0646\u062F\u0633\u0629 \u062F\u0642\u064A\u0642\u0629 \u0648\u062A\u0635\u0645\u064A\u0645 \u0628\u0631\u0645\u064A\u0648\u0645.",
              descriptionEn: description ? `English version: ${description}` : "A customized digital project implemented with premium details and neat interfaces.",
              contentAr: `\u0645\u0634\u0631\u0648\u0639 \u0645\u062A\u0643\u0627\u0645\u0644 \u0648\u0645\u062D\u0633\u0651\u0646 \u062A\u0643\u0646\u0648\u0644\u0648\u062C\u064A\u0627\u064B \u064A\u0631\u0643\u0632 \u0639\u0644\u0649 \u0627\u0644\u062A\u0641\u0631\u062F \u0648\u0631\u0627\u062D\u0629 \u0627\u0644\u0639\u064A\u0646 \u0648\u0627\u0644\u0645\u062D\u0627\u0630\u0627\u0629 \u0627\u0644\u0628\u0635\u0631\u064A\u0629 \u0627\u0644\u0645\u062A\u0642\u0646\u0629. \u064A\u0639\u0628\u0631 \u0639\u0646 \u0631\u0624\u064A\u0629 \u0641\u0631\u064A\u062F\u0629 \u0648\u064A\u0633\u0647\u0644 \u0627\u0644\u062A\u062D\u0643\u0645 \u0628\u0625\u0639\u062F\u0627\u062F\u0627\u062A\u0647 \u0648\u062A\u0639\u062F\u064A\u0644 \u0646\u0635\u0648\u0635\u0647 \u062D\u0633\u0628 \u0627\u0644\u0631\u063A\u0628\u0629. \u0627\u0644\u0643\u0644\u0645\u0627\u062A \u0627\u0644\u0645\u0641\u062A\u0627\u062D\u064A\u0629: ${keywords || "\u0639\u0627\u0645"}`,
              contentEn: `A completely responsive digital project showcasing high developer craftsmanship. Configured with a dark futuristic background and interactive layout hooks. Input keywords: ${keywords || "General"}`,
              categoryAr: "\u062D\u0644\u0648\u0644 \u0631\u0642\u0645\u064A\u0629 \u0645\u062A\u0643\u0627\u0645\u0644\u0629",
              categoryEn: "Integrated Digital Solutions",
              date: "2026-06"
            });
          }
        } else {
          return res.json({
            titleAr: title || "\u062E\u062F\u0645\u0629 \u062A\u0635\u0645\u064A\u0645 \u0648\u0628\u0631\u0645\u062C\u0629 \u0645\u062A\u0642\u062F\u0645\u0629",
            titleEn: title ? `Creative ${title}` : "Premium Design & Technical Service",
            descriptionAr: description || "\u062D\u0644\u0648\u0644 \u0628\u0631\u0645\u064A\u0648\u0645 \u062A\u0634\u0645\u0644 \u0631\u0633\u0645 \u0627\u0644\u0648\u0627\u062C\u0647\u0627\u062A \u0648\u0627\u0644\u062A\u0637\u0648\u064A\u0631 \u0627\u0644\u0628\u0631\u0645\u062C\u064A \u0627\u0644\u0623\u062D\u062F\u062B \u0645\u0639 \u0636\u0645\u0627\u0646 \u0627\u0644\u062C\u0645\u0627\u0644 \u0627\u0644\u0641\u0646\u064A \u0627\u0644\u0645\u0627\u0644\u064A.",
            descriptionEn: description ? `English translation: ${description}` : "Premium solutions featuring full-scale layout drafts and contemporary frontend pipelines.",
            icon: hasTopic("\u0628\u0631\u0645\u062C\u0629") || hasTopic("\u0643\u0648\u062F") || hasTopic("code") || hasTopic("dev") ? "Code" : hasTopic("\u062D\u0631\u0643\u0627\u062A") || hasTopic("\u0630\u0643\u0627\u0621") || hasTopic("sparkle") || hasTopic("motion") ? "Sparkles" : hasTopic("\u0637\u0628\u0642\u0627\u062A") || hasTopic("\u0647\u0648\u064A\u0629") || hasTopic("layers") ? "Layers" : "Layout"
          });
        }
      }
      const ai = new import_genai.GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });
      let prompt = "";
      let responseSchema = null;
      if (type === "project") {
        prompt = `
Analyze these sketchy user inputs and draft a beautifully crafted portfolio project.
Rewrite and polish the Arabic texts to sound elegant, creative and grand, suitable for "Malek Art".
Formulate, translate, and craft stunning professional English counterparts with design-forward vocabulary.

User Title Draft: "${title || ""}"
User Description Draft: "${description || ""}"
User Keywords/Preferences: "${keywords || ""}"

Requirements:
- titleAr, titleEn: Inspiring and memorable titles.
- descriptionAr, descriptionEn: High-impact short summary paragraphs (max 150 chars).
- contentAr, contentEn: Deep long-form descriptions detailing the visual identity, technological choice (React, Tailwind CSS v4, Motion), UX principles, and custom features (approx 3-4 professional sentences).
- categoryAr, categoryEn: Perfect matching category (e.g. "\u062A\u0635\u0645\u064A\u0645 \u0648\u0627\u062C\u0647\u0627\u062A", "\u062A\u0637\u0648\u064A\u0631 \u0648\u0627\u062C\u0647\u0627\u062A", "\u062A\u0637\u0648\u064A\u0631 \u0648\u064A\u0628", "\u062A\u062C\u062F\u064A\u062F \u0647\u0648\u064A\u0627\u062A" and English equivalents).
- date: Today/current month formatted as "YYYY-MM".
`;
        responseSchema = {
          type: import_genai.Type.OBJECT,
          properties: {
            titleAr: { type: import_genai.Type.STRING },
            titleEn: { type: import_genai.Type.STRING },
            descriptionAr: { type: import_genai.Type.STRING },
            descriptionEn: { type: import_genai.Type.STRING },
            contentAr: { type: import_genai.Type.STRING },
            contentEn: { type: import_genai.Type.STRING },
            categoryAr: { type: import_genai.Type.STRING },
            categoryEn: { type: import_genai.Type.STRING },
            date: { type: import_genai.Type.STRING }
          },
          required: ["titleAr", "titleEn", "descriptionAr", "descriptionEn", "contentAr", "contentEn", "categoryAr", "categoryEn", "date"]
        };
      } else {
        prompt = `
Analyze these sketchy user inputs and draft a professional web/creative service item.
Rewrite and polish the Arabic texts to sound highly enticing and premium.
Formulate and translate into highly technical yet readable English equivalents.
Specify a matching icon name from the approved list: "Layout", "Layers", "Code", "Sparkles".

User Title Draft: "${title || ""}"
User Description Draft: "${description || ""}"
User Keywords/Preferences: "${keywords || ""}"
`;
        responseSchema = {
          type: import_genai.Type.OBJECT,
          properties: {
            titleAr: { type: import_genai.Type.STRING },
            titleEn: { type: import_genai.Type.STRING },
            descriptionAr: { type: import_genai.Type.STRING },
            descriptionEn: { type: import_genai.Type.STRING },
            icon: { type: import_genai.Type.STRING, description: "Must be exactly one of: Layout, Layers, Code, Sparkles" }
          },
          required: ["titleAr", "titleEn", "descriptionAr", "descriptionEn", "icon"]
        };
      }
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an expert bilingual copywriter and professional product marketer for high-end digital agency 'Malek Art'. You output flawless JSON matches.",
          responseMimeType: "application/json",
          responseSchema,
          temperature: 0.8
        }
      });
      const data = JSON.parse(response.text || "{}");
      return res.json(data);
    } catch (error) {
      console.error("Error in AI Formulate route:", error);
      res.status(500).json({ error: error.message || "Failed to formulate content with AI" });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Malek Logic Server running on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
