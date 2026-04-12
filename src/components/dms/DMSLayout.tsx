'use client'

import { useState } from 'react'
import FolderTree from '@/components/dms/FolderTree'
import DocumentTable from '@/components/dms/DocumentTable'
import Navbar from '@/components/Navbar'

interface Doc {
  id: string; name: string; type: string; ext?: string; parent_id?: string | null
  owner_id?: string; status_id?: string; version?: number; size?: number
  url?: string; created_at?: string; is_deleted?: boolean; person_id?: string | null
}

interface Status {
  id: string; label_vi: string; label_en: string; color: string; badge_class: string; icon: string
}

interface Props {
  documents: Doc[]
  statuses: Status[]
  lang: string
  ownerMap: Record<string, string>
  dict: any
}

function buildBreadcrumb(folderId: string, docs: Doc[], dict: any): { id: string; name: string }[] {
  if (folderId === 'root') return [{ id: 'root', name: dict.dms.all_docs }]
  const crumbs: { id: string; name: string }[] = []
  let current: string | null | undefined = folderId
  while (current && current !== 'root') {
    const found = docs.find(d => d.id === current)
    if (!found) break
    crumbs.unshift({ id: found.id, name: found.name })
    current = found.parent_id
  }
  return [{ id: 'root', name: dict.dms.all_docs }, ...crumbs]
}

export default function DMSLayout({ documents, statuses, lang, ownerMap, dict }: Props) {
  const [currentFolder, setCurrentFolder] = useState('root')
  const breadcrumb = buildBreadcrumb(currentFolder, documents, dict)

  return (
    <div className="flex h-[calc(100vh-theme(spacing.16)-theme(spacing.16))] -m-8">
      {/* Sidebar - Folder Tree */}
        <aside className="w-64 flex-shrink-0 border-r border-border-custom bg-card hidden md:block overflow-y-auto">
          <div className="p-4 border-b border-white/5 bg-white/5 flex items-center gap-2">
             <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
             <span className="font-bold text-xs uppercase tracking-widest text-gray-500">{dict.dms.folders || 'Folders'}</span>
          </div>
          <FolderTree
            documents={documents}
            activeFolderId={currentFolder}
            onNavigate={setCurrentFolder}
          />
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 flex flex-col bg-background">
          {/* Breadcrumb / Top Bar */}
          <div className="flex items-center gap-2 px-6 py-4 border-b border-border-custom bg-card flex-shrink-0 overflow-x-auto">
            {breadcrumb.map((crumb, idx) => {
              const isLast = idx === breadcrumb.length - 1
              return (
                <div key={crumb.id} className="flex items-center gap-2 flex-shrink-0">
                  {idx > 0 && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="m9 18 6-6-6-6"/></svg>}
                  {isLast ? (
                    <span className="text-sm font-bold text-foreground">{crumb.name}</span>
                  ) : (
                    <button
                      onClick={() => setCurrentFolder(crumb.id)}
                      className="text-sm text-gray-400 hover:text-blue-500 transition-colors font-medium"
                    >
                      {crumb.name}
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          {/* Quick Actions Bar */}
          <div className="px-6 py-4 flex items-center justify-between border-b border-white/5">
             <div className="relative w-72">
                <input 
                  type="text" 
                  placeholder={dict.dms.search_docs || 'Tìm kiếm tài liệu...'} 
                  className="w-full bg-card border border-border-custom px-9 py-2 rounded-xl text-xs focus:ring-2 focus:ring-blue-500/50 outline-none" 
                />
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-2.5 text-gray-500"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
             </div>
             <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-blue-500/10 flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                {dict.dms.upload || 'Upload'}
             </button>
          </div>

          {/* Document Table */}
          <div className="flex-1 overflow-y-auto p-6 pt-0">
            <DocumentTable
              documents={documents}
              statuses={statuses}
              folderId={currentFolder}
              lang={lang}
              ownerMap={ownerMap}
              dict={dict}
            />
          </div>
        </main>
    </div>
  )
}
