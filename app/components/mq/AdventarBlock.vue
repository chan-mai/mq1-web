<script setup lang="ts">
const props = defineProps<{
	url: string;
}>();

const calendarUrl = computed(() => adventarCalendarUrl(props.url));
const { data: calendar } = useFetch('/api/adventar', {
	query: { url: calendarUrl },
	immediate: !!calendarUrl.value,
});
const height = computed(() => calendar.value?.height ?? 437);
</script>

<template>
	<div v-if="calendarUrl">
		<iframe
			:src="`${calendarUrl}/embed`"
			title="Adventarのアドベントカレンダー"
			class="block w-full rounded-2xl border-2 border-border-subtle"
			:height="height"
			:style="{ height: `${height}px` }"
			loading="lazy"
		></iframe>
	</div>
</template>
