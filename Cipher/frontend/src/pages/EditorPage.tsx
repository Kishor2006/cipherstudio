import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FiSave, FiFilePlus, FiX } from 'react-icons/fi';
import { SandpackProvider, SandpackLayout, SandpackCodeEditor, SandpackPreview } from '@codesandbox/sandpack-react';
import { FileExplorer } from '../components/FileExplorer';

type FileType = {
  name: string;
  type: 'file' | 'folder';
  content?: string;
  children?: FileType[];
};

type ProjectType = {
  files: FileType[];
  currentFile?: string;
};

export default function EditorPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [project, setProject] = useState<ProjectType>({
    files: [
      {
        name: 'src',
        type: 'folder',
        children: [
          {
            name: 'App.jsx',
            type: 'file',
            content: `import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <h1 className="text-3xl font-bold text-indigo-600 mb-6">Welcome to CipherStudio</h1>
      <div className="text-center">
        <p className="mb-4">Start editing to see some magic happen!</p>
        <button
          onClick={() => setCount((count) => count + 1)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Count is: {count}
        </button>
      </div>
    </div>
  )
}

export default App`
          },
          {
            name: 'index.js',
            type: 'file',
            content: `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)`
          },
          {
            name: 'styles.css',
            type: 'file',
            content: `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

code {
  font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
    monospace;
}`
          }
        ]
      },
      {
        name: 'package.json',
        type: 'file',
        content: `{
  "name": "cipherstudio-project",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "main": "/src/index.js",
  "scripts": {
    "start": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.31",
    "tailwindcss": "^3.4.1",
    "vite": "^5.0.0"
  }
}`
      },
      {
        name: 'index.html',
        type: 'file',
        content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>CipherStudio Project</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/index.js"></script>
  </body>
</html>`
      }
    ]
  });

  const [currentFile, setCurrentFile] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showNewFileModal, setShowNewFileModal] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileType, setNewFileType] = useState<'file' | 'folder'>('file');
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Convert our file structure to Sandpack format
  const getFiles = () => {
    const files: Record<string, { code: string }> = {};

    const processFiles = (items: FileType[], path = '') => {
      items.forEach(item => {
        const fullPath = path ? `${path}/${item.name}` : item.name;
        if (item.type === 'file' && item.content) {
          files[`/${fullPath}`] = { code: item.content };
        } else if (item.type === 'folder' && item.children) {
          processFiles(item.children, fullPath);
        }
      });
    };

    processFiles(project.files);
    return files;
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Save to localStorage for persistence
      localStorage.setItem(`project-${projectId}`, JSON.stringify(project));
      setLastSaved(new Date());
      console.log('Project saved:', project);
      // Show success toast
    } catch (error) {
      console.error('Error saving project:', error);
      // Show error toast
    } finally {
      setIsSaving(false);
    }
  };

  const handleMoveFile = (fromPath: string, toPath: string) => {
    // Find the file/folder being moved
    const findAndRemoveFile = (items: FileType[], targetPath: string): [FileType[], FileType | null] => {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const itemPath = currentPath.length ? `${currentPath.join('/')}/${item.name}` : item.name;

        if (itemPath === targetPath) {
          const newItems = [...items];
          const removedItem = newItems.splice(i, 1)[0];
          return [newItems, removedItem];
        }

        if (item.type === 'folder' && item.children) {
          const [newChildren, removedItem] = findAndRemoveFile(item.children, targetPath);
          if (removedItem) {
            return [items.map(it => it === item ? { ...it, children: newChildren } : it), removedItem];
          }
        }
      }
      return [items, null];
    };

    // Add file to target location
    const addFileToPath = (items: FileType[], targetPath: string, fileToAdd: FileType): FileType[] => {
      return items.map(item => {
        const itemPath = currentPath.length ? `${currentPath.join('/')}/${item.name}` : item.name;

        if (itemPath === targetPath && item.type === 'folder') {
          return {
            ...item,
            children: [...(item.children || []), fileToAdd]
          };
        }

        if (item.type === 'folder' && item.children) {
          return {
            ...item,
            children: addFileToPath(item.children, targetPath, fileToAdd)
          };
        }

        return item;
      });
    };

    const [newFiles, movedFile] = findAndRemoveFile(project.files, fromPath);
    if (movedFile) {
      const updatedFiles = addFileToPath(newFiles, toPath, movedFile);
      setProject(prev => ({ ...prev, files: updatedFiles }));
    }
  };

  const handleCreateFileInFolder = (folderPath: string, fileName: string, fileType: 'file' | 'folder') => {
    const newItem: FileType = {
      name: fileName,
      type: fileType,
      ...(fileType === 'file' ? { content: '' } : { children: [] })
    };

    const addFileToFolder = (items: FileType[], targetPath: string): FileType[] => {
      return items.map(item => {
        const itemPath = currentPath.length ? `${currentPath.join('/')}/${item.name}` : item.name;

        if (itemPath === targetPath && item.type === 'folder') {
          return {
            ...item,
            children: [...(item.children || []), newItem]
          };
        }

        if (item.type === 'folder' && item.children) {
          return {
            ...item,
            children: addFileToFolder(item.children, targetPath)
          };
        }

        return item;
      });
    };

    // If creating in root
    if (folderPath === '' || folderPath === '/') {
      setProject(prev => ({
        ...prev,
        files: [...prev.files, newItem]
      }));
    } else {
      setProject(prev => ({
        ...prev,
        files: addFileToFolder(prev.files, folderPath)
      }));
    }
  };

  const handleRenameFile = (oldPath: string, newName: string) => {
    const renameInFiles = (items: FileType[], targetPath: string): FileType[] => {
      return items.map(item => {
        const itemPath = currentPath.length ? `${currentPath.join('/')}/${item.name}` : item.name;

        if (itemPath === targetPath) {
          return { ...item, name: newName };
        }

        if (item.type === 'folder' && item.children) {
          return {
            ...item,
            children: renameInFiles(item.children, targetPath)
          };
        }

        return item;
      });
    };

    setProject(prev => ({
      ...prev,
      files: renameInFiles(prev.files, oldPath)
    }));

    // Update current file path if the renamed file is currently open
    if (currentFile === oldPath) {
      const pathParts = oldPath.split('/');
      pathParts[pathParts.length - 1] = newName;
      setCurrentFile(pathParts.join('/'));
    }
  };

  const handleFileSelect = (filePath: string) => {
    setCurrentFile(filePath);
  };



  const handleNewFile = () => {
    if (!newFileName.trim()) return;

    const newItem: FileType = {
      name: newFileName,
      type: newFileType,
      ...(newFileType === 'file' ? { content: '' } : { children: [] })
    };

    const addFileToPath = (items: FileType[], path: string[] = []): FileType[] => {
      if (path.length === 0) {
        return [...items, newItem];
      }

      return items.map(item => {
        if (item.name === path[0] && item.type === 'folder') {
          return {
            ...item,
            children: addFileToPath(item.children || [], path.slice(1))
          };
        }
        return item;
      });
    };

    setProject(prev => ({
      ...prev,
      files: addFileToPath(project.files, currentPath)
    }));

    setNewFileName('');
    setShowNewFileModal(false);
  };

  const handleDeleteFile = (filePath: string, isFolder: boolean) => {
    if (!window.confirm(`Are you sure you want to delete ${isFolder ? 'folder' : 'file'} ${filePath}?`)) {
      return;
    }

    const removeFile = (items: FileType[], targetPath: string): FileType[] => {
      return items.reduce<FileType[]>((acc, item) => {
        const fullPath = currentPath.length
          ? `${currentPath.join('/')}/${item.name}`
          : item.name;

        if (fullPath === filePath) {
          return acc; // Skip this item (effectively deleting it)
        }

        const newItem = { ...item };
        if (item.type === 'folder' && item.children) {
          newItem.children = removeFile(item.children, targetPath);
        }

        return [...acc, newItem];
      }, []);
    };

    setProject(prev => ({
      ...prev,
      files: removeFile(project.files, filePath)
    }));

    if (currentFile === filePath) {
      setCurrentFile(null);
    }
  };

  // Set up initial file structure when component mounts
  useEffect(() => {
    const loadProject = async () => {
      setIsLoading(true);
      try {
        // Try to load from localStorage first
        const savedProject = localStorage.getItem(`project-${projectId}`);
        if (savedProject) {
          const projectData = JSON.parse(savedProject);
          setProject(projectData);
          console.log('Loaded project from localStorage:', projectId);
        } else {
          console.log('Using default project structure:', projectId);
        }
      } catch (error) {
        console.error('Error loading project:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadProject();
  }, [projectId]);

  // Auto-save functionality
  useEffect(() => {
    const autoSaveInterval = setInterval(() => {
      if (project.files.length > 0) {
        handleSave();
      }
    }, 30000); // Auto-save every 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [project, projectId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Top Bar */}
      <header className="bg-white shadow-sm py-2 px-4 flex items-center justify-between">
        <div className="flex items-center">
          <h1 className="text-xl font-semibold text-gray-800">CipherStudio</h1>
          <span className="ml-4 text-sm text-gray-500">
            Project: {projectId}
          </span>
        </div>
        <div className="flex items-center space-x-3">
          {lastSaved && (
            <span className="text-xs text-gray-500">
              Last saved: {lastSaved.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={() => setShowNewFileModal(true)}
            className="flex items-center px-3 py-1.5 text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors"
          >
            <FiFilePlus className="mr-1.5" /> New File
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`flex items-center px-3 py-1.5 text-sm text-white rounded-md transition-colors ${isSaving ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'
              }`}
          >
            <FiSave className="mr-1.5" />
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* File Explorer */}
        <div className="w-64 bg-gray-800 text-white flex flex-col">
          <div className="p-3 border-b border-gray-700">
            <h2 className="font-medium text-sm text-gray-300 uppercase tracking-wider mb-3">
              Explorer
            </h2>
          </div>
          <div className="flex-1 overflow-hidden">
            <FileExplorer
              files={project.files}
              onFileSelect={handleFileSelect}
              onDeleteFile={handleDeleteFile}
              onMoveFile={handleMoveFile}
              onCreateFile={handleCreateFileInFolder}
              onRenameFile={handleRenameFile}
              currentPath={currentPath}
              onPathChange={setCurrentPath}
              selectedFile={currentFile || undefined}
            />
          </div>
        </div>

        {/* Editor and Preview */}
        <div className="flex-1 flex flex-col">
          <SandpackProvider
            template="react"
            customSetup={{
              dependencies: {
                react: '^18.2.0',
                'react-dom': '^18.2.0',
                'react-scripts': '^5.0.1',
                'tailwindcss': '^3.4.1',
                'autoprefixer': '^10.4.16',
                'postcss': '^8.4.31'
              },
              entry: '/src/index.js'
            }}
            files={getFiles()}
            options={{
              visibleFiles: currentFile ? [currentFile] : [],
              activeFile: currentFile || undefined,
              externalResources: [
                'https://cdn.tailwindcss.com'
              ]
            }}
          >
            <SandpackLayout className="flex-1 overflow-hidden">
              <div className="flex-1 flex flex-col h-full">
                <SandpackCodeEditor
                  showTabs={true}
                  showLineNumbers={true}
                  showInlineErrors={true}
                  wrapContent={true}
                  className="h-full"
                />
              </div>
              <div className="flex-1 h-full border-l border-gray-200">
                <SandpackPreview
                  showOpenInCodeSandbox={false}
                  showRefreshButton={true}
                  className="h-full"
                />
              </div>
            </SandpackLayout>
          </SandpackProvider>
        </div>
      </div>

      {/* New File Modal */}
      {showNewFileModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Create New</h3>
              <button
                onClick={() => setShowNewFileModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiX size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type
                </label>
                <div className="flex space-x-4">
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      className="form-radio text-indigo-600"
                      checked={newFileType === 'file'}
                      onChange={() => setNewFileType('file')}
                    />
                    <span className="ml-2">File</span>
                  </label>
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      className="form-radio text-indigo-600"
                      checked={newFileType === 'folder'}
                      onChange={() => setNewFileType('folder')}
                    />
                    <span className="ml-2">Folder</span>
                  </label>
                </div>
              </div>
              <div>
                <label htmlFor="filename" className="block text-sm font-medium text-gray-700 mb-1">
                  {newFileType === 'file' ? 'File' : 'Folder'} Name
                </label>
                <input
                  type="text"
                  id="filename"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder={`Enter ${newFileType} name`}
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewFileModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleNewFile}
                  disabled={!newFileName.trim()}
                  className={`px-4 py-2 text-sm font-medium text-white rounded-md ${newFileName.trim()
                    ? 'bg-indigo-600 hover:bg-indigo-700'
                    : 'bg-indigo-300 cursor-not-allowed'
                    }`}
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
