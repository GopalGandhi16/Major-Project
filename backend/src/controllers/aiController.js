import path from 'path';
import { fileURLToPath } from 'url';
import { execFile } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PYTHON_GENERATE_SCRIPT = path.resolve(__dirname, '../../../scripts/generate_answer.py');
const RAG_SERVICE_URL = process.env.RAG_SERVICE_URL || 'http://127.0.0.1:5005';

/**
 * POST /api/v1/ai/chat
 * RAG-grounded LLM question answering with source citations
 */
export const chatWithPlacementAI = async (req, res, next) => {
  try {
    const { question, conversationHistory } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Question string is required.'
      });
    }

    const cleanQuestion = question.trim();
    const cleanHistory = Array.isArray(conversationHistory) ? conversationHistory : [];

    // 1. Fast path: try persistent warm Python RAG service if running (quick check)
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1000);
      const fastRes = await fetch(`${RAG_SERVICE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: cleanQuestion, conversationHistory: cleanHistory }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (fastRes.ok) {
        const parsed = await fastRes.json();
        return res.json({
          success: true,
          answer: parsed.answer,
          sources: parsed.sources || [],
          confidence: parsed.confidence,
          insufficient_context: Boolean(parsed.insufficient_context),
          llm_provider: parsed.llm_provider
        });
      }
    } catch {
      // Warm service not running — fall back to direct Python invocation
    }

    // 2. Fallback path: spawn Python script directly
    const payload = JSON.stringify({
      question: cleanQuestion,
      conversationHistory: cleanHistory
    });

    const args = [PYTHON_GENERATE_SCRIPT, '--payload', payload, '--json'];
    const env = { ...process.env };

    execFile('python', args, { env, maxBuffer: 1024 * 1024 * 10, timeout: 90000 }, (error, stdout, stderr) => {
      if (error) {
        console.error('Python generate_answer execution error:', error, stderr);
        return res.status(500).json({
          success: false,
          message: 'Error executing placement AI question answering.',
          error: error.message
        });
      }

      try {
        const jsonStartIndex = stdout.indexOf('{');
        const jsonEndIndex = stdout.lastIndexOf('}');
        if (jsonStartIndex === -1 || jsonEndIndex === -1) {
          throw new Error('No valid JSON output received from Python script.');
        }

        const jsonStr = stdout.substring(jsonStartIndex, jsonEndIndex + 1);
        const parsed = JSON.parse(jsonStr);

        return res.json({
          success: true,
          answer: parsed.answer,
          sources: parsed.sources || [],
          confidence: parsed.confidence,
          insufficient_context: Boolean(parsed.insufficient_context),
          llm_provider: parsed.llm_provider
        });
      } catch (parseErr) {
        console.error('Failed to parse generate_answer JSON output:', parseErr, stdout);
        return res.status(500).json({
          success: false,
          message: 'Failed to parse AI answer response.',
          error: parseErr.message
        });
      }
    });
  } catch (error) {
    next(error);
  }
};
