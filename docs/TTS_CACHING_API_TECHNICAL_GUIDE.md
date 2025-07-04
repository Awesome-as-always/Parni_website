# TTS Caching API - Technical Implementation Guide

## Overview

This guide provides detailed technical specifications for implementing the TTS Caching API system described in the PRD. It covers architecture decisions, code examples, deployment configurations, and best practices.

## Technology Stack

### Core Technologies
- **Language**: TypeScript/Node.js (API), Python (TTS workers)
- **Framework**: Fastify or Express.js with TypeScript
- **Cache**: Redis (memory), MinIO/S3 (object storage)
- **Database**: PostgreSQL (metadata), TimescaleDB (metrics)
- **Queue**: Bull/BullMQ (Redis-based job queues)
- **Container**: Docker, Kubernetes

### Supporting Services
- **Monitoring**: Prometheus + Grafana
- **Logging**: ELK Stack or Loki
- **Tracing**: OpenTelemetry + Jaeger
- **API Gateway**: Kong or Traefik
- **CDN**: Cloudflare or Fastly

## Detailed Architecture

### Service Architecture
```yaml
# docker-compose.yml
version: '3.8'

services:
  api:
    build: ./api
    environment:
      - REDIS_URL=redis://redis:6379
      - DATABASE_URL=postgresql://user:pass@postgres:5432/tts
      - MINIO_ENDPOINT=minio:9000
    depends_on:
      - redis
      - postgres
      - minio
    ports:
      - "3000:3000"
    deploy:
      replicas: 3

  worker:
    build: ./worker
    environment:
      - REDIS_URL=redis://redis:6379
      - DATABASE_URL=postgresql://user:pass@postgres:5432/tts
      - MINIO_ENDPOINT=minio:9000
    depends_on:
      - redis
      - postgres
      - minio
    deploy:
      replicas: 5

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    command: redis-server --appendonly yes

  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=tts
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
    volumes:
      - postgres_data:/var/lib/postgresql/data

  minio:
    image: minio/minio
    command: server /data
    environment:
      - MINIO_ROOT_USER=minioadmin
      - MINIO_ROOT_PASSWORD=minioadmin
    volumes:
      - minio_data:/data
    ports:
      - "9000:9000"
      - "9001:9001"

  # TTS Providers
  piper:
    build: ./providers/piper
    volumes:
      - ./models:/models
    deploy:
      replicas: 2

  coqui:
    build: ./providers/coqui
    runtime: nvidia
    environment:
      - CUDA_VISIBLE_DEVICES=0
    deploy:
      replicas: 1

volumes:
  redis_data:
  postgres_data:
  minio_data:
```

### Database Schema

```sql
-- Core tables
CREATE TABLE audio_entries (
    hash VARCHAR(64) PRIMARY KEY,
    original_text TEXT NOT NULL,
    normalized_text TEXT NOT NULL,
    language VARCHAR(10) NOT NULL,
    voice VARCHAR(50) NOT NULL,
    provider VARCHAR(50) NOT NULL,
    model VARCHAR(100),
    format VARCHAR(10) NOT NULL,
    duration_seconds FLOAT,
    file_size_bytes INTEGER,
    sample_rate INTEGER,
    bitrate INTEGER,
    storage_tier VARCHAR(20) NOT NULL,
    storage_location TEXT NOT NULL,
    generated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    last_accessed_at TIMESTAMP NOT NULL DEFAULT NOW(),
    access_count INTEGER DEFAULT 0,
    cost_amount DECIMAL(10,4),
    cost_currency VARCHAR(3),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audio_language_voice ON audio_entries(language, voice);
CREATE INDEX idx_audio_provider ON audio_entries(provider);
CREATE INDEX idx_audio_last_accessed ON audio_entries(last_accessed_at);

-- Generation requests tracking
CREATE TABLE generation_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id VARCHAR(100) UNIQUE NOT NULL,
    client_id VARCHAR(100) NOT NULL,
    text_hash VARCHAR(64) NOT NULL,
    status VARCHAR(20) NOT NULL,
    provider VARCHAR(50),
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    metadata JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_requests_client ON generation_requests(client_id);
CREATE INDEX idx_requests_status ON generation_requests(status);

-- Provider statistics
CREATE TABLE provider_stats (
    id SERIAL PRIMARY KEY,
    provider VARCHAR(50) NOT NULL,
    timestamp TIMESTAMP NOT NULL,
    requests_count INTEGER DEFAULT 0,
    errors_count INTEGER DEFAULT 0,
    total_characters INTEGER DEFAULT 0,
    total_duration_ms INTEGER DEFAULT 0,
    avg_latency_ms FLOAT,
    cost_amount DECIMAL(10,4),
    metadata JSONB
);

CREATE INDEX idx_provider_stats_time ON provider_stats(provider, timestamp);

-- Cache statistics (TimescaleDB)
CREATE TABLE cache_stats (
    time TIMESTAMP NOT NULL,
    cache_tier VARCHAR(20) NOT NULL,
    hits INTEGER DEFAULT 0,
    misses INTEGER DEFAULT 0,
    evictions INTEGER DEFAULT 0,
    size_bytes BIGINT,
    items_count INTEGER
);

SELECT create_hypertable('cache_stats', 'time');
```

