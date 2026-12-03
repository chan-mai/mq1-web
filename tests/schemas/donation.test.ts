import * as v from 'valibot';
import { describe, expect, it } from 'vitest';
import { donationBodySchema } from '#shared/schemas/donation';

describe('donationBodySchema', () => {
	const valid = { currency: 'usdc', amount: '1.5', turnstileToken: 'token' };

	it('整数と小数の金額を受理する', () => {
		expect(v.safeParse(donationBodySchema, { ...valid, amount: '100' }).success).toBe(true);
		expect(v.safeParse(donationBodySchema, { ...valid, amount: '0.001' }).success).toBe(true);
	});

	it('数値型, 符号付き, 指数表記, 末尾小数点の金額を拒否する', () => {
		expect(v.safeParse(donationBodySchema, { ...valid, amount: 100 }).success).toBe(false);
		expect(v.safeParse(donationBodySchema, { ...valid, amount: '-1' }).success).toBe(false);
		expect(v.safeParse(donationBodySchema, { ...valid, amount: '1e3' }).success).toBe(false);
		expect(v.safeParse(donationBodySchema, { ...valid, amount: '1.' }).success).toBe(false);
		expect(v.safeParse(donationBodySchema, { ...valid, amount: '' }).success).toBe(false);
	});

	it('桁数上限超過の金額を拒否する', () => {
		expect(v.safeParse(donationBodySchema, { ...valid, amount: '1'.repeat(31) }).success).toBe(false);
		expect(v.safeParse(donationBodySchema, { ...valid, amount: `0.${'1'.repeat(19)}` }).success).toBe(false);
	});

	it('currency未指定と形式外を拒否する', () => {
		expect(v.safeParse(donationBodySchema, { amount: '1', turnstileToken: 'token' }).success).toBe(false);
		expect(v.safeParse(donationBodySchema, { ...valid, currency: 'USDC' }).success).toBe(false);
		expect(v.safeParse(donationBodySchema, { ...valid, currency: '' }).success).toBe(false);
	});

	it('記事ID形式のcontentIdを受理する', () => {
		expect(v.safeParse(donationBodySchema, { ...valid, contentId: 'abc_123-x' }).success).toBe(true);
	});

	it('記事ID形式外のcontentIdを拒否する', () => {
		expect(v.safeParse(donationBodySchema, { ...valid, contentId: 'ab' }).success).toBe(false);
		expect(v.safeParse(donationBodySchema, { ...valid, contentId: 'a:b:c' }).success).toBe(false);
		expect(v.safeParse(donationBodySchema, { ...valid, contentId: 'a'.repeat(65) }).success).toBe(false);
	});

	it('turnstileToken未指定, 空文字, 2048文字超過を拒否する', () => {
		expect(v.safeParse(donationBodySchema, { currency: 'usdc', amount: '1' }).success).toBe(false);
		expect(v.safeParse(donationBodySchema, { ...valid, turnstileToken: '' }).success).toBe(false);
		expect(v.safeParse(donationBodySchema, { ...valid, turnstileToken: 'a'.repeat(2049) }).success).toBe(false);
		expect(v.safeParse(donationBodySchema, { ...valid, turnstileToken: 'a'.repeat(2048) }).success).toBe(true);
	});
});
