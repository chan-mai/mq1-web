import { nanoid } from 'nanoid';
import { donationBodySchema } from '#shared/schemas/donation';
import { getDonationNetwork } from '#shared/utils/donation-networks';
import { parseTokenAmount } from '#shared/utils/token-amount';

import type { H3Event } from 'h3';

// Invoice追跡上限の消費抑制
const INVOICE_EXPIRES_IN_SECONDS = 1800;

const TURNSTILE_ACTION = 'donation';

const verifyTurnstile = async (event: H3Event, token: string) => {
	const result = await verifyTurnstileToken(token, event, AbortSignal.timeout(10_000)).catch((err: unknown) => {
		console.error('Turnstile siteverify request failed:', err);
		throw createError({
			statusCode: 502,
			statusMessage: 'Turnstile verification unavailable',
		});
	});
	const isExpectedOrigin = import.meta.dev || (result.action === TURNSTILE_ACTION && result.hostname === getRequestURL(event).hostname);
	if (!result.success || !isExpectedOrigin) {
		console.warn('Turnstile validation failed:', result['error-codes']);
		throw createError({
			statusCode: 403,
			statusMessage: 'Turnstile validation failed',
		});
	}
};

export default defineEventHandler(async event => {
	const { currency: currencyId, amount, contentId, turnstileToken } = await validateBody(event, donationBodySchema);
	const config = useRuntimeConfig(event);
	const network = getDonationNetwork(config.public.donationNetwork);
	if (!config.donation.apiKey || !config.turnstile.secretKey || !network) {
		throw createError({
			statusCode: 503,
			statusMessage: 'Donation is not configured',
		});
	}

	const currency = network.currencies.find(c => c.id === currencyId);
	if (!currency) {
		throw createError({
			statusCode: 400,
			statusMessage: 'Validation Error',
			message: 'Unknown currency',
		});
	}
	const baseUnitAmount = parseTokenAmount(amount, currency.decimals);
	if (baseUnitAmount === null) {
		throw createError({
			statusCode: 400,
			statusMessage: 'Validation Error',
			message: 'Invalid amount',
		});
	}

	await verifyTurnstile(event, turnstileToken);

	const response = await fetch(new URL('/api/invoices', network.checkoutBaseUrl), {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${config.donation.apiKey}`,
		},
		body: JSON.stringify({
			accept: currency.accept.map(({ chainId, token }) => ({
				chainId,
				token,
				amount: baseUnitAmount.toString(),
			})),
			orderId: `donation:${contentId ?? 'page'}:${nanoid(12)}`,
			expiresIn: INVOICE_EXPIRES_IN_SECONDS,
		}),
	});

	if (!response.ok) {
		console.error('zERC20 invoice creation failed:', response.status, await response.text());
		throw createError({
			statusCode: 502,
			statusMessage: 'Invoice creation failed',
		});
	}

	const invoice = (await response.json()) as { id: string; url: string };
	return { id: invoice.id, url: invoice.url };
});
