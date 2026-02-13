import { RouteCollection } from './route';
import { make_dispatch_fn } from './dispatch';

type MimickedFnSig<T extends (args: any) => any> = (...args: Parameters<T>) => ReturnType<T>;

export function make_mock_api(): MimickedFnSig<typeof fetch> {
    const routes = make_route_collection();
    const dispatch = make_dispatch_fn(routes);
    for (const route of routes.routes) {
        console.debug(
            `[mock daemon] registered endpoint: ${route.method} ${route.path} [${route.name}]`
        );
    }

    return async function mock_api(
        input: string | URL | Request,
        init?: RequestInit
    ): Promise<Response> {
        const req = input instanceof Request ? input : new Request(input, init);
        return dispatch(req);
    };
}

function make_route_collection(): RouteCollection {
    const collection = new RouteCollection()
        .add('GET', '/api/log', get_log)
        .add('GET', '/api/time', get_time)
        .add('GET', '/api/system-stats', get_system_stats)
        .add('GET', '/api/analysis', get_analysis)
        .add('GET', '/api/analysis-report/*', get_analysis_report)
        .add('GET', '/api/config', get_config)
        .add('GET', '/api/qmdl-manifest', get_qmdl_manifest)
        .add('POST', '/api/time-offset', post_time_offset)
        .add('POST', '/api/config', post_config)
        .add('POST', '/api/test-notification', post_test_notification)
        .add('POST', '/api/delete-recording/*', post_delete_recording)
        .add('POST', '/api/delete-all-recordings', post_delete_all_recordings)
        .add('POST', '/api/analysis/*', post_analysis)
        .add('POST', '/api/start-recording', post_start_recording)
        .add('POST', '/api/stop-recording', post_stop_recording);
    return collection;
}

//
// --- Mock Responses ---
//

function get_log(): Response {
    return new Response(`R A Y H U N T E R 🐳
[2026-02-10T01:29:41Z INFO  rayhunter_daemon] Using configuration for device: Orbic
[2026-02-10T01:29:42Z INFO  rayhunter::diag_device] Diag device initialization succeeded after 0 retries
[2026-02-10T01:29:42Z INFO  rayhunter::diag_device] retrieving diag logging capabilities...
[2026-02-10T01:29:42Z WARN  rayhunter::diag] warning: 329 leftover bytes when parsing Message
[2026-02-10T01:29:42Z INFO  rayhunter::diag_device] enabled logging for log type 1
[2026-02-10T01:29:42Z WARN  rayhunter::diag] warning: 298 leftover bytes when parsing Message
[2026-02-10T01:29:42Z INFO  rayhunter::diag_device] enabled logging for log type 4
[2026-02-10T01:29:42Z WARN  rayhunter::diag] warning: 140 leftover bytes when parsing Message
[2026-02-10T01:29:42Z INFO  rayhunter::diag_device] enabled logging for log type 5
[2026-02-10T01:29:42Z WARN  rayhunter::diag] warning: 168 leftover bytes when parsing Message
[2026-02-10T01:29:42Z INFO  rayhunter::diag_device] enabled logging for log type 7
[2026-02-10T01:29:42Z WARN  rayhunter::diag] warning: 122 leftover bytes when parsing Message
[2026-02-10T01:29:42Z INFO  rayhunter::diag_device] enabled logging for log type 10
[2026-02-10T01:29:42Z WARN  rayhunter::diag] warning: 73 leftover bytes when parsing Message
[2026-02-10T01:29:42Z INFO  rayhunter::diag_device] enabled logging for log type 11
[2026-02-10T01:29:42Z WARN  rayhunter::diag] warning: 72 leftover bytes when parsing Message
[2026-02-10T01:29:42Z INFO  rayhunter::diag_device] enabled logging for log type 13
[2026-02-10T01:29:42Z INFO  rayhunter_daemon] Starting Diag Thread
[2026-02-10T01:29:42Z INFO  rayhunter_daemon] Starting UI
[2026-02-10T01:29:42Z INFO  rayhunter_daemon] Starting Key Input service
[2026-02-10T01:29:42Z INFO  rayhunter_daemon] create shutdown thread
[2026-02-10T01:29:42Z INFO  rayhunter_daemon] spinning up server
[2026-02-10T01:29:42Z INFO  rayhunter_daemon] The orca is hunting for stingrays...
`);
}

