from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from rag import get_answer
import os

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    query: str

@app.get("/")
def read_root():
    return {"message": "Kesavan Portfolio API is running"}

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    try:
        # In a real scenario, we would check for API keys here
        if not os.getenv("OPENAI_API_KEY"):
             # Fallback for demo if no key
             return {"response": "I am currently running in demo mode (No API Key found). Please configure the backend to enable full RAG capabilities."}
             
        response = get_answer(request.query)
        return {"response": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
