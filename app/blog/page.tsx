import type { Metadata } from 'next'
import BlogComponent from '@/components/blog'
import { getAllPosts } from '@/services/blogposts'

// Statically rendered, regenerated in the background at most once a week
// (ISR). Must be a literal; keep in sync with services/blogposts.ts.
export const revalidate = 604800

export const metadata: Metadata = {
  title: 'Blog | Moditha Marasingha',
  description:
    'Articles by Moditha Marasingha on backend development, cloud, DevOps and software engineering.',
  alternates: { canonical: 'https://www.moditha.me/blog' },
  openGraph: {
    title: 'Blog | Moditha Marasingha',
    description:
      'Articles by Moditha Marasingha on backend development, cloud, DevOps and software engineering.',
    url: 'https://www.moditha.me/blog',
    type: 'website',
    // Page-level openGraph replaces the layout's, so repeat the image.
    images: [
      { url: '/moditha.png', width: 1200, height: 630, alt: 'Portfolio' },
    ],
  },
}

export default async function Blog() {
  const posts = await getAllPosts()

  return (
    <main className="flex flex-col items-center px-4">
      <BlogComponent posts={posts} />
    </main>
  )
}
