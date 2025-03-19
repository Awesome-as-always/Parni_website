# Logging Configuration

This project uses a custom logging system that is **disabled by default** for a cleaner development experience. This document explains how to control logging in the application.

## Default Behavior

By default, all logging is turned off to provide a cleaner console experience. This means:

- No debug messages
- No info messages
- No error messages

## Enabling/Disabling Logging

There are several ways to control logging:

### 1. Using NPM Scripts

The easiest way to control logging is using the provided npm scripts:

```bash
# Turn logging ON
npm run logs:on

# Turn logging OFF
npm run logs:off

# Toggle logging (switch between ON and OFF)
npm run toggle-logs
```

### 2. Manual Configuration

You can manually control logging by setting the `ENABLE_LOGS` environment variable in your `.env` file:

```
# To enable logging
ENABLE_LOGS=true

# To disable logging
ENABLE_LOGS=false
```

## How It Works

The logging system is implemented in `src/lib/logger.ts` and provides three logging levels:

- `logger.debug()` - For detailed debugging information (only in development mode)
- `logger.info()` - For general information (only in development mode)
- `logger.error()` - For error messages

All logging methods check the `ENABLE_LOGS` environment variable before outputting anything to the console.

## When to Enable Logging

You might want to enable logging when:

- Debugging specific issues
- Developing new features
- Understanding the application flow

For normal development and production use, it's recommended to keep logging disabled for better performance and a cleaner console. 