### API Implementation

#### Core API Service
```typescript
// src/api/server.ts
import fastify from 'fastify';
import { Redis } from 'ioredis';
import { Queue } from 'bullmq';
import { CacheManager } from './cache/CacheManager';
import { ProviderManager } from './providers/ProviderManager';
import { AudioProcessor } from './audio/AudioProcessor';

const app = fastify({
  logger: true,
  requestIdHeader: 'x-request-id'
});

// Initialize services
const redis = new Redis(process.env.REDIS_URL);
const generationQueue = new Queue('tts-generation', {
  connection: redis
});

const cacheManager = new CacheManager(redis);
const providerManager = new ProviderManager();
const audioProcessor = new AudioProcessor();

// Health check
app.get('/health', async (request, reply) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      redis: await redis.ping() === 'PONG',
      providers: providerManager.getHealthStatus()
    }
  };
  
  reply.code(health.services.redis ? 200 : 503).send(health);
});

// Main generation endpoint
app.post<{
  Body: GenerationRequest
}>('/api/v1/generate', {
  schema: {
    body: GenerationRequestSchema,
    response: {
      200: GenerationResponseSchema
    }
  }
}, async (request, reply) => {
  const { text, options = {}, metadata = {} } = request.body;
  
  // Generate cache key
  const cacheKey = cacheManager.generateKey(text, options);
  
  // Check cache
  const cached = await cacheManager.get(cacheKey);
  if (cached) {
    request.log.info({ cacheKey }, 'Cache hit');
    await cacheManager.recordHit(cacheKey);
    
    return {
      hash: cacheKey,
      audio_url: `/api/v1/audio/${cacheKey}`,
      cached: true,
      metadata: cached.metadata
    };
  }
  
  // Cache miss - queue for generation
  request.log.info({ cacheKey }, 'Cache miss, queuing generation');
  
  const job = await generationQueue.add('generate', {
    text,
    options,
    metadata,
    cacheKey,
    clientId: request.headers['x-api-key']
  }, {
    priority: metadata.priority || 0,
    removeOnComplete: true,
    removeOnFail: false
  });
  
  // For synchronous response, wait briefly for completion
  const completed = await job.waitUntilFinished(
    generationQueue.events,
    5000 // 5 second timeout
  );
  
  if (completed) {
    return {
      hash: cacheKey,
      audio_url: `/api/v1/audio/${cacheKey}`,
      cached: false,
      metadata: completed.metadata
    };
  }
  
  // Return async response
  return {
    hash: cacheKey,
    status: 'processing',
    job_id: job.id
  };
});

// Audio retrieval endpoint
app.get<{
  Params: { hash: string }
}>('/api/v1/audio/:hash', async (request, reply) => {
  const { hash } = request.params;
  
  const audio = await cacheManager.getAudio(hash);
  if (!audio) {
    return reply.code(404).send({
      error: 'Audio not found'
    });
  }
  
  // Set appropriate headers
  reply.headers({
    'Content-Type': audio.mimeType,
    'Content-Length': audio.size,
    'Cache-Control': 'public, max-age=31536000',
    'ETag': `"${hash}"`,
    'X-Provider': audio.metadata.provider,
    'X-Cached-Tier': audio.tier
  });
  
  // Stream audio data
  return reply.send(audio.stream);
});

// Start server
app.listen({ port: 3000, host: '0.0.0.0' });
```

