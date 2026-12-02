// Human-quality voice for lessons, videos and the interviewer (a Vercel serverless function at /api/tts).
// The voice-service key stays here on the server. Identical lines are cached by Vercel's CDN for a year,
// so each sentence is generated once and then served free.
//
//   GET /api/tts?status=1                 -> { enabled, provider }
//   GET /api/tts?text=Hello&v=a           -> audio/mpeg   (v = "a" Ms Ada, "m" Mr Tunde, "b" second speaker)
//
// Settings (Vercel -> Project -> Settings -> Environment Variables), set ONE of:
//   ELEVENLABS_API_KEY     most natural voices (elevenlabs.io → Profile → API keys)
//     ELEVENLABS_VOICE_A   optional voice id for the teacher (default: Rachel)
//     ELEVENLABS_VOICE_B   optional voice id for a second speaker (default: Adam)
//     ELEVENLABS_VOICE_M   optional voice id for Mr Tunde (default: Josh)
//     ELEVENLABS_MODEL     optional, default eleven_multilingual_v2
//   OPENAI_API_KEY         OpenAI text-to-speech (platform.openai.com → API keys)
//     OPENAI_TTS_MODEL     optional, default gpt-4o-mini-tts
//     OPENAI_TTS_VOICE_A / OPENAI_TTS_VOICE_M / OPENAI_TTS_VOICE_B   optional, default nova / onyx / onyx
const EL = process.env.ELEVENLABS_API_KEY || "";
const OA = process.env.OPENAI_API_KEY || "";
const PROVIDER = EL ? "elevenlabs" : OA ? "openai" : null;
const MAX = 700;

export default async function handler(req, res) {
  const q = req.query || {};
  if (q.status) { res.setHeader("Cache-Control", "no-store"); return res.status(200).json({ enabled: !!PROVIDER, provider: PROVIDER }); }
  if (!PROVIDER) return res.status(501).json({ error: "No voice service is set up. Add ELEVENLABS_API_KEY or OPENAI_API_KEY in Vercel." });
  const text = String(q.text || "").replace(/\s+/g, " ").trim().slice(0, MAX);
  if (!text) return res.status(400).json({ error: "No text." });
  const second = q.v === "b", male = q.v === "m";
  try {
    let r;
    if (PROVIDER === "elevenlabs") {
      const voice = male ? process.env.ELEVENLABS_VOICE_M || "TxGEqnHWrfWFTfGW9XjX" : second ? process.env.ELEVENLABS_VOICE_B || "pNInz6obpgDQGcFmaJgB" : process.env.ELEVENLABS_VOICE_A || "21m00Tcm4TlvDq8ikWAM";
      r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_64`, {
        method: "POST", headers: { "xi-api-key": EL, "Content-Type": "application/json", Accept: "audio/mpeg" },
        body: JSON.stringify({ text, model_id: process.env.ELEVENLABS_MODEL || "eleven_multilingual_v2", voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.25 } }),
      });
    } else {
      r = await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST", headers: { Authorization: `Bearer ${OA}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts", voice: male ? process.env.OPENAI_TTS_VOICE_M || "onyx" : second ? process.env.OPENAI_TTS_VOICE_B || "onyx" : process.env.OPENAI_TTS_VOICE_A || "nova", input: text, response_format: "mp3",
          instructions: second ? "Natural, calm conversational voice." : "Warm, encouraging teacher. Clear, natural pace, friendly and confident." }),
      });
    }
    if (!r.ok) return res.status(502).json({ error: `Voice service ${r.status}: ${(await r.text()).slice(0, 200)}` });
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=31536000, immutable");
    return res.status(200).send(buf);
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e).slice(0, 200) });
  }
}
