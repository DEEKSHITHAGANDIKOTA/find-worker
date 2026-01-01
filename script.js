const API = "http://localhost:5000/auth";

async function register() {
  const data = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    password: document.getElementById("password").value,
    phone: document.getElementById("phone").value,
    location: document.getElementById("location").value,
    category: document.getElementById("category").value,
    role: document.getElementById("role").value
  };

  console.log("Sending data:", data);

  try {
    const res = await fetch(API + "/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const responseData = await res.json();

    if (res.ok) {
      alert("Registration successful! Your OTP is: " + responseData.otp);
      localStorage.setItem("email", data.email);
      window.location.href = "otp.html";
    } else {
      alert("Registration failed: " + responseData.message);
    }
  } catch (error) {
    console.error("Registration error:", error);
    alert("An error occurred during registration. Please try again.");
  }
}



async function verifyOtp() {
  const email = localStorage.getItem("email");
  const otp = document.getElementById("otp").value;

  const res = await fetch(API + "/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, otp })
  });

  if (res.ok) {
    alert("Registration successful");
    window.location.href = "login.html";
  } else {
    alert("Invalid OTP");
  }
}

async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const res = await fetch(API + "/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  if (res.ok) {
    const user = await res.json();
    localStorage.setItem("user", JSON.stringify(user));
    window.location.href = "welcome.html";
  } else {
    alert("Invalid email or password");
  }
}

async function searchWorkers() {
  const loc = document.getElementById("loc").value;
  const cat = document.getElementById("cat").value;

  const res = await fetch(`${API}/workers?location=${loc}&category=${cat}`);
  const data = await res.json();

  const div = document.getElementById("workers");
  div.innerHTML = "<h3>Workers Found</h3>";

  if (data.length === 0) {
    div.innerHTML += "<p>No workers found</p>";
    return;
  }

  data.forEach(w => {
    div.innerHTML += `
      <div class="worker">
        <p><b>${w.name}</b> – ${w.category}</p>
        <p>${w.location}</p>
        <p>Phone: ${maskPhone(w.phone)}</p>
        <button class="btn" onclick="contact('${w.phone}')">Contact</button>
      </div>
    `;
  });
}

function contact(phone) {
  const message = encodeURIComponent("Hi, I am looking for a worker in your category.");
  window.open(`https://wa.me/91${phone}?text=${message}`, "_blank");
}

function maskPhone(phone) {
  if (!phone) return "N/A";
  return phone.slice(0, 2) + "******" + phone.slice(-2);
}

function logout() {
  localStorage.removeItem("user");
  window.location.href = "login.html";
}

async function displayAllWorkers() {
  const res = await fetch(`${API}/workers`);
  const data = await res.json();

  const div = document.getElementById("workers");

  if (data.length === 0) {
    div.innerHTML = "<p>No workers registered yet</p>";
    return;
  }

  div.innerHTML = "";
  data.forEach(w => {
    div.innerHTML += `
      <div class="worker">
        <p><b><i class="fas fa-user"></i> ${w.name || 'N/A'}</b> – <i class="fas fa-tools"></i> ${w.category || 'N/A'}</p>
        <p><i class="fas fa-map-marker-alt"></i> ${w.location || 'N/A'}</p>
        <p><i class="fas fa-phone"></i> ${maskPhone(w.phone)}</p>
        <button class="btn" onclick="contact('${w.phone}')"><i class="fab fa-whatsapp"></i> Contact</button>
      </div>
    `;
  });
}

async function searchByFilters() {
  const category = document.getElementById("searchCategory").value;
  const location = document.getElementById("searchLocation").value;
  const title = document.getElementById("workersTitle");

  let url = `${API}/workers`;
  let params = [];

  if (category) params.push(`category=${encodeURIComponent(category)}`);
  if (location) params.push(`location=${encodeURIComponent(location)}`);

  if (params.length > 0) {
    url += '?' + params.join('&');
  }

  // Update title based on filters
  let titleText = "All Registered Workers";
  if (category && location) {
    titleText = `${category} Workers in ${location}`;
  } else if (category) {
    titleText = `Workers in ${category}`;
  } else if (location) {
    titleText = `Workers in ${location}`;
  }
  title.textContent = titleText;

  const res = await fetch(url);
  const data = await res.json();

  const div = document.getElementById("workers");

  if (data.length === 0) {
    let noResultsText = "No workers registered yet";
    if (category && location) {
      noResultsText = `No ${category} workers found in ${location}`;
    } else if (category) {
      noResultsText = `No workers found in ${category}`;
    } else if (location) {
      noResultsText = `No workers found in ${location}`;
    }
    div.innerHTML = `<p>${noResultsText}</p>`;
    return;
  }

  div.innerHTML = "";
  data.forEach(w => {
    div.innerHTML += `
      <div class="worker">
        <p><b>${w.name}</b> – ${w.category}</p>
        <p>${w.location}</p>
        <p>Phone: ${maskPhone(w.phone)}</p>
        <button class="btn" onclick="contact('${w.phone}')">Contact</button>
      </div>
    `;
  });
}

