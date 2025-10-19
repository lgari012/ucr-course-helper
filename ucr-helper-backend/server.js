import express from "express";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
const port = 8000;

app.use(express.json());
app.use(cors());

// ✅ Initialize GoogleGenAI – this reads GEMINI_API_KEY automatically from .env
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post("/api/analyze", async (req, res) => {
  try {
    const { courseDescription } = req.body;

    if (!courseDescription) {
      return res.status(400).json({ error: "courseDescription is required." });
    }

    // ✅ Using the new .models.generateContent() API
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash", // or gemini-2.0-pro / gemini-1.5-flash if available
      contents: `
        Analyze this UCR course description:
        "${courseDescription}"
        
        Provide:
        - A concise summary
        - A bulleted list of prerequisite topics
        - A list of related keywords
      `,
    });

    // New SDK returns the text directly
    res.json({ analysis: response.text });
  } catch (error) {
    console.error("Error in /api/analyze endpoint:", error);
    res.status(500).send("An error occurred while analyzing the course description.");
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
