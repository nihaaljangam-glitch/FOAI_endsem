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
  // Use OpenRouter for best reliability
  const openRouterKey = process.env.OPENROUTER_API_KEY;

  try {
    const orResponse = await fetch(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openRouterKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://iss-dashboard-ten.vercel.app',
          'X-Title': 'ISS Dashboard',
        },
        body: JSON.stringify({
          model: 'mistralai/mistral-7b-instruct', // Standard stable model
          messages: [
            { role: 'user', content: inputs }
          ],
          temperature: parameters?.temperature || 0.3,
        }),
      }
    );

    if (orResponse.ok) {
      const data = await orResponse.json();
      const content = data.choices[0]?.message?.content || "No response from AI";
      // Return in HF format for frontend compatibility
      return res.status(200).json([{ generated_text: content }]);
    }
    
    const errText = await orResponse.text();
    console.error('OpenRouter error:', orResponse.status, errText);
    
    // Final fallback to a very common model if first one fails
    const fallbackResponse = await fetch(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openRouterKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemma-2-9b-it', 
          messages: [{ role: 'user', content: inputs }],
        }),
      }
    );

    if (fallbackResponse.ok) {
      const data = await fallbackResponse.json();
      const content = data.choices[0]?.message?.content || "No response from AI";
      return res.status(200).json([{ generated_text: content }]);
    }

    return res.status(orResponse.status).json({ error: 'AI providers failed', details: errText });
  } catch (e) {
    return res.status(500).json({ error: 'AI processing failed', message: e.message });
  }
}
