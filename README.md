# 📁 CloudVault — Local Full-Stack File Hosting System

CloudVault is a secure, session-based file management application built with **Node.js**, **Express**, and **Prisma**. It serves as a private "On-Premise" cloud solution, allowing users to manage files and folders directly on a local server with a **PostgreSQL** backend.

---

## 🚀 Key Features

* **Session-Based Authentication:** Secure user access via **Passport.js** with **Prisma Session Store**, ensuring sessions persist within the local PostgreSQL database.
* **Full File CRUD:** Complete lifecycle management—upload, view, rename, and delete files and folders.
* **Local Filesystem Storage:** Managed file uploads using **Multer**, storing assets directly in a secure, server-side directory structure.
* **Metadata Tracking:** The database captures and displays critical file attributes including size, extension, and precise upload timestamps.
* **Integrated Download Engine:** Built-in logic to stream files from the local filesystem back to the user securely.
* **Expiring Share Links (Extra Credit):** Generate time-limited public access links for folders using unique UUIDs and server-side expiration logic.

---

## 📸 App Preview

<img width="1364" height="639" alt="CloudVault-01" src="https://github.com/user-attachments/assets/f83a7463-6859-4c46-8df7-b40e1d8f7a48" />

<img width="1366" height="640" alt="CloudVault-02" src="https://github.com/user-attachments/assets/cae5ea39-7e6d-45d4-8cba-483180d14bc2" />

## 🛠️ Technical Architecture

### 1. Database & Infrastructure
The application leverages a **Local PostgreSQL** instance, managed through the **Prisma ORM**.
* **Relational Mapping:** Designed 1:N and N:M relationships to link Users, Folders, and Files.
* **Data Integrity:** Used Prisma migrations to ensure the local DB schema remains consistent across the development lifecycle.

### 2. The File Handling Pipeline
1. **Validation:** Middleware checks file types and enforces strict size limits to protect server disk space.
2. **Persistence:** Files are processed via **Multer** and moved to a dedicated storage directory on the server.
3. **Database Linking:** Every physical file on the disk is mapped to a database entry containing its local path and metadata.
4. **Cleanup:** Logic implemented to ensure that when a record is deleted from the DB, the corresponding file is purged from the filesystem.

### 3. Security & Access Control
* **Authentication:** Local Strategy via Passport.js with hashed credentials.
* **Authorization:** Custom middleware protects routes, ensuring users can only interact with their own personal "Vault."

---

## 📦 Tech Stack

* **Backend:** Node.js, Express.js
* **Database:** Local PostgreSQL
* **ORM:** Prisma
* **Authentication:** Passport.js (Local Strategy)
* **File Handling:** Multer & Node.js `fs` module
* **View Engine:** EJS

---

## ⚙️ Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/Mohiuuddin/file-uploader.git](https://github.com/Mohiuuddin/file-uploader.git)
