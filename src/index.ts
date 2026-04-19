export class Gateway2 {
  private routes = new Map<string, string>();
  addRoute(path: string, target: string) { this.routes.set(path, target); }
  async proxy(req: Request): Promise<Response> {
    const target = this.routes.get(new URL(req.url).pathname);
    return target ? new Response(`Proxy to ${target}`) : new Response('Not Found', { status: 404 });
  }
  middleware(fn: Function) { return fn; }
}
export default Gateway2;
