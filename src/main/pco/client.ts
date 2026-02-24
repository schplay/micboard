import axios, { AxiosInstance } from 'axios'
import { store } from '../db/store'

export interface PCOServiceType {
    id: string
    name: string
}

export interface PCOPlan {
    id: string
    title: string
    dates: string
}

export interface PCOAssignment {
    personId: string
    personName: string
    positionId: string
    positionName: string
    photoUrl?: string
}

export class PCOClient {
    private getClient(): AxiosInstance {
        const settings = store.getSettings()
        if (!settings.pcoApplicationId || !settings.pcoSecret) {
            throw new Error('Planning Center Online is not configured. Please add your credentials in Settings.')
        }

        // PCO uses HTTP Basic Auth with App ID and Secret
        return axios.create({
            baseURL: 'https://api.planningcenteronline.com/services/v2',
            auth: {
                username: settings.pcoApplicationId,
                password: settings.pcoSecret
            },
            headers: {
                'Accept': 'application/vnd.api+json'
            }
        })
    }

    async getServiceTypes(): Promise<PCOServiceType[]> {
        const client = this.getClient()

        // Step 1: Build a map of folder ID → folder name.
        // The /service_types endpoint has relationships.parent.data.id (type: "Folder")
        // but does NOT support include=parent, so we fetch folders separately.
        const folderNameMap = new Map<string, string>()
        try {
            const { data: folderData } = await client.get('/folders', { params: { per_page: 100 } })
            for (const folder of folderData.data) {
                folderNameMap.set(folder.id, folder.attributes.name)
            }
        } catch (e: any) {
            console.warn('[PCO] Could not fetch folders:', e?.message)
        }

        // Step 2: Fetch all service types with pagination
        const results: PCOServiceType[] = []
        let offset = 0
        const perPage = 100
        let hasMore = true

        while (hasMore) {
            const { data } = await client.get('/service_types', {
                params: { per_page: perPage, offset }
            })

            for (const item of data.data) {
                const parentId = item.relationships?.parent?.data?.id
                const parentName = parentId ? folderNameMap.get(parentId) : null
                results.push({
                    id: item.id,
                    name: parentName ? `${parentName} > ${item.attributes.name}` : item.attributes.name
                })
            }

            const total = data.meta?.total_count ?? results.length
            offset += perPage
            hasMore = offset < total
        }

        return results
    }

    async getUpcomingPlans(serviceTypeId: string): Promise<PCOPlan[]> {
        const client = this.getClient()
        // Fetch upcoming plans using filter=future
        const { data } = await client.get(`/service_types/${serviceTypeId}/plans`, {
            params: { filter: 'future', per_page: 5 }
        })

        return data.data.map((item: any) => ({
            id: item.id,
            title: item.attributes.title,
            dates: item.attributes.dates
        }))
    }

    async getScheduledPeople(serviceTypeId: string, planId: string): Promise<PCOAssignment[]> {
        const client = this.getClient()
        // include=person to get names and photos in the same request
        const { data } = await client.get(`/service_types/${serviceTypeId}/plans/${planId}/team_members`, {
            params: { include: 'person' }
        })

        const personsMap = new Map()
        if (data.included) {
            data.included.forEach((inc: any) => {
                if (inc.type === 'Person') {
                    personsMap.set(inc.id, {
                        name: inc.attributes.name,
                        photoUrl: inc.attributes.photo_url
                    })
                }
            })
        }

        const assignments: PCOAssignment[] = []

        for (const item of (data.data || [])) {
            // Include all statuses: C=Confirmed, U=Unconfirmed, A=Accepted, D=Declined, P=Pending
            // Skip only explicitly declined
            if (item.attributes.status === 'D') continue

            const personId = item.relationships?.person?.data?.id
            const positionName = item.attributes.team_position_name

            // Try the included persons map first, fall back to the name on the team member itself
            const personFromMap = personId ? personsMap.get(personId) : null
            const personName: string = personFromMap?.name || item.attributes.name || ''
            const photoUrl: string = personFromMap?.photoUrl || ''

            if (personName) {
                assignments.push({
                    personId: personId || item.id,
                    personName,
                    positionId: item.relationships?.team_position?.data?.id || 'unknown',
                    positionName,
                    photoUrl
                })
            }
        }

        return assignments
    }
}

export const pcoClient = new PCOClient()
