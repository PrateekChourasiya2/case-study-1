# 🚀 File Management REST API

A secure file management application built with **Node.js, Express, MongoDB/Mongoose, AWS S3, Multer, Zod, JWT, bcrypt, and EJS**. It follows an MVC-style structure and supports authenticated file upload, metadata management, filtering, replacement, deletion, and downloads through presigned S3 URLs.

## ✨ Key Features

- User registration and login with bcrypt password hashing
- JWT authentication that expires after 1 hour
- Authentication through an HTTP-only `token` cookie or `Authorization: Bearer <token>`
- Zod validation for registration, login, and file-name updates
- Files buffered in memory with Multer and uploaded directly to Amazon S3
- Automatic file categorization:
  - `images` — image files
  - `pdf` — PDF files
  - `doc` — Word, text, RTF, and OpenDocument text files
  - `ppt` — PowerPoint and OpenDocument presentation files
  - `others` — supported archive, spreadsheet, audio, video, JSON, and XML files
- Security blocking for executable and script extensions such as `.exe`, `.sh`, `.bat`, `.cmd`, `.msi`, `.vbs`, `.scr`, and `.com`
- Configurable upload size limit with a 10 MB default
- MongoDB file metadata and user-to-file references
- Filtering by category, minimum size, and filename
- Oldest/newest sorting
- Presigned S3 download URLs with a 1-hour default validity
- Centralized request logging and error handling
- Server-rendered EJS pages with dedicated CSS and JavaScript

## 🛠️ Tech Stack

| Area | Technology |
| --- | --- |
| Runtime | Node.js |
| Server | Express 5 |
| Database | MongoDB, Mongoose |
| Object Storage | Amazon S3, AWS SDK v3 |
| File Upload | Multer memory storage |
| Authentication | JSON Web Token, HTTP-only cookies |
| Password Security | bcrypt |
| Validation | Zod |
| Views | EJS, CSS, JavaScript |
| Logging | Morgan |
| Testing | Jest, Supertest |

## 📁 Project Structure

```text
Case Study 1/
├── config/
│   ├── db.js                    # MongoDB connection
│   └── s3.js                    # AWS S3 client configuration
├── controllers/
│   ├── authController.js        # Registration, login, logout, and profile
│   ├── fileController.js        # S3 and file metadata operations
│   └── viewController.js        # EJS view rendering
├── middleware/
│   ├── errorMiddleware.js       # Centralized error handling
│   ├── loggerMiddleware.js      # Morgan HTTP logging
│   ├── uploadMiddleware.js      # Multer memory storage and upload limits
│   ├── userMiddleware.js        # Cookie/Bearer JWT authentication
│   └── validateMiddleware.js    # Zod validation schemas
├── models/
│   ├── file.js                  # File metadata and S3 key
│   └── user.js                  # User and uploaded-file references
├── public/
│   ├── css/                     # Login, register, and dashboard styles
│   └── js/                      # Browser-side page logic
├── routes/
│   ├── authRoutes.js            # /api/user routes
│   ├── fileRoutes.js            # /api/file routes
│   └── viewRoutes.js            # EJS web routes
├── tests/
│   └── upload.test.js           # Upload and authentication tests
├── utils/
│   ├── AppError.js              # Operational error class
│   ├── fileCategories.js        # Extension and category logic
│   └── s3Helper.js              # S3 upload, delete, and signed URL helpers
├── views/
│   ├── dashboard.ejs
│   ├── login.ejs
│   └── register.ejs
├── index.js                     # Application entry point
├── jest.config.js
└── package.json
```

## 📋 Prerequisites

- Node.js and npm
- A running MongoDB database
- An AWS account
- An S3 bucket
- AWS credentials with permission to:
  - `s3:PutObject`
  - `s3:GetObject`
  - `s3:DeleteObject`

## ⚙️ Environment Configuration

Create a `.env` file in the project root:

```env
PORT=5000
DB_STRING=mongodb://127.0.0.1:27017/file_management_db
JWT_KEY=replace_with_a_long_random_secret

AWS_REGION=ap-southeast-2
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
S3_BUCKET_NAME=your-s3-bucket-name

MAX_FILE_SIZE_MB=10
```

`AWS_REGION` and `MAX_FILE_SIZE_MB` have code-level fallbacks (`ap-southeast-2` and `10` MB). The database, JWT, AWS credentials, and S3 bucket values should be supplied for normal operation.

## ▶️ Installation and Execution

```bash
npm install
npm run dev
```

For production:

```bash
npm start
```

The server runs at `http://localhost:5000` by default.

### Web Pages

- `GET /login`
- `GET /register`
- `GET /dashboard`
- `GET /` — redirects to `/dashboard`
- `GET /test` — basic health-check response

## 🔐 Authentication

Register or login to receive a JWT. The API accepts the token in either form:

```http
Authorization: Bearer <JWT_TOKEN>
```

or as the HTTP-only `token` cookie set automatically during registration and login.

All routes under `/api/file` require authentication.

## 📮 API Reference

Base URL:

```text
http://localhost:5000
```

### Register User

**POST** `/api/user/register`

```json
{
  "userName": "Prateek Chourasiya",
  "emailId": "prateek@example.com",
  "password": "Password123!"
}
```

