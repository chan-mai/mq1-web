import { load } from 'cheerio';
import { adventarCalendarUrl } from '#shared/utils/adventar';

export default defineCachedEventHandler(
	async event => {
		const url = adventarCalendarUrl(getQuery(event).url);
		if (!url) throw createError({ statusCode: 400, statusMessage: 'Invalid Adventar calendar URL' });

		const html = await $fetch<string>(`${url}/embed`, {
			responseType: 'text',
			redirect: 'error',
			timeout: 3000,
			retry: 0,
		});
		const $ = load(html);
		return { weeks: $('.embed-table > tbody > tr').length };
	},
	{ name: 'adventar', swr: true, maxAge: 86400 },
);
