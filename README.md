# NestJS Blog API

A production-ready RESTful API built with NestJS, featuring JWT authentication with refresh tokens, blog post management, and user administration.

## 🚀 Features

### Authentication & Authorization
- **JWT-based authentication** with access and refresh tokens
- **Secure password hashing** using bcrypt
- **HTTP-only cookies** for refresh token storage
- **Global JWT guard** with public route decorator
- **Token refresh mechanism** for seamless user experience
- **Logout functionality** with token invalidation

### Blog Management
- **CRUD operations** for blog posts
- **Pagination support** with customizable page size
- **Sorting capabilities** (by id, title, createdAt)
- **Soft delete** implementation
- **Author-post relationships**

### User Management
- **User registration** with validation
- **User profile management**
- **Paginated user listing**
- **Soft delete** for users

### Security & Best Practices
- **Global validation pipes** with whitelist and transform
- **CORS configuration** for cross-origin requests
- **Global exception filter** for consistent error handling
- **Response transformation interceptor**
- **Environment-based configuration**

## 📋 Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database
- pnpm package manager

## 🛠️ Installation

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env
```

## ⚙️ Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/nestjs_blog"

# JWT Configuration
JWT_SECRET="your-secret-key"
JWT_EXPIRE="15m"
JWT_REFRESH_SECRET="your-refresh-secret-key"
JWT_REFRESH_EXPIRE="7d"

# Server
PORT=3000
NODE_ENV="development"
```

## 🗄️ Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# (Optional) Seed database
npx prisma db seed
```

## 🚀 Running the Application

```bash
# Development mode
pnpm run start:dev

# Production mode
pnpm run build
pnpm run start:prod

# Debug mode
pnpm run start:debug
```

The API will be available at `http://localhost:3000`

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe",
  "password": "password123"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```
*Note: Refresh token is set as HTTP-only cookie*

#### Refresh Token
```http
POST /auth/refresh-token
Cookie: refresh_token=<refresh_token>

Response:
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Get Profile
```http
GET /auth/profile
Authorization: Bearer <access_token>

Response:
{
  "success": true,
  "data": {
    "userId": 1,
    "email": "user@example.com"
  }
}
```

#### Logout
```http
POST /auth/logout
Authorization: Bearer <access_token>

Response:
{
  "success": true,
  "data": {
    "success": true
  }
}
```

### Post Endpoints

#### Create Post
```http
POST /posts
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "My First Blog Post",
  "content": "This is the content of my blog post",
  "published": true,
  "authorId": 1
}
```

#### Get All Posts (with pagination)
```http
GET /posts?page=1&limit=10&sortBy=createdAt&order=desc
Authorization: Bearer <access_token>

Response:
{
  "success": true,
  "data": {
    "data": [...],
    "meta": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5
    }
  }
}
```

#### Get Single Post
```http
GET /posts/:id
Authorization: Bearer <access_token>
```

#### Update Post
```http
PUT /posts/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content"
}
```

#### Delete Post (Soft Delete)
```http
DELETE /posts/:id
Authorization: Bearer <access_token>
```

### User Endpoints

#### Create User
```http
POST /users
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "email": "newuser@example.com",
  "name": "Jane Doe",
  "password": "password123"
}
```

#### Get All Users (with pagination)
```http
GET /users?page=1&limit=10&sortBy=id&order=asc
Authorization: Bearer <access_token>
```

#### Get Single User
```http
GET /users/:id
Authorization: Bearer <access_token>
```

#### Update User
```http
PUT /users/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Updated Name"
}
```

#### Delete User (Soft Delete)
```http
DELETE /users/:id
Authorization: Bearer <access_token>
```

## 🏗️ Project Structure

