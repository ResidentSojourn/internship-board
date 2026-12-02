<script setup lang="ts">
const route = useRoute()
const rawId = Array.isArray(route.params.id) ? route.params.id[0] : route.params.id
const categoryId = Number(rawId)

if (!Number.isSafeInteger(categoryId) || categoryId < 1) {
    await navigateTo('/adminDashboard')
}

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
    itemPending,
    itemError,
    pending,
    error,
    saveChanges,
    deleteCurrentItem
} = useEditBoardItem('category', categoryId)
</script>

<template>
    <p v-if="adminCheckPending" class="text-[color:var(--secondary-text)]">
        Verifying admin access...
    </p>
    <BoardItemEditForm
        v-else-if="adminData?.isSuperAdmin"
        type="category"
        :form="form"
        :categories="categories"
        :categories-pending="categoriesPending"
        :categories-error="categoriesError"
        :item-pending="itemPending"
        :item-error="itemError"
        :pending="pending"
        :error="error"
        @save="saveChanges"
        @cancel="navigateTo('/adminDashboard')"
        @delete="deleteCurrentItem"
    />
</template>
