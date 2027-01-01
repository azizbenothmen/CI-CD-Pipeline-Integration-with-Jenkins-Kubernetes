This document describes the Continuous Integration and Continuous Deployment (CI/CD) pipeline configured for **AppBackend** (`BackendApp`) with Jenkins, Docker, SonarQube, and Kubernetes.




## Pipeline Overview
![CI/CD Pipeline Diagram](pipeline.jpeg)
---
## Repository Structure
```text
.
├── BackendApp/                  # Node.js backend application, tests, Dockerfile, and Jenkinsfile
├── BackendApp-manifests/        # Kubernetes Deployment and Service manifests
├── pipeline.jpeg                # CI/CD pipeline diagram
└── README.md
```
---
## Tech Stack & Tools
- **Runtime:** Node.js (`node:20-alpine` in Docker, `NodeJS` tool in Jenkins)
- **CI/CD Orchestrator:** Jenkins ([`BackendApp/Jenkinsfile`](./BackendApp/Jenkinsfile))
- **Testing:** Node.js built-in test runner (`node --test tests/*.test.js`)
- **Code Quality:** SonarQube & SonarScanner (`sonarQube` / `sonarScanner`)
- **Containerization & Registry:** Docker & Docker Hub (`azizbenothmen2/appbackend`)
- **Orchestration / Deployment:** Kubernetes (`k3d` cluster, `kubectl`)
- **Notifications:** Slack API (`#testapi` channel)
---
## Prerequisites & Jenkins Configuration
Before running the pipeline, ensure the following tools, credentials, and integrations are configured in Jenkins:
### Jenkins Tools
- `NodeJS` — Node.js installation
- `sonarScanner` — SonarScanner CLI installation
### Jenkins Credentials
| Credential ID | Usage / Environment Variable | Purpose |
| :--- | :--- | :--- |
| `docker-token` | `DOCKERHUB_CREDENTIALS` | Docker Hub username and access token/password |
| `slackToken` | `SLACK_CREDENTIALS` | Slack Bot/Bearer token for posting build status |
| `devconfig` | `withKubeConfig` | Kubeconfig credential for the target Kubernetes cluster (`https://k3d-dev-server-0:6443`) |
### Jenkins Server Plugins / Integrations
- **SonarQube Scanner** (`withSonarQubeEnv('sonarQube')` and `waitForQualityGate`)
- **Kubernetes CLI** (`withKubeConfig`) and `kubectl` available on the Jenkins agent
- **Docker** CLI available on the Jenkins agent
---
## Pipeline Stages
The pipeline is defined in [`BackendApp/Jenkinsfile`](./BackendApp/Jenkinsfile) and executes the following stages sequentially:
1. **Install Dependencies**
   - Runs `npm install` inside `BackendApp/` to install dependencies defined in [`BackendApp/package.json`](./BackendApp/package.json).
2. **SonarQube**
   - Runs static code analysis inside `BackendApp/` using `sonar-scanner` with project key `backend-App`:
     ```bash
     $SCANNER_HOME/bin/sonar-scanner -Dsonar.projectKey=backend-App -Dsonar.sources=.
     ```
   - Additional SonarQube settings are defined in [`BackendApp/application.properties`](./BackendApp/application.properties).
3. **Quality Gate**
   - Waits up to **5 minutes** for the SonarQube Quality Gate result (`waitForQualityGate abortPipeline: true`).
   - Aborts the pipeline if the quality gate fails.
4. **Test**
   - Runs `npm run test` (`node --test tests/*.test.js`) inside `BackendApp/`, executing the test suites in `BackendApp/tests/`:
     - `tests/controllers.test.js`
     - `tests/middleware.test.js`
     - `tests/models.test.js`
5. **Build**
   - Builds the Docker image tagged `azizbenothmen2/appbackend` inside `BackendApp/` using [`BackendApp/Dockerfile`](./BackendApp/Dockerfile):
     - Base image: `node:20-alpine`
     - Working directory: `/app`
     - Installs dependencies and copies project files (excluding entries in [`BackendApp/.dockerignore`](./BackendApp/.dockerignore) such as `node_modules`, `.git`, `.env`, `build`, and `dist`)
     - Default command: `npm run dev`
6. **login**
   - Authenticates to Docker Hub using `DOCKERHUB_CREDENTIALS_USR` and `DOCKERHUB_CREDENTIALS_PSW` via `docker login --password-stdin`.
7. **push**
   - Pushes the built image to Docker Hub:
     ```bash
     docker push azizbenothmen2/appbackend
     ```
8. **Deploying**
   - Runs inside `BackendApp-manifests/` using `withKubeConfig` (`devconfig` against `https://k3d-dev-server-0:6443`) to apply the Kubernetes manifests:
     ```bash
     kubectl apply -f deployment.yml -f service.yml
     ```
---
## Kubernetes Manifests
Defined in `BackendApp-manifests/`:
- **[`deployment.yml`](./BackendApp-manifests/deployment.yml):** Deploys `backend-app` with `2` replicas running `azizbenothmen2/appbackend` on container port `5000`, loading environment variables from the `myapp-secret` Kubernetes Secret.
- **[`service.yml`](./BackendApp-manifests/service.yml):** Exposes `backend-app-service` as a `NodePort` service mapping port `80` to `targetPort: 5000` (TCP).
---
## Post-Build Actions
After the stages complete, the `post` block in [`BackendApp/Jenkinsfile`](./BackendApp/Jenkinsfile) handles notifications and cleanup:
- **On Success (`success`):** Sends a green (`#36a64f`) attachment message to the Slack channel `testapi` (`Pipeline Succeeded` — `Deployment of  BackendApp completed successfully.`).
- **On Failure (`failure`):** Sends a red (`#e01e5a`) attachment message to the Slack channel `testapi` (`Pipeline Failed` — `Deployment of  BackendApp has failed.`).
- **Always (`always`):** Runs `docker logout` to clean up the Docker Hub session on the agent.