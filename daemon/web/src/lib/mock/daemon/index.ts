//
// Mock Rayhunter daemon api to facilitate front-end development.
//
// See: https://github.com/EFForg/rayhunter/issues/826
//

import { make_mock_api } from './api';
export { is_daemon_api_mocking_enabled, emit_deamon_api_mocking_warning } from './hook';

export const mock_daemon_fetch = make_mock_api;
