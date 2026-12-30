<script setup lang="ts">
import Clip from './Misskey/Clip.vue';
import Hashtag from './Misskey/Hashtag.vue';
import Note from './Misskey/Note.vue';
import UserTimeline from './Misskey/UserTimeline.vue';

defineProps<{
	preview: LinkPreviewResponse;
}>();
</script>

<template>
	<div class="w-full">
		<Note v-if="preview.type === 'MISSKEY_NOTE'" :url="preview.url" />
		<Hashtag v-else-if="preview.type === 'MISSKEY_HASHTAG'" :url="preview.url" />
		<UserTimeline v-else-if="preview.type === 'MISSKEY_USER'" :url="preview.url" :user-id="preview.embedId" />
		<Clip v-else-if="preview.type === 'MISSKEY_CLIP'" :url="preview.url" />
	</div>
</template>
