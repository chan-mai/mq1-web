<script setup lang="ts">
const props = defineProps<{
	// ユーザーページのURL
	url: string;
	userId?: string;
}>();

// Misskey埋め込み識別用ID
const embedId = `v1_${useId()}`;
const { iframeRef, iframeStyle, shouldLoad, registerIframe } = useMisskeyEmbed(embedId);

const urlObj = computed(() => new URL(props.url));

const embedUrl = computed(() => {
	if (!props.userId) return '';
	return `https://${urlObj.value.hostname}/embed/user-timeline/${props.userId}?header=true&autoload=false&maxHeight=700&border=true&rounded=true`;
});

const iframeSrc = computed(() => (shouldLoad.value ? embedUrl.value : undefined));
</script>

<template>
	<div>
		<iframe
			v-if="embedUrl"
			ref="iframeRef"
			:src="iframeSrc"
			:style="iframeStyle"
			:data-misskey-embed-id="embedId"
			loading="eager"
			class="w-full"
			@load="registerIframe"
		/>
	</div>
</template>
