import React from 'react';
import { DayContent } from '../types';

interface CalendarCellProps {
  dayNumber: number;
  content?: DayContent;
  isRevealing: boolean;
  profileLink: string | null;
  onPostClick: (postIndex: number) => void;
  onDropPost: (fromDay: number, fromIdx: number, toDay: number, toIdx: number) => void;
}

const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const CalendarCell: React.FC<CalendarCellProps> = ({ dayNumber, content, onPostClick }) => {
  const dayName = dayNames[dayNumber - 1];

  if (!content) {
    return (
      <div className="w-[340px] shrink-0 border border-[#222] p-10 opacity-10 flex flex-col justify-center text-center">
        <p className="text-4xl font-black uppercase italic tracking-tighter text-slate-800">SLOT {dayNumber}</p>
        <p className="text-[9px] font-black uppercase tracking-widest mt-2">No Content Synced</p>
      </div>
    );
  }

  return (
    <div className="w-[380px] shrink-0 flex flex-col border border-[#222] bg-[#050505]">
      <div className="p-6 border-b border-[#222] bg-[#0a0a0a] flex justify-between items-end">
        <h2 className="text-2xl font-black uppercase italic tracking-tighter leading-none">{dayName} <span className="text-slate-700 text-sm ml-2">Cycle {dayNumber}</span></h2>
        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mono">{content.date}</span>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6 pb-20">
        {content.posts.map((post, idx) => (
          <div 
            key={post.id}
            onClick={() => onPostClick(idx)}
            className="border border-[#222] p-8 hover:bg-white hover:text-black transition-all cursor-pointer group"
          >
            {idx === 0 && content.imageUrl && (
              <img src={content.imageUrl} className="w-full aspect-square object-cover mb-8 grayscale group-hover:grayscale-0 transition-all border border-[#222]" alt="DNA VISUAL" />
            )}
            <div className="flex justify-between items-center mb-6">
               <span className="text-[8px] font-black uppercase tracking-widest text-slate-600 group-hover:text-black/40">SEQ_{idx + 1}</span>
               {post.isWinner && <span className="text-[8px] font-black uppercase italic text-white group-hover:text-black border border-white group-hover:border-black px-2 py-0.5">LEGEND_DNA</span>}
            </div>
            <p className="text-[13px] leading-relaxed font-medium italic group-hover:font-bold">{post.body}</p>
            <div className="mt-8 pt-6 border-t border-[#222] group-hover:border-black/10">
               <span className="text-[10px] font-black uppercase tracking-widest group-hover:text-indigo-600 transition-colors">{post.callToAction}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CalendarCell;