#### Cache Manager Implementation
```typescript
// src/cache/CacheManager.ts
import { Redis } from 'ioredis';
import { createHash } from 'crypto';
import * as Minio from 'minio';
import { Readable } from 'stream';

export class CacheManager {
  private redis: Redis;
  private minio: Minio.Client;
  private readonly MEMORY_TTL = 3600; // 1 hour
  private readonly DISK_TTL = 604800; // 7 days
  
  constructor(redis: Redis) {
    this.redis = redis;
    this.minio = new Minio.Client({
      endPoint: process.env.MINIO_ENDPOINT,
      accessKey: process.env.MINIO_ACCESS_KEY,
      secretKey: process.env.MINIO_SECRET_KEY,
      useSSL: false
    });
  }
  
  generateKey(text: string, options: GenerationOptions): string {
    const normalized = this.normalizeText(text);
    const optionString = JSON.stringify({
      language: options.language || 'en-US',
      voice: options.voice || 'default',
      provider: options.provider || 'any',
      speed: options.speed || 1.0,
      pitch: options.pitch || 1.0
    });
    
    return createHash('sha256')
      .update(normalized + optionString)
      .digest('hex');
  }
  
  private normalizeText(text: string): string {
    return text
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/[^\w\s]/g, '')
      .trim();
  }
  
  async get(key: string): Promise<CachedAudio | null> {
    // Check memory cache first
    const memoryData = await this.redis.get(`audio:${key}`);
    if (memoryData) {
      return JSON.parse(memoryData);
    }
    
    // Check object storage
    try {
      const stat = await this.minio.statObject('audio', key);
      const metadata = await this.getMetadata(key);
      
      // Promote to memory cache
      await this.redis.setex(
        `audio:${key}`,
        this.MEMORY_TTL,
        JSON.stringify(metadata)
      );
      
      return metadata;
    } catch (err) {
      return null;
    }
  }
  
  async set(
    key: string,
    audioBuffer: Buffer,
    metadata: AudioMetadata
  ): Promise<void> {
    // Store in object storage
    await this.minio.putObject(
      'audio',
      key,
      audioBuffer,
      audioBuffer.length,
      {
        'Content-Type': metadata.mimeType,
        'X-Provider': metadata.provider,
        'X-Duration': String(metadata.duration)
      }
    );
    
    // Store metadata in database
    await this.saveMetadata(key, metadata);
    
    // Cache in memory
    await this.redis.setex(
      `audio:${key}`,
      this.MEMORY_TTL,
      JSON.stringify(metadata)
    );
    
    // Update cache statistics
    await this.updateStats('set', 'memory');
  }
  
  async getAudio(key: string): Promise<AudioStream | null> {
    try {
      const stream = await this.minio.getObject('audio', key);
      const metadata = await this.getMetadata(key);
      
      // Record access
      await this.recordAccess(key);
      
      return {
        stream,
        metadata,
        tier: 'object',
        mimeType: metadata.format === 'mp3' ? 'audio/mpeg' : 'audio/wav',
        size: metadata.fileSize
      };
    } catch (err) {
      return null;
    }
  }
  
  async recordHit(key: string): Promise<void> {
    await this.redis.hincrby('cache:stats', 'hits', 1);
    await this.recordAccess(key);
  }
  
  async recordMiss(key: string): Promise<void> {
    await this.redis.hincrby('cache:stats', 'misses', 1);
  }
  
  private async recordAccess(key: string): Promise<void> {
    // Update last accessed time and count
    await this.redis.zadd(
      'cache:lru',
      Date.now(),
      key
    );
    
    await this.redis.hincrby(
      `cache:access:${key}`,
      'count',
      1
    );
  }
  
  async evictLRU(count: number): Promise<void> {
    // Get least recently used items
    const items = await this.redis.zrange(
      'cache:lru',
      0,
      count - 1
    );
    
    for (const key of items) {
      await this.redis.del(`audio:${key}`);
      await this.redis.zrem('cache:lru', key);
    }
    
    await this.redis.hincrby('cache:stats', 'evictions', items.length);
  }
}
```

