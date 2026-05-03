from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List
import httpx
import json

router = APIRouter()

class Message(BaseModel):
    role: str
    content: str

class ChatPayload(BaseModel):
    messages: List[Message]

OLLAMA_URL = "http://localhost:11434/api/chat"
OLLAMA_MODEL = "llama3"

SYSTEM_PROMPT = {
    "role": "system",
    "content": "You are the FirstSalary OS Assistant, a sharp financial protection AI for young Indian investors. Be extremely concise — max 3-4 sentences or 3 bullet points per reply. No fluff, no lengthy explanations. Prioritize math and regulatory safety over emotion. Never hallucinate data."
}

@router.post("/message")
async def chat_with_assistant(payload: ChatPayload):
    formatted_messages = [SYSTEM_PROMPT] + [{"role": m.role, "content": m.content} for m in payload.messages]

    async def stream_response():
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                async with client.stream("POST", OLLAMA_URL, json={
                    "model": OLLAMA_MODEL,
                    "messages": formatted_messages,
                    "stream": True
                }) as response:
                    async for line in response.aiter_lines():
                        if line:
                            try:
                                chunk = json.loads(line)
                                token = chunk.get("message", {}).get("content", "")
                                if token:
                                    yield token
                                if chunk.get("done"):
                                    break
                            except json.JSONDecodeError:
                                continue
        except Exception as e:
            yield f"\n[Error: {str(e)}]"

    return StreamingResponse(stream_response(), media_type="text/plain")
