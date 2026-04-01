interface Post {
  id: string
  caption?: string
  date?: string
  likes?: number
  comments?: number
  shares?: number
  views?: number
  imageUrl?: string
  url?: string
}

export function PostCard({ post }: { post: Post }) {
  const stats = [
    post.views !== undefined && { icon: '👁', val: post.views, label: 'views' },
    post.likes !== undefined && { icon: '❤️', val: post.likes, label: 'likes' },
    post.comments !== undefined && { icon: '💬', val: post.comments, label: 'comments' },
    post.shares !== undefined && { icon: '🔁', val: post.shares, label: 'shares' },
  ].filter(Boolean) as { icon: string; val: number; label: string }[]

  return (
    <div className="flex gap-3 bg-white rounded-xl border border-gray-100 p-3 shadow-sm hover:border-gray-200 transition-colors">
      {post.imageUrl ? (
        <img src={post.imageUrl} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0 bg-gray-100" />
      ) : (
        <div className="w-14 h-14 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0 text-2xl">📄</div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-800 line-clamp-2 leading-snug">{post.caption || 'No caption'}</p>
        <p className="text-xs text-gray-400 mt-1">{post.date ? new Date(post.date).toLocaleDateString() : ''}</p>
      </div>
      <div className="flex gap-3 flex-shrink-0 items-center">
        {stats.slice(0, 3).map(s => (
          <div key={s.label} className="text-center">
            <p className="text-sm font-semibold text-gray-900">{(s.val || 0).toLocaleString()}</p>
            <p className="text-xs text-gray-400">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