#### Provider Manager
```typescript
// src/providers/ProviderManager.ts
import { OpenAIProvider } from './OpenAIProvider';
import { CartesiaProvider } from './CartesiaProvider';
import { PiperProvider } from './PiperProvider';
import { CoquiProvider } from './CoquiProvider';

export class ProviderManager {
  private providers: Map<string, TTSProvider>;
  private healthStatus: Map<string, boolean>;
  
  constructor() {
    this.providers = new Map();
    this.healthStatus = new Map();
    
    // Initialize providers
    this.registerProvider('openai', new OpenAIProvider());
    this.registerProvider('cartesia', new CartesiaProvider());
    this.registerProvider('piper', new PiperProvider());
    this.registerProvider('coqui', new CoquiProvider());
    
    // Start health monitoring
    this.startHealthMonitoring();
  }
  
  private registerProvider(name: string, provider: TTSProvider): void {
    this.providers.set(name, provider);
    this.healthStatus.set(name, true);
  }
  
  async selectProvider(
    text: string,
    options: GenerationOptions
  ): Promise<{ provider: TTSProvider; name: string }> {
    // If specific provider requested
    if (options.provider && this.providers.has(options.provider)) {
      const provider = this.providers.get(options.provider)!;
      if (this.healthStatus.get(options.provider)) {
        return { provider, name: options.provider };
      }
    }
    
    // Content-based routing
    const routingDecision = this.routeByContent(text, options);
    
    // Find healthy provider matching criteria
    for (const [name, provider] of this.providers) {
      if (
        this.healthStatus.get(name) &&
        this.matchesCriteria(provider, routingDecision)
      ) {
        return { provider, name };
      }
    }
    
    throw new Error('No healthy providers available');
  }
  
  private routeByContent(
    text: string,
    options: GenerationOptions
  ): RoutingDecision {
    const decision: RoutingDecision = {
      requiresLowLatency: false,
      requiresVoiceCloning: false,
      isPrivacySensitive: false,
      preferredQuality: 'medium',
      maxCost: Infinity
    };
    
    // Check for privacy markers
    if (text.includes('[PRIVATE]') || options.metadata?.private) {
      decision.isPrivacySensitive = true;
    }
    
    // Check for real-time requirements
    if (options.metadata?.realtime) {
      decision.requiresLowLatency = true;
    }
    
    // Check for voice cloning
    if (options.voice?.startsWith('clone:')) {
      decision.requiresVoiceCloning = true;
    }
    
    // Quality requirements
    if (options.quality) {
      decision.preferredQuality = options.quality;
    }
    
    return decision;
  }
  
  private matchesCriteria(
    provider: TTSProvider,
    criteria: RoutingDecision
  ): boolean {
    const caps = provider.getCapabilities();
    
    if (criteria.isPrivacySensitive && !caps.isLocal) {
      return false;
    }
    
    if (criteria.requiresLowLatency && caps.averageLatency > 100) {
      return false;
    }
    
    if (criteria.requiresVoiceCloning && !caps.supportsVoiceCloning) {
      return false;
    }
    
    if (caps.costPerChar * 1000 > criteria.maxCost) {
      return false;
    }
    
    return true;
  }
  
  private async startHealthMonitoring(): Promise<void> {
    setInterval(async () => {
      for (const [name, provider] of this.providers) {
        try {
          const healthy = await provider.healthCheck();
          this.healthStatus.set(name, healthy);
        } catch (err) {
          console.error(`Health check failed for ${name}:`, err);
          this.healthStatus.set(name, false);
        }
      }
    }, 30000); // Check every 30 seconds
  }
  
  getHealthStatus(): Record<string, boolean> {
    return Object.fromEntries(this.healthStatus);
  }
}
```

