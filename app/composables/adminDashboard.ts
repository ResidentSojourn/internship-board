import { groupTagsByCategory } from '~/composables/tagCategories'

export const useAdminDashboardPage = () => {
    const { data, pending, error } = useMainPageData()
    const tagCategories = computed(() =>
        groupTagsByCategory(data.value?.Tags, data.value?.TagCategories)
    )
    
    // Get admin ID and whether they are super admin
    const {
        data: adminsData,
        pending: adminsPending,
        error: adminsError
    } = useAdminData()

    const superAdmin = isSuperAdmin()

    // Get the active view
    const selectedView = useState<'internships' | 'admins' | 'board'>(
        'adminDashboardSelectedView',
        () => 'internships'
    )

    // Filter internships
    const internships = computed(() => {
        return (data.value?.Internships ?? [])
            .filter((internship : Internship) =>
                superAdmin || internship.AdminID === getAdminID()
            )
            .sort((a : Internship, b : Internship) => Date.parse(b.PostDate ?? '') - Date.parse(a.PostDate ?? ''))
    })

    // Use the query reactive to the search bar to filter
    const query = ref('')

    const filteredTagCategories = computed(() => {
        const searchQuery = query.value.toLowerCase()

        return tagCategories.value
            .map(category => ({
                ...category,
                tags: category.tags.filter(tag =>
                    tag.TagTitle.toLowerCase().includes(searchQuery)
                ),
            }))
            .filter(category =>
                category.tags.length > 0 ||
                category.name.toLowerCase().includes(searchQuery)
            )
    })

    const expandedTagCategoryIds = ref(new Set<number>())

    watch(query, (newQuery, previousQuery) => {
        if (!newQuery && previousQuery) {
            expandedTagCategoryIds.value = new Set()
            return
        }

        if (newQuery) {
            expandedTagCategoryIds.value = new Set(
                filteredTagCategories.value.map(category => category.id)
            )
        }
    })

    function setTagCategoryOpen(categoryId: number, event: Event) {
        if (!(event.currentTarget instanceof HTMLDetailsElement)) {
            return
        }

        const expandedIds = new Set(expandedTagCategoryIds.value)
        if (event.currentTarget.open) {
            expandedIds.add(categoryId)
        } else {
            expandedIds.delete(categoryId)
        }
        expandedTagCategoryIds.value = expandedIds
    }

    const filteredInternships = computed(() =>
        internships.value.filter( (internship : Internship) =>
            // Include matching titles and employer names
            internship.Title.toLowerCase().includes(query.value.toLowerCase()) ||
            internship.EmployerName?.toLowerCase().includes(query.value.toLowerCase())
        )
    )

    // Use the query for reactive to the search bar to filter admins
    const filteredAdmins = computed(() => {
        const searchQuery = query.value.toLowerCase()

        return (adminsData.value?.admins ?? []).filter((admin : Admin) =>
            admin.Email.toLowerCase().includes(searchQuery) ||
            String(admin.AdminID).includes(searchQuery)
        )
    })

    return {
        pending: computed(() => pending.value || adminsPending.value),
        error: computed(() => error.value || adminsError.value),
        query,
        superAdmin,
        selectedView,
        tagCategories,
        filteredTagCategories,
        expandedTagCategoryIds,
        setTagCategoryOpen,
        filteredInternships,
        filteredAdmins
    }
}

export async function confirmDelete(internshipId: number) {
    const confirmed = window.confirm(
        'Are you sure you want to delete this internship?'
    )

    if (!confirmed) return

    try {
        await deleteInternship(internshipId)

        await navigateTo('/adminDashboard')
        await refreshNuxtData()
    } catch (error) {
        console.error('Error deleting internship:', error)
        window.alert('Could not delete internship. Please try again later.')
    }
}

export async function confirmDeactivateAdmin(adminId: number) {
    const confirmed = window.confirm(
        'Are you sure you want to deactivate this admin? Their record will be kept.'
    )

    if (!confirmed) return

    try {
        await deleteAdmin(adminId)

        await refreshNuxtData()
    } catch (error) {
        console.error('Error deactivating admin:', error)
        window.alert('Could not deactivate admin. Please try again later.')
    }
}

export async function confirmDeleteTag(tagId: number, tagTitle: string): Promise<boolean> {
    const confirmed = window.confirm(
        `Are you sure you want to delete the tag "${tagTitle}"? It will be removed from any internships using it.`
    )

    if (!confirmed) return false

    try {
        await deleteTag(tagId)
        await refreshNuxtData()
        return true
    } catch (error) {
        console.error('Error deleting tag:', error)
        window.alert('Could not delete the tag. Please try again.')
        return false
    }
}

export async function confirmDeleteTagCategory(
    categoryId: number,
    categoryName: string
): Promise<boolean> {
    const confirmed = window.confirm(
        `Are you sure you want to delete the "${categoryName}" category and all of its tags? They will be removed from any internships using them.`
    )

    if (!confirmed) return false

    try {
        await deleteTagCategory(categoryId)
        await refreshNuxtData()
        return true
    } catch (error) {
        console.error('Error deleting tag category:', error)
        window.alert('Could not delete the tag category. Please try again.')
        return false
    }
}

export const useCreateInternship = () => {
    const form = ref<InternshipForm>({
        Title: '',
        EmployerName: '',
        EmployerContact: '',
        Description: '',
        ExpDate: '',
        Link: '',
    } as InternshipForm)

    // Fetch all available tags
    const { data: allTags } = useAllTags()

    // Track selected tags
    const selectedTags = reactive<Record<number, boolean>>({})

    // Organize tags by category
    const tagCategories = computed(() => groupTagsByCategory(allTags.value))

    // Get selected tag IDs
    const selectedTagIDs = computed(() =>
        Object.entries(selectedTags)
            .filter(([_, selected]) => selected)
            .map(([tagID]) => Number(tagID))
    )

    // Create internship
    const createInternshipByForm = async () => {
        try {
            const response = await createInternship(form.value, selectedTagIDs.value)

            console.log('Internship created:', response)

            await navigateTo('/adminDashboard')
        } catch (error) {
            console.error('Error creating internship:', error)
        }
    }

    return {
        form,
        tagCategories,
        selectedTags,
        selectedTagIDs,
        createInternship: createInternshipByForm,
    }
}

export const useCreateAdmin = () => {
    const form = reactive({
        Email: '',
        isSuperAdmin: false
    })
    const pending = ref(false)
    const error = ref<string | null>(null)

    const createAdminByForm = async () => {
        error.value = null
        pending.value = true

        try {
            await createAdmin(form)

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
                ? 'An admin with this email already exists.'
                : statusCode === 400
                    ? 'Enter a valid email address.'
                    : 'Could not create admin. Please try again.'
        } finally {
            pending.value = false
        }
    }

    return { form, pending, error, createAdmin: createAdminByForm }
}
