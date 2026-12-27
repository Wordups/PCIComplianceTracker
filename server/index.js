import { createApp } from './app.js';

const { ANTHROPIC_API_KEY, SCAN_MODEL = 'claude-sonnet-5-6', ACCESS_CODE, HOST = '127.0.0.1', PORT = '8787' } = process.env;
if (!['127.0.0.1', 'localhost', '::1'].includes(HOST) && !ACCESS_CODE) {
  console.error('Set ACCESS_CODE before opening this server to other machines.');
  process.exit(1);
}
createApp({ apiKey: ANTHROPIC_API_KEY, model: SCAN_MODEL, accessCode: ACCESS_CODE })
  .listen(Number(PORT), HOST, () => console.log(`Compliance scan on http://${HOST}:${PORT} (scanning ${ANTHROPIC_API_KEY ? 'on' : 'off: no API key'})`));
