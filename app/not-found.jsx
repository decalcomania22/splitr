import Link from 'next/link'
 
export default function NotFound() {
  return (
    <div className="container mx-auto pt-16 px-4">
      <h1 className="text-6xl font-bold gradient-title mb-4">404</h1>
      <h2 className="text-2xl font-semibold mb-4">Page Not Found</h2>
      <Link href="/">Return Home</Link>
    </div>
  )
}