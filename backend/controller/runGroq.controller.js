import { runGroq } from "../utils/groq.js";
import { tavilySearch } from "../utils/tavily.js";
import { serperSearch } from "../utils/serper.js";

const Grok = async (req, res) => {
  try {
    const claim = (req.body.prompt || "").trim();

    if (!claim) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    // 1) SEARCH ENGINES PARALLEL
    const [tavily, serper] = await Promise.all([
      tavilySearch(claim),
      serperSearch(claim)
    ]);

    // 2) MERGE SOURCES
    const combined = [];

    if (Array.isArray(tavily?.results)) {
      tavily.results.slice(0, 5).forEach(r =>
        combined.push({
          provider: "tavily",
          title: r.title,
          snippet: r.content,
          url: r.url
        })
      );
    }

    if (Array.isArray(serper?.organic)) {
      serper.organic.slice(0, 6).forEach(r =>
        combined.push({
          provider: "serper",
          title: r.title,
          snippet: r.snippet,
          url: r.link
        })
      );
    }

    // 3) BUILD FACT CHECK PROMPT
    let src = "";
    combined.forEach((s, i) => {
      src += `${i + 1}) [${s.provider}] ${s.title}\n${s.snippet}\nURL: ${s.url}\n\n`;
    });

    const factPrompt = `
Claim: "${claim}"

Sources:
${src}

Return EXACTLY this JSON format:

{
  "verdict": "True | False | Unverified",
  "confidence": 0-100,
  "short_explanation": "1-2 sentences in Hindi",
  "evidence": [
    {
      "source_index": number,
      "provider": "serper | tavily",
      "url": "string",
      "quote": "string",
      "supports_claim": "yes | no | neutral"
    }
  ]
}

Use ONLY provided sources. No extra text.
`;

    // 4) CALL GROQ WITH FACT-CHECK PROMPT
    const groqResp = await runGroq(factPrompt);

const assistant = groqResp?.choices?.[0]?.message?.content || null;

let verdict = null;
try {
  verdict = JSON.parse(assistant);
} catch (err) {
  console.error("JSON parse error:", err.message);
}

return res.status(200).json({
  success: true,
  claim,
  verdict_raw: assistant,   // original raw text
  verdict_json: verdict,    // parsed clean JSON  ⭐
  tavily,
  serper
});

  } catch (error) {
    console.error("Fact-check error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

export { Grok };
