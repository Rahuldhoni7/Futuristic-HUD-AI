import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import OpenAI from "openai";
import fetch from "node-fetch";  // or axios

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function callLlamaAPI(userMessage) {
  // Example: adjust URL, headers, body per actual Llama API docs
  const url = process.env.LLAMA_API_URL; 
  const key = process.env.LLAMA_API_KEY;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${key}`
    },
    body: JSON.stringify({
      model: "llama‑4‑scout",       // example model
      prompt: userMessage
    })
  });
  const data = await response.json();
  return data.choices?.[0]?.text || "No response from Llama";
}

app.post("/chat", async (req, res) => {
  const userMessage = req.body.message;
  if (!userMessage) {
    return res.status(400).json({ error: "Message is required." });
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: userMessage }]
    });
    const botMessage = completion.choices?.[0]?.message?.content;
    return res.json({ message: botMessage });

  } catch (err) {
    console.error("OpenAI error:", err);
    if (err.code === "insufficient_quota" || err.status === 429) {
      try {
        const fallbackMessage = await callLlamaAPI(userMessage);
        return res.json({ message: fallbackMessage });
      } catch (fallbackErr) {
        console.error("Fallback Llama API error:", fallbackErr);
        return res.status(500).json({ error: "Both OpenAI and fallback failed." });
      }
    }
    return res.status(500).json({ error: "Failed to reach OpenAI API." });
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
