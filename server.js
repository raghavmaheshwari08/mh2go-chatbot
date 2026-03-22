require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.post('/chat', async (req, res) => {
  const { messages, system } = req.body;

  try {
    const { default: fetch } = await import('node-fetch');

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GEMINI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'openrouter/auto',
        messages: [
          { role: 'system', content: system },
          ...messages.map(m => ({
            role: m.role === 'model' ? 'assistant' : 'user',
            content: m.parts[0].text
          }))
        ]
      })
    });

    const data = await response.json();
    console.log('OpenRouter response:', JSON.stringify(data)); // shows in CMD

    if (data.choices && data.choices[0]) {
      res.json({
        candidates: [{
          content: {
            parts: [{ text: data.choices[0].message.content }]
          }
        }]
      });
    } else {
      res.json({ error: { message: JSON.stringify(data) } });
    }

  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: { message: err.message } });
  }
});

app.listen(3000, () => console.log('✅ Server running at http://localhost:3000'));