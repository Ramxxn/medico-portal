import mongoose from 'mongoose'

const articleSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    subtitle: {
        type: String,
        default: '',
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    status: {
        type: String,
        enum: ['Draft', 'Published', 'Scheduled'],
        default: 'Draft'
    },
    category: {
        type: String,
        default: '',
        trim: true
    },
    author: {
        type: String,
        default: '',
        trim: true
    },
    authorRole: {
        type: String,
        default: '',
        trim: true
    },
    authorImage: {
        type: String,
        default: ''
    },
    publishAt: {
        type: Date,
        default: null
    },
    excerpt: {
        type: String,
        default: '',
        trim: true
    },
    readingTime: {
        type: Number,
        default: 0,
        min: 0
    },
    tags: [{
        type: String,
        trim: true
    }],
    seoTitle: {
        type: String,
        default: '',
        trim: true
    },
    seoDescription: {
        type: String,
        default: '',
        trim: true
    },
    content: {
        type: String,
        default: ''
    },
    image: {
        type: String,
        default: ''
    }
}, { timestamps: true })

articleSchema.index({ status: 1, publishAt: 1 })

const articleModel = mongoose.models.article || mongoose.model('article', articleSchema)

export default articleModel
