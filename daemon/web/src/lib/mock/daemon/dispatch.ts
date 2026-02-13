import { type RouteCollection } from './route';

type MockModes = Record<string, string>;

export function make_dispatch_fn(routes: RouteCollection) {
    // NOTE: defer location object access, as it's not available when the module is first loaded
    let modes: MockModes | null = null;

    return function dispatch(req: Request) {
        if (modes === null) {
            modes = modes_from_location();
        }

        const url = new URL(req.url);
        const route = routes.match(req.method, url.pathname);

        if (route === null) {
            const message = `Missing mock for api request: ${req.method} ${req.url}`;
            console.error(message);
            return new Response(message, { status: 500 });
        }

        const mode = modes[route.name];
        switch (mode) {
            case 'error500':
                return new Response(`Mock InteralServerError response (${route.name}=${mode})`, {
                    status: 500,
                });
            case 'error404':
                return new Response(`Mock NotFound response (${route.name}=${mode})`, {
                    status: 404,
                });
            default:
                return route.handler(req, mode);
        }
    };
}

function modes_from_param(param: string): MockModes {
    return Object.fromEntries(
        param
            .split(',')
            .map((s) => s.trim())
            .filter((s) => s.length > 0)
            .map((pair) => pair.split('='))
    );
}

function modes_from_location(): MockModes {
    const param = new URLSearchParams(globalThis.location.search).get('mock') || '';
    return modes_from_param(param);
}