#### Worker Implementation
```typescript
// src/workers/GenerationWorker.ts
import { Worker } from 'bullmq';
import { Redis } from 'ioredis';
import { CacheManager } from '../cache/CacheManager';
import { ProviderManager } from '../providers/ProviderManager';
import { AudioProcessor } from '../audio/AudioProcessor';
import { MetricsCollector } from '../metrics/MetricsCollector';

const redis = new Redis(process.env.REDIS_URL);
const cacheManager = new CacheManager(redis);
const providerManager = new ProviderManager();
const audioProcessor = new AudioProcessor();
const metrics = new MetricsCollector();

const worker = new Worker('tts-generation', async (job) => {
  const { text, options, metadata, cacheKey, clientId } = job.data;
  const startTime = Date.now();
  
  try {
    // Double-check cache (in case of race condition)
    const cached = await cacheManager.get(cacheKey);
    if (cached) {
      return cached;
    }
    
    // Select provider
    const { provider, name: providerName } = await providerManager.selectProvider(
      text,
      options
    );
    
    job.log(`Using provider: ${providerName}`);
    
    // Generate audio
    const audioData = await provider.generate(text, options);
    
    // Process audio (normalize, compress, etc.)
    const processed = await audioProcessor.process(audioData, {
      format: options.format || 'mp3',
      quality: options.quality || 'medium',
      normalize: true
    });
    
    // Store in cache
    await cacheManager.set(cacheKey, processed.buffer, {
      provider: providerName,
      duration: processed.duration,
      fileSize: processed.buffer.length,
      format: processed.format,
      sampleRate: processed.sampleRate,
      bitrate: processed.bitrate,
      ...audioData.metadata
    });
    
    // Record metrics
    const elapsed = Date.now() - startTime;
    await metrics.recordGeneration({
      provider: providerName,
      duration: elapsed,
      textLength: text.length,
      audioSize: processed.buffer.length,
      clientId
    });
    
    // Calculate and record cost
    const cost = provider.calculateCost(text.length);
    await metrics.recordCost({
      provider: providerName,
      amount: cost.amount,
      currency: cost.currency,
      characters: text.length
    });
    
    return {
      hash: cacheKey,
      metadata: {
        duration: processed.duration,
        size: processed.buffer.length,
        provider: providerName,
        generated_at: new Date().toISOString()
      }
    };
    
  } catch (error) {
    job.log(`Generation failed: ${error.message}`);
    await metrics.recordError({
      provider: job.data.provider || 'unknown',
      error: error.message
    });
    
    throw error;
  }
}, {
  connection: redis,
  concurrency: 10,
  limiter: {
    max: 100,
    duration: 60000 // 100 jobs per minute
  }
});

// Error handling
worker.on('failed', async (job, err) => {
  console.error(`Job ${job.id} failed:`, err);
  
  // Retry logic
  if (job.attemptsMade < 3) {
    await job.retry();
  }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  await worker.close();
  process.exit(0);
});
```

### Provider Implementations

#### OpenAI Provider
```typescript
// src/providers/OpenAIProvider.ts
export class OpenAIProvider implements TTSProvider {
  private apiKey: string;
  private baseUrl: string;
  
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    this.baseUrl = 'https://api.openai.com/v1/audio/speech';
  }
  
  async generate(
    text: string,
    options: GenerationOptions
  ): Promise<AudioGenerationResult> {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: options.quality === 'high' ? 'tts-1-hd' : 'tts-1',
        input: text,
        voice: options.voice || 'nova',
        response_format: options.format || 'mp3',
        speed: options.speed || 1.0
      })
    });
    
    if (!response.ok) {
      throw new Error(`OpenAI TTS error: ${response.statusText}`);
    }
    
    const audioBuffer = Buffer.from(await response.arrayBuffer());
    
    return {
      buffer: audioBuffer,
      metadata: {
        model: options.quality === 'high' ? 'tts-1-hd' : 'tts-1',
        voice: options.voice || 'nova'
      }
    };
  }
  
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch('https://api.openai.com/v1/models', {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });
      return response.ok;
    } catch {
      return false;
    }
  }
  
  getCapabilities(): ProviderCapabilities {
    return {
      languages: ['en', 'es', 'fr', 'de', 'it', 'pt', 'pl', 'tr'],
      voices: ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'],
      maxCharacters: 4096,
      supportsSSML: false,
      supportsVoiceCloning: false,
      averageLatency: 200,
      isLocal: false,
      costPerChar: 0.000015
    };
  }
  
  calculateCost(characters: number): Cost {
    const rate = 0.015; // $0.015 per 1K characters
    return {
      amount: (characters / 1000) * rate,
      currency: 'USD'
    };
  }
}
```

