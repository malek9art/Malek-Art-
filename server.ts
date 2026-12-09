import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: AI-powered formulator for projects and services
  app.post("/api/ai-formulate", async (req, res) => {
    try {
      const { type, title, description, keywords } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      const inputHint = `${title || ""} ${description || ""} ${keywords || ""}`.trim();
      const hasTopic = (term: string) => inputHint.toLowerCase().includes(term);

      // --- FALLBACK LOGIC ---
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        console.warn("GEMINI_API_KEY is not configured for formulate system. Using responsive fallback design.");

        if (type === "project") {
          // Detect template themes
          const isEcommerce = hasTopic("متجر") || hasTopic("تسوق") || hasTopic("e-commerce") || hasTopic("store") || hasTopic("shop");
          const isBranding = hasTopic("شعار") || hasTopic("هوية") || hasTopic("brand") || hasTopic("logo") || hasTopic("identity");
          const isApp = hasTopic("تطبيق") || hasTopic("جوال") || hasTopic("app") || hasTopic("mobile");

          if (isEcommerce) {
            return res.json({
              titleAr: "متجر الكتروني تفاعلي متكامل",
              titleEn: "Fully Integrated Interactive E-Commerce Platform",
              descriptionAr: "منصة تجارة جيل جديد تمتاز بأداء برميوم وحركات ناعمة وتكامل مع السيرفر.",
              descriptionEn: "Next-gen storefront with high performance, fluid motion layouts and backend integration.",
              contentAr: "تم ابتكار هذا المتجر ليمنح المستهلكين تجربة غامرة ومريحة. تم استخدام تقنيات React و Tailwind CSS v4 لبناء بطاقات المنتجات مع دمج Motion للألعاب الحركية وإتمام الدفع السريع والآمن. يدعم النظام لغتين وتخصيص سهل للمنتجات.",
              contentEn: "Constructed to offer high efficiency. Integrated with React and Tailwind CSS v4, utilizing custom micro-interaction shaders for high attention to detail. This e-commerce setup guarantees load speeds below 1.2s.",
              categoryAr: "تطوير واجهات / تجارة رقمية",
              categoryEn: "Frontend Dev / E-Commerce",
              date: "2026-06"
            });
          } else if (isBranding) {
            return res.json({
              titleAr: "إعادة بناء الهوية البصرية وشعارات البراند",
              titleEn: "Premium Brand Identity System & Creative Assets",
              descriptionAr: "حزمة شعارات وهوية كاملة تعبر عن الروح الفنية والتقنية للمشروع الجديد.",
              descriptionEn: "Premium brand suite with modern logos, design matrices, and design language documentation.",
              contentAr: "تجسد هذه الهوية البصيرة فلسفة العميل وتلبي تطلعاته عبر ألوان متقاطعة وتدرجات نيون فخمة. قمنا برسم الدلائل الارشادية وتصميم الأوراق الرسمية والمنشورات الاجتماعية وقوالب الموشن بجودة لا تضاهى لتترك انطباعاً دائماً.",
              contentEn: "A complete visual reinvention. Formulated a pristine and scalable design matrix around neon layout styles. Created custom guidelines, social vectors, and interactive mockup styles for ultimate branding leverage.",
              categoryAr: "تجديد هويات وشعارات",
              categoryEn: "Branding & Visual Arts",
              date: "2026-06"
            });
          } else if (isApp) {
            return res.json({
              titleAr: "تطبيق موبايل تفاعلي رائد",
              titleEn: "Immersive Smart Mobile App Prototype",
              descriptionAr: "تجربة تطبيق للهواتف الذكية مع نظام ملاحة انسيابي وواجهات تفاعلية مذهلة.",
              descriptionEn: "High-fidelity mobile application interface featuring fluid gestures and unified dark themes.",
              contentAr: "تم تخصيص هذا التطبيق لتقديم خدمة سلسة للمستخدمين بالاعتماد على دراسات تجربة المستخدم العميقة. الواجهات تتبع أفضل موجهات التصميم العصرية بلمسات مالك الفنية وحركات ناعمة تبرز كل تفصيل مهم.",
              contentEn: "A magnificent mobile interface built around fluid human gestures. Leveraging dark ambient layout variables and high visual density, it sets a gold standard in modern user experience.",
              categoryAr: "تصميم واجهات تطبيقات",
              categoryEn: "Mobile UI/UX Design",
              date: "2026-06"
            });
          } else {
            // General Fallback crafted on the provided inputs if possible
            const cleanTitle = title || "مشروع رقمي إبداعي مخصص";
            const cleanTitleEn = title ? `${title} Custom Implementation` : "Creative Custom Digital Implementation";
            return res.json({
              titleAr: cleanTitle,
              titleEn: cleanTitleEn,
              descriptionAr: description || "عمل فني ورقمي تم تنفيذه بهندسة دقيقة وتصميم برميوم.",
              descriptionEn: description ? `English version: ${description}` : "A customized digital project implemented with premium details and neat interfaces.",
              contentAr: `مشروع متكامل ومحسّن تكنولوجياً يركز على التفرد وراحة العين والمحاذاة البصرية المتقنة. يعبر عن رؤية فريدة ويسهل التحكم بإعداداته وتعديل نصوصه حسب الرغبة. الكلمات المفتاحية: ${keywords || "عام"}`,
              contentEn: `A completely responsive digital project showcasing high developer craftsmanship. Configured with a dark futuristic background and interactive layout hooks. Input keywords: ${keywords || "General"}`,
              categoryAr: "حلول رقمية متكاملة",
              categoryEn: "Integrated Digital Solutions",
              date: "2026-06"
            });
          }
        } else {
          // service fallback
          return res.json({
            titleAr: title || "خدمة تصميم وبرمجة متقدمة",
            titleEn: title ? `Creative ${title}` : "Premium Design & Technical Service",
            descriptionAr: description || "حلول برميوم تشمل رسم الواجهات والتطوير البرمجي الأحدث مع ضمان الجمال الفني المالي.",
            descriptionEn: description ? `English translation: ${description}` : "Premium solutions featuring full-scale layout drafts and contemporary frontend pipelines.",
            icon: hasTopic("برمجة") || hasTopic("كود") || hasTopic("code") || hasTopic("dev") ? "Code" :
                  hasTopic("حركات") || hasTopic("ذكاء") || hasTopic("sparkle") || hasTopic("motion") ? "Sparkles" :
                  hasTopic("طبقات") || hasTopic("هوية") || hasTopic("layers") ? "Layers" : "Layout"
          });
        }
      }

      // --- GEMINI POWERED INTELLIGENT PROCESSING ---
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });

      let prompt = "";
      let responseSchema: any = null;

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
- categoryAr, categoryEn: Perfect matching category (e.g. "تصميم واجهات", "تطوير واجهات", "تطوير ويب", "تجديد هويات" and English equivalents).
- date: Today/current month formatted as "YYYY-MM".
`;

        responseSchema = {
          type: Type.OBJECT,
          properties: {
            titleAr: { type: Type.STRING },
            titleEn: { type: Type.STRING },
            descriptionAr: { type: Type.STRING },
            descriptionEn: { type: Type.STRING },
            contentAr: { type: Type.STRING },
            contentEn: { type: Type.STRING },
            categoryAr: { type: Type.STRING },
            categoryEn: { type: Type.STRING },
            date: { type: Type.STRING }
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
          type: Type.OBJECT,
          properties: {
            titleAr: { type: Type.STRING },
            titleEn: { type: Type.STRING },
            descriptionAr: { type: Type.STRING },
            descriptionEn: { type: Type.STRING },
            icon: { type: Type.STRING, description: "Must be exactly one of: Layout, Layers, Code, Sparkles" }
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

    } catch (error: any) {
      console.error("Error in AI Formulate route:", error);
      res.status(500).json({ error: error.message || "Failed to formulate content with AI" });
    }
  });

  // Serve static assets in production, otherwise Vite handles it
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Malek Logic Server running on http://localhost:${PORT}`);
  });
}

startServer();
