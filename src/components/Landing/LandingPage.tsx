import React, { useRef } from 'react';
import { LandingNavbar } from './LandingNavbar';
import { LandingHero } from './LandingHero';
import { LandingComparison } from './LandingComparison';
import { LandingFeatures } from './LandingFeatures';
import { LandingHowItWorks } from './LandingHowItWorks';
import { LandingFooter } from './LandingFooter';
import { useEditor } from '../../context/EditorContext';

interface LandingPageProps {
  onStartBlankProject: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStartBlankProject }) => {
  const { addImagesFromFiles, addSampleProject } = useEditor();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFilesSelected = (files: File[]) => {
    if (files && files.length > 0) {
      addImagesFromFiles(files);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-[#fbfbfd] dark:bg-[#09090b] text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors duration-200 flex flex-col">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/jpg"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFilesSelected(Array.from(e.target.files));
          }
        }}
      />

      {/* Top Navbar */}
      <LandingNavbar
        onOpenEditor={onStartBlankProject}
        onOpenSample={addSampleProject}
        onUploadClick={handleUploadClick}
      />

      {/* Main Content */}
      <main className="flex-1">
        <LandingHero
          onOpenEditor={onStartBlankProject}
          onOpenSample={addSampleProject}
          onFilesSelected={handleFilesSelected}
        />
        <LandingComparison onOpenEditor={onStartBlankProject} />
        <LandingFeatures />
        <LandingHowItWorks onOpenEditor={onStartBlankProject} />
      </main>

      {/* Footer */}
      <LandingFooter />
    </div>
  );
};
