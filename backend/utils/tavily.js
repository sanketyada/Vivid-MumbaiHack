import fetch from "node-fetch";

export async function tavilySearch(query) {
  const r = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.TAVILY_KEY}`
    },
    body: JSON.stringify({ query, include_answer: true, max_results: 5 })
  });

  return r.json();
}
