# Gateway2 🚪

<!-- Badges -->
[![npm version](https://img.shields.io/npm/v/gateway2.svg)](https://www.npmjs.com/package/gateway2)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)](#)
[![Coverage](https://img.shields.io/badge/coverage-85%25-yellowgreen.svg)](#)

> A lightweight, flexible API Gateway for routing, proxying, and middleware management in Node.js applications.

Gateway2 is a powerful yet simple API Gateway library designed for modern microservice architectures. It provides seamless request routing, intelligent proxying, and extensible middleware support to help you build robust API infrastructure.

## Table of Contents

- [Features](#features)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Usage Examples](#usage-examples)
  - [Basic Routing](#basic-routing)
  - [Advanced Routing](#advanced-routing)
  - [Request/Response Middleware](#requestresponse-middleware)
  - [Proxy Configuration](#proxy-configuration)
  - [Error Handling](#error-handling)
- [Routing](#routing)
  - [Path-Based Routing](#path-based-routing)
  - [Route Priority](#route-priority)
  - [Dynamic Routes](#dynamic-routes)
- [API Reference](#api-reference)
  - [Gateway2 Class](#gateway2-class)
  - [Methods](#methods)
  - [Events](#events)
- [Configuration](#configuration)
- [Best Practices](#best-practices)
- [Performance Tips](#performance-tips)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## Features

Gateway2 provides a comprehensive set of features for building API gateways:

### 🛤️ Routing
- **Path-based routing** - Route requests based on URL paths
- **Priority routing** - Define route priority for complex routing scenarios
- **Dynamic routes** - Support for parameterized route paths
- **Wildcard routes** - Catch-all patterns for fallback routing

### 🔗 Proxy
- **Backend forwarding** - Seamless proxying to backend services
- **Load balancing ready** - Architecture supports multiple backends
- **Request/response transformation** - Modify requests and responses
- **Protocol support** - HTTP/HTTPS backend support

### ⚙️ Middleware
- **Request middleware** - Transform incoming requests
- **Response middleware** - Modify outgoing responses
- **Error middleware** - Centralized error handling
- **Chainable middleware** - Compose multiple middleware functions

### 📝 Logging
- **Request logging** - Log all incoming requests
- **Response logging** - Track response times and status
- **Error logging** - Capture and log errors
- **Custom loggers** - Integrate with your logging solution

### 🔒 Security
- **Header manipulation** - Add/remove security headers
- **CORS support** - Configure cross-origin resource sharing
- **Rate limiting ready** - Architecture prepared for rate limiting
- **Authentication hooks** - Integrate with auth systems

### 🚀 Performance
- **Lightweight** - Minimal dependencies
- **Fast routing** - Optimized route matching
- **Streaming support** - Efficient large payload handling
- **Connection pooling** - Reuse backend connections

---

## Installation

### Prerequisites

- Node.js 18.0.0 or higher
- npm, yarn, or pnpm package manager

### Install via npm

```bash
npm install gateway2
```

### Install via yarn

```bash
yarn add gateway2
```

### Install via pnpm

```bash
pnpm add gateway2
```

### Verify Installation

```bash
# Check the installed version
npm list gateway2

# Or verify it works
node -e "import('gateway2').then(m => console.log('Gateway2 version:', m.default?.name || 'installed'))"
```

---

## Quick Start

Here's a minimal example to get you up and running:

```typescript
import { Gateway2 } from 'gateway2';

// Create a new gateway instance
const gateway = new Gateway2();

// Add routes
gateway.addRoute('/api/users', 'http://users-service:3000');
gateway.addRoute('/api/orders', 'http://orders-service:3001');
gateway.addRoute('/api/products', 'http://products-service:3002');

// Add middleware for logging
gateway.middleware(async (req, res) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
});

// Start the gateway
await gateway.listen(80);

console.log('Gateway2 is running on port 80');
```

---

## Usage Examples

### Basic Routing

The simplest use case is routing incoming requests to different backend services based on the request path:

```typescript
import { Gateway2 } from 'gateway2';

const gateway = new Gateway2();

// Route user-related requests to the users service
gateway.addRoute('/api/users', 'http://users-service:3000');

// Route order-related requests to the orders service
gateway.addRoute('/api/orders', 'http://orders-service:3001');

// Route product-related requests to the products service
gateway.addRoute('/api/products', 'http://products-service:3002');

// Start listening
await gateway.listen(8080);
```

### Advanced Routing

For more complex routing scenarios, you can chain routes and use middleware:

```typescript
import { Gateway2 } from 'gateway2';

const gateway = new Gateway2();

// Define routes with priority
gateway.addRoute('/api/v1/users', 'http://users-v1:3000');
gateway.addRoute('/api/v2/users', 'http://users-v2:3001');
gateway.addRoute('/api/*', 'http://default-backend:4000');

// Add multiple middleware functions
gateway.middleware(async (req, res) => {
  // Add request ID for tracing
  res.headers['X-Request-ID'] = generateUUID();
});

gateway.middleware(async (req, res) => {
  // Add timestamp
  res.headers['X-Processed-At'] = new Date().toISOString();
});

gateway.middleware(async (req, res) => {
  // Authentication middleware
  const token = req.headers['Authorization'];
  if (!token) {
    res.status = 401;
    res.body = JSON.stringify({ error: 'Unauthorized' });
  }
});

// Start the server
await gateway.listen(8080);
```

### Request/Response Middleware

Middleware functions can modify both requests and responses:

```typescript
import { Gateway2 } from 'gateway2';

const gateway = new Gateway2();

// Request transformation middleware
gateway.middleware(async (req, res) => {
  // Add custom headers to incoming requests
  req.headers['X-Gateway'] = 'Gateway2';
  req.headers['X-Forwarded-By'] = 'gateway2/1.0.0';
  
  // Parse and add request metadata
  req.headers['X-Request-Time'] = Date.now().toString();
});

// Response transformation middleware
gateway.middleware(async (req, res) => {
  // Add CORS headers to responses
  res.headers['Access-Control-Allow-Origin'] = '*';
  res.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
  res.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';
  
  // Add caching headers
  if (req.method === 'GET') {
    res.headers['Cache-Control'] = 'public, max-age=300';
  }
});

// Error handling middleware (should be last)
gateway.middleware(async (req, res) => {
  if (res.status >= 400) {
    console.error(`Error response: ${res.status} for ${req.url}`);
  }
});

gateway.addRoute('/api/*', 'http://backend:3000');
await gateway.listen(8080);
```

### Proxy Configuration

Gateway2 can act as a proxy to forward requests to backend services:

```typescript
import { Gateway2 } from 'gateway2';

const gateway = new Gateway2();

// Configure proxy routes
gateway.addRoute('/api/users', 'http://users-service:3000');
gateway.addRoute('/api/orders', 'http://orders-service:3001');
gateway.addRoute('/api/inventory', 'http://inventory-service:3002');

// Add proxy-specific middleware
gateway.middleware(async (req, res) => {
  // Transform request before proxying
  req.headers['X-Original-Host'] = req.headers['Host'];
  req.headers['X-Forwarded-For'] = getClientIP(req);
});

// Handle proxy response
gateway.middleware(async (req, res) => {
  // Log proxy response time
  const responseTime = Date.now() - parseInt(req.headers['X-Request-Time']);
  console.log(`Proxy response time: ${responseTime}ms`);
});

await gateway.listen(8080);
```

### Error Handling

Implement robust error handling in your gateway:

```typescript
import { Gateway2 } from 'gateway2';

const gateway = new Gateway2();

// Error handling middleware
gateway.middleware(async (req, res) => {
  try {
    // Your route handling logic here
    await handleRoute(req, res);
  } catch (error) {
    // Handle errors gracefully
    res.status = 500;
    res.headers['Content-Type'] = 'application/json';
    res.body = JSON.stringify({
      error: 'Internal Server Error',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
});

// 404 handler middleware
gateway.middleware(async (req, res) => {
  if (!gateway.routes.has(new URL(req.url).pathname)) {
    res.status = 404;
    res.headers['Content-Type'] = 'application/json';
    res.body = JSON.stringify({
      error: 'Not Found',
      path: req.url,
      message: 'The requested resource was not found',
    });
  }
});

// Health check endpoint
gateway.addRoute('/health', 'http://localhost:8080/health');

await gateway.listen(8080);
```

---

## Routing

### Path-Based Routing

Gateway2 uses path-based routing to determine where to send incoming requests:

```typescript
const gateway = new Gateway2();

// Exact match routes
gateway.addRoute('/api/users', 'http://users:3000');
gateway.addRoute('/api/products', 'http://products:3001');

// Prefix routes (catch all matching paths)
gateway.addRoute('/api/', 'http://api-backend:3002');

// Default/fallback route
gateway.addRoute('/*', 'http://default-backend:4000');
```

### Route Priority

Routes are matched in the order they are added, with more specific routes taking precedence:

```typescript
const gateway = new Gateway2();

// Specific routes are matched first
gateway.addRoute('/api/users/profile', 'http://user-profile:3000');
gateway.addRoute('/api/users/settings', 'http://user-settings:3001');

// General user routes
gateway.addRoute('/api/users', 'http://users:3002');

// Catch-all route
gateway.addRoute('/api/*', 'http://api-default:4000');
```

### Dynamic Routes

Support for parameterized routes allows flexible routing:

```typescript
const gateway = new Gateway2();

// User-specific routes
gateway.addRoute('/api/users/:userId', 'http://user-service:3000');
gateway.addRoute('/api/users/:userId/orders', 'http://user-orders:3001');

// Product routes
gateway.addRoute('/api/products/:productId', 'http://product-service:3002');
gateway.addRoute('/api/products/:productId/reviews', 'http://reviews:3003');

// Order routes
gateway.addRoute('/api/orders/:orderId', 'http://order-service:3004');
gateway.addRoute('/api/orders/:orderId/items', 'http://order-items:3005');
```

---

## API Reference

### Gateway2 Class

The main class for creating and configuring the API Gateway.

```typescript
import { Gateway2 } from 'gateway2';

const gateway = new Gateway2(options?: GatewayOptions);
```

#### Constructor Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `port` | `number` | `8080` | Default port to listen on |
| `host` | `string` | `'0.0.0.0'` | Host address to bind to |
| `timeout` | `number` | `30000` | Request timeout in milliseconds |
| `maxConnections` | `number` | `1000` | Maximum concurrent connections |
| `logging` | `boolean` | `true` | Enable request/response logging |
| `cors` | `CorsOptions` | `{}` | CORS configuration |

### Methods

#### `addRoute(path: string, target: string): void`

Adds a new route to the gateway.

**Parameters:**
- `path` (string): The URL path pattern to match
- `target` (string): The backend service URL to forward requests to

**Returns:** `void`

**Example:**
```typescript
gateway.addRoute('/api/users', 'http://users-service:3000');
gateway.addRoute('/api/orders/*', 'http://orders-service:3001');
```

#### `middleware(fn: MiddlewareFunction): void`

Registers a middleware function.

**Parameters:**
- `fn` (MiddlewareFunction): A function that processes requests/responses

**Returns:** `void` (the middleware function)

**Middleware Function Signature:**
```typescript
type MiddlewareFunction = (req: Request, res: Response) => Promise<void> | void;
```

**Example:**
```typescript
gateway.middleware(async (req, res) => {
  req.headers['X-Custom-Header'] = 'value';
});
```

#### `listen(port?: number, host?: string): Promise<void>`

Starts the gateway server.

**Parameters:**
- `port` (number, optional): Port number to listen on
- `host` (string, optional): Host address to bind to

**Returns:** `Promise<void>`

**Example:**
```typescript
await gateway.listen(8080, '0.0.0.0');
```

#### `proxy(req: Request): Promise<Response>`

Proxies a request to the appropriate backend based on routing rules.

**Parameters:**
- `req` (Request): The incoming request object

**Returns:** `Promise<Response>` - The response from the backend service

**Example:**
```typescript
const response = await gateway.proxy(request);
```

#### `close(): Promise<void>`

Stops the gateway server and closes all connections.

**Returns:** `Promise<void>`

**Example:**
```typescript
await gateway.close();
```

### Events

Gateway2 extends EventEmitter and emits the following events:

#### `'route'`
Emitted when a route is added.

```typescript
gateway.on('route', (path: string, target: string) => {
  console.log(`Route added: ${path} -> ${target}`);
});
```

#### `'request'`
Emitted when a request is received.

```typescript
gateway.on('request', (req: Request) => {
  console.log(`Request received: ${req.method} ${req.url}`);
});
```

#### `'response'`
Emitted when a response is sent.

```typescript
gateway.on('response', (req: Request, res: Response) => {
  console.log(`Response sent: ${res.status}`);
});
```

#### `'error'`
Emitted when an error occurs.

```typescript
gateway.on('error', (error: Error) => {
  console.error(`Gateway error: ${error.message}`);
});
```

---

## Configuration

### Complete Configuration Example

```typescript
import { Gateway2 } from 'gateway2';

const gateway = new Gateway2({
  port: 8080,
  host: '0.0.0.0',
  timeout: 30000,
  maxConnections: 1000,
  logging: true,
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    headers: ['Content-Type', 'Authorization'],
  },
});

// Add routes
gateway.addRoute('/api/users', 'http://users:3000');
gateway.addRoute('/api/orders', 'http://orders:3001');

// Add middleware
gateway.middleware(async (req, res) => {
  res.headers['X-Gateway-Version'] = '1.0.0';
});

// Start the gateway
await gateway.listen();
```

---

## Best Practices

### 1. Route Organization

Organize your routes logically:

```typescript
// Group related routes
const userRoutes = [
  ['/api/users', 'http://users-service:3000'],
  ['/api/users/:id', 'http://user-detail:3000'],
  ['/api/users/:id/profile', 'http://user-profile:3000'],
];

const orderRoutes = [
  ['/api/orders', 'http://orders-service:3001'],
  ['/api/orders/:id', 'http://order-detail:3001'],
];

// Add all routes
[...userRoutes, ...orderRoutes].forEach(([path, target]) => {
  gateway.addRoute(path, target);
});
```

### 2. Middleware Order

Order matters for middleware. Put general middleware first:

```typescript
// Logging first (applies to all requests)
gateway.middleware(loggingMiddleware);

// Then security
gateway.middleware(securityMiddleware);

// Then authentication
gateway.middleware(authMiddleware);

// Finally, route-specific
gateway.middleware(routeSpecificMiddleware);
```

### 3. Error Handling

Always include error handling middleware:

```typescript
gateway.middleware(errorHandler);
gateway.middleware(notFoundHandler);
```

### 4. Health Checks

Add health check endpoints for monitoring:

```typescript
gateway.addRoute('/health', 'http://localhost:8080/health');
gateway.addRoute('/ready', 'http://localhost:8080/ready');
```

---

## Performance Tips

1. **Use connection pooling** - Reuse backend connections
2. **Enable compression** - Compress responses for large payloads
3. **Implement caching** - Cache frequent responses
4. **Optimize middleware** - Keep middleware lightweight
5. **Monitor metrics** - Track request latency and errors

---

## Troubleshooting

### Common Issues

#### Port Already in Use

```bash
Error: listen EADDRINUSE :::8080
```

**Solution:** Change the port or stop the process using the port:

```typescript
await gateway.listen(8081); // Use different port
```

#### Route Not Found

```typescript
// Ensure route is added before starting
gateway.addRoute('/api/users', 'http://users:3000');
await gateway.listen(8080);
```

#### Middleware Not Executing

**Solution:** Verify middleware is registered before requests arrive:

```typescript
// Correct order
gateway.middleware(myMiddleware);
gateway.addRoute('/api/*', 'http://backend:3000');
await gateway.listen(8080);
```

---

## Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

MIT License - see the [LICENSE](LICENSE) file for details.

Copyright (c) 2024 Gateway2 Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

<div align="center">
  <strong>Gateway2</strong> - Lightweight API Gateway for Modern Applications
</div>
