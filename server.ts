import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// --- API ROUTES ---

// 1. AI Guitar Tutor Chat Endpoint
app.post('/api/tutor/chat', async (req, res) => {
  try {
    const { message, userContext } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const systemInstruction = `You are Virtuoso, a world-class supportive Guitar Tutor specializing in fast-track pop guitar and classical guitar technique.
The user is learning open chords (Em, G, C, D, Am, A, E, Fmaj7, Dm, etc.), finger placement, chord transitions, and finger isolation warmups like the Spider Technique.
Current User Context: ${JSON.stringify(userContext || {})}.

Keep responses encouraging, clear, concise, and structured. Use bullet points when suggesting steps.
When discussing classical guitar, note that classical guitars have wider necks and nylon strings, so arching fingers high in a 'C' clamp, keeping thumb centered behind the neck, and pressing with finger tips is crucial!
When giving song suggestions, specify capo placement and chord progressions.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: message,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "I'm here to help you master guitar! Could you tell me more about what chord or technique you're working on?";

    // Suggest 3 quick follow-up prompts
    const suggestionsPrompt = `Based on this guitar lesson answer, generate 3 short natural follow-up question chips for the user (e.g. "How to fix buzzing on C chord?", "Show me a 5-min finger warmup", "What songs can I play with G and Em?"). Return ONLY a JSON array of strings.`;
    
    let suggestedChips: string[] = [
      "How to fix buzzing string sounds?",
      "Suggest a 15-minute practice plan",
      "Which chords should I learn next?"
    ];

    try {
      const chipRes = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: `${replyText}\n\n${suggestionsPrompt}`,
      });
      const parsed = JSON.parse(chipRes.text?.trim() || '[]');
      if (Array.isArray(parsed) && parsed.length > 0) {
        suggestedChips = parsed.slice(0, 3);
      }
    } catch {
      // Fallback chips used
    }

    res.json({
      text: replyText,
      suggestions: suggestedChips,
    });
  } catch (error) {
    console.error('Gemini Chat Error:', error);
    res.status(500).json({
      error: 'Failed to generate tutor response. Please check your network or try again.',
    });
  }
});

// 2. Custom Practice Routine Generator
app.post('/api/tutor/routine', async (req, res) => {
  try {
    const { availableMinutes, targetChords, weakTransitions } = req.body;

    const prompt = `Design a tailored guitar practice routine for a session of ${availableMinutes || 15} minutes.
Target Chords: ${(targetChords || ['G', 'C', 'Em', 'D']).join(', ')}.
Weak Transitions: ${(weakTransitions || ['G to D', 'C to G']).join(', ')}.

Provide a structured routine with 3 timed modules including:
1. Warmup & Spider Technique (finger isolation)
2. Muscle Memory & Slow-mo Switches
3. Rhythm & Song Application.

Format as clear bullet points with concise actionable instructions.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are an expert guitar routine composer. Keep responses direct, motivating, and neatly structured.",
      },
    });

    res.json({ routineText: response.text });
  } catch (error) {
    console.error('Routine Generator Error:', error);
    res.status(500).json({ error: 'Failed to generate custom routine' });
  }
});

// --- VITE & SERVER SETUP ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
