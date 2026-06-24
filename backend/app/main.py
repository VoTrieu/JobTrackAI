from fastapi import FastAPI

app = FastAPI(title="JobTrackAI API")


@app.get("/health")
def health_check():
    return {"status": "ok"}