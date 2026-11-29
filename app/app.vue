<script setup lang="ts">
	const { items } = getNavigationItems()
</script>

<template>
	<UApp>
		<div class="min-h-screen bg-[var(--background)]"> <!-- Wrapper for all pages -->

			<!-- Header / Navigation Bar -->
			<UHeader :toggle="false" :ui="{ root: 'bg-[#F8B435] border-b-0' }"> <!-- This toggles the hamburger menu/icon on the right off -->
				<template #left>
					<NuxtLink
						to="/"
						class="rounded-md px-2.5 py-1.5 text-lg text-[#000000] font-bold tracking-wider transition-colors hover:bg-[#e5e7eb]/50"
					>
						HOME
					</NuxtLink>
				</template>

				<div class="flex items-center justify-center gap-3">
					<img src="/assets/images/LETUlogo.png" alt="Left logo" class="h-8 w-auto" />
					<h1 class="text-xl text-[#000000] font-bold tracking-tight">
						INTERNSHIP BOARD
					</h1>
					<img src="/assets/images/LETUlogo.png" alt="Right logo" class="h-8 w-auto" />
				</div>

				<template #right>
					<UNavigationMenu
						:items="items"
						:ui="{
							list: 'gap-3',
							linkLabel: 'text-lg text-[#000000] font-bold tracking-wider'
						}"
					/>
				</template>
			</UHeader>

			<!-- Remainder of page (app/pages/index.vue) -->
			<div class="p-8">
				<NuxtPage />
			</div>
		</div>
	</UApp>
</template>
