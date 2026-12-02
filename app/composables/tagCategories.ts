import type { Tag, TagCategoryOption } from '~/composables/database'

export type TagCategory = {
    id: number
    name: string
    tags: Tag[]
}

export function groupTagsByCategory(
    tags: Tag[] | null | undefined,
    categoryOptions: TagCategoryOption[] | null | undefined = []
): TagCategory[] {
    const categories = new Map<number, TagCategory>()

    for (const category of categoryOptions ?? []) {
        categories.set(category.CategoryID, {
            id: category.CategoryID,
            name: category.Category,
            tags: [],
        })
    }

    for (const tag of tags ?? []) {
        let category = categories.get(tag.CategoryID)
        if (!category) {
            category = {
                id: tag.CategoryID,
                name: tag.Category ?? 'Other',
                tags: [],
            }
            categories.set(tag.CategoryID, category)
        }
        category.tags.push(tag)
    }

    return [...categories.values()]
        .map(category => ({
            ...category,
            tags: [...category.tags].sort((a, b) =>
                a.TagTitle.localeCompare(b.TagTitle, 'en', { sensitivity: 'base' })
            ),
        }))
        .sort((a, b) => {
            const aIsMajor = a.name.localeCompare('Major', 'en', { sensitivity: 'base' }) === 0
            const bIsMajor = b.name.localeCompare('Major', 'en', { sensitivity: 'base' }) === 0

            if (aIsMajor !== bIsMajor) {
                return aIsMajor ? -1 : 1
            }

            return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
        })
}
