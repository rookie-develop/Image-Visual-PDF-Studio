import React, { useState } from 'react';
import { EditorProvider, useEditor } from './context/EditorContext';
import { Header } from './components/Header';
import { LandingPage } from './components/Landing/LandingPage';
import { PageSidebar } from './components/Sidebar/PageSidebar';
import { CanvasViewport } from './components/Canvas/CanvasViewport';
import { PropertiesPanel } from './components/Properties/PropertiesPanel';
import { ExportModal } from './components/ExportDialog/ExportModal';
import { ClearConfirmationModal } from './components/ClearConfirmationModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { ToastContainer } from './components/ToastContainer';
import { MobileBottomBar } from './components/Mobile/MobileBottomBar';
import { MobilePagesSheet } from './components/Mobile/MobilePagesSheet';
import { MobileAlignSheet } from './components/Mobile/MobileAlignSheet';
import { MobileSizeSheet } from './components/Mobile/MobileSizeSheet';
import { MobilePositionSheet } from './components/Mobile/MobilePositionSheet';
import { MobilePageSetupSheet } from './components/Mobile/MobilePageSetupSheet';
import { MobileMoreSheet } from './components/Mobile/MobileMoreSheet';

const EditorLayout: React.FC = () => {
  const {
    pages,
    addPage,
    isClearConfirmModalOpen,
    setIsClearConfirmModalOpen,
    clearDocument,
  } = useEditor();

  const totalImages = pages.reduce((acc, p) => acc + p.images.length, 0);

  // Mobile Bottom Sheet States
  const [isPagesSheetOpen, setIsPagesSheetOpen] = useState(false);
  const [isAlignSheetOpen, setIsAlignSheetOpen] = useState(false);
  const [isSizeSheetOpen, setIsSizeSheetOpen] = useState(false);
  const [isPositionSheetOpen, setIsPositionSheetOpen] = useState(false);
  const [isPageSetupSheetOpen, setIsPageSetupSheetOpen] = useState(false);
  const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false);

  if (pages.length === 0) {
    return (
      <>
        <LandingPage onStartBlankProject={() => addPage('A4', 'portrait')} />
        <ExportModal />
        <KeyboardShortcutsModal />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#f5f5f7] dark:bg-[#000000] text-[#1d1d1f] dark:text-[#f5f5f7] font-sans">
      {/* Top Navigation Bar */}
      <Header />

      {/* Main Workspace Area */}
      <div className="flex-1 flex overflow-hidden relative pb-[60px] md:pb-0">
        {/* Desktop Left Pages Sidebar */}
        <aside className="hidden md:flex h-full shrink-0 z-10">
          <PageSidebar />
        </aside>

        {/* Center Canvas Viewport */}
        <main className="flex-1 h-full flex flex-col relative overflow-hidden">
          <CanvasViewport />
        </main>

        {/* Desktop Right Properties Sidebar */}
        <aside className="hidden lg:flex h-full shrink-0 z-10">
          <PropertiesPanel />
        </aside>
      </div>

      {/* Mobile-First Fixed Bottom Action Bar */}
      <MobileBottomBar
        onOpenPages={() => setIsPagesSheetOpen(true)}
        onOpenAlign={() => setIsAlignSheetOpen(true)}
        onOpenSize={() => setIsSizeSheetOpen(true)}
        onOpenPosition={() => setIsPositionSheetOpen(true)}
        onOpenPageSetup={() => setIsPageSetupSheetOpen(true)}
        onOpenMore={() => setIsMoreSheetOpen(true)}
      />

      {/* Mobile Bottom Sheets */}
      <MobilePagesSheet
        isOpen={isPagesSheetOpen}
        onClose={() => setIsPagesSheetOpen(false)}
      />
      <MobileAlignSheet
        isOpen={isAlignSheetOpen}
        onClose={() => setIsAlignSheetOpen(false)}
      />
      <MobileSizeSheet
        isOpen={isSizeSheetOpen}
        onClose={() => setIsSizeSheetOpen(false)}
      />
      <MobilePositionSheet
        isOpen={isPositionSheetOpen}
        onClose={() => setIsPositionSheetOpen(false)}
      />
      <MobilePageSetupSheet
        isOpen={isPageSetupSheetOpen}
        onClose={() => setIsPageSetupSheetOpen(false)}
      />
      <MobileMoreSheet
        isOpen={isMoreSheetOpen}
        onClose={() => setIsMoreSheetOpen(false)}
      />

      {/* Global Modals & Notifications */}
      <ClearConfirmationModal
        isOpen={isClearConfirmModalOpen}
        onClose={() => setIsClearConfirmModalOpen(false)}
        onConfirm={clearDocument}
        totalImages={totalImages}
        totalPages={pages.length}
      />
      <ExportModal />
      <KeyboardShortcutsModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <EditorProvider>
      <EditorLayout />
    </EditorProvider>
  );
}
