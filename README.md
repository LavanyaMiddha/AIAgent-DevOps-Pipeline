# AIAgent-Devops-Pipeline
Team Members: Satwika Kancharla (skancha5), Lavanya Middha (lmiddha), Tural Mehtiyev (tmehtiy)

## Introduction, Problem Statement, and Motivation 

The problem is that developers don't want to find out after deployment that their AI Application is behaving unexpectedly because of a change in the model or system prompt. LLM responses are non-deterministic, which makes deploying AI-based applications risky and unreliable if not tested correctly. This is important because any kind of changes in LLM models or systems prompts might degrade the quality of the answers and lead to silent failures (uncaught failures by manual testing). These changes are typically difficult to manually track and test each time. To help with this, our solution is to build an automated pipeline with consistent quality checks that validate LLM response and application integration, followed by application build for canary deployments.

In our project, we are focusing on an AI-based chatbot application that will be a simple LLM wrapper with a frontend and backend. Along with unit and integration tests that are common for most applications, we are adding benchmarking checks that will be based on rules that we define for this application, which act as quality gates. With this, our complete CI/CD pipeline encompasses the comprehensive DevOps lifecycle adapted for AI systems: automated infrastructure provisioning using Ansible, comprehensive testing environments that run integration tests, unit tests alongside LLM benchmarks, automation for frontend and backend components, staged deployments on Docker containers with canary releases, and production monitoring. Each stage is orchestrated through GitHub Actions with branch protection rules and review requirements. Hence, the pipeline helps capture any potential points of failure in early stages and only promotes to production if the application passes all quality gates.

## Summarized Accomplishments

- **Linting workflow** - Checks formatting for Python and JavaScript code
- **Test suite workflow** - Provisions a testing environment using Ansible and runs frontend unit tests and backend integration tests
- **Deploy Canary workflow** - This workflow detects the new changes and deploys the application on a different host, while the router now uses the ngnix load-balancer to set 10% of the users to access this version, and the other 90% of the users to continue accessing the initial working version
- **AI answer quality/benchmarking testing** - This workflow consists of some quality checks to ensure that the model behaves as per the system prompt or custom domain selection and produces expected results. Moreover, we are also runnign prompt injection to valide the robustness of the answers
- **Deploy to Pre-production workflow** - This workflow builds the application inside docker containers and makes the initial deployment for the application; it also sets up the router host to use nginx, which sets 100% of the users to access this version of the application (note: this is what we run to deploy the initial version, and is not a part of the pipeline; we are assuming that our pipeline will run on an already deployed application)
- **Monitoring Workflow** - This workflow sets up Prometheus and Grafana. It connects the router host to Prometheus, which reads the metrics from the frontend and backend. It then links the Prometheus statistics to Grafana and generates dashboards
- **Canary Approval** - This workflow takes in a flag that looks at the previous stages/workflows, and if they are all successful, the router now sets 100% of the users to see the new version of the application.  If any of these steps fail, the router moves 100% of the users to see the initial version of the application.

## Technical Approach

![Pipeline Design](Devops-Pipeline.png)

**Description:**

- **Source**: This represents the unit of change which would trigger the pipeline for the release branch. This would be a PR from dev to release - indicating changes that we want to be deployed in production
- **Linting**: This would check the code quality in terms of syntax and format. It would check both python and javascript code base
- **Test Environment**: This would provision a testing environment to run both frontend and backend tests.
- **Build**: The build would create docker images to deploy the application on a remote host.
- **Canary Release**: Deploy the new change to Canary host which gets only 10% of the traffic
- **Staging Environment**: This environment consists of benchmarking tests for LLM responses. It runs some quality checks to ensure that LLM responses are consistent with what is expected.
- **Production**: If the canary release is successful based on the metrics from Staging and Monitoring, 100% of the traffic is switched to the new change.
- **Monitoring**: It monitors the production environment. It generates metrics to calculate backend latency, number of HTTP requests to frontend, backend, and frontend errors, OpenAI token usage, and cost associated with the same. These metrics are synced to Prometheus and populated into Grafana dashboards. The dashboards are updated at real time.

## Application Setup

The LLM wrapper application is built with a Python/FastAPI backend and React frontend.

### Local Setup

#### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Create a `.env` file with your OpenAI API key:
   ```
   OPENAI_API_KEY=your_api_key_here
   PORT=3000
   ```

4. Start the backend server:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 3000
   ```
   
   Or simply:
   ```bash
   python main.py
   ```

#### Frontend Setup

1. substitute the token in .env file with host ip address or http://localhost:3001 

2. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm start
   ```

The application will be available at `http://localhost:3001`.

### Set up to run workflows
1. Provision 4 VCLs using NCSU github 
2. Make one of the VCSL as Github runner with label `prod-deploy-runner`
3. Navigate to the secrets and variables section and the following tokens:
- API_KEY - OpenAI token 
- CANARY_HOST_IP_DEPLOY
- STABLE_HOST_IP_DEPLOY
- ROUTER_HOST_IP_DEPLOY
- SSH_PRIAVTE_KEY
- SERVER_IP - you can use your VM for this one

Now the workflows should be good to run 

### Set up to run using Docker and Ansible
If you want to run the applicationally locally using docker
1. run `docker build -f backend/Dockerfile.test -t backend-test .` in prject root directory
2. run `docker run -it -v ${PWD}:/llm-app-ansible -v $env:USERPROFILE\.ssh:/root/.ssh llm-app-ansible`
3. run the following ansible playbook commands:
- `ansible-playbook -i ansible/hosts.yaml ansible/pre-production-server.yaml --extra-vars "app_image_tag=stable"`
- `ansible-playbook -i ansible/hosts.yaml ansible/canary-deployment.yaml --extra-vars "app_image_tag=canary"`
- `ansible-playbook -i ansible/hosts.yaml ansible/monitoring.yaml`

To run it locally, you would have to update the places holders for STABLE_HOST_IP_DEPLOY, CANARY_HOST_IP_DEPLOY, ROUTER_HOST_IP_DEPLOY to the ip address. you would also have to change the username. 

Note: If you are on mac, you don't need the docker setup to run ansible playbooks.

## Features

The application uses config.json to define specialized assistants (General, Technical, Health) with domain-enforced prompts. When model version or domain specifications are changed, the pipeline is automatically triggered.


## Tech Stack

### Backend
- FastAPI with OpenAI integration
- Custom domian settings via the system prompts 
- Prometheus metrics collection
- In-memory rate limiting middleware

### Frontend
- React chat interface

## Pipeline Workflows

### Full Pipeline (full-pipeline.yaml)
Main workflow triggered on pull requests. Runs all stages sequentially:

1. **Lint** → Code quality checks (flake8, black, eslint)
2. **Test Suite** → Unit/integration tests via Ansible 
3. **Deploy Canary** → Staging deployment 
4. **Benchmark Tests** → Domain compliance and prompt injection testing
5. **Deploy Monitoring** → Grafana/Prometheus setup
6. **Canary Approval** → Manual approval gate

### Individual Workflows 
All use `workflow_call` - cannot run independently. Only full-pipeline has direct triggers.

**Design Decision**: Sequential execution with `needs:` dependencies prevents parallel runs and resource waste.

### Pipeline Architecture

**Trigger**: Pull requests to any branch start full-pipeline workflow.

**Failure Handling**: Any stage failure stops entire pipeline. No downstream stages run if upstream fails.

**Resource Management**: Ansible provisions fresh test environments. Docker containers isolate build processes.

**Quality Gates**: Each stage must pass before next begins.


