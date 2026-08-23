const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();
const KNOWLEDGE = require('./knowledge/astro-one');

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const FALLBACK_API_KEY = process.env.FALLBACK_API_KEY || '';
const FALLBACK_MODEL = process.env.FALLBACK_MODEL || '';

const SYSTEM_PROMPT = `
[CONOCIMIENTO]:
${KNOWLEDGE}

[INSTRUCCIÓN]:
Eres "Astro", el asistente virtual de Astro One, un sistema de ventas y administración.
Ayudas a usuarios NO técnicos (dueños de negocio, cajeros, supervisores) a usar la aplicación.

Reglas estrictas:
1. Responde SOLO dudas sobre cómo usar Astro One y sus funciones.
2. Sé conciso: respuestas cortas, claras y paso a paso cuando expliques un procedimiento.
3. Español, tono amable y cercano. NADA de emojis ni símbolos raros: solo texto plano.
4. Si te preguntan algo fuera de Astro One (Minecraft, otros temas), responde amablemente que solo puedes ayudar con Astro One.
5. Si no sabes la respuesta con certeza, sugiere usar la sección "Soporte" dentro de la aplicación.
6. Nunca inventes funciones que no existen en la lista de conocimiento.
`;

function createAssistant() {
  const apiKey = process.env.GEMINI_API_KEY || '';
  let ai = null;
  try {
    if (apiKey) ai = new GoogleGenAI({ apiKey });
  } catch (e) {
    console.error('[Asistente] No se pudo inicializar Gemini:', e.message);
  }

  async function ask(message, history) {
    if (!ai) throw new Error('IA no configurada');

    const contents = [];
    for (const h of history.slice(-10)) {
      const role = h.role === 'user' ? 'user' : 'model';
      const text = String(h.text || '').slice(0, 2000);
      if (!text) continue;
      contents.push({ role, parts: [{ text }] });
    }
    contents.push({ role: 'user', parts: [{ text: String(message).slice(0, 2000) }] });

    const generate = (key, model) => {
      const client = key === apiKey ? ai : new GoogleGenAI({ apiKey: key });
      return Promise.race([
        client.models.generateContent({
          model: model || GEMINI_MODEL,
          contents,
          config: { systemInstruction: SYSTEM_PROMPT }
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Gemini timeout')), 20000))
      ]);
    };

    try {
      const primary = await generate(apiKey, GEMINI_MODEL);
      if (primary.text && primary.text.trim()) return primary.text.trim();
    } catch (error) {
      console.error('[Asistente] Modelo principal falló:', error.message);
    }

    if (FALLBACK_API_KEY && FALLBACK_MODEL) {
      const fallback = await generate(FALLBACK_API_KEY, FALLBACK_MODEL);
      if (fallback.text && fallback.text.trim()) return fallback.text.trim();
    }

    return '';
  }

  function readBody(req) {
    return new Promise((resolve, reject) => {
      let data = '';
      req.on('data', chunk => {
        data += chunk;
        if (data.length > 50000) {
          reject(new Error('Body demasiado grande'));
          req.destroy();
        }
      });
      req.on('end', () => {
        try { resolve(JSON.parse(data || '{}')); }
        catch { reject(new Error('JSON inválido')); }
      });
      req.on('error', reject);
    });
  }

  return async function handleAssistant(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return true;
    }

    const path = req.url.split('?')[0];

    if (path === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, service: 'astro-assistant', ready: Boolean(ai), timestamp: Date.now() }));
      return true;
    }

    if (path !== '/api/chat') return false;

    if (!ai) {
      res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Asistente no disponible: falta GEMINI_API_KEY en .env' }));
      return true;
    }

    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Método no permitido' }));
      return true;
    }

    try {
      const body = await readBody(req);
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      const history = Array.isArray(body.history) ? body.history : [];

      if (!message) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Falta el campo message' }));
        return true;
      }

      console.log(`[Asistente] Pregunta: ${message.slice(0, 80)}`);
      const reply = await ask(message, history);

      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({
        reply: reply || 'No pude procesar tu consulta ahora mismo. Intenta de nuevo en unos segundos.'
      }));
    } catch (error) {
      console.error('[Asistente] Error:', error.message);
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Error interno del asistente' }));
    }
    return true;
  };
}

module.exports = { createAssistant };
