# Mock Daemon API Notes

See also: https://github.com/EFForg/rayhunter/issues/826

## Enabling Response Mocking

Mocking of the Daemon API is enabled by setting the `VITE_RH_DAEMON_MODE=MOCK` environment variable when starting the dev server:

```bash
VITE_RH_DAEMON_MODE=MOCK npm run dev
```

When this variable is set, the frontend routes API calls through the mock layer instead of the real backend.

## Selecting Mock Responses

To simulate different backend states, pass a `mock` query parameter in the app URL. This allows selecting a mock mode per endpoint handler.

Handler names are derived from the mocked API endpoint (see `route.spec.ts` for examples). When mocking is enabled, available handler names are printed to the browser dev console at startup.

### Built‑in HTTP status modes

- `error404` — return `404 Not Found` instead of the canned response
- `error500` — return `500 Internal Server Error` instead of the canned response

### Handler invocation

Each response handler (see `daemon/web/src/lib/mock/daemon/api.ts`) is invoked with:

1. the `Request` object
2. the mode string specified for that handler

If a handler is assigned an HTTP error mode (`error404` / `error500`), it is not invoked; the error response is returned directly.

### Example

```text
http://localhost:5173/?mock=get_time=drift,get_analysis_report=error500
```

Behavior:

- `get_time` handler is invoked with mode `drift`
- `get_analysis_report` handler is **not** invoked; a `500` response is returned

## Production Builds

During production builds, tree‑shaking removes all mock code. Since `VITE_RH_DAEMON_MODE` is unset, mock module functions are never referenced and are excluded from the bundle.
