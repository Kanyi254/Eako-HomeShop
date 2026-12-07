import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="text-center">
        <p className="font-heading text-7xl text-brand md:text-8xl">404</p>
        <h1 className="mt-4 font-heading text-2xl text-ink md:text-3xl">Page not found</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">
          Sorry, the page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">Back to Home</Link>
          <Link href="/category" className="btn-outline">Browse Collections</Link>
        </div>
      </div>
    </div>
  )
}
