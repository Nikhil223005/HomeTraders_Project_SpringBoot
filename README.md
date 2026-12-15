# 🌱 Homesteader – Bilingual Agricultural Support Platform

<p align="center">
  <img src="https://img.shields.io/badge/Project-Homesteader-2E7D32?style=for-the-badge" alt="Homesteader"/>
  <img src="https://img.shields.io/badge/Frontend-React%2018-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/Backend-Spring%20Boot-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot"/>
  <img src="https://img.shields.io/badge/Database-TiDB-ED6C00?style=for-the-badge" alt="TiDB"/>
</p>

<p align="center">
  **A digital platform designed to connect farmers with agricultural information, services, agencies, and support.**
</p>

---

## 🌐 Project Links

| Resource | Link |
|---|---|
| 🚀 Live Website | [Open Homesteader](https://6b1b9938c478b404f69f7a57--hometraders-project-springboot.netlify.app) |
| 💻 GitHub Repository | [View Source Code](https://github.com/Nikhil223005/HomeTraders_Project_SpringBoot) |

## 📖 1. About the Project

Homesteader is a bilingual agricultural support web application developed to make agricultural information and services more accessible to farmers.

The platform provides a centralized system where farmers can explore crop information, check market-rate information, learn about fertilizers, request soil testing services, and access agricultural training.

It also provides separate dashboards for farmers, agricultural agencies, sub-administrators, and super administrators.

## 🎯 2. Project Objectives

- Provide easy access to agricultural information.
- Reduce language barriers through a bilingual interface.
- Help farmers explore crop and fertilizer information.
- Provide a digital process for soil testing requests and reports.
- Connect farmers with agricultural agencies.
- Improve agricultural service management through dashboards.

## ✨ 3. Main Features

| Feature | Description |
|---|---|
| Farmer Dashboard | Central place to access agricultural services. |
| Crop Information | Explore information about different crops. |
| Market Rates | View agricultural market-rate information. |
| Fertilizer Information | Access fertilizer details and guidance. |
| Soil Testing | Submit soil testing requests and view reports. |
| Agricultural Training | Explore training information and enquiries. |
| Agency Management | Manage agricultural agency activities. |
| Admin Management | Manage users, services, and platform content. |
| Bilingual Interface | Access the application in supported languages. |

## 👥 4. User Roles

### 1. Farmer
Farmers can access crop information, market rates, fertilizer details, soil testing services, and training information.

### 2. Agro Agency
Agricultural agencies can manage their services, review relevant requests, and provide agricultural support.

### 3. Sub-Admin
Sub-administrators help manage assigned platform operations and activities.

### 4. Super Admin
The super administrator manages platform-level activities, agency verification, catalog information, and administrative access.

## 📸 5. Project Screenshots

> Upload your actual website screenshots into a folder named `screenshots` in this GitHub repository. Use the exact filenames shown below.

### 🏠 Farmer Dashboard

  ![Farmer Dashboard](farmer-dashboard.png)

### 🛠️ SuperAdmin Dashboard

![Admin Dashboard](Superdmin-dashboard.png)

### 🛠️ SubAdmin Dashboard

![Admin Dashboard](SubAdmin.png)


### 🌻 AgroAgency Dashboard

![Admin Dashboard](agroagency-dashbord.png)

### 🔐 Login Page

![Login Page](login-page.png)

### 🌾 Crop Information

![Crop Information](crop.png)

### 🧪 Soil Testing Module

![Soil Testing](soil.png)

## 🏗️ 6. System Architecture

The application follows a three-tier architecture.

**Frontend Layer**
- React 18
- Vite
- React Router
- Bootstrap
- Axios

**Backend Layer**
- Java
- Spring Boot
- Spring Data JPA
- REST APIs

**Database and External Services**
- TiDB Cloud (MySQL-compatible database)
- Mailjet for email communication

### Application Flow

```text
        USER
          |
          v
   REACT FRONTEND
          |
          v
    REST API REQUEST
          |
          v
   SPRING BOOT BACKEND
          |
          v
   SPRING DATA JPA
          |
          v
     TiDB DATABASE
```

## 🗄️ 7. Database

The application uses a TiDB Cloud database with a MySQL-compatible connection.

The database stores information related to:
- Users and roles
- Farmer information
- Crop information
- Fertilizer information
- Soil testing requests and reports
- Agricultural agencies
- Training and enquiries

## 🔒 8. Security

The project includes security-related features such as:
- BCrypt password hashing.
- HTTP-only session cookies.
- JDBC-based session management.
- Secure database connection configuration.
- Role-based application access.

## 🧰 9. Technologies Used

| Technology | Purpose |
|---|---|
| HTML | Web page structure |
| CSS | Styling |
| JavaScript | Frontend functionality |
| React.js | Frontend development |
| Vite | Frontend build tool |
| Bootstrap | Responsive UI |
| Java 17 | Backend programming |
| Spring Boot | Backend framework |
| Spring Data JPA | Database operations |
| REST API | Frontend-backend communication |
| TiDB Cloud | Database |
| Mailjet | Email communication |
| Git & GitHub | Version control and source code hosting |
| Netlify | Frontend deployment |

## 📂 10. Project Structure

```text
HomeTraders_Project_SpringBoot/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   └── pom.xml
│
├── screenshots/
│   ├── farmer-dashboard.png
│   ├── admin-dashboard.png
│   ├── login-page.png
│   ├── crop-information.png
│   └── soil-testing.png
│
└── README.md
```

## 🚀 11. Live Project Demonstration

Visit the deployed application:

**[🌐 Click Here to Open Homesteader](https://6b1b9938c478b404f69f7a57--hometraders-project-springboot.netlify.app)**

The live application can be used to explore the available pages and features. Some dashboard features may require valid login credentials.

## 🔮 12. Future Enhancements

- Integration with official agricultural market-rate APIs.
- UPI payment gateway integration.
- WhatsApp notifications for farmers.
- Progressive Web App (PWA) support.
- Improved mobile accessibility.
- More regional language support.

## 👨‍💻 13. Developer Information

**Developer:** Nikhil

**Project Name:** Homesteader

**Project Type:** Full Stack Web Development Project

**Purpose:** Agricultural Information and Support Platform

**Source Code:** [GitHub Repository](https://github.com/Nikhil223005/HomeTraders_Project_SpringBoot)

**Live Project:** [Homesteader Website](https://6b1b9938c478b404f69f7a57--hometraders-project-springboot.netlify.app)

---

<p align="center">
  **🌱 Technology for Farmers. Information for Everyone.**
</p>

<p align="center">
  Thank you for visiting the Homesteader project!
</p>
