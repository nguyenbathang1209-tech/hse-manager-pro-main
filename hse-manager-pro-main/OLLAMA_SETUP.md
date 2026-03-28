# Ollama Setup Guide

## Cài Đặt & Chạy Ollama

### 1. Download Ollama
- Windows: https://ollama.ai/download
- macOS: https://ollama.ai/download
- Linux: `curl https://ollama.ai/install.sh | sh`

### 2. Chạy Ollama Server

**Windows/macOS (GUI):**
- Mở ứng dụng Ollama từ Start Menu / Applications

**Linux/Command Line:**
```bash
ollama serve
```

Ollama sẽ chạy tại `http://localhost:11434`

### 3. Pull Model

Mở terminal/PowerShell mới và chạy:
```bash
ollama pull qwen2.5-coder:1.5b
```

Hoặc model khác:
```bash
ollama pull mistral
ollama pull neural-chat
```

### 4. Verify Connection

Kiểm tra Ollama đang chạy:
```bash
curl http://localhost:11434/api/tags
```

Nếu trả về JSON thì Ollama hoạt động ✅

### 5. Start HSE Manager

```bash
pnpm dev:all
```

Hoặc riêng từng terminal:
- Terminal 1: `pnpm dev` (Backend)
- Terminal 2: `pnpm dev:client` (Frontend)

### 6. Test AI Assistant

1. Mở http://localhost:3000
2. Click nút "✨ AI" góc dưới phải
3. Click "🔴 Kết nối Ollama" → Nên chuyển thành "🟢 Ollama Connected"
4. Gõ: "Tạo nhắc nhở kiểm tra máy ngày mai"
5. Xem kết quả

## Troubleshooting

### Lỗi: "Unable to reach Ollama"
- ✅ Ollama có chạy không? → `ollama serve`
- ✅ URL đúng không? → Default: `http://localhost:11434`
- ✅ Port 11434 có bị block? → Kiểm tra firewall

### Lỗi: "<!doctype html>... is not valid JSON"
- Ollama server không chạy → Chạy `ollama serve`
- Hoặc: Model chưa được pull → Chạy `ollama pull qwen2.5-coder:1.5b`

### Chậm lần đầu
- Model cần download/load → Chờ 30-60s
- CPU/GPU có thể bị yếu → Sử dụng model nhỏ hơn

## Environment Variables

File `.env`:
```
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5-coder:1.5b
```

## Available Models

- `qwen2.5-coder:1.5b` (Tốt cho code/JSON)
- `mistral` (Cân bằng tốc độ/chất lượng)
- `neural-chat` (Tốt cho hội thoại)
- `dolphin-mixtral` (Mạnh nhất, cần GPU)
