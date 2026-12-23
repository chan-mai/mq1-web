export const adventarCalendarUrl = (value: unknown): string | null => {
	if (typeof value !== 'string') return null;
	const match = value.trim().match(/^https?:\/\/adventar\.org\/calendars\/0*([1-9]\d*)\/?(?:[?#]\S*)?$/i);
	return match ? `https://adventar.org/calendars/${match[1]}` : null;
};
