import { useEffect, useState, JSX } from 'react';
import { FileText, Image, Download, Trash2, Loader } from 'lucide-react';

interface AttachmentFile {
  id: number;
  fileName: string;
  filePath: string;
  fileSize?: number;
  mimeType?: string;
  uploadedBy?: number;
  createdAt?: string | Date;
}

interface FileDisplayProps {
  moduleType: 'incident' | 'risk' | 'action' | 'training' | 'inspection';
  moduleId: number;
  onDelete?: (id: number) => Promise<void>;
}

export default function FileDisplay({ moduleType, moduleId, onDelete }: FileDisplayProps) {
  const [files, setFiles] = useState<AttachmentFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);

  useEffect(() => {
    loadAttachments();
  }, [moduleId]);

  const loadAttachments = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/trpc/attachments.list?input=${JSON.stringify({ moduleType, moduleId })}`
      );
      if (response.ok) {
        const data = await response.json();
        setFiles(data.result?.data || []);
      }
    } catch (error) {
      console.error('Error loading attachments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!onDelete || !confirm('Xác nhận xóa file?')) return;

    setDeleting(id);
    try {
      await onDelete(id);
      setFiles(prev => prev.filter(f => f.id !== id));
    } catch (error) {
      console.error('Error deleting file:', error);
    } finally {
      setDeleting(null);
    }
  };

  const getFileIcon = (mimeType?: string) => {
    if (!mimeType) return <FileText className="w-4 h-4" />;
    if (mimeType.startsWith('image/')) return <Image className="w-4 h-4" />;
    return <FileText className="w-4 h-4" />;
  };

  const getFilePreview = (file: AttachmentFile) => {
    if (!file.mimeType?.startsWith('image/')) return null;
    return (
      <img
        src={file.filePath}
        alt={file.fileName}
        className="max-w-xs max-h-32 rounded border border-gray-200"
      />
    );
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-gray-600">
        <Loader className="w-4 h-4 animate-spin" />
        <span className="text-sm">Đang tải file...</span>
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <p className="text-sm text-gray-500">Chưa có file nào được upload</p>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-gray-700">File đính kèm ({files.length})</p>
      {files.map(file => (
        <div key={file.id} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
          {getFilePreview(file) && (
            <div className="mb-2">{getFilePreview(file)}</div>
          )}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              {getFileIcon(file.mimeType)}
              <div className="min-w-0 flex-1">
                <a
                  href={file.filePath}
                  download={file.fileName}
                  className="text-sm font-medium text-emerald-600 hover:text-emerald-700 truncate block"
                  title={file.fileName}
                >
                  {file.fileName}
                </a>
                {file.fileSize && (
                  <p className="text-xs text-gray-500">
                    {(file.fileSize / 1024).toFixed(2)} KB
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <a
                href={file.filePath}
                download={file.fileName}
                className="p-1 text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
                title="Download"
              >
                <Download className="w-4 h-4" />
              </a>
              {onDelete && (
                <button
                  onClick={() => handleDelete(file.id)}
                  disabled={deleting === file.id}
                  className="p-1 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
