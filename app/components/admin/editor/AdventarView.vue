<script setup lang="ts">
import { NodeViewWrapper, nodeViewProps } from '@tiptap/vue-3';

defineProps(nodeViewProps);
</script>

<template>
	<NodeViewWrapper contenteditable="false" class="my-5" data-drag-handle :class="{ 'ring-2 ring-primary rounded-2xl': selected }">
		<MqAdventarBlock :url="node.attrs.url" class="pointer-events-none" inert />
	</NodeViewWrapper>
</template>
