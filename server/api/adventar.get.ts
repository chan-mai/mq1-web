import { load } from 'cheerio';
import { adventarCalendarUrl } from '#shared/utils/adventar';

import type { H3Event } from 'h3';

const getCalendarUrl = (event: H3Event) => {
	const url = adventarCalendarUrl(getQuery(event).url);
	if (!url) throw createError({ statusCode: 400, statusMessage: 'Invalid Adventar calendar URL' });
	return url;
};

export default defineCachedEventHandler(
	async event => {
		const url = getCalendarUrl(event);
		const html = await $fetch<string>(`${url}/embed`, {
			responseType: 'text',
			redirect: 'error',
			timeout: 3000,
			retry: 0,
		});
		const $ = load(html);
		return { weeks: $('.embed-table > tbody > tr').length };
	},
	{ name: 'adventar', getKey: getCalendarUrl, swr: true, maxAge: 86400 },
);
