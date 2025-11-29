import express from "express";
import { runGroq } from "../utils/groq.js";
import { tavilySearch } from "../utils/tavily.js";
import { serperSearch } from "../utils/serper.js";
import { ruleBasedFactCheck } from "../utils/fallback.js";

const router = express.Router();

// Safe text cleaner
const safe = (t) => (t ? String(t).replace(/\n+/g, " ").slice(0, 1000) : "");

router.post("/", async (req, res) => {
  try {
    const { claim } = req.body;
    // const claim = (req.body.claim || "").trim();
    if (!claim) return res.status(400).json({ error: "claim required" });

    console.log("→ Fact checking:", claim);

    // 1) RUN ALL SEARCH ENGINES IN PARALLEL
    const [tavily, serper] = await Promise.all([
      tavilySearch(claim),
      serperSearch(claim)
    ]);

    // 2) COLLECT ALL SOURCES
    const combined = [];

    // Tavily → top 5
    if (Array.isArray(tavily?.results)) {
      tavily.results.slice(0, 5).forEach(r =>
        combined.push({
          provider: "tavily",
          url: r.url,
          title: safe(r.title),
          snippet: safe(r.content),
          date: r.publish_date || null
        })
      );
    }

    // Serper → top 6
    if (Array.isArray(serper?.organic)) {
      serper.organic.slice(0, 6).forEach(r =>
        combined.push({
          provider: "serper",
          url: r.link,
          title: safe(r.title),
          snippet: safe(r.snippet),
          date: r.date || null
        })
      );
    }

    if (combined.length === 0) {
      return res.json({
        ok: false,
        message: "No sources returned from Tavily or Serper",
        tavily,
        serper
      });
    }

    // 3) BUILD GROQ PROMPT
    let src = "";
    combined.forEach((s, i) => {
      src += `${i + 1}) [${s.provider}] ${s.title}\n${s.snippet}\nURL:${s.url}\n\n`;
    });

    const prompt = `
Claim: "${claim}"

Sources:
${src}

Instructions: Return EXACTLY one JSON object:
{
  "verdict": "True|False|Unverified",
  "confidence": 0-100,
  "short_explanation": "1-2 sentence Hindi explanation",
  "evidence": [
    {
      "source_index": number,
      "provider": "serper|tavily",
      "url": "...",
      "quote": "...",
      "supports_claim": "yes|no|neutral"
    }
  ]
}
Use ONLY the provided sources. No extra text outside JSON.
`;

    // 4) CALL GROQ AI
    const llm = await runGroq(prompt);
    console.log("→ Groq response keys:", Object.keys(llm || {}));

    // extract assistant message
    let assistantText = null;
    if (llm?.choices?.[0]?.message?.content)
      assistantText = llm.choices[0].message.content;
    else if (llm?.raw_text)
      assistantText = llm.raw_text;

    // 5) HANDLE BAD JSON / ERROR / EMPTY
    if (!assistantText || llm?.parse_error) {
      console.warn("→ Groq failed — using ruleBased fallback");

      const fallback = ruleBasedFactCheck(combined, claim);
      return res.json({
        ok: true,
        claim,
        combined_sources: combined,
        assistant_raw: llm?.raw_text || null,
        assistant_json: fallback,
        llm_full: llm
      });
    }

    // 6) SUCCESS
    return res.json({
      ok: true,
      claim,
      combined_sources: combined,
      assistant_raw: assistantText,
      llm_full: llm
    });

  } catch (err) {
    console.error("fact-check error:", err);
    return res.status(500).json({ error: err.message });
  }
});

export default router;
