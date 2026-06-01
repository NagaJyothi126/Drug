const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
const PORT = 3000;
const SECRET = "DTI_SECRET_KEY";

app.use(cors());
app.use(bodyParser.json());

// ================= MYSQL CONNECTION =================
const db = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "Jyo2005@",
    database: "dti_database"
});

// ================= SIGNUP =================
app.post("/signup", async (req, res) => {
    const { name, email, username, password } = req.body;

    const hash = await bcrypt.hash(password, 10);

    db.query(
        "INSERT INTO users(name, email, username, password) VALUES (?,?,?,?)",
        [name, email, username, hash],
        (err) => {
            if (err) return res.send("Signup failed");
            res.send("Signup Success");
        }
    );
});

// ================= LOGIN =================
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE username=?",
        [username],
        async (err, result) => {
            if (err || result.length === 0)
                return res.send("User not found");

            const valid = await bcrypt.compare(password, result[0].password);

            if (!valid) return res.send("Wrong password");

            const token = jwt.sign({ user: username }, SECRET);
            res.json({ token });
        }
    );
});

// ================= SEARCH =================
app.get("/search", (req, res) => {
    const { drug = "", disease = "" } = req.query;

    db.query(
        `SELECT * FROM drug_target_interactions 
         WHERE drug_name LIKE ? AND disease_name LIKE ?`,
        [`%${drug}%`, `%${disease}%`],
        (err, result) => {
            if (err) return res.send(err);
            res.json(result);
        }
    );
});

