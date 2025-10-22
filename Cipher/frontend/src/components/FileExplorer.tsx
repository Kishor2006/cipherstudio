import { useState, useRef } from 'react';
import { FiChevronRight, FiChevronDown, FiFile, FiFolder, FiFolderPlus, FiFilePlus, FiTrash2, FiEdit2, FiImage, FiFileText, FiX } from 'react-icons/fi';
import { SiJavascript, SiTypescript, SiReact, SiHtml5, SiCss3, SiJson } from 'react-icons/si';

type FileType = {
  name: string;
  type: 'file' | 'folder';
  children?: FileType[];
};

type FileExplorerProps = {
  files: FileType[];
  onFileSelect: (path: string) => void;
  onDeleteFile: (path: string, isFolder: boolean) => void;
  onMoveFile?: (fromPath: string, toPath: string) => void;
  onCreateFile?: (folderPath: string, fileName: string, fileType: 'file' | 'folder') => void;
  onRenameFile?: (oldPath: string, newName: string) => void;
  currentPath: string[];
  onPathChange: (path: string[]) => void;
  selectedFile?: string;
};

export function FileExplorer({
  files,
  onFileSelect,
  onDeleteFile,
  onMoveFile,
  onCreateFile,
  onRenameFile,
  currentPath,
  onPathChange,
  selectedFile
}: FileExplorerProps) {
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});
  const [editingFile, setEditingFile] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [dragOverItem, setDragOverItem] = useState<string | null>(null);
  const [creatingInFolder, setCreatingInFolder] = useState<string | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemType, setNewItemType] = useState<'file' | 'folder'>('file');
  const dragCounter = useRef(0);

  const toggleFolder = (folderPath: string) => {
    setExpandedFolders(prev => ({
      ...prev,
      [folderPath]: !prev[folderPath]
    }));
  };

  const handleFileClick = (file: FileType, path: string[]) => {
    if (file.type === 'folder') {
      const folderPath = path.join('/');
      onPathChange(path);
      toggleFolder(folderPath);
    } else {
      onFileSelect([...path, file.name].join('/'));
    }
  };

  const startEditing = (e: React.MouseEvent, filePath: string, fileName: string) => {
    e.stopPropagation();
    setEditingFile(filePath);
    setEditName(fileName);
  };

  const handleEditConfirm = (e: React.KeyboardEvent, filePath: string) => {
    if (e.key === 'Enter' && editName.trim() && editName !== filePath.split('/').pop()) {
      e.stopPropagation();
      if (onRenameFile) {
        onRenameFile(filePath, editName.trim());
      }
      setEditingFile(null);
      setEditName('');
    } else if (e.key === 'Escape') {
      setEditingFile(null);
      setEditName('');
    }
  };

  const handleEditCancel = () => {
    setEditingFile(null);
    setEditName('');
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    const iconProps = { size: 16 };

    switch (extension) {
      case 'js':
        return <SiJavascript className="text-yellow-400" {...iconProps} />;
      case 'jsx':
        return <SiReact className="text-blue-400" {...iconProps} />;
      case 'ts':
        return <SiTypescript className="text-blue-500" {...iconProps} />;
      case 'tsx':
        return <SiReact className="text-blue-500" {...iconProps} />;
      case 'css':
        return <SiCss3 className="text-blue-400" {...iconProps} />;
      case 'scss':
      case 'sass':
        return <SiCss3 className="text-pink-400" {...iconProps} />;
      case 'html':
        return <SiHtml5 className="text-orange-500" {...iconProps} />;
      case 'json':
        return <SiJson className="text-yellow-500" {...iconProps} />;
      case 'png':
      case 'jpg':
      case 'jpeg':
      case 'gif':
      case 'svg':
        return <FiImage className="text-green-400" {...iconProps} />;
      case 'md':
        return <FiFileText className="text-blue-300" {...iconProps} />;
      case 'txt':
        return <FiFileText className="text-gray-400" {...iconProps} />;
      default:
        return <FiFile className="text-gray-400" {...iconProps} />;
    }
  };



  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, filePath: string) => {
    setDraggedItem(filePath);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', filePath);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (e: React.DragEvent, filePath: string) => {
    e.preventDefault();
    dragCounter.current++;
    setDragOverItem(filePath);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setDragOverItem(null);
    }
  };

  const handleDrop = (e: React.DragEvent, targetPath: string) => {
    e.preventDefault();
    dragCounter.current = 0;

    const sourcePath = e.dataTransfer.getData('text/plain');
    if (sourcePath && sourcePath !== targetPath && onMoveFile) {
      onMoveFile(sourcePath, targetPath);
    }

    setDraggedItem(null);
    setDragOverItem(null);
  };

  const handleCreateFile = (folderPath: string, type: 'file' | 'folder') => {
    setCreatingInFolder(folderPath);
    setNewItemType(type);
    setNewItemName('');
  };

  const handleCreateConfirm = (e: React.KeyboardEvent, folderPath: string) => {
    if (e.key === 'Enter' && newItemName.trim() && onCreateFile) {
      onCreateFile(folderPath, newItemName.trim(), newItemType);
      setCreatingInFolder(null);
      setNewItemName('');
    } else if (e.key === 'Escape') {
      setCreatingInFolder(null);
      setNewItemName('');
    }
  };

  const handleCreateCancel = () => {
    setCreatingInFolder(null);
    setNewItemName('');
  };

  const renderFile = (file: FileType, path: string[] = []) => {
    const currentPath = [...path, file.name];
    const fullPath = currentPath.join('/');
    const isExpanded = expandedFolders[fullPath];
    const isFolder = file.type === 'folder';
    const isEditing = editingFile === fullPath;
    const isSelected = selectedFile === fullPath;
    const isDraggedOver = dragOverItem === fullPath;
    const isDragged = draggedItem === fullPath;

    return (
      <div key={fullPath} className="group">
        <div
          className={`flex items-center py-2 px-3 rounded-lg mx-2 cursor-pointer transition-all duration-200 ${isEditing ? 'bg-gray-700/50' : ''
            } ${isSelected ? 'bg-purple-600/30 border-l-2 border-purple-400' : 'hover:bg-gray-700/50'
            } ${isDraggedOver && isFolder ? 'bg-blue-600/30 border border-blue-400' : ''
            } ${isDragged ? 'opacity-50' : ''
            }`}
          onClick={() => handleFileClick(file, path)}
          draggable={!isEditing}
          onDragStart={(e) => handleDragStart(e, fullPath)}
          onDragOver={handleDragOver}
          onDragEnter={(e) => handleDragEnter(e, fullPath)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, fullPath)}
        >
          {isFolder ? (
            <button
              className="mr-2 text-gray-400 hover:text-white transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                toggleFolder(fullPath);
              }}
            >
              {isExpanded ? <FiChevronDown size={16} /> : <FiChevronRight size={16} />}
            </button>
          ) : (
            <span className="w-6 mr-2"></span>
          )}

          <span className="mr-3 flex items-center">
            {isFolder ? (
              <FiFolder className="text-purple-400" size={16} />
            ) : (
              getFileIcon(file.name)
            )}
          </span>

          {isEditing ? (
            <div className="flex-1 flex items-center">
              <input
                type="text"
                className="flex-1 bg-gray-800/50 text-white border-b border-purple-500 outline-none text-sm px-2 py-1 rounded"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => handleEditConfirm(e, fullPath)}
                onClick={(e) => e.stopPropagation()}
                autoFocus
              />
              <div className="flex space-x-1 ml-2">
                <button
                  className="p-1 text-gray-400 hover:text-green-400 hover:bg-green-900/20 rounded transition-all"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (editName.trim() && editName !== file.name && onRenameFile) {
                      onRenameFile(fullPath, editName.trim());
                      setEditingFile(null);
                      setEditName('');
                    }
                  }}
                  title="Confirm Rename"
                >
                  <FiFilePlus size={12} />
                </button>
                <button
                  className="p-1 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded transition-all"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditCancel();
                  }}
                  title="Cancel Rename"
                >
                  <FiX size={12} />
                </button>
              </div>
            </div>
          ) : (
            <span className="flex-1 text-sm text-gray-200 truncate font-medium">{file.name}</span>
          )}

          {!isEditing && (
            <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              {isFolder && (
                <>
                  <button
                    className="p-1 text-gray-400 hover:text-green-400 hover:bg-green-900/20 rounded transition-all"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCreateFile(fullPath, 'file');
                    }}
                    title="New File"
                  >
                    <FiFilePlus size={14} />
                  </button>
                  <button
                    className="p-1 text-gray-400 hover:text-blue-400 hover:bg-blue-900/20 rounded transition-all"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCreateFile(fullPath, 'folder');
                    }}
                    title="New Folder"
                  >
                    <FiFolderPlus size={14} />
                  </button>
                </>
              )}
              <button
                className="p-1 text-gray-400 hover:text-white hover:bg-gray-600 rounded transition-all"
                onClick={(e) => startEditing(e, fullPath, file.name)}
                title="Rename"
              >
                <FiEdit2 size={14} />
              </button>
              <button
                className="p-1 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteFile(fullPath, isFolder);
                }}
                title="Delete"
              >
                <FiTrash2 size={14} />
              </button>
            </div>
          )}
        </div>

        {isFolder && isExpanded && (
          <div className="ml-4 border-l border-gray-700/50">
            {/* Show create new item input if creating in this folder */}
            {creatingInFolder === fullPath && (
              <div className="flex items-center py-2 px-3 rounded-lg mx-2 bg-gray-700/30 border border-purple-500/50">
                <span className="w-6 mr-2"></span>
                <span className="mr-3 flex items-center">
                  {newItemType === 'folder' ? (
                    <FiFolder className="text-purple-400" size={16} />
                  ) : (
                    <FiFile className="text-gray-400" size={16} />
                  )}
                </span>
                <input
                  type="text"
                  className="flex-1 bg-gray-800/50 text-white border-b border-purple-500 outline-none text-sm px-2 py-1 rounded"
                  placeholder={`Enter ${newItemType} name`}
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  onKeyDown={(e) => handleCreateConfirm(e, fullPath)}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                />
                <div className="flex space-x-1 ml-2">
                  <button
                    className="p-1 text-gray-400 hover:text-green-400 hover:bg-green-900/20 rounded transition-all"
                    onClick={() => {
                      if (newItemName.trim() && onCreateFile) {
                        onCreateFile(fullPath, newItemName.trim(), newItemType);
                        setCreatingInFolder(null);
                        setNewItemName('');
                      }
                    }}
                    title="Create"
                  >
                    <FiFilePlus size={12} />
                  </button>
                  <button
                    className="p-1 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded transition-all"
                    onClick={handleCreateCancel}
                    title="Cancel"
                  >
                    <FiX size={12} />
                  </button>
                </div>
              </div>
            )}

            {/* Render existing children */}
            {file.children && file.children.map((child) => renderFile(child, currentPath))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="text-sm h-full flex flex-col">
      {/* File Tree */}
      <div className="flex-1 overflow-y-auto">
        {files.length > 0 ? (
          <div className="py-2">
            {files.map((file) => renderFile(file, []))}
          </div>
        ) : (
          <div className="p-4 text-center text-gray-400">
            <FiFolder className="mx-auto mb-2" size={24} />
            <p className="text-sm">No files in this project</p>
          </div>
        )}
      </div>
    </div>
  );
}
