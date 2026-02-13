export function is_daemon_api_mocking_enabled(): boolean {
    return 'MOCK' === import.meta.env.VITE_RH_DAEMON_MODE;
}

export function emit_deamon_api_mocking_warning(): void {
    console.warn(
        'WARNING: Rayhunter daemon api mocking is enabled; only canned responses are used.'
    );
}
