import React, { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { getAIConfig, saveAIConfig, testAIConnection, AIConfig } from '@/lib/aiService';

export default function AISettings() {
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [connected, setConnected] = useState(false);
  const [config, setConfig] = useState<AIConfig>({
    provider: 'ollama',
    model: 'qwen2.5-coder:1.5b',
    baseUrl: 'http://localhost:11434',
  });

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const cfg = await getAIConfig();
      setConfig(cfg);
    } catch (error) {
      console.error('Failed to load config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      const result = await testAIConnection(config);
      setConnected(result.connected);
      if (result.connected) {
        toast.success('✅ AI connection successful');
      } else {
        toast.error('❌ AI connection failed: ' + (result.error || 'Unknown error'));
      }
    } catch (error) {
      toast.error('Test failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const success = await saveAIConfig(config);
      if (success) {
        toast.success('✅ Settings saved');
      } else {
        toast.error('❌ Failed to save settings');
      }
    } catch (error) {
      toast.error('Error: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header title="AI Settings" />
        <div className="flex items-center justify-center p-8">
          <Loader2 className="animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="AI Settings" />
      <div className="p-8">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6">
          {/* Provider Selection */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">AI Provider</label>
            <div className="flex gap-4">
              {['ollama', 'openrouter'].map((provider) => (
                <button
                  key={provider}
                  onClick={() => setConfig({ ...config, provider: provider as any })}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    config.provider === provider
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {provider === 'ollama' ? '🖥️ Ollama' : '🌐 OpenRouter'}
                </button>
              ))}
            </div>
          </div>

          {/* Model Input */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Model</label>
            <input
              type="text"
              value={config.model}
              onChange={(e) => setConfig({ ...config, model: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., qwen2.5-coder:1.5b"
            />
          </div>

          {/* Base URL Input */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Base URL</label>
            <input
              type="text"
              value={config.baseUrl}
              onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="http://localhost:11434"
            />
          </div>

          {/* API Key Input (for OpenRouter) */}
          {config.provider === 'openrouter' && (
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">API Key</label>
              <input
                type="password"
                value={config.apiKey || ''}
                onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Your OpenRouter API key"
              />
            </div>
          )}

          {/* Status */}
          <div className="mb-6 p-4 bg-gray-100 rounded-lg">
            <div className="flex items-center gap-2">
              {connected ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span className="text-green-600 font-medium">✅ Connected</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  <span className="text-red-600 font-medium">🔴 Disconnected</span>
                </>
              )}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleTest}
              disabled={testing}
              className="flex-1 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {testing && <Loader2 className="animate-spin h-4 w-4" />}
              {testing ? 'Testing...' : 'Test Connection'}
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