```
src/
├── auth/                      # Authentication module
│   ├── dto/                   # Data transfer objects
│   │   ├── login.dto.ts
│   │   └── register.dto.ts
│   ├── guards/                # Auth guards
│   │   ├── jwt-auth.guard.ts
│   │   ├── jwt-refresh.guard.ts
│   │   └── local-auth.guard.ts
│   ├── strategies/            # Passport strategies
│   │   ├── jwt.strategy.ts
│   │   ├── local.strategy.ts
│   │   └── refresh.strategy.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── auth.module.ts
│   └── types.ts
├── common/                    # Shared utilities
│   ├── decorator/             # Custom decorators
│   │   └── public/            # @IsPublic decorator
│   ├── filters/               # Exception filters
│   │   └── global-exception/
│   ├── interceptor/           # Response interceptors
│   │   └── transform-response/
│   └── types/
├── post/                      # Post module
│   ├── dto/
│   │   ├── create-post.dto.ts
│   │   └── update-post.dto.ts
│   ├── entities/
│   │   └── post.entity.ts
│   ├── post.controller.ts
│   ├── post.service.ts
│   └── post.module.ts
├── user/                      # User module
│   ├── dto/
│   │   ├── create-user.dto.ts
│   │   └── update-user.dto.ts
│   ├── user.controller.ts
│   ├── user.service.ts
│   └── user.module.ts
├── prisma/                    # Prisma module
│   ├── prisma.service.ts
│   └── prisma.module.ts
├── app.controller.ts
├── app.service.ts
├── app.module.ts
└── main.ts
```

## 🔒 Security Features

- **Password Hashing**: All passwords are hashed using bcrypt with salt rounds
- **JWT Tokens**: Short-lived access tokens (15 minutes) and long-lived refresh tokens (7 days)
- **HTTP-Only Cookies**: Refresh tokens stored in secure HTTP-only cookies
- **CORS Protection**: Configured CORS with specific origins
- **Input Validation**: Class-validator for DTO validation
- **Whitelist**: Strips unknown properties from requests
- **Global Guards**: JWT authentication applied globally with opt-out decorator

## 🧪 Testing

```bash
# Unit tests
pnpm run test

# E2E tests
pnpm run test:e2e

# Test coverage
pnpm run test:cov
```

## 📦 Database Schema

### User Model
```prisma
model User {
  id           Int       @id @default(autoincrement())
  email        String    @unique
  name         String
  password     String
  posts        Post[]
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  deletedAt    DateTime?
  refreshToken String?
}
```

### Post Model
```prisma
model Post {
  id        Int       @id @default(autoincrement())
  title     String
  content   String?
  published Boolean   @default(false)
  authorId  Int
  author    User      @relation(fields: [authorId], references: [id])
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?
}
```

## 🎯 Key Implementation Details

### Global JWT Authentication
All routes are protected by default using a global JWT guard. Use the `@IsPublic()` decorator to make routes publicly accessible:

```typescript
@IsPublic()
@Post('login')
async login() {
  // Public route - no authentication required
}
```

### Refresh Token Flow
1. User logs in and receives access token + refresh token (in cookie)
2. Access token expires after 15 minutes
3. Client calls `/auth/refresh-token` with refresh token cookie
4. Server validates refresh token and issues new tokens
5. Old refresh token is invalidated

### Soft Delete Implementation
Both users and posts use soft delete:
- Records are marked with `deletedAt` timestamp
- Queries automatically filter out deleted records
- Data can be recovered if needed

### Response Transformation
All API responses follow a consistent format:
```json
{
  "success": true,
  "data": { ... }
}
```

## 🔧 Development Tools

- **ESLint**: Code linting with Prettier integration
- **Prettier**: Code formatting
- **TypeScript**: Type safety
- **Prisma**: Type-safe database client
- **Class Validator**: DTO validation
- **Class Transformer**: Object transformation

## 📝 Code Quality

```bash
# Lint code
pnpm run lint

# Format code
pnpm run format
```

## 🚀 Deployment

### Production Build
```bash
pnpm run build
```

### Environment Configuration
Ensure all environment variables are properly set in production:
- Use strong JWT secrets
- Set `NODE_ENV=production`
- Configure secure database connection
- Enable HTTPS for cookies (`secure: true`)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is [MIT licensed](LICENSE).

## 👤 Author

Built with ❤️ using NestJS

## 🔗 Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [Prisma Documentation](https://www.prisma.io/docs)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
