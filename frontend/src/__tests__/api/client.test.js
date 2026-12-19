import client from '../../api/client';

describe('client', () => {
    let adapter;

    beforeEach(() => {
        localStorage.clear();

        adapter = jest.fn((config) =>
            Promise.resolve({
                data: {},
                status: 200,
                statusText: 'OK',
                headers: {},
                config,
            })
        );

        client.defaults.adapter = adapter;
    });

    afterEach(() => {
        jest.restoreAllMocks();
        delete process.env.VITE_API_URL;
    });

    it('adds the Authorization header when a token exists', async () => {
        localStorage.setItem('token', 'abc');

        await client.get('/notes');

        expect(adapter).toHaveBeenCalledTimes(1);
        expect(
            adapter.mock.calls[0][0].headers.Authorization
        ).toBe('Bearer abc');
    });

    it('does not add the Authorization header when no token exists', async () => {
        await client.get('/notes');

        expect(adapter).toHaveBeenCalledTimes(1);
        expect(
            adapter.mock.calls[0][0].headers.Authorization
        ).toBeUndefined();
    });

    it('continues the request when localStorage throws an error', async () => {
        jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('denied');
        });

        const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

        await client.get('/notes');

        expect(adapter).toHaveBeenCalledTimes(1);
        expect(
            adapter.mock.calls[0][0].headers.Authorization
        ).toBeUndefined();
        expect(spy).toHaveBeenCalledTimes(1);
    });

    it('uses the API base URL from the environment variable', async () => {
        jest.resetModules();

        process.env.VITE_API_URL = 'http://localhost:5000/api';

        const { default: fresh } = await import('../../api/client');

        expect(fresh.defaults.baseURL).toBe(
            'http://localhost:5000/api'
        );
    });
});
