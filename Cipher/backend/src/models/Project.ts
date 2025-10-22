import mongoose, { Document, Schema } from 'mongoose';

export interface IFile {
  name: string;
  type: 'file' | 'folder';
  content?: string;
  children?: IFile[];
}

export interface IProject extends Document {
  name: string;
  files: IFile[];
  createdAt: Date;
  updatedAt: Date;
}

const FileSchema: Schema = new Schema<IFile>({
  name: { type: String, required: true },
  type: { type: String, enum: ['file', 'folder'], required: true },
  content: { type: String },
  children: { type: [Schema.Types.Mixed] } // Recursive reference to FileSchema
}, { _id: false });

const ProjectSchema: Schema = new Schema<IProject>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      default: 'Untitled Project'
    },
    files: {
      type: [FileSchema],
      default: [
        {
          name: 'src',
          type: 'folder',
          children: [
            {
              name: 'App.jsx',
              type: 'file',
              content: `import { useState } from 'react'\n\nfunction App() {\n  const [count, setCount] = useState(0)\n\n  return (\n    <div className=\"min-h-screen flex flex-col items-center justify-center bg-gray-50\">\n      <h1 className=\"text-3xl font-bold text-indigo-600 mb-6\">Welcome to CipherStudio</h1>\n      <div className=\"text-center\">\n        <p className=\"mb-4\">Start editing to see some magic happen!</p>\n        <button\n          onClick={() => setCount((count) => count + 1)}\n          className=\"px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors\"\n        >\n          Count is: {count}\n        </button>\n      </div>\n    </div>\n  )\n}\n\nexport default App`
            },
            {
              name: 'index.js',
              type: 'file',
              content: `import React from 'react'\nimport ReactDOM from 'react-dom/client'\nimport App from './App'\nimport './styles.css'\n\nReactDOM.createRoot(document.getElementById('root')).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>\n)`
            },
            {
              name: 'styles.css',
              type: 'file',
              content: `@tailwind base;\n@tailwind components;\n@tailwind utilities;\n\nbody {\n  margin: 0;\n  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',\n    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',\n    sans-serif;\n  -webkit-font-smoothing: antialiased;\n  -moz-osx-font-smoothing: grayscale;\n}\n\ncode {\n  font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',\n    monospace;\n}`
            }
          ]
        },
        {
          name: 'package.json',
          type: 'file',
          content: `{\n  \"name\": \"cipherstudio-project\",\n  \"private\": true,\n  \"version\": \"0.1.0\",\n  \"type\": \"module\",\n  \"main\": \"/src/index.js\",\n  \"scripts\": {\n    \"start\": \"vite\",\n    \"build\": \"vite build\",\n    \"preview\": \"vite preview\"\n  },\n  \"dependencies\": {\n    \"react\": \"^18.2.0\",\n    \"react-dom\": \"^18.2.0\"\n  },\n  \"devDependencies\": {\n    \"@vitejs/plugin-react\": \"^4.2.1\",\n    \"autoprefixer\": \"^10.4.16\",\n    \"postcss\": \"^8.4.31\",\n    \"tailwindcss\": \"^3.4.1\",\n    \"vite\": \"^5.0.0\"\n  }\n}`
        },
        {
          name: 'index.html',
          type: 'file',
          content: `<!DOCTYPE html>\n<html lang=\"en\">\n  <head>\n    <meta charset=\"UTF-8\" />\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n    <title>CipherStudio Project</title>\n  </head>\n  <body>\n    <div id=\"root\"></div>\n    <script type=\"module\" src=\"/src/index.js\"></script>\n  </body>\n</html>`
        }
      ]
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IProject>('Project', ProjectSchema);
