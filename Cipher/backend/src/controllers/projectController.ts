import { Request, Response } from 'express';
import Project, { IProject, IFile } from '../models/Project';

// Helper function to recursively find a file in the file tree
const findFileInTree = (files: IFile[], path: string[]): IFile | null => {
  if (path.length === 0) return null;
  
  const currentName = path[0];
  const file = files.find(f => f.name === currentName);
  
  if (!file) return null;
  if (path.length === 1) return file;
  
  return file.children ? findFileInTree(file.children, path.slice(1)) : null;
};

// Create a new project
export const createProject = async (req: Request, res: Response) => {
  try {
    const project = new Project({ name: req.body.name || 'Untitled Project' });
    await project.save();
    res.status(201).json(project);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Get project by ID
export const getProject = async (req: Request, res: Response) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Update project (entire structure)
export const updateProject = async (req: Request, res: Response) => {
  try {
    const { name, files } = req.body;
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { name, files },
      { new: true, runValidators: true }
    );
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    res.json(project);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Get file content
export const getFileContent = async (req: Request, res: Response) => {
  try {
    const { filePath } = req.params;
    const pathSegments = filePath.split('/').filter(Boolean);
    
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    const file = findFileInTree(project.files, pathSegments);
    if (!file || file.type !== 'file') {
      return res.status(404).json({ message: 'File not found' });
    }
    
    res.json({ content: file.content || '' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Update file content
export const updateFileContent = async (req: Request, res: Response) => {
  try {
    const { filePath } = req.params;
    const { content } = req.body;
    const pathSegments = filePath.split('/').filter(Boolean);
    
    if (pathSegments.length === 0) {
      return res.status(400).json({ message: 'Invalid file path' });
    }
    
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // Create the update object dynamically based on the path
    const updateQuery: any = {};
    let currentPath = 'files';
    
    // Build the update path for the nested file
    pathSegments.forEach((segment, index) => {
      currentPath += `.$.${index === pathSegments.length - 1 ? 'content' : 'children.$'}`;
    });
    
    updateQuery[currentPath] = content;
    
    // Find and update the specific file
    const result = await Project.updateOne(
      { 
        _id: req.params.projectId,
        'files.name': pathSegments[0] 
      },
      { $set: updateQuery }
    );
    
    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'File not found' });
    }
    
    res.json({ message: 'File updated successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a file or folder
export const deleteFile = async (req: Request, res: Response) => {
  try {
    const { filePath } = req.params;
    const pathSegments = filePath.split('/').filter(Boolean);
    
    if (pathSegments.length === 0) {
      return res.status(400).json({ message: 'Invalid file path' });
    }
    
    // For simplicity, we'll just update the entire project structure
    // In a production app, you'd want to be more efficient with updates
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // Helper function to recursively remove a file/folder
    const removeFromTree = (files: IFile[], path: string[]): IFile[] => {
      if (path.length === 1) {
        return files.filter(f => f.name !== path[0]);
      }
      
      return files.map(file => {
        if (file.name === path[0] && file.children) {
          return {
            ...file,
            children: removeFromTree(file.children, path.slice(1))
          };
        }
        return file;
      });
    };
    
    project.files = removeFromTree(project.files, pathSegments);
    await project.save();
    
    res.json({ message: 'File deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
