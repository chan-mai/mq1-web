<script setup lang="ts">
import { getDonationNetwork } from '#shared/utils/donation-networks';
import { parseTokenAmount } from '#shared/utils/token-amount';

const props = defineProps<{
	contentId?: string;
}>();

const currencies = getDonationNetwork(useRuntimeConfig().public.donationNetwork)?.currencies ?? [];
const { donate, isCreating, isPaid } = useDonation();
const toast = useToast();
const {
	widgetRef: turnstile,
	token: turnstileToken,
	onError: onTurnstileError,
	reset: resetTurnstile,
	ensureFreshToken,
} = useTurnstileWidget();
const isVerifying = ref(false);

const notes = [
	{ icon: 'lucide:eye-off', text: 'あなたが自分で明かさない限り、あなたが私を支援したことが第三者に知られることはありません。' },
	{ icon: 'lucide:eye', text: '送金元のウォレットアドレスは私から確認できます。' },
	{ icon: 'lucide:blocks', text: 'あなたのアドレスから誰かへ送金した事実そのものはブロックチェーン上で誰もが確認できます。' },
];

const currencyId = ref(currencies[0]?.id ?? '');
const currency = computed(() => currencies.find(c => c.id === currencyId.value));
const preset = ref(currencies[0]?.presets[1] ?? '');
const customAmount = ref('');
const isCustom = ref(false);
const amount = computed(() => (isCustom.value ? customAmount.value : preset.value));
const customInput = useTemplateRef<HTMLInputElement>('customInput');

const selectCurrency = (id: string) => {
	currencyId.value = id;
	preset.value = currencies.find(c => c.id === id)?.presets[1] ?? '';
	customAmount.value = '';
	isCustom.value = false;
};

const selectPreset = (value: string) => {
	preset.value = value;
	customAmount.value = '';
	isCustom.value = false;
};

const tabList = useTemplateRef<HTMLElement>('tabList');
const indicator = reactive({ left: 0, width: 0, ready: false });

const updateIndicator = () => {
	const tab = tabList.value?.querySelector<HTMLElement>('[aria-pressed="true"]');
	if (!tab) return;
	indicator.left = tab.offsetLeft;
	indicator.width = tab.offsetWidth;
	// 初回配置時のスライド抑止
	if (!indicator.ready) requestAnimationFrame(() => (indicator.ready = true));
};

watch(currencyId, () => nextTick(updateIndicator));
useResizeObserver(tabList, updateIndicator);

watch([customAmount, currencyId], () => customInput.value?.setCustomValidity(''));

const formatAmount = (value: string) => Number(value).toLocaleString('ja-JP', { maximumFractionDigits: 18 });

const isValidAmount = computed(() => !!currency.value && parseTokenAmount(amount.value, currency.value.decimals) !== null);

const submit = async () => {
	if (!currency.value || !customInput.value || isVerifying.value) return;
	if (!isValidAmount.value) {
		customInput.value.setCustomValidity('金額を正しく入力してください');
		customInput.value.reportValidity();
		return;
	}
	isVerifying.value = true;
	try {
		const token = await ensureFreshToken();
		if (!token) {
			toast.error({ title: '認証を完了できませんでした' });
			return;
		}
		await donate(currency.value.id, amount.value, token, props.contentId);
	} finally {
		// トークン単回使用
		resetTurnstile();
		isVerifying.value = false;
	}
};
</script>

