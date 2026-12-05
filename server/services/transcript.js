// Keep only well-formed { role: 'user' | 'assistant', content } entries.
function cleanTranscript(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((m) => ['user', 'assistant'].includes(m?.role) && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.trim() }));
}

// Fallback when the browser didn't capture a transcript: read it from Vapi's call record.
async function fetchVapiTranscript(callId) {
  try {
    const res = await fetch(`https://api.vapi.ai/call/${encodeURIComponent(callId)}`, {
      headers: { Authorization: `Bearer ${process.env.VAPI_PRIVATE_KEY}` },
    });
    const call = await res.json();
    const messages = call.artifact?.messages || call.messages || [];
    return cleanTranscript(messages.map((m) => ({ role: m.role === 'bot' ? 'assistant' : m.role, content: m.message })));
  } catch (err) {
    console.error('Vapi transcript fallback failed:', err.message);
    return [];
  }
}

// Use Groq to interpret/normalize a messy transcript — predicts what the user likely meant.
async function normalizeTranscript(transcript) {
  if (!Array.isArray(transcript) || transcript.length === 0) return [];

  const formatted = transcript
    .filter((m) => ['user', 'assistant'].includes(m?.role) && typeof m.content === 'string')
    .map((m) => `${m.role === 'assistant' ? 'Interviewer' : 'Candidate'}: ${m.content}`)
    .join('\n');

  const prompt = `You are helping a mock interview platform understand a user's speech that may contain errors, omissions, or unclear parts. The transcript below is from a voice interview. Your task is to interpret what the user likely meant to say, correcting errors and filling in reasonable inferences, while keeping the meaning as close as possible to the original. Respond with ONLY a JSON object of exactly this shape:\n{\n  "messages": [\n    {"role": "user"|"assistant", "content": "..."},\n    ...\n  ]\n}\n\nTranscript:\n${formatted}`;

  try {
    const data = await groqJson(prompt, '');
    const messages = data.messages || [];
    return messages.map((m) => ({
      role: m.role === 'user' || m.role === 'assistant' ? m.role : 'user',
      content: typeof m.content === 'string' ? m.content.trim() : String(m.content),
    }));
  } catch (err) {
    console.error('Transcript normalization failed:', err.message);
    return transcript; // fallback: return original if normalization fails
  }
}

module.exports = { cleanTranscript, fetchVapiTranscript, normalizeTranscript };
