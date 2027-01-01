import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generateAcknowledgementReply, generateUnsubscribeReply } from '../src/autoReply.js';

test('unsubscribe replies make separate requests for different emails', async () => {
    const store = new Map();
    const requests = [];
    globalThis.localStorage = {
        getItem: (key) => store.get(key) ?? null,
        setItem: (key, value) => store.set(key, value),
    };
    globalThis.fetch = async (_url, options) => {
        requests.push(JSON.parse(options.body));
        return { ok: true, json: async () => ({ choices: [{ message: { content: `reply-${requests.length}` } }] }) };
    };
    const { generateReply } = await import('../src/api.js');

    const first = await generateUnsubscribeReply({ id: 'newsletter-1', subject: 'Weekly Update', from: 'updates@example.com' }, generateReply);
    const second = await generateUnsubscribeReply({ id: 'newsletter-2', subject: 'Newsletter', from: 'newsletter@example.com' }, generateReply);

    assert.equal(first, 'reply-1');
    assert.equal(second, 'reply-2');
    assert.equal(requests.length, 2);
    assert.notEqual(requests[0].messages[1].content, requests[1].messages[1].content);
});

test('unsubscribe replies use each email id and a dedicated cache key', async () => {
    const calls = [];
    const generateReply = async (...args) => {
        calls.push(args);
        return `reply-${calls.length}`;
    };

    const first = await generateUnsubscribeReply({ id: 'newsletter-1', subject: 'Weekly Update', from: 'updates@example.com' }, generateReply);
    const second = await generateUnsubscribeReply({ id: 'newsletter-2', subject: 'Newsletter', from: 'newsletter@example.com' }, generateReply);

    assert.equal(first, 'reply-1');
    assert.equal(second, 'reply-2');
    assert.equal(calls.length, 2);
    assert.deepEqual(calls.map(([, id, cacheKey]) => [id, cacheKey]), [
        ['newsletter-1', 'auto_unsubscribe'],
        ['newsletter-2', 'auto_unsubscribe'],
    ]);
    assert.notEqual(calls[0][0], calls[1][0]);
});

test('acknowledgement replies use a separate action cache key', async () => {
    const calls = [];
    const generateReply = async (...args) => {
        calls.push(args);
        return 'ok';
    };

    await generateAcknowledgementReply({ id: 'order-7', subject: 'Order Confirmation', from: 'support@example.com' }, generateReply);

    assert.deepEqual(calls.map(([, id, cacheKey]) => [id, cacheKey]), [['order-7', 'auto_acknowledgement']]);
});
