import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * Placeholder endpoint for AI natural language features.
 * In production, plug in your LLM (e.g., OpenAI) and return structured filters or rules.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { mode, text } = req.body || {};
  // Return a trivial echo to keep things deterministic for the assessment
  if (!mode || !text) return res.status(400).json({ error: 'mode and text are required' });
  return res.status(200).json({ mode, text, note: 'Plug in LLM here to parse natural language.' });
}
