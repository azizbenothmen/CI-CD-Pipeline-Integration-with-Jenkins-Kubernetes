# AppBackend — CI/CD Pipeline

This document describes the Continuous Integration and Continuous Deployment (CI/CD) pipeline configured for **AppBackend** (`BackendApp`).

## Pipeline Overview

<!-- Reserved place for CI/CD pipeline diagram image -->
![CI/CD Pipeline Diagram](BackendApp/pipeline.jpeg)
> **Note:** Place your generated CI/CD pipeline diagram at `./docs/images/cicd-pipeline.png` (or update the image path above).

---

## Tech Stack & Tools

- **Runtime:** Node.js (`node:20-alpine` in Docker, `NodeJS` tool in Jenkins)
- **CI/CD Orchestrator:** Jenkins (`Jenkinsfile`)
- **Testing:** Node.js built-in test runner (`node --test tests/*.test.js`)
- **Code Quality:** SonarQube & SonarScanner (`sonarQube` / `sonarScanner`)
- **Containerization & Registry:** Docker & Docker Hub (`azizbenothmen2/backendapp`)
- **Notifications:** Slack API (`#testapi` channel)

---

## Prerequisites & Jenkins Configuration

Before running the pipeline, ensure the following tools and credentials are configured in Jenkins:

### Jenkins Tools
- `NodeJS` — Node.js installation
- `sonarScanner` — SonarScanner CLI installation

### Jenkins Credentials
| Credential ID | Environment Variable | Purpose |
| :--- | :--- | :--- |
| `docker-token` | `DOCKERHUB_CREDENTIALS` | Docker Hub username and access token/password |
| `slackToken` | `SLACK_CREDENTIALS` | Slack Bot/Bearer token for posting build status |

### Jenkins Server Plugins / Integrations
- **SonarQube Scanner** (`withSonarQubeEnv('sonarQube')` and `waitForQualityGate`)
- **Docker** CLI available on the Jenkins agent

---

## Pipeline Stages

The pipeline is defined in [`Jenkinsfile`](./Jenkinsfile) and executes the following stages sequentially:

1. **Install Dependencies**
   - Runs `npm install` to install project dependencies defined in [`package.json`](./package.json).

2. **Test**
   - Runs `npm run test` (`node --test tests/*.test.js`), executing the test suites in `tests/`:
     - `tests/controllers.test.js`
     - `tests/middleware.test.js`
     - `tests/models.test.js`

3. **SonarQube**
   - Runs static code analysis using `sonar-scanner` with project key `backend-App`:
     ```bash
     $SCANNER_HOME/bin/sonar-scanner -Dsonar.projectKey=backend-App -Dsonar.sources=.
     ```
   - Additional SonarQube settings are defined in [`application.properties`](./application.properties).

4. **Quality Gate**
   - Waits up to **5 minutes** for the SonarQube Quality Gate result (`waitForQualityGate abortPipeline: true`).
   - Aborts the pipeline if the quality gate fails.

5. **Build**
   - Builds the Docker image tagged `azizbenothmen2/Appbackend` using [`Dockerfile`](./Dockerfile):
     - Base image: `node:20-alpine`
     - Working directory: `/app`
     - Installs dependencies and copies project files (excluding entries in [`.dockerignore`](./.dockerignore) such as `node_modules`, `.git`, `.env`, `build`, and `dist`)
     - Default command: `npm run dev`

6. **login**
   - Authenticates to Docker Hub using `DOCKERHUB_CREDENTIALS_USR` and `DOCKERHUB_CREDENTIALS_PSW` via `docker login --password-stdin`.

7. **push**
   - Pushes the built image to Docker Hub:
     ```bash
     docker push azizbenothmen2/Appbackend
     ```

---

## Post-Build Actions

After the stages complete, the `post` block in [`Jenkinsfile`](./Jenkinsfile) handles notifications and cleanup:

- **On Success (`success`):** Sends a green (`#36a64f`) attachment message to the Slack channel `testapi` (`Pipeline Succeeded`).
- **On Failure (`failure`):** Sends a red (`#e01e5a`) attachment message to the Slack channel `testapi` (`Pipeline Failed`).
- **Always (`always`):** Runs `docker logout` to clean up the Docker Hub session on the agent.
# CI-CD-Pipeline-Integration-with-Jenkins-Kubernetes
