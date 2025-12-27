# Accomplishments:
### Satwika:
- I have set up the initial branches required for the project: main, dev, and release branches with branch protection rules for each of these branches.
- I created a new file called test_backend.py that contains integration tests for the backend part of the application. These tests represent the integration tests part of the testing phase of the pipeline, and can be run using the 'pytest' command while being in the root directory of the application.
- I have also updated the requirements.txt to install the dependencies required to run the tests. All of the changes from this and the previous bullet point are in the feature/integration-tests branch.

#### commits:
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/pull/4
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/tree/feature/integration_tests
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/9af725a2203fde7e028004e83bf068d0b27cb297

### Lavanya:
- I have created linter.yaml file to run liniting checks for the entire code base - this includes frontend and backend. This would be an important part of the pipeline to ensure code quality
- I had added test cases for testing the frontend code of our application. These tests would be utilized in the testing environment. They would play a cruical role in ensuring the application performs as expected. For now, I'm able to run the tests locally using `npm test`. 
- I have updated package.json to ensure that all the library versions are compatible, so that the application ans testing suite can build successfully. 

#### commits:
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/pull/3
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/tree/feature/add-linting-workflow
- https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/f6001c7213726235f82eeb0c3158adff1fbdb211

### Tural:

  - Built the initial basic chatbot application with Python/FastAPI backend and React frontend
  - Set up Docker containerization with docker-compose so the entire application runs with a single command
  - Changed the basic chatbot into a specialized Health & Wellness Assistant that only answers health-related
  questions so that we can create a custom tests for the application.
  - Built AI testing system to validate chatbot behavior
  - Added GitHub Actions pipeline to automatically run AI quality tests on code changes. This part still does not work since we do not have access to github action yet.
  - AI Usage Disclaimer: I have used AI in the development and implementation of the above features

#### commits:
  -  https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/451d7c12e655e98b91f4da9978132eba2cf08786
  -  https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/f3d4a8f
  -  https://github.ncsu.edu/CSC-519/F2025_project_aiagent/commit/cb5d6fb

# Next Steps:
### Satwika:
I plan to complete the following tasks within the next sprint in terms of a time estimate, but since I have never worked with canary releases before, this might take a little longer and roll over into the next sprint.
- Create integration tests for the frontend part of the application.
- Create a GitHub actions workflow to run all the integration tests (both frontend and backend).
- Set up the staging environment and provision resources for a canary release.
### Lavanya:
- Test and run the workflow for linting using Github Actions 
- Update the backend code of the application to track token usage in LLM calls for the chatbot. This would serve as an important metric to be included with Grafana for montioring the application 
- Develop code to track the latency and error messages/ error frequency in API calls to the LLM. This metric would also be integrated with Grafana. 
- Create a persistent database to store the above metrics. This database would be linked with Grafana for creating dashboards in the monitoring environment.
### Tural:

  - Work with team to enable GitHub Actions access so the AI quality gates can run automatically
  - Add more health topic validation and expand the AI benchmark test coverage

# Retrospective for the Sprint:
### Satwika:
#### What worked:
- I was able to set up the initial branches and branch protection rules in a straightforward manner.
- I created the tests for the frontend integration and ensured that all of them have passed.
#### What didn't work:
- Initially, since we had to create a new repository within the 519 organization, we committed our development changes before creating a main branch, so we had to go back and forth while resetting the branch structure multiple times.
#### What would I do differently:
- I would make sure to perform the initial branch setup before development by communicating with my team about our individual timelines.
- I would also make sure to double-check my package dependencies before running the tests to avoid conflict issues or module errors.
### Lavanya:
##### What worked:
- I was able to develop the test cases for frontend of the application. All the test cases pass when I run `npm test` locally
- I was able to resolve all the conflicts for node libraries and have updated package.json
- I created linter.yaml file for linting workflow
##### What didn't work:
- I was not able to test the linting workflow as I do not have access to run Github Actions on the CSC-519 organization 
##### What would I do differently:
- I had to make a lot of changes in the code to be able to run the test cases and to make all other libraries compatible with the testing ones. Next time I would first add my test cases, and then develop. In this way, I can ensure that my code works well with respect to the test cases and there is no library version mismatch. This would also support test driven development. 
- Next time, I would make sure to check that I have all the access required before I start developing, so that I'm able to simultaneously test my changes. 

### Tural:

  What worked:

  - Built a complete chatbot application with proper containerization
  - Health & Wellness domain filtering works as expected and properly rejects non-health topics

  What didn't work:

  - GitHub Actions pipeline cannot be tested without organization access, limiting validation of the complete CI/CD
  flow
  - Had initial security issues with API keys being committed to git history before implementing proper safeguards. I
  needed to revoke the key. I know it wasn't supposed to happen. But it did.
  - I think as a team, we need to communicate more for quicker iterations. Especially in this sprint, because of
  dependencies from me, the team had to wait and lost time. I will make sure we have more synchronization for the next
  sprints.

  What would I do differently:
  - Set up proper environment variable handling and security measures from the very beginning of development
  - Check GitHub Actions access and permissions earlier in the project to ensure the complete pipeline can be validated
  - Communicate dependencies and blockers earlier to the team to avoid delays and enable parallel development where
  possible
