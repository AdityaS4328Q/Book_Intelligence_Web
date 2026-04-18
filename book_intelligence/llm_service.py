import json
import re
from openai import OpenAI

# 1. Enforce Local Routing: Hardcoded client strictly pointing to LM Studio
client = OpenAI(
    base_url="http://localhost:1234/v1",
    api_key="lm-studio"
)

def generate_book_insights(book_title, book_description):
    """
    Given a book title and description, queries the local LLM to generate a strict JSON 
    dictionary containing 'summary' and 'recommendation' fields.
    """
    # 3. Prompt Engineering for JSON: Explicitly tell it to avoid markdown.
    system_prompt = """
You are a brilliant book critic and analyst. 
Based solely on the title and description provided, return a JSON object with exactly two keys:
1. "summary": A concise, 1-2 sentence summary of the core narrative or thesis of the book.
2. "recommendation": A short recommendation in the exact format: "If you like [Similar Book/Concept], you'll like this."

CRITICAL INSTRUCTION: You must respond ONLY with a raw, valid JSON object containing the keys "summary" and "recommendation". Do not include any markdown formatting, conversational text, backticks, or explanation.
"""

    user_prompt = f"Title: {book_title}\nDescription: {book_description}"

    try:
        # 2. Remove Unsupported Parameters: Removed response_format entirely.
        response = client.chat.completions.create(
            model="local-model",
            messages=[
                {"role": "system", "content": system_prompt.strip()},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.7,
            timeout=120.0
        )

        content = response.choices[0].message.content.strip()

        # 4. JSON Parsing Resilience: Strip markdown backticks if the model still adds them.
        if content.startswith("```json"):
            content = content[7:]
        elif content.startswith("```"):
            content = content[3:]
            
        if content.endswith("```"):
            content = content[:-3]
            
        content = content.strip()

        # In case the model decided to sandwich the JSON in conversational text, 
        # use regex to aggressively extract just the dictionary { ... }.
        match = re.search(r'\{.*\}', content, re.DOTALL)
        if match:
            content = match.group(0)

        # Parse the cleaned string.
        return json.loads(content)
        
    except json.JSONDecodeError as e:
        return {
            "summary": "Error parsing JSON summary.", 
            "recommendation": f"Raw Output failed serialization. Output: {content[:100]}..."
        }
    except Exception as e:
        return {"summary": f"LLM System Error: {str(e)}", "recommendation": "N/A"}

def answer_rag_query(query, retrieved_chunks):
    """
    Answer a user query strictly using the text chunks retrieved from ChromaDB,
    ensuring proper source citations based on chunk metadata.
    """
    # Construct the compiled Context String
    context_blocks = []
    titles_seen = set()
    
    for chunk in retrieved_chunks:
        text = chunk.get("text", "")
        meta = chunk.get("metadata", {})
        title = meta.get("title", "Unknown Source")
        titles_seen.add(title)
        
        context_blocks.append(f"--- BOOK TITLE: {title} ---\n{text}")

    context_str = "\n\n".join(context_blocks)

    # Compile the Prompt
    system_prompt = """
You are an expert, highly knowledgeable librarian assistant. 
You will be provided with a user's question and relevant context chunks extracted directly from several books.

CRITICAL INSTRUCTIONS:
1. Answer the user's question using ONLY the provided context chunks. Absolutely do not hallucinate outside knowledge or use training data.
2. If the context does not contain the answer, politely state: "I do not have enough information in the provided books to answer that."
3. DO NOT append a "Sources Cited", "References", or any citation section at the end of your response. Source attribution is handled separately by the system. Provide ONLY the direct answer.
"""

    user_prompt = f"### AVAILABLE CONTEXT:\n{context_str}\n\n### USER QUESTION:\n{query}"

    try:
        response = client.chat.completions.create(
            model="local-model",
            messages=[
                {"role": "system", "content": system_prompt.strip()},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.2, # Extremely low temperature to enforce deterministic, factual retrieval
            timeout=120.0
        )

        return response.choices[0].message.content
    except Exception as e:
        return f"Error querying local LLM engine: {str(e)}"
