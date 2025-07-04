# TTS Caching API - Architecture Summary

## Overview

The TTS Caching API is a middleware solution that sits between your applications and various TTS providers, offering intelligent caching, provider abstraction, and optimized audio delivery.

## Key Design Principles

### 1. Provider Agnostic
- Unified API regardless of underlying TTS provider
- Easy to add new providers without changing client code
- Automatic failover between providers

### 2. Cache-First Architecture
- Check cache before generating new audio
- Multi-tier caching for optimal performance
- Content-based cache key generation

### 3. Privacy by Design
- Support for on-premise TTS providers
- Configurable data retention
- Content-aware routing for sensitive data

### 4. Cost Optimization
- Minimize redundant TTS generation
- Route to most cost-effective provider
- Track and analyze usage patterns

## System Architecture

```mermaid
graph LR
    subgraph "Clients"
        A[Next.js Blog]
        B[Mobile App]
        C[Other Apps]
    end
    
    subgraph "API Layer"
        D[Load Balancer]
        E[API Gateway]
        F[Auth Service]
    end
    
    subgraph "Core Services"
        G[Request Router]
        H[Cache Manager]
        I[Provider Manager]
        J[Job Queue]
    end
    
    subgraph "Storage"
        K[(Redis)]
        L[(PostgreSQL)]
        M[(S3/MinIO)]
    end
    
    subgraph "Workers"
        N[Generation Workers]
        O[Audio Processors]
    end
    
    subgraph "TTS Providers"
        P[OpenAI]
        Q[Cartesia]
        R[Piper]
        S[Coqui]
    end
    
    A --> D
    B --> D
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H -->|Hit| K
    H -->|Miss| I
    I --> J
    J --> N
    N --> O
    O --> P
    O --> Q
    O --> R
    O --> S
    H --> L
    O --> M
```

## Cache Architecture

### Multi-Tier Caching Strategy

```mermaid
graph TD
    A[Request] --> B{Memory Cache}
    B -->|Hit| C[Return Audio]
    B -->|Miss| D{Disk Cache}
    D -->|Hit| E[Promote to Memory]
    D -->|Miss| F{Object Storage}
    F -->|Hit| G[Promote to Disk]
    F -->|Miss| H[Generate New]
    H --> I[Store in All Tiers]
    I --> C
    E --> C
    G --> C
```

### Cache Key Generation

```
Cache Key = SHA256(normalized_text + options)

Where:
- normalized_text = lowercase, trimmed, punctuation removed
- options = {language, voice, provider, speed, pitch}
```

## Request Flow

### Synchronous Flow (< 5s)

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Cache
    participant Queue
    participant Worker
    participant Provider
    
    Client->>API: POST /generate
    API->>Cache: Check cache
    Cache-->>API: Miss
    API->>Queue: Add job
    Queue->>Worker: Process job
    Worker->>Provider: Generate audio
    Provider-->>Worker: Audio data
    Worker->>Cache: Store audio
    Worker-->>Queue: Complete
    Queue-->>API: Result
    API-->>Client: Audio URL
```

### Asynchronous Flow (> 5s)

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Queue
    
    Client->>API: POST /generate
    API->>Queue: Add job
    API-->>Client: Job ID
    Client->>API: GET /status/{job_id}
    API-->>Client: Processing
    Note over Client: Poll or webhook
    Client->>API: GET /audio/{hash}
    API-->>Client: Audio data
```

## Data Models

### Core Entities

```mermaid
erDiagram
    AudioEntry ||--o{ AccessLog : has
    AudioEntry {
        string hash PK
        string original_text
        string normalized_text
        string language
        string voice
        string provider
        string storage_tier
        string storage_location
        timestamp generated_at
        int access_count
    }
    
    GenerationRequest ||--|| AudioEntry : produces
    GenerationRequest {
        uuid id PK
        string client_id
        string text_hash
        string status
        string provider
        timestamp created_at
    }
    
    AccessLog {
        uuid id PK
        string audio_hash FK
        string client_id
        timestamp accessed_at
    }
    
    ProviderStats {
        int id PK
        string provider
        timestamp time
        int requests_count
        int errors_count
        float avg_latency_ms
        decimal cost_amount
    }
```

## Provider Selection Logic

```mermaid
graph TD
    A[New Request] --> B{Privacy Sensitive?}
    B -->|Yes| C[Local Provider]
    B -->|No| D{Voice Cloning?}
    D -->|Yes| E[Coqui/OpenVoice]
    D -->|No| F{Low Latency?}
    F -->|Yes| G[Cartesia]
    F -->|No| H{High Quality?}
    H -->|Yes| I[ElevenLabs]
    H -->|No| J[OpenAI]
    
    C --> K[Piper]
```

## Scaling Strategy

### Horizontal Scaling

