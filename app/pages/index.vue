<!-- Default page -->
<script setup lang="ts">
	import { useHomePage } from '~/composables/home';
	
	const { pending, error, tagFilters, tagCategories, query, filteredInternships } = useHomePage()
</script>

<template>
	<div class="grid grid-cols-3 min-h-[calc(100vh-4rem)] gap-3">
		<!-- Top internships view -->
		<div class="col-span-2">
			<p v-if="pending" class="text-[color:var(--secondary-text)]">Loading internships...</p>
			<p v-else-if="error" class="text-[color:var(--secondary-text)]">Could not load internships. Please try again later.</p>
			<div v-else class="space-y-3">
				<input v-model="query" placeholder="Search Internships" style="width: 100%"
						class="bg-[var(--light-background)] text-[color:var(--light-text)]
						rounded-lg ring-2 ring-[var(--light-background)] p-4" />

				<p v-if="filteredInternships.length === 0" class="text-[color:var(--secondary-text)]">No internships found.</p>
				<ul v-else class="space-y-3">
					<li
						v-for="internship in filteredInternships"
						:key="internship.InternshipID"
						class="rounded-lg odd:bg-[#d1d5db] even:bg-[#e5e7eb]"
					>
						<article class="bg-transparent
								rounded-lg ring-2 ring-[var(--secondary-border)] p-4">

							<NuxtLink :to="`/internships/${internship.InternshipID}`">
								<h3 class="link-title">
									{{ internship.Title }}
								</h3>
							</NuxtLink>

							<p class="text-[color:var(--secondary-text)]">
								{{ internship.EmployerName }}
							</p>

							<p class="mt-2 text-[color:var(--secondary-text)]">
								{{ formatDescription(internship.Description) }}
							</p>
							
							<div class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[color:var(--secondary-text)]">
								<span>Posted: {{ formatDate(internship.PostDate) }}</span>
								<span>Expires: {{ formatDate(internship.ExpDate) }}</span>
								<a
									v-if="isHttpLink(internship.Link)"
									:href="internship.Link"
									target="_blank"
									rel="noopener noreferrer"
									class="text-[color:var(--primary-text)] underline"
								>
									View Internship
								</a>
							</div>
						</article>
					</li>
				</ul>
			</div>
		</div>

		<!-- Tags view -->
		<div class="col-span-1 self-start bg-[var(--secondary-background)]
				rounded-lg ring-2 ring-[var(--secondary-border)]
				p-4 text-[17px] text-[color:var(--secondary-text)]">
			<p v-if="pending">Loading filters...</p>
			<ul v-else class="space-y-4">
				<li v-for="category in tagCategories" :key="category.id">
					<details>
						<summary class="cursor-pointer font-bold">{{ category.name }}</summary>
						<ul class="mt-2 space-y-1">
							<li v-for="tag in category.tags" :key="tag.TagID">
								<UCheckbox
									v-model="tagFilters[tag.TagID]"
									:label="tag.TagTitle"
									:ui="{
										base: 'border-2',
										label: 'text-[15px] text-[color:var(--primary-text)]'
									}"
								/>
							</li>
						</ul>
					</details>
				</li>
			</ul>
		</div>
	</div>
</template>
