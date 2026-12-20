
import React from 'react';
import { DayContent } from '../types';
import PostCard from './PostCard';

interface DayCardProps {
  day: DayContent;
  isGenerating?: boolean;
}

const DayCard: React.FC<DayCardProps> = ({ day, isGenerating }) => {
  return (
    <div className={`rounded-2xl overflow-hidden glass-panel border border-slate-200 transition-all ${isGenerating ? 'opacity-60 grayscale' : 'opacity-100'}`}>
      <div className="relative aspect-[16/9] bg-slate-200">
        {day.imageUrl ? (
          <img src={day.imageUrl} alt={`Day ${day.dayNumber}`} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center space-y-2 text-slate-400">
            {isGenerating ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            ) : (
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            )}
            <span className="text-xs font-medium uppercase tracking-widest">Image Pending</span>
          </div>
        )}
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold text-slate-800 shadow-sm border border-slate-200 uppercase tracking-widest">
          Day {day.dayNumber} • {day.date}
        </div>
      </div>

      <div className="p-4 bg-slate-50/50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Viral Content Suite</h3>
          <div className="flex gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 gap-3">
          {day.posts.map((post, idx) => (
            <PostCard key={post.id} post={post} index={idx} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default DayCard;
