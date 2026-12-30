<script setup lang="ts">
const props = defineProps<{
	// クリップページのURL
	url: string;
}>();

// Misskey埋め込み識別用ID
const embedId = `v1_${useId()}`;
const { iframeRef, iframeStyle, shouldLoad, registerIframe } = useMisskeyEmbed(embedId);

const urlObj = computed(() => new URL(props.url));

const embedUrl = computed(() => {
	const clipId = urlObj.value.pathname.split('/').pop() ?? '';
	return `https://${urlObj.value.hostname}/embed/clips/${clipId}?header=true&autoload=false&maxHeight=700&border=true&rounded=true`;
});

const iframeSrc = computed(() => (shouldLoad.value ? embedUrl.value : undefined));
</script>

<template>
	<div>
		<iframe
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
