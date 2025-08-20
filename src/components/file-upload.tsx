'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

interface FileUploadProps {
  onFileRead: (content: string, name: string) => void;
  disabled?: boolean;
  fileName: string | null;
}

export function FileUpload({ onFileRead, disabled, fileName }: FileUploadProps) {
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setError(null);
    if (rejectedFiles && rejectedFiles.length > 0) {
        setError('File is too large (max 2GB) or invalid type.');
        return;
    }
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        onFileRead(content, file.name);
      };
      reader.onerror = () => {
        setError('Failed to read file.');
      };
      reader.readAsText(file);
    }
  }, [onFileRead]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    multiple: false,
    maxSize: 2147483648, // 2GB
    noClick: !!fileName,
    noKeyboard: true,
    disabled: disabled,
  });

  const handleRemoveFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileRead('', '');
    setError(null);
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
        "border-input hover:border-primary/50",
        isDragActive && "border-primary bg-accent",
        disabled && "opacity-50 cursor-not-allowed",
        fileName && "cursor-default",
        error && "border-destructive"
      )}
    >
      <input {...getInputProps()} />
      {fileName ? (
        <div className="flex items-center justify-center flex-col">
            <FileText className="h-10 w-10 text-primary" />
            <p className="mt-2 text-sm font-medium text-foreground truncate max-w-full">{fileName}</p>
            <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-2 text-destructive hover:text-destructive"
                onClick={handleRemoveFile}
                disabled={disabled}
            >
                <X className="mr-2 h-4 w-4" /> Remove
            </Button>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center" onClick={!fileName ? open : undefined}>
            <UploadCloud className="h-10 w-10 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              {isDragActive ? 'Drop the file here ...' : 'Drag & drop a file here, or click to select'}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Max 2GB</p>
        </div>
      )}
       {error && <p className="text-xs text-destructive mt-2">{error}</p>}
    </div>
  );
}
