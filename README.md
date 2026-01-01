# Analyser Backend API Documentation

This project provides a RESTful API for the Analyser application.

## Authentication Routes

Base URL: `/v1/auth`

### 1. Register
Create a new user account.
- **URL**: `/register`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "email": "user@example.com",     // Required, valid email
    "password": "password123",       // Required, min 8 chars
    "username": "johndoe",           // Required, min 1 char
    "phone": "1234567890"            // Optional
  }
  ```
- **Success Response**: `201 Created`

### 2. Login
Authenticate a user and retrieve tokens.
- **URL**: `/login`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "email": "user@example.com",     // Required
    "password": "password123"        // Required
  }
  ```
- **Success Response**: `200 OK` (returns user object and tokens)

### 3. Logout
Invalidate the refresh token.
- **URL**: `/logout`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "refreshToken": "eyJhb..."       // Required
  }
  ```
- **Success Response**: `204 No Content`

### 4. Refresh Tokens
Obtain new access and refresh tokens.
- **URL**: `/refresh-tokens`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "refreshToken": "eyJhb..."       // Required
  }
  ```
- **Success Response**: `200 OK`

### 5. Forgot Password
Request a password reset email.
- **URL**: `/forgot-password`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "email": "user@example.com"      // Required
  }
  ```
- **Success Response**: `204 No Content`

### 6. Reset Password
Reset password using the token received via email.
- **URL**: `/reset-password`
- **Method**: `POST`
- **Query Params**:
  - `token`: The reset token received in the email.
- **Body**:
  ```json
  {
    "password": "newpassword123"     // Required, min 8 chars
  }
  ```
- **Success Response**: `204 No Content`

### 7. Verify OTP
Verify email using the One-Time Password sent after registration.
- **URL**: `/verify-otp`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "email": "user@example.com",     // Required
    "otp": "123456"                  // Required, length 6
  }
  ```
- **Success Response**: `200 OK`

### 8. Update Password
Change the current user's password.
- **URL**: `/update-password`
- **Method**: `POST`
- **Headers**:
  - `Authorization`: `Bearer <access_token>`
- **Body**:
  ```json
  {
    "oldPassword": "currentpassword", // Required
    "newPassword": "newpassword123"   // Required
  }
  ```
- **Success Response**: `204 No Content`

## Stock Analysis Routes

Base URL: `/v1/stocks`

### 1. Analyze Stocks
Analyze a list of stocks and identify the best investment opportunity using AI.
- **URL**: `/analyze`
- **Method**: `POST`
- **Headers**:
  - `Authorization`: `Bearer <access_token>`
- **Body**:
  ```json
  {
    "symbols": ["AAPL", "GOOGL", "TSLA"] // Required, array of stock symbols (min 2)
  }
  ```
- **Success Response**: `200 OK`
  ```json
  {
    "winner": "AAPL",
    "analysis": [
      {
        "symbol": "AAPL",
        "metrics": { ... },
        "pros": [...],
        "cons": [...]
      }
    ],
    "reasoning": "...",
    "riskAnalysis": "..."
  }
  ```
