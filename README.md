# NeuralChat — AI Chatbot

A **ChatGPT-style AI chatbot** built with plain HTML/CSS/JS (frontend) and Node.js + Express (backend), powered by OpenAI's **GPT-4o Mini** model.

---

## ✨ Features

- 🌙 Modern dark UI with animated typing indicator
- 💬 Full conversation context (AI remembers chat history)
- 📜 Session history saved in sidebar
- 🧹 Clear chat & new chat buttons
- 📱 Fully responsive (mobile-friendly)
- 🔒 API key secured server-side (never exposed to browser)
- 💡 Quick-start suggestion chips
- ✍️ Markdown rendering (bold, italic, code blocks)

---

## 📁 Project Structure

```
neuralchat/
├── index.html        ← Frontend markup
├── style.css         ← Styles (dark theme, responsive)
├── script.js         ← Frontend logic (send/receive messages, UI)
├── server.js         ← Node.js/Express backend + OpenAI API call
├── package.json      ← npm config & dependencies
├── .env              ← Your secret API key (you create this)
├── .env.example      ← Template for .env (safe to share/commit)
└── .gitignore        ← Keeps node_modules & .env out of git
```

---

## 🚀 Setup & Run (Step-by-Step)

### Prerequisites
- **Node.js v18 or later** → [nodejs.org](https://nodejs.org)
- An **OpenAI API key** → [platform.openai.com/api-keys](https://platform.openai.com/api-keys)

---

### Step 1 — Clone / Download

```bash
# If using git
git clone https://github.com/your-username/neuralchat.git
cd neuralchat

# Or just unzip the downloaded folder and open a terminal there
```

---

### Step 2 — Install Dependencies

```bash
npm install
```

This installs:
| Package | Purpose |
|---------|---------|
| `express` | Web server framework |
| `openai` | Official OpenAI Node.js SDK |
| `dotenv` | Loads `.env` file into `process.env` |
| `cors` | Allows cross-origin requests |
| `nodemon` *(dev)* | Auto-restarts server on file changes |

---

### Step 3 — Create Your `.env` File

```bash
# Copy the example file
cp .env.example .env
```

Then open `.env` and replace the placeholder with your real key:

```env
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
PORT=3000
```

> ⚠️ **Never share your `.env` file or commit it to git.** The `.gitignore` already excludes it.

---

### Step 4 — Start the Server

```bash
# Production start
npm start

# Development (auto-restarts on changes)
npm run dev
```

You should see:
```
✅  NeuralChat server running at http://localhost:3000
```

---

### Step 5 — Open in Browser

Visit **[http://localhost:3000](http://localhost:3000)** — the chatbot is ready!

---

## 🔧 Customisation

| File | What to change |
|------|---------------|
| `server.js` → `SYSTEM_PROMPT` | Change the AI's personality/instructions |
| `server.js` → `model` | Swap to `gpt-4o`, `gpt-3.5-turbo`, etc. |
| `server.js` → `max_tokens` | Limit or extend reply length |
| `server.js` → `temperature` | 0 = precise, 1 = creative |
| `style.css` → `:root` variables | Retheme colors with CSS variables |

---

## 🛡️ Security Notes

- The OpenAI API key is stored only in `.env` on the server — it is **never sent to the browser**.
- The frontend calls `/chat` on your own server; the server calls OpenAI.
- Before deploying publicly, restrict CORS in `server.js` to your domain.

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| `OPENAI_API_KEY is missing` | Create `.env` with your key (Step 3) |
| `401 Unauthorized` | Your API key is invalid or expired |
| `429 Too Many Requests` | You've hit the rate limit — wait a moment |
| Port 3000 already in use | Change `PORT=3001` in `.env` |
| `Cannot find module 'openai'` | Run `npm install` again |

---

## 📄 License

MIT — free to use and modify.
