import React from 'react';
import { ToolAction } from '@/components/ui/tool-actions';
import ConversionSettings from './ConversionSettings';
import ConversionHistory from './ConversionHistory';
import SamplesDialog from './SamplesDialog';

const ControlPanel = ({
  settings,
  onSettingsChange,
  isSettingsOpen,
  setIsSettingsOpen,
  conversionHistory,
  isHistoryOpen,
  setIsHistoryOpen,
  onLoadFromHistory,
  onClearHistory,
  isSamplesOpen,
  setIsSamplesOpen,
  onLoadSample
}) => {
  return (
    <ToolAction>
      <SamplesDialog
        isOpen={isSamplesOpen}
        onOpenChange={setIsSamplesOpen}
        onLoadSample={onLoadSample}
      />

      <ConversionHistory
        conversionHistory={conversionHistory}
        isOpen={isHistoryOpen}
        onOpenChange={setIsHistoryOpen}
        onLoadFromHistory={onLoadFromHistory}
        onClearHistory={onClearHistory}
      />

      <ConversionSettings
        settings={settings}
        onSettingsChange={onSettingsChange}
        isOpen={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
      />
    </ToolAction>
  );
};

export default ControlPanel;