async function postJob() {
  const title = document.getElementById("jobTitle").value;
  const description = document.getElementById("jobDescription").value;
  const category = document.getElementById("jobCategory").value;
  const location = document.getElementById("jobLocation").value;
  const budget = document.getElementById("jobBudget").value;

  const user = JSON.parse(localStorage.getItem("user"));

  const res = await fetch(`${API}/jobs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "user": JSON.stringify(user)
    },
    body: JSON.stringify({ title, description, category, location, budget: parseFloat(budget) })
  });

  if (res.ok) {
    alert("Job posted successfully!");
    window.location.reload();
  } else {
    alert("Failed to post job");
  }
}

async function displayJobs() {
  const res = await fetch(`${API}/jobs`);
  const jobs = await res.json();

  const div = document.getElementById("jobsList");
  if (jobs.length === 0) {
    div.innerHTML = "<p>No jobs available</p>";
    return;
  }

  div.innerHTML = "";
  jobs.forEach(job => {
    div.innerHTML += `
      <div class="job-card">
        <h3>${job.title}</h3>
        <p>${job.description}</p>
        <p><strong>Category:</strong> ${job.category}</p>
        <p><strong>Location:</strong> ${job.location}</p>
        <p><strong>Budget:</strong> ₹${job.budget}</p>
        <p><strong>Posted by:</strong> ${job.employer.name}</p>
        <button class="btn" onclick="applyToJob('${job._id}')">Apply</button>
      </div>
    `;
  });
}

async function applyToJob(jobId) {
  const user = JSON.parse(localStorage.getItem("user"));

  const res = await fetch(`${API}/jobs/${jobId}/apply`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "user": JSON.stringify(user)
    }
  });

  if (res.ok) {
    alert("Applied successfully!");
  } else {
    const error = await res.json();
    alert(error.message);
  }
}

async function displayMyJobs() {
  const user = JSON.parse(localStorage.getItem("user"));

  const res = await fetch(`${API}/myjobs`, {
    headers: {
      "user": JSON.stringify(user)
    }
  });

  const jobs = await res.json();

  const postedDiv = document.getElementById("posted");
  const applicationsDiv = document.getElementById("applications");

  if (user.role === 'Employer') {
    postedDiv.innerHTML = "";
    if (jobs.length === 0) {
      postedDiv.innerHTML = '<div class="empty-state"><i class="fas fa-briefcase fa-4x"></i><h3>No Jobs Posted Yet</h3><p>You haven\'t posted any jobs yet. Start by posting your first job to find skilled workers.</p><button class="btn" onclick="postNewJob()">Post New Job</button></div>';
    } else {
      jobs.forEach(job => {
        postedDiv.innerHTML += `
          <div class="job-card">
            <h3>${job.title}</h3>
            <p>${job.description}</p>
            <p>Applicants: ${job.applicants.length}</p>
          </div>
        `;
      });
    }
    applicationsDiv.innerHTML = '<div class="empty-state"><i class="fas fa-paper-plane fa-4x"></i><h3>No Applications Yet</h3><p>You haven\'t applied for any jobs yet. Browse available jobs and submit your applications.</p><button class="btn" onclick="browseJobs()">Browse Jobs</button></div>';
  } else {
    applicationsDiv.innerHTML = "";
    if (jobs.length === 0) {
      applicationsDiv.innerHTML = '<div class="empty-state"><i class="fas fa-paper-plane fa-4x"></i><h3>No Applications Yet</h3><p>You haven\'t applied for any jobs yet. Browse available jobs and submit your applications.</p><button class="btn" onclick="browseJobs()">Browse Jobs</button></div>';
    } else {
      jobs.forEach(job => {
        applicationsDiv.innerHTML += `
          <div class="job-card">
            <h3>${job.title}</h3>
            <p>${job.description}</p>
            <p>Employer: ${job.employer.name}</p>
          </div>
        `;
      });
    }
    postedDiv.innerHTML = '<div class="empty-state"><i class="fas fa-briefcase fa-4x"></i><h3>No Jobs Posted Yet</h3><p>You haven\'t posted any jobs yet. Start by posting your first job to find skilled workers.</p><button class="btn" onclick="postNewJob()">Post New Job</button></div>';
  }
}
