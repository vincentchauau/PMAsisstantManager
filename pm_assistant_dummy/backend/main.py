from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import json
import os
import uvicorn
from datetime import datetime
from typing import List, Optional

app = FastAPI(title="PM Assistant Dummy API", version="1.0.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Simple in-memory storage (replace with database in production)
projects = {}
sessions = {}
documents = {}

# Create uploads directory
os.makedirs("uploads", exist_ok=True)

@app.get("/")
async def root():
    return {"message": "PM Assistant Dummy API is running!"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

@app.post("/api/projects")
async def create_project(project_data: dict):
    """Create a new project"""
    project_id = project_data.get("name", "").replace(" ", "_").lower()
    projects[project_id] = {
        "id": project_id,
        "name": project_data.get("name"),
        "description": project_data.get("description", ""),
        "created_at": datetime.now().isoformat(),
        "documents": []
    }
    return {"message": "Project created", "project": projects[project_id]}

@app.get("/api/projects")
async def get_projects():
    """Get all projects"""
    return {"projects": list(projects.values())}

@app.get("/api/projects/{project_id}")
async def get_project(project_id: str):
    """Get a specific project"""
    if project_id not in projects:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"project": projects[project_id]}

@app.post("/api/projects/{project_id}/upload")
async def upload_document(project_id: str, file: UploadFile = File(...)):
    """Upload a document to a project"""
    if project_id not in projects:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Save file
    file_path = f"uploads/{project_id}_{file.filename}"
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    # Store document info
    doc_id = f"{project_id}_{len(projects[project_id]['documents'])}"
    document = {
        "id": doc_id,
        "filename": file.filename,
        "path": file_path,
        "size": len(content),
        "uploaded_at": datetime.now().isoformat()
    }
    
    projects[project_id]["documents"].append(document)
    documents[doc_id] = document
    
    return {"message": "Document uploaded", "document": document}

@app.get("/api/projects/{project_id}/documents")
async def get_documents(project_id: str):
    """Get all documents for a project"""
    if project_id not in projects:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"documents": projects[project_id]["documents"]}

@app.post("/api/chat")
async def chat(request: dict):
    """Simple chat endpoint"""
    message = request.get("message", "")
    project_id = request.get("project_id")
    
    # Simple response logic (replace with AI in production)
    if "hello" in message.lower():
        response = "Hello! I'm your PM Assistant. How can I help you with your project today?"
    elif "documents" in message.lower():
        if project_id and project_id in projects:
            doc_count = len(projects[project_id]["documents"])
            response = f"You have {doc_count} documents in this project."
        else:
            response = "Please select a project to view documents."
    elif "help" in message.lower():
        response = "I can help you manage your projects and documents. Try asking about your documents or uploading new files!"
    else:
        response = f"I received your message: '{message}'. This is a simple demo response. In a full version, I would analyze your documents and provide intelligent responses!"
    
    return {
        "message": response,
        "timestamp": datetime.now().isoformat()
    }

@app.delete("/api/projects/{project_id}")
async def delete_project(project_id: str):
    """Delete a project"""
    if project_id not in projects:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Clean up documents
    for doc in projects[project_id]["documents"]:
        if os.path.exists(doc["path"]):
            os.remove(doc["path"])
        if doc["id"] in documents:
            del documents[doc["id"]]
    
    del projects[project_id]
    return {"message": "Project deleted"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)