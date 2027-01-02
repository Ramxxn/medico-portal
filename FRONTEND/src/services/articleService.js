import axios from 'axios'

export const fetchArticles = async () => {
    const { data } = await axios.get( import.meta.env.VITE_BACKEND_URL + '/api/user/articles')

    if (!data.success) {
        throw new Error(data.message || 'Failed to fetch articles')
    }

    return data.articles
}