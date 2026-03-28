# 🔍 DEBUG GUIDE - Ollama Connection Issues

## Lỗi: "Unable to reach Ollama on localhost:11434"

### Step 1: Check Ollama is Running

**Windows:**
```
TaskManager → Look for "OllamaServer" process
Hoặc: netstat -ano | findstr :11434
```

**macOS/Linux:**
```bash
ps aux | grep ollama
lsof -i :11434
```

**Nếu không thấy:**
```bash
# Cài Ollama: https://ollama.ai/download
# Hoặc chạy: ollama serve
```

---

## Step 2: Test Ollama Trực Tiếp

### Test từ Terminal

**Windows (PowerShell):**
```powershell
Invoke-WebRequest -Uri "http://localhost:11434/api/tags" -Method GET
# Hoặc: curl http://localhost:11434/api/tags
```

**macOS/Linux:**
```bash
curl http://localhost:11434/api/tags
```

**Kết quả OK:**
```json
{
  "models": [
    {
      "name": "qwen2.5-coder:1.5b",
      "modified_at": "2024-01-15T10:30:00Z",
      "size": 1234567890,
      "digest": "abc123..."
    }
  ]
}
```

---

## Step 3: Check Server Logs

**Backend (Terminal chạy `pnpm dev`):**
```
[Ollama] Testing connection to http://localhost:11434/api/tags
[Ollama] Response status: 200 OK
[Ollama] Content-Type: application/json
✅ Ollama connection successful - Models available: 1
```

**Hoặc Error:**
```
❌ Ollama returned 404: Not Found
❌ Ollama connection timeout (>5s) - Server not responding
❌ Ollama connection failed: connect ECONNREFUSED 127.0.0.1:11434
```

---

## Step 4: Check Browser Console

Open DevTools (F12 → Console):

**OK:**
```
[Health Check] Starting...
[Health Check] Response status: 200
[Health Check] Response data: {connected: true, status: "connected"}
✅ Toast: "✅ Ollama is connected and ready"
```

**Error:**
```
[Health Check] Error: TypeError: Failed to fetch
🔴 Toast: "Unable to reach Ollama on localhost:11434"
```

---

## Step 5: Common Issues & Solutions

### Issue 1: "Connection Refused"
```
Error: connect ECONNREFUSED 127.0.0.1:11434
```

**Solution:**
```bash
# Kiểm tra Ollama đang chạy?
ps aux | grep ollama

# Nếu không: Chạy Ollama
ollama serve

# Hoặc dùng GUI: Applications → Ollama
```

---

### Issue 2: "Timeout (>5s)"
```
❌ Ollama connection timeout (>5s) - Server not responding
```

**Solution:**
```bash
# Ollama bị crash? Restart:
# Windows: Close Ollama app + reopen
# macOS/Linux: Ctrl+C terminal, then: ollama serve

# Hoặc check port:
lsof -i :11434
kill -9 <PID>  # Kill process blocking port
ollama serve
```

---

### Issue 3: "Port 11434 Already in Use"
```
ERROR: listen tcp :11434: bind: address already in use
```

**Solution:**
```bash
# Find process using port
netstat -ano | findstr :11434

# Kill it
taskkill /PID <PID> /F

# Start Ollama again
ollama serve
```

---

### Issue 4: Model Not Loaded
```
❌ Ollama connection successful - Models available: 0
```

**Solution:**
```bash
# Pull model
ollama pull qwen2.5-coder:1.5b

# Or list available:
ollama list

# Or try different model:
ollama pull mistral
```

---

### Issue 5: "Non-JSON Response"
```
❌ Ollama returned non-JSON response: text/html
```

**Cause:** Ollama returned error page (likely not installed)

**Solution:**
```bash
# Reinstall Ollama
# Windows: https://ollama.ai/download → run installer
# macOS: https://ollama.ai/download → drag to Applications
# Linux: curl https://ollama.ai/install.sh | sh

# Then restart & test
ollama serve
```

---

## Step 6: Full Test Workflow

### 1. Start Ollama
```bash
ollama serve
# Output: Listening on 127.0.0.1:11434
```

### 2. In another terminal - Check models
```bash
ollama list
# Output:
# NAME                    ID              SIZE      MODIFIED
# qwen2.5-coder:1.5b      abc123...       1.0 GB    2 hours ago
```

### 3. Pull model if needed
```bash
ollama pull qwen2.5-coder:1.5b
```

### 4. In another terminal - Start HSE Manager
```bash
cd hse-manager-pro-main
pnpm dev:all
```

### 5. Open browser
```
http://localhost:3000
```

### 6. Click "✨ AI" button

### 7. Click "🔴 Kết nối Ollama"

**Should see:**
```
✅ Toast: "Ollama is connected and ready"
Button changes to: 🟢 Ollama Connected
```

---

## Step 7: Network Debugging

If above doesn't work, try direct network test:

### Check connectivity from Node backend

Run in server terminal:
```bash
# Test fetch from Node
node -e "fetch('http://localhost:11434/api/tags').then(r=>r.json()).then(d=>console.log(d))"
```

If error: Ollama not accessible to Node.js

### Solution:
```bash
# Check if firewall blocking
# Windows Firewall: Allow port 11434
# macOS: System Preferences → Security & Privacy → Firewall

# Or use IP instead of localhost:
# .env: OLLAMA_URL=http://127.0.0.1:11434
```

---

## Environment Check

Verify `.env` file:
```env
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5-coder:1.5b
NODE_ENV=development
```

---

## Quick Restart All

**If stuck, full restart:**

```bash
# 1. Kill all Node processes
taskkill /F /IM node.exe
# or: pkill -f node

# 2. Kill Ollama
taskkill /F /IM ollamaserver.exe
# or: pkill -f ollama

# 3. Start fresh
ollama serve
# Wait 5 seconds...

# 4. In new terminal
cd hse-manager-pro-main
pnpm dev:all
```

---

## 📊 Expected Logs

**Backend (pnpm dev):**
```
[API] GET /api/ai/health - Checking Ollama connection...
[Ollama] Testing connection to http://localhost:11434/api/tags
[Ollama] Response status: 200 OK
[Ollama] Content-Type: application/json
✅ Ollama connection successful - Models available: 1
[API] GET /api/ai/health - Ollama connected: true
```

**Browser Console (F12):**
```
[Health Check] Starting...
[Health Check] Response status: 200
[Health Check] Response data: {connected: true, status: "connected"}
```

**Toast notification:**
```
✅ Ollama is connected and ready
```

---

## 🆘 Still Not Working?

Paste this in browser console and share output:

```javascript
// Check all endpoints
Promise.all([
  fetch('/api/ai/health').then(r => r.json()),
  fetch('http://localhost:11434/api/tags').then(r => r.json()).catch(e => ({error: e.message}))
]).then(results => {
  console.log('Frontend → Backend:', results[0]);
  console.log('Direct Ollama:', results[1]);
  console.log(JSON.stringify(results));
})
```

Copy output to issue report.

---

**Need Help?**
- Check OLLAMA_SETUP.md for installation
- Check AI_SYSTEM_FIX_COMPLETE.md for architecture
- Backend logs: Terminal running `pnpm dev`
- Browser logs: F12 → Console
