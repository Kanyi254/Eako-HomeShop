'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { useProjects } from '@/lib/hooks'
import { resolveMediaUrl } from '@/lib/api'

export default function ProjectsPage() {
  const { data, isLoading, isError } = useProjects()
  const projects = data?.data || []

  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="container-custom py-12">
          <nav className="mb-3 flex items-center gap-1 text-sm text-muted">
            <Link href="/" className="hover:text-brand">Home</Link>
            <ChevronRight size={14} />
            <span className="text-ink">Projects</span>
          </nav>
          <h1 className="font-heading text-3xl text-ink md:text-4xl">Our Projects</h1>
          <p className="mt-3 max-w-2xl text-muted">
            A selection of homes, hotels, restaurants, offices and outdoor spaces we have furnished.
          </p>
        </div>
      </section>

      <section className="container-custom py-12">
        {isLoading ? (
          <p className="py-16 text-center text-muted">Loading…</p>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white py-16 text-center">
            <p className="text-muted">
              {isError ? 'Could not load projects right now.' : 'No projects yet. Check back soon.'}
            </p>
            <Link href="/" className="btn-primary mt-6">Back to Home</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const image = resolveMediaUrl(project.images?.[0]?.image_url)
              return (
                <Link
                  key={project.id}
                  href={`/project?slug=${project.slug}`}
                  className="group overflow-hidden rounded-2xl bg-white ring-1 ring-line"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-sage">
                    {image ? (
                      <img
                        src={image}
                        alt={project.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted">No image</div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-heading text-lg text-ink group-hover:text-brand">{project.name}</h3>
                    {project.location && <p className="mt-1 text-sm text-muted">{project.location}</p>}
                    {project.category && (
                      <p className="mt-2 text-xs uppercase tracking-wide text-brand">{project.category}</p>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
