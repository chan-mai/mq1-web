<script setup lang="ts">
withDefaults(
	defineProps<{
		contentId?: string;
		variant?: 'default' | 'icon-only';
	}>(),
	{
		variant: 'default',
	},
);

const isOpen = ref(false);
</script>

<template>
	<div class="relative flex flex-col gap-3 rounded-xl" :class="{ 'items-center': variant === 'icon-only' }">
		<div class="flex flex-wrap gap-2">
			<button
				type="button"
				aria-haspopup="dialog"
				aria-label="支援する"
				:class="[
					'group relative flex items-center justify-center gap-2 font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2',
					variant === 'icon-only' ? 'w-10 h-10 p-0 rounded-full' : 'px-4 py-2.5 text-sm rounded-xl',
					'text-fg bg-surface-elevated/80 border border-border-subtle/30 backdrop-blur-md hover:bg-gradient-to-r hover:from-pink-50 hover:to-rose-50 hover:border-pink-200/60 hover:shadow-lg hover:shadow-pink-200/40 hover:-translate-y-[1px]',
				]"
				@click="isOpen = true"
			>
				<Icon name="lucide:hand-heart" class="w-5 h-5 flex-shrink-0 text-pink-500 transition-transform group-hover:scale-110" />
				<span v-if="variant !== 'icon-only'" class="whitespace-nowrap font-medium">支援する</span>
			</button>
		</div>

		<MqDonationModal v-model:open="isOpen" :content-id="contentId" />
	</div>
</template>
