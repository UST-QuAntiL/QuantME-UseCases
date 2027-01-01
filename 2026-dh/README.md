# DH 2026

This repository accompanies the DH 2026 publication [**Leveraging Quantum Computing through Low-Code Approaches for the Digital Humanities**](https://doi.org/10.5281/zenodo.21495908) by L. Stiliadou, J. Barzen, F. Bühler, D. Georg, and C. Werner.

The prototype shows how humanities scholars can use quantum computing without writing quantum circuits.
The use case comes from computational musicology: songs of the [OpenScore Lieder Corpus](https://github.com/OpenScore/Lieder) are grouped by their musical features using quantum clustering.
The analysis is modeled graphically in the low-code platform [Qonstruct](https://github.com/LEQO-Framework/low-code-modeler) and transformed into an executable workflow, which documents every step and makes the analysis reproducible.

---

## Overview

```
MusicXML files → feature extraction → PCA → low-code model → workflow → quantum clustering → clusters
```

| Component | Purpose | URL |
| --- | --- | --- |
| Quantum Low-Code Modeler (Qonstruct) | Graphical modeling of the analysis | http://localhost:4242 |
| Low-Code Backend | Transforms the model into a workflow | http://localhost:8000/docs |
| Camunda Engine | Executes the workflow | http://localhost:8090/camunda |
| QHAna Plugin Runner | Feature extraction, PCA, and quantum clustering | http://localhost:5005 |
| Data Server | Provides the songs and the prepared vectors | http://localhost:8085/songs.csv |
| Collaboration Backend | Optional: several users edit one model | ws://localhost:1234 |

The [data folder](docker/data) contains:

- `openscore-lieder-subset.zip`: 48 songs as MusicXML, 12 each by Franz Schubert (*Die schöne Müllerin*), Fanny Hensel, Clara Schumann, and Louise Reichardt
- `songs.csv`: composer, collection, title, and source of each song
- `lieder-vectors.csv`: the prepared input of the clustering, i.e., the result of step 2

---

## 1. Start the Components

Install [Docker](https://docs.docker.com/get-docker/) with Docker Compose and run:

```
git clone https://github.com/UST-QuAntiL/QuantME-UseCases.git
cd QuantME-UseCases/2026-dh/docker
docker compose up --build
```

Wait until all containers are running. The first start takes several minutes.

---

## 2. Optional: Extract the Musical Features

You can skip this step, as the result is provided in `lieder-vectors.csv`.

Open the [feature extractor](http://localhost:5005/plugins/music-feature-extractor@v0-1-0/ui/?sourceUrl=http://localhost:8085/openscore-lieder-subset.zip&featurePreset=extended).
The source URL `http://localhost:8085/openscore-lieder-subset.zip` and the feature preset "extended" are already filled in.
The plugin derives, e.g., pitch statistics, intervals, rhythm, meter, and tempo from each song. Click on "submit":

![Feature Extraction](docs/graphics/1_FeatureExtraction.png)

The browser shows the status of the task. Reload the page until the status is `SUCCESS` and copy the `href` of the output whose name ends with `vectors.csv`.

Then open the [PCA plugin](http://localhost:5005/plugins/pca@v0-2-3/ui/), paste the URL into the entity points field, set the number of dimensions to 2, and submit.
The output with the transformed points corresponds to `lieder-vectors.csv`. Its URL can be used in the "File" block of the model in step 4.

To analyze your own songs, put a ZIP archive with MusicXML (`.musicxml`, `.mxl`) or MIDI files into `docker/data` and use its URL `http://localhost:8085/<name>.zip`.

---

## 3. Open the Quantum Low-Code Modeler

Open the modeler at http://localhost:4242. You should see the start screen:

![Modeler Overview](docs/graphics/0_ModelerOverview.png)

---

## 4. Import the Model

Click on the folder icon in the toolbar and open the model [liederClustering.json](models/liederClustering.json).

![Model](docs/graphics/2_Model.png)

The model consists of three blocks:

- **File:** the URL of the feature vectors
- **Number:** the number of clusters, here 4
- **Quantum Clustering:** groups similar songs, here with the variant "Negative Rotation". Depending on the experience level, the block is called "Group Similar Data (Quantum)".

---

## 5. Transform the Model

Click on "Model Transformation". The model is validated first. Click on "Continue".

![Validation](docs/graphics/3_Validation.png)

Select the compilation target "Workflow" and click on "Send".

![Compilation Target](docs/graphics/4_CompilationTarget.png)

---

## 6. Deploy the Workflow

Click on "History" and open the tab "Execution". As soon as the status is `completed`, click on "Deploy Workflow".

![History](docs/graphics/5_History.png)

A notification with a link to Camunda confirms the deployment.

![Workflow Deployed](docs/graphics/6_WorkflowDeployed.png)

---

## 7. Execute the Workflow

Open the [Camunda Tasklist](http://localhost:8090/camunda/app/tasklist) and log in:

```
user: demo
password: demo
```

Click on "Start process" and select the deployed workflow. The process "Invoice Receipt" and its tasks are examples of Camunda and can be ignored.

![Start Process](docs/graphics/7_CamundaStartProcess.png)

Enter `host.docker.internal` as IP address, keep the ports, and click on "Start".

![Start Form](docs/graphics/8_CamundaStartForm.png)

---

## 8. View the Result

Open the [Camunda Cockpit](http://localhost:8090/camunda/app/cockpit) and select the running process instance.
After about two to three minutes, the workflow reaches the task "Analyze Results" and the variables contain the URLs of the results:

- `outputHref_0`: the cluster of each song (JSON)
- `outputHref_1`: the plot of the clusters
- `outputHref_2`: the executed quantum circuit

![Camunda Cockpit](docs/graphics/9_CamundaCockpit.png)

Open the URLs in your browser. If a page cannot be reached, replace `host.docker.internal` with `localhost` in the URL.

![Clustering Result](docs/graphics/10_ClusteringResult.png)

Each point is a song and each color a cluster. The IDs contain the file name of the song, which can be looked up in [songs.csv](docker/data/songs.csv).

**Interpretation:** the clusters are a starting point for a closer reading, not a musicological finding.
The features are not normalized, so the pitch range of a song dominates the first dimension. Furthermore, the algorithm starts with random centroids, so the clusters may differ between two runs.
The circuits are executed on a simulator.

---

## 9. Stop the Components

```
docker compose down
```

Add `-v` to also delete the stored results.

---

## Troubleshooting

- **A port is already in use:** the prototype needs the ports 1234, 4242, 5005, 8000, 8085, and 8090. Stop the application that uses the port, e.g., a local development server of the modeler on port 4242 or another prototype of this repository.
- **The first start takes long:** the modeler is built from source at a fixed commit. Later starts reuse the image.
- **The deployment reports a missing GitHub token or an unreachable generation service:** these messages concern optional features and can be ignored.

## Data License

The songs are taken from the [OpenScore Lieder Corpus](https://github.com/OpenScore/Lieder) and are available under [CC0](https://creativecommons.org/publicdomain/zero/1.0/).

## Disclaimer of Warranty
Unless required by applicable law or agreed to in writing, Licensor provides the Work (and each Contributor provides its Contributions) on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including, without limitation, any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE. You are solely responsible for determining the appropriateness of using or redistributing the Work and assume any risks associated with Your exercise of permissions under this License.

## Haftungsausschluss
Dies ist ein Forschungsprototyp. Die Haftung für entgangenen Gewinn, Produktionsausfall, Betriebsunterbrechung, entgangene Nutzungen, Verlust von Daten und Informationen, Finanzierungsaufwendungen sowie sonstige Vermögens- und Folgeschäden ist, außer in Fällen von grober Fahrlässigkeit, Vorsatz und Personenschäden, ausgeschlossen.