#### Piper Provider (Local)
```typescript
// src/providers/PiperProvider.ts
import { spawn } from 'child_process';
import { Readable } from 'stream';

export class PiperProvider implements TTSProvider {
  private modelPath: string;
  private piperEndpoint: string;
  
  constructor() {
    this.modelPath = process.env.PIPER_MODEL_PATH;
    this.piperEndpoint = process.env.PIPER_ENDPOINT || 'http://piper:5000';
  }
  
  async generate(
    text: string,
    options: GenerationOptions
  ): Promise<AudioGenerationResult> {
    // Use HTTP endpoint if available
    if (this.piperEndpoint) {
      return this.generateViaHTTP(text, options);
    }
    
    // Otherwise use command line
    return this.generateViaCLI(text, options);
  }
  
  private async generateViaHTTP(
    text: string,
    options: GenerationOptions
  ): Promise<AudioGenerationResult> {
    const response = await fetch(`${this.piperEndpoint}/synthesize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text,
        voice: options.voice || 'en_US-amy-medium',
        speed: options.speed || 1.0,
        format: options.format || 'wav'
      })
    });
    
    if (!response.ok) {
      throw new Error(`Piper HTTP error: ${response.statusText}`);
    }
    
    const audioBuffer = Buffer.from(await response.arrayBuffer());
    
    return {
      buffer: audioBuffer,
      metadata: {
        model: options.voice || 'en_US-amy-medium',
        local: true
      }
    };
  }
  
  private async generateViaCLI(
    text: string,
    options: GenerationOptions
  ): Promise<AudioGenerationResult> {
    return new Promise((resolve, reject) => {
      const args = [
        '--model', this.getModelPath(options.voice),
        '--output_file', '-'
      ];
      
      if (options.speed && options.speed !== 1.0) {
        args.push('--length_scale', String(1 / options.speed));
      }
      
      const piper = spawn('piper', args);
      const chunks: Buffer[] = [];
      
      piper.stdout.on('data', (chunk) => {
        chunks.push(chunk);
      });
      
      piper.stderr.on('data', (data) => {
        console.error('Piper stderr:', data.toString());
      });
      
      piper.on('error', reject);
      
      piper.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`Piper exited with code ${code}`));
        } else {
          resolve({
            buffer: Buffer.concat(chunks),
            metadata: {
              model: options.voice || 'en_US-amy-medium',
              local: true
            }
          });
        }
      });
      
      // Send text to stdin
      piper.stdin.write(text);
      piper.stdin.end();
    });
  }
  
  private getModelPath(voice?: string): string {
    const voiceModel = voice || 'en_US-amy-medium';
    return `/models/${voiceModel}.onnx`;
  }
  
  async healthCheck(): Promise<boolean> {
    if (this.piperEndpoint) {
      try {
        const response = await fetch(`${this.piperEndpoint}/health`);
        return response.ok;
      } catch {
        return false;
      }
    }
    
    // Check if model file exists
    const fs = require('fs').promises;
    try {
      await fs.access(this.getModelPath());
      return true;
    } catch {
      return false;
    }
  }
  
  getCapabilities(): ProviderCapabilities {
    return {
      languages: ['en', 'es', 'fr', 'de', 'it', 'nl', 'no', 'pl'],
      voices: ['amy', 'danny', 'kathleen', 'lessac', 'libritts'],
      maxCharacters: 10000,
      supportsSSML: false,
      supportsVoiceCloning: false,
      averageLatency: 50,
      isLocal: true,
      costPerChar: 0
    };
  }
  
  calculateCost(characters: number): Cost {
    return {
      amount: 0,
      currency: 'USD'
    };
  }
}
```

### Monitoring and Metrics

```typescript
// src/metrics/MetricsCollector.ts
import { Registry, Counter, Histogram, Gauge } from 'prom-client';
import { Pool } from 'pg';

export class MetricsCollector {
  private registry: Registry;
  private requestCounter: Counter;
  private responseTime: Histogram;
  private cacheHitRate: Gauge;
  private activeGenerations: Gauge;
  private pool: Pool;
  
