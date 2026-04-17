
const express    = require('express');  
const cors       = require('cors');     
const dotenv     = require('dotenv');  
const OpenAI     = require('openai');   
const path       = require('path');     

dotenv.config();

if (!process.env.OPENAI_API_KEY) {
  console.error('\n❌  OPENAI_API_KEY is missing from your .env file.');
  console.error('    Create a .env file in the project root with:\n');
  console.error('    OPENAI_API_KEY=sk-...\n');
  process.exit(1);  
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());                    
app.use(express.json());            
app.use(express.static(__dirname)); 

const SYSTEM_PROMPT = `You are NeuralChat, a helpful, knowledgeable, and friendly AI assistant.
You give clear, concise, and accurate answers.
When writing code, use markdown code fences with the language name (e.g. \`\`\`python).
Keep responses focused and avoid unnecessary filler text.`;


app.post('/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Request body must include a non-empty "messages" array.' });
    }

    
    const sanitised = messages.map(({ role, content }) => {
      if (!['user', 'assistant', 'system'].includes(role)) {
        throw new Error(`Invalid role: ${role}`);
      }
      return { role, content: String(content) };
    });

    
    const completion = await openai.chat.completions.create({
      model:       'gpt-4o-mini',   
      max_tokens:  1024,            
      temperature: 0.7,             
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...sanitised               
      ]
    });

    const reply = completion.choices[0]?.message?.content?.trim() ?? '';

    if (!reply) {
      return res.status(502).json({ error: 'OpenAI returned an empty response.' });
    }

    return res.json({ reply });

  } catch (error) {
    console.error('[/chat error]', error.message);

    if (error.status === 401) {
      return res.status(401).json({ error: 'Invalid OpenAI API key. Check your .env file.' });
    }
    if (error.status === 429) {
      return res.status(429).json({ error: 'Rate limit reached. Please wait a moment and try again.' });
    }
    if (error.status === 503) {
      return res.status(503).json({ error: 'OpenAI service is temporarily unavailable. Try again soon.' });
    }

   
    return res.status(500).json({ error: error.message || 'An unexpected error occurred.' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n✅  NeuralChat server running at http://localhost:${PORT}\n`);
});
