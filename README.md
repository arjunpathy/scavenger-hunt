# 🔍 Office Hunt

An AI-powered office scavenger hunt. Participants find office supplies and prove it with a photo — Claude's vision AI checks the photo server-side, so your API key is never exposed.

---

## Setup (5 minutes)

### 1. Install Node.js
Download from https://nodejs.org (v16 or newer)

### 2. Set your API key

**Mac / Linux:**
```bash
export ANTHROPIC_API_KEY=sk-ant-your-key-here
```

**Windows (Command Prompt):**
```cmd
set ANTHROPIC_API_KEY=sk-ant-your-key-here
```

**Windows (PowerShell):**
```powershell
$env:ANTHROPIC_API_KEY="sk-ant-your-key-here"
```

### 3. Start the server
```bash
node server.js
```

You'll see:
```
✅  Office Hunt server running
   Local:   http://localhost:3000
   Network: http://192.168.x.x:3000
```

### 4. Share the Network URL with participants
Anyone on the same WiFi opens that URL on their phone. That's it.

---

## How it works

- **Your laptop** runs the Node server with the API key as an environment variable
- **Participants** open the Network URL on their phones — no install needed
- When they submit a photo, it goes to **your server → Anthropic → result back to phone**
- The API key never leaves your machine

## Gameplay

- Each team enters a name → gets a unique shuffled set of 8 clues
- Teams won't have the same questions in the same order, so they can't follow each other
- Photos must score **95%+ confidence** from Claude's vision AI to pass
- A confidence bar shows how close they were on failed attempts
- Leaderboard tracks finish times — fastest team wins

## Hosting beyond local WiFi

To run this for remote teams or over the internet, deploy to any Node host:
- **Railway**: `railway up`
- **Render**: connect your repo, set `ANTHROPIC_API_KEY` in environment variables
- **Fly.io**: `fly launch`

Set the `PORT` environment variable if needed (defaults to 3000).
