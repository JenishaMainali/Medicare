
import { useEffect, useState } from "react";
import "./App.css";

const DEMO_USERS = [
  {
    name: "Dr. Sharma",
    email: "doctor@medicare.com",
    password: "doctor123",
    role: "doctor"
  },
  {
    name: "Dr. Anjali",
    email: "anjali@medicare.com",
    password: "anjali123",
    role: "doctor"
  },
  {
    name: "Dr. Prakash",
    email: "prakash@medicare.com",
    password: "prakash123",
    role: "doctor"
  },
  {
    name: "Dr. Mehta",
    email: "mehta@medicare.com",
    password: "mehta123",
    role: "doctor"
  },
  {
    name: "Hospital Admin",
    email: "admin@medicare.com",
    password: "admin123",
    role: "admin"
  }
];

const DOCTORS = [
  "Dr. Sharma",
  "Dr. Anjali",
  "Dr. Prakash",
  "Dr. Mehta"
];

function getSavedData(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function formatDate(date) {
  return new Date(date).toLocaleString();
}

export default function App() {
  const [page, setPage] = useState("home");
  const [authRole, setAuthRole] = useState("patient");
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const [adminEditingUserEmail, setAdminEditingUserEmail] = useState("");
  const [adminEditUserForm, setAdminEditUserForm] = useState({ name: "", phone: "" });

  const [users, setUsers] = useState(() => [
    ...DEMO_USERS,
    ...getSavedData("medicareUsers")
  ]);

  const [appointments, setAppointments] = useState(() =>
    getSavedData("medicareAppointments")
  );

  const [reports, setReports] = useState(() =>
    getSavedData("medicareReports")
  );

  const [messages, setMessages] = useState(() =>
    getSavedData("medicareMessages")
  );

  const [followUps, setFollowUps] = useState(() =>
    getSavedData("medicareFollowUps")
  );

  // Doctor applications remain separate from active user accounts until approved.
  const [doctorApplications, setDoctorApplications] = useState(() =>
    getSavedData("medicareDoctorApplications")
  );

  const [doctorApplyForm, setDoctorApplyForm] = useState({
    name: "",
    email: "",
    phone: "",
    specialization: "",
    licenseNumber: "",
    password: "",
    confirmPassword: ""
  });

  const [doctorDocuments, setDoctorDocuments] = useState({
    degree: null,
    license: null,
    identity: null
  });

  const [followUpForm, setFollowUpForm] = useState({
    patientEmail: "",
    date: "",
    note: ""
  });

  const [login, setLogin] = useState({
    email: "",
    password: ""
  });

  const [register, setRegister] = useState({
    name: "",
    email: "",
    phone: "",
    age: "",
    gender: "",
    password: "",
    confirmPassword: ""
  });

  const [appointment, setAppointment] = useState({
    doctor: "",
    department: "",
    date: "",
    time: "",
    reason: ""
  });

  const [selectedDoctor, setSelectedDoctor] = useState("Dr. Sharma");
  const [selectedPatient, setSelectedPatient] = useState("");
  const [chatText, setChatText] = useState("");

  // Include newly approved doctors in patient booking and chat lists.
  const availableDoctors = [
    ...new Set([
      ...DOCTORS,
      ...users.filter((u) => u.role === "doctor").map((u) => u.name)
    ])
  ];

  // SAVE DATA

  useEffect(() => {
    localStorage.setItem(
      "medicareUsers",
      JSON.stringify(
        users.filter(
          (u) => !DEMO_USERS.some((d) => d.email === u.email)
        )
      )
    );
  }, [users]);

  useEffect(() => {
    localStorage.setItem(
      "medicareAppointments",
      JSON.stringify(appointments)
    );
  }, [appointments]);

  useEffect(() => {
    try {
      localStorage.setItem("medicareReports", JSON.stringify(reports));
    } catch {
      setMessage("Storage is full. Please delete some old reports.");
    }
  }, [reports]);

  useEffect(() => {
    try {
      localStorage.setItem("medicareMessages", JSON.stringify(messages));
    } catch {
      setMessage("Storage is full. Please remove some old messages.");
    }
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("medicareFollowUps", JSON.stringify(followUps));
  }, [followUps]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "medicareDoctorApplications",
        JSON.stringify(doctorApplications)
      );
    } catch {
      setMessage("Doctor application storage is full. Remove old applications or use backend file storage.");
    }
  }, [doctorApplications]);

  // NAVIGATION

  function navigate(nextPage) {
    setPage(nextPage);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // REGISTRATION

  function handleRegister(e) {
    e.preventDefault();

    if (register.password !== register.confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    if (register.password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    const email = register.email.trim().toLowerCase();

    if (users.some((u) => u.email.toLowerCase() === email)) {
      setMessage("This email is already registered.");
      return;
    }

    const newUser = {
      name: register.name.trim(),
      email,
      phone: register.phone,
      age: register.age,
      gender: register.gender,
      password: register.password,
      role: "patient"
    };

    setUsers((old) => [...old, newUser]);
    setUser(newUser);

    setRegister({
      name: "",
      email: "",
      phone: "",
      age: "",
      gender: "",
      password: "",
      confirmPassword: ""
    });

    navigate("dashboard");
  }

  // DOCTOR APPLICATION AND DOCUMENT UPLOAD

  function handleDoctorDocumentChange(e, documentKey) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowed.includes(file.type)) {
      setMessage("Please upload PDF, JPG or PNG documents only.");
      e.target.value = "";
      return;
    }

    // Keep prototype uploads small because browser localStorage is limited.
    if (file.size > 700 * 1024) {
      setMessage("Each verification document must be 700 KB or smaller.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setDoctorDocuments((old) => ({
        ...old,
        [documentKey]: {
          name: file.name,
          type: file.type,
          data: reader.result
        }
      }));
      setMessage("");
    };
    reader.onerror = () => setMessage("Unable to read this document. Please try again.");
    reader.readAsDataURL(file);
  }

  function handleDoctorApplication(e) {
    e.preventDefault();
    const email = doctorApplyForm.email.trim().toLowerCase();

    if (doctorApplyForm.password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }
    if (doctorApplyForm.password !== doctorApplyForm.confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }
    if (!doctorDocuments.degree || !doctorDocuments.license) {
      setMessage("Please upload both your medical degree and medical license.");
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === email) || doctorApplications.some((a) => a.email === email)) {
      setMessage("This email already has an account or application.");
      return;
    }

    const application = {
      id: Date.now(),
      name: doctorApplyForm.name.trim(),
      email,
      phone: doctorApplyForm.phone.trim(),
      specialization: doctorApplyForm.specialization.trim(),
      licenseNumber: doctorApplyForm.licenseNumber.trim(),
      // Demo-only: production authentication must hash passwords on a server.
      password: doctorApplyForm.password,
      documents: doctorDocuments,
      status: "Pending",
      submittedAt: new Date().toISOString()
    };

    setDoctorApplications((old) => [...old, application]);
    setDoctorApplyForm({
      name: "", email: "", phone: "", specialization: "",
      licenseNumber: "", password: "", confirmPassword: ""
    });
    setDoctorDocuments({ degree: null, license: null, identity: null });
    setAuthRole("doctor");
    navigate("login");
    setMessage("Your application has been submitted. You can sign in after the admin verifies and approves your documents.");
  }

  function approveDoctorApplication(applicationId) {
    const application = doctorApplications.find((a) => a.id === applicationId);
    if (!application || application.status !== "Pending") return;
    if (users.some((u) => u.email.toLowerCase() === application.email.toLowerCase())) {
      setMessage("An account with this email already exists. Please review this application manually.");
      return;
    }

    const approvedDoctor = {
      name: application.name,
      email: application.email,
      phone: application.phone,
      password: application.password,
      role: "doctor",
      specialization: application.specialization,
      licenseNumber: application.licenseNumber,
      verified: true
    };
    setUsers((old) => [...old, approvedDoctor]);
    setDoctorApplications((old) => old.map((a) =>
      a.id === applicationId
        ? { ...a, status: "Approved", reviewedAt: new Date().toISOString() }
        : a
    ));
    setMessage(`${application.name} has been approved and can now log in.`);
  }

  function rejectDoctorApplication(applicationId) {
    setDoctorApplications((old) => old.map((a) =>
      a.id === applicationId && a.status === "Pending"
        ? { ...a, status: "Rejected", reviewedAt: new Date().toISOString() }
        : a
    ));
    setMessage("Doctor application rejected.");
  }

  // LOGIN

  function handleLogin(e) {
    e.preventDefault();

    const found = users.find(
      (u) =>
        u.email.toLowerCase() === login.email.trim().toLowerCase() &&
        u.password === login.password
    );

    const requiredRole = authRole;

    if (!found || found.role !== requiredRole) {
      setMessage("Incorrect email, password or account type.");
      return;
    }

    setUser(found);
    setLogin({ email: "", password: "" });

    if (found.role === "doctor") {
      setSelectedPatient("");
    }

    navigate("dashboard");
  }

  function logout() {
    setUser(null);
    setSelectedPatient("");
    setChatText("");
    navigate("home");
  }

  // APPOINTMENT BOOKING

  function bookAppointment(e) {
    e.preventDefault();

    if (
      !user ||
      !appointment.doctor ||
      !appointment.department ||
      !appointment.date ||
      !appointment.time
    ) {
      setMessage("Please complete all required fields.");
      return;
    }

    const chosenDate = new Date(`${appointment.date}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (chosenDate < today) {
      setMessage("Please select today or a future date.");
      return;
    }

    const patientCount = appointments.filter(
      (a) => a.patientEmail === user.email
    ).length;

    const newAppointment = {
      id: Date.now(),
      token: `MC-${String(patientCount + 1).padStart(3, "0")}`,
      patientName: user.name,
      patientEmail: user.email,
      doctor: appointment.doctor,
      department: appointment.department,
      date: appointment.date,
      time: appointment.time,
      reason: appointment.reason,
      status: "Pending"
    };

    setAppointments((old) => [...old, newAppointment]);

    setAppointment({
      doctor: "",
      department: "",
      date: "",
      time: "",
      reason: ""
    });

    navigate("tokens");
    setMessage("Appointment booked successfully!");
  }

  // DOCTOR APPOINTMENT MANAGEMENT

  function updateAppointmentStatus(id, status) {
    setAppointments((old) =>
      old.map((a) =>
        a.id === id ? { ...a, status } : a
      )
    );

    setMessage(`Appointment marked as ${status}.`);
  }

  // DOCTOR FOLLOW-UP MANAGEMENT

  function createFollowUp(e) {
    e.preventDefault();

    if (!followUpForm.patientEmail || !followUpForm.date || !followUpForm.note.trim()) {
      setMessage("Please select a patient, follow-up date and note.");
      return;
    }

    const patient = users.find(
      (u) => u.email === followUpForm.patientEmail && u.role === "patient"
    );

    if (!patient) {
      setMessage("Patient account not found.");
      return;
    }

    const hasAppointment = appointments.some(
      (a) => a.patientEmail === patient.email && a.doctor === user?.name
    );

    if (!hasAppointment) {
      setMessage("You can only create follow-ups for your assigned patients.");
      return;
    }

    const newFollowUp = {
      id: Date.now(),
      patientEmail: patient.email,
      patientName: patient.name,
      doctor: user.name,
      date: followUpForm.date,
      note: followUpForm.note.trim(),
      status: "Pending",
      createdAt: new Date().toISOString()
    };

    setFollowUps((old) => [...old, newFollowUp]);
    setFollowUpForm({ patientEmail: "", date: "", note: "" });
    setMessage("Patient follow-up saved successfully.");
  }

  function updateFollowUpStatus(id, status) {
    setFollowUps((old) =>
      old.map((item) =>
        item.id === id && item.doctor === user?.name
          ? { ...item, status }
          : item
      )
    );
    setMessage(`Follow-up marked as ${status.toLowerCase()}.`);
  }

  // REPORT UPLOAD

  function uploadReport(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = [
      "application/pdf",
      "image/jpeg",
      "image/png"
    ];

    if (!allowed.includes(file.type)) {
      setMessage("Please upload a PDF, JPG or PNG file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("File size must be 5 MB or less.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const newReport = {
        id: Date.now(),
        patientEmail: user.email,
        patientName: user.name,
        name: file.name,
        type: file.type,
        data: reader.result,
        date: new Date().toLocaleDateString()
      };

      setReports((old) => [...old, newReport]);
      setMessage("Medical report uploaded successfully.");
      e.target.value = "";
    };

    reader.onerror = () => {
      setMessage("Unable to read this file. Please try again.");
    };

    reader.readAsDataURL(file);
  }

  function deleteReport(id) {
    setReports((old) => old.filter((r) => r.id !== id));
    setMessage("Report deleted.");
  }

  // CHAT SYSTEM

  function sendChatMessage(e) {
    e.preventDefault();

    const text = chatText.trim();

    if (!text || !user) return;

    let patientEmail;
    let patientName;
    let doctor;

    if (user.role === "patient") {
      patientEmail = user.email;
      patientName = user.name;
      doctor = selectedDoctor;
    } else if (user.role === "doctor") {
      if (!selectedPatient) {
        setMessage("Please select a patient first.");
        return;
      }

      const patient = users.find(
        (u) => u.email === selectedPatient
      );

      if (!patient) {
        setMessage("Patient account not found.");
        return;
      }

      patientEmail = patient.email;
      patientName = patient.name;
      doctor = user.name;
    } else {
      return;
    }

    const newMessage = {
      id: Date.now() + Math.random(),
      patientEmail,
      patientName,
      doctor,
      senderEmail: user.email,
      senderName: user.name,
      senderRole: user.role,
      text,
      date: new Date().toISOString()
    };

    setMessages((old) => [...old, newMessage]);
    setChatText("");
    setMessage("");
  }

  const myAppointments = appointments.filter(
    (a) => a.patientEmail === user?.email
  );

  const myReports = reports.filter(
    (r) => r.patientEmail === user?.email
  );

  const doctorAppointments = appointments.filter(
    (a) => a.doctor === user?.name
  );

  const doctorReports = reports.filter((r) =>
    doctorAppointments.some(
      (a) => a.patientEmail === r.patientEmail
    )
  );

  const doctorMessages = messages.filter(
    (m) => m.doctor === user?.name
  );

  const doctorFollowUps = followUps.filter(
    (item) => item.doctor === user?.name
  );

  const patientMessages = messages.filter(
    (m) =>
      m.patientEmail === user?.email &&
      m.doctor === selectedDoctor
  );

  // Show every patient assigned through an appointment, even before the first chat.
  const chatPatients = [
    ...new Map(
      [
        ...doctorAppointments.map((a) => ({
          email: a.patientEmail,
          name: a.patientName
        })),
        ...doctorMessages.map((m) => ({
          email: m.patientEmail,
          name: m.patientName
        }))
      ].map((patient) => [patient.email, patient])
    ).values()
  ];

  // HEADER

  function Header() {
    return (
      <header className="navbar">
        <button className="logo" onClick={() => navigate("home")}>
          <span className="logo-icon">✚</span>
          MediCare<span className="logo-dot">.</span>
        </button>

        <nav className="nav-links" aria-label="Main navigation">
          <a href="#home" onClick={() => navigate("home")}>Home</a>
          <a href="#services" onClick={() => navigate("home")}>Services</a>
          <a href="#about" onClick={() => navigate("home")}>About</a>
        </nav>

        <div className="nav-actions">
          <button className="login-link" onClick={() => navigate("login")}>
            Sign In
          </button>
          <button className="nav-btn" onClick={() => navigate("register")}>
            Create Account
          </button>
        </div>
      </header>
    );
  }

  // HOME PAGE

  function HomePage() {
    return (
      <div className="website" id="home">
        {Header()}

        <section className="hero">
          <div>
            <div className="hero-label">
              <span /> YOUR HEALTH, OUR PRIORITY
            </div>

            <h1>Better Care for a <span>Healthier</span> Life.</h1>

            <p className="hero-description">
              Welcome to MediCare Hospital. Access quality healthcare,
              book appointments with experienced doctors and manage
              your medical information in one place.
            </p>

            <div className="hero-actions">
              <button className="primary-btn" onClick={() => navigate("login")}>
                Book an Appointment →
              </button>
              <a className="hero-secondary-link" href="#services">Explore Services ↓</a>
            </div>

            <div className="hero-features">
              <div><span>✓</span> Experienced Doctors</div>
              <div><span>✓</span> Quality Healthcare</div>
              <div><span>✓</span> Easy Appointments</div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="image-decoration" />
            <img
              src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80"
              alt="Hospital healthcare"
            />

            <div className="floating-card">
              <div className="floating-icon">+</div>
              <div>
                <strong>Your Health Matters</strong>
                <p>Care you can trust</p>
              </div>
            </div>
          </div>
        </section>

        <section className="info-strip">
          <div><h2>24/7</h2><p>Patient Support</p></div>
          <div><h2>Expert</h2><p>Medical Team</p></div>
          <div><h2>Easy</h2><p>Online Booking</p></div>
          <div><h2>Safe</h2><p>Patient Care</p></div>
        </section>

        <section className="section" id="services">
          <div className="section-heading">
            <span className="section-label">OUR SERVICES</span>
            <h2>Healthcare Made Easier</h2>
            <p>Manage your healthcare needs through our online system.</p>
          </div>

          <div className="service-grid">
            {[
              ["🩺", "Doctor Consultation", "Connect with doctors and arrange appointments."],
              ["📅", "Online Appointment", "Book appointments from the comfort of your home."],
              ["🎫", "Digital Token", "View your appointment token and schedule."],
              ["📄", "Medical Reports", "Upload and access your medical documents."],
              ["💬", "Doctor Chat", "Communicate with your doctor through messages."]
            ].map(([icon, title, description]) => (
              <div className="service-card" key={title}>
                <div className="service-icon">{icon}</div>
                <h3>{title}</h3>
                <p>{description}</p>
                <button onClick={() => navigate("login")}>Get Started →</button>
              </div>
            ))}
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="about-content">
            <span className="section-label">ABOUT MEDICARE</span>
            <h2>We Care About Your Health</h2>
            <p>
              MediCare Hospital Management System helps patients
              register, book appointments, view tokens, upload
              medical reports and communicate with doctors.
            </p>
            <button className="primary-btn" onClick={() => navigate("register")}>
              Join MediCare →
            </button>
          </div>

          <div className="about-box">
            <div className="about-box-icon">✚</div>
            <h3>Healthcare for Everyone</h3>
            <p>
              Our goal is to make hospital services more accessible,
              organized and convenient for patients and staff.
            </p>
            <div className="about-box-line" />
            <strong>Care • Trust • Service</strong>
          </div>
        </section>

        <footer className="footer">
          <div className="footer-main">
            <div>
              <div className="footer-logo">✚ MediCare.</div>
              <p>Your health is our priority. Thank you for choosing MediCare.</p>
            </div>

            <div>
              <h3>Explore</h3>
              <button onClick={() => navigate("home")}>Home</button>
              <button onClick={() => navigate("home")}>Hospital Services</button>
              <button onClick={() => navigate("home")}>About MediCare</button>
            </div>

            <div>
              <h3>Portal Access</h3>
              <button onClick={() => navigate("login")}>Sign In</button>
              <button onClick={() => navigate("register")}>Patient Registration</button>
              <button onClick={() => navigate("doctorApply")}>Doctor Application</button>
            </div>
          </div>

          <div className="footer-bottom">
            <p>© 2026 MediCare Hospital Management System</p>
            <p>Designed for healthcare access and convenience.</p>
          </div>
        </footer>
      </div>
    );
  }

  // LOGIN AND REGISTER

  function AuthPage() {
    const isRegister = page === "register";
    const isDoctorApply = page === "doctorApply";

    const role = authRole.charAt(0).toUpperCase() + authRole.slice(1);

    return (
      <div className="auth-page">
        <div className="auth-brand">
          <button className="logo" onClick={() => navigate("home")}>
            ✚ MediCare<span className="logo-dot">.</span>
          </button>

          <div>
            <h2>Your Health, Our Priority.</h2>
            <p>Access healthcare services with a simple and secure experience.</p>
          </div>

          <p className="auth-brand-footer">
            MediCare Hospital Management System
          </p>
        </div>

        <div className="auth-form-side">
          <button className="back-button" onClick={() => navigate("home")}>
            ← Back to Home
          </button>

          <div className="auth-card">
            <div className="auth-symbol">✚</div>

            <h2>
              {isRegister
                ? "Create Patient Account"
                : isDoctorApply
                  ? "Doctor Verification Application"
                  : "Sign In to MediCare"}
            </h2>

            <p className="auth-subtitle">
              {isRegister
                ? "Fill in your details to create your account."
                : isDoctorApply
                  ? "Submit your professional details and certificates for admin verification."
                  : `Sign in to your ${role.toLowerCase()} portal to continue.`}
            </p>

            {message && <div className="form-message">{message}</div>}

            {!isRegister && !isDoctorApply && (
              <div className="auth-role-picker">
                <span className="auth-role-label">SIGN IN AS</span>
                <div className="auth-role-options">
                  {[
                    ["patient", "Patient"],
                    ["doctor", "Doctor"],
                    ["admin", "Admin"]
                  ].map(([value, label]) => (
                    <button
                      type="button"
                      key={value}
                      className={`auth-role-option ${authRole === value ? "active" : ""}`}
                      onClick={() => {
                        setAuthRole(value);
                        setMessage("");
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isRegister ? (
              <form onSubmit={handleRegister}>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Full Name</label>
                    <input
                      required
                      value={register.name}
                      onChange={(e) =>
                        setRegister({ ...register, name: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label>Email Address</label>
                    <input
                      required
                      type="email"
                      value={register.email}
                      onChange={(e) =>
                        setRegister({ ...register, email: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label>Phone Number</label>
                    <input
                      required
                      type="tel"
                      value={register.phone}
                      onChange={(e) =>
                        setRegister({ ...register, phone: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label>Age</label>
                    <input
                      required
                      type="number"
                      min="1"
                      value={register.age}
                      onChange={(e) =>
                        setRegister({ ...register, age: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label>Gender</label>
                    <select
                      required
                      value={register.gender}
                      onChange={(e) =>
                        setRegister({ ...register, gender: e.target.value })
                      }
                    >
                      <option value="">Select gender</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label>Password</label>
                    <input
                      required
                      type="password"
                      value={register.password}
                      onChange={(e) =>
                        setRegister({ ...register, password: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field full">
                    <label>Confirm Password</label>
                    <input
                      required
                      type="password"
                      value={register.confirmPassword}
                      onChange={(e) =>
                        setRegister({
                          ...register,
                          confirmPassword: e.target.value
                        })
                      }
                    />
                  </div>
                </div>

                <button className="form-submit">Create Account</button>
              </form>
            ) : isDoctorApply ? (
              <form onSubmit={handleDoctorApplication}>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Full Name (as on certificate)</label>
                    <input required value={doctorApplyForm.name} onChange={(e) => setDoctorApplyForm({ ...doctorApplyForm, name: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Email Address</label>
                    <input required type="email" value={doctorApplyForm.email} onChange={(e) => setDoctorApplyForm({ ...doctorApplyForm, email: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Phone Number</label>
                    <input required type="tel" value={doctorApplyForm.phone} onChange={(e) => setDoctorApplyForm({ ...doctorApplyForm, phone: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Specialization</label>
                    <input required placeholder="e.g. Cardiology" value={doctorApplyForm.specialization} onChange={(e) => setDoctorApplyForm({ ...doctorApplyForm, specialization: e.target.value })} />
                  </div>
                  <div className="form-field full">
                    <label>Medical Council Registration / License Number</label>
                    <input required value={doctorApplyForm.licenseNumber} onChange={(e) => setDoctorApplyForm({ ...doctorApplyForm, licenseNumber: e.target.value })} />
                  </div>
                  <div className="form-field full">
                    <label>Medical Degree Certificate (required: PDF, JPG or PNG; max 700 KB)</label>
                    <input required type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => handleDoctorDocumentChange(e, "degree")} />
                    {doctorDocuments.degree && <small>Selected: {doctorDocuments.degree.name}</small>}
                  </div>
                  <div className="form-field full">
                    <label>Medical Council License / Registration Certificate (required)</label>
                    <input required type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => handleDoctorDocumentChange(e, "license")} />
                    {doctorDocuments.license && <small>Selected: {doctorDocuments.license.name}</small>}
                  </div>
                  <div className="form-field full">
                    <label>Identity Document (optional)</label>
                    <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => handleDoctorDocumentChange(e, "identity")} />
                    {doctorDocuments.identity && <small>Selected: {doctorDocuments.identity.name}</small>}
                  </div>
                  <div className="form-field">
                    <label>Create Password</label>
                    <input required type="password" minLength="6" value={doctorApplyForm.password} onChange={(e) => setDoctorApplyForm({ ...doctorApplyForm, password: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Confirm Password</label>
                    <input required type="password" value={doctorApplyForm.confirmPassword} onChange={(e) => setDoctorApplyForm({ ...doctorApplyForm, confirmPassword: e.target.value })} />
                  </div>
                </div>
                <p className="auth-subtitle">Your account stays pending until an administrator checks your documents. Do not upload documents you are not authorized to share.</p>
                <button className="form-submit" type="submit">Submit for Verification</button>
              </form>
            ) : (
              <form onSubmit={handleLogin}>
                <div className="form-field">
                  <label>Email Address</label>
                  <input
                    required
                    type="email"
                    value={login.email}
                    onChange={(e) =>
                      setLogin({ ...login, email: e.target.value })
                    }
                  />
                </div>

                <div className="form-field">
                  <label>Password</label>
                  <input
                    required
                    type="password"
                    value={login.password}
                    onChange={(e) =>
                      setLogin({ ...login, password: e.target.value })
                    }
                  />
                </div>

                <button className="form-submit">Login</button>
              </form>
            )}

            {isRegister ? (
              <p className="auth-switch">
                Already have an account?{" "}
                <button onClick={() => navigate("login")}>Login</button>
              </p>
            ) : isDoctorApply ? (
              <p className="auth-switch">
                Already approved?{" "}
                <button onClick={() => { setAuthRole("doctor"); navigate("login"); }}>Doctor Sign In</button>
              </p>
            ) : authRole === "doctor" ? (
              <p className="auth-switch">
                New to MediCare?{" "}
                <button onClick={() => navigate("doctorApply")}>Apply as a doctor</button>
              </p>
            ) : authRole === "patient" ? (
              <p className="auth-switch">
                Don't have an account?{" "}
                <button onClick={() => navigate("register")}>Create patient account</button>
              </p>
            ) : (
              <p className="auth-switch">Admin access is restricted to authorized hospital administrators.</p>
            )}

            {!isRegister && !isDoctorApply && (
              <div className="demo-credentials">
                <strong>Demo {role} credentials</strong>

                {role === "Doctor" ? (
                  <p>
                    Sharma: doctor@medicare.com / doctor123<br />
                    Anjali: anjali@medicare.com / anjali123<br />
                    Prakash: prakash@medicare.com / prakash123<br />
                    Mehta: mehta@medicare.com / mehta123
                  </p>
                ) : role === "Admin" ? (
                  <p>Email: admin@medicare.com<br />Password: admin123</p>
                ) : (
                  <p>Create a patient account using Register first.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // PATIENT SIDEBAR

  function Sidebar() {
    const links = [
      ["dashboard", "▦  Dashboard"],
      ["book", "＋  Book Appointment"],
      ["tokens", "▤  My Tokens"],
      ["reports", "▧  Medical Reports"],
      ["chat", "💬  Chat with Doctor"],
      ["profile", "◉  My Profile"]
    ];

    return (
      <aside className="dashboard-sidebar">
        <button className="logo" onClick={() => navigate("dashboard")}>
          ✚ MediCare.
        </button>

        <p className="sidebar-label">PATIENT MENU</p>

        {links.map(([target, label]) => (
          <button
            key={target}
            className={page === target ? "sidebar-active" : ""}
            onClick={() => navigate(target)}
          >
            {label}
          </button>
        ))}

        <div className="sidebar-bottom">
          <p className="sidebar-user">{user?.name}</p>
          <button onClick={logout}>↪ Logout</button>
        </div>
      </aside>
    );
  }

  // PATIENT DASHBOARD

  function PatientDashboard() {
    return (
      <>
        <div className="welcome-heading">
          <h1>Welcome, {user?.name}!</h1>
          <p>Here is an overview of your healthcare activity.</p>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <p>Appointments</p>
            <h2>{myAppointments.length}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🎫</div>
            <p>Tokens</p>
            <h2>{myAppointments.length}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📄</div>
            <p>Medical Reports</p>
            <h2>{myReports.length}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon">💬</div>
            <p>Messages</p>
            <h2>
              {messages.filter((m) => m.patientEmail === user.email).length}
            </h2>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-panel">
            <h3>Quick Actions</h3>
            <p>Choose a service to continue.</p>

            <div className="quick-actions">
              <button onClick={() => navigate("book")}>＋ Book Appointment</button>
              <button onClick={() => navigate("tokens")}>🎫 View My Token</button>
              <button onClick={() => navigate("reports")}>📄 Upload Medical Report</button>
              <button onClick={() => navigate("chat")}>💬 Chat with Doctor</button>
              <button onClick={() => navigate("profile")}>◉ View Profile</button>
            </div>
          </div>

          <div className="dashboard-panel profile-panel">
            <h3>My Profile</h3>
            <div className="profile-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <h2>{user?.name}</h2>
            <p>{user?.email}</p>

            <div className="profile-details">
              <p><strong>Phone:</strong> {user?.phone || "Not provided"}</p>
              <p><strong>Age:</strong> {user?.age || "Not provided"}</p>
            </div>
          </div>
        </div>

        <div className="dashboard-panel">
          <h3>Recent Appointments</h3>

          {myAppointments.length === 0 ? (
            <p>You have no appointments yet.</p>
          ) : (
            myAppointments.slice(-3).reverse().map((a) => (
              <div className="staff-task" key={a.id}>
                <span>{a.doctor} — {a.date}</span>
                <span>{a.token} — {a.status}</span>
              </div>
            ))
          )}
        </div>
      </>
    );
  }

  // BOOKING PAGE

  function BookingPage() {
    return (
      <div className="dashboard-panel page-panel">
        <h2>Book an Appointment</h2>
        <p className="auth-subtitle">Choose a doctor and appointment time.</p>

        {message && <div className="form-message">{message}</div>}

        <form onSubmit={bookAppointment}>
          <div className="form-grid">
            <div className="form-field">
              <label>Department</label>
              <select
                required
                value={appointment.department}
                onChange={(e) =>
                  setAppointment({
                    ...appointment,
                    department: e.target.value
                  })
                }
              >
                <option value="">Select department</option>
                <option>General Medicine</option>
                <option>Cardiology</option>
                <option>Orthopedics</option>
                <option>Pediatrics</option>
                <option>Dermatology</option>
                <option>Neurology</option>
                <option>Gynecology</option>
              </select>
            </div>

            <div className="form-field">
              <label>Doctor</label>
              <select
                required
                value={appointment.doctor}
                onChange={(e) =>
                  setAppointment({
                    ...appointment,
                    doctor: e.target.value
                  })
                }
              >
                <option value="">Select doctor</option>
                {availableDoctors.map((doctor) => (
                  <option key={doctor}>{doctor}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>Appointment Date</label>
              <input
                required
                type="date"
                min={new Date().toISOString().split("T")[0]}
                value={appointment.date}
                onChange={(e) =>
                  setAppointment({
                    ...appointment,
                    date: e.target.value
                  })
                }
              />
            </div>

            <div className="form-field">
              <label>Appointment Time</label>
              <select
                required
                value={appointment.time}
                onChange={(e) =>
                  setAppointment({
                    ...appointment,
                    time: e.target.value
                  })
                }
              >
                <option value="">Select time</option>
                <option>09:00 AM</option>
                <option>10:00 AM</option>
                <option>11:00 AM</option>
                <option>12:00 PM</option>
                <option>02:00 PM</option>
                <option>03:00 PM</option>
                <option>04:00 PM</option>
              </select>
            </div>

            <div className="form-field full">
              <label>Reason for Visit</label>
              <textarea
                rows="4"
                value={appointment.reason}
                onChange={(e) =>
                  setAppointment({
                    ...appointment,
                    reason: e.target.value
                  })
                }
                placeholder="Describe your reason for visiting..."
              />
            </div>
          </div>

          <button className="form-submit">Confirm Appointment</button>
        </form>
      </div>
    );
  }

  // TOKENS PAGE

  function TokensPage() {
    return (
      <div className="dashboard-panel page-panel">
        <h2>My Appointment Tokens</h2>
        <p className="auth-subtitle">
          Your booked appointments and token numbers.
        </p>

        {myAppointments.length === 0 ? (
          <p>You have no tokens yet. Book an appointment to receive one.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Doctor</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {myAppointments.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.token}</strong></td>
                    <td>{a.doctor}</td>
                    <td>{a.department}</td>
                    <td>{a.date}</td>
                    <td>{a.time}</td>
                    <td><span className="status-badge">{a.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button
          className="primary-btn page-action"
          onClick={() => navigate("book")}
        >
          Book Another Appointment
        </button>
      </div>
    );
  }

  // REPORTS PAGE

  function ReportsPage() {
    return (
      <div className="dashboard-panel page-panel">
        <h2>Medical Reports</h2>
        <p className="auth-subtitle">
          Upload PDF, JPG or PNG files (maximum 5 MB each).
        </p>

        {message && <div className="form-message">{message}</div>}

        <div className="upload-area">
          <div className="upload-icon">📄</div>
          <h3>Upload Your Medical Report</h3>
          <p>Select a report from your device.</p>

          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={uploadReport}
          />
        </div>

        <h3 className="report-heading">Uploaded Reports</h3>

        {myReports.length === 0 ? (
          <p>No medical reports uploaded yet.</p>
        ) : (
          myReports.map((r) => (
            <div className="report-row" key={r.id}>
              <div>
                <strong>📄 {r.name}</strong>
                <p>Uploaded: {r.date}</p>
              </div>

              <div className="report-actions">
                <a className="small-action" href={r.data} download={r.name}>
                  Download
                </a>

                <button
                  className="delete-action"
                  onClick={() => deleteReport(r.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    );
  }

  // PATIENT CHAT PAGE

  function PatientChatPage() {
    return (
      <div className="dashboard-panel page-panel">
        <h2>Chat with Your Doctor</h2>
        <p className="auth-subtitle">
          Send a message and view your doctor's replies.
        </p>

        <div className="form-field">
          <label>Select Doctor</label>
          <select
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
          >
            {availableDoctors.map((doctor) => (
              <option key={doctor}>{doctor}</option>
            ))}
          </select>
        </div>

        <div className="chat-box">
          <div className="chat-heading">
            <strong>Conversation with {selectedDoctor}</strong>
          </div>

          <div className="chat-messages">
            {patientMessages.length === 0 ? (
              <p className="chat-empty">
                No messages yet. Send a message to start the conversation.
              </p>
            ) : (
              patientMessages.map((m) => (
                <div
                  key={m.id}
                  className={
                    m.senderRole === "patient"
                      ? "chat-message sent"
                      : "chat-message received"
                  }
                >
                  <strong>{m.senderName}</strong>
                  <p>{m.text}</p>
                  <small>{formatDate(m.date)}</small>
                </div>
              ))
            )}
          </div>

          <form className="chat-input-area" onSubmit={sendChatMessage}>
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Write your message..."
              required
            />
            <button type="submit">Send ➤</button>
          </form>
        </div>
      </div>
    );
  }

  // PROFILE PAGE

  function ProfilePage() {
    return (
      <div className="dashboard-panel page-panel">
        <h2>My Profile</h2>

        <div className="profile-avatar">
          {user?.name?.charAt(0).toUpperCase()}
        </div>

        <div className="profile-details">
          <p><strong>Name:</strong> {user?.name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Phone:</strong> {user?.phone || "Not provided"}</p>
          <p><strong>Age:</strong> {user?.age || "Not provided"}</p>
          <p><strong>Gender:</strong> {user?.gender || "Not provided"}</p>
          <p><strong>Account Type:</strong> Patient</p>
        </div>
      </div>
    );
  }

  // PATIENT AREA

  function PatientArea() {
    return (
      <div className="dashboard-layout">
        {Sidebar()}

        <main className="dashboard-main">
          <div className="dashboard-header">
            <span>Patient Portal / {page}</span>

            <div className="header-user">
              <div className="mini-avatar">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              {user?.name}
            </div>
          </div>

          {message && page !== "book" && page !== "reports" && (
            <div className="form-message">{message}</div>
          )}

          {page === "dashboard" && PatientDashboard()}
          {page === "book" && BookingPage()}
          {page === "tokens" && TokensPage()}
          {page === "reports" && ReportsPage()}
          {page === "chat" && PatientChatPage()}
          {page === "profile" && ProfilePage()}
        </main>
      </div>
    );
  }

  // DOCTOR SIDEBAR

  function DoctorSidebar() {
    const links = [
      ["dashboard", "▦ Dashboard"],
      ["doctorAppointments", "📅 Appointments"],
      ["doctorPatients", "👥 My Patients"],
      ["doctorReports", "📄 Patient Reports"],
      ["doctorChat", "💬 Patient Messages"],
      ["doctorFollowUps", "🗓 Follow-ups"]
    ];

    return (
      <aside className="dashboard-sidebar">
        <button className="logo" onClick={() => navigate("dashboard")}>
          ✚ MediCare.
        </button>

        <p className="sidebar-label">DOCTOR MENU</p>

        {links.map(([target, label]) => (
          <button
            key={target}
            className={page === target ? "sidebar-active" : ""}
            onClick={() => navigate(target)}
          >
            {label}
          </button>
        ))}

        <div className="sidebar-bottom">
          <p className="sidebar-user">{user?.name}</p>
          <button onClick={logout}>↪ Logout</button>
        </div>
      </aside>
    );
  }

  // DOCTOR DASHBOARD

  function DoctorDashboard() {
    const pending = doctorAppointments.filter(
      (a) => a.status === "Pending"
    ).length;

    const completed = doctorAppointments.filter(
      (a) => a.status === "Completed"
    ).length;

    const uniquePatients = new Set(
      doctorAppointments.map((a) => a.patientEmail)
    ).size;

    return (
      <>
        <div className="welcome-heading">
          <h1>Welcome, {user?.name}!</h1>
          <p>Welcome to your MediCare Doctor Portal.</p>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <p>Total Appointments</p>
            <h2>{doctorAppointments.length}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <p>Pending Appointments</p>
            <h2>{pending}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon">✓</div>
            <p>Completed</p>
            <h2>{completed}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <p>My Patients</p>
            <h2>{uniquePatients}</h2>
          </div>
        </div>

        <div className="dashboard-panel">
          <h3>Quick Actions</h3>

          <div className="quick-actions">
            <button onClick={() => navigate("doctorAppointments")}>
              📅 View Appointments
            </button>

            <button onClick={() => navigate("doctorPatients")}>
              👥 View Patients
            </button>

            <button onClick={() => navigate("doctorReports")}>
              📄 View Medical Reports
            </button>

            <button onClick={() => navigate("doctorChat")}>
              💬 Reply to Patients
            </button>

            <button onClick={() => navigate("doctorFollowUps")}>
              🗓 Manage Follow-ups ({doctorFollowUps.filter((f) => f.status === "Pending").length} pending)
            </button>
          </div>
        </div>

        <div className="dashboard-panel">
          <h3>Recent Appointments</h3>

          {doctorAppointments.length === 0 ? (
            <p>No appointments assigned to you yet.</p>
          ) : (
            doctorAppointments.slice(-5).reverse().map((a) => (
              <div className="staff-task" key={a.id}>
                <span>{a.patientName} — {a.date}</span>
                <span>{a.token} — {a.status}</span>
              </div>
            ))
          )}
        </div>
      </>
    );
  }

  // DOCTOR APPOINTMENTS PAGE

  function DoctorAppointmentsPage() {
    return (
      <div className="dashboard-panel page-panel">
        <h2>My Appointments</h2>
        <p className="auth-subtitle">
          Manage appointments assigned to you.
        </p>

        {doctorAppointments.length === 0 ? (
          <p>No appointments have been booked with you yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Patient</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {doctorAppointments.map((a) => (
                  <tr key={a.id}>
                    <td>{a.token}</td>
                    <td>{a.patientName}</td>
                    <td>{a.department}</td>
                    <td>{a.date}</td>
                    <td>{a.time}</td>
                    <td>{a.status}</td>
                    <td>
                      <div className="report-actions">
                        {a.status === "Pending" && (
                          <>
                            <button
                              className="small-action"
                              onClick={() =>
                                updateAppointmentStatus(a.id, "Confirmed")
                              }
                            >
                              Accept
                            </button>

                            <button
                              className="delete-action"
                              onClick={() =>
                                updateAppointmentStatus(a.id, "Rejected")
                              }
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {a.status === "Confirmed" && (
                          <button
                            className="small-action"
                            onClick={() =>
                              updateAppointmentStatus(a.id, "Completed")
                            }
                          >
                            Complete
                          </button>
                        )}

                        {a.status === "Completed" && (
                          <span>Completed</span>
                        )}

                        {a.status === "Rejected" && (
                          <span>Rejected</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // DOCTOR PATIENTS PAGE

  function DoctorPatientsPage() {
    const patients = [
      ...new Map(
        doctorAppointments.map((a) => [
          a.patientEmail,
          {
            name: a.patientName,
            email: a.patientEmail
          }
        ])
      ).values()
    ];

    return (
      <div className="dashboard-panel page-panel">
        <h2>My Patients</h2>
        <p className="auth-subtitle">
          Patients who have booked appointments with you.
        </p>

        {patients.length === 0 ? (
          <p>No patients available yet.</p>
        ) : (
          patients.map((patient) => {
            const details = users.find(
              (u) => u.email === patient.email
            );

            return (
              <div className="report-row" key={patient.email}>
                <div>
                  <strong>{patient.name}</strong>
                  <p>{patient.email}</p>
                  <p>Phone: {details?.phone || "Not provided"}</p>
                </div>

                <button
                  className="small-action"
                  onClick={() => {
                    setSelectedPatient(patient.email);
                    navigate("doctorChat");
                  }}
                >
                  Message Patient
                </button>
              </div>
            );
          })
        )}
      </div>
    );
  }

  // DOCTOR REPORTS PAGE

  function DoctorReportsPage() {
    return (
      <div className="dashboard-panel page-panel">
        <h2>Patient Medical Reports</h2>
        <p className="auth-subtitle">
          Reports uploaded by patients who have appointments with you.
        </p>

        {doctorReports.length === 0 ? (
          <p>No patient reports available yet.</p>
        ) : (
          doctorReports.map((r) => (
            <div className="report-row" key={r.id}>
              <div>
                <strong>📄 {r.name}</strong>
                <p>Patient: {r.patientName}</p>
                <p>Email: {r.patientEmail}</p>
                <p>Uploaded: {r.date}</p>
              </div>

              <a
                className="small-action"
                href={r.data}
                target="_blank"
                rel="noreferrer"
              >
                View Report
              </a>
            </div>
          ))
        )}
      </div>
    );
  }

  // DOCTOR FOLLOW-UPS PAGE

  function DoctorFollowUpsPage() {
    const assignedPatients = [
      ...new Map(
        doctorAppointments.map((a) => [
          a.patientEmail,
          { email: a.patientEmail, name: a.patientName }
        ])
      ).values()
    ];

    return (
      <div className="dashboard-panel page-panel">
        <h2>Patient Follow-ups</h2>
        <p className="auth-subtitle">
          Create follow-up plans, add care instructions and track completed follow-ups.
        </p>

        <form onSubmit={createFollowUp} className="followup-form">
          <div className="form-grid">
            <div className="form-field">
              <label>Select Patient</label>
              <select
                required
                value={followUpForm.patientEmail}
                onChange={(e) =>
                  setFollowUpForm({ ...followUpForm, patientEmail: e.target.value })
                }
              >
                <option value="">Choose an assigned patient</option>
                {assignedPatients.map((patient) => (
                  <option key={patient.email} value={patient.email}>
                    {patient.name} ({patient.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>Follow-up Date</label>
              <input
                required
                type="date"
                min={new Date().toISOString().split("T")[0]}
                value={followUpForm.date}
                onChange={(e) =>
                  setFollowUpForm({ ...followUpForm, date: e.target.value })
                }
              />
            </div>

            <div className="form-field full">
              <label>Follow-up Note / Instructions</label>
              <textarea
                required
                rows="4"
                value={followUpForm.note}
                onChange={(e) =>
                  setFollowUpForm({ ...followUpForm, note: e.target.value })
                }
                placeholder="Write the follow-up instructions for this patient..."
              />
            </div>
          </div>

          <button className="form-submit" type="submit">
            Save Follow-up
          </button>
        </form>

        <h3 className="report-heading">Follow-up Records</h3>

        {doctorFollowUps.length === 0 ? (
          <p>No follow-ups created yet. Use the form above to add one.</p>
        ) : (
          [...doctorFollowUps]
            .sort((a, b) => a.date.localeCompare(b.date))
            .map((item) => (
              <div className="report-row followup-card" key={item.id}>
                <div className="followup-content">
                  <strong>{item.patientName}</strong>
                  <p>{item.patientEmail}</p>
                  <p><strong>Follow-up date:</strong> {item.date}</p>
                  <p className="followup-note">{item.note}</p>
                  <span className="status-badge">{item.status}</span>
                </div>

                <div className="report-actions">
                  {item.status === "Pending" ? (
                    <button
                      className="small-action"
                      type="button"
                      onClick={() => updateFollowUpStatus(item.id, "Completed")}
                    >
                      Mark Completed
                    </button>
                  ) : (
                    <span className="followup-complete">✓ Completed</span>
                  )}
                </div>
              </div>
            ))
        )}
      </div>
    );
  }

  // DOCTOR CHAT PAGE

  function DoctorChatPage() {
    const conversation = messages.filter(
      (m) =>
        m.doctor === user?.name &&
        m.patientEmail === selectedPatient
    );

    const selectedPatientDetails = users.find(
      (u) => u.email === selectedPatient
    );

    return (
      <div className="dashboard-panel page-panel">
        <h2>Patient Messages</h2>
        <p className="auth-subtitle">
          Read patient messages and send replies.
        </p>

        <div className="form-field">
          <label>Select Patient</label>
          <select
            value={selectedPatient}
            onChange={(e) => setSelectedPatient(e.target.value)}
          >
            <option value="">Choose a patient</option>

            {chatPatients.map((p) => (
              <option key={p.email} value={p.email}>
                {p.name} ({p.email})
              </option>
            ))}
          </select>
        </div>

        <div className="chat-box">
          <div className="chat-heading">
            <strong>
              {selectedPatientDetails
                ? `Conversation with ${selectedPatientDetails.name}`
                : "Select a patient to view messages"}
            </strong>
          </div>

          <div className="chat-messages">
            {!selectedPatient ? (
              <p className="chat-empty">
                Choose a patient from the list above.
              </p>
            ) : conversation.length === 0 ? (
              <p className="chat-empty">
                No messages in this conversation yet.
              </p>
            ) : (
              conversation.map((m) => (
                <div
                  key={m.id}
                  className={
                    m.senderRole === "doctor"
                      ? "chat-message sent"
                      : "chat-message received"
                  }
                >
                  <strong>{m.senderName}</strong>
                  <p>{m.text}</p>
                  <small>{formatDate(m.date)}</small>
                </div>
              ))
            )}
          </div>

          <form className="chat-input-area" onSubmit={sendChatMessage}>
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Write your reply..."
              required
              disabled={!selectedPatient}
            />

            <button type="submit" disabled={!selectedPatient}>
              Reply ➤
            </button>
          </form>
        </div>
      </div>
    );
  }

  // DOCTOR AREA

  function DoctorArea() {
    return (
      <div className="dashboard-layout">
        {DoctorSidebar()}

        <main className="dashboard-main">
          <div className="dashboard-header">
            <span>Doctor Portal / {page}</span>

            <div className="header-user">
              <div className="mini-avatar">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              {user?.name}
            </div>
          </div>

          {message && <div className="form-message">{message}</div>}

          {page === "dashboard" && DoctorDashboard()}
          {page === "doctorAppointments" && DoctorAppointmentsPage()}
          {page === "doctorPatients" && DoctorPatientsPage()}
          {page === "doctorReports" && DoctorReportsPage()}
          {page === "doctorChat" && DoctorChatPage()}
          {page === "doctorFollowUps" && DoctorFollowUpsPage()}
        </main>
      </div>
    );
  }

  // ADMIN DASHBOARD

  function AdminDashboard() {
    const patientCount = users.filter((u) => u.role === "patient").length;
    const doctorCount = users.filter((u) => u.role === "doctor").length;

    const adminSections = [
      ["admin-overview", "▦", "Overview"],
      ["admin-verification", "✓", "Doctor Verification"],
      ["admin-appointments", "▣", "Appointments"],
      ["admin-patients", "♙", "Patients"],
      ["admin-doctors", "⚕", "Doctors"],
      ["admin-reports", "▤", "Medical Reports"],
      ["admin-messages", "✉", "Messages"]
    ];

    function beginEdit(account) {
      setAdminEditingUserEmail(account.email);
      setAdminEditUserForm({ name: account.name || "", phone: account.phone || "" });
    }

    function saveAccountEdit(e) {
      e.preventDefault();
      if (!adminEditUserForm.name.trim()) {
        setMessage("Name cannot be empty.");
        return;
      }
      setUsers((old) => old.map((account) =>
        account.email === adminEditingUserEmail
          ? { ...account, name: adminEditUserForm.name.trim(), phone: adminEditUserForm.phone.trim() }
          : account
      ));
      setAdminEditingUserEmail("");
      setMessage("Account details updated successfully.");
    }

    function removeAccount(account) {
      if (DEMO_USERS.some((demo) => demo.email === account.email)) {
        setMessage("Built-in demo accounts cannot be permanently removed. You can remove registered doctor accounts.");
        return;
      }
      if (!window.confirm(`Remove ${account.name}'s account? This cannot be undone.`)) return;
      setUsers((old) => old.filter((item) => item.email !== account.email));
      if (account.role === "patient") {
        setAppointments((old) => old.filter((item) => item.patientEmail !== account.email));
        setReports((old) => old.filter((item) => item.patientEmail !== account.email));
        setMessages((old) => old.filter((item) => item.patientEmail !== account.email));
        setFollowUps((old) => old.filter((item) => item.patientEmail !== account.email));
      }
      setAdminEditingUserEmail("");
      setMessage(`${account.name}'s account has been removed.`);
    }

    function scrollToAdminSection(sectionId) {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }

    return (
      <div className="dashboard-layout admin-dashboard-layout">
        <aside className="dashboard-sidebar admin-sidebar">
          <button className="logo" onClick={() => scrollToAdminSection("admin-overview")}>
            ✚ MediCare.
          </button>
          <p className="sidebar-label">ADMINISTRATION</p>
          {adminSections.map(([sectionId, icon, label]) => (
            <button
              key={sectionId}
              className="admin-nav-button"
              onClick={() => scrollToAdminSection(sectionId)}
            >
              <span className="admin-nav-icon">{icon}</span>
              {label}
            </button>
          ))}
          <div className="sidebar-bottom">
            <p className="sidebar-user">{user?.name}</p>
            <span className="admin-role-label">Hospital Administrator</span>
            <button onClick={logout}>↪ Logout</button>
          </div>
        </aside>

        <main className="dashboard-main admin-main">
          <div className="dashboard-header">
            <div>
              <span className="admin-breadcrumb">MediCare / Administration</span>
              <strong className="admin-page-label">Hospital Overview</strong>
            </div>
            <div className="header-user">
              <div className="mini-avatar">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <span>{user?.name}</span>
            </div>
          </div>

          <section className="admin-welcome" id="admin-overview">
            <span className="section-label">ADMINISTRATION</span>
            <h1>Welcome back, {user?.name}</h1>
            <p>Here is what is happening across your hospital today.</p>
          </section>

          <div className="dashboard-stats admin-stats">
            <div className="stat-card">
              <div className="stat-icon">📅</div>
              <p>Total Appointments</p>
              <h2>{appointments.length}</h2>
              <span className="stat-caption">All booked appointments</span>
            </div>
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <p>Registered Patients</p>
              <h2>{patientCount}</h2>
              <span className="stat-caption">Patient accounts</span>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📄</div>
              <p>Uploaded Reports</p>
              <h2>{reports.length}</h2>
              <span className="stat-caption">Medical documents</span>
            </div>
            <div className="stat-card">
              <div className="stat-icon">💬</div>
              <p>Total Messages</p>
              <h2>{messages.length}</h2>
              <span className="stat-caption">Patient and doctor messages</span>
            </div>
          </div>

          <section className="dashboard-panel admin-section-panel" id="admin-verification">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-section-kicker">REVIEW AND APPROVAL</span>
                <h3>Doctor Verification Applications</h3>
                <p>Review submitted qualifications before approving a doctor.</p>
              </div>
              <span className="admin-count-pill">{doctorApplications.filter((a) => a.status === "Pending").length} pending</span>
            </div>

            {doctorApplications.length === 0 ? (
              <p>No doctor applications have been submitted yet.</p>
            ) : (
              [...doctorApplications].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).map((application) => (
                <div className="report-row admin-application-row" key={application.id}>
                  <div className="followup-content">
                    <strong>{application.name}</strong>
                    <p>{application.email} · {application.phone}</p>
                    <p>Specialization: {application.specialization}</p>
                    <p>License number: {application.licenseNumber}</p>
                    <p>Submitted: {formatDate(application.submittedAt)}</p>
                    <p><strong>Status:</strong> <span className="status-badge">{application.status}</span></p>
                    <div className="report-actions">
                      {application.documents?.degree && <a className="small-action" href={application.documents.degree.data} target="_blank" rel="noreferrer">View Degree Certificate</a>}
                      {application.documents?.license && <a className="small-action" href={application.documents.license.data} target="_blank" rel="noreferrer">View Medical License</a>}
                      {application.documents?.identity && <a className="small-action" href={application.documents.identity.data} target="_blank" rel="noreferrer">View Identity Document</a>}
                    </div>
                  </div>
                  {application.status === "Pending" && (
                    <div className="report-actions admin-approval-actions">
                      <button className="small-action" onClick={() => approveDoctorApplication(application.id)}>Approve Doctor</button>
                      <button className="delete-action" onClick={() => rejectDoctorApplication(application.id)}>Reject</button>
                    </div>
                  )}
                </div>
              ))
            )}
          </section>

          <section className="dashboard-panel admin-section-panel" id="admin-appointments">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-section-kicker">HOSPITAL ACTIVITY</span>
                <h3>All Hospital Appointments</h3>
                <p>Monitor appointments booked by patients.</p>
              </div>
              <span className="admin-count-pill">{appointments.length} total</span>
            </div>

            {appointments.length === 0 ? (
              <p>No appointments have been booked yet.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Token</th><th>Patient</th><th>Doctor</th><th>Department</th><th>Date</th><th>Time</th><th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((a) => (
                      <tr key={a.id}>
                        <td>{a.token}</td><td>{a.patientName}</td><td>{a.doctor}</td><td>{a.department}</td><td>{a.date}</td><td>{a.time}</td><td>{a.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="dashboard-panel admin-section-panel" id="admin-patients">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-section-kicker">PATIENT DIRECTORY</span>
                <h3>Registered Patients</h3>
                <p>Patients register themselves. Admin can review, edit or remove patient accounts.</p>
              </div>
              <span className="admin-count-pill">{patientCount} patients</span>
            </div>

            {patientCount === 0 ? (
              <p>No registered patients yet.</p>
            ) : (
              users.filter((u) => u.role === "patient").map((p) => (
                <div className="staff-task" key={p.email}>
                  <div className="followup-content">
                    <strong>{p.name}</strong>
                    <p>{p.email} · {p.phone || "No phone"}</p>
                    {adminEditingUserEmail === p.email ? (
                      <form className="form-grid" onSubmit={saveAccountEdit}>
                        <div className="form-field">
                          <label>Patient name</label>
                          <input required value={adminEditUserForm.name} onChange={(e) => setAdminEditUserForm({ ...adminEditUserForm, name: e.target.value })} />
                        </div>
                        <div className="form-field">
                          <label>Phone</label>
                          <input value={adminEditUserForm.phone} onChange={(e) => setAdminEditUserForm({ ...adminEditUserForm, phone: e.target.value })} />
                        </div>
                        <div className="report-actions">
                          <button className="small-action" type="submit">Save</button>
                          <button className="delete-action" type="button" onClick={() => setAdminEditingUserEmail("")}>Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <div className="report-actions">
                        <button className="small-action" onClick={() => beginEdit(p)}>Edit</button>
                        <button className="delete-action" onClick={() => removeAccount(p)}>Remove</button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </section>

          <section className="dashboard-panel admin-section-panel" id="admin-doctors">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-section-kicker">MEDICAL STAFF</span>
                <h3>Registered Doctors</h3>
                <p>Doctors become active only after their application is approved.</p>
              </div>
              <span className="admin-count-pill">{doctorCount} doctors</span>
            </div>
            {users.filter((u) => u.role === "doctor").map((doctor) => (
              <div className="staff-task" key={doctor.email}>
                <div className="followup-content">
                  <strong>{doctor.name}</strong>
                  <p>{doctor.email} · {doctor.specialization || "General"}</p>
                  <p>{doctor.verified ? "Verified" : "Demo doctor"}</p>
                  {adminEditingUserEmail === doctor.email ? (
                    <form className="form-grid" onSubmit={saveAccountEdit}>
                      <div className="form-field">
                        <label>Doctor name</label>
                        <input required value={adminEditUserForm.name} onChange={(e) => setAdminEditUserForm({ ...adminEditUserForm, name: e.target.value })} />
                      </div>
                      <div className="form-field">
                        <label>Phone</label>
                        <input value={adminEditUserForm.phone} onChange={(e) => setAdminEditUserForm({ ...adminEditUserForm, phone: e.target.value })} />
                      </div>
                      <div className="report-actions">
                        <button className="small-action" type="submit">Save</button>
                        <button className="delete-action" type="button" onClick={() => setAdminEditingUserEmail("")}>Cancel</button>
                      </div>
                    </form>
                  ) : (
                    <div className="report-actions">
                      <button className="small-action" onClick={() => beginEdit(doctor)}>Edit</button>
                      <button className="delete-action" onClick={() => removeAccount(doctor)}>Remove</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </section>

          <section className="dashboard-panel admin-section-panel" id="admin-reports">
            <div className="admin-panel-heading">
              <div><span className="admin-section-kicker">DOCUMENTS</span><h3>Medical Reports</h3><p>Reports uploaded by patients.</p></div>
              <span className="admin-count-pill">{reports.length} reports</span>
            </div>
            {reports.length === 0 ? <p>No medical reports uploaded yet.</p> : reports.map((report) => (
              <div className="staff-task" key={report.id}>
                <span><strong>{report.name}</strong><small>{report.patientName} · {report.patientEmail} · {report.date}</small></span>
                <div className="report-actions">
                  <a className="small-action" href={report.data} target="_blank" rel="noreferrer">View</a>
                  <button className="delete-action" onClick={() => deleteReport(report.id)}>Delete</button>
                </div>
              </div>
            ))}
          </section>

          <section className="dashboard-panel admin-section-panel" id="admin-messages">
            <div className="admin-panel-heading">
              <div><span className="admin-section-kicker">COMMUNICATION</span><h3>Patient and Doctor Messages</h3><p>Review conversations stored in the system.</p></div>
              <span className="admin-count-pill">{messages.length} messages</span>
            </div>
            {messages.length === 0 ? <p>No messages yet.</p> : messages.map((item) => (
              <div className="staff-task" key={item.id}>
                <span><strong>{item.patientName} ↔ {item.doctor}</strong><small>{item.senderName}: {item.text}</small><small>{formatDate(item.date)}</small></span>
              </div>
            ))}
          </section>
        </main>
      </div>
    );
  }

  // MAIN DISPLAY

  if (user?.role === "patient") {
    return PatientArea();
  }

  if (user?.role === "doctor") {
    return DoctorArea();
  }

  if (user?.role === "admin") {
    return AdminDashboard();
  }

  if (
    ["login", "register", "doctorLogin", "adminLogin", "doctorApply"].includes(page)
  ) {
    return AuthPage();
  }

  return HomePage();
}