The username must be 3–30 characters. The password must be at least 8 characters and include uppercase, lowercase, numeric, and special characters.

![Postman testing screenshot of Register User API](</assets/Screenshot 2026-12-01 172228.png>)

### Login User

**POST** `/api/user/login`

```json
{
  "emailId": "prateek@example.com",
  "password": "Password123!"
}
```

![Postman testing screenshot of Login User API ](</assets/Screenshot 2026-12-01 232925.png>)

### Logout User

**POST** `/api/user/logout`

Clears the `token` cookie.

![Postman testing screenshot of Logout User API](</assets/Screenshot 2026-12-01 235512.png>)

### Get User Profile

**GET** `/api/user/profile`

Returns the authenticated user without the password, including populated uploaded-file references and `filesUploadedCount`.

![Postman testing screenshot of Get User Profile API](</assets/Screenshot 2026-12-01 233953.png>)

### Upload File

**POST** `/api/file/upload`

Use `multipart/form-data`:

- `file` — required file field
- `name` — optional display name

Example form fields:

```text
file: document.pdf
name: My Important Report
```

The file is uploaded to S3 under a category key such as `pdf/<unique-file-name>.pdf`. MongoDB stores the corresponding metadata and S3 key.

![Postman testing screenshot of Upload File API](</assets/Screenshot 2026-12-01 234152.png>)

### Get All Files

**GET** `/api/file/all`

Returns only files uploaded by the authenticated user.

Supported query parameters:

| Parameter | Example | Description |
| --- | --- | --- |
| `image=true` | `?image=true` | Filter to image category |
| `pdf=true` | `?pdf=true` | Filter to PDF category |
| `doc=true` | `?doc=true` | Filter to document category |
| `ppt=true` | `?ppt=true` | Filter to presentation category |
| `size=50` | `?size=50` | Minimum size in KB |
| `search=report` | `?search=report` | Search display or original filename |
| `sort=oldest` | `?sort=oldest` | Sort oldest first |
| `sort=newest` | `?sort=newest` | Sort newest first |

Filters can be combined:

```text
/api/file/all?pdf=true&size=20&search=report&sort=oldest
```

Without `sort=oldest`, files are sorted newest first.

![Postman testing screenshot 1 of Get All Files API](</assets/Screenshot 2026-12-01 234349.png>)

![Postman testing screenshot 2 of Get All Files API](</assets/Screenshot 2026-12-01 234501.png>)

### Get File Metadata

**GET** `/api/file/<FILE_ID>`

Returns metadata only for a file owned by the authenticated user.

![Postman testing screenshot of Get a single file/ Get file by Id API](</assets/Screenshot 2026-12-01 234637.png>)

### Download File

**GET** `/api/file/<FILE_ID>/download`

Returns a JSON response containing a presigned S3 download URL:

```json
{
  "success": true,
  "message": "Download URL generated. Valid for 1 hour.",
  "data": {
    "downloadUrl": "https://..."
  }
}
```
Open or request the `downloadUrl` to download the original file. The URL expires after 1 hour.

![Postman testing screenshot of Download File API](</assets/Screenshot 2026-12-01 234841.png>)

### Update File

**PUT** `/api/file/<FILE_ID>`

Rename with JSON:

```json
{
  "name": "Updated Report Name"
}
```

Or replace the S3 object and optionally rename it using `multipart/form-data`:

```text
file: replacement.pdf
name: Replacement Report
```

Replacing a file deletes the previous S3 object and creates a new object and metadata key. The previous S3 object is not retained.

![Postman testing screenshot of Update File API](</assets/Screenshot 2026-12-01 235050.png>)

### Delete File

**DELETE** `/api/file/<FILE_ID>`

Deletes the object from S3, removes the file metadata from MongoDB, removes the file reference from the user, and decrements `filesUploadedCount`.

![Postman testing screenshot of Delete File API](</assets/Screenshot 2026-12-01 235247.png>)


## 📬 Postman Testing

Create a collection in Postman named **Case Study 1** with the following requests:

1. `POST Register User`
2. `POST Logout User`
3. `POST Login User`
4. `GET User Profile`
5. `POST Upload File`
6. `GET Get All Files or Use Query Params`
7. `GET Get File by ID`
8. `GET Download File`
9. `PUT Update File`
10. `DELETE Delete File`

After login or registration, copy the returned JWT into the `Authorization: Bearer <JWT_TOKEN>` header for the protected file and profile requests. Postman may also accept the cookie automatically.

Postman screenshots are added under above after each API call.

## ⚠️ Error Handling

The centralized error middleware handles:

- Zod-style request validation errors
- Invalid MongoDB IDs and Mongoose validation
- Duplicate MongoDB keys
- Expired or invalid JWT values
- Missing or unexpected Multer file fields
- Upload size limits
- AWS and application errors

Typical statuses include `400`, `401`, `404`, `409`, and `500`.

## 🧪 Testing

Run the Jest and Supertest suite:

```bash
npm test
```

The current test suite covers valid uploads, display-name fallback, cookie authentication, bearer authentication, missing/invalid authentication, missing and unexpected file fields, prohibited extensions, size limits, and S3 upload failures.
