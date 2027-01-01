# Qonstruct at a fixed commit with Groq instead of OpenAI and Mistral
FROM node:20-alpine
WORKDIR /low-code-modeler
ADD https://github.com/LEQO-Framework/low-code-modeler.git#2e8bef416d97d4a2a8cf472029ee3eb03c26db32 .
RUN apk add --no-cache patch && npm install -g pnpm@9.15.2 && pnpm install --frozen-lockfile
COPY groq.patch /tmp/
RUN sed -i 's/\r$//' /tmp/groq.patch && patch -p1 < /tmp/groq.patch
EXPOSE 4242
CMD ["pnpm", "run", "exposed-port"]
