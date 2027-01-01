# Generation backend of the paper with Groq as additional LLM provider
FROM anonymoususeraccount958/worker@sha256:a06f5350806086bfc590d3e4e5308e0f7b9164288bd8e384788b9b4a6531f4ce
COPY groq.patch /tmp/
RUN sed -i 's/\r$//' /tmp/groq.patch && patch -p1 < /tmp/groq.patch
COPY mistralClient.ts src/
COPY prompt_create_model_in_QLCM_Notation_compact.txt prompts/
