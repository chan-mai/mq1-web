type DonationCurrency = {
	id: string;
	symbol: string;
	decimals: number;
	presets: readonly string[];
	accept: readonly { chainId: string; token: string }[];
};

type DonationNetworkConfig = {
	checkoutBaseUrl: string;
	currencies: readonly DonationCurrency[];
};
