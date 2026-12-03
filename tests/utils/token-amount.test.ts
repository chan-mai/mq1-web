import { describe, expect, it } from 'vitest';
import { parseTokenAmount } from '#shared/utils/token-amount';

describe('parseTokenAmount', () => {
	it('整数をbase unitsへ変換する', () => {
		expect(parseTokenAmount('100', 18)).toBe(100n * 10n ** 18n);
		expect(parseTokenAmount('5', 6)).toBe(5_000_000n);
	});

	it('小数をbase unitsへ変換する', () => {
		expect(parseTokenAmount('0.001', 18)).toBe(10n ** 15n);
		expect(parseTokenAmount('1.5', 6)).toBe(1_500_000n);
		expect(parseTokenAmount('0.000001', 6)).toBe(1n);
	});

	it('decimals超過の小数桁を拒否する', () => {
		expect(parseTokenAmount('0.0000001', 6)).toBeNull();
	});

	it('0と不正形式を拒否する', () => {
		expect(parseTokenAmount('0', 6)).toBeNull();
		expect(parseTokenAmount('0.000', 6)).toBeNull();
		expect(parseTokenAmount('', 6)).toBeNull();
		expect(parseTokenAmount('-1', 6)).toBeNull();
		expect(parseTokenAmount('1e3', 6)).toBeNull();
		expect(parseTokenAmount('1,000', 6)).toBeNull();
		expect(parseTokenAmount('.5', 6)).toBeNull();
	});
});
