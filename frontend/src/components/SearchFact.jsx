import { Search } from "lucide-react";
import { useState } from "react";

export default function SearchBox() {
  const [query, setQuery] = useState("");

  const handleSearch = async () => {
    if (!query.trim()) return;

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      const data = await res.json();
      console.log("Search Result:", data);

      // you can lift this data to parent or update state
    } catch (error) {
      console.error("Search failed:", error);
    }
  };

  return (
    <div className="text-center">
      {" "}
      <div className=" mb-5 w-full max-w-md mx-auto flex items-center border rounded-lg px-3 py-2 bg-white gap-2">
        <Search className="w-5 h-5 text-gray-500" />

        <input
          type="text"
          placeholder="Search any claim, topic or event..."
          className="w-full outline-none text-gray-700 placeholder-gray-400"
          aria-label="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <button
        onClick={handleSearch}
        className="px-3 py-1 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700"
      >
        Search Query
      </button>
    </div>
  );
}
