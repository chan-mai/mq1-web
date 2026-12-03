<script setup lang="ts">
const pageRoot = ref<HTMLElement | null>(null);
useRevealAnimations(pageRoot);

const config = useWebConfig();
const pageTitle = `支援する - ${config.value.siteName}`;
const pageDescription = config.value.siteDescription;
const pageUrl = `${config.value.siteUrl}donate`;

useHead({
	title: pageTitle,
	meta: [
		{ property: 'og:title', content: pageTitle },
		{ property: 'og:description', content: pageDescription },
		{ property: 'og:image', content: `${config.value.baseOgpUrl}` },
		{ property: 'og:type', content: 'website' },
		{ property: 'og:url', content: pageUrl },
		{ property: 'og:site_name', content: config.value.siteName },
		{ name: 'twitter:card', content: 'summary_large_image' },
		{ name: 'twitter:title', content: pageTitle },
		{ name: 'twitter:description', content: pageDescription },
		{ name: 'twitter:image', content: `${config.value.baseOgpUrl}` },
		{ name: 'description', content: pageDescription },
	],
});
</script>

<template>
	<main ref="pageRoot" class="min-h-screen pt-[120px] md:pt-[160px]">
		<section class="mx-auto w-full max-w-7xl px-6">
			<div class="mx-auto flex w-full max-w-xl flex-col items-center gap-10">
				<div class="flex flex-col items-center gap-4 text-center">
					<h1 data-fill-in class="font-accent w-fit text-3xl text-fg md:text-4xl">
						<span>支援する</span>
					</h1>
					<p data-fade-in class="text-lg leading-relaxed text-fg">普段お使いのウォレットからそのまま支援することができます</p>
				</div>

				<div
					data-fade-in
					data-fade-delay="0.1"
					class="w-full rounded-2xl bg-surface-elevated p-6 shadow-xl shadow-pink-200/20 md:p-8 dark:shadow-none"
				>
					<MqDonationForm />
				</div>
			</div>
		</section>
	</main>
</template>
