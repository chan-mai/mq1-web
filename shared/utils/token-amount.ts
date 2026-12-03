const TOKEN_AMOUNT_PATTERN = /^(\d+)(?:\.(\d+))?$/;

// 10進文字列→base units, 不正値と0はnull
export const parseTokenAmount = (amount: string, decimals: number): bigint | null => {
	const match = TOKEN_AMOUNT_PATTERN.exec(amount);
	if (!match) return null;
	const [, integer = '', fraction = ''] = match;
	if (fraction.length > decimals) return null;
	const value = BigInt(integer + fraction.padEnd(decimals, '0'));
	return value > 0n ? value : null;
};