<template>
	<div v-if="isPaid" class="flex flex-col items-center gap-3 py-6 text-center" role="status" aria-live="polite">
		<Icon name="lucide:heart" class="size-10 text-pink-500" />
		<p class="text-lg font-semibold text-fg">応援ありがとうございます</p>
	</div>

	<form v-else-if="currency" class="flex flex-col" @submit.prevent="submit">
		<div ref="tabList" role="group" aria-label="通貨" class="relative flex overflow-x-auto [scrollbar-width:none]">
			<button
				v-for="c in currencies"
				:key="c.id"
				type="button"
				:aria-pressed="currencyId === c.id"
				:class="[
					'shrink-0 border-none bg-transparent px-4 py-2.5 text-sm font-semibold transition-colors',
					currencyId === c.id ? 'text-fg' : 'text-fg-muted hover:text-fg',
				]"
				@click="selectCurrency(c.id)"
			>
				{{ c.symbol }}
			</button>
			<span
				aria-hidden="true"
				:class="[
					'pointer-events-none absolute bottom-0 h-0.5 rounded-full bg-primary',
					indicator.ready && 'transition-[left,width] duration-300 ease-out motion-reduce:transition-none',
					!indicator.width && 'opacity-0',
				]"
				:style="{ left: `${indicator.left}px`, width: `${indicator.width}px` }"
			/>
		</div>

		<div class="mt-5 flex flex-col gap-2">
			<transition name="preset" mode="out-in">
				<div :key="currencyId" class="grid grid-cols-2 gap-2">
					<button
						v-for="value in currency.presets"
						:key="value"
						type="button"
						:aria-pressed="!isCustom && preset === value"
						:class="[
							'flex items-baseline justify-center gap-1 rounded-lg border-none px-3 py-2 transition-colors',
							!isCustom && preset === value ? 'bg-primary/10 ring-2 ring-inset ring-primary' : 'bg-surface hover:bg-primary/10',
						]"
						@click="selectPreset(value)"
					>
						<span class="text-base font-semibold tabular-nums text-fg">{{ formatAmount(value) }}</span>
						<span class="text-xs font-medium text-fg-muted">{{ currency.symbol }}</span>
					</button>
				</div>
			</transition>

			<label
				:class="[
					'flex items-baseline gap-2 rounded-lg px-3 py-2 transition-colors',
					isCustom ? 'bg-primary/10 ring-2 ring-inset ring-primary' : 'bg-surface hover:bg-primary/10',
				]"
			>
				<span class="shrink-0 text-sm text-fg-muted">その他の金額</span>
				<input
					ref="customInput"
					v-model.trim="customAmount"
					@focus="isCustom = true"
					type="text"
					inputmode="decimal"
					autocomplete="off"
					class="min-w-0 flex-1 border-none bg-transparent p-0 text-right text-base font-semibold tabular-nums text-fg focus:outline-none"
				/>
				<span class="shrink-0 text-xs font-medium text-fg-muted">{{ currency.symbol }}</span>
			</label>
		</div>

		<div class="mt-8 flex flex-col gap-3">
			<NuxtTurnstile
				ref="turnstile"
				v-model="turnstileToken"
				:options="{ action: 'donation', 'error-callback': onTurnstileError }"
				class="flex justify-end"
			/>

			<button
				type="submit"
				:disabled="isCreating || isVerifying"
				class="inline-flex w-full items-center justify-center gap-2 rounded-xl border-none bg-primary px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
			>
				<Icon v-if="isCreating || isVerifying" name="lucide:loader-circle" class="size-5 animate-spin" />
				<Icon v-else name="lucide:hand-heart" class="size-5" />
				<span v-if="isValidAmount">{{ formatAmount(amount) }} {{ currency.symbol }}で支援する</span>
				<span v-else>支援する</span>
			</button>
		</div>

		<ul class="mt-4 flex flex-col gap-2.5">
			<li v-for="note in notes" :key="note.icon" class="flex items-start gap-2.5 text-xs leading-relaxed text-fg-muted">
				<Icon :name="note.icon" class="mt-0.5 size-4 shrink-0 text-primary" />
				<span>{{ note.text }}</span>
			</li>
		</ul>
	</form>
</template>

<style scoped>
.preset-enter-active,
.preset-leave-active {
	transition:
		opacity 0.15s ease,
		transform 0.15s ease;
}

.preset-enter-from {
	opacity: 0;
	transform: translateY(4px);
}

.preset-leave-to {
	opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
	.preset-enter-active,
	.preset-leave-active {
		transition: none;
	}
}
</style>
