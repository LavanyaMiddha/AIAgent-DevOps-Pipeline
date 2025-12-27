# Accomplishments:
### Satwika:
- I have worked on creating a GitHub Actions .yaml file for deploying our application on Docker. (This is currently specific to my VM, but next steps include modifying this)
- I have made changes to the Dockerfile and application to update the ports that the frontend and the backend are run on, to match the ports available on the VM.
- Along with this, I have also set up the VM to act as a runner for GitHub Actions and modified the required settings on GitHub for the same.

#### commits:
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/tree/feature/deploy-application
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/55e261408297d4db198696e05822a940f969e483
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/705bb89151cf14598a9c66a22e2004c2c91cc020

### Lavanya:

- I successfully tested out the workflow for linting using Github Actions
- I have updated the backend code to track token usage in LLM calls and integrated this metric with Prometheus and Grafana
- I have also added the code to track metrics such as latency in API calls, reponse time and health of the frontend API. 
- I have successfully synced these metrics to Prometheus and also created Grafana dashboards using docker.

#### commits:

- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/pull/9
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/tree/feature/setup-database-for-Grafana
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/a8aba98cf6293c53d35e8251c61799baa47bb7d9
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/4143cde43d42d9a163dd1a97d22af708984d0d70
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/pull/6

### Tural:

  I have worked on creating a test infrastructure for our application using Docker containers and GitHub
  Actions. I set up automated testing workflows that run both backend and frontend tests in isolated Docker
  environments.

  I created Docker test files for both the backend (Python/pytest) and frontend (React/Jest) components, to ensure that
  all tests run consistently across different environments. I also configured a GitHub Actions workflow file that
  automatically runs our test suite whenever pull requests are made to dev or main branches.

  Along with this, I have troubleshot various Docker build context issues and import path problems to ensure the tests
  run correctly on NC State's self-hosted runners.

#### commits:
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/6bb31f445996149b194a1ef32ee4d871735f633f
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/b4faf2f1976e198560f89f2b14253fca40c2fe6e
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/7a55bf4bf1fa0f3dcba47592744d42f1153ae1e3
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/588c63ca2240ccf29612e95c1114443b8a68a438
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/4d5f07c3c4e8d31f323855b72445602a3050dcc4
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/58054da8bc9ad475c3fd0589eb1ca1804d8c7751
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/bb3607b35c5c6006118c9dcc95d782cccaf3501c
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/0ab1e012a41f94bcc9553f9ecd839352a5f1295c
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/a7eb17d170b4b28e5b13587a6373161a5871492c
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/ae7ac63b245c7dbf13ea1be19bd72e94c6b66b9e



# Next Steps:
### Satwika:
- I am going to work on setting up the staging environment to run the quality checks and modify it to run before the deploy GitHub Action.
- I also plan to work on creating an environment for the canary release, provision resources for the release, and set it up to be a part of the pipeline.

### Lavanya:
- I am going to work on integrating the app with prometheus and Grafana using the VM. As of now I have fully tested out the local set up. 
- I would work on creating a few more dashbaords. I would probably optimize some exisiting ones to unlock more insights about the application performance

### Tural:

- I am going to work on adding integration tests that verify the communication between frontend and backend services, instead of just running unit tests in isolation.
- Additionally, I will implement benchmark tests to evaluate the quality and accuracy of AI responses. Previously, I have already started to work on it (feature/ai-testing pipeline branch), but after discussing with the team, we decided to make changes to it. So for the next sprint, I am planning to finalize those changes and also add benchmark testing to the testing flow as well.

# Retrospective for the Sprint:
### Satwika:
#### What worked:
- I was able to successfully set up the VM to use as a part of our pipeline, specifically as a runner for GitHub Actions.
- I also successfully set up the GitHub action to deploy our application. (Currently, this is triggered with any push to the repository, so I could test it, but I'll modify this only to be triggered with pushes to the release branches)

#### What didn't work:
- Through my initial research, I found that I may have to use a registry like DockerHub to deploy the application using GitHub Actions, which made the process more complex, and I was not able to deploy it successfully. (However, after getting some feedback on the teaching staff, I changed this to use a self-hosted runner instead.)

#### What would I do differently:
- I started off by attempting to deploy the application locally and on a self-hosted GitHub Runner, and then moving to deploying it on the VM, so it required a lot of back and forth. Since I am now aware of the setup that is required, I would start the next steps by attempting to run them on the VM itself.

### Lavanya:
##### What worked:
- I was able to test out the workflow for linting and have also merged it into the develop branch. 
- I was able to generate metrics to track latency in LLM response, API calls and perfomance metrics for frontend. 
- I was able to integrate these metrics with Prometheus and Grafana. 
- I can run the whole setup using docker and can view the metrics on localhost. 

##### What didn't work:
- I faced many issues in setting up Grafana and Prometheus. At first I was not able to run it through a local installation, so i switched to the docker version of it. 
- I also faced issues in syncing my metrics with Grafana and Prometheus. At first my metrics were not populating the dashboards. Then I changed the configs and endpoints relative to docker's network.

##### What would I do differently:
- I spent a lot of time in setting up Prometheus and Grafana on my local machine. I should have directly worked with docker. That would have saved me a lot of time. 

### Tural:
##### What worked:

- I was able to set up Docker-based testing that runs both backend and frontend tests in isolated containers. The workflow now properly builds and executes tests using NC State's self-hosted runners without requiring external dependencies.
  

##### What didn't work:
- The previous changes I made for the benchmarking test did not work because as a team we have decided to build RAG and do the testing around the RAG pipeline. But previously what I was doing was to make the answers customized on the health domain and build the answer quality benchmarking around this change.

##### What would I do differently:

- Maybe more detailed planning and syncing with the team. Because I feel like the more we discuss, the easier it is to align.
