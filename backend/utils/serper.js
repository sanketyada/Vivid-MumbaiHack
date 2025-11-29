import fetch from "node-fetch";

export async function serperSearch(query) {
  const r = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": process.env.SERPER_KEY
    },
    body: JSON.stringify({ q: query, num: 5 })
  });

  return r.json();
}
