import { vi, describe, it, expect } from 'vitest';
import { make_dispatch_fn } from './dispatch';
import { RouteCollection } from './route';

const exampleResponses = {
    one: new Response('one'),
    two: new Response('two'),
};

const exampleMethods = {
    one: (_req: Request, _mode?: string) => exampleResponses.one,
    two: (_req: Request, _mode?: string) => exampleResponses.two,
};

function example_dispatch() {
    const routes = new RouteCollection()
        .add('GET', '/api/one', exampleMethods.one)
        .add('GET', '/api/two/*', exampleMethods.two);
    return make_dispatch_fn(routes);
}

describe('dispatch', () => {
    describe('when no modes are set', () => {
        it('provides only the request object to the dispatched method', () => {
            vi.stubGlobal('location', { search: '' });
            const spy = vi.spyOn(exampleMethods, 'one');
            const req = new Request('http://localhost:1234/api/one');
            const dispatch = example_dispatch();
            const res = dispatch(req);
            expect(spy).toHaveBeenCalledExactlyOnceWith(req, undefined);
            expect(res).toBe(exampleResponses.one);
            vi.unstubAllGlobals();
        });
    });

    describe('when a mode is set', () => {
        it('provides only the request object to the dispatched method', () => {
            vi.stubGlobal('location', { search: '?mock=get_two=test' });
            const spyOne = vi.spyOn(exampleMethods, 'one');
            const spyTwo = vi.spyOn(exampleMethods, 'two');
            const dispatch = example_dispatch();
            const req = new Request('http://localhost:1234/api/two/1234');
            const res = dispatch(req);
            expect(spyOne).not.toHaveBeenCalled();
            expect(spyTwo).toHaveBeenCalledExactlyOnceWith(req, 'test');
            expect(res).toBe(exampleResponses.two);
        });
    });

    describe('when mode is set to trigger a built-in http error', () => {
        it.each([404, 500])(
            `returns an http status $0 insterad of calling the route dispatch method`,
            (code) => {
                vi.stubGlobal('location', { search: `?mock=get_one=error${code}` });
                const spy = vi.spyOn(exampleMethods, 'one');
                const dispatch = example_dispatch();
                const req = new Request('http://localhost:1234/api/one');
                const res = dispatch(req);
                expect(spy).not.toHaveBeenCalled();
                expect(res.status).toEqual(code);
                vi.unstubAllGlobals();
            }
        );
    });

    describe('when processing an unhandled route', () => {
        it('logs and returns an http error', () => {
            vi.stubGlobal('location', { search: '' });
            const log = vi.spyOn(console, 'error');
            const dispatch = example_dispatch();
            const req = new Request('http://localhost:1234/api/undefined-route');
            const res = dispatch(req);
            expect(res.status).toEqual(500);
            expect(log).toHaveBeenCalledOnce();
            expect(log.mock.calls[0][0]).toContain('/api/undefined-route');
            vi.unstubAllGlobals();
        });
    });
});
