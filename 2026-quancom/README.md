# QUANCOM 2026

This repository accompanies the QUANCOM 2026 demo paper **Qonstruct: A Collaborative Low-Code Platform for Quantum Application Design and Execution** and provides the research prototype together with a complete execution environment.

The prototype demonstrates how quantum experts and beginners model quantum applications collaboratively and learn each other's vocabulary.
In the use case, two users jointly model Grover's search algorithm to find the element 1 and execute it on a simulator.

The video demonstrates the use case. The user interface has changed slightly since the recording:

▶️ **Demo:** [https://youtu.be/itQvH99c-lk](https://youtu.be/itQvH99c-lk)

[![Demo Video](docs/graphics/thumbnail.png)](https://youtu.be/itQvH99c-lk)

---

## Overview

| Component | Purpose | URL |
| --- | --- | --- |
| [Quantum Low-Code Modeler (Qonstruct)](https://github.com/LEQO-Framework/low-code-modeler) | Collaborative graphical modeling of quantum applications | http://localhost:4242 |
| Collaboration Backend | Synchronizes the model between the users | ws://localhost:1234 |
| [Low-Code Backend](https://github.com/LEQO-Framework/leqo-backend) | Transforms the model into an executable quantum circuit | http://localhost:8000/docs |
| [Qunicorn](https://github.com/qunicorn/qunicorn-core) | Executes quantum circuits on different quantum cloud providers and simulators | http://localhost:8080 |
| Camunda Engine | Only needed for the compilation target "Workflow" | http://localhost:8090/camunda |

---

## 1. Start the Services

Install [Docker](https://docs.docker.com/get-docker/) with Docker Compose and run:

```
git clone https://github.com/UST-QuAntiL/QuantME-UseCases.git
cd QuantME-UseCases/2026-quancom/docker
docker compose up --build
```

The first start takes several minutes. Qunicorn needs one to two minutes more than the modeler until it accepts requests.

---

## 2. Open the Quantum Low-Code Modeler

Open the modeler at http://localhost:4242. You should see the start screen. This user is the beginner:

![Modeler Overview](docs/graphics/0_ModelerOverview.png)

---

## 3. Open the Modeler as Expert

Open http://localhost:4242 in a second browser window. Click on "Experience Mode" and select the experience level "Pioneer".

![Configure Expert Mode](docs/graphics/1_ConfigureExpertMode.png)

---

## 4. Start the Collaboration Mode

In both windows, open "Experience Mode", enter a user name, and enable "Collaboration Mode".
You should see two users and two cursors.
As the experience levels differ, each block shows both vocabularies: "E" is the name for beginners and "P" the name for experts.

![Enable Collaboration](docs/graphics/2_EnableCollaboration.png)

---

## 5. Add the Start State

Search for "Prepare State" and drag the block onto the canvas. The block appears in both windows.

![Prepare State](docs/graphics/3_PrepareState.png)

To skip the modeling, import the model [grover.json](models/grover.json) using the folder icon in the toolbar and continue with step 8.

---

## 6. Add Oracle and Diffuser

Add the blocks "Universal Oracle" and "Grover Diffuser" and connect the blocks.

![Oracle and Diffuser](docs/graphics/4_Grover.png)

---

## 7. Add the Measurement and the Missing Values

Add the block "Measurement" and connect it to the "Grover Diffuser". Then let the other user enter the values and observe that they are synchronized:

- **Prepare State:** state "Uniform Superposition" and size 3
- **Universal Oracle:** oracle mode "Phase" and marked state 1

![Measurement](docs/graphics/5_Measurement.png)

The imported model looks as follows:

![Complete Model](docs/graphics/5_final.png)

---

## 8. Transform the Model

Click on "Model Transformation". The validation only shows a warning, as all qubits are measured if no indices are specified. Click on "Continue".

![Validation](docs/graphics/6_SendToBackendValidation.png)

Select the compilation target "OpenQASM3" and click on "Send".

![Compilation Target](docs/graphics/7_SendToBackendOpenqasm.png)

---

## 9. Execute the Circuit

Click on "History" and open the tab "Execution". As soon as the status is `completed`, click on "Execute Circuit".

![History](docs/graphics/8_History.png)

Click on "Deploy" to send the circuit to Qunicorn.

![Deploy](docs/graphics/10_ExecutionStart.png)

Enter the quantum device `aer_simulator`, the provider "IBM", and the number of shots, e.g., 1024. The simulator does not need an access token. Click on "Create".

![Create Job](docs/graphics/11_QunicornDeployment.png)

Click on "Execute".

![Execute Job](docs/graphics/12_QunicornDeployment2.png)

---

## 10. View the Result

The element 1 (`001`) is found with a probability of about 75 to 80 %. This is expected, as the model contains a single Grover iteration for eight elements.

![Result](docs/graphics/13_QunicornExecutionResult.png)

---

## 11. Stop the Services

```
docker compose down
```

---

## Troubleshooting

- **A port is already in use:** the prototype needs the ports 1234, 4242, 8000, 8080, and 8090. Stop the application that uses the port, e.g., a local development server of the modeler on port 4242 or another prototype of this repository.
- **The first start takes long:** the modeler is built from source at a fixed commit. Later starts reuse the image.
- **The deployment to Qunicorn fails:** wait until http://localhost:8080 responds and try again.

## Disclaimer of Warranty
Unless required by applicable law or agreed to in writing, Licensor provides the Work (and each Contributor provides its Contributions) on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including, without limitation, any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE. You are solely responsible for determining the appropriateness of using or redistributing the Work and assume any risks associated with Your exercise of permissions under this License.

## Haftungsausschluss
Dies ist ein Forschungsprototyp. Die Haftung für entgangenen Gewinn, Produktionsausfall, Betriebsunterbrechung, entgangene Nutzungen, Verlust von Daten und Informationen, Finanzierungsaufwendungen sowie sonstige Vermögens- und Folgeschäden ist, außer in Fällen von grober Fahrlässigkeit, Vorsatz und Personenschäden, ausgeschlossen.
