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
  const hfToken = process.env.VITE_AI_TOKEN || process.env.AI_TOKEN;
  const openRouterKey = process.env.OPENROUTER_API_KEY;

  // Try Hugging Face first
  if (hfToken) {
    try {
      const hfResponse = await fetch(
        'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${hfToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ inputs, parameters }),
        }
      );

      if (hfResponse.ok) {
        const data = await hfResponse.json();
        return res.status(200).json(data);
      }
      
      console.error('HF API error:', hfResponse.status, await hfResponse.text());
    } catch (e) {
      console.error('HF Fetch error:', e.message);
    }
  }

  // Fallback to OpenRouter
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
          model: 'google/gemma-2-9b-it:free',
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
    return res.status(orResponse.status).json({ error: 'OpenRouter failed', details: errText });
  } catch (e) {
    return res.status(500).json({ error: 'All AI providers failed', message: e.message });
  }
}
