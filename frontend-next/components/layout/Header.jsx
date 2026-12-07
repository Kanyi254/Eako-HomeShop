'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { Menu, X, ChevronDown, Search, Phone } from 'lucide-react'
import { BRAND, COLLECTIONS, WHATSAPP_NUMBER } from '@/lib/constants'
import { buildWhatsAppUrl } from '@/lib/helpers'

const categoryHref = (slug) => `/category?slug=${slug}`

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const [collectionsOpen, setCollectionsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [search, setSearch] = useState('')
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setIsOpen(false)
    setCollectionsOpen(false)
  }, [pathname])

  const submitSearch = (event) => {
    event.preventDefault()
    const query = search.trim()
    if (query) {
      router.push(`/search?q=${encodeURIComponent(query)}`)
      setIsOpen(false)
    }
  }

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
        scrolled
          ? 'border-line bg-sand/95 py-2 shadow-sm backdrop-blur'
          : 'border-transparent bg-sand py-3'
      }`}
    >
      <div className="container-custom flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 transition-opacity hover:opacity-80"
          aria-label={`${BRAND.name} home`}
        >
          <img
            src="/eako-trimmed.png"
            alt={`${BRAND.name} logo`}
            width={214}
            height={135}
            className="h-12 w-auto sm:h-14"
          />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          <Link href="/" className="text-sm font-medium text-ink hover:text-brand">
            Home
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setCollectionsOpen(true)}
            onMouseLeave={() => setCollectionsOpen(false)}
          >
            <button
              type="button"
              className="flex items-center gap-1 text-sm font-medium text-ink hover:text-brand"
              onClick={() => setCollectionsOpen((v) => !v)}
              aria-expanded={collectionsOpen}
            >
              Collections <ChevronDown size={16} />
            </button>
            {collectionsOpen && (
              <div className="absolute left-1/2 top-full w-64 -translate-x-1/2 pt-3">
                <div className="overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-soft">
                  {COLLECTIONS.map((item) => (
                    <Link
                      key={item.slug}
                      href={categoryHref(item.slug)}
                      className="block rounded-xl px-4 py-2.5 text-sm text-ink transition hover:bg-sage hover:text-brand"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link href="/projects" className="text-sm font-medium text-ink hover:text-brand">
            Projects
          </Link>
          <Link href="/about" className="text-sm font-medium text-ink hover:text-brand">
            About
          </Link>
          <Link href="/contact" className="text-sm font-medium text-ink hover:text-brand">
            Contact
          </Link>
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <form onSubmit={submitSearch} className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search furniture"
              className="w-44 rounded-full border border-line bg-white py-2 pl-9 pr-3 text-sm text-ink outline-none focus:border-brand"
            />
          </form>
          <a
            href={buildWhatsAppUrl(
              WHATSAPP_NUMBER,
              `Hello ${BRAND.name}, I'd like to enquire about your furniture.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary py-2 text-sm"
          >
            <Phone size={16} /> {BRAND.phoneDisplay}
          </a>
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-ink lg:hidden"
          onClick={() => setIsOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className={`overflow-hidden border-t border-line bg-sand transition-all duration-300 lg:hidden ${
          isOpen ? 'max-h-[36rem] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="container-custom flex flex-col gap-1 py-4">
          <form onSubmit={submitSearch} className="relative mb-2">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search furniture"
              className="w-full rounded-full border border-line bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand"
            />
          </form>
          <Link href="/" className="rounded-lg px-3 py-2.5 font-medium hover:bg-sage">
            Home
          </Link>
          <p className="px-3 pt-2 text-xs font-semibold uppercase tracking-widest text-muted">
            Collections
          </p>
          {COLLECTIONS.map((item) => (
            <Link
              key={item.slug}
              href={categoryHref(item.slug)}
              className="rounded-lg px-3 py-2 text-ink hover:bg-sage"
            >
              {item.name}
            </Link>
          ))}
          <Link href="/projects" className="rounded-lg px-3 py-2.5 font-medium hover:bg-sage">
            Projects
          </Link>
          <Link href="/about" className="rounded-lg px-3 py-2.5 font-medium hover:bg-sage">
            About
          </Link>
          <Link href="/contact" className="rounded-lg px-3 py-2.5 font-medium hover:bg-sage">
            Contact
          </Link>
          <a
            href={buildWhatsAppUrl(
              WHATSAPP_NUMBER,
              `Hello ${BRAND.name}, I'd like to enquire about your furniture.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp mt-2 justify-center"
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </header>
  )
}
