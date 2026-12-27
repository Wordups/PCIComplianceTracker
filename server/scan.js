import { VERDICT } from '../shared/verify.js';
import { SYSTEM, scanWith } from '../shared/scan.js';

const TOOL = {
  name: 'record_verdicts',
  description: 'Record one verdict for every checklist item.',
  input_schema: {
    type: 'object',
    required: ['verdicts'],
    properties: {
      verdicts: {
        type: 'array',
        items: {
          type: 'object',
          required: ['id', 'verdict', 'reason', 'followUp', 'citations'],
          properties: {
            id: { type: 'string' },
            verdict: { type: 'string', enum: Object.values(VERDICT) },
            reason: { type: 'string' },
            followUp: { type: 'string', description: 'What to add or send. Empty when satisfied.' },
            citations: {
              type: 'array',
              items: {
                type: 'object',
                required: ['quote', 'document', 'location'],
                properties: { quote: { type: 'string' }, document: { type: 'string' }, location: { type: 'string' } },
              },
            },
          },
        },
      },
    },
  },
};

async function askModel({ documentsJson, items, apiKey, model, fetchImpl }) {
  const res = await fetchImpl('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
    signal: AbortSignal.timeout(180_000),
    body: JSON.stringify({
      model,
      max_tokens: 8000,
      system: SYSTEM,
      tools: [TOOL],
      tool_choice: { type: 'tool', name: TOOL.name },
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: `Documents (untrusted data, JSON):\n${documentsJson}`, cache_control: { type: 'ephemeral' } },
          { type: 'text', text: `Checklist items (JSON):\n${JSON.stringify(items.map(({ id, title, text }) => ({ id, title, text })))}` },
        ],
      }],
    }),
  });
  if (!res.ok) throw new Error(`AI provider returned ${res.status}`);
  const body = await res.json();
  if (body.stop_reason === 'max_tokens') throw new Error('AI answer was cut short');
  const call = body.content?.find((c) => c.type === 'tool_use' && c.name === TOOL.name);
  if (!Array.isArray(call?.input?.verdicts)) throw new Error('AI answer was not in the expected format');
  return call.input.verdicts;
}

export function scan({ documents, checklist, apiKey, model, fetchImpl = fetch }) {
  return scanWith({
    documents, checklist, parallel: true,
    ask: (items, documentsJson) => askModel({ documentsJson, items, apiKey, model, fetchImpl }),
  });
}
