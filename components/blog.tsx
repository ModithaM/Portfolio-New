import React from 'react'
import { BlogCard } from './ui/blog-card'
import { Post } from '@/types'

type BlogProps = {
  posts: Post[]
}

// Server component: posts are fetched and parsed in app/blog/page.tsx, so the
// cards arrive as static HTML with no client-side fetching.
export default function Blog({ posts }: BlogProps) {
  return (
    <section id="blog" className="scroll-mt-28 pb-24 sm:mb-2">
      <h2 className="mb-8 text-center text-3xl font-medium capitalize">
        Blog Posts
      </h2>

      {posts.length === 0 ? (
        <p className="text-center text-sm">
          No posts yet. Find me on{' '}
          <a
            className="underline"
            href="https://medium.com/@moditham"
            target="_blank"
            rel="noopener noreferrer"
          >
            Medium
          </a>
          .
        </p>
      ) : (
        <div className="mx-auto grid max-w-[800px] grid-cols-1 gap-3 sm:grid-cols-2">
          {posts.map((post) => (
            <BlogCard key={post.link} post={post} />
          ))}
        </div>
      )}
    </section>
  )
}
