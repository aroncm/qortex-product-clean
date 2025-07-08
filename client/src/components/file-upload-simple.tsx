import { useState } from "react";
import { CloudUpload, X, Video, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface UploadedFile {
  id: string;
  fileName: string;
  fileSize: string;
  duration?: string;
  resolution?: string;
  url?: string;
  uploading?: boolean;
}

interface FileUploadProps {
  campaignId: string;
  uploadedFiles: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
}

export default function FileUploadSimple({ campaignId, uploadedFiles, onFilesChange }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const files = Array.from(e.target.files || []);
    await uploadFiles(files);
  };

  const handleButtonClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    document.getElementById('video-upload')?.click();
  };

  const uploadFiles = async (files: File[]) => {
    const videoFiles = files.filter(file => file.type.startsWith('video/'));
    
    if (uploadedFiles.length + videoFiles.length > 5) {
      toast({
        title: "Upload limit exceeded",
        description: "You can upload a maximum of 5 videos per campaign.",
        variant: "destructive",
      });
      return;
    }
    
    if (videoFiles.length === 0) {
      toast({
        title: "Invalid files",
        description: "Please select video files only.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);

    try {
      for (const file of videoFiles) {
        if (file.size > 500 * 1024 * 1024) {
          toast({
            title: "File too large",
            description: `${file.name} is too large. Maximum size is 500MB.`,
            variant: "destructive",
          });
          continue;
        }

        // Add file to UI immediately
        const tempFile = {
          id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          fileName: file.name,
          fileSize: formatFileSize(file.size),
          uploading: true,
        };
        
        onFilesChange([...uploadedFiles, tempFile]);

        const formData = new FormData();
        formData.append('video', file);

        try {
          // Use fetch directly for file uploads instead of apiRequest
          const response = await fetch(`/api/campaigns/${campaignId}/videos`, {
            method: 'POST',
            body: formData
          });

          if (!response.ok) {
            throw new Error(`Upload failed: ${response.status}`);
          }

          const uploadedFile = await response.json();
          
          // Update with real data
          onFilesChange(prev => prev.map(f => 
            f.id === tempFile.id ? {
              ...uploadedFile,
              uploading: false
            } : f
          ));

          toast({
            title: "Upload successful",
            description: `${file.name} has been uploaded successfully.`,
          });
        } catch (error) {
          console.error('Upload error:', error);
          // Remove failed upload
          onFilesChange(prev => prev.filter(f => f.id !== tempFile.id));
          
          toast({
            title: "Upload failed",
            description: `Failed to upload ${file.name}. Please try again.`,
            variant: "destructive",
          });
        }
      }
    } finally {
      setUploading(false);
    }
  };

  const removeFile = async (fileId: string) => {
    try {
      await apiRequest('DELETE', `/api/creative-assets/${fileId}`);
      onFilesChange(uploadedFiles.filter(file => file.id !== fileId));
      
      toast({
        title: "File removed",
        description: "Video has been removed successfully.",
      });
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: "Error",
        description: "Failed to remove video. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Uploaded Files Section */}
      {uploadedFiles.length > 0 && (
        <div>
          <h4 className="text-lg font-medium mb-4">Uploaded Videos ({uploadedFiles.length})</h4>
          <div className="grid gap-4">
            {uploadedFiles.map((file) => (
              <Card key={file.id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {file.url && !file.uploading ? (
                      <div className="relative">
                        <video 
                          className="w-16 h-12 object-cover rounded border"
                          src={file.url}
                          preload="metadata"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 rounded">
                          <Video className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    ) : (
                      <Video className="w-8 h-8 text-muted-foreground" />
                    )}
                    <div>
                      <p className="font-medium">{file.fileName}</p>
                      <p className="text-sm text-muted-foreground">{file.fileSize}</p>
                      {file.uploading && <p className="text-sm text-blue-600">Uploading...</p>}
                    </div>
                  </div>
                  {!file.uploading && (
                    <div className="flex items-center space-x-2">
                      {file.url && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const video = document.createElement('video');
                            video.src = file.url!;
                            video.controls = true;
                            video.style.width = '100%';
                            video.style.maxWidth = '800px';
                            video.style.height = 'auto';
                            
                            const dialog = document.createElement('div');
                            dialog.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4';
                            dialog.onclick = () => document.body.removeChild(dialog);
                            
                            const container = document.createElement('div');
                            container.className = 'bg-white dark:bg-gray-900 rounded-lg p-4 max-w-4xl w-full';
                            container.onclick = (e) => e.stopPropagation();
                            
                            const title = document.createElement('h3');
                            title.className = 'text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100';
                            title.textContent = file.fileName;
                            
                            const closeBtn = document.createElement('button');
                            closeBtn.innerHTML = '×';
                            closeBtn.className = 'absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl';
                            closeBtn.onclick = () => document.body.removeChild(dialog);
                            
                            container.appendChild(title);
                            container.appendChild(video);
                            container.style.position = 'relative';
                            container.appendChild(closeBtn);
                            dialog.appendChild(container);
                            document.body.appendChild(dialog);
                          }}
                          title="Preview video"
                        >
                          <Play className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(file.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Upload Zone */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
        <CloudUpload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-lg font-medium mb-2">Upload Video Files</p>
        <p className="text-sm text-gray-600 mb-4">
          Select up to {5 - uploadedFiles.length} video files (MP4, MOV, AVI up to 500MB each)
        </p>
        
        <input
          type="file"
          id="video-upload"
          multiple
          accept="video/*"
          className="hidden"
          onChange={handleFileSelect}
          disabled={uploading || uploadedFiles.length >= 5}
        />
        
        <Button
          type="button"
          onClick={handleButtonClick}
          disabled={uploading || uploadedFiles.length >= 5}
          className="mb-2"
        >
          <CloudUpload className="w-4 h-4 mr-2" />
          {uploading ? "Uploading..." : uploadedFiles.length >= 5 ? "Limit Reached" : "Select Videos"}
        </Button>
        
        <p className="text-xs text-gray-500">
          {5 - uploadedFiles.length} uploads remaining
        </p>
      </div>
    </div>
  );
}