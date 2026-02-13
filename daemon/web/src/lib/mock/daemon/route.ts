type HttpMethod = 'GET' | 'POST' | (string & {});
type RouteHandler = (req: Request, mode?: string) => Response;
type RoutePathMatcher = (path: string) => boolean;

interface RouteInfo {
    method: HttpMethod;
    path: string;
    handler: RouteHandler;
    match: RoutePathMatcher;
    name: string;
}

//
// Define and look up route handlers
//
export class RouteCollection {
    routes: RouteInfo[] = [];

    add(
        method: HttpMethod,
        path: string,
        handler: RouteHandler,
        modeName?: string
    ): RouteCollection {
        const name = modeName ? modeName : derive_name(method, path);
        const match = matcher_for_path(path);
        this.routes.push({ method, path, handler, match, name });
        return this;
    }

    match(method: HttpMethod, path: string): RouteInfo | null {
        for (const info of this.routes) {
            if (info.method === method && info.match(path)) {
                return info;
            }
        }
        return null;
    }
}

//
// Generate function that matches path definition
//
function matcher_for_path(path: string): RoutePathMatcher {
    if (path.endsWith('/*')) {
        const prefix = path.substring(0, path.length - 1);
        return (pathToMatch: string) => pathToMatch.startsWith(prefix);
    } else {
        return (pathToMatch: string) => pathToMatch === path;
    }
}

//
// Derives a name for a method/path combination
//
// Examples:
//   GET /api/config => get_config
//   GET /api/system-stats => get_system_stats
//   GET /api/analysis-reports/* => get_analysis_report
//   POST /api/config => post_config
//   POST /api/delete-recording/* => post_delete_recording
//
function derive_name(method: HttpMethod, path: string): string {
    const parts = path.split('/').slice(2);
    parts.unshift(method.toLowerCase());
    if (parts[parts.length - 1] === '*') {
        parts.pop();
    }
    return parts.map((p) => p.replaceAll('-', '_')).join('_');
}
