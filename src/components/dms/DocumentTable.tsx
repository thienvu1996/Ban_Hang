'use client'

import { useRef, useTransition } from 'react'
import { createFolder, deleteDocument, updateDocumentStatus } from '@/lib/dms-actions'

interface Doc {
  id: string; name: string; type: string; ext?: string; parent_id?: string | null
  owner_id?: string; status_id?: string; version?: number; size?: number
  url?: string; created_at?: string; person_id?: string | null
}

interface Status {
  id: string; label_vi: string; label_en: string; color: string; badge_class: string; icon: string
}

interface Props {
  documents: Doc[]
  statuses: Status[]
  folderId: string
  lang: string
  ownerMap: Record<string, string>
  dict: any
}

function formatSize(bytes?: number) {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}

function formatDate(iso?: string, lang?: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function DocumentTable({ documents, statuses, folderId, lang, ownerMap, dict }: Props) {
  const [isPending, startTransition] = useTransition()
  const uploadRef = useRef<HTMLInputElement>(null)

  const statusMap = Object.fromEntries(statuses.map(s => [s.id, s]))

  const items = documents.filter(d =>
    (folderId === 'root' ? !d.parent_id : d.parent_id === folderId) && !('is_deleted' in d && (d as { is_deleted?: boolean }).is_deleted)
  )
  const sorted = [...items].sort((a, b) => {
    if (a.type === 'folder' && b.type !== 'folder') return -1
    if (a.type !== 'folder' && b.type === 'folder') return 1
    return a.name.localeCompare(b.name, 'vi')
  })

  const getFileIcon = (item: Doc) => {
    if (item.type === 'folder') return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500 fill-amber-500/20"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
    const ext = item.ext?.toLowerCase()
    if (['png','jpg','jpeg','webp'].includes(ext!)) return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
    if (['pdf'].includes(ext!)) return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-rose-500"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h2"/><path d="M8 17h8"/></svg>
    if (['xlsx','csv'].includes(ext!)) return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h8"/><path d="M8 17h8"/><path d="M10 9H8"/></svg>
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    startTransition(async () => {
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      if (res.ok) {
        const { url } = await res.json()
        const { createClient } = await import('@/utils/supabase/client')
        const supabase = createClient()
        await supabase.from('dms_documenttbl').insert({
          name: file.name, type: 'file',
          ext: file.name.split('.').pop()?.toLowerCase(),
          parent_id: folderId === 'root' ? null : folderId,
          status_id: 'draft', version: 1, size: file.size, url,
        })
        window.location.reload()
      }
    })
  }

  const handleCreateFolder = () => {
    const name = window.prompt(dict.dms.prompt_folder || 'Tên thư mục mới:')
    if (!name?.trim()) return
    startTransition(async () => {
      await createFolder(name.trim(), folderId, lang)
      window.location.reload()
    })
  }

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`${dict.common.delete_confirm || 'Xóa'} "${name}"?`)) return
    startTransition(async () => {
      await deleteDocument(id, lang)
      window.location.reload()
    })
  }

  const handleStatusChange = (id: string, currentStatus: string) => {
    const st = statusMap[currentStatus]
    const transitions = statuses.filter(s => s.id !== currentStatus)
    const next = transitions.find(s => s.id === 'submitted') || transitions[0]
    if (!next) return
    const nextLabel = lang === 'vi' ? next.label_vi : next.label_en
    if (!window.confirm(`${dict.dms.prompt_status || 'Chuyển trạng thái sang'} "${nextLabel}"?`)) return
    startTransition(async () => {
      await updateDocumentStatus(id, next.id, lang)
      window.location.reload()
    })
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-card/30 border border-border-custom rounded-2xl overflow-hidden shadow-xl">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border-custom bg-white/5 flex-shrink-0">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{sorted.length} {dict.dms.items || 'mục'}</span>
        <div className="flex gap-3">
          <button
            onClick={handleCreateFolder}
            disabled={isPending}
            className="flex items-center gap-2 px-4 py-2 bg-card hover:bg-white/5 border border-border-custom text-foreground text-xs font-bold rounded-xl transition-all active:scale-95 shadow-sm"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><path d="M3 7V6a2 2 0 0 1 2-2h4l2 3h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2"/></svg>
            {dict.dms.new_folder || 'Thư mục mới'}
          </button>
          <button
            onClick={() => uploadRef.current?.click()}
            disabled={isPending}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-blue-500/10 active:scale-95"
          >
            {isPending ? (
               <svg className="animate-spin h-3.5 w-3.5 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            ) : (
               <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
            )}
            {isPending ? dict.common.loading : dict.dms.upload}
          </button>
          <input ref={uploadRef} type="file" className="hidden" onChange={handleUpload} />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {!sorted.length ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500/50 gap-4 uppercase tracking-[0.2em] font-black text-xs">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-20"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
            <p>{dict.dms.empty || 'Thư mục trống'}</p>
          </div>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 bg-card z-10">
              <tr className="border-b border-border-custom bg-white/5">
                <th className="px-6 py-4 text-left text-[10px] text-gray-400 font-bold uppercase tracking-widest w-12"></th>
                <th className="px-6 py-4 text-left text-[10px] text-gray-400 font-bold uppercase tracking-widest min-w-[240px]">{dict.dms.fields.title || 'Tiêu đề'}</th>
                <th className="px-6 py-4 text-left text-[10px] text-gray-400 font-bold uppercase tracking-widest">{dict.common.status}</th>
                <th className="px-6 py-4 text-left text-[10px] text-gray-400 font-bold uppercase tracking-widest">{dict.dms.fields.created_at || 'Ngày tạo'}</th>
                <th className="px-6 py-4 text-right text-[10px] text-gray-400 font-bold uppercase tracking-widest">{dict.dms.fields.size || 'Kích thước'}</th>
                <th className="px-6 py-4 text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest">Ver</th>
                <th className="px-6 py-4 text-left text-[10px] text-gray-400 font-bold uppercase tracking-widest">{dict.dms.fields.owner || 'Người tạo'}</th>
                <th className="px-6 py-4 text-right text-[10px] text-gray-400 font-bold uppercase tracking-widest"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium">
              {sorted.map((item) => {
                const status = item.status_id ? statusMap[item.status_id] : null
                const owner = ownerMap[item.owner_id ?? ''] ?? '—'
                const statusLabel = status ? (lang === 'vi' ? status.label_vi : status.label_en) : '—'

                return (
                  <tr key={item.id} className="hover:bg-white/10 transition-colors group">
                    <td className="px-6 py-4 text-center">{getFileIcon(item)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground truncate max-w-[240px]">{item.name}</span>
                        {item.status_id === 'submitted' && (
                           <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {item.type === 'file' && status && (
                        <button
                          onClick={() => handleStatusChange(item.id, item.status_id!)}
                          className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase border transition-all hover:opacity-80`}
                          style={{ borderColor: status.color + '40', color: status.color, background: status.color + '10' }}
                        >
                          {statusLabel}
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-gray-500 whitespace-nowrap">
                      {formatDate(item.created_at, lang)}
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-gray-500 text-right">
                      {item.type === 'folder' ? '—' : formatSize(item.size)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {item.version && (
                        <span className="text-[9px] px-2 py-0.5 border border-border-custom rounded-full text-gray-500 font-bold bg-white/5">
                          v{item.version}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-gray-400 truncate max-w-[140px] uppercase">
                       {owner}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {item.url && (
                          <a href={item.url} target="_blank" rel="noopener noreferrer" className="p-2 bg-card hover:bg-white/5 border border-border-custom text-blue-500 rounded-lg transition-all" title="View/Download">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                          </a>
                        )}
                        <button onClick={() => handleDelete(item.id, item.name)} className="p-2 bg-card hover:bg-red-500/10 border border-border-custom text-red-500 rounded-lg transition-all" title="Delete">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) }
      </div>
    </div>
  )
}
