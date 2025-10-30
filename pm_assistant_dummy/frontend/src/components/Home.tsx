"use client";

import { useState, useEffect } from 'react';

interface Project {
  id: string;
  name: string;
  description: string;
  documents: Document[];
}

interface Document {
  id: string;
  filename: string;
  size: number;
  uploaded_at: string;
}

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [newProjectName, setNewProjectName] = useState('');
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{user: string, bot: string}>>([]);
  const [isLoading, setIsLoading] = useState(false);

  const API_BASE = 'http://localhost:8000';

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/projects`);
      const data = await response.json();
      setProjects(data.projects || []);
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  };

  const createProject = async () => {
    if (!newProjectName.trim()) return;
    
    try {
      const response = await fetch(`${API_BASE}/api/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newProjectName })
      });
      
      if (response.ok) {
        setNewProjectName('');
        loadProjects();
      }
    } catch (error) {
      console.error('Error creating project:', error);
    }
  };

  const uploadFile = async (file: File) => {
    if (!selectedProject) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_BASE}/api/projects/${selectedProject}/upload`, {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        loadProjects();
      }
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  };

  const sendMessage = async () => {
    if (!message.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message, 
          project_id: selectedProject 
        })
      });

      const data = await response.json();
      setChatHistory(prev => [...prev, { user: message, bot: data.message }]);
      setMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
    setIsLoading(false);
  };

  const selectedProjectData = projects.find(p => p.id === selectedProject);

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>PM Assistant Dummy</h1>
      
      {/* Project Management */}
      <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h2>Projects</h2>
        
        <div style={{ marginBottom: '20px' }}>
          <input
            type="text"
            placeholder="New project name"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            style={{ padding: '8px', marginRight: '10px', width: '200px' }}
          />
          <button onClick={createProject} style={{ padding: '8px 16px' }}>
            Create Project
          </button>
        </div>

        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          style={{ padding: '8px', width: '300px', marginBottom: '10px' }}
        >
          <option value="">Select a project...</option>
          {projects.map(project => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>

        {selectedProjectData && (
          <div style={{ marginTop: '10px' }}>
            <h3>{selectedProjectData.name}</h3>
            <p>Documents: {selectedProjectData.documents.length}</p>
          </div>
        )}
      </div>

      {/* File Upload */}
      {selectedProject && (
        <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
          <h2>Upload Document</h2>
          <input
            type="file"
            onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0])}
            style={{ padding: '8px' }}
          />
        </div>
      )}

      {/* Chat Interface */}
      <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h2>Chat with Assistant</h2>
        
        <div style={{ 
          height: '300px', 
          overflowY: 'auto', 
          border: '1px solid #eee', 
          padding: '10px', 
          marginBottom: '10px',
          backgroundColor: '#f9f9f9'
        }}>
          {chatHistory.map((chat, index) => (
            <div key={index} style={{ marginBottom: '15px' }}>
              <div style={{ fontWeight: 'bold', color: '#0066cc' }}>You:</div>
              <div style={{ marginBottom: '5px' }}>{chat.user}</div>
              <div style={{ fontWeight: 'bold', color: '#cc6600' }}>Assistant:</div>
              <div>{chat.bot}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            placeholder="Ask me anything about your projects..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            style={{ flex: 1, padding: '8px' }}
            disabled={isLoading}
          />
          <button 
            onClick={sendMessage} 
            disabled={isLoading}
            style={{ padding: '8px 16px' }}
          >
            {isLoading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>

      {/* Documents List */}
      {selectedProjectData && selectedProjectData.documents.length > 0 && (
        <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
          <h2>Documents</h2>
          <ul>
            {selectedProjectData.documents.map(doc => (
              <li key={doc.id} style={{ marginBottom: '5px' }}>
                {doc.filename} ({Math.round(doc.size / 1024)} KB)
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}