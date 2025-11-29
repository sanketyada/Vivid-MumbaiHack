import { tavilySearch } from "./tavily.js";
import { serperSearch } from "./serper.js";
import { runGroq } from "./groq.js";

function safe(x) {
  return typeof x === "string" ? x : "";
}

export async function ruleBasedFactCheck(promptText) {
  try {
    if (!promptText) {
      return { error: "prompt required" };
    }

    console.log("→ Fact checking:", promptText);

    // 1. RUN ALL SEARCH ENGINES IN PARALLEL
    const [tavily, serper] = await Promise.all([
      tavilySearch(promptText),
      serperSearch(promptText),
    ]);

    // 2. MERGE SOURCES
    const combined = [];

    // Tavily (top 5)
    if (Array.isArray(tavily?.results)) {
      tavily.results.slice(0, 5).forEach((r) =>
        combined.push({
          provider: "tavily",
          url: r.url,
          title: safe(r.title),
          snippet: safe(r.content),
          date: r.publish_date || null,
        })
      );
    }

    // Serper (top 6)
    if (Array.isArray(serper?.organic)) {
      serper.organic.slice(0, 6).forEach((r) =>
        combined.push({
          provider: "serper",
          url: r.link,
          title: safe(r.title),
          snippet: safe(r.snippet),
          date: r.date || null,
        })
      );
    }

    if (combined.length === 0) {
      return {
        ok: false,
        message: "No sources returned from Tavily or Serper",
        tavily,
        serper,
      };
    }

    // 3. PREPARE SOURCES TEXT FOR GROQ
    let src = "";
    combined.forEach((s, i) => {
      src += `${i + 1}) [${s.provider}] ${s.title}\n${s.snippet}\nURL: ${s.url}\n\n`;
    });

    const llmPrompt = `
Fact-check this claim: "${promptText}"

Sources:
${src}

Return EXACTLY one JSON:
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
      "supports_prompt": "yes|no|neutral"
    }
  ]
}
Only use the sources. No extra text.
`;

    // 4. CALL GROQ
    const llm = await runGroq(llmPrompt);

    let assistantText = null;

    if (llm?.choices?.[0]?.message?.content) {
      assistantText = llm.choices[0].message.content;
    } else if (llm?.raw_text) {
      assistantText = llm.raw_text;
    }

    // 5. If JSON failed → fallback
    if (!assistantText || llm?.parse_error) {
      console.warn("→ Groq failed — ruleBased fallback");

      return {
        ok: true,
        fallback: true,
        prompt: promptText,
        combined_sources: combined,
        llm_error: llm,
        result: {
          verdict: "Unverified",
          confidence: 20,
          short_explanation: "Sources se clear evidence nahi mila.",
          evidence: [],
        },
      };
    }

    // 6. SUCCESS — return AI's JSON + sources
    return {
      ok: true,
      fallback: false,
      prompt: promptText,
      combined_sources: combined,
      assistant_raw: assistantText,
      llm_full: llm,
    };
  } catch (err) {
    console.error("fact-check error:", err);
    return { error: err.message };
  }
}