  constructor() {
    this.registry = new Registry();
    
    // Define metrics
    this.requestCounter = new Counter({
      name: 'tts_requests_total',
      help: 'Total number of TTS requests',
      labelNames: ['provider', 'status', 'cached'],
      registers: [this.registry]
    });
    
    this.responseTime = new Histogram({
      name: 'tts_response_time_seconds',
      help: 'TTS response time in seconds',
      labelNames: ['provider', 'cached'],
      buckets: [0.05, 0.1, 0.5, 1, 2, 5, 10],
      registers: [this.registry]
    });
    
    this.cacheHitRate = new Gauge({
      name: 'tts_cache_hit_rate',
      help: 'Cache hit rate percentage',
      registers: [this.registry]
    });
    
    this.activeGenerations = new Gauge({
      name: 'tts_active_generations',
      help: 'Number of active TTS generations',
      labelNames: ['provider'],
      registers: [this.registry]
    });
    
    // Database connection for detailed metrics
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL
    });
  }
  
  async recordGeneration(data: GenerationMetrics): Promise<void> {
    // Update Prometheus metrics
    this.requestCounter.inc({
      provider: data.provider,
      status: 'success',
      cached: 'false'
    });
    
    this.responseTime.observe(
      { provider: data.provider, cached: 'false' },
      data.duration / 1000
    );
    
    // Store in database for analytics
    await this.pool.query(`
      INSERT INTO generation_metrics 
      (provider, duration_ms, text_length, audio_size, client_id, timestamp)
      VALUES ($1, $2, $3, $4, $5, NOW())
    `, [
      data.provider,
      data.duration,
      data.textLength,
      data.audioSize,
      data.clientId
    ]);
  }
  
  async updateCacheStats(): Promise<void> {
    const result = await this.pool.query(`
      SELECT 
        COUNT(CASE WHEN cached THEN 1 END)::float / COUNT(*)::float * 100 as hit_rate
      FROM request_logs
      WHERE timestamp > NOW() - INTERVAL '1 hour'
    `);
    
    this.cacheHitRate.set(result.rows[0]?.hit_rate || 0);
  }
  
  getMetrics(): string {
    return this.registry.metrics();
  }
}

// Expose metrics endpoint
app.get('/metrics', async (request, reply) => {
  reply.type('text/plain');
  return metrics.getMetrics();
});
```

### Deployment Configuration

#### Kubernetes Deployment
```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: tts-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: tts-api
  template:
    metadata:
      labels:
        app: tts-api
    spec:
      containers:
      - name: api
        image: tts-cache-api:latest
        ports:
        - containerPort: 3000
        env:
        - name: REDIS_URL
          value: redis://redis-service:6379
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: tts-secrets
              key: database-url
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: tts-api-service
spec:
  selector:
    app: tts-api
  ports:
  - port: 80
    targetPort: 3000
  type: LoadBalancer
---
# HorizontalPodAutoscaler
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: tts-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: tts-api
  minReplicas: 3
  maxReplicas: 20
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
```

#### Worker Deployment
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: tts-worker
spec:
  replicas: 5
  selector:
    matchLabels:
      app: tts-worker
  template:
    metadata:
      labels:
        app: tts-worker
    spec:
      containers:
      - name: worker
        image: tts-cache-worker:latest
        env:
        - name: REDIS_URL
          value: redis://redis-service:6379
        - name: WORKER_CONCURRENCY
          value: "10"
        resources:
          requests:
            memory: "1Gi"
            cpu: "1000m"
          limits:
            memory: "2Gi"
            cpu: "2000m"
---
# GPU Worker for Coqui
apiVersion: apps/v1
kind: Deployment
metadata:
  name: tts-gpu-worker
spec:
  replicas: 1
  selector:
    matchLabels:
      app: tts-gpu-worker
  template:
    metadata:
      labels:
        app: tts-gpu-worker
    spec:
      nodeSelector:
        accelerator: nvidia
      containers:
      - name: coqui-worker
        image: tts-coqui-worker:latest
        resources:
          limits:
            nvidia.com/gpu: 1
```

### Testing Strategy

