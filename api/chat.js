export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { inputs, parameters } = req.body;
  const geminiKey = process.env.GOOGLE_API_KEY || "AIzaSyCZnsplkpuGzqGM4jYrelesYr7462DBLjw";

  try {
    // Using Gemini 1.5 Flash via REST API
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`;
    
    const geminiResponse = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: inputs }]
        }],
        generationConfig: {
          temperature: parameters?.temperature || 0.3,
          maxOutputTokens: 500,
        }
      })
    });

    if (geminiResponse.ok) {
      const data = await geminiResponse.json();
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response from AI";
      // Return in HF format for frontend compatibility
      return res.status(200).json([{ generated_text: content }]);
    }
    
    const errText = await geminiResponse.text();
    console.error('Gemini error:', geminiResponse.status, errText);
    return res.status(geminiResponse.status).json({ error: 'Gemini failed', details: errText });
  } catch (e) {
    return res.status(500).json({ error: 'AI processing failed', message: e.message });
  }
}