// ================= FRONTEND =================
app.get("/", (req, res) => {
res.send(`
<!DOCTYPE html>
<html>
<head>
<title>Drug Target DB</title>
<script src="https://unpkg.com/cytoscape/dist/cytoscape.min.js"></script>

<style>
body { font-family: Arial; margin:0; background:#f4f4f4; }
header { background:#222; color:white; padding:10px; }
.container { padding:20px; }
input, button { padding:10px; margin:5px; }
#cy { width:100%; height:400px; background:white; margin-top:20px; }
table { width:100%; margin-top:20px; background:white; border-collapse:collapse; }
td,th { border:1px solid #ddd; padding:8px; }
</style>
<header style="display:flex;justify-content:space-between;align-items:center;">
    <h2>Drug Target Interaction Database</h2>

    <div>
        <button onclick="openLogin()">Login</button>
        <button onclick="openSignup()">Signup</button>
    </div>
</header>

</head>
<body>


<!-- LOGIN MODAL -->
<div id="loginBox" style="display:none;position:fixed;top:20%;left:35%;background:white;padding:20px;border:1px solid #ccc;">
    <h3>Login</h3>
    <input id="loginUser" placeholder="Username"><br><br>
    <input id="loginPass" type="password" placeholder="Password"><br><br>
    <button onclick="login()">Login</button>
    <button onclick="closeLogin()">Close</button>
</div>

<div id="signupBox" style="display:none;position:fixed;top:15%;left:35%;background:white;padding:20px;border:1px solid #ccc;width:300px;">
    <h3>Signup</h3>

    <input id="s_name" placeholder="Full Name"><br><br>
    <input id="s_email" placeholder="Email"><br><br>
    <input id="s_user" placeholder="Username"><br><br>
    <input id="s_pass" type="password" placeholder="Password"><br><br>
    <input id="s_cpass" type="password" placeholder="Confirm Password"><br><br>

    <button onclick="signup()">Signup</button>
    <button onclick="closeSignup()">Close</button>
</div>

<div class="container">

<h3>Search</h3>
<input id="drug" placeholder="Drug Name">
<input id="disease" placeholder="Disease Name">
<button onclick="searchData()">Search</button>

<div id="result"></div>
<div id="cy"></div>

<button onclick="download()">Download Graph</button>

</div>

<script>

let token = "";

// OPEN/CLOSE MODALS
function openLogin(){
    document.getElementById("loginBox").style.display = "block";
}

function closeLogin(){
    document.getElementById("loginBox").style.display = "none";
}

function openSignup(){
    document.getElementById("signupBox").style.display = "block";
}

function closeSignup(){
    document.getElementById("signupBox").style.display = "none";
}

// SIGNUP
async function signup(){

    let name = document.getElementById("s_name").value;
    let email = document.getElementById("s_email").value;
    let username = document.getElementById("s_user").value;
    let password = document.getElementById("s_pass").value;
    let cpass = document.getElementById("s_cpass").value;

    // validation
    if(password !== cpass){
        alert("Password and Confirm Password do not match!");
        return;
    }

    let res = await fetch("/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name,
            email,
            username,
            password
        })
    });

    let data = await res.text();

    alert(data);

    if(data.includes("Success")){
        closeSignup();

        // FORCE LOGIN AFTER SIGNUP
        openLogin();
    }
}

// LOGIN
async function login(){
    let username = document.getElementById("loginUser").value;
    let password = document.getElementById("loginPass").value;

    let res = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    });

    let data = await res.json();

    if(data.token){
        token = data.token;
        alert("Login successful!");
        closeLogin();
    } else {
        alert("Login failed");
    }
}

let cy = null;

async function searchData(){

let drug = document.getElementById("drug").value;
let disease = document.getElementById("disease").value;

let res = await fetch('/search?drug=' + drug + '&disease=' + disease);
let data = await res.json();

/* ================= TABLE ================= */
let html = "<table border='1'><tr>"
+ "<th>Disease</th>"
+ "<th>Drug</th>"
+ "<th>Protein</th>"
+ "<th>Gene</th>"
+ "<th>MW</th>"
+ "<th>Affinity</th>"
+ "<th>Score</th>"
+ "</tr>";

data.forEach(function(r){

html += "<tr>"
+ "<td>" + (r.disease_name || "") + "</td>"
+ "<td>" + (r.drug_name || "") + "</td>"
+ "<td>" + (r.target_protein || "") + "</td>"
+ "<td>" + (r.associated_gene || "") + "</td>"
+ "<td>" + (r.molecular_weight || "") + "</td>"
+ "<td>" + (r.binding_affinity || "") + "</td>"
+ "<td>" + (r.interaction_score || "") + "</td>"
+ "</tr>";

});

html += "</table>";

document.getElementById("result").innerHTML = html;

/* ================= GRAPH ================= */
let elements = [];
let nodeSet = new Set();

data.forEach((r) => {

    let drug = r.drug_name;
    let gene = r.associated_gene;

    let drugId = "drug_" + drug;
    let geneId = "gene_" + gene;

    // drug node
    if (!nodeSet.has(drugId)) {
        elements.push({
            data: {
                id: drugId,
                label: drug,
                type: "drug"
            }
        });
        nodeSet.add(drugId);
    }

    // gene node
    if (!nodeSet.has(geneId)) {
        elements.push({
            data: {
                id: geneId,
                label: gene,
                type: "gene"
            }
        });
        nodeSet.add(geneId);
    }

    // edge: Drug → Gene
    elements.push({
        data: {
            source: drugId,
            target: geneId
        }
    });

});


if(cy) cy.destroy();

cy = cytoscape({
    container: document.getElementById("cy"),
    elements: elements,

    style: [
        {
            selector: "node[type='drug']",
            style: {
                label: "data(label)",
                "background-color": "#ff4d4d",
                "width": 40,
                "height": 40
            }
        },
        {
            selector: "node[type='gene']",
            style: {
                label: "data(label)",
                "background-color": "#4da6ff"
            }
        },
        {
            selector: "edge",
            style: {
                "line-color": "#888",
                "width": 2
            }
        }
    ],

    layout: {
        name: "cose",
        animate: true,
        padding: 30,
        nodeRepulsion: 8000,
        idealEdgeLength: 120
    }
});

}

function download(){
    if(!cy) return;

    let png = cy.png({
        bg: "white"   // 👈 THIS FIXES BLACK BACKGROUND
    });

    let a = document.createElement("a");
    a.href = png;
    a.download = "drug_gene_network.png";
    a.click();
}

</script>

</body>
</html>
`);
});

// ================= START SERVER =================
app.listen(PORT, () => {
    console.log("Server running on http://localhost:" + PORT);
});