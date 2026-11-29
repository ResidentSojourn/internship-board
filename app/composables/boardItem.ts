type BoardItemType = '' | 'tag' | 'category'

export const useCreateBoardItem = () => {
    const form = reactive({
        type: '' as BoardItemType,
        TagTitle: '',
        CategoryID: null as number | null,
        Category: ''
    })
    const pending = ref(false)
    const error = ref<string | null>(null)
    const {
        data: categories,
        pending: categoriesPending,
        error: categoriesError
    } = useTagCategories()

    const createBoardItem = async () => {
        error.value = null
        pending.value = true

        try {
            if (form.type === 'category') {
                await createTagCategory(form.Category)
            } else if (form.type === 'tag' && form.CategoryID !== null) {
                await createTag(form.TagTitle, form.CategoryID)
            } else {
                error.value = 'Select whether to create a tag or category, and complete the required fields.'
                return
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
                ? `A ${form.type} with this name already exists.`
                : statusCode === 400
                    ? 'Complete the required fields with valid values.'
                    : statusCode === 404
                        ? 'Select an existing tag category.'
                        : 'Could not create the board item. Please try again.'
        } finally {
            pending.value = false
        }
    }

    return {
        form,
        categories,
        categoriesPending,
        categoriesError,
        pending,
        error,
        createBoardItem
    }
}
