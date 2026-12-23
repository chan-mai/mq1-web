<script setup lang="ts">
const props = defineProps<{
	url: string;
}>();

const calendarUrl = computed(() => adventarCalendarUrl(props.url));
const { data: calendar } = useFetch('/api/adventar', {
	query: { url: calendarUrl },
	immediate: !!calendarUrl.value,
});
</script>

<template>
	<div v-if="calendarUrl">
		<iframe
			:src="`${calendarUrl}/embed`"
			title="Adventarのアドベントカレンダー"
			class="block w-full rounded-2xl border-2 border-border-subtle"
			:class="calendar?.weeks === 4 ? 'h-[369px]' : 'h-[444px]'"
			loading="lazy"
		></iframe>
	</div>
</template>
