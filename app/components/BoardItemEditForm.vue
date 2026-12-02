<script setup lang="ts">
const props = defineProps<{
    type: 'tag' | 'category'
    form: {
        TagTitle: string
        CategoryID: number | null
        Category: string
    }
    categories: TagCategoryOption[]
    categoriesPending: boolean
    categoriesError: boolean
    itemPending: boolean
    itemError: string | null
    pending: boolean
    error: string | null
}>()

const emit = defineEmits<{
    save: []
    cancel: []
    delete: []
}>()
</script>

<template>
    <div class="grid grid-cols-3 min-h-[calc(100vh-4rem)] gap-3">
        <div class="col-span-2">
            <article class="bg-[var(--secondary-background)] rounded-lg ring-2 ring-[var(--secondary-border)] p-4">
                <h1 class="text-xl font-bold text-[color:var(--primary-text)]">
                    {{ type === 'tag' ? 'Edit Tag' : 'Edit Category' }}
                </h1>

                <p v-if="itemPending" class="mt-4 text-[color:var(--secondary-text)]">
                    Loading {{ type }}...
                </p>
                <p v-else-if="itemError" class="mt-4 text-[color:var(--warning)]">
                    {{ itemError }}
                </p>
                <form v-else class="mt-4" @submit.prevent="emit('save')">
                    <div v-if="type === 'tag'" class="space-y-4 text-sm text-[color:var(--secondary-text)]">
                        <label class="block">
                            <span class="font-bold">Tag Name</span>
                            <UInput v-model="props.form.TagTitle" required class="mt-1 w-full" />
                        </label>

                        <label class="block">
                            <span class="font-bold">Tag Category</span>
                            <select
                                v-model="props.form.CategoryID"
                                required
                                class="mt-1 w-full rounded-lg border border-gray-300 bg-[var(--light-background)] p-2 text-[color:var(--light-text)]"
                            >
                                <option :value="null" disabled>Select a category</option>
                                <option
                                    v-for="category in categories"
                                    :key="category.CategoryID"
                                    :value="category.CategoryID"
                                >
                                    {{ category.Category }}
                                </option>
                            </select>
                            <span v-if="categoriesPending" class="mt-1 block">
                                Loading categories...
                            </span>
                            <span v-else-if="categoriesError" class="mt-1 block text-[color:var(--warning)]">
                                Could not load categories. Please try again.
                            </span>
                            <span v-else-if="!categories.length" class="mt-1 block">
                                No categories are available.
                            </span>
                        </label>
                    </div>

                    <label v-else class="block text-sm text-[color:var(--secondary-text)]">
                        <span class="font-bold">Category Name</span>
                        <UInput v-model="props.form.Category" required class="mt-1 w-full" />
                    </label>

                    <p v-if="error" class="mt-4 text-[color:var(--warning)]">
                        {{ error }}
                    </p>

                    <div class="flex justify-center mt-6 gap-5">
                        <button
                            type="submit"
                            class="button px-4 py-2 bg-[color:var(--new)] hover:[color:var(--light-new)]"
                            :disabled="pending || (type === 'tag' && (categoriesPending || !categories.length))"
                        >
                            {{ pending ? 'Saving...' : 'Save Changes' }}
                        </button>
                        <button
                            type="button"
                            class="button px-4 py-2 bg-[color:var(--back)] hover:[color:var(--light-back)]"
                            :disabled="pending"
                            @click="emit('cancel')"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            class="button px-4 py-2 bg-[color:var(--warning)] hover:bg-[color:var(--light-warning)]"
                            :disabled="pending"
                            @click="emit('delete')"
                        >
                            {{ type === 'tag' ? 'Delete Tag' : 'Delete Category' }}
                        </button>
                    </div>
                </form>
            </article>
        </div>

        <aside
            class="col-span-1 self-start rounded-lg bg-[var(--secondary-background)]
            ring-2 ring-[var(--secondary-border)] p-4 text-[17px] text-[color:var(--secondary-text)]"
        >
            <h2 class="font-bold text-[color:var(--primary-text)]">
                {{ type === 'tag' ? 'Tag Editing Details:' : 'Category Editing Details:' }}
            </h2>
            <p v-if="type === 'tag'" class="mt-2">
                Update the tag name or choose another category. This item will remain a tag.
            </p>
            <p v-else class="mt-2">
                Update the category name. Existing tags will remain in this category.
            </p>
        </aside>
    </div>
</template>
