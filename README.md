# Netflix Full-Stack Deployment

This repository contains a full-stack Netflix-style demo made up of a frontend and backend. It documents an intended Docker/AWS deployment using MongoDB Atlas, GitHub Actions, and Portainer. **The deployment was not completed or verified.**

The repository is composed of:

- **Frontend:** JavaScript, HTML and CSS
- **Backend:** Java and Maven
- **Database:** MongoDB (local Compose setup; Atlas can be configured separately)
- **Containerisation:** Docker
- **CI:** GitHub Actions tests on pull requests
- **Deployment:** Local Docker Compose; the documented AWS deployment was not completed

---

## Phase 1 — Git and Initialising the Repository

I brought the frontend and backend codebases together into this monorepo after initially cloning them separately. The early repository setup is historical; this repository is already initialized, so clone it once from its root:

```bash
git clone https://github.com/relativelydaniel/NETFLIX.git
cd NETFLIX
```

This left me with a monorepo containing both application layers:

```text
NETFLIX/
├── netflix_backend/
└── netflix_frontend/
```

This stage was useful because it made the relationship between the frontend and backend clearer. Rather than managing two unrelated deployments, I could work from one repository and later build each part independently through its own workflow.

---

## Phase 2 — Deploying MongoDB

I created a MongoDB Atlas account and enabled multi-factor authentication before provisioning the database. I selected the free option, kept the cluster name as `Cluster0`, and allowed Atlas to provision the cluster on AWS in the `eu-north-1` region.

I then created a database and collection named `movies`. The collection was intended to store the application's movie data.

From the **Drivers** connection method, I copied the MongoDB connection string and configured it for the backend. I intended to keep credentials out of source, but a credential-named environment file was later committed. It has been removed from this branch's current tree, but remains in Git history; see the Security Note before reusing or publishing credentials.

Example configuration:

```env
MONGO_DATABASE=movies
MONGO_CLUSTER=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/movies?retryWrites=true&w=majority
```

I also installed Node.js and checked that both subdirectories contained their own `package.json` files. After reinstalling the required npm dependencies, I was able to run the frontend locally and continue testing the application.

This phase showed me that the application could not be treated as only a frontend or backend exercise. The database had to be provisioned and configured before the backend could operate properly.

---

## Phase 3 — GitHub Actions and Amazon ECR

The original backend workflow used GitLab configuration, so I changed the workflow to use GitHub Actions. The purpose of the workflow was to build Docker images and push them to Amazon Elastic Container Registry (ECR).

I created two private ECR repositories:

- `netflix-backend`
- `netflix-frontend`

I then added the required AWS values under **GitHub repository → Settings → Secrets and variables → Actions**. The credentials were stored as GitHub secrets so they were not written directly into the workflow files.

The workflow process was designed to:

1. Check out the repository.
2. Configure AWS credentials.
3. Log in to Amazon ECR.
4. Build the relevant Docker image.
5. Tag the image with the ECR repository address.
6. Push the image to ECR.

The backend image followed this general pattern:

```bash
docker build -t netflix-backend:latest ./netflix_backend
docker tag netflix-backend:latest <AWS_ACCOUNT_ID>.dkr.ecr.eu-north-1.amazonaws.com/netflix-backend:latest
docker push <AWS_ACCOUNT_ID>.dkr.ecr.eu-north-1.amazonaws.com/netflix-backend:latest
```

The frontend used the same process, but pointed to `./netflix_frontend` and the `netflix-frontend` ECR repository.

I generated the AWS access keys through IAM and added them to GitHub as secrets. In retrospect, these credentials should be restricted to only the permissions required by the workflow, and any temporary or placeholder credentials should be removed or rotated after testing.

---

## Phase 4 — Docker, Portainer and Deployment

The planned production deployment used EC2, ECR, and Portainer. I did not complete or verify that deployment: no working AWS release pipeline or running application is provided by this repository. The old nested AWS workflow files were misplaced and hard-coded to an account/repository; they have been removed rather than activated. A root-level pull-request workflow now runs tests only and does not deploy to AWS.

