// Internship Types and Functions

export type Internship = {
    InternshipID: number
    AdminID: number
    Title: string
    Description: string | null
    PostDate: string | null
    ExpDate: string | null
    Link: string | null
    EmployerName: string | null
	EmployerContact: string | null
	AdminEmail: string | null
}

export type InternshipResponse = {
	internship: Internship
	tags: Tag[]
}

export function useInternship(id : number) {
    return useFetch<InternshipResponse>(
        `/api/internships/${encodeURIComponent(id)}`,
        { key: `internship-${id}` }
    )
}

export type InternshipForm = Omit<
    Internship,
    'Title' | 'Description' | 'ExpDate' | 'Link' | 'EmployerName' | 'EmployerContact'
> & {
    Title: string
    Description: string
    ExpDate: string
    Link: string
    EmployerName: string
    EmployerContact: string
}

export function createInternship(form: InternshipForm, selectedTagIDs: number[]) {
    return $fetch('/api/internships', {
                method: 'POST',
                body: {
                    ...form,
                    AdminID: getAdminID(),
                    tagIDs: selectedTagIDs,
                },
            })
}

export function updateInternship(form : InternshipForm, selectedTagIDs : number[], id : number) {
    return $fetch(
                `/api/internships/${encodeURIComponent(id)}`,
                {
                    method: 'PUT',
                    body: {
                        ...form,
                        tagIDs: selectedTagIDs,
                        requesterAdminID: getAdminID(),
                    },
                }
        )
}

export function deleteInternship(internshipId: number) {
    return $fetch(`/api/internships/${encodeURIComponent(internshipId)}`, {
            method: 'DELETE',
            body: { requesterAdminID: getAdminID() }
        })
}

// Tag Types and Functions

export type Tag = {
    TagID: number
    TagTitle: string
    CategoryID: number
    Category: string | null
}

export type TagCategoryOption = {
    CategoryID: number
    Category: string
}

export function useAllTags() {
    return useFetch<Tag[]>('/api/tags', {
    key: 'tags',
  })
}

export function useTagCategories() {
    return useFetch<TagCategoryOption[]>('/api/tag-categories', {
        key: 'tag-categories',
        query: { requesterAdminID: getAdminID() }
    })
}

export function createTag(tagTitle: string, categoryId: number) {
    return $fetch('/api/tags', {
        method: 'POST',
        body: {
            TagTitle: tagTitle,
            CategoryID: categoryId,
            requesterAdminID: getAdminID()
        }
    })
}

export function createTagCategory(category: string) {
    return $fetch('/api/tag-categories', {
        method: 'POST',
        body: {
            Category: category,
            requesterAdminID: getAdminID()
        }
    })
}

export function useTag(tagId: number) {
    return useFetch<Tag>(`/api/tags/${encodeURIComponent(tagId)}`, {
        key: `tag-${tagId}`,
        query: { requesterAdminID: getAdminID() }
    })
}

export function updateTag(tagId: number, tagTitle: string, categoryId: number) {
    return $fetch(`/api/tags/${encodeURIComponent(tagId)}`, {
        method: 'PUT',
        body: {
            TagTitle: tagTitle,
            CategoryID: categoryId,
            requesterAdminID: getAdminID()
        }
    })
}

export function useTagCategory(categoryId: number) {
    return useFetch<TagCategoryOption>(`/api/tag-categories/${encodeURIComponent(categoryId)}`, {
        key: `tag-category-${categoryId}`,
        query: { requesterAdminID: getAdminID() }
    })
}

export function updateTagCategory(categoryId: number, category: string) {
    return $fetch(`/api/tag-categories/${encodeURIComponent(categoryId)}`, {
        method: 'PUT',
        body: {
            Category: category,
            requesterAdminID: getAdminID()
        }
    })
}

export function deleteTag(tagId: number) {
    return $fetch(`/api/tags/${encodeURIComponent(tagId)}`, {
        method: 'DELETE',
        body: { requesterAdminID: getAdminID() }
    })
}

export function deleteTagCategory(categoryId: number) {
    return $fetch(`/api/tag-categories/${encodeURIComponent(categoryId)}`, {
        method: 'DELETE',
        body: { requesterAdminID: getAdminID() }
    })
}

export type InternshipTag = {
    InternshipID: number
    TagID: number
}

// Admin Types and Functions

export type Admin = {
    AdminID: number
    Email: string
    isSuperAdmin: number
    isActive: number
}

export function useAdmin(adminID: number) {
    return useFetch<Admin>(`/api/admin/${encodeURIComponent(adminID)}`, {
        key: `admin-${adminID}`,
        query: { requesterAdminID: getAdminID() }
    })
}

export type AdminForm = {
    Email : string
    isSuperAdmin : boolean
}

export function createAdmin(form : AdminForm) {
    return $fetch('/api/admin', {
                method: 'POST',
                body: {
                    Email: form.Email,
                    isSuperAdmin: form.isSuperAdmin,
                    requesterAdminID: getAdminID()
                }
            })
}

export function updateAdmin(id : number, form : AdminForm) {
    return $fetch(`/api/admin/${encodeURIComponent(id)}`, {
                method: 'PUT',
                body: {
                    Email: form.Email,
                    isSuperAdmin: form.isSuperAdmin,
                    requesterAdminID: getAdminID()
                }
            })
}

export function deleteAdmin(adminId: number) {
    return $fetch(`/api/admin/${encodeURIComponent(adminId)}`, {
            method: 'DELETE',
            body: { requesterAdminID: getAdminID() }
        })
}

export type AdminsData = {
    isSuperAdmin: boolean
    admins: Admin[]
}

export function useAdminData() {
    return useFetch<AdminsData>('/api/adminDashboardAdmins', {
        key: 'adminDashboardAdmins',
        query: { adminID: getAdminID() }
    })
}

// Specific Page Types and Functions

export type HomeData = {
    Internships: Internship[]
    Tags: Tag[]
    InterTags: InternshipTag[]
    TagCategories: TagCategoryOption[]
}

export function useMainPageData() {
  return useFetch<HomeData>('/api/mainPageData', {
    key: 'mainPageData',
  })
}