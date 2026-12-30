type MisskeyEmbedMessage = {
	type?: string;
	iframeId?: string;
	payload?: {
		height?: unknown;
	};
};

export const useMisskeyEmbed = (embedId: string) => {
	const iframeRef = ref<HTMLIFrameElement | null>(null);
	const shouldLoad = ref(false);
	const embedHeight = ref(300);
	let heightReceived = false;
	let registrationTimer: number | undefined;
	let registrationTimeout: number | undefined;

	const registerIframe = () => {
		iframeRef.value?.contentWindow?.postMessage(
			{
				type: 'misskey:embedParent:registerIframeId',
				payload: { iframeId: embedId },
			},
			'*',
		);
	};

	const stopRegistration = () => {
		if (registrationTimer !== undefined) window.clearInterval(registrationTimer);
		if (registrationTimeout !== undefined) window.clearTimeout(registrationTimeout);
		registrationTimer = undefined;
		registrationTimeout = undefined;
	};

	// embed起動前後へ登録を繰り返し送信
	const startRegistration = () => {
		stopRegistration();
		registerIframe();
		registrationTimer = window.setInterval(() => {
			if (heightReceived) {
				stopRegistration();
				return;
			}
			registerIframe();
		}, 100);
		registrationTimeout = window.setTimeout(stopRegistration, 10000);
	};

	const handleMessage = (event: MessageEvent<MisskeyEmbedMessage | null | undefined>) => {
		const iframe = iframeRef.value;
		if (!iframe || event.source !== iframe.contentWindow) return;

		if (event.data?.type === 'misskey:embed:ready') {
			registerIframe();
			return;
		}

		if (event.data?.type !== 'misskey:embed:changeHeight' || event.data.iframeId !== embedId) return;
		const height = Number(event.data.payload?.height);
		if (!Number.isFinite(height) || height <= 0) return;
		heightReceived = true;
		stopRegistration();
		embedHeight.value = height;
	};

	onMounted(() => {
		window.addEventListener('message', handleMessage);
		shouldLoad.value = true;
		nextTick(startRegistration);
	});

	onBeforeUnmount(() => {
		stopRegistration();
		window.removeEventListener('message', handleMessage);
	});

	const iframeStyle = computed(
		() => `border: none; width: 100%; max-width: 500px; height: ${embedHeight.value}px; color-scheme: light dark;`,
	);

	return { iframeRef, iframeStyle, shouldLoad, registerIframe };
};
