import google.generativeai as genai
from config import Config

genai.configure(api_key=Config.GEMINI_API_KEY)

print("Listing available models...\n")

models = genai.list_models()
for m in models:
    print(m.name)
