# ========= Applicable for the high configuration server ========
# import time
# from decouple import config
# from google import genai
# from loans.models import LoanProduct

# CANDIDATE_MODELS = [
#     'gemini-3.8-flash',
#     'gemini-3.1-pro-preview',
# ]


# def _fallback_recommendation() -> str:
#     return (
#         "AI Advisory (Fallback): Based on your profile, we recommend exploring our "
#         "Personal Loan (9.5% APR) for flexible tenures up to 60 months. Required documents: "
#         "National ID (NID), last 6 months bank statement, and salary certificate."
#     )


# def generate_ai_response(prompt_text: str) -> str:
#     api_key = config('GEMINI_API_KEY', default='').strip()
#     if not api_key or api_key == 'your_gemini_api_key_here':
#         return _fallback_recommendation()

#     client = genai.Client(api_key=api_key)
#     for model_name in CANDIDATE_MODELS:
#         for attempt in range(2):
#             try:
#                 response = client.models.generate_content(
#                     model=model_name,
#                     contents=prompt_text,
#                 )
#                 if response.text:
#                     return response.text
#             except Exception as exc:
#                 err_msg = str(exc)
#                 print(f"Gemini API error ({model_name}, attempt {attempt + 1}): {err_msg}")
#                 if '503' in err_msg and attempt == 0:
#                     time.sleep(1.5)
#                     continue
#                 break

#     return _fallback_recommendation()


# def get_loan_recommendation(user, goal: str, desired_amount: float, tenure_months: int) -> tuple[str, str]:
#     products = LoanProduct.objects.filter(status=LoanProduct.Status.ACTIVE)
#     catalog = "\n".join(
#         [
#             f"- {p.name}: {p.interest_rate}% interest, max ৳{p.max_amount}, "
#             f"max {p.max_tenure_months} months. Eligibility: {p.eligibility}"
#             for p in products
#         ]
#     ) or "Standard Personal Loan (9.5%), Education Loan (7.0%), SME Business Loan (10.5%)"

#     income = getattr(getattr(user, 'profile', None), 'monthly_income', 'Not provided')
#     prompt = (
#         f"You are SmartBank AI, a professional banking & loan advisor.\n"
#         f"Customer Monthly Income: ৳{income}\n"
#         f"Loan Goal: {goal}\n"
#         f"Requested Amount: ৳{desired_amount}\n"
#         f"Preferred Tenure: {tenure_months} months\n\n"
#         f"Available Bank Loan Products:\n{catalog}\n\n"
#         f"Provide: 1) Best matching loan product(s), 2) Estimated monthly EMI & affordability check, "
#         f"3) Required document checklist, and 4) A brief financial readiness tip. Keep it concise and structured."
#     )
#     return prompt, generate_ai_response(prompt)

#============ Applicable for the LOW Memory & LOW Usage==================

import json
import time
import urllib.error
import urllib.request
from decouple import config
from loans.models import LoanProduct

CANDIDATE_MODELS = [
    'gemini-3.8-flash',
    'gemini-flash-latest',
    'gemini-3.1-pro-preview',
]


def _fallback_recommendation() -> str:
    return (
        "AI Advisory (Fallback): Based on your profile, we recommend exploring our "
        "Personal Loan (9.5% APR) for flexible tenures up to 60 months. Required documents: "
        "National ID (NID), last 6 months bank statement, and salary certificate."
    )


def _call_gemini_rest(api_key: str, model_name: str, prompt_text: str, timeout_sec: float = 8.0) -> str:
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{model_name}:generateContent?key={api_key}"
    )
    payload = json.dumps({
        "contents": [
            {
                "parts": [
                    {"text": prompt_text}
                ]
            }
        ]
    }).encode("utf-8")

    req = urllib.request.Request(
        url,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        candidates = data.get("candidates") or []
        if candidates:
            parts = candidates[0].get("content", {}).get("parts") or []
            if parts and parts[0].get("text"):
                return parts[0]["text"].strip()
    return ""


def generate_ai_response(prompt_text: str) -> str:
    api_key = config('GEMINI_API_KEY', default='').strip()
    if not api_key or api_key == 'your_gemini_api_key_here':
        return _fallback_recommendation()

    deadline = time.monotonic() + 16.0  # Stay well below Gunicorn's 30s worker timeout

    for model_name in CANDIDATE_MODELS:
        remaining = deadline - time.monotonic()
        if remaining <= 2.0:
            break
        try:
            result = _call_gemini_rest(
                api_key,
                model_name,
                prompt_text,
                timeout_sec=min(8.0, remaining),
            )
            if result:
                return result
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="ignore")
            print(f"Gemini API HTTP {exc.code} ({model_name}): {err_body}")
        except Exception as exc:
            print(f"Gemini API error ({model_name}): {exc}")

    return _fallback_recommendation()


def get_loan_recommendation(user, goal: str, desired_amount: float, tenure_months: int) -> tuple[str, str]:
    products = LoanProduct.objects.filter(status=LoanProduct.Status.ACTIVE)
    catalog = "\n".join(
        [
            f"- {p.name}: {p.interest_rate}% interest, max ৳{p.max_amount}, "
            f"max {p.max_tenure_months} months. Eligibility: {p.eligibility}"
            for p in products
        ]
    ) or "Standard Personal Loan (9.5%), Education Loan (7.0%), SME Business Loan (10.5%)"

    income = getattr(getattr(user, 'profile', None), 'monthly_income', 'Not provided')
    prompt = (
        f"You are SmartBank AI, a professional banking & loan advisor.\n"
        f"Customer Monthly Income: ৳{income}\n"
        f"Loan Goal: {goal}\n"
        f"Requested Amount: ৳{desired_amount}\n"
        f"Preferred Tenure: {tenure_months} months\n\n"
        f"Available Bank Loan Products:\n{catalog}\n\n"
        f"Provide: 1) Best matching loan product(s), 2) Estimated monthly EMI & affordability check, "
        f"3) Required document checklist, and 4) A brief financial readiness tip. Keep it concise and structured."
    )
    return prompt, generate_ai_response(prompt)