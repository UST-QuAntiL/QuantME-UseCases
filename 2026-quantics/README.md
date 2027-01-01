# QUANTICS 2026

This repository accompanies the QUANTICS 2026 paper **A Multi-Domain Quantum Low-Code Platform** and provides the research prototype together with a complete execution environment for domain-specific quantum low-code models.

The prototype demonstrates how domain experts model problems with the vocabulary of their domain.
In the use case, a portfolio is optimized: the domain model is transformed into a hybrid quantum-classical workflow, in which an AI agent selects a suitable quantum algorithm (QAOA or VQE).

---

## Overview

| Component | Purpose | URL |
| --- | --- | --- |
| [Quantum Low-Code Modeler (Qonstruct)](https://github.com/LEQO-Framework/low-code-modeler) | Graphical modeling with domain blocks, which are defined in domain profiles | http://localhost:4242 |
| [Low-Code Backend](https://github.com/LEQO-Framework/leqo-backend) | Transforms the domain model into a workflow with an agent | http://localhost:8000/docs |
| Camunda Web Modeler | Upload and start of the workflow | http://localhost:8070 |
| Camunda 8 Orchestration Cluster | Executes the workflow, including Operate and Tasklist | http://localhost:8080 |
| Finance App | Solves the portfolio optimization with QAOA or VQE | http://localhost:5000 |
| [Ollama](https://ollama.com) | Runs the language model of the agent, installed separately | http://localhost:11434 |

The repository contains two [domain profiles](profiles), finance and logistics, the [model](models/financeModel.json) of the use case, and the [workflow files](workflows).

---

## 1. Start the Components

Install [Docker](https://docs.docker.com/get-docker/) with Docker Compose. About 32 GB RAM are recommended for Camunda 8 and the language model.

```
git clone https://github.com/UST-QuAntiL/QuantME-UseCases.git
cd QuantME-UseCases/2026-quantics/docker
cp .env.template .env
docker compose up --build
```

Wait until all containers are running. This may take several minutes.

If you only want to model and transform (steps 3 to 6), the following is sufficient and needs far less memory:

```
docker compose up --build frontend leqo-backend
```

---

## 2. Start Ollama

The agent uses the language model `gpt-oss:20b`. Install [Ollama](https://ollama.com/download) on your computer and download the model (about 14 GB):

```
ollama pull gpt-oss:20b
```

The workflow reaches Ollama at `http://host.docker.internal:11434/v1`. On Linux, Ollama must additionally accept connections from containers, e.g., by starting it with `OLLAMA_HOST=0.0.0.0`.

---

## 3. Open the Quantum Low-Code Modeler

Open the modeler at http://localhost:4242. You should see the start screen:

![Modeler Overview](docs/graphics/0_ModelerOverview.png)

---

## 4. Import the Domain Profile

Click on "Profile Manager" and open the tab "Create Profile":

![Profile Manager](docs/graphics/1_ManageDomainProfileButton.png)

Click on "Import Profile", select [financeProfile.json](profiles/financeProfile.json), and click on "Save Profile":

![Import Profile](docs/graphics/2_DomainProfileImport.png)

The [logistics profile](profiles/logisticsProfile.json) can be imported in the same way.

---

## 5. Select the Domain Profile and Import the Model

Open "Experience Mode" and select the domain profile "Finance". The palette now only contains the blocks of this domain.

![Select Domain Profile](docs/graphics/4_SelectDomainProfile.png)

Click on the folder icon in the toolbar and open the model [financeModel.json](models/financeModel.json):

![Imported Model](docs/graphics/5_ModelImport.png)

---

## 6. Transform the Model

Click on "Model Transformation" and, after the validation, on "Continue". Select the compilation target "Workflow" and click on "Send".
The note that the model cannot be transformed into Qiskit code can be ignored, as domain blocks are only implemented by workflows.

![Transformation](docs/graphics/6_Transformation.png)

Click on "History" and open the tab "Execution". As soon as the status is `completed`, the workflow can be opened in the column "Result File".

![History](docs/graphics/7_WorkflowDownload.png)

Save the workflow as a file with the extension `.bpmn`. Alternatively, use the prepared [financeWorkflow.bpmn](workflows/financeWorkflow.bpmn) for the next steps.

In the generated workflow, the agent chooses between two alternatives. Each of them first transforms the problem to a QUBO (`/qubo`) and then solves it with QAOA (`/qaoa`) or VQE (`/vqe`), using the finance app.

The button "Deploy Workflow" is intended for Camunda 7 and is not used here.

---

## 7. Upload the Workflow to Camunda

Open the Camunda Web Modeler at http://localhost:8070 and log in:

```
user: demo
password: demo
```

Create a project and upload the following files. The forms are located in the [workflows](workflows) folder:

- the generated workflow or `financeWorkflow.bpmn`
- `ai agent chat initial request.form`: the form for the request to the agent
- `ai agent chat user feedback.form`: the form for the feedback on the result

![Uploaded Files](docs/graphics/9_CamundaSuccessUpload.png)

---

## 8. Execute the Workflow

Open the workflow, switch to the tab "Play", and start an instance. Enter the request to the agent, for example:

```
Select between QAOA and VQE inside the workflow based on the provided data inside the activities.
```

![Agent Prompt](docs/graphics/10_CamundaAgentPrompt.png)

---

## 9. View the Result

The workflow stops at the task "User Feedback". The variable `output` contains the algorithm chosen by the agent and the result. For example, the first and the fourth of the four assets are selected for a budget of 2:

```
{"result": {"algorithm": "QAOA", "selection": [1, 0, 0, 1], "value": -0.0149}}
```

The following screenshot was taken with an earlier version of the prototype, so the names of the variables and the selected assets differ:

![Result](docs/graphics/11_CamundaResult.png)

If you are not satisfied with the result, answer the feedback form accordingly and the agent runs again with your follow-up request.
The finance app uses generated stock prices with a fixed seed, so the result is not investment advice.

---

## 10. Stop the Components

```
docker compose down
```

---

## Low-Code Backend

The prototype builds the [leqo-backend](https://github.com/LEQO-Framework/leqo-backend) at a fixed commit and applies [agent-workflow.patch](docker/leqo-backend/agent-workflow.patch), which makes the generated agent workflows executable in Camunda 8.

---

## Troubleshooting

- **A port is already in use:** the prototype needs the ports 1025, 4242, 5000, 8000, 8060, 8070, 8075, 8080, 8083, 8084, 8086, 8087, 9100, 9200, 9300, 9600, 18080, and 26500. Stop the application that uses the port, e.g., a local development server of the modeler on port 4242 or another prototype of this repository.
- **The first start takes long:** the modeler is built from source at a fixed commit. Later starts reuse the image.
- **"Save Profile" is disabled:** the profile does not match the format of the current modeler. Use the profiles of this folder, as older versions cannot be saved anymore.

## Disclaimer of Warranty
Unless required by applicable law or agreed to in writing, Licensor provides the Work (and each Contributor provides its Contributions) on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including, without limitation, any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE. You are solely responsible for determining the appropriateness of using or redistributing the Work and assume any risks associated with Your exercise of permissions under this License.

## Haftungsausschluss
Dies ist ein Forschungsprototyp. Die Haftung für entgangenen Gewinn, Produktionsausfall, Betriebsunterbrechung, entgangene Nutzungen, Verlust von Daten und Informationen, Finanzierungsaufwendungen sowie sonstige Vermögens- und Folgeschäden ist, außer in Fällen von grober Fahrlässigkeit, Vorsatz und Personenschäden, ausgeschlossen.
