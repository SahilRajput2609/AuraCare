import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, MessageCircle, Plus, Send, UserCheck, X } from 'lucide-react';
import type { CommunityPost } from '../types/auracare';

interface CommunityScreenProps {
  posts: CommunityPost[];
  onToggleSupport: (postId: string) => void;
  onAddReply: (postId: string, content: string) => void;
  onCreatePost: (payload: {
    title: string;
    body: string;
    category: CommunityPost['category'];
  }) => void;
}

const CATEGORIES: ('All' | CommunityPost['category'])[] = [
  'All',
  'Exams',
  'Overthinking',
  'Wins',
  'Self-Care',
];

export const CommunityScreen: React.FC<CommunityScreenProps> = ({
  posts,
  onToggleSupport,
  onAddReply,
  onCreatePost,
}) => {
  const [filter, setFilter] = useState<'All' | CommunityPost['category']>('All');
  const [openPostId, setOpenPostId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newCategory, setNewCategory] = useState<CommunityPost['category']>('Exams');

  const filtered =
    filter === 'All' ? posts : posts.filter((p) => p.category === filter);

  const activePost = posts.find((p) => p.id === openPostId) ?? null;

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    onCreatePost({
      title: newTitle.trim(),
      body: newBody.trim(),
      category: newCategory,
    });
    setNewTitle('');
    setNewBody('');
    setComposerOpen(false);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePost || !replyText.trim()) return;
    onAddReply(activePost.id, replyText.trim());
    setReplyText('');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">Community</h2>
          <p className="mt-1 text-sm text-gray-500">
            Anonymous · Moderated · Safe space
          </p>
        </div>
        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#6D28D9] transition-all active:scale-95 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>New Post</span>
        </button>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`min-h-[40px] rounded-full px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#7C3AED] text-white'
                  : 'bg-[#EDE9FE] text-[#1E1B4B] hover:bg-[#DDD6FE]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((post) => (
          <article
            key={post.id}
            className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <UserCheck className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>Anonymous</span>
                <span aria-hidden="true">·</span>
                <span>{post.category}</span>
                <span aria-hidden="true">·</span>
                <span>{post.createdAtLabel}</span>
              </div>
              <h3 className="mt-2 font-display text-base font-semibold text-[#1E1B4B]">
                {post.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{post.body}</p>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-[#F5F3FF]">
              <button
                type="button"
                onClick={() => onToggleSupport(post.id)}
                className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                  post.supportedByMe
                    ? 'bg-[#7C3AED] text-white'
                    : 'bg-[#EDE9FE] text-[#7C3AED] hover:bg-[#DDD6FE]'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${post.supportedByMe ? 'fill-white' : ''}`} />
                <span className="tabular-nums">{post.supportCount}</span>
              </button>

              <button
                type="button"
                onClick={() => setOpenPostId(post.id)}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-full bg-[#F8F7FF] px-3.5 py-1.5 text-xs font-semibold text-[#1E1B4B] hover:bg-[#EDE9FE] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span className="tabular-nums">{post.replies.length} replies</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      <AnimatePresence>
        {activePost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1E1B4B]/45 backdrop-blur-xs sm:p-4"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#F8F7FF] p-6 pb-8 shadow-2xl border border-[#EDE9FE] max-h-[85dvh] flex flex-col"
            >
              <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#DDD6FE] sm:hidden" />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-gray-500">
                    Anonymous · {activePost.category} · {activePost.createdAtLabel}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#1E1B4B]">
                    {activePost.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenPostId(null)}
                  aria-label="Close replies"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-gray-500"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-2 text-sm text-gray-600">{activePost.body}</p>

              <div className="mt-4 flex-1 overflow-y-auto space-y-2.5 pr-1">
                {activePost.replies.length === 0 ? (
                  <p className="text-sm text-gray-500 py-4 text-center">
                    No replies yet. Be the first to send a kind note.
                  </p>
                ) : (
                  activePost.replies.map((reply) => (
                    <div
                      key={reply.id}
                      className="rounded-2xl bg-white p-3.5 border border-[#EDE9FE]"
                    >
                      <p className="text-xs font-semibold text-[#7C3AED]">
                        {reply.author} · {reply.createdAt}
                      </p>
                      <p className="mt-1 text-sm text-[#1E1B4B]">{reply.content}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSendReply} className="mt-4 flex items-center gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a supportive reply..."
                  className="flex-1 min-h-[46px] rounded-full border border-[#DDD6FE] bg-white px-4 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!replyText.trim()}
                  aria-label="Send reply"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#7C3AED] text-white disabled:opacity-45"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {composerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1E1B4B]/45 backdrop-blur-xs sm:p-4"
          >
            <motion.form
              onSubmit={handlePublishPost}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 pb-8 shadow-2xl border border-[#EDE9FE] space-y-4"
            >
              <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-gray-200 sm:hidden" />
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#1E1B4B]">
                  Share Anonymously
                </h3>
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  aria-label="Close composer"
                  className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#F8F7FF]"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {(['Exams', 'Overthinking', 'Wins', 'Self-Care'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNewCategory(cat)}
                    className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      newCategory === cat
                        ? 'bg-[#7C3AED] text-white'
                        : 'bg-[#EDE9FE] text-[#1E1B4B]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Short headline..."
                className="w-full min-h-[46px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
              />
              <textarea
                rows={4}
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                placeholder="Share what's on your mind..."
                className="w-full resize-none rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 p-4 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={!newTitle.trim() || !newBody.trim()}
                className="w-full min-h-[48px] rounded-full bg-[#7C3AED] py-3 text-sm font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-45"
              >
                Post Anonymously
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
