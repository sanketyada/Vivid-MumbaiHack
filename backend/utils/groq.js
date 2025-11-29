import fetch from "node-fetch";

export async function runGroq(prompt) {
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.GROQ_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: "You are a fact-checker." },
        { role: "user", content: prompt }
      ],
      temperature: 0
    })
  });

  return r.json();
}
