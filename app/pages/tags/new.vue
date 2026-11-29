<script setup lang="ts">
const { data: adminData, pending: adminCheckPending, error: adminCheckError } = await useFetch<{
    isSuperAdmin: boolean
    admins: Admin[]
}>('/api/adminDashboardAdmins', {
    query: { adminID: getAdminID() }
})

if (adminCheckError.value || !adminData.value?.isSuperAdmin) {
    await navigateTo('/adminDashboard')
}

const {
    form,
    categories,
    categoriesPending,
    categoriesError,
    pending,
    error,
    createBoardItem
} = useCreateBoardItem()
</script>

<template>
    <p v-if="adminCheckPending" class="text-[color:var(--secondary-text)]">
        Verifying admin access...
    </p>
    <div v-else-if="adminData?.isSuperAdmin" class="grid grid-cols-3 min-h-[calc(100vh-4rem)] gap-3">
        <div class="col-span-2">
            <article class="bg-[var(--secondary-background)] rounded-lg ring-2 ring-[var(--secondary-border)] p-4">
                <h1 class="text-xl font-bold text-[color:var(--primary-text)]">
                    New Board Item
                </h1>

                <form @submit.prevent="createBoardItem">
                    <fieldset class="mt-4 space-y-3 text-sm text-[color:var(--secondary-text)]">
                        <legend class="font-bold">Create a</legend>
                        <label class="flex items-center gap-2">
                            <input v-model="form.type" type="radio" name="board-item-type" value="tag" required>
                            <span>Tag</span>
                        </label>
                        <label class="flex items-center gap-2">
                            <input v-model="form.type" type="radio" name="board-item-type" value="category" required>
                            <span>Category</span>
                        </label>
                    </fieldset>

                    <div v-if="form.type === 'tag'" class="mt-4 space-y-4 text-sm text-[color:var(--secondary-text)]">
                        <label class="block">
                            <span class="font-bold">Tag Name</span>
                            <UInput v-model="form.TagTitle" required class="mt-1 w-full" />
                        </label>

                        <label class="block">
                            <span class="font-bold">Tag Category</span>
                            <select
                                v-model="form.CategoryID"
                                required
                                class="mt-1 w-full rounded-lg border border-gray-300 bg-[var(--light-background)] p-2 text-[color:var(--light-text)]"
                            >
                                <option :value="null" disabled>
                                    {{ categoriesPending ? 'Loading categories...' : 'Select a category' }}
                                </option>
                                <option
                                    v-for="category in categories ?? []"
                                    :key="category.CategoryID"
                                    :value="category.CategoryID"
                                >
                                    {{ category.Category }}
                                </option>
                            </select>
                            <span
                                v-if="!categoriesPending && !categoriesError && !categories?.length"
                                class="mt-1 block"
                            >
                                No categories yet. Select Category above to create one first.
                            </span>
                            <span v-if="categoriesError" class="mt-1 block text-[color:var(--warning)]">
                                Could not load categories. Please try again.
                            </span>
                        </label>
                    </div>

                    <label v-else-if="form.type === 'category'" class="mt-4 block text-sm text-[color:var(--secondary-text)]">
                        <span class="font-bold">Category Name</span>
                        <UInput v-model="form.Category" required class="mt-1 w-full" />
                    </label>

                    <p v-if="error" class="mt-4 text-[color:var(--warning)]">
                        {{ error }}
                    </p>

                    <div class="flex justify-center mt-6 gap-5">
                        <button
                            type="submit"
                            class="button px-4 py-2 bg-[color:var(--new)] hover:[color:var(--light-new)]"
                            :disabled="pending || categoriesPending || (form.type === 'tag' && !categories?.length)"
                        >
                            {{ pending
                                ? 'Creating...'
                                : form.type === 'category'
                                    ? 'Create Category'
                                    : form.type === 'tag' ? 'Create Tag' : 'Create Board Item' }}
                        </button>
                        <button
                            type="button"
                            class="button px-4 py-2 bg-[color:var(--back)] hover:[color:var(--light-back)]"
                            :disabled="pending"
                            @click="navigateTo('/adminDashboard')"
                        >
                            Cancel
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
                Board Item Creation Details:
            </h2>
            <p class="mt-2">
                Choose whether to create a tag or a category. Only one can be selected.
            </p>
            <p class="mt-2">
                Tags must belong to an existing category.
            </p>
        </aside>
    </div>
</template>
