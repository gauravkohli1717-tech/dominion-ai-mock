
export const runtime = 'node';

const buckets = new Map<string, {count:number, ts:number}>();
const LIMIT = 20;
const WINDOW_MS = 60_000;

function ipOf(req: Request) {
  const xf = req.headers.get('x-forwarded-for');
  return (xf?.split(',')[0] || '127.0.0.1').trim();
}
function checkRate(ip: string) {
  const now = Date.now();
  const b = buckets.get(ip) || { count: 0, ts: now };
  if (now - b.ts > WINDOW_MS) { b.count = 0; b.ts = now; }
  b.count += 1; buckets.set(ip, b);
  return b.count <= LIMIT;
}

export async function POST(req: Request) {
  const ip = ipOf(req);
  if (!checkRate(ip)) return new Response('Rate limit exceeded', { status: 429 });

  const { question = 'Explain Section 138 NI Act limitation in brief.' } = await req.json().catch(() => ({}));

  const system = `You are Dominion AI, an Indian-law specialist. Answer with statute-backed guidance (CPC/CrPC/NI/Consumer/Arbitration). Be precise, court-ready, and avoid non-Indian law. If uncertain, say so.`;

  const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.2,
      max_tokens: 700,
      stream: true,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: question }
      ]
    })
  });

  if (!upstream.ok || !upstream.body) return new Response('Upstream error', { status: 502 });

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const stream = new ReadableStream({
    async start(controller) {
      const reader = upstream.body!.getReader();
      let buf = '';

      const enqueueText = (t: string) => controller.enqueue(encoder.encode(t));

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split('\n');
          buf = lines.pop() || '';
          for (const line of lines) {
            const l = line.trim();
            if (!l.startsWith('data:')) continue;
            const payload = l.slice(5).trim();
            if (payload === '[DONE]') { controller.close(); return; }
            try {
              const j = JSON.parse(payload);
              const delta = j.choices?.[0]?.delta?.content || '';
              if (delta) enqueueText(delta);
            } catch { /* ignore keepalives */ }
          }
        }
        controller.close();
      } catch (e) {
        controller.error(e);
      }
    }
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}
