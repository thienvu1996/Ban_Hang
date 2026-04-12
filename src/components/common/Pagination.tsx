'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'

interface PaginationProps {
  totalPages: number
  currentPage: number
}

export default function Pagination({ totalPages, currentPage }: PaginationProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const createPageURL = (pageNumber: number | string) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', pageNumber.toString())
    return `${pathname}?${params.toString()}`
  }

  if (totalPages <= 1) return null

  return (
    <div className="flex items-center justify-between px-6 py-6 bg-muted/30 border-t border-border-custom rounded-b-[32px]">
      <div className="flex-1 flex justify-between sm:hidden">
        <Link
          href={createPageURL(currentPage - 1)}
          className={`relative inline-flex items-center px-4 py-2 border border-border-custom text-sm font-medium rounded-xl text-foreground bg-card hover:bg-muted ${currentPage <= 1 ? 'pointer-events-none opacity-50' : ''}`}
        >
          {/* Previous in Vietnamese if lang is VI, but for now generic */}
          Previous
        </Link>
        <Link
          href={createPageURL(currentPage + 1)}
          className={`ml-3 relative inline-flex items-center px-4 py-2 border border-border-custom text-sm font-medium rounded-xl text-foreground bg-card hover:bg-muted ${currentPage >= totalPages ? 'pointer-events-none opacity-50' : ''}`}
        >
          Next
        </Link>
      </div>
      <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
            Trang <span className="font-black text-foreground">{currentPage}</span> / {totalPages}
          </p>
        </div>
        <div>
          <nav className="relative z-0 inline-flex gap-2 shadow-sm -space-x-px" aria-label="Pagination">
            <Link
              href={createPageURL(currentPage - 1)}
              className={`relative inline-flex items-center px-3 py-2 rounded-xl border border-border-custom bg-card text-sm font-bold text-muted-foreground hover:bg-primary hover:text-white transition-all ${currentPage <= 1 ? 'pointer-events-none opacity-40' : ''}`}
            >
              <span className="sr-only">Previous</span>
              <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </Link>
            
            {[...Array(totalPages)].map((_, i) => {
              const page = i + 1
              // Show only a few pages if too many
              if (totalPages > 7) {
                  if (page !== 1 && page !== totalPages && (page < currentPage - 1 || page > currentPage + 1)) {
                      if (page === currentPage - 2 || page === currentPage + 2) return <span key={page} className="px-2 py-2 text-muted-foreground">...</span>
                      return null
                  }
              }
              
              return (
                <Link
                  key={page}
                  href={createPageURL(page)}
                  className={`relative inline-flex items-center px-4 py-2 rounded-xl border text-xs font-black uppercase tracking-widest transition-all ${
                    currentPage === page
                      ? 'z-10 bg-primary text-primary-foreground shadow-lg shadow-primary/20 border-primary'
                      : 'bg-card border-border-custom text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {page}
                </Link>
              )
            })}

            <Link
              href={createPageURL(currentPage + 1)}
              className={`relative inline-flex items-center px-3 py-2 rounded-xl border border-border-custom bg-card text-sm font-bold text-muted-foreground hover:bg-primary hover:text-white transition-all ${currentPage >= totalPages ? 'pointer-events-none opacity-40' : ''}`}
            >
              <span className="sr-only">Next</span>
              <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </Link>
          </nav>
        </div>
      </div>
    </div>
  )
}
