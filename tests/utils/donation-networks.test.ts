import { describe, expect, it } from 'vitest';
import { DONATION_NETWORKS, getDonationNetwork } from '#shared/utils/donation-networks';

describe('getDonationNetwork', () => {
	it('mainnetとtestnetを返す', () => {
		expect(getDonationNetwork('mainnet')).toBe(DONATION_NETWORKS.mainnet);
		expect(getDonationNetwork('testnet')).toBe(DONATION_NETWORKS.testnet);
	});

	it('未定義のネットワーク名とprototypeのプロパティ名を拒否する', () => {
		expect(getDonationNetwork('')).toBeUndefined();
		expect(getDonationNetwork('devnet')).toBeUndefined();
		expect(getDonationNetwork('toString')).toBeUndefined();
	});
});

describe('DONATION_NETWORKS', () => {
	it('両ネットワークで同じ通貨IDを同じ順で定義する', () => {
		const ids = (network: keyof typeof DONATION_NETWORKS) => DONATION_NETWORKS[network].currencies.map(c => c.id);
		expect(ids('testnet')).toEqual(ids('mainnet'));
	});

	it('通貨IDとプリセットが送信時の検証形式に一致する', () => {
		for (const network of Object.values(DONATION_NETWORKS)) {
			for (const currency of network.currencies) {
				expect(currency.id).toMatch(/^[a-z0-9-]{1,32}$/);
				expect(currency.accept.length).toBeGreaterThan(0);
				for (const preset of currency.presets) expect(preset).toMatch(/^\d{1,30}(\.\d{1,18})?$/);
			}
		}
	});
});
