# Gateway2 🚪

**API Gateway** - Routing, middleware, proxy.

## Features

- **🛤️ Routing** - Path-based routing
- **🔗 Proxy** - Forward to backends
- **⚙️ Middleware** - Transform requests
- **📝 Logging** - Request logging

## Installation

```bash
npm install gateway2
```

## Usage

```typescript
import { Gateway2 } from 'gateway2';

const gateway = new Gateway2();

// Add routes
gateway.addRoute('/api/users', 'http://users:3000');
gateway.addRoute('/api/orders', 'http://orders:3001');

// Start
await gateway.listen(80);
```

## Middleware

```typescript
gateway.middleware(async (req, res) => {
  req.headers['x-gateway'] = 'true';
});
```

## License

MIT
