# leqo-backend at a fixed commit with the fixes of agent-workflow.patch,
# which make the generated agent workflows executable in Camunda 8.
FROM alpine/git AS source
WORKDIR /src
ADD https://github.com/LEQO-Framework/leqo-backend.git#0afbe77b83e1aa3b3b9390db6c54105521966014 .
COPY agent-workflow.patch /tmp/
RUN sed -i 's/\r$//' /tmp/agent-workflow.patch && git apply /tmp/agent-workflow.patch

FROM python:3.13.2-slim
WORKDIR /leqo-backend
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/
COPY --from=source /src/pyproject.toml /src/.python-version /src/uv.lock ./
RUN uv sync --frozen --no-cache
COPY --from=source /src/app ./app
CMD ["/leqo-backend/.venv/bin/fastapi", "run", "app/main.py", "--port", "80"]
