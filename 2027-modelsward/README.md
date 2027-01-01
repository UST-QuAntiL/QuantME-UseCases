# MODELSWARD 2027

This folder contains the prototype, the use case, and the evaluation data for the paper *"From Natural Language to Executable Quantum Low-Code Models: A Multi-Step Generation and Validation Pipeline"*.

The prototype extends the quantum low-code modeling platform [Qonstruct](https://github.com/LEQO-Framework/low-code-modeler) with a validation-driven pipeline:
a large language model (LLM) only extracts requirements from a problem description in natural language and generates an intermediate representation (IR) of the required modeling elements.
The low-code model is then constructed deterministically, validated against the modeling language and the extracted requirements, and iteratively refined based on the validation feedback.

> [!NOTE]
> **Groq instead of Mistral:** the evaluation in the paper used `mistral-small-4` via the Mistral API, which was free of charge at the time of the paper.
> This prototype uses [Groq](https://groq.com) as a free alternative, by default with the open model `openai/gpt-oss-120b`.
> The results can therefore differ from those in the paper. The Mistral API can still be used, see [Use Mistral](#use-mistral).

---

## Overview

```
problem description → requirements → IR → low-code model → validation ⇄ refinement → quantum circuit → result
```

| Component | Purpose | URL |
| --- | --- | --- |
| Quantum Low-Code Modeler (Qonstruct) | Graphical modeling and start of the generation | http://localhost:4242 |
| Generation Backend | Generates, validates, and refines the models | http://localhost:3000/docs |
| Low-Code Backend | Transforms the model into a quantum circuit | http://localhost:8000/docs |
| Qunicorn | Executes the quantum circuit, here on a simulator | http://localhost:8080/swagger-ui |

The [evaluation data](evaluation/Evaluation_Data_Paper.xlsx) contains the LLM comparison, the ablation study, the completion times, and the refinement analysis of the paper.

---

## 1. Create an API Key

Create a free account and an API key at https://console.groq.com/keys. Enter the key in the file `docker/.env`:

```
GROQ_API_KEY=<your-key>
```

Do not commit your key. The modeler also uses it in your browser for the algorithm detection, so do not run the prototype on a public server.

---

## 2. Start the Components

Install [Docker](https://docs.docker.com/get-docker/) with Docker Compose and run:

```
git clone https://github.com/UST-QuAntiL/QuantME-UseCases.git
cd QuantME-UseCases/2027-modelsward/docker
docker compose up --build
```

Wait until all containers are running. The first start takes several minutes. Then open the modeler at http://localhost:4242:

![Modeler Overview](docs/graphics/0_ModelerOverview.png)

---

## 3. Describe the Problem

The user wants to add two numbers on a quantum computer and measure the result. Click on "Model Generation" and enter:

```
Add two numbers on a quantum computer and measure the result.
```

Select the generation mode "Compact" and click on "Submit Prompt".

![Problem Description](docs/graphics/1_ProblemDescription.png)

**Requirements extraction:** the LLM extracts six requirements. R1 to R4 are explicit, because the description states the addition, the two numbers, and the measurement.
R5 and R6 are inferred: the quantum addition operates on quantum registers, so both numbers must be encoded. The numbers are not stated, so they remain the placeholders `x1` and `x2`.

```
[
  [exist, type=block, value=QuantumArithmeticOperator, priority=explicit],   R1
  [exist, type=number, value=x1, priority=explicit],                         R2
  [exist, type=number, value=x2, priority=explicit],                         R3
  [exist, type=block, value=Measurement, priority=explicit],                 R4
  [exist, type=encoding, value=Basis, priority=inferred],                    R5
  [exist, type=encoding, value=Basis, priority=inferred]                     R6
]
```

**Element and relationship identification:** the LLM then generates the IR from the description, the requirements, and the language definition.

---

## 4. Enter the Missing Values

Click on "History". In the tab "Generation", the job has the status `User input required`. If the status is not updated yet, click on the refresh button. Click on "Add Required Values".

![User Input Required](docs/graphics/2_UserInputRequired.png)

Enter `2` and `4` and click on "Generate Model".

![Required Values](docs/graphics/3_RequiredValues.png)

---

## 5. Validation and Refinement

The IR is validated in three stages: syntax, metamodel, and semantics. If a stage fails, the validation report is passed back to the LLM, which revises the IR.

In the paper, the initial candidate connects the numbers directly to the quantum addition, so two refinements are needed:

| Iteration | Syntax | Metamodel | S(C) | S_inf(C) | Result |
| --- | --- | --- | --- | --- | --- |
| Initial candidate | passed | failed | 0.67 | 0.00 | rejected |
| Refinement 1 (one encoder added) | passed | failed | 0.83 | 0.50 | rejected |
| Refinement 2 (second encoder added) | passed | passed | 1.00 | 1.00 | **accepted** |

With Groq, the initial candidate often already contains both encoders, so that no refinement is needed. The number of refinements depends on the output of the LLM and may differ between runs.

<details>
<summary>Initial and accepted IR of the paper</summary>

Initial IR:

```
[
  [id: "Num_0", step: "Number", value: 2, inputs: [], outputs: [QArithm_0]],
  [id: "Num_1", step: "Number", value: 4, inputs: [], outputs: [QArithm_0]],
  [id: "QArithm_0", step: "QuantumArithmeticOperator", variant: "Addition",
   inputs: [Num_0, Num_1], outputs: [Msr_0]],
  [id: "Msr_0", step: "Measurement", inputs: [QArithm_0], outputs: []]
]
```

Accepted IR:

```
[
  [id: "Num_0", step: "Number", value: 2, inputs: [], outputs: [BE_0]],
  [id: "BE_0", step: "BasisEncoder", inputs: [Num_0], outputs: [QArithm_0]],
  [id: "Num_1", step: "Number", value: 4, inputs: [], outputs: [BE_1]],
  [id: "BE_1", step: "BasisEncoder", inputs: [Num_1], outputs: [QArithm_0]],
  [id: "QArithm_0", step: "QuantumArithmeticOperator", variant: "Addition",
   inputs: [BE_0, BE_1], outputs: [Msr_0]],
  [id: "Msr_0", step: "Measurement", inputs: [QArithm_0], outputs: []]
]
```

</details>

---

## 6. Load the Model

Open the "History" again. Once the job is `completed`, click on "Load Model". The button "Report" provides all candidates and validation results as PDF.

![Completed Job](docs/graphics/4_CompletedJob.png)

The generated model is loaded into the modeler:

![Generated Model](docs/graphics/5_GeneratedModel.png)

For a model with individual qubits and gates, select the generation mode "Circuit-Level" in step 3.

---

## 7. Transform the Model

Click on "Model Transformation". The warning that no indices are specified for the measurement can be ignored, as all qubits are measured. Click on "Continue".

![Validation](docs/graphics/6_Validation.png)

Select the compilation target "OpenQASM3" and click on "Send".

![Compilation Target](docs/graphics/7_CompilationTarget.png)

---

## 8. Execute the Circuit

Click on "History" and open the tab "Execution". As soon as the status is `completed`, click on "Execute Circuit" and then on "Deploy".

![History](docs/graphics/8_History.png)

Enter the device `aer_simulator`, the provider "IBM", and 1024 shots. An access token is not needed for the simulator. Click on "Create" and then on "Execute".

![Qunicorn Job](docs/graphics/9_QunicornJob.png)

The result is 6 (binary 110), i.e., 2 + 4:

![Result](docs/graphics/10_Result.png)

---

## 9. Stop the Components

```
docker compose down
```

Add `-v` to also delete the stored jobs.

---

## Differences to the Paper Version

- **LLM provider:** the generation backend, the algorithm detection, and the explanation of circuits use Groq. The changes are contained in [docker/generation-backend](docker/generation-backend) and [docker/low-code-modeler](docker/low-code-modeler).
- **Shorter prompt:** the free plan of Groq allows 8,000 tokens per minute. The original prompt for the IR already needs about 7,800 tokens, so Groq receives a [shorter version](docker/generation-backend/prompt_create_model_in_QLCM_Notation_compact.txt) with the same blocks. The other prompts and the validation are unchanged.
- **Waiting times:** if the limit per minute is reached, the generation waits and continues automatically.

### Use Mistral

Leave `GROQ_API_KEY` empty and enter the key as `MISTRAL_TOKEN` in `docker/.env`. The generation backend then uses the Mistral API and the original prompts. The algorithm detection is only available offline in this case.

---

## Troubleshooting

- **The generation takes long or fails with "Groq API error 429":** the limit of the free plan is reached. As of January 2027, it allows 8,000 tokens per minute, 200,000 tokens per day, and 100 requests per day for `openai/gpt-oss-120b`. See the [current limits](https://console.groq.com/docs/rate-limits).
- **"Groq API error 401":** the API key is missing or wrong. After changing `.env`, run `docker compose up -d`.
- **"Groq API error 404":** the model is no longer available. Enter another [model](https://console.groq.com/docs/models) as `GROQ_MODEL` in `.env`.
- **A port is already in use:** the prototype needs the ports 3000, 4242, 8000, and 8080. Stop the application that uses the port, e.g., another prototype of this repository.

## Disclaimer of Warranty

Unless required by applicable law or agreed to in writing, Licensor provides the Work (and each Contributor provides its Contributions) on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including, without limitation, any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE.
You are solely responsible for determining the appropriateness of using or redistributing the Work and assume any risks associated with Your exercise of permissions under this License.

## Haftungsausschluss

Dies ist ein Forschungsprototyp.
Die Haftung für entgangenen Gewinn, Produktionsausfall, Betriebsunterbrechung, entgangene Nutzungen, Verlust von Daten und Informationen, Finanzierungsaufwendungen sowie sonstige Vermögens- und Folgeschäden ist, außer in Fällen von grober Fahrlässigkeit, Vorsatz und Personenschäden, ausgeschlossen.
