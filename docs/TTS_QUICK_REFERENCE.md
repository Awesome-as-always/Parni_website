# TTS Solutions Quick Reference Guide

## Provider Comparison Matrix

| Feature | OpenAI | Cartesia | ElevenLabs | Azure | Google |
|---------|---------|----------|------------|-------|--------|
| **Quality** | ★★★★☆ | ★★★★☆ | ★★★★★ | ★★★☆☆ | ★★☆☆☆ |
| **Latency** | ~200ms | **40ms** | 75ms | ~300ms | ~500ms |
| **Price/30K chars** | **$0.45-0.90** | $0.72 | $9.00 | Free→$0.90 | Free→$0.30 |
| **Languages** | 50+ | 15 | 32 | 40+ | 30+ |
| **Voice Cloning** | ❌ | ✅ (3s) | ✅ (10s) | ❌ | ❌ |
| **Customization** | ❌ | ✅ | ✅ | ✅ | Limited |
| **Setup Complexity** | ⭐ | ⭐⭐ | ⭐⭐ | ⭐⭐⭐ | ⭐⭐ |

## Quick Decision Tree

```
Need voice cloning?
├─ YES → Cartesia (fast, 3s) or ElevenLabs (quality, 10s)
└─ NO → Need ultra-low latency?
    ├─ YES → Cartesia (40ms)
    └─ NO → Budget conscious?
        ├─ YES → OpenAI ($0.45-0.90) or Azure (free tier)
        └─ NO → ElevenLabs (best quality)
```

## Integration Code Snippets

### OpenAI (Recommended for Most Use Cases)
```javascript
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const audio = await openai.audio.speech.create({
  model: "tts-1-hd",
  voice: "fable",
  input: blogContent
});
```

### Cartesia (For Real-time/Interactive)
```javascript
const response = await fetch('https://api.cartesia.ai/v1/audio/synthesis', {
  headers: { 'Authorization': `Bearer ${CARTESIA_KEY}` },
  body: JSON.stringify({
    text: content,
    voice_id: "voice-id",
    model: "sonic-turbo"
  })
});
```

## Cost Calculator

For a typical blog with 100 posts/month (30K chars each):

- **OpenAI**: $45-90/month
- **Cartesia**: $72/month
- **ElevenLabs**: $900/month
- **Azure**: $0-90/month (with free tier)
- **Google**: $0-30/month (with free tier)

## Key Takeaways

1. **Best Overall**: OpenAI TTS
   - Great quality, simple API, reasonable price
   - Perfect for blog narration

2. **Best Performance**: Cartesia
   - 40ms latency, voice cloning
   - Ideal for interactive features

3. **Best Quality**: ElevenLabs
   - Industry-leading realism
   - Premium price point

4. **Best Free Option**: Azure
   - 500K free characters/month
   - Good for testing/development

5. **Avoid**: Google Cloud TTS
   - Poor quality, drops words
   - Only if extremely budget-constrained