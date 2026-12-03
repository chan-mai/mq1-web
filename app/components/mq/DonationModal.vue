<script setup lang="ts">
const isOpen = defineModel<boolean>('open', { required: true });

const props = defineProps<{
	contentId?: string;
}>();

// NOTE: body teleportのhydration不整合回避
const isMounted = useMounted();

const dialog = useTemplateRef<HTMLElement>('dialog');
let returnFocusTarget: HTMLElement | null = null;

const close = () => {
	isOpen.value = false;
};

watch(isOpen, async open => {
	if (open) {
		returnFocusTarget = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		await nextTick();
		dialog.value?.querySelector<HTMLElement>('button, input')?.focus();
		return;
	}
	const target = returnFocusTarget;
	returnFocusTarget = null;
	await nextTick();
	if (target?.isConnected) target.focus();
});

const onKeyDown = (e: KeyboardEvent) => {
	if (e.key === 'Escape' && isOpen.value) close();
};

onMounted(() => document.addEventListener('keydown', onKeyDown));
onUnmounted(() => document.removeEventListener('keydown', onKeyDown));
</script>

<template>
	<teleport v-if="isMounted" to="body">
		<transition name="fade">
			<div v-if="isOpen" class="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" @click="close" />
		</transition>

		<transition name="modal">
			<div v-if="isOpen" class="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
				<div
					ref="dialog"
					role="dialog"
					aria-modal="true"
					aria-labelledby="donation-modal-title"
					class="pointer-events-auto relative w-full max-w-md rounded-xl bg-surface-elevated p-8 shadow-2xl ring-1 ring-black/5"
				>
					<button
						type="button"
						aria-label="閉じる"
						class="absolute right-4 top-4 flex size-8 items-center justify-center rounded border-none bg-transparent text-fg-muted transition-colors hover:text-fg"
						@click="close"
					>
						<Icon name="lucide:x" class="size-5" />
					</button>
					<h2 id="donation-modal-title" class="mb-6 text-2xl font-semibold text-fg">支援する</h2>
					<MqDonationForm :content-id="props.contentId" />
				</div>
			</div>
		</transition>
	</teleport>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
	transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
	opacity: 0;
}

.modal-enter-active,
.modal-leave-active {
	transition:
		opacity 0.2s ease,
		transform 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
	opacity: 0;
	transform: scale(0.98);
}
</style>
