# Drug-Target Interaction Database for Neurological Disorders

## Overview

The Drug-Target Interaction Database is a web-based bioinformatics platform developed using Node.js, Express.js, MySQL, and Cytoscape.js. The system enables users to search neurological disorder-related drug information and visualize drug-gene interaction networks through an interactive graph.

The application provides secure user authentication, database management, search functionality, and network visualization for drug-target interaction analysis.

---

## Features

* User Registration (Signup)
* User Authentication (Login)
* Drug Name Search
* Disease Name Search
* MySQL Database Integration
* Drug-Gene Interaction Network Visualization
* Cytoscape Graph Generation
* Download Graph as PNG
* Secure Password Storage using bcrypt
* JWT-Based Authentication
* Responsive Web Interface

---

## Technologies Used

### Frontend

* HTML
* CSS
* JavaScript
* Cytoscape.js

### Backend

* Node.js
* Express.js

### Database

* MySQL

### Security

* bcryptjs
* JSON Web Token (JWT)

---

## Database Schema

### Table: drug_target_interactions

| Column Name       | Description               |
| ----------------- | ------------------------- |
| id                | Unique Identifier         |
| disease_name      | Neurological Disease Name |
| drug_name         | Drug Name                 |
| target_protein    | Target Protein            |
| associated_gene   | Associated Gene           |
| molecular_weight  | Molecular Weight          |
| binding_affinity  | Binding Affinity          |
| interaction_score | Interaction Score         |
| drug_type         | Drug Classification       |

### Table: users

| Column Name | Description        |
| ----------- | ------------------ |
| id          | User ID            |
| name        | Full Name          |
| email       | Email Address      |
| username    | Username           |
| password    | Encrypted Password |

---

## Installation

### Clone Repository

```bash
git clone https://github.com/NagaJyothi126/Drug.git
cd Drug
```

### Install Dependencies

```bash
npm install
```

### Install Required Packages

```bash
npm install express mysql2 body-parser bcryptjs jsonwebtoken cors dotenv
```

### Configure Environment Variables

Create a file named `.env`

```env
PORT=3000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_PASSWORD
DB_NAME=dti_database

JWT_SECRET=DTI_SECRET_KEY
```

---

## Run Application

```bash
node server.js
```

Open:

```text
http://localhost:3000

## Application Workflow

1. User signs up using Name, Email, Username, Password, and Confirm Password.
2. User logs into the system.
3. User searches using Drug Name or Disease Name.
4. Backend sends query to MySQL database.
5. Retrieved results are displayed in a tabular format.
6. Drug-Gene interaction network is generated using Cytoscape.js.
7. User can download the generated graph as a PNG image.



## Project Structure

```text
Drug/
│
├── server.js
├── package.json
├── package-lock.json
├── README.md
├── .gitignore
├── .env
│
└── node_modules/

##Future Enhancements

* Advanced Drug Ranking System
* Multi-Gene Interaction Analysis
* PDF Report Generation
* Drug Recommendation Module
* Network Analysis Metrics
* AI-Based Drug Target Prediction
* Cloud Deployment


Project: Drug-Target Interaction Database for Neurological Disorders
