import * as v from 'valibot';
import { ARTICLE_ID_PATTERN } from './common';

const CURRENCY_ID_PATTERN = /^[a-z0-9-]{1,32}$/;

// 桁数上限のみ 小数桁数はcurrencyで
export const DONATION_AMOUNT_PATTERN = /^\d{1,30}(\.\d{1,18})?$/;

export const donationBodySchema = v.object({
	currency: v.pipe(v.string(), v.regex(CURRENCY_ID_PATTERN)),
	amount: v.pipe(v.string(), v.regex(DONATION_AMOUNT_PATTERN)),
	contentId: v.optional(v.pipe(v.string(), v.regex(ARTICLE_ID_PATTERN))),
	turnstileToken: v.pipe(v.string(), v.minLength(1), v.maxLength(2048)),
});
