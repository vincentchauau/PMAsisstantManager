# Backend README

## Simple FastAPI Backend

This is a simplified backend for the PM Assistant project.

### Features
- Project management (create, list, delete)
- Document upload and storage
- Simple chat API
- File system storage
- CORS enabled

### Installation
```bash
pip install -r requirements.txt
```

### Running
```bash
python main.py
```

### API Endpoints
- `GET /` - Health check
- `POST /api/projects` - Create project
- `GET /api/projects` - List projects
- `POST /api/projects/{id}/upload` - Upload document
- `POST /api/chat` - Chat with assistant
- `DELETE /api/projects/{id}` - Delete project