import { describe, it, expect } from 'vitest';
import { RouteCollection } from './route';

const exampleMethods = {
    get_config: (_req: Request, _mode?: string) => new Response('get_config'),
    post_config: (_req: Request, _mode?: string) => new Response('post_config'),
    get_report: (_req: Request, _mode?: string) => new Response('get_report'),
    post_analysis: (_req: Request, _mode?: string) => new Response('post_analysis'),
    get_custom_name: (_req: Request, _mode?: string) => new Response('get_custom_name'),
};

function example_routes() {
    return new RouteCollection()
        .add('GET', '/api/config', exampleMethods.get_config)
        .add('POST', '/api/config', exampleMethods.post_config)
        .add('GET', '/api/analysis-report/*', exampleMethods.get_report)
        .add('POST', '/api/analysis/*', exampleMethods.post_analysis)
        .add('GET', '/api/custom', exampleMethods.get_custom_name, 'foo_bar');
}

describe(RouteCollection, () => {
    const routes = example_routes();

    it('returns the associated handler when matching a route', () => {
        const config = routes.match('GET', '/api/config');
        expect(config?.handler).toBe(exampleMethods.get_config);

        const report = routes.match('GET', '/api/analysis-report/1234');
        expect(report?.handler).toBe(exampleMethods.get_report);

        const analysis = routes.match('POST', '/api/analysis/1234');
        expect(analysis?.handler).toBe(exampleMethods.post_analysis);
    });

    it('derives a route name for each route', () => {
        const config = routes.match('GET', '/api/config');
        expect(config?.name).toEqual('get_config');

        const report = routes.match('GET', '/api/analysis-report/1234');
        expect(report?.name).toEqual('get_analysis_report');

        const analysis = routes.match('POST', '/api/analysis/1234');
        expect(analysis?.name).toEqual('post_analysis');
    });

    it('differentiates between the same endpoint for different http methods', () => {
        const get = routes.match('GET', '/api/config');
        expect(get?.handler).toBe(exampleMethods.get_config);

        const post = routes.match('POST', '/api/config');
        expect(post?.handler).toBe(exampleMethods.post_config);
    });

    it('allows settings custom route names', () => {
        const custom = routes.match('GET', '/api/custom');
        expect(custom?.name).toEqual('foo_bar');
    });
});
