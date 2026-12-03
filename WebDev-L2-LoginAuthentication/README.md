# NEXORA – Smart Login Authentication System

A modern web-based authentication system developed as part of the **OIBSIP Web Development and Designing Internship – Level 2** at **Oasis Infobyte**.

## 🚀 Project Overview

NEXORA is a user authentication application that provides user registration, login validation, and protected dashboard access.

The system uses Flask for backend processing, MongoDB for user data storage, and password hashing to protect user credentials.

## ✨ Features

- User Registration
- Username and Email Validation
- Duplicate Account Detection
- Password Validation (minimum 8 characters and at least one number)
- Secure Password Hashing
- User Login with Username or Email
- Generic Invalid Credential Error Messages
- Protected Dashboard Access
- Session Management
- Logout Functionality
- Modern Dark UI with Purple Gradient Design
- Responsive User Interface

## 🛠️ Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Python
- Flask
- Flask Sessions

### Database
- MongoDB
- PyMongo

### Security
- Werkzeug Password Hashing

## 📂 Project Structure

```text
WebDev-L2-LoginAuthentication/
│
├── app.py
├── config.py
├── requirements.txt
├── .env
├── README.md
│
├── templates/
│   ├── base.html
│   ├── login.html
│   ├── register.html
│   └── dashboard.html
│
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
│
├── screenshots/
│   ├── login.png
│   ├── register.png
│   └── dashboard.png
│
└── demo/
    └── NEXORA-Demo.mp4
```

## 📸 Screenshots

### Login Page
![NEXORA Login](screenshots/login.png)

### Registration Page
![NEXORA Registration](screenshots/register.png)

### Dashboard
![NEXORA Dashboard](screenshots/dashboard.png)

## 🎬 Demo Video

Watch the NEXORA authentication system demonstration:

[▶️ Watch NEXORA Demo Video](demo/NEXORA-Demo.mp4)

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/jayanimadhuka2-cell/OIBSIP.git
```

### 2. Navigate to the Project Folder

```bash
cd OIBSIP/WebDev-L2-LoginAuthentication
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```env
MONGO_URI=mongodb://127.0.0.1:27017/
DB_NAME=nexora_db
SECRET_KEY=your_secret_key
```

### 5. Start MongoDB

Make sure your MongoDB Community Server is running.

### 6. Run the Application

```bash
python app.py
```

### 7. Open in Browser

```text
http://127.0.0.1:5000
```

## 🎯 Learning Outcomes

- Flask Backend Development
- MongoDB Database Connectivity
- User Authentication
- Password Hashing
- Session Management
- Form Validation
- Protected Routes
- Frontend and Backend Integration

## 👩‍💻 Internship Information

- **Program:** Oasis Infobyte Internship (OIBSIP)
- **Track:** Web Development and Designing
- **Level:** Level 2
- **Project:** NEXORA – Smart Login Authentication System

---

Developed with ❤️ as part of my web development learning journey.