```yaml
Components:
  API Servers: 3-20 instances (auto-scale)
  Workers: 5-50 instances (based on queue depth)
  Redis: 3 node cluster (master-slave)
  PostgreSQL: Primary + 2 read replicas
  Object Storage: Distributed (S3/MinIO)
```

### Performance Targets

```
Cache Hit Rate: > 70%
Response Time (cached): < 50ms (P95)
Response Time (generation): < 5s (P95)
Concurrent Requests: 10,000 RPS
Audio Generation: 1,000/minute
```

## Cost Analysis

### Cost per Million Characters

```mermaid
graph LR
    A[Direct TTS Usage] -->|$15-300| B[Monthly Cost]
    C[With Caching API] -->|$6-120| D[Monthly Cost]
    E[70% Cache Hit] --> F[60% Cost Reduction]
```

### Break-Even Analysis

```
Setup Cost: ~$500 (infrastructure)
Monthly Operating: ~$200 (servers, storage)
Break-Even: 500K characters/month
```

## Security Architecture

### API Security

```mermaid
graph TD
    A[Client Request] --> B[Rate Limiter]
    B --> C[API Gateway]
    C --> D[Auth Service]
    D --> E{Valid Token?}
    E -->|Yes| F[Route Request]
    E -->|No| G[401 Unauthorized]
    F --> H[Audit Log]
```

### Data Security

- **At Rest**: AES-256 encryption
- **In Transit**: TLS 1.3
- **Keys**: HashiCorp Vault
- **Audit**: All access logged

## Deployment Architecture

### Kubernetes Deployment

```mermaid
graph TD
    subgraph "Kubernetes Cluster"
        A[Ingress Controller]
        B[API Deployment]
        C[Worker Deployment]
        D[Redis StatefulSet]
        E[PostgreSQL Operator]
        F[MinIO Operator]
        
        A --> B
        B --> D
        B --> E
        C --> D
        C --> E
        C --> F
    end
    
    subgraph "External Services"
        G[OpenAI API]
        H[Cartesia API]
        I[Azure TTS]
    end
    
    C --> G
    C --> H
    C --> I
```

### Infrastructure as Code

```terraform
# Example Terraform structure
modules/
├── api/
│   ├── deployment.tf
│   ├── service.tf
│   └── hpa.tf
├── cache/
│   ├── redis.tf
│   └── backup.tf
├── storage/
│   ├── postgres.tf
│   └── minio.tf
└── monitoring/
    ├── prometheus.tf
    └── grafana.tf
```

## Monitoring Dashboard

### Key Metrics

```mermaid
graph LR
    subgraph "Business Metrics"
        A[Cache Hit Rate]
        B[Cost per Request]
        C[Provider Usage]
    end
    
    subgraph "Performance Metrics"
        D[Response Time]
        E[Queue Depth]
        F[Error Rate]
    end
    
    subgraph "System Metrics"
        G[CPU Usage]
        H[Memory Usage]
        I[Storage Growth]
    end
```

### Alert Thresholds

```yaml
alerts:
  - name: HighErrorRate
    condition: error_rate > 1%
    severity: warning
    
  - name: LowCacheHitRate
    condition: cache_hit_rate < 50%
    severity: warning
    
  - name: HighResponseTime
    condition: p95_latency > 1s
    severity: critical
    
  - name: ProviderDown
    condition: provider_health == false
    severity: critical
```

## Migration Path

### Phase 1: Direct Integration
```
Current: App → TTS Provider
Time: Now
```

### Phase 2: Basic Caching
```
Next: App → Caching API → TTS Provider
Features: Basic cache, single provider
Time: Week 1-4
```

### Phase 3: Multi-Provider
```
Then: App → Caching API → Multiple Providers
Features: Failover, routing, monitoring
Time: Week 5-8
```

### Phase 4: Advanced Features
```
Future: Full platform with ML optimization
Features: Predictive caching, cost optimization
Time: Week 13+
```

## Best Practices Summary

### Development
1. **API Design**: RESTful, versioned, consistent
2. **Error Handling**: Graceful degradation, clear messages
3. **Testing**: Unit, integration, load tests
4. **Documentation**: OpenAPI spec, examples

### Operations
1. **Monitoring**: Real-time metrics, alerts
2. **Logging**: Structured, centralized
3. **Backup**: Regular, tested restores
4. **Security**: Regular audits, updates

### Performance
1. **Caching**: Aggressive but smart
2. **Batching**: Group similar requests
3. **Compression**: Optimize audio files
4. **CDN**: Global distribution

## Conclusion

The TTS Caching API architecture provides:

- **60-80% cost reduction** through intelligent caching
- **<50ms response times** for cached content
- **Provider flexibility** with easy switching
- **Privacy compliance** with on-premise options
- **Scalability** to handle millions of requests

This architecture balances performance, cost, and flexibility while maintaining simplicity and reliability.