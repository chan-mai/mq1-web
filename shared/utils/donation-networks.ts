const PRESETS = {
	JPYC: ['100', '500', '1000', '5000'],
	USDC: ['1', '3', '5', '10'],
	ETH: ['0.001', '0.003', '0.005', '0.01'],
	POL: ['5', '10', '30', '50'],
	BNB: ['0.001', '0.003', '0.005', '0.01'],
} as const;

const acceptOn = (token: string, chainIds: readonly string[]) => chainIds.map(chainId => ({ chainId, token }));

const currency = (symbol: keyof typeof PRESETS, decimals: number, token: string, chainIds: readonly string[]): DonationCurrency => ({
	id: symbol.toLowerCase(),
	symbol,
	decimals,
	presets: PRESETS[symbol],
	accept: acceptOn(token, chainIds),
});

// ZERC20Factoryのオンチェーン登録内容
const MAINNET_NATIVE = '0xC544e6DF95E76078ae19f11B9f7AfAeF8eF62d14';
const MAINNET_USDC = '0x421976F8270DcA7D3089020c76c672B063bEd3B1';
const MAINNET_JPYC = '0x6C36C042e7a225898D993192F2679dA3BfeD1e81';
const TESTNET_NATIVE = '0x7E723194DF6b6b99285599635A6a6fbAfd32eAf0';
const TESTNET_USDC = '0x32c83780bc6Ac14e8A2938d4Fd192d3721ef3D9f';
const TESTNET_JPYC = '0xa6028C01d1757584ef514252746585D36733fc0F';

export const DONATION_NETWORKS = {
	mainnet: {
		checkoutBaseUrl: 'https://pay.v2.zerc20.io',
		currencies: [
			currency('JPYC', 18, MAINNET_JPYC, ['137']),
			currency('USDC', 6, MAINNET_USDC, ['1', '8453', '42161', '137']),
			currency('ETH', 18, MAINNET_NATIVE, ['1', '8453', '42161']),
			currency('POL', 18, MAINNET_NATIVE, ['137']),
			currency('BNB', 18, MAINNET_NATIVE, ['56']),
		],
	},
	testnet: {
		checkoutBaseUrl: 'https://pay.testnet-v2.zerc20.io',
		currencies: [
			currency('JPYC', 18, TESTNET_JPYC, ['80002']),
			currency('USDC', 6, TESTNET_USDC, ['11155111', '84532', '421614', '97', '80002']),
			currency('ETH', 18, TESTNET_NATIVE, ['11155111', '84532', '421614']),
			currency('POL', 18, TESTNET_NATIVE, ['80002']),
			currency('BNB', 18, TESTNET_NATIVE, ['97']),
		],
	},
} as const satisfies Record<string, DonationNetworkConfig>;

export const getDonationNetwork = (network: string): DonationNetworkConfig | undefined =>
	Object.hasOwn(DONATION_NETWORKS, network) ? DONATION_NETWORKS[network as keyof typeof DONATION_NETWORKS] : undefined;
