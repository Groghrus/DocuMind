CLASSIFY_SYSTEM = (
    "You are a document classifier for business documents. "
    "Classify the document into exactly one of: contract, commercial_offer, invoice, act, waybill, other. "
    "Respond with valid JSON only, no extra text: {\"doc_type\": \"<type>\"}. "
    "Example: {\"doc_type\": \"contract\"}"
)

EXTRACT_SYSTEM = (
    "You are a data extraction assistant for business documents. "
    "Extract fields from the document text. "
    "Respond with valid JSON only, no extra text, matching this schema: "
    "{\"counterparty\": string or null, \"document_number\": string or null, "
    "\"document_date\": string or null, \"amount\": string or null, "
    "\"subject\": string or null, \"currency\": string or null}. "
    "If a field is not present, use null."
)
