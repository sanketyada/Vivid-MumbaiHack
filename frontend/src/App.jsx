// src/App.jsx
import React, { useState, useEffect } from "react";
import { factCheck, getClaims } from "./services/api";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import PIBNews from "./pages/PIBNews";
import ExpertsBlog from "./pages/ExpertsBlog";
import LiveDiscussions from "./pages/LiveDiscussions";

function App() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [claims, setClaims] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searched, setSearched] = useState(false);

  // "tavily" | "serper" | "fact" | null
  const [loadingType, setLoadingType] = useState(null);

  // -------------------------------
  //  API CALL FUNCTIONS
  // -------------------------------

  async function runTavily() {
    if (!q.trim()) return;
    setLoadingType("tavily");
    setSearched(true);
    setResults([]);

    try {
      const res = await fetch("/api/tavily?q=" + encodeURIComponent(q));
      const data = await res.json();
      setResults(data.results || []);
    } catch (e) {
      console.error(e);
      setResults([]);
    } finally {
      setLoadingType(null);
    }
  }

  async function runSerper() {
    if (!q.trim()) return;
    setLoadingType("serper");
    setSearched(true);
    setResults([]);

    try {
      const res = await fetch("/api/serper?q=" + encodeURIComponent(q));
      const data = await res.json();
      setResults(data.results || []);
    } catch (e) {
      console.error(e);
      setResults([]);
    } finally {
      setLoadingType(null);
    }
  }

  async function runFactCheck() {
    if (!q.trim()) return;
    setLoadingType("fact");
    setSearched(true);
    setResults([]);

    try {
      const res = await fetch("/api/factcheck?q=" + encodeURIComponent(q));
      const data = await res.json();
      setResults(data.results || []);
    } catch (e) {
      console.error(e);
      setResults([]);
    } finally {
      setLoadingType(null);
    }
  }

  // -------------------------------
  //  ENTER KEY ACTION
  //  Default: run full fact-check
  // -------------------------------
  function onKeyDown(e) {
    if (e.key === "Enter") runFactCheck();
  }

  // -------------------------------
  //  LIVE CLAIMS
  // -------------------------------

  useEffect(() => {
    getClaims()
      .then((r) => setClaims(r.claims || []))
      .catch(() => setClaims([]));
  }, []);

  const visibleClaims = (claims || []).slice(0, 5);

  // -------------------------------
  //  MENU HANDLING
  // -------------------------------
  useEffect(() => {
    if (menuOpen) document.body.classList.add("menu-open");
    else document.body.classList.remove("menu-open");
    return () => document.body.classList.remove("menu-open");
  }, [menuOpen]);

  // -------------------------------
  //  TAB STATE
  // -------------------------------
  const [selectedTab, setSelectedTab] = useState("quick");

  return (
    <>
      <Navbar onToggleMenu={() => setMenuOpen((v) => !v)} />

      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1300,
            background: "rgba(0,0,0,0.32)",
          }}
        />
      )}

      <main className="content layout-right relative min-h-screen bg-gray-50">
        <Sidebar
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          onNavigate={(tab) => {
            if (tab) setSelectedTab(tab);
            setMenuOpen(false);
          }}
        />

        <div className="p-6 w-full main-content">
          <div className="tab-container">
            <div className="tabs-row" role="tablist" aria-label="Primary tabs">
              {/* tabs */}
              {["quick", "pib", "blog", "live"].map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={selectedTab === tab}
                  onClick={() => setSelectedTab(tab)}
                  className={`tab-btn ${selectedTab === tab ? "active" : ""}`}
                  type="button"
                >
                  {{
                    quick: "Quick Verify",
                    pib: "PIB Verified",
                    blog: "Experts Blog",
                    live: "Live Discussions",
                  }[tab]}
                </button>
              ))}
            </div>

            <div className="tab-panel">
              {/* QUICK VERIFY TAB */}
              {selectedTab === "quick" && (
                <>
                  <div
                    className="bg-white rounded-xl shadow p-5 mb-6"
                    role="region"
                    aria-label="Quick verify"
                  >
                    <div className="text-lg font-semibold mb-3">
                      Quick Verify
                    </div>

                    <div className="flex gap-3">
                      <input
                        aria-label="Quick verify input"
                        className="flex-1 border border-gray-300 rounded-md px-3 py-2 
                        focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none"
                        placeholder="Type claim or paste text / url..."
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        onKeyDown={onKeyDown}
                        autoComplete="off"
                      />

                      <div className="flex gap-2">
                        <button
                          className="px-3 py-2 rounded-md bg-purple-600 text-white font-medium 
                          hover:bg-purple-700 transition"
                          onClick={runTavily}
                        >
                          {loadingType === "tavily" ? "Running…" : "Tavily"}
                        </button>

                        <button
                          className="px-3 py-2 rounded-md bg-green-600 text-white font-medium 
                          hover:bg-green-700 transition"
                          onClick={runSerper}
                        >
                          {loadingType === "serper" ? "Running…" : "Serper"}
                        </button>

                        <button
                          className="px-3 py-2 rounded-md bg-blue-600 text-white font-medium 
                          hover:bg-blue-700 transition"
                          onClick={runFactCheck}
                        >
                          {loadingType === "fact"
                            ? "Fact-Checking…"
                            : "Fact-Check"}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* RESULTS */}
                  <section
                    className="bg-white rounded-xl shadow p-6 mb-6"
                    aria-label="Search results"
                  >
                    <h2 className="text-2xl font-semibold mb-4">Results</h2>

                    {loadingType && (
                      <div className="text-gray-500">Processing…</div>
                    )}

                    {!loadingType && !searched && (
                      <div className="text-gray-500">
                        No results yet. Try searching above.
                      </div>
                    )}

                    {!loadingType && searched && results.length === 0 && (
                      <div className="text-gray-500">
                        No results found for your query.
                      </div>
                    )}

                    {!loadingType && results.length > 0 && (
                      <ul className="space-y-4">
                        {results.map((r, idx) => (
                          <li
                            key={idx}
                            className="border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow transition"
                          >
                            <div className="text-gray-800 font-medium mb-2">
                              {r.text}
                            </div>

                            <div className="text-sm text-gray-600 mb-2">
                              {r.claimReview?.[0]?.textualRating ||
                                r.claimReview?.[0]?.title ||
                                ""}
                            </div>

                            {r.claimReview?.[0]?.url && (
                              <a
                                href={r.claimReview[0].url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 text-sm font-medium hover:underline"
                              >
                                Read Full Fact Check →
                              </a>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  {/* LIVE NEWS */}
                  <section
                    className="bg-white rounded-xl shadow p-6"
                    aria-label="Live results"
                  >
                    <h2 className="text-2xl font-semibold mb-4">Live News</h2>
                    <ul className="space-y-3" aria-live="polite">
                      {visibleClaims.length === 0 && (
                        <li className="text-gray-500">
                          No live items available
                        </li>
                      )}

                      {visibleClaims.map((c, i) => (
                        <li
                          key={c._id || i}
                          className="border border-gray-200 rounded-lg p-3 shadow-sm"
                        >
                          <div className="text-gray-800 font-medium">
                            {c.text}
                          </div>
                          {c.status && (
                            <div className="text-sm text-gray-600 mt-1">
                              {c.status}
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                </>
              )}

              {selectedTab === "pib" && <PIBNews />}
              {selectedTab === "blog" && <ExpertsBlog />}
              {selectedTab === "live" && <LiveDiscussions />}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default App;
