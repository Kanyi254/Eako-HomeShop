'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ChevronRight, MapPin, MessageCircle } from 'lucide-react'
import { useProject } from '@/lib/hooks'
import { resolveMediaUrl } from '@/lib/api'
import { BRAND, WHATSAPP_NUMBER } from '@/lib/constants'
import { formatDate, buildWhatsAppUrl, generateWhatsAppMessage } from '@/lib/helpers'

function ProjectContent() {
  const searchParams = useSearchParams()
  const slug = searchParams.get('slug')

  const { data, isLoading, isError } = useProject(slug)
  const [activeImage, setActiveImage] = useState(0)

  const project = data?.data

  if (!slug) {
    return (
      <div className="container-custom py-24 text-center">
        <h1 className="font-heading text-3xl text-ink">Project not specified</h1>
        <Link href="/projects" className="btn-primary mt-6">View all projects</Link>
      </div>
    )
  }

  if (isLoading) {
    return <div className="container-custom py-24 text-center text-muted">Loading…</div>
  }

  if (isError || !project) {
    return (
      <div className="container-custom py-24 text-center">
        <h1 className="font-heading text-3xl text-ink">Project not found</h1>
        <p className="mt-3 text-muted">This project does not exist.</p>
        <Link href="/projects" className="btn-primary mt-6">Back to Projects</Link>
      </div>
    )
  }

  const images = project.images || []
  const mainImage = images[activeImage] || images[0]
  const whatsappHref = buildWhatsAppUrl(WHATSAPP_NUMBER, generateWhatsAppMessage('project', project))

  return (
    <div className="container-custom py-10">
      <nav className="mb-8 flex items-center gap-1 text-sm text-muted">
        <Link href="/" className="hover:text-brand">Home</Link>
        <ChevronRight size={14} />
        <Link href="/projects" className="hover:text-brand">Projects</Link>
        <ChevronRight size={14} />
        <span className="text-ink">{project.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-2xl border border-line bg-sage">
            {mainImage ? (
              <img src={resolveMediaUrl(mainImage.image_url)} alt={project.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted">No image</div>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {images.map((img, i) => (
                <button
                  key={img.id || i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`aspect-square overflow-hidden rounded-lg border ${
                    i === activeImage ? 'border-brand ring-2 ring-brand/30' : 'border-line hover:border-brand'
                  }`}
                >
                  <img src={resolveMediaUrl(img.image_url)} alt={project.name} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {project.category && <p className="eyebrow mb-1">{project.category}</p>}
          <h1 className="font-heading text-3xl text-ink">{project.name}</h1>

          {(project.location || project.completion_date) && (
            <div className="mt-3 flex flex-wrap gap-5 text-sm text-muted">
              {project.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin size={15} /> {project.location}
                </span>
              )}
              {project.completion_date && <span>Completed {formatDate(project.completion_date)}</span>}
            </div>
          )}

          {project.description && (
            <div className="mt-6">
              <h2 className="mb-2 font-heading text-lg text-ink">About this project</h2>
              <p className="whitespace-pre-line text-muted">{project.description}</p>
            </div>
          )}

          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-whatsapp mt-8">
            <MessageCircle size={18} /> Ask about this project
          </a>
        </div>
      </div>
    </div>
  )
}

export default function ProjectPage() {
  return (
    <Suspense fallback={<div className="container-custom py-24 text-center text-muted">Loading…</div>}>
      <ProjectContent />
    </Suspense>
  )
}