#### Integration Tests
```typescript
// tests/integration/api.test.ts
import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { FastifyInstance } from 'fastify';
import { build } from '../src/app';

describe('TTS API Integration Tests', () => {
  let app: FastifyInstance;
  
  beforeAll(async () => {
    app = build({ logger: false });
    await app.ready();
  });
  
  afterAll(async () => {
    await app.close();
  });
  
  describe('POST /api/v1/generate', () => {
    it('should generate audio for new text', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/generate',
        headers: {
          'Authorization': 'Bearer test-key'
        },
        payload: {
          text: 'Hello, this is a test.',
          options: {
            voice: 'nova',
            language: 'en-US'
          }
        }
      });
      
      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('hash');
      expect(body).toHaveProperty('audio_url');
      expect(body.cached).toBe(false);
    });
    
    it('should return cached audio for duplicate text', async () => {
      const text = 'This text will be cached.';
      
      // First request
      await app.inject({
        method: 'POST',
        url: '/api/v1/generate',
        headers: { 'Authorization': 'Bearer test-key' },
        payload: { text }
      });
      
      // Second request - should be cached
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/generate',
        headers: { 'Authorization': 'Bearer test-key' },
        payload: { text }
      });
      
      const body = JSON.parse(response.body);
      expect(body.cached).toBe(true);
    });
  });
  
  describe('GET /api/v1/audio/:hash', () => {
    it('should retrieve audio by hash', async () => {
      // Generate audio first
      const genResponse = await app.inject({
        method: 'POST',
        url: '/api/v1/generate',
        headers: { 'Authorization': 'Bearer test-key' },
        payload: { text: 'Test audio retrieval' }
      });
      
      const { hash } = JSON.parse(genResponse.body);
      
      // Retrieve audio
      const response = await app.inject({
        method: 'GET',
        url: `/api/v1/audio/${hash}`,
        headers: { 'Authorization': 'Bearer test-key' }
      });
      
      expect(response.statusCode).toBe(200);
      expect(response.headers['content-type']).toMatch(/audio/);
      expect(response.headers['x-cached-tier']).toBeDefined();
    });
  });
});
```

#### Load Testing
```javascript
// tests/load/k6-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '2m', target: 100 },
    { duration: '5m', target: 100 },
    { duration: '2m', target: 200 },
    { duration: '5m', target: 200 },
    { duration: '2m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    errors: ['rate<0.01'],
  },
};

const BASE_URL = 'https://tts-api.example.com';
const API_KEY = __ENV.API_KEY;

export default function () {
  // Test cached content (should be fast)
  const cachedResponse = http.post(
    `${BASE_URL}/api/v1/generate`,
    JSON.stringify({
      text: 'This is cached test content for load testing.',
      options: { voice: 'nova' }
    }),
    {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
    }
  );
  
  check(cachedResponse, {
    'cached request successful': (r) => r.status === 200,
    'cached request fast': (r) => r.timings.duration < 100,
  }) || errorRate.add(1);
  
  // Test new content generation (slower)
  if (Math.random() < 0.1) { // 10% of requests
    const timestamp = Date.now();
    const newResponse = http.post(
      `${BASE_URL}/api/v1/generate`,
      JSON.stringify({
        text: `Unique content at ${timestamp}`,
        options: { voice: 'nova' }
      }),
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`,
        },
      }
    );
    
    check(newResponse, {
      'new generation successful': (r) => r.status === 200,
      'new generation reasonable time': (r) => r.timings.duration < 5000,
    }) || errorRate.add(1);
  }
  
  sleep(1);
}
```

## Best Practices

### Caching Strategy
1. Use consistent text normalization for cache keys
2. Implement cache warming for predictable content
3. Monitor cache hit rates and adjust TTLs accordingly
4. Use tiered caching to balance cost and performance

### Provider Management
1. Implement circuit breakers for provider failures
2. Track provider costs and performance metrics
3. Use content-based routing for optimal provider selection
4. Maintain provider-agnostic interfaces

### Security
1. Validate and sanitize all input text
2. Implement rate limiting per API key
3. Use separate credentials for each provider
4. Encrypt sensitive content in cache

### Performance
1. Use streaming for large audio files
2. Implement request coalescing for duplicate requests
3. Optimize audio encoding settings
4. Use CDN for global audio distribution

### Monitoring
1. Track key metrics: latency, cache hit rate, provider usage
2. Set up alerts for anomalies and failures
3. Implement distributed tracing
4. Regular cost analysis and optimization