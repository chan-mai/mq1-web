// 5分の有効期限前に再生成
const TURNSTILE_STALE_MS = 240_000;
const ENSURE_FRESH_TIMEOUT_MS = 10_000;

export function useTurnstileWidget() {
	const widgetRef = ref<{ reset: () => void } | null>(null);
	const token = ref('');
	const issuedAt = ref<number | null>(null);
	let staleTimer: ReturnType<typeof setTimeout> | null = null;
	let cancelWait: (() => void) | null = null;

	watch(token, newToken => {
		if (staleTimer) clearTimeout(staleTimer);
		if (!newToken) {
			issuedAt.value = null;
			return;
		}
		issuedAt.value = Date.now();
		// バックグラウンドタブでタイマー停止時はensureFreshToken, visibilitychangeで再取得
		staleTimer = setTimeout(reset, TURNSTILE_STALE_MS);
	});

	function isStale(): boolean {
		return issuedAt.value === null || Date.now() - issuedAt.value > TURNSTILE_STALE_MS;
	}

	// NuxtTurnstileのreset()はv-model非クリア
	function reset(): void {
		token.value = '';
		widgetRef.value?.reset();
	}

	// タイムアウト時null
	function waitForToken(timeoutMs: number): Promise<string | null> {
		return new Promise(resolve => {
			const timer = setTimeout(() => {
				cleanup();
				resolve(null);
			}, timeoutMs);
			const stop = watch(token, t => {
				if (t) {
					cleanup();
					resolve(t);
				}
			});

			function cleanup(): void {
				clearTimeout(timer);
				stop();
				cancelWait = null;
			}

			cancelWait = () => {
				cleanup();
				resolve(null);
			};
		});
	}

	// 失効, 未取得時reset後に再取得待機
	async function ensureFreshToken(timeoutMs = ENSURE_FRESH_TIMEOUT_MS): Promise<string | null> {
		if (token.value && !isStale()) return token.value;
		reset();
		return waitForToken(timeoutMs);
	}

	function onVisibilityChange(): void {
		if (document.visibilityState !== 'visible') return;
		if (token.value && isStale()) reset();
	}

	onMounted(() => {
		document.addEventListener('visibilitychange', onVisibilityChange);
	});

	onUnmounted(() => {
		if (staleTimer) clearTimeout(staleTimer);
		cancelWait?.();
		document.removeEventListener('visibilitychange', onVisibilityChange);
	});

	function onError(code?: string | number): void {
		// 3000xx: 期限切れ, 解析失敗等の再試行可能エラー
		if (String(code).startsWith('3000')) {
			reset();
		}
	}

	return { widgetRef, token, onError, reset, ensureFreshToken };
}
