require("dotenv").config();
const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();
const port = process.env.PORT || 5000;

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.use(cors());
app.use(express.json());

//OpenAI Endpoint
app.post("/api/chat", async (req, res) => {
  const { mood, need, message } = req.body;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content:
            "Jesteś empatycznym asystentem AI, który oferuje wsparcie i zrozumienie użytkownikom.",
        },
        {
          role: "user",
          content: `Czuję ${mood} i potrzebuję ${need}. Proszę, odpowiedz mi szczegółowo i pomóż mi zrozumieć moje uczucia. Oto moja wiadomość: "${message}".`,
        },
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    const aiResponse = response.choices[0].message.content.trim();
    res.json({ message: aiResponse });
  } catch (error) {
    console.error("Error connecting to OpenAI", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
