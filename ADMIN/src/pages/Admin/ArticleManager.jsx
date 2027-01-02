import React, { useContext, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { HiOutlineCalendar, HiOutlineCheckCircle, HiOutlineEye, HiOutlinePencil, HiOutlineTrash, HiOutlineXCircle } from 'react-icons/hi'
import {
  LuAlignCenter, LuAlignLeft, LuAlignRight, LuBold, LuHeading2, LuImage, LuImagePlus,
  LuItalic, LuLink, LuList, LuListOrdered, LuSave, LuSearch, LuStrikethrough, LuType,
  LuUnderline, LuVideo, LuX
} from 'react-icons/lu'
import { AdminContext } from '../../context/AdminContext'
import './ArticleManager.css'

const emptyForm = {
  title: '', slug: '', subtitle: '', category: '', author: '', authorRole: '', authorImage: '',
  publishAt: '', excerpt: '', content: '', image: '', readingTime: '', tags: '',
  seoTitle: '', seoDescription: ''
}

const slugify = (value) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

const toLocalDateTime = (date) => {
  if (!date) return ''
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return ''
  const timezoneOffset = parsed.getTimezoneOffset() * 60000
  return new Date(parsed.getTime() - timezoneOffset).toISOString().slice(0, 16)
}

const articleToForm = (article) => ({
  title: article.title || '',
  slug: article.slug || '',
  subtitle: article.subtitle || '',
  category: article.category || '',
  author: article.author || '',
  authorRole: article.authorRole || '',
  authorImage: article.authorImage || '',
  publishAt: toLocalDateTime(article.publishAt),
  excerpt: article.excerpt || '',
  content: article.content || '',
  image: article.image || '',
  readingTime: article.readingTime || '',
  tags: Array.isArray(article.tags) ? article.tags.join(', ') : '',
  seoTitle: article.seoTitle || '',
  seoDescription: article.seoDescription || ''
})

const formatDate = (date) => {
  if (!date) return 'No publish date'
  const parsed = new Date(date)
  return Number.isNaN(parsed.getTime()) ? 'Invalid publish date' : parsed.toLocaleString()
}

const EditorButton = ({ label, icon, onClick }) => (
  <button
    type='button'
    aria-label={label}
    title={label}
    onMouseDown={(event) => event.preventDefault()}
    onClick={onClick}
    className='article-editor-tool'
  >
    {React.createElement(icon, { className: 'h-4 w-4', 'aria-hidden': true })}
  </button>
)

const ArticleManager = () => {
  const { backendUrl, adminToken } = useContext(AdminContext)
  const [articles, setArticles] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [slugEdited, setSlugEdited] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState('')
  const [previewArticle, setPreviewArticle] = useState(null)
  const editorRef = useRef(null)
  const featureImageRef = useRef(null)
  const inlineImageRef = useRef(null)

  useEffect(() => {
    let active = true
    const loadArticles = async () => {
      setLoading(true)
      try {
        const { data } = await axios.get(`${backendUrl}/api/admin/articles`, {
          headers: { adminToken }
        })
        if (!data.success) throw new Error(data.message || 'Unable to load articles.')
        if (active) setArticles(data.articles)
      } catch (error) {
        if (active) toast.error(error.response?.data?.message || error.message)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadArticles()
    return () => { active = false }
  }, [backendUrl, adminToken])

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== form.content) {
      editorRef.current.innerHTML = form.content
    }
  }, [form.content, editingId])

  useEffect(() => {
    if (!previewArticle) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setPreviewArticle(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [previewArticle])

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setSlugEdited(false)
  }

  const updateForm = (field, value) => {
    setForm((current) => {
      const updated = { ...current, [field]: value }
      if (field === 'title' && !slugEdited) updated.slug = slugify(value)
      return updated
    })
  }

  const syncEditorContent = () => {
    if (editorRef.current) updateForm('content', editorRef.current.innerHTML)
  }

  const runFormat = (command, value) => {
    editorRef.current?.focus()
    document.execCommand(command, false, value)
    if (command === 'fontSize') {
      const sizes = { 1: '12px', 2: '14px', 3: '16px', 4: '18px', 5: '24px', 6: '32px', 7: '40px' }
      editorRef.current?.querySelectorAll('font[size]').forEach((font) => {
        const span = document.createElement('span')
        span.style.fontSize = sizes[font.getAttribute('size')] || '16px'
        span.innerHTML = font.innerHTML
        font.replaceWith(span)
      })
    }
    syncEditorContent()
  }

  const addLink = () => {
    const href = window.prompt('Enter a website URL or mailto link')
    if (!href) return
    let parsed
    try {
      parsed = new URL(href, window.location.origin)
    } catch {
      toast.error('Enter a valid link.')
      return
    }
    if (!['http:', 'https:', 'mailto:'].includes(parsed.protocol)) {
      toast.error('Only web links and mailto links are supported.')
      return
    }
    editorRef.current?.focus()
    document.execCommand('createLink', false, href)
    const selection = window.getSelection()
    const selectedNode = selection?.anchorNode
    const anchor = selectedNode?.parentElement?.closest('a')
    if (anchor) {
      const nofollow = window.confirm('Add the nofollow attribute to this link? Choose Cancel to leave it as a follow link.')
      anchor.setAttribute('rel', nofollow ? 'nofollow noopener noreferrer' : 'noopener noreferrer')
      if (parsed.protocol !== 'mailto:') anchor.setAttribute('target', '_blank')
    }
    syncEditorContent()
  }

  const addEmbed = () => {
    const value = window.prompt('Paste a YouTube or Vimeo video URL')
    if (!value) return
    let url
    try {
      url = new URL(value)
    } catch {
      toast.error('Enter a valid YouTube or Vimeo link.')
      return
    }

    let embedUrl = ''
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtube-nocookie.com'].includes(url.hostname)) {
      const videoId = url.hostname === 'youtu.be'
        ? url.pathname.split('/').filter(Boolean)[0]
        : url.pathname === '/watch'
          ? url.searchParams.get('v')
          : url.pathname.split('/').filter(Boolean).at(-1)
      if (videoId && /^[\w-]{11}$/.test(videoId)) embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`
    } else if (['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'].includes(url.hostname)) {
      const videoId = url.pathname.split('/').filter(Boolean).at(-1)
      if (videoId && /^\d+$/.test(videoId)) embedUrl = `https://player.vimeo.com/video/${videoId}`
    }
    if (!embedUrl) {
      toast.error('Use a valid YouTube or Vimeo video URL.')
      return
    }

    editorRef.current?.focus()
    document.execCommand('insertHTML', false, `<iframe src="${embedUrl}" title="Embedded video" width="560" height="315" allowfullscreen loading="lazy"></iframe>`)
    syncEditorContent()
  }

  const uploadImage = async (file) => {
    if (!file) return ''
    if (!file.type.startsWith('image/')) {
      toast.error('Choose an image file.')
      return ''
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error('Images must be smaller than 8 MB.')
      return ''
    }

    const body = new FormData()
    body.append('image', file)
    const { data } = await axios.post(`${backendUrl}/api/admin/articles/upload-media`, body, {
      headers: { adminToken }
    })
    if (!data.success || !data.imageUrl) throw new Error(data.message || 'Unable to upload image.')
    return data.imageUrl
  }

  const handleFeatureImage = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const image = await uploadImage(file)
      if (image) updateForm('image', image)
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    } finally {
      setUploading(false)
    }
  }

  const handleInlineImage = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const image = await uploadImage(file)
      if (image) {
        editorRef.current?.focus()
        document.execCommand('insertImage', false, image)
        const selection = window.getSelection()
        const imageElement = selection?.anchorNode?.parentElement?.closest('img')
        if (imageElement) {
          imageElement.alt = file.name.replace(/\.[^.]+$/, '')
          imageElement.loading = 'lazy'
        }
        syncEditorContent()
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    } finally {
      setUploading(false)
    }
  }

  const saveArticle = async (status, event) => {
    event?.preventDefault()
    if (!form.title.trim() || !form.slug.trim()) {
      toast.error('Add an article title and URL slug.')
      return
    }
    if (status !== 'Draft' && (!form.category.trim() || !form.author.trim() || !form.excerpt.trim() || !form.content.trim())) {
      toast.error('Add a category, author, summary, and article content before publishing.')
      return
    }
    if (status === 'Scheduled' && (!form.publishAt || new Date(form.publishAt).getTime() <= Date.now())) {
      toast.error('Choose a future date and time to schedule this article.')
      return
    }
    if (status === 'Scheduled' && Number.isNaN(new Date(form.publishAt).getTime())) {
      toast.error('Choose a valid date and time.')
      return
    }

    const payload = {
      ...form,
      status,
      publishAt: status === 'Scheduled' || status === 'Published'
        ? (form.publishAt ? new Date(form.publishAt).toISOString() : null)
        : null,
      readingTime: Number(form.readingTime) || 0,
      tags: form.tags.split(',').map(tag => tag.trim()).filter(Boolean)
    }
    setSaving(true)
    try {
      const url = editingId
        ? `${backendUrl}/api/admin/articles/${editingId}`
        : `${backendUrl}/api/admin/articles`
      const { data } = editingId
        ? await axios.put(url, payload, { headers: { adminToken } })
        : await axios.post(url, payload, { headers: { adminToken } })
      if (!data.success) throw new Error(data.message || 'Unable to save article.')
      setArticles((current) => [
        data.article,
        ...current.filter((article) => article._id !== data.article._id)
      ])
      toast.success(data.message)
      resetForm()
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (article) => {
    if (!window.confirm(`Delete "${article.title}"? This cannot be undone.`)) return
    try {
      const { data } = await axios.delete(`${backendUrl}/api/admin/articles/${article._id}`, {
        headers: { adminToken }
      })
      if (!data.success) throw new Error(data.message || 'Unable to delete article.')
      setArticles((current) => current.filter((item) => item._id !== article._id))
      if (editingId === article._id) resetForm()
      toast.success(data.message)
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  const changeStatus = async (article, status) => {
    const articleForm = articleToForm(article)
    const payload = {
      ...articleForm,
      status,
      publishAt: status === 'Published'
        ? new Date().toISOString()
        : status === 'Scheduled'
          ? article.publishAt
          : null
    }
    try {
      const { data } = await axios.put(`${backendUrl}/api/admin/articles/${article._id}`, payload, {
        headers: { adminToken }
      })
      if (!data.success) throw new Error(data.message || 'Unable to update article status.')
      setArticles((current) => current.map((item) => item._id === article._id ? data.article : item))
      toast.success(data.message)
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  const filteredArticles = articles.filter((article) =>
    `${article.title} ${article.category} ${article.author}`.toLowerCase().includes(search.toLowerCase())
  )

  const pasteFormattedContent = (event) => {
    const pastedHtml = event.clipboardData.getData('text/html')
    if (!pastedHtml) return
    event.preventDefault()
    const parsed = new DOMParser().parseFromString(pastedHtml, 'text/html')
    parsed.querySelectorAll('script,style,object,embed,form,svg,math,iframe').forEach((node) => node.remove())
    parsed.body.querySelectorAll('*').forEach((node) => {
      [...node.attributes].forEach((attribute) => {
        const name = attribute.name.toLowerCase()
        if (name.startsWith('on') || (['href', 'src'].includes(name) && /^\s*(?:javascript|data):/i.test(attribute.value))) {
          node.removeAttribute(attribute.name)
        }
      })
    })
    document.execCommand('insertHTML', false, parsed.body.innerHTML)
    syncEditorContent()
  }

  return (
    <main className='article-manager flex-1 min-w-0 bg-[#f7f8fc] min-h-screen p-4 md:p-6'>
      <div className='mx-auto max-w-7xl space-y-6'>
        <header className='flex flex-col gap-4 rounded-xl border border-border bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between md:p-6'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>Article management</p>
            <h1 className='mt-1 text-2xl font-semibold text-tx-1'>Articles</h1>
            <p className='mt-2 text-sm text-tx-3'>Create, schedule, and organize editorial content.</p>
          </div>
          <button
            type='button'
            onClick={() => setPreviewArticle({ ...form, status: 'Draft' })}
            className='btn-outline'
            disabled={!form.title && !form.content}
          >
            <HiOutlineEye className='h-4 w-4' /> Preview article
          </button>
        </header>

        <section className='grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.8fr)]' aria-label='Article editor'>
          <form onSubmit={(event) => saveArticle('Draft', event)} className='min-w-0 space-y-5 rounded-xl border border-border bg-white p-4 shadow-sm md:p-6'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <div>
                <h2 className='text-lg font-semibold text-tx-1'>{editingId ? 'Edit article' : 'Write an article'}</h2>
                <p className='mt-1 text-sm text-tx-3'>Drafts can be saved at any stage.</p>
              </div>
              {editingId && <span className='rounded-full bg-surface-3 px-3 py-1 text-xs font-medium text-tx-3'>Editing saved article</span>}
            </div>

            <label className='block text-sm'>
              <span className='mb-1 block font-medium text-tx-2'>Article title <span className='text-error'>*</span></span>
              <input
                className='input'
                value={form.title}
                onChange={(event) => updateForm('title', event.target.value)}
                maxLength={180}
                placeholder='Write a clear, helpful headline'
                required
              />
            </label>

            <label className='block text-sm'>
              <span className='mb-1 block font-medium text-tx-2'>Subtitle</span>
              <input className='input' value={form.subtitle} onChange={(event) => updateForm('subtitle', event.target.value)} maxLength={220} placeholder='An elegant supporting line' />
            </label>

            <label className='block text-sm'>
              <span className='mb-1 block font-medium text-tx-2'>URL slug <span className='text-error'>*</span></span>
              <div className='flex min-w-0 items-center rounded-lg border border-border bg-surface-2 px-3'>
                <span className='shrink-0 text-xs text-tx-4'>/articles/</span>
                <input
                  className='w-full min-w-0 border-0 bg-transparent px-2 py-2.5 text-sm text-tx-1 outline-none focus:ring-0'
                  value={form.slug}
                  onChange={(event) => {
                    setSlugEdited(true)
                    updateForm('slug', slugify(event.target.value))
                  }}
                  required
                  aria-label='Article URL slug'
                />
              </div>
            </label>

            <div className='grid gap-4 sm:grid-cols-2'>
              <label className='block text-sm'>
                <span className='mb-1 block font-medium text-tx-2'>Category</span>
                <input className='input' value={form.category} onChange={(event) => updateForm('category', event.target.value)} maxLength={80} placeholder='e.g. Wellness' />
              </label>
              <label className='block text-sm'>
                <span className='mb-1 block font-medium text-tx-2'>Author</span>
                <input className='input' value={form.author} onChange={(event) => updateForm('author', event.target.value)} maxLength={100} placeholder='Author name' />
              </label>
              <label className='block text-sm'>
                <span className='mb-1 block font-medium text-tx-2'>Author role</span>
                <input className='input' value={form.authorRole} onChange={(event) => updateForm('authorRole', event.target.value)} maxLength={100} placeholder='e.g. Wellness Editor' />
              </label>
              <label className='block text-sm'>
                <span className='mb-1 block font-medium text-tx-2'>Author image URL</span>
                <input className='input' value={form.authorImage} onChange={(event) => updateForm('authorImage', event.target.value)} type='url' placeholder='https://...' />
              </label>
            </div>

            <div className='grid gap-4 sm:grid-cols-2'>
              <label className='block text-sm'>
                <span className='mb-1 block font-medium text-tx-2'>Reading time (minutes)</span>
                <input className='input' value={form.readingTime} onChange={(event) => updateForm('readingTime', event.target.value)} type='number' min='0' max='120' />
              </label>
              <label className='block text-sm'>
                <span className='mb-1 block font-medium text-tx-2'>Tags</span>
                <input className='input' value={form.tags} onChange={(event) => updateForm('tags', event.target.value)} placeholder='wellness, nutrition, sleep' />
              </label>
            </div>

            <label className='block text-sm'>
              <span className='mb-1 block font-medium text-tx-2'>Short description</span>
              <textarea className='input min-h-[88px] resize-y' value={form.excerpt} onChange={(event) => updateForm('excerpt', event.target.value)} maxLength={500} placeholder='A concise summary for readers and search results.' />
            </label>

            <div className='grid gap-4 sm:grid-cols-2'>
              <label className='block text-sm'>
                <span className='mb-1 block font-medium text-tx-2'>SEO title</span>
                <input className='input' value={form.seoTitle} onChange={(event) => updateForm('seoTitle', event.target.value)} maxLength={60} placeholder='Search title' />
              </label>
              <label className='block text-sm'>
                <span className='mb-1 block font-medium text-tx-2'>SEO description</span>
                <textarea className='input min-h-24 resize-y' value={form.seoDescription} onChange={(event) => updateForm('seoDescription', event.target.value)} maxLength={160} placeholder='Search description' />
              </label>
            </div>

            <div>
              <span className='mb-1 block text-sm font-medium text-tx-2'>Article content</span>
              <div className='article-editor-shell rounded-lg border border-border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10'>
                <div className='article-editor-toolbar' role='toolbar' aria-label='Article formatting'>
                  <label className='sr-only' htmlFor='article-heading'>Text style</label>
                  <div className='article-editor-select-wrap'>
                    <LuHeading2 className='h-4 w-4 shrink-0 text-tx-3' aria-hidden='true' />
                    <select id='article-heading' className='article-editor-select' aria-label='Text style' defaultValue='p' onChange={(event) => runFormat('formatBlock', `<${event.target.value}>`)}>
                      <option value='p'>Paragraph</option>
                      <option value='h2'>Heading 2</option>
                      <option value='h3'>Heading 3</option>
                      <option value='h4'>Heading 4</option>
                    </select>
                  </div>
                  <label className='sr-only' htmlFor='article-font-size'>Font size</label>
                  <div className='article-editor-select-wrap'>
                    <LuType className='h-4 w-4 shrink-0 text-tx-3' aria-hidden='true' />
                    <select id='article-font-size' className='article-editor-select' aria-label='Font size' defaultValue='' onChange={(event) => { if (event.target.value) runFormat('fontSize', event.target.value); event.target.value = '' }}>
                      <option value='' disabled>Size</option>
                      <option value='2'>Small</option>
                      <option value='3'>Normal</option>
                      <option value='4'>Large</option>
                      <option value='5'>Extra large</option>
                      <option value='6'>Display</option>
                    </select>
                  </div>
                  <EditorButton label='Bold' icon={LuBold} onClick={() => runFormat('bold')} />
                  <EditorButton label='Italic' icon={LuItalic} onClick={() => runFormat('italic')} />
                  <EditorButton label='Underline' icon={LuUnderline} onClick={() => runFormat('underline')} />
                  <EditorButton label='Strikethrough' icon={LuStrikethrough} onClick={() => runFormat('strikeThrough')} />
                  <EditorButton label='Align left' icon={LuAlignLeft} onClick={() => runFormat('justifyLeft')} />
                  <EditorButton label='Align center' icon={LuAlignCenter} onClick={() => runFormat('justifyCenter')} />
                  <EditorButton label='Align right' icon={LuAlignRight} onClick={() => runFormat('justifyRight')} />
                  <EditorButton label='Bullet list' icon={LuList} onClick={() => runFormat('insertUnorderedList')} />
                  <EditorButton label='Numbered list' icon={LuListOrdered} onClick={() => runFormat('insertOrderedList')} />
                  <EditorButton label='Add link' icon={LuLink} onClick={addLink} />
                  <EditorButton label='Add image' icon={LuImage} onClick={() => inlineImageRef.current?.click()} />
                  <EditorButton label='Embed video' icon={LuVideo} onClick={addEmbed} />
                  <input ref={inlineImageRef} className='sr-only' type='file' accept='image/*' onChange={handleInlineImage} aria-label='Upload an inline image' />
                </div>
                <div
                  ref={editorRef}
                  className='article-editor-content'
                  contentEditable
                  suppressContentEditableWarning
                  role='textbox'
                  aria-label='Article content'
                  aria-multiline='true'
                  data-placeholder='Start writing, or paste formatted content here...'
                  onInput={syncEditorContent}
                  onPaste={pasteFormattedContent}
                />
                <div className='flex items-center justify-between border-t border-border px-3 py-2 text-xs text-tx-4'>
                  <span>{uploading ? 'Uploading media...' : 'Formatted paste is supported'}</span>
                  <span>{form.content.replace(/<[^>]*>/g, '').trim().split(/\s+/).filter(Boolean).length} words</span>
                </div>
              </div>
            </div>
          </form>

          <aside className='space-y-5'>
            <section className='rounded-xl border border-border bg-white p-4 shadow-sm md:p-5'>
              <h2 className='text-base font-semibold text-tx-1'>Publish settings</h2>
              <p className='mt-1 text-sm text-tx-3'>Publish now or choose a future date.</p>
              <label className='mt-4 block text-sm'>
                <span className='mb-1 block font-medium text-tx-2'>Schedule date &amp; time</span>
                <input type='datetime-local' className='input' value={form.publishAt} onChange={(event) => updateForm('publishAt', event.target.value)} />
              </label>
              <div className='mt-4 grid grid-cols-1 gap-2'>
                <button type='button' disabled={saving || uploading} onClick={() => saveArticle('Published')} className='btn-primary w-full'>
                  <HiOutlineCheckCircle className='h-4 w-4' /> {saving ? 'Saving...' : 'Publish now'}
                </button>
                <button type='button' disabled={saving || uploading} onClick={() => saveArticle('Scheduled')} className='btn-outline w-full'>
                  <HiOutlineCalendar className='h-4 w-4' /> Schedule article
                </button>
                <button type='button' disabled={saving || uploading} onClick={() => saveArticle('Draft')} className='btn-ghost w-full'>
                  <LuSave className='h-4 w-4' aria-hidden='true' /> {saving ? 'Saving...' : 'Save as draft'}
                </button>
                {editingId && (
                  <button type='button' disabled={saving || uploading} onClick={resetForm} className='btn-ghost w-full'>
                    <LuX className='h-4 w-4' aria-hidden='true' /> Cancel editing
                  </button>
                )}
              </div>
            </section>

            <section className='rounded-xl border border-border bg-white p-4 shadow-sm md:p-5'>
              <h2 className='text-base font-semibold text-tx-1'>Featured image</h2>
              <p className='mt-1 text-sm text-tx-3'>JPG, PNG, GIF, or WEBP. Maximum 8 MB.</p>
              <input ref={featureImageRef} className='sr-only' type='file' accept='image/*' onChange={handleFeatureImage} aria-label='Upload featured image' />
              {form.image ? (
                <div className='mt-4 overflow-hidden rounded-lg border border-border'>
                  <img src={form.image} alt='Article featured image preview' className='aspect-video w-full object-cover' />
                  <button type='button' onClick={() => updateForm('image', '')} className='btn-ghost w-full rounded-none border-t border-border'>Remove image</button>
                </div>
              ) : (
                <button type='button' disabled={uploading} onClick={() => featureImageRef.current?.click()} className='mt-4 flex min-h-36 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-md bg-surface-2 px-4 text-sm text-tx-3 transition-colors hover:border-primary hover:text-primary'>
                  <LuImagePlus className='h-5 w-5' aria-hidden='true' />
                  {uploading ? 'Uploading image...' : 'Choose an image'}
                </button>
              )}
            </section>
          </aside>
        </section>

        <section className='rounded-xl border border-border bg-white p-4 shadow-sm md:p-6' aria-labelledby='articles-list-title'>
          <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <div>
              <h2 id='articles-list-title' className='text-lg font-semibold text-tx-1'>Article library</h2>
              <p className='mt-1 text-sm text-tx-3'>{articles.length} {articles.length === 1 ? 'article' : 'articles'}</p>
            </div>
            <label className='relative w-full sm:max-w-xs'>
              <span className='sr-only'>Search articles</span>
              <LuSearch className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tx-4' aria-hidden='true' />
              <input className='input pl-9' type='search' value={search} onChange={(event) => setSearch(event.target.value)} placeholder='Search title, category, or author' />
            </label>
          </div>

          {loading ? (
            <p className='py-10 text-center text-sm text-tx-3' role='status'>Loading articles...</p>
          ) : filteredArticles.length === 0 ? (
            <div className='py-10 text-center'>
              <p className='font-medium text-tx-2'>{search ? 'No matching articles' : 'No articles yet'}</p>
              <p className='mt-1 text-sm text-tx-3'>{search ? 'Try a different search.' : 'Create a draft to start your article library.'}</p>
            </div>
          ) : (
            <div className='mt-4 divide-y divide-border'>
              {filteredArticles.map((article) => (
                <article key={article._id} className='flex min-w-0 flex-col gap-4 py-4 first:pt-2 last:pb-0 md:flex-row md:items-center md:justify-between'>
                  <div className='min-w-0'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <h3 className='max-w-full truncate font-semibold text-tx-1'>{article.title}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${article.status === 'Published' ? 'bg-success-bg text-success' : article.status === 'Scheduled' ? 'bg-bg-card text-primary-dk' : 'bg-surface-3 text-tx-3'}`}>{article.status}</span>
                    </div>
                    <p className='mt-1 line-clamp-2 text-sm text-tx-3'>{article.excerpt || 'No description added yet.'}</p>
                    <div className='mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-tx-3'>
                      <span className='inline-flex items-center gap-1'><HiOutlineCalendar className='h-4 w-4' />{formatDate(article.publishAt)}</span>
                      {article.category && <span>{article.category}</span>}
                      {article.author && <span>{article.author}</span>}
                    </div>
                  </div>
                  <div className='flex shrink-0 flex-wrap gap-2'>
                    <button type='button' onClick={() => setPreviewArticle(article)} className='btn-ghost' aria-label={`Preview ${article.title}`}><HiOutlineEye className='h-4 w-4' /> Preview</button>
                    <button type='button' onClick={() => { setEditingId(article._id); setForm(articleToForm(article)); setSlugEdited(true) }} className='btn-outline' aria-label={`Edit ${article.title}`}><HiOutlinePencil className='h-4 w-4' /> Edit</button>
                    <button type='button' onClick={() => changeStatus(article, article.status === 'Published' ? 'Draft' : 'Published')} className='btn-ghost'>
                      {article.status === 'Published' ? <><HiOutlineXCircle className='h-4 w-4' /> Unpublish</> : <><HiOutlineCheckCircle className='h-4 w-4' /> Publish</>}
                    </button>
                    <button type='button' onClick={() => handleDelete(article)} className='btn-danger' aria-label={`Delete ${article.title}`}><HiOutlineTrash className='h-4 w-4' /> Delete</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {previewArticle && (
        <div className='fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 sm:p-5' onMouseDown={(event) => { if (event.target === event.currentTarget) setPreviewArticle(null) }}>
          <section className='flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-border bg-white shadow-xl' role='dialog' aria-modal='true' aria-labelledby='article-preview-dialog-title'>
            <div className='flex items-center justify-between border-b border-border px-5 py-4'>
            <h2 id='article-preview-dialog-title' className='text-lg font-semibold text-tx-1'>Article preview</h2>
              <button type='button' onClick={() => setPreviewArticle(null)} className='btn-ghost'>Close</button>
            </div>
            <div className='overflow-y-auto p-5 md:p-8'>
              {previewArticle.image && <img src={previewArticle.image} alt='' className='mb-6 aspect-video w-full rounded-lg object-cover' />}
              <p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>{previewArticle.category || 'Category'}</p>
              <h3 className='mt-2 text-2xl font-semibold text-tx-1'>{previewArticle.title || 'Untitled article'}</h3>
              <p className='mt-3 text-sm text-tx-2'>{previewArticle.excerpt || 'Your short description will appear here.'}</p>
              <iframe
                title='Formatted article preview'
                sandbox=''
                className='article-preview-frame mt-6 w-full'
                srcDoc={`<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: data:; frame-src https://www.youtube-nocookie.com https://player.vimeo.com; style-src 'unsafe-inline';"><style>body{font:16px/1.7 Outfit,Arial,sans-serif;color:#374151;margin:0}img{max-width:100%;height:auto}iframe{max-width:100%}h2,h3,h4{color:#111827;line-height:1.3}a{color:#15803d}</style></head><body>${previewArticle.content || '<p>Your full content will appear here.</p>'}</body></html>`}
              />
            </div>
          </section>
        </div>
      )}
    </main>
  )
}

export default ArticleManager
