from typing import Literal

from pydantic import BaseModel, Field, field_validator


Intent = Literal["pemasukan", "pengeluaran", "rekap", "di_luar_konteks"]
ErrorCode = Literal["VALIDATION_ERROR", "MODEL_NOT_READY", "INTERNAL_ERROR"]


class ClassifyRequest(BaseModel):
    text: str = Field(..., strict=True, min_length=1, max_length=500)

    @field_validator("text")
    @classmethod
    def validate_nonblank(cls, text: str) -> str:
        if not text.strip():
            raise ValueError("text wajib berisi karakter selain spasi")
        return text


class ClassifyResponse(BaseModel):
    intent: Intent
    confidence: float = Field(ge=0.0, le=1.0)
    perlu_konfirmasi: bool = False


class ErrorDetail(BaseModel):
    code: ErrorCode
    message: str


class ErrorResponse(BaseModel):
    error: ErrorDetail