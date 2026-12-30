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
	const probeWidth = ref(false);
	let heightReceived = false;
	let probeActive = false;
	let registrationTimer: number | undefined;
	let registrationTimeout: number | undefined;
	let probeStartTimer: number | undefined;
	let probeStopTimer: number | undefined;
	let probeFallbackTimer: number | undefined;
	let pendingProbeHeight: number | undefined;
	let visibilityObserver: IntersectionObserver | undefined;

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

	const clearProbeTimers = () => {
		if (probeStartTimer !== undefined) window.clearTimeout(probeStartTimer);
		if (probeStopTimer !== undefined) window.clearTimeout(probeStopTimer);
		if (probeFallbackTimer !== undefined) window.clearTimeout(probeFallbackTimer);
		probeStartTimer = undefined;
		probeStopTimer = undefined;
		probeFallbackTimer = undefined;
		pendingProbeHeight = undefined;
	};

	const stopProbe = () => {
		probeActive = false;
		probeWidth.value = false;
		if (probeStopTimer !== undefined) window.clearTimeout(probeStopTimer);
		probeStopTimer = undefined;
	};

	const startProbe = () => {
		probeStartTimer = undefined;
		if (heightReceived || probeActive) return;
		probeActive = true;
		// ResizeObserver再通知用の幅変更
		probeWidth.value = true;
		registerIframe();
		probeStopTimer = window.setTimeout(stopProbe, 1000);
	};

	const useProbeHeightFallback = () => {
		if (probeFallbackTimer !== undefined) window.clearTimeout(probeFallbackTimer);
		probeFallbackTimer = window.setTimeout(() => {
			probeFallbackTimer = undefined;
			if (heightReceived || pendingProbeHeight === undefined) return;
			heightReceived = true;
			stopRegistration();
			embedHeight.value = pendingProbeHeight;
			pendingProbeHeight = undefined;
		}, 300);
	};

	const scheduleProbe = () => {
		if (probeStartTimer !== undefined) window.clearTimeout(probeStartTimer);
		if (heightReceived) return;
		probeStartTimer = window.setTimeout(startProbe, 100);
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
			scheduleProbe();
			return;
		}

		if (event.data?.type !== 'misskey:embed:changeHeight' || event.data.iframeId !== embedId) return;
		const height = Number(event.data.payload?.height);
		if (!Number.isFinite(height) || height <= 0) return;
		if (probeActive) {
			pendingProbeHeight = height;
			stopProbe();
			useProbeHeightFallback();
			return;
		}
		heightReceived = true;
		stopRegistration();
		clearProbeTimers();
		embedHeight.value = height;
	};

	onMounted(() => {
		window.addEventListener('message', handleMessage);
		visibilityObserver = new IntersectionObserver(entries => {
			if (!entries.some(entry => entry.isIntersecting) || heightReceived) return;
			startRegistration();
			scheduleProbe();
		});
		if (iframeRef.value) visibilityObserver.observe(iframeRef.value);
		shouldLoad.value = true;
		nextTick(startRegistration);
	});

	onBeforeUnmount(() => {
		visibilityObserver?.disconnect();
		stopRegistration();
		clearProbeTimers();
		stopProbe();
		window.removeEventListener('message', handleMessage);
	});

	const iframeStyle = computed(
		() =>
			`border: none; width: ${probeWidth.value ? '1px' : '100%'}; max-width: 500px; height: ${embedHeight.value}px; color-scheme: light dark;`,
	);

	return { iframeRef, iframeStyle, shouldLoad, registerIframe };
};
