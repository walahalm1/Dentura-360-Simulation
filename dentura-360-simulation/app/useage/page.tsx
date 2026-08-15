// app/component-usage/page.tsx

import fs from 'fs';
import path from 'path';

// --- Type Definition for our analysis data ---
interface ComponentAnalysis {
  name: string;
  path: string;
  importers: string[];
}

// --- The Main Page Component (React Server Component) ---
// The logic to read files runs on the server, not in the browser.
export default async function ComponentUsagePage() {
  let analysis: ComponentAnalysis[] = [];
  let error: string | null = null;

  try {
    // --- CONFIGURATION ---
    // Adjust these paths if your project structure is different (e.g., using a 'src' directory).
    const componentsDir = path.join(process.cwd(), 'components'); // Example: 'src/components'
    const searchDirs = [
      path.join(process.cwd(), 'app'),
      path.join(process.cwd(), 'components'),
      // Add other directories to search here, e.g., 'lib', 'hooks'
      // path.join(process.cwd(), 'src/lib'),
    ];
    const fileExtensions = ['.ts', '.tsx', '.js', '.jsx'];

    // Check if the components directory exists
    if (!fs.existsSync(componentsDir)) {
      throw new Error(
        `The components directory was not found at: ${componentsDir}. Please check the 'componentsDir' path in your component-usage page.`
      );
    }

    // --- 1. Find all exported components in the `components` directory ---
    const componentFiles = fs.readdirSync(componentsDir).filter(file =>
      fileExtensions.includes(path.extname(file))
    );

    const exportedComponents: { name: string; path: string; fullPath: string }[] = [];
    for (const file of componentFiles) {
      const filePath = path.join(componentsDir, file);
      const fileContent = fs.readFileSync(filePath, 'utf8');

      // Regex to find named and default exports, e.g., "export const MyComponent", "export default function MyComponent"
      const exportRegex = /export\s+(?:(?:default\s+)?(?:function|const|class)\s+)?(\w+)/g;
      let match;
      while ((match = exportRegex.exec(fileContent)) !== null) {
        // We only care about the captured group which is the component name
        const componentName = match[1];
        if (componentName) {
            exportedComponents.push({
              name: componentName,
              path: path.relative(process.cwd(), filePath), // Relative path for display
              fullPath: filePath,
            });
        }
      }
    }

    // --- 2. Find all files that import these components ---
    const allProjectFiles: string[] = [];
    
    // Helper function to recursively get all files
    const getAllFiles = (dirPath: string, fileArray: string[]): string[] => {
      if (!fs.existsSync(dirPath)) return fileArray;
      const files = fs.readdirSync(dirPath);

      files.forEach(file => {
        const fullPath = path.join(dirPath, file);
        if (fs.statSync(fullPath).isDirectory()) {
          // Exclude node_modules and .next directories
          if (file !== 'node_modules' && file !== '.next') {
            getAllFiles(fullPath, fileArray);
          }
        } else if (fileExtensions.includes(path.extname(file))) {
          fileArray.push(fullPath);
        }
      });
      return fileArray;
    };

    searchDirs.forEach(dir => getAllFiles(dir, allProjectFiles));

    // --- 3. Build the final analysis data structure ---
    analysis = exportedComponents.map(component => {
      const importers: string[] = [];
      for (const projectFile of allProjectFiles) {
        if (projectFile === component.fullPath) continue; // A component can't import itself

        const fileContent = fs.readFileSync(projectFile, 'utf8');
        
        // Regex to find an import statement containing the component name.
        // \b is a word boundary to avoid matching "MyButton" when searching for "Button".
        const importRegex = new RegExp(`import[\\s\\{].*\\b${component.name}\\b.*from\\s+['"].*['"]`, 'g');

        if (importRegex.test(fileContent)) {
          importers.push(path.relative(process.cwd(), projectFile));
        }
      }
      return { name: component.name, path: component.path, importers };
    });

  } catch (err: any) {
    console.error("Error during component analysis:", err);
    error = err.message || "An unexpected error occurred. Check the server console.";
  }

  // --- JSX to render the results ---
  return (
    <div style={styles.container}>
      <h1 style={styles.mainTitle}>Component Usage Analysis</h1>

      {error ? (
        <div style={styles.error}>{error}</div>
      ) : (
        <>
          <p style={styles.description}>
            This page lists all exported components and shows every file that imports them.
          </p>

          {analysis.length === 0 ? (
            <p>No components found in the specified directory.</p>
          ) : (
            analysis.map((component) => (
              <div key={component.name} style={styles.componentSection}>
                <h2 style={styles.componentName}>{component.name}</h2>
                <p style={styles.filePath}>
                  <strong>Defined in:</strong> <code>{component.path}</code>
                </p>

                {component.importers.length > 0 ? (
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>File Importing This Component</th>
                        <th style={styles.th}>Full Path</th>
                      </tr>
                    </thead>
                    <tbody>
                      {component.importers.map((importerPath, index) => (
                        <tr key={index}>
                          <td style={styles.td}>{path.basename(importerPath)}</td>
                          <td style={styles.td}><code>{importerPath}</code></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={styles.noImports}>This component is not imported anywhere.</p>
                )}
              </div>
            ))
          )}
        </>
      )}
    </div>
  );
}

// --- Basic Styling ---
// For a real app, consider using CSS Modules or a CSS-in-JS library.
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    maxWidth: '960px',
    margin: '0 auto',
    padding: '2rem',
    color: '#333',
  },
  mainTitle: {
    fontSize: '2.5rem',
    borderBottom: '2px solid #eee',
    paddingBottom: '0.5rem',
  },
  description: {
    fontSize: '1.1rem',
    color: '#555',
    marginBottom: '2rem',
  },
  componentSection: {
    marginBottom: '3rem',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    backgroundColor: '#fff',
  },
  componentName: {
    fontSize: '1.8rem',
    color: '#0070f3',
    margin: '0 0 0.5rem 0',
  },
  filePath: {
    margin: '0 0 1rem 0',
    color: '#666',
    fontSize: '0.9rem',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '1rem',
  },
  th: {
    textAlign: 'left',
    padding: '0.75rem',
    backgroundColor: '#f9f9f9',
    borderBottom: '2px solid #eee',
    fontWeight: '600',
  },
  td: {
    textAlign: 'left',
    padding: '0.75rem',
    borderBottom: '1px solid #eee',
    wordBreak: 'break-all',
  },
  noImports: {
    fontStyle: 'italic',
    color: '#888',
    backgroundColor: '#fafafa',
    padding: '1rem',
    borderRadius: '4px',
  },
  error: {
    color: 'hsl(0, 100%, 40%)',
    backgroundColor: 'hsl(0, 100%, 95%)',
    padding: '1rem',
    borderRadius: '8px',
    border: '1px solid hsl(0, 100%, 80%)',
    whiteSpace: 'pre-wrap',
  }
};