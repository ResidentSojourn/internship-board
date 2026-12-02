import type { TagCategoryOption } from '~/composables/database'

export type EditableBoardItemType = 'tag' | 'category'

export const useEditBoardItem = (type: EditableBoardItemType, itemId: number) => {
    const form = reactive({
        TagTitle: '',
        CategoryID: null as number | null,
        Category: ''
    })
    const itemRequest = type === 'tag' ? useTag(itemId) : useTagCategory(itemId)
    const {
        data: item,
        pending: itemPending,
        error: itemLoadError
    } = itemRequest
    const {
        data: categories,
        pending: categoriesPending,
        error: categoriesError
    } = useTagCategories()
    const pending = ref(false)
    const error = ref<string | null>(null)

    watch(item, (value) => {
        if (!value) return

        if ('TagID' in value) {
            form.TagTitle = value.TagTitle
            form.CategoryID = value.CategoryID
        } else {
            form.Category = value.Category
        }
    }, { immediate: true })

    const itemErrorMessage = computed(() => {
        if (!itemLoadError.value) return null
        return itemLoadError.value.statusCode === 404
            ? `The ${type} was not found.`
            : `Could not load this ${type}. Please try again.`
    })

    const saveChanges = async () => {
        error.value = null
        pending.value = true

        try {
            if (type === 'tag') {
                if (form.CategoryID === null) {
                    error.value = 'Select a tag category.'
                    return
                }
                await updateTag(itemId, form.TagTitle, form.CategoryID)
            } else {
                await updateTagCategory(itemId, form.Category)
            }

            await refreshNuxtData()
            await navigateTo('/adminDashboard')
        } catch (requestError) {
            const statusCode = requestError &&
                typeof requestError === 'object' &&
                'statusCode' in requestError &&
                typeof requestError.statusCode === 'number'
                ? requestError.statusCode
                : undefined

            error.value = statusCode === 409
                ? `A ${type} with this name already exists.`
                : statusCode === 400
                    ? 'Complete the required fields with valid values.'
                    : statusCode === 404
                        ? type === 'tag'
                            ? 'The tag or selected category no longer exists.'
                            : 'The category no longer exists.'
                        : `Could not update the ${type}. Please try again.`
        } finally {
            pending.value = false
        }
    }

    const deleteCurrentItem = async () => {
        pending.value = true

        try {
            const deleted = type === 'tag'
                ? await confirmDeleteTag(
                    itemId,
                    item.value && 'TagID' in item.value ? item.value.TagTitle : form.TagTitle
                )
                : await confirmDeleteTagCategory(
                    itemId,
                    item.value?.Category ?? form.Category
                )

            if (deleted) {
                await navigateTo('/adminDashboard')
            }
        } finally {
            pending.value = false
        }
    }

    return {
        form,
        categories: computed<TagCategoryOption[]>(() => categories.value ?? []),
        categoriesPending,
        categoriesError: computed(() => Boolean(categoriesError.value)),
        itemPending,
        itemError: itemErrorMessage,
        pending,
        error,
        saveChanges,
        deleteCurrentItem
    }
}
