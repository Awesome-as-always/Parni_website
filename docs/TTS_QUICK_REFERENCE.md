# TTS Solutions Quick Reference Guide

## Provider Comparison Matrix

### Commercial Providers
| Feature | OpenAI | Cartesia | ElevenLabs | Azure | Google |
|---------|---------|----------|------------|-------|--------|
| **Quality** | ★★★★☆ | ★★★★☆ | ★★★★★ | ★★★☆☆ | ★★☆☆☆ |
| **Latency** | ~200ms | **40ms** | 75ms | ~300ms | ~500ms |
| **Price/30K chars** | **$0.45-0.90** | $0.72 | $9.00 | Free→$0.90 | Free→$0.30 |
| **Languages** | 50+ | 15 | 32 | 40+ | 30+ |
| **Voice Cloning** | ❌ | ✅ (3s) | ✅ (10s) | ❌ | ❌ |
| **Customization** | ❌ | ✅ | ✅ | ✅ | Limited |
| **Setup Complexity** | ⭐ | ⭐⭐ | ⭐⭐ | ⭐⭐⭐ | ⭐⭐ |

### Open Source Alternatives
| Feature | Coqui TTS | Piper | OpenVoice v2 | MeloTTS | Bark | eSpeak-ng |
|---------|-----------|-------|--------------|---------|------|-----------|
| **Quality** | ★★★★★ | ★★★★☆ | ★★★★☆ | ★★★★☆ | ★★★★☆ | ★★☆☆☆ |
| **Languages** | **1100+** | 30+ | 15+ | 10+ | 13+ | **100+** |
| **Voice Cloning** | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ |
| **Resource Usage** | High | **Low** | Medium | Low | Very High | **Minimal** |
| **License** | Mixed | MIT | MIT | MIT | MIT | GPL |
| **Offline** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

## Quick Decision Tree

```
Need TTS solution?
├─ Privacy/Offline required?
│  ├─ YES → Open Source
│  │  ├─ Need voice cloning? → Coqui XTTS or OpenVoice v2
│  │  ├─ Limited resources? → Piper or eSpeak-ng
│  │  └─ Need many languages? → Coqui (1100+) or eSpeak-ng (100+)
│  └─ NO → Continue to commercial options
│
└─ Commercial Options
   ├─ Need voice cloning?
   │  ├─ YES → Cartesia (fast, 3s) or ElevenLabs (quality, 10s)
   │  └─ NO → Need ultra-low latency?
   │      ├─ YES → Cartesia (40ms)
   │      └─ NO → Budget conscious?
   │          ├─ YES → OpenAI ($0.45-0.90) or Azure (free tier)
   │          └─ NO → ElevenLabs (best quality)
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
const response = await fetch('https://api.cartesia.ai/tts/bytes', {
  method: 'POST',
  headers: {
    'X-API-Key': process.env.CARTESIA_API_KEY,
    'Cartesia-Version': '2024-06-10',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    model_id: 'sonic-english',
    transcript: text,
    voice: { mode: 'id', id: 'voice-id' },
    output_format: { container: 'mp3', encoding: 'mp3' }
  })
});
```

### Open Source Examples

#### Coqui TTS (Python)
```python
from TTS.api import TTS

# Initialize with XTTS model
tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2", gpu=True)

# Generate with voice cloning
tts.tts_to_file(
    text="Hello world!",
    speaker_wav="voice_sample.wav",
    language="en",
    file_path="output.wav"
)
```

#### Piper (Command Line)
```bash
# Install
pip install piper-tts

# Download model
wget https://github.com/rhasspy/piper/releases/download/v1.2.0/en_US-amy-medium.onnx

# Generate audio
echo "Hello world!" | piper --model en_US-amy-medium.onnx --output_file welcome.wav
```

#### Integration with Next.js
```typescript
// Open source TTS service wrapper
export class OpenSourceTTSService {
  async generateWithPiper(text: string): Promise<Buffer> {
    const { exec } = require('child_process');
    const { promisify } = require('util');
    const execAsync = promisify(exec);
    
    const command = `echo "${text}" | piper --model ${this.modelPath} --output_file -`;
    const { stdout } = await execAsync(command);
    
    return Buffer.from(stdout);
  }
  
  async generateWithCoqui(text: string, voice?: string): Promise<Buffer> {
    // Call Python script or REST API wrapper
    const response = await fetch(`${this.coquiEndpoint}/tts`, {
      method: 'POST',
      body: JSON.stringify({ text, voice, language: 'en' })
    });
    
    return response.arrayBuffer();
  }
}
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