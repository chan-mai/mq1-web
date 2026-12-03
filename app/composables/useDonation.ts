// NOTE: embed.jsがInvoice URLと同一origin必須
const checkoutLoaders = new Map<string, Promise<Zerc20Checkout>>();

const loadCheckout = (origin: string): Promise<Zerc20Checkout> => {
	const cached = checkoutLoaders.get(origin);
	if (cached) return cached;

	const loader = new Promise<Zerc20Checkout>((resolve, reject) => {
		const script = document.createElement('script');
		script.src = `${origin}/embed.js`;
		script.async = true;
		script.onload = () => {
			if (window.zerc20Checkout) resolve(window.zerc20Checkout);
			else reject(new Error('zerc20Checkout is not defined'));
		};
		script.onerror = () => reject(new Error('Failed to load checkout script'));
		document.head.append(script);
	});
	loader.catch(() => checkoutLoaders.delete(origin));
	checkoutLoaders.set(origin, loader);
	return loader;
};

export const useDonation = () => {
	const toast = useToast();
	const isCreating = ref(false);
	const isPaid = ref(false);

	const donate = async (currency: string, amount: string, turnstileToken: string, contentId?: string) => {
		if (isCreating.value) return;
		isCreating.value = true;
		try {
			const invoice = await $fetch('/api/donation', {
				method: 'POST',
				body: { currency, amount, contentId, turnstileToken },
			});
			const checkout = await loadCheckout(new URL(invoice.url).origin);
			// 表示用途のみ, 支払い確定判定には不使用
			checkout.open(invoice.url, state => {
				if (state === 'paid' || state === 'confirmed') isPaid.value = true;
			});
		} catch (err) {
			console.error('Failed to start donation:', err);
			toast.error({ title: '支払いページを開けませんでした' });
		} finally {
			isCreating.value = false;
		}
	};

	return { donate, isCreating: readonly(isCreating), isPaid: readonly(isPaid) };
};
