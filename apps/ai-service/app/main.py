import logging
from contextlib import asynccontextmanager
from pathlib import Path
from typing import get_args

import joblib
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.schemas import ClassifyRequest, ClassifyResponse, ErrorCode, ErrorDetail, ErrorResponse, Intent


MODEL_PATH = Path(__file__).resolve().parents[1] / "models" / "intent_model.joblib"
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.intent_model = None
    try:
        model = joblib.load(MODEL_PATH)
        if not callable(model.predict_proba) or set(model.classes_) != set(get_args(Intent)):
            raise ValueError("Artefak tidak mendukung empat label intent Agentris")
        app.state.intent_model = model
    except Exception:
        logger.exception("Gagal memuat model intent dari %s", MODEL_PATH)
    yield


app = FastAPI(title="Agentris AI Service", version="0.1.0", lifespan=lifespan)


def error_response(status_code: int, code: ErrorCode, message: str) -> JSONResponse:
    body = ErrorResponse(error=ErrorDetail(code=code, message=message))
    return JSONResponse(status_code=status_code, content=body.model_dump())


@app.exception_handler(RequestValidationError)
async def handle_validation_error(_request: Request, _error: RequestValidationError) -> JSONResponse:
    return error_response(422, "VALIDATION_ERROR", "text wajib diisi (1–500 karakter)")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post(
    "/classify",
    response_model=ClassifyResponse,
    responses={
        422: {"model": ErrorResponse, "description": "Input tidak valid"},
        503: {"model": ErrorResponse, "description": "Model belum tersedia"},
        500: {"model": ErrorResponse, "description": "Prediksi gagal"},
    },
)
def classify(req: ClassifyRequest, request: Request) -> ClassifyResponse | JSONResponse:
    model = getattr(request.app.state, "intent_model", None)
    if model is None:
        return error_response(503, "MODEL_NOT_READY", "Model intent belum siap")

    try:
        probabilities = model.predict_proba([req.text])[0]
        best_index = probabilities.argmax()
        return ClassifyResponse(
            intent=str(model.classes_[best_index]),
            confidence=float(probabilities[best_index]),
        )
    except Exception:
        logger.exception("Gagal memprediksi intent")
        return error_response(500, "INTERNAL_ERROR", "Klasifikasi intent gagal")
