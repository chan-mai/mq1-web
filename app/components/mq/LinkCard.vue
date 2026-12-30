<script setup lang="ts">
import GitHubEmbed from '~/components/embedCard/GitHubEmbed.vue';
import InstagramEmbed from '~/components/embedCard/InstagramEmbed.vue';
import MisskeyEmbed from '~/components/embedCard/MisskeyEmbed.vue';
import StandardEmbed from '~/components/embedCard/StandardEmbed.vue';
import TwitterEmbed from '~/components/embedCard/TwitterEmbed.vue';
import YouTubeEmbed from '~/components/embedCard/YouTubeEmbed.vue';

const props = defineProps<{
	url: string;
	target?: string | null;
	rel?: string | null;
}>();

const {
	data: preview,
	status,
	error,
} = await useFetch<LinkPreviewResponse>('/api/link-preview', {
	query: { url: props.url },
});

// target/rel省略時は新規タブ用属性へ補正
const resolvedTarget = computed(() => props.target ?? '_blank');
const resolvedRel = computed(() => {
	if (typeof props.rel === 'string' && props.rel.length > 0) {
		return props.rel;
	}
	return resolvedTarget.value === '_blank' ? 'noopener noreferrer' : undefined;
});
const isExternalLink = computed(() => /^https?:\/\//.test(props.url));
</script>

<template>
	<div class="mq-link-card">
		<MqLinkCardSkeleton v-if="status === 'pending'" />

		<div v-else-if="error || !preview" class="block w-full">
			<NuxtLink
				:to="url"
				:external="isExternalLink"
				:target="resolvedTarget"
				:rel="resolvedRel"
				class="text-primary underline hover:text-primary/80 transition-colors"
			>
				{{ url }}
			</NuxtLink>
		</div>

		<MisskeyEmbed
			v-else-if="['MISSKEY_NOTE', 'MISSKEY_HASHTAG', 'MISSKEY_USER', 'MISSKEY_CLIP'].includes(preview.type)"
			:preview="preview"
		/>

		<GitHubEmbed v-else-if="preview.type === 'GITHUB_PERMALINK'" :preview="preview" :url="url" />

		<YouTubeEmbed v-else-if="preview.type === 'YOUTUBE'" :preview="preview" />

		<TwitterEmbed v-else-if="preview.type === 'TWITTER'" :preview="preview" />

		<InstagramEmbed v-else-if="preview.type === 'INSTAGRAM'" :preview="preview" />

		<StandardEmbed v-else :preview="preview" :url="url" :target="target" :rel="rel" />
	</div>
</template>
