import 'dotenv/config'

const apiUrl = (process.env.BACKEND_URL || 'http://localhost:3000').replace(/\/$/, '')

const articles = [
  {
    title: 'The Science of Better Sleep',
    slug: 'the-science-of-better-sleep',
    subtitle: 'Small evening rituals that help your body find a deeper, more restorative rhythm.',
    category: 'Sleep & Wellness',
    author: 'Dr. Maya Kapoor',
    authorRole: 'Sleep Medicine Editor',
    authorImage: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=160&q=80',
    excerpt: 'Consistent cues, thoughtful light exposure, and a calmer evening routine can transform the quality of your sleep.',
    readingTime: 6,
    tags: ['sleep', 'wellness', 'habits'],
    seoTitle: 'The Science of Better Sleep | Medico',
    seoDescription: 'Explore practical, science-informed habits for deeper and more restorative sleep.',
    image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b1b?auto=format&fit=crop&w=1600&q=85',
    content: '<p>Sleep is not simply the absence of activity. It is an active process that restores the brain, supports memory, and helps the body regulate energy.</p><h2>Build a repeatable evening rhythm</h2><p>Choose a consistent bedtime and begin winding down with low-light activities. Reading, stretching, or quiet conversation can signal that the day is closing.</p><h2>Let morning light lead</h2><p>Exposure to natural light soon after waking helps reinforce the body clock. A short walk outdoors is often enough to make a meaningful difference.</p>'
  },
  {
    title: 'A Practical Guide to Everyday Nutrition',
    slug: 'practical-guide-to-everyday-nutrition',
    subtitle: 'A balanced approach to eating well without turning every meal into a calculation.',
    category: 'Nutrition',
    author: 'Anika Shah',
    authorRole: 'Registered Nutrition Editor',
    authorImage: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=160&q=80',
    excerpt: 'A flexible plate-building framework makes nourishing choices easier, clearer, and more sustainable.',
    readingTime: 7,
    tags: ['nutrition', 'healthy eating', 'balance'],
    seoTitle: 'A Practical Guide to Everyday Nutrition',
    seoDescription: 'Learn a flexible, practical approach to balanced everyday nutrition.',
    image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1600&q=85',
    content: '<p>Healthy eating works best when it is flexible enough to fit real life. Rather than chasing perfect meals, focus on patterns that can be repeated with confidence.</p><h2>Start with the plate</h2><p>Build meals around vegetables, a satisfying protein, a high-fiber carbohydrate, and a source of healthy fat. This simple structure supports variety and fullness.</p><h2>Plan for convenience</h2><p>Keep quick staples available, such as frozen vegetables, canned beans, yogurt, whole grains, and versatile sauces.</p>'
  },
  {
    title: 'How to Make Preventive Care a Habit',
    slug: 'preventive-care-a-habit',
    subtitle: 'Why regular check-ins and timely screenings matter at every stage of life.',
    category: 'Preventive Care',
    author: 'Dr. Rahul Mehta',
    authorRole: 'Family Medicine Editor',
    authorImage: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=160&q=80',
    excerpt: 'Preventive care becomes easier when appointments, records, and questions are organized in advance.',
    readingTime: 5,
    tags: ['preventive care', 'checkups', 'screening'],
    seoTitle: 'How to Make Preventive Care a Habit',
    seoDescription: 'Make preventive care easier with practical planning and appointment habits.',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=85',
    content: '<p>Preventive care gives you a useful view of health trends before concerns become urgent. It also creates a trusted relationship with your care team.</p><h2>Keep a simple health calendar</h2><p>Note annual visits, screenings, vaccinations, and follow-up appointments. Set reminders early enough to find a convenient slot.</p><h2>Arrive prepared</h2><p>Bring a short list of questions, medication changes, family history updates, and symptoms you have noticed.</p>'
  },
  {
    title: 'Mindful Movement for Busy Professionals',
    slug: 'mindful-movement-for-busy-professionals',
    subtitle: 'Short, intentional movement breaks that support focus and everyday mobility.',
    category: 'Fitness',
    author: 'Nisha Verma',
    authorRole: 'Movement and Rehabilitation Writer',
    authorImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
    excerpt: 'Movement does not need a perfect hour; it can fit naturally into the pauses already present in a workday.',
    readingTime: 4,
    tags: ['movement', 'workplace health', 'fitness'],
    seoTitle: 'Mindful Movement for Busy Professionals',
    seoDescription: 'Use simple movement breaks to improve mobility and focus during busy workdays.',
    image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1600&q=85',
    content: '<p>Long periods of sitting can leave the body stiff and attention fragmented. Short movement breaks offer a practical reset.</p><h2>Use natural cues</h2><p>Stand when a call begins, walk after lunch, or add a few shoulder rolls before a new task. Consistency matters more than intensity.</p><h2>Keep it comfortable</h2><p>Choose movements that feel easy and sustainable. Stop if pain increases and seek professional advice when needed.</p>'
  },
  {
    title: 'Understanding Stress and the Nervous System',
    slug: 'understanding-stress-and-the-nervous-system',
    subtitle: 'A calmer way to interpret your stress response and choose helpful recovery tools.',
    category: 'Mental Wellbeing',
    author: 'Dr. Elena Ross',
    authorRole: 'Behavioral Health Editor',
    authorImage: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=160&q=80',
    excerpt: 'Recognizing stress signals creates room for thoughtful recovery rather than automatic self-criticism.',
    readingTime: 8,
    tags: ['stress', 'mental wellbeing', 'recovery'],
    seoTitle: 'Understanding Stress and the Nervous System',
    seoDescription: 'Learn how stress responses work and which simple recovery practices may help.',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1600&q=85',
    content: '<p>Stress is a normal biological response designed to help us meet demands. Difficulties arise when activation remains high for too long.</p><h2>Notice the signals</h2><p>Tension, restless sleep, irritability, and racing thoughts can all provide useful information about your current load.</p><h2>Use recovery as a skill</h2><p>Slow breathing, supportive conversation, daylight, and restorative rest can help the nervous system settle.</p>'
  },
  {
    title: 'The Future of Personalized Digital Health',
    slug: 'future-of-personalized-digital-health',
    subtitle: 'How connected tools can support better decisions when privacy and clinical guidance remain central.',
    category: 'Digital Health',
    author: 'Arjun Patel',
    authorRole: 'Health Technology Editor',
    authorImage: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=160&q=80',
    excerpt: 'Personalized digital health is most useful when it complements—not replaces—trusted clinical care.',
    readingTime: 6,
    tags: ['digital health', 'technology', 'privacy'],
    seoTitle: 'The Future of Personalized Digital Health',
    seoDescription: 'Explore the opportunities and safeguards shaping personalized digital healthcare.',
    image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1600&q=85',
    content: '<p>Digital health tools can help people notice patterns, prepare for appointments, and stay engaged with care plans.</p><h2>Context makes data useful</h2><p>A number becomes meaningful when paired with symptoms, habits, medications, and a person’s goals.</p><h2>Privacy should be designed in</h2><p>People deserve clear explanations of what data is collected, why it is needed, and how it is protected.</p>'
  },
  {
    title: 'Creating a Kinder Morning Routine',
    slug: 'creating-a-kinder-morning-routine',
    subtitle: 'Start the day with enough room for attention, nourishment, and a realistic sense of pace.',
    category: 'Lifestyle',
    author: 'Meera Iyer',
    authorRole: 'Lifestyle and Wellness Writer',
    authorImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80',
    excerpt: 'A kinder morning routine prioritizes a few dependable anchors instead of a demanding checklist.',
    readingTime: 5,
    tags: ['morning routine', 'lifestyle', 'mindfulness'],
    seoTitle: 'Creating a Kinder Morning Routine',
    seoDescription: 'Build a realistic morning routine that supports calm, nourishment, and focus.',
    image: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1600&q=85',
    content: '<p>A morning routine does not need to optimize every minute. A few dependable anchors can create enough structure to begin with intention.</p><h2>Choose an anchor</h2><p>Water, daylight, breakfast, or a quiet moment may be enough. Add only what supports the day you actually have.</p><h2>Leave room for life</h2><p>Flexible routines are easier to preserve on difficult mornings, travel days, and unexpected schedules.</p>'
  }
]

