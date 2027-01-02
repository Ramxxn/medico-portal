import sanitizeHtml from 'sanitize-html'
import { v2 as cloudinary } from 'cloudinary'
import articleModel from '../models/articleModel.js'

const articleHtmlOptions = {
    allowedTags: [...new Set([
        ...sanitizeHtml.defaults.allowedTags,
        'h1', 'h2', 'h3', 'h4', 'figure', 'figcaption', 'iframe'
    ])],
    allowedAttributes: {
        ...sanitizeHtml.defaults.allowedAttributes,
        '*': ['style'],
        a: ['href', 'name', 'target', 'rel'],
        img: ['src', 'srcset', 'alt', 'title', 'width', 'height', 'loading'],
        iframe: ['src', 'title', 'width', 'height', 'allow', 'allowfullscreen', 'frameborder', 'loading', 'referrerpolicy']
    },
    allowedStyles: {
        '*': {
            'font-size': [/^(?:[0-9]+(?:\.[0-9]+)?(?:px|pt|rem|em|%))$/],
            'font-family': [/^[a-zA-Z0-9 ,'"-]+$/],
            'text-align': [/^(?:left|center|right|justify)$/],
            color: [/^(?:#[0-9a-fA-F]{3,8}|(?:rgb|rgba|hsl|hsla)\([0-9.,% ]+\))$/],
            'background-color': [/^(?:#[0-9a-fA-F]{3,8}|(?:rgb|rgba|hsl|hsla)\([0-9.,% ]+\))$/]
        }
    },
    allowedIframeHostnames: ['youtube.com', 'www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'],
    allowedSchemes: ['http', 'https', 'mailto'],
    allowProtocolRelative: false,
    transformTags: {
        a: (tagName, attributes) => {
            if (attributes.target !== '_blank') return { tagName, attribs: attributes }
            const rel = new Set((attributes.rel || '').split(/\s+/).filter(Boolean))
            rel.add('noopener')
            rel.add('noreferrer')
            return { tagName, attribs: { ...attributes, rel: [...rel].join(' ') } }
        }
    }
}

const prepareArticle = (body) => {
    const {
        title, slug, subtitle, category, author, authorRole, authorImage,
        excerpt, content, image, status, publishAt, readingTime, tags,
        seoTitle, seoDescription
    } = body

    if (!title?.trim() || !slug?.trim()) {
        return { error: 'Article title and slug are required.' }
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.trim().toLowerCase())) {
        return { error: 'Use lowercase letters, numbers, and hyphens in the article slug.' }
    }

    if (!['Draft', 'Published', 'Scheduled'].includes(status)) {
        return { error: 'Choose a valid article status.' }
    }

    if (status !== 'Draft' && (!category?.trim() || !author?.trim() || !excerpt?.trim() || !content?.trim())) {
        return { error: 'Add a category, author, summary, and article content before publishing.' }
    }

    let scheduledDate = null
    if (status === 'Scheduled') {
        scheduledDate = new Date(publishAt)
        if (!publishAt || Number.isNaN(scheduledDate.getTime()) || scheduledDate.getTime() <= Date.now()) {
            return { error: 'Choose a future date and time to schedule this article.' }
        }
    } else if (status === 'Published') {
        scheduledDate = publishAt ? new Date(publishAt) : new Date()
        if (Number.isNaN(scheduledDate.getTime())) scheduledDate = new Date()
    }

    return {
        value: {
            title: title.trim(),
            slug: slug.trim().toLowerCase(),
            subtitle: subtitle?.trim() || '',
            category: category?.trim() || '',
            author: author?.trim() || '',
            authorRole: authorRole?.trim() || '',
            authorImage: authorImage || '',
            excerpt: excerpt?.trim() || '',
            content: sanitizeHtml(content || '', articleHtmlOptions),
            image: image || '',
            status,
            publishAt: scheduledDate,
            readingTime: Math.max(0, Number(readingTime) || 0),
            tags: Array.isArray(tags)
                ? tags.map(tag => String(tag).trim()).filter(Boolean).slice(0, 12)
                : [],
            seoTitle: seoTitle?.trim() || '',
            seoDescription: seoDescription?.trim() || ''
        }
    }
}

const listArticles = async (req, res) => {
    try {
        await publishScheduledArticles()
        const articles = await articleModel.find({}).sort({ updatedAt: -1 })
        res.json({ success: true, articles })
    } catch (error) {
        console.error(error)
        res.status(500).json({ success: false, message: 'Unable to load articles.' })
    }
}

const createArticle = async (req, res) => {
    try {
        const prepared = prepareArticle(req.body)
        if (prepared.error) return res.status(400).json({ success: false, message: prepared.error })

        const article = await articleModel.create(prepared.value)
        res.status(201).json({ success: true, message: 'Article saved successfully.', article })
    } catch (error) {
        console.error(error)
        const duplicateSlug = error.code === 11000
        res.status(duplicateSlug ? 409 : 500).json({
            success: false,
            message: duplicateSlug ? 'That article slug is already in use.' : 'Unable to save article.'
        })
    }
}

const updateArticle = async (req, res) => {
    try {
        const prepared = prepareArticle(req.body)
        if (prepared.error) return res.status(400).json({ success: false, message: prepared.error })

        const article = await articleModel.findByIdAndUpdate(req.params.id, prepared.value, {
            new: true,
            runValidators: true
        })
        if (!article) return res.status(404).json({ success: false, message: 'Article not found.' })

        res.json({ success: true, message: 'Article updated successfully.', article })
    } catch (error) {
        console.error(error)
        const duplicateSlug = error.code === 11000
        const invalidId = error.name === 'CastError'
        res.status(duplicateSlug ? 409 : invalidId ? 400 : 500).json({
            success: false,
            message: duplicateSlug ? 'That article slug is already in use.' : invalidId ? 'Invalid article ID.' : 'Unable to update article.'
        })
    }
}

const deleteArticle = async (req, res) => {
    try {
        const article = await articleModel.findByIdAndDelete(req.params.id)
        if (!article) return res.status(404).json({ success: false, message: 'Article not found.' })
        res.json({ success: true, message: 'Article deleted successfully.' })
    } catch (error) {
        console.error(error)
        res.status(error.name === 'CastError' ? 400 : 500).json({
            success: false,
            message: error.name === 'CastError' ? 'Invalid article ID.' : 'Unable to delete article.'
        })
    }
}

const uploadArticleMedia = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ success: false, message: 'Choose an image to upload.' })
        if (!req.file.mimetype.startsWith('image/')) {
            return res.status(400).json({ success: false, message: 'Only image files can be uploaded.' })
        }
        if (req.file.size > 8 * 1024 * 1024) {
            return res.status(413).json({ success: false, message: 'Images must be smaller than 8 MB.' })
        }

        const uploaded = await cloudinary.uploader.upload(req.file.path, {
            resource_type: 'image',
            folder: 'articles'
        })
        res.status(201).json({ success: true, imageUrl: uploaded.secure_url })
    } catch (error) {
        console.error(error)
        res.status(500).json({ success: false, message: 'Unable to upload image.' })
    }
}

const publishScheduledArticles = async () => {
    await articleModel.updateMany(
        { status: 'Scheduled', publishAt: { $lte: new Date() } },
        { $set: { status: 'Published' } }
    )
}

const listPublishedArticles = async (req, res) => {
    try {
        
        await publishScheduledArticles()

        const articles = await articleModel
            .find({ status: 'Published' })
            .select('title slug subtitle category author authorRole authorImage excerpt image publishAt readingTime tags createdAt')
            .sort({ publishAt: -1 })

        res.json({
            success: true,
            articles
        })
    } catch (error) {
        console.error(error)

        res.status(500).json({
            success: false,
            message: 'Unable to load published articles.'
        })
    }
}

const getPublishedArticleBySlug = async (req, res) => {
    try {
        await publishScheduledArticles()

        const article = await articleModel.findOne({
            slug: req.params.slug,
            status: 'Published'
        })

        if (!article) {
            return res.status(404).json({
                success: false,
                message: 'Article not found.'
            })
        }

        res.json({ success: true, article })
    } catch (error) {
        console.error(error)

        res.status(500).json({
            success: false,
            message: 'Unable to load the article.'
        })
    }
}

export { listArticles, createArticle, updateArticle, deleteArticle, uploadArticleMedia, publishScheduledArticles, listPublishedArticles, getPublishedArticleBySlug }
