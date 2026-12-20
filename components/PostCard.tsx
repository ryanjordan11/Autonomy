
import React from 'react';
import { FacebookPost } from '../types';

interface PostCardProps {
  post: FacebookPost;
  index: number;
}

const PostCard: React.FC<PostCardProps> = ({ post, index }) => {
  return (
    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow group">
      <div className="flex items-center gap-2 mb-3">
        <span className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 text-[10px] flex items-center justify-center font-bold">
          {index + 1}
        </span>
        <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Facebook Post</span>
      </div>
      
      <div className="space-y-3">
        <h4 className="text-sm font-bold text-slate-800 leading-tight line-clamp-2 group-hover:text-blue-600 transition-colors">
          {post.hook}
        </h4>
        <p className="text-xs text-slate-600 leading-relaxed line-clamp-4">
          {post.body}
        </p>
        <div className="pt-2 border-t border-slate-50 flex items-center justify-between">
          <span className="text-[10px] font-semibold text-blue-500 uppercase">{post.callToAction}</span>
          <button className="text-slate-400 hover:text-blue-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
