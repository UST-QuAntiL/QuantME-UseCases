# CLOSER 2026

This repository accompanies the CLOSER 2026 publication [**Low-Code Quantum Algorithm Modeling and Execution for Hybrid Cloud Environments**](https://doi.org/10.5220/0014687400004039) by L. Stiliadou, J. Barzen, F. Bühler, D. Georg, and S.-N. Stiliadou.

The prototype shows how a quantum algorithm is selected for a problem given in natural language, modeled graphically in the low-code platform [Qonstruct](https://github.com/LEQO-Framework/low-code-modeler), and transformed into an executable workflow.
The workflow combines quantum circuits with a classical optimizer, which is deployed automatically as a service.

A video showcasing the use case is available on [YouTube](https://youtu.be/e8lc02yDPCY). It shows an earlier version of the user interface.

---

## Overview

**Use case:** five locations are connected by seven roads. The locations are split into two groups so that as many roads as possible go between the groups.
This is a maximum cut problem, which is solved with the Quantum Approximate Optimization Algorithm (QAOA).

```
problem description → algorithm → low-code model → workflow + optimizer service → optimization loop → result
```

| Component | Purpose | URL |
| --- | --- | --- |
| Quantum Low-Code Modeler (Qonstruct) | Algorithm detection and graphical modeling | http://localhost:4242 |
| Low-Code Backend | Transforms the model into a workflow and the optimizer service | http://localhost:8000/docs |
| Camunda Engine | Executes the workflow | http://localhost:8090/camunda |
| Qunicorn | Executes the quantum circuits, here on a simulator | http://localhost:8080/swagger-ui |
| Winery | Stores the deployment models of the services | http://localhost:8093/winery |
| OpenTOSCA Container | Deploys the services | http://localhost:1337 |

---

## 1. Prepare the Environment

Install [Docker](https://docs.docker.com/get-docker/) with Docker Compose. Docker should have at least 8 GB of memory available.

```
git clone https://github.com/UST-QuAntiL/QuantME-UseCases.git
cd QuantME-UseCases/2026-closer/docker
```

Open the file `.env` and set the IP address of your computer, e.g., from `ipconfig` (Windows) or `ip addr` (Linux):

```
PUBLIC_HOSTNAME=<your-ip>
```

Do not use `localhost`, as the deployed services use this address to reach the workflow engine. The address in your local network is sufficient.

> [!WARNING]
> The components have no or only default passwords. Use the prototype only in a network you trust and do not run it on a public server.

---

## 2. Start the Components

```
docker compose up --build
```

Wait until all containers are running. The first start takes several minutes, as large images are downloaded and the modeler is built. The images need about 13 GB of disk space.

---

## 3. Open the Quantum Low-Code Modeler

Open the modeler at http://localhost:4242. You should see the start screen:

![Modeler Overview](docs/graphics/0_ModelerOverview.png)

---

## 4. Find a Suitable Algorithm

Click on "Algorithm Detection", continue to the second step, and enter the problem:

```
I have five locations connected by roads. I want to split the locations into two groups so that as many roads as possible go between the groups.
```

![Problem Description](docs/graphics/1_ProblemDescription.png)

Click on "Find Algorithms". The suitable algorithms are listed:

![Algorithms](docs/graphics/2_Algorithms.png)

- **With an OpenAI token:** the list is determined for your problem. Enter the token in the configuration of the modeler (gear icon).
- **Without a token:** an error is shown. Click on "Use Offline Processing" to get a fixed list, which does not depend on your problem.

Click on "View Pattern Graph" to see the quantum computing patterns the algorithm consists of:

![Pattern Graph](docs/graphics/3_PatternGraph.png)

Go back and click on "Select" next to QAOA. The template is loaded, which shows the structure of the algorithm, i.e., a loop of quantum circuit, measurement, and optimizer:

![QAOA Template](docs/graphics/4_Template.png)

---

## 5. Import the Model

The template does not contain values yet. For the use case, click on the folder icon in the toolbar and open the model [maxcut.json](models/maxcut.json).
It uses the QAOA block, which combines the steps of the template in a single block.

![Model](docs/graphics/5_Model.png)

- **Edges:** the roads between the locations 0 to 4, here `[[0,1],[0,2],[0,3],[1,2],[1,3],[1,4],[2,3]]`
- **Gamma and Beta:** the start values of the parameters that are optimized
- **QAOA:** the problem (MaxCut), the optimizer (COBYLA), the maximum number of iterations (20), and the number of layers (1). Depending on the experience level, the block is called "Find a Good Solution".

---

## 6. Transform the Model

Click on "Model Transformation". The model is validated first. Click on "Continue".

![Validation](docs/graphics/6_Validation.png)

Select the compilation target "Workflow" and click on "Send".

![Compilation Target](docs/graphics/7_CompilationTarget.png)

---

## 7. Deploy the Workflow

Click on "History" and open the tab "Execution". As soon as the status is `completed`, click on "Deploy Workflow".

![History](docs/graphics/8_History.png)

The modeler creates a deployment model for the optimizer, OpenTOSCA deploys it as a Docker container, and the workflow is bound to this service and deployed to Camunda.
This takes one to three minutes. Keep the page open until a notification confirms the deployment:

![Workflow Deployed](docs/graphics/9_WorkflowDeployed.png)

---

## 8. Execute the Workflow

Open the [Camunda Tasklist](http://localhost:8090/camunda/app/tasklist) and log in:

```
user: demo
password: demo
```

Click on "Start process" and select `Process_workflow_process_no_placeholder`. The process "Invoice Receipt" and its tasks are examples of Camunda and can be ignored.

Enter `host.docker.internal` as IP address (on Linux, the IP address of your computer), keep the other values, and click on "Start".

![Start Form](docs/graphics/10_CamundaStartForm.png)

Open the [Camunda Cockpit](http://localhost:8090/camunda/app/cockpit) to follow the execution. In each iteration, the workflow generates the circuit for the current parameters, executes it, and sends the result to the optimizer, which determines the next parameters.

![Camunda Cockpit](docs/graphics/11_CamundaCockpit.png)

---

## 9. View the Result

After one to three minutes, the task "Analyze Results" is shown in the Tasklist:

![Result](docs/graphics/12_Result.png)

- **Cut value:** 5, i.e., five of the seven roads go between the groups. This is the maximum for this graph.
- **Partition:** the two groups, here the locations 2, 3, 4 and the locations 0, 1. The bitstring `11000` has the same meaning: character i is the group of location i.
- **Gamma, Beta, and Best expected cost:** the best parameters found and the average result of their circuit

The measurement results are random, so the parameters may differ between two runs, and an equally good partition may be found.
"Converged" is `false` if the maximum number of iterations was reached first. This number can be changed in the start form.

---

## 10. Stop the Components

```
docker compose down
```

Add `-v` to also delete the stored results.

---

## Troubleshooting

- **A port is already in use:** the prototype needs the ports 1337, 4242, 7424, 8000, 8080 to 8087, 8090, 8091, 8093, and 9763. Stop the application that uses the port, e.g., another prototype of this repository.
- **The deployment of your own model does not finish:** the plan engine of OpenTOSCA cannot process long service names. The name contains the ID of the QAOA block, and the ID of a block added in the modeler is too long. Save the model as JSON, replace the ID of the QAOA block everywhere in the file with a short one, e.g., `qaoa`, and open the file again. The provided model already uses short IDs.
- **The workflow pauses between two steps:** Camunda may wait up to about one minute before it continues. No action is required.
- **The workflow waits at "Optimize QAOA Parameters":** the optimizer does not reach Camunda. Check that `PUBLIC_HOSTNAME` is the current IP address of your computer and that the firewall allows access to port 8090. After changing `.env`, run `docker compose up -d` and deploy the workflow again.
- **The deployment reports a missing GitHub token or an unreachable generation service:** these messages concern optional features and can be ignored.

---

## Modeling Language

The following tables list the blocks of the modeling language presented in the paper. In the current version of the modeler, the names of some blocks differ, and further blocks are available.

<details>
<summary>Show all blocks</summary>

### Data Type Nodes

#### Classical Data Types

| Block | Properties | Description |
| --- | --- | --- |
| **Binary Type** | `value` | Bit or Boolean value. |
| **Numeric Type** | `value` | Integer or floating-point value. |
| **Physical Type** | `value` | Physical quantities such as duration or angle. |
| **Collection Type** | `value` | A list of values, possibly of varying length. |

#### Quantum Data Types
| Block | Properties | Description |
| --- | --- | --- |
| **Qubit** | `value` | Basic unit of quantum information. |
| **Ancilla** | `value` | Auxiliary qubit used temporarily during a computation. |

### Boundary Nodes

| Block | Properties | Description |
| --- | --- | --- |
| **EncodeValue** | `encodingType`, `bound` | Encodes a classical value into a quantum state. |
| **PrepareState** | `quantumStateName` | Generates a predefined quantum state such as Bell or GHZ. |
| **Measurement** | `measurementBasis`, `qubitSelection` | Measures selected qubits to produce classical output. |

### Operators

| Block | Properties | Description |
| --- | --- | --- |
| **ArithmeticOperation** | `operation` | Performs arithmetic operations (add, subtract, multiply, divide, modulo). |
| **BitwiseOperation** | `operation` | Performs bitwise operations (and, or, xor, not). |
| **ComparisonOperation** | `operation` | Compares values (equality, inequality, ordering). |
| **MinMax** | `operation` | Selects minimum or maximum based on the chosen operation. |
| **CustomNode** | `classicalInputs`, `quantumInputs`, `classicalOutputs`, `quantumOutputs` | User-defined node with custom classical and quantum interfaces. |

### Control Structure Nodes

| Block | Properties | Description |
| --- | --- | --- |
| **If** | `condition` | Conditional block that branches based on a boolean input. |
| **While** | `condition` | Repeats a block of operations while a condition is true. |

### Circuit Nodes

| Block | Properties | Description |
| --- | --- | --- |
| **Qubit Circuit** | - | Represents a single qubit used in the circuit. |
| **H** | - | Hadamard gate: puts a qubit into superposition. |
| **RX(θ)** | `parameterType` | Rotates qubit around X-axis by θ radians. |
| **RY(θ)** | `parameterType` | Rotates qubit around Y-axis by θ radians. |
| **RZ(θ)** | `parameterType` | Rotates qubit around Z-axis by θ radians. |
| **T** | - | T gate: a π/4 phase shift. |
| **X** | - | Pauli-X gate: flips the state (like a NOT gate). |
| **Y** | - | Pauli-Y gate: flips and phases the qubit state. |
| **Z** | - | Pauli-Z gate: adds a phase of π to the state 1. |
| **S** | - | S gate: a π/2 phase shift. |
| **SX** | - | Square root of X gate (√X). |
| **SDG** | - | S† gate: inverse of the S gate. |
| **TDG** | - | T† gate: inverse of the T gate. |
| **CNOT** | - | Controlled-X gate: flips target qubit if control is 1. |
| **SWAP** | - | Swaps the states of two qubits. |
| **CY** | - | Controlled-Y gate. |
| **CZ** | - | Controlled-Z gate. |
| **CH** | - | Controlled-Hadamard gate. |
| **CRX(θ)** | `parameterType` | Controlled rotation by θ around X-axis. |
| **CRY(θ)** | `parameterType` | Controlled rotation by θ around Y-axis. |
| **CRZ(θ)** | `parameterType` | Controlled rotation by θ around Z-axis. |
| **Toffoli** | - | CCNOT: flips target if both controls are 1. |
| **CSWAP** | - | Controlled SWAP: swaps two qubits if control is 1. |
| **Splitter** | `output-count` | Splits a quantum register into individual qubits. |
| **Merger** | `input-count` | Merges multiple qubits into one register. |

</details>

## Disclaimer of Warranty
Unless required by applicable law or agreed to in writing, Licensor provides the Work (and each Contributor provides its Contributions) on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including, without limitation, any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE. You are solely responsible for determining the appropriateness of using or redistributing the Work and assume any risks associated with Your exercise of permissions under this License.

## Haftungsausschluss
Dies ist ein Forschungsprototyp. Die Haftung für entgangenen Gewinn, Produktionsausfall, Betriebsunterbrechung, entgangene Nutzungen, Verlust von Daten und Informationen, Finanzierungsaufwendungen sowie sonstige Vermögens- und Folgeschäden ist, außer in Fällen von grober Fahrlässigkeit, Vorsatz und Personenschäden, ausgeschlossen.
