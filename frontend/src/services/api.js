const API = 'http://localhost:3000/api';

// 🟦 Tavily (POST)
export async function tavilySearch(query) {
  const res = await fetch(`${API}/tavily`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query })
  });
  return res.json();
}

// 🟩 Serper (POST)
export async function serperSearch(query) {
  const res = await fetch(`${API}/serper`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query })
  });
  return res.json();
}

// 🔥 Full Fact-Check (Groq + fallback) — POST
export async function factCheck(query) {
  const res = await fetch(`${API}/fact-check`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ claim: query })
  });
  return res.json();
}

export async function getClaims() {
  const res = await fetch(`${API}/claims`);
  return res.json();
}
