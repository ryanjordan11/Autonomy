import React, { useRef } from 'react';

interface PhotoUploadProps {
  photo: string | null;
  onUpload: (base64: string) => void;
}

const PhotoUpload: React.FC<PhotoUploadProps> = ({ photo, onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpload(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex items-center gap-3 px-3 py-1.5 bg-slate-800/50 rounded-2xl border border-slate-700 hover:border-slate-600 transition-all group">
      <div 
        className={`w-10 h-10 rounded-lg overflow-hidden border transition-all cursor-pointer relative
          ${photo ? 'border-white/20' : 'border-dashed border-slate-600 bg-slate-900 flex items-center justify-center hover:border-indigo-500'}`}
        onClick={() => fileInputRef.current?.click()}
      >
        {photo ? (
          <>
            <img src={photo} alt="Ref" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-indigo-600/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            </div>
          </>
        ) : (
          <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
        )}
      </div>

      <div className="flex flex-col">
        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none">Your Photo</span>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="text-[10px] font-bold text-slate-300 hover:text-white transition-colors"
        >
          {photo ? 'Update Photo' : 'Upload'}
        </button>
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />
    </div>
  );
};

export default PhotoUpload;