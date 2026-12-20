import React, { useState } from 'react';
import { FacebookPost } from '../types';
import { refinePostText } from '../services/geminiService';

interface PostEditorProps {
  post: FacebookPost;
  imageUrl?: string;
  profileLink: string | null;
  onUpdatePost: (updatedPost: FacebookPost) => void;
  onClose: () => void;
}

const PostEditor: React.FC<PostEditorProps> = ({ post, imageUrl, onUpdatePost, onClose }) => {
  const [isRefining, setIsRefining] = useState(false);

  const handleRefine = async () => {
    const promptText = prompt("REFINE INSTRUCTIONS:");
    if (!promptText) return;
    setIsRefining(true);
    const newBody = await refinePostText(post.body, promptText);
    onUpdatePost({ ...post, body: newBody });
    setIsRefining(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(post.body);
    alert("DATA COPIED TO CLIPBOARD.");
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/95" onClick={onClose}></div>
      <div className="relative w-full max-w-2xl bg-[#0a0a0a] border border-[#222] shadow-2xl flex flex-col h-[80vh]">
        <header className="p-8 border-b border-[#222] flex justify-between items-center">
          <h2 className="text-xl font-black italic uppercase tracking-tighter">Content Refinement Slot</h2>
          <button onClick={onClose} className="text-slate-600 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-12 space-y-12 custom-scrollbar">
           <div className="space-y-4">
              <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest mono">Current Payload</p>
              <p className="text-2xl font-medium italic text-slate-200 leading-relaxed whitespace-pre-wrap">{post.body}</p>
           </div>
           {imageUrl && (
             <div className="space-y-4">
                <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest mono">Media Asset</p>
                <img src={imageUrl} className="w-full border border-[#222]" alt="Visual" />
             </div>
           )}
        </div>

        <div className="flex border-t border-[#222]">
           <button onClick={handleRefine} disabled={isRefining} className="flex-1 py-10 text-[11px] font-black uppercase tracking-[0.3em] text-slate-500 border-r border-[#222] hover:bg-white hover:text-black transition-all">
             {isRefining ? 'Synthesizing...' : 'Neural Refine'}
           </button>
           <button onClick={handleCopy} className="flex-1 py-10 text-[11px] font-black uppercase tracking-[0.3em] text-white hover:bg-white hover:text-black transition-all">
             Copy RAW Data
           </button>
        </div>
      </div>
    </div>
  );
};

export default PostEditor;