const request = async (path, options = {}) => {
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  })
  const data = await response.json()
  if (!response.ok || data.success === false) {
    throw new Error(data.message || `Request failed with status ${response.status}`)
  }
  return data
}

const login = async () => {
  const data = await request('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD
    })
  })
  if (!data.token) throw new Error('Admin login did not return a token.')
  return data.token
}

const publishArticles = async () => {
  const token = await login()
  const existing = await request('/api/admin/articles', {
    headers: { adminToken: token }
  })
  const existingSlugs = new Set(existing.articles.map(article => article.slug))
  const now = Date.now()
  let created = 0

  for (const [index, article] of articles.entries()) {
    if (existingSlugs.has(article.slug)) continue

    const isScheduled = index >= 5
    const publishAt = isScheduled
      ? new Date(now + (index - 4) * 14 * 24 * 60 * 60 * 1000)
      : new Date(now - (5 - index) * 9 * 24 * 60 * 60 * 1000)

    await request('/api/admin/articles', {
      method: 'POST',
      headers: { adminToken: token },
      body: JSON.stringify({
        ...article,
        status: isScheduled ? 'Scheduled' : 'Published',
        publishAt: publishAt.toISOString()
      })
    })
    created += 1
  }

  console.log(`Published ${created} API-backed sample articles; ${articles.length - created} already existed.`)
}

publishArticles().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