function get_time(_req: Request, mode?: string): Response {
    let date = new Date();
    if (mode === 'drifted') {
        date = new Date(date.getTime() - 155000); // drift by 155 seconds
    }

    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    const nanos = (date.getMilliseconds() * 1000000).toString().padStart(9, '0');

    const tzOffset = date.getTimezoneOffset();
    const tzHours = Math.floor(Math.abs(tzOffset) / 60)
        .toString()
        .padStart(2, '0');
    const tzMinutes = (tzOffset % 60).toString().padStart(2, '0');
    const tzPrefix = tzOffset >= 0 ? '-' : '+';

    const time = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${nanos}${tzPrefix}${tzHours}:${tzMinutes}`;

    return new Response(
        JSON.stringify({
            system_time: time,
            adjusted_time: time,
            offset_seconds: 0,
        })
    );
}

function get_analysis(): Response {
    return new Response(
        JSON.stringify({
            queued: [],
            running: null,
            finished: ['1770509676', '1770686982'],
        })
    );
}

function get_qmdl_manifest(): Response {
    return new Response(
        JSON.stringify({
            entries: [
                {
                    name: '1770509676',
                    start_time: '2026-02-07T19:14:36.394054582-05:00',
                    last_message_time: '2026-02-08T15:02:46.101732912-05:00',
                    qmdl_size_bytes: 1118844,
                    rayhunter_version: '0.10.1',
                    system_os: 'Linux 3.18.48',
                    arch: 'armv7l',
                },
                {
                    name: '1770686982',
                    start_time: '2026-02-09T20:29:42.218304061-05:00',
                    last_message_time: '2026-02-09T20:30:32.966731229-05:00',
                    qmdl_size_bytes: 2311,
                    rayhunter_version: '0.10.1',
                    system_os: 'Linux 3.18.48',
                    arch: 'armv7l',
                },
            ],
            current_entry: null,
        })
    );
}

function get_system_stats(): Response {
    return new Response(
        JSON.stringify({
            disk_stats: {
                partition: 'ubi0:usrfs',
                total_size: '214.7M',
                used_size: '6.1M',
                available_size: '208.7M',
                used_percent: '3%',
                mounted_on: '/data',
            },
            memory_stats: {
                total: '158.7M',
                used: '133.4M',
                free: '25.3M',
            },
            runtime_metadata: {
                rayhunter_version: '0.10.1',
                system_os: 'Linux 3.18.48',
                arch: 'armv7l',
            },
            battery_status: {
                level: 10,
                is_plugged_in: false,
            },
        })
    );
}

function get_config(): Response {
    const config = {
        qmdl_store_path: '/data/rayhunter/qmdl',
        port: 8080,
        debug_mode: false,
        device: 'orbic',
        ui_level: 1,
        colorblind_mode: false,
        key_input_mode: 1,
        ntfy_url: '',
        enabled_notifications: ['Warning', 'LowBattery'],
        analyzers: {
            imsi_requested: true,
            connection_redirect_2g_downgrade: true,
            lte_sib6_and_7_downgrade: true,
            null_cipher: true,
            nas_null_cipher: true,
            incomplete_sib: true,
            test_analyzer: false,
        },
    };

    return new Response(JSON.stringify(config));
}

function get_analysis_report(): Response {
    return new Response(`{"analyzers":[{"name":"Identity (IMSI or IMEI) requested in suspicious manner","description":"Tests whether the ME sends an Identity Request NAS message without either an associated attach request or auth accept message","version":3},{"name":"Connection Release/Redirected Carrier 2G Downgrade","description":"Tests if a cell releases our connection and redirects us to a 2G cell.","version":1},{"name":"LTE SIB 6/7 Downgrade","description":"Tests for LTE cells broadcasting a SIB type 6 and 7 which include 2G/3G frequencies with higher priorities.","version":2},{"name":"Null Cipher","description":"Tests whether the cell suggests using a null cipher (EEA0)","version":1},{"name":"NAS Null Cipher Requested","description":"Tests whether the MME requests to use a null cipher in the NAS security mode command","version":1},{"name":"Incomplete SIB","description":"Tests whether a SIB1 message contains a full chain of followup sibs","version":2},{"name":"Test Analyzer","description":"This is an analyzer which can be used to test that your rayhunter is working. It will generate an alert for every SIB1 message (a beacon from the cell tower) that it sees. Do not leave this on when you are hunting or it will be very noisy.","version":1}],"rayhunter":{"rayhunter_version":"0.10.1","system_os":"Linux 3.18.48","arch":"armv7l"},"report_version":2}
{"packet_timestamp":"2026-02-10T03:29:44.966Z","skipped_message_reason":null,"events":[null,null,null,null,null,null,{"event_type":"Low","message":"SIB1 received CID: 123456, TAC: 513, PLMN: 987-654 (packet 8)"}]}
{"packet_timestamp":"2026-02-10T03:29:44.966Z","skipped_message_reason":null,"events":[null,null,null,null,null,null,{"event_type":"Low","message":"SIB1 received CID: 123456, TAC: 513, PLMN: 987-654 (packet 9)"}]}
`);
}

function post_time_offset(): Response {
    return new Response('Syncing clock currently not possible in mock mode', { status: 500 });
}

function post_config(): Response {
    return new Response('Changing configuration currently not possible in mock mode', {
        status: 500,
    });
}

function post_test_notification(): Response {
    return new Response('Sending notifications currently not possible in mock mode', {
        status: 500,
    });
}

function post_delete_all_recordings(): Response {
    return new Response('Deleting all recordings currently not possible in mock mode', {
        status: 500,
    });
}

function post_analysis(): Response {
    return new Response('Re-analyzing a recording currently not possible in mock mode', {
        status: 500,
    });
}

function post_delete_recording(): Response {
    return new Response('Deleting a recording currently not possible in mock mode', {
        status: 500,
    });
}

function post_start_recording(): Response {
    return new Response('Starting a recording currently not possible in mock mode', {
        status: 500,
    });
}

function post_stop_recording(): Response {
    return new Response('Stopping a recording currently not possible in mock mode', {
        status: 500,
    });
}
