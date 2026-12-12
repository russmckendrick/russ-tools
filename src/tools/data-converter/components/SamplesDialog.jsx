import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Eye } from 'lucide-react';
import { JSON_SAMPLES, YAML_SAMPLES, TOML_SAMPLES, CSV_SAMPLES, XML_SAMPLES } from '../samples';

const SAMPLE_SETS = {
  json: JSON_SAMPLES,
  yaml: YAML_SAMPLES,
  toml: TOML_SAMPLES,
  csv: CSV_SAMPLES,
  xml: XML_SAMPLES,
};

const SamplesDialog = ({ 
  isOpen, 
  onOpenChange, 
  onLoadSample 
}) => {
  const loadSample = (format, key) => {
    const samples = SAMPLE_SETS[format];
    if (!samples) return;

    const sample = samples[key];
    if (sample) {
      onLoadSample(sample.data, format);
      onOpenChange(false);
    }
  };

  const renderSampleButtons = (samples, format) => {
    return Object.entries(samples).map(([key, sample]) => (
      <Button
        key={key}
        variant="outline"
        className="w-full justify-start whitespace-normal h-auto p-3"
        onClick={() => loadSample(format, key)}
      >
        <div className="text-left w-full">
          <div className="font-medium mb-1">{sample.name}</div>
          <div className="text-body-sm text-muted-foreground">{sample.description}</div>
        </div>
      </Button>
    ));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Eye className="h-4 w-4 mr-2" />
          Samples
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Load Sample Data</DialogTitle>
          <DialogDescription>
            Choose from predefined sample data for testing
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="json" className="w-full">
          <TabsList>
            <TabsTrigger value="json">JSON</TabsTrigger>
            <TabsTrigger value="yaml">YAML</TabsTrigger>
            <TabsTrigger value="toml">TOML</TabsTrigger>
            <TabsTrigger value="csv">CSV</TabsTrigger>
            <TabsTrigger value="xml">XML</TabsTrigger>
          </TabsList>
          
          <TabsContent value="json" className="space-y-2 mt-4">
            {renderSampleButtons(JSON_SAMPLES, 'json')}
          </TabsContent>
          
          <TabsContent value="yaml" className="space-y-2 mt-4">
            {renderSampleButtons(YAML_SAMPLES, 'yaml')}
          </TabsContent>
          
          <TabsContent value="toml" className="space-y-2 mt-4">
            {renderSampleButtons(TOML_SAMPLES, 'toml')}
          </TabsContent>

          <TabsContent value="csv" className="space-y-2 mt-4">
            {renderSampleButtons(CSV_SAMPLES, 'csv')}
          </TabsContent>

          <TabsContent value="xml" className="space-y-2 mt-4">
            {renderSampleButtons(XML_SAMPLES, 'xml')}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default SamplesDialog;