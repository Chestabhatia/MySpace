# Postman API Testing Guide

## 📋 Setup Instructions

### 1. Base URL
Your backend server should be running on: `http://localhost:5000`

### 2. Import Collection
1. Open Postman
2. Click **Import** button (top left)
3. Select the `Secure-Notes-Vault.postman_collection.json` file
4. The collection will be imported with all endpoints pre-configured

### 3. Environment Variables (Optional but Recommended)
Create a Postman Environment:
1. Click **Environments** → **Create Environment**
2. Name it: "Secure Notes Vault"
3. Add variables:
   - `base_url`: `http://localhost:5000`
   - `token`: (leave empty, will be set automatically after login)

## 🔐 Authentication Flow

### Step 1: Register a User
**POST** `http://localhost:5000/api/auth/register`

**Body (JSON):**
```json
{
  "username": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response:** You'll get a success message

### Step 2: Login
**POST** `http://localhost:5000/api/auth/login`

**Body (JSON):**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**⚠️ IMPORTANT:** Copy this token! You'll need it for all protected routes.

### Step 3: Set Authorization Token
For all protected routes, add the token in the **Authorization** tab:
1. Select **Type**: Bearer Token
2. Paste your token in the **Token** field

OR add it as a header:
- **Key**: `Authorization`
- **Value**: `Bearer YOUR_TOKEN_HERE`

## 📝 API Endpoints

### Authentication Endpoints

#### 1. Register User
- **Method**: POST
- **URL**: `{{base_url}}/api/auth/register`
- **Body**: 
```json
{
  "username": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

#### 2. Login
- **Method**: POST
- **URL**: `{{base_url}}/api/auth/login`
- **Body**:
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

### Notes Endpoints (All require Authentication)

#### 3. Create Note
- **Method**: POST
- **URL**: `{{base_url}}/api/notes`
- **Headers**: `Authorization: Bearer YOUR_TOKEN`
- **Body**:
```json
{
  "title": "My First Note",
  "content": "This is the content of my note",
  "category": "Personal",
  "tags": ["important", "todo"],
  "color": "#ffffff",
  "isEncrypted": false
}
```

#### 4. Get All Notes
- **Method**: GET
- **URL**: `{{base_url}}/api/notes`
- **Query Parameters** (optional):
  - `category`: Filter by category
  - `tag`: Filter by tag
  - `search`: Search in title/content
  - `favorite`: `true` or `false`
  - `archived`: `true` or `false`
  - `deleted`: `true` or `false`

**Example**: `{{base_url}}/api/notes?favorite=true&category=Work`

#### 5. Get Single Note
- **Method**: GET
- **URL**: `{{base_url}}/api/notes/:id`
- **Replace**: `:id` with actual note ID

#### 6. Update Note
- **Method**: PUT
- **URL**: `{{base_url}}/api/notes/:id`
- **Body**:
```json
{
  "title": "Updated Title",
  "content": "Updated content",
  "category": "Work",
  "tags": ["updated"],
  "isFavorite": true
}
```

#### 7. Delete Note (Soft Delete)
- **Method**: DELETE
- **URL**: `{{base_url}}/api/notes/:id`

#### 8. Toggle Favorite
- **Method**: PATCH
- **URL**: `{{base_url}}/api/notes/:id/favorite`

#### 9. Archive Note
- **Method**: PATCH
- **URL**: `{{base_url}}/api/notes/:id/archive`

#### 10. Unarchive Note
- **Method**: PATCH
- **URL**: `{{base_url}}/api/notes/:id/unarchive`

#### 11. Restore Note
- **Method**: PATCH
- **URL**: `{{base_url}}/api/notes/:id/restore`

#### 12. Permanently Delete Note
- **Method**: DELETE
- **URL**: `{{base_url}}/api/notes/:id/permanent`

#### 13. Get Statistics
- **Method**: GET
- **URL**: `{{base_url}}/api/notes/stats`

#### 14. Get Categories
- **Method**: GET
- **URL**: `{{base_url}}/api/notes/categories`

#### 15. Get Tags
- **Method**: GET
- **URL**: `{{base_url}}/api/notes/tags`

### AI Endpoints (All require Authentication)

#### 16. Process AI Command
- **Method**: POST
- **URL**: `{{base_url}}/api/ai/command`
- **Body**:
```json
{
  "command": "Create a note about today's meeting"
}
```

#### 17. Get AI Insights
- **Method**: GET
- **URL**: `{{base_url}}/api/ai/insights`

#### 18. Generate Content
- **Method**: POST
- **URL**: `{{base_url}}/api/ai/generate`
- **Body**:
```json
{
  "prompt": "Generate a meeting notes template",
  "context": true
}
```

## 🧪 Testing Tips

### 1. Test Authentication First
Always start by registering and logging in to get your token.

### 2. Save Token Automatically
In Postman, you can create a script to automatically save the token:
1. Go to **Tests** tab in Login request
2. Add this script:
```javascript
if (pm.response.code === 200) {
    const response = pm.response.json();
    pm.environment.set("token", response.token);
    console.log("Token saved:", response.token);
}
```

### 3. Use Environment Variables
Instead of hardcoding URLs, use `{{base_url}}` in your requests.

### 4. Test Error Cases
- Try accessing protected routes without token (should get 401)
- Try invalid credentials (should get 400)
- Try creating duplicate email (should get 400)

## 📊 Example Test Scenarios

### Scenario 1: Complete Note Workflow
1. Register → Login → Get Token
2. Create Note → Get All Notes → Verify note appears
3. Update Note → Get Single Note → Verify changes
4. Toggle Favorite → Get All Notes → Verify favorite status
5. Archive Note → Get Archived Notes → Verify archived
6. Restore Note → Get All Notes → Verify restored
7. Delete Note → Get Deleted Notes → Verify in trash
8. Permanently Delete → Get All Notes → Verify removed

### Scenario 2: Search and Filter
1. Create multiple notes with different categories
2. Search by category
3. Search by tag
4. Search by text
5. Filter favorites
6. Filter archived

### Scenario 3: AI Commands
1. "Create a note about project planning"
2. "Search for notes about meetings"
3. "Generate a todo list template"
4. "Show me all my notes"

## 🔍 Common Issues

### Issue: 401 Unauthorized
**Solution**: Make sure you've:
- Logged in and copied the token
- Added `Authorization: Bearer YOUR_TOKEN` header
- Token hasn't expired (tokens expire after 1 hour)

### Issue: 400 Bad Request
**Solution**: Check:
- Request body format (must be valid JSON)
- Required fields are present
- Field validation (e.g., password requirements, email format)

### Issue: 500 Internal Server Error
**Solution**: Check:
- Backend server is running
- MongoDB is connected
- Environment variables are set correctly

### Issue: CORS Error
**Solution**: Make sure:
- Backend has CORS enabled (already configured)
- You're using the correct base URL

## 📝 Notes

- All timestamps are in ISO format
- Encrypted notes are automatically decrypted when retrieved
- Soft-deleted notes can be restored
- Permanent delete cannot be undone
- Token expires after 1 hour (need to login again)