The original design was:

```text
GitHub
   ↓
GitHub Actions
   ↓
Amazon ECR
   ↓
Portainer on AWS EC2
   ↓
Frontend and backend containers
   ↓
MongoDB Atlas
```

This is a record of the intended architecture, not a running system. Its port and access-control settings would need review before any public deployment.

---

## Reflection

The deployment was not completely linear. I had to correct the initial Git setup, troubleshoot the frontend dependencies, convert the workflow from GitLab to GitHub Actions, and resolve the Portainer setup timeout. Each problem made the architecture clearer and helped me understand how the individual services depended on one another.

The most important lessons were:

- A monorepo needs one clear Git root when multiple applications are managed together.
- Database provisioning and network access must be completed before the backend can be tested reliably.
- GitHub Actions secrets and AWS IAM permissions need to be configured deliberately.
- Docker image ports, application ports, and EC2 security-group ports must all agree.
- Deployment credentials and database credentials should never be committed to the repository.
- Portainer provides a practical interface for pulling and managing private container images on an EC2 Docker host.

For a production deployment, I would further restrict IAM permissions, avoid exposing the backend directly where possible, use HTTPS with a domain and reverse proxy, and rotate any credentials used during development or testing.

---

## Repository Structure

```text
NETFLIX/
├── .github/workflows/ci.yml
├── compose.yaml
├── LICENSE
├── netflix_backend/
├── netflix_frontend/
└── README.md
```

## Local Development with Compose

Docker Compose describes the local services and their connections in `compose.yaml`. It starts MongoDB, seeds the sample movie catalogue on the first database initialization, builds the Spring Boot API and React frontend, and connects them without AWS or Atlas.

With Docker and the Compose plugin installed, from the repository root:

```bash
docker compose up --build
```

Open the frontend at `http://localhost:3000`; the API is exposed at `http://localhost:8080`. Try the **Reviews** button on a movie to submit a review. The Nginx configuration supports reloading frontend routes directly. Stop the services with `docker compose down`; the local MongoDB volume is retained.

The frontend URL is embedded at build time as `REACT_APP_API_URL`. The Compose file sets it to `http://localhost:8080`; use `netflix_frontend/.env.example` as a reference when building outside Compose. `netflix_backend/.env.example` shows the local MongoDB settings and allowed frontend origin. These examples use local values, not production credentials.

The repository includes focused frontend tests and a GitHub Actions workflow for pull requests. To run the frontend tests locally, use `npm ci` and `npm test -- --watchAll=false --runInBand` from `netflix_frontend`. The backend has a Maven wrapper; its existing tests can be run with `bash ./mvnw -B test` from `netflix_backend` and MongoDB settings configured. **Neither the application nor these tests were run as part of this update.**

---

## Security Note

Do not commit real MongoDB connection strings, AWS access keys, Portainer passwords, or other credentials. The tracked `netflix_backend/atlas-credentials.env` file has been removed from this branch's current tree without displaying its contents. It remains in earlier Git history and on `main` until the branch is merged; if it contained live credentials, revoke and rotate them.

## Current Status and Next Steps

I did not finish or verify an end-to-end deployment. The repository contains a basic movie catalogue and review demo, not a streaming service. No build, test, or deployment was run as part of this update.

The local Compose path and PR checks are now documented/configured but have not been executed. Deployment to AWS, Cloudflare, or any other hosted platform remains unfinished. The Spring Boot backend is not a Cloudflare Worker; a Cloudflare-only deployment would require hosting Java elsewhere or migrating the API and data layer. Terraform and Cloudflare infrastructure have not been implemented.

Before a public deployment, configure production database secrets and the frontend's allowed CORS origin outside source control, and validate the frontend/API flow on the selected host. The MIT license covers original project code; third-party movie artwork, metadata, and trailers remain subject to their own terms.
