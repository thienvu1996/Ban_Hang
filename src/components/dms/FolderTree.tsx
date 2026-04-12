'use client'

interface Doc {
  id: string; name: string; type: string; parent_id?: string | null; is_deleted?: boolean
}

interface Props {
  documents: Doc[]
  activeFolderId: string
  onNavigate: (folderId: string) => void
}

function buildTree(docs: Doc[], parentId: string | null): Doc[] {
  return docs.filter(d => (d.parent_id ?? null) === parentId && d.type === 'folder' && !d.is_deleted)
}

function TreeNode({ folder, docs, activeFolderId, depth, onNavigate }: {
  folder: Doc; docs: Doc[]; activeFolderId: string; depth: number; onNavigate: (id: string) => void
}) {
  const children = buildTree(docs, folder.id)
  const isActive = activeFolderId === folder.id

  return (
    <div>
      <button
        onClick={() => onNavigate(folder.id)}
        className={`w-full flex items-center gap-2 py-1.5 px-3 rounded-xl text-left text-xs transition-all ${
          isActive ? 'bg-blue-600/10 text-blue-500 font-bold shadow-sm border border-blue-500/20' : 'text-gray-500 hover:bg-white/5 border border-transparent'
        }`}
        style={{ marginLeft: `${depth * 12}px`, width: `calc(100% - ${depth * 12}px)` }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={isActive ? 'text-blue-500' : 'text-amber-500/70'}><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
        <span className="truncate flex-1 uppercase tracking-tight">
          {folder.name}
        </span>
      </button>
      {children.length > 0 && (
        <div className="mt-0.5">
          {children.map(child => (
            <TreeNode key={child.id} folder={child} docs={docs} activeFolderId={activeFolderId} depth={depth + 1} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function FolderTree({ documents, activeFolderId, onNavigate }: Props) {
  const rootFolders = buildTree(documents, null)

  return (
    <div className="h-full flex flex-col pt-2">
      <div className="flex-1 overflow-y-auto px-3 space-y-1 pb-10">
        {/* Root */}
        <button
          onClick={() => onNavigate('root')}
          className={`w-full flex items-center gap-2 py-2 px-3 rounded-xl text-left text-xs transition-all ${
            activeFolderId === 'root' ? 'bg-blue-600/10 text-blue-500 font-bold shadow-sm border border-blue-500/20' : 'text-gray-500 hover:bg-white/5 border border-transparent'
          }`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          <span className="uppercase tracking-widest text-[10px]">Tất cả tài liệu</span>
        </button>

        <div className="pt-2">
           {rootFolders.map(folder => (
             <TreeNode key={folder.id} folder={folder} docs={documents} activeFolderId={activeFolderId} depth={0} onNavigate={onNavigate} />
           ))}
        </div>
      </div>
    </div>
  )
}
