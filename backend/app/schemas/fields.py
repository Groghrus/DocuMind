from pydantic import BaseModel, Field


class DocumentFields(BaseModel):
    counterparty: str | None = Field(default=None, description="Name of the counterparty / organization")
    document_number: str | None = Field(default=None, description="Document number")
    document_date: str | None = Field(default=None, description="Document date (as in text)")
    amount: str | None = Field(default=None, description="Total amount / sum")
    subject: str | None = Field(default=None, description="Subject / description of the document")
    currency: str | None = Field(default=None, description="Currency if mentioned")
