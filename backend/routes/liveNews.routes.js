import express from "express";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

router.get("/search", async (req, res) => {
  try {
    const query = req.query.q ||'tesla&from=2025-10-29';

    if (!query) {
      return res.status(400).json({ success: false, message: "Query missing" });
    }

    const apiKey = process.env.NEWS_API_KEY;

    const url = `https://newsapi.org/v2/everything?q=${query}&sortBy=publishedAt&apiKey=${apiKey}`;

    const response = await axios.get(url);

    return res.json({
      success: true,
      articles: response.data.articles,
      totalResults: response.data.totalResults
    });

  } catch (error) {
    console.error("News API Error:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch news" });
  }
});

export default router;
