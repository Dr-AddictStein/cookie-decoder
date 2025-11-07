# Cookie Decoder Script

This script decodes the double-signed obfuscated cookie to extract user information.

## 🚀 Quick Start

### Basic Usage

```bash
node decode-cookie.js "your-cookie-value-here"
```

### Example

```bash
node decode-cookie.js "JreCmtY40Sp9g1PQk5dmQRXWvCprH3kBVtts-djJgHc.eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfdSI6ImMyYWIxOGZhLTEzODAtNDBhYS04MjIxLTU3ZDI5OTc2OTNlMiIsIl9yIjoyLCJfc2kiOiJlMjY4OGU4ZTgxMGY1MDM1MTNmMDUyM2NiMWU3YmY4NCIsImlhdCI6MTc2MjQxMDUyMywiZXhwIjoxNzYyNDEyOTIzfQ.aMhFY8QxC6Nm0HzOjSY9MSkGLXj-sBRyoDxWHay4UGs"
```

## 📋 Prerequisites

Make sure you have Node.js installed and the required dependency:

```bash
npm install jsonwebtoken
```

## ⚙️ Configuration

### Option 1: Environment Variables (Recommended)

Set your secrets as environment variables:

```bash
# Windows (PowerShell)
$env:COOKIE_SECRET="your-cookie-secret"
$env:JWT_SECRET="your-jwt-secret"
node decode-cookie.js "cookie-value"

# Linux/Mac (Bash)
export COOKIE_SECRET="your-cookie-secret"
export JWT_SECRET="your-jwt-secret"
node decode-cookie.js "cookie-value"
```

### Option 2: Edit Script Defaults

Edit the script and change the default values:

```javascript
const COOKIE_SECRET = 'your-actual-cookie-secret';
const JWT_SECRET = 'your-actual-jwt-secret';
```

## 📤 Output Formats

### Standard Output (Human-Readable)

```
═══════════════════════════════════════════════════════
                   USER INFORMATION                    
═══════════════════════════════════════════════════════

  User UUID:      c2ab18fa-1380-40aa-8221-57d2997693e2
  Role ID:        2
  Session ID:     e2688e8e810f503513f0523cb1e7bf84

───────────────────────────────────────────────────────
                   TOKEN VALIDITY                      
───────────────────────────────────────────────────────

  Issued At:      2025-11-06T07:28:43.000Z
  Expires At:     2025-11-06T08:08:43.000Z
  Status:         ✅ VALID
  Time Remaining: 35 minutes 12 seconds

═══════════════════════════════════════════════════════
```

### JSON Output (Programmatic Use)

```bash
JSON_OUTPUT=true node decode-cookie.js "cookie-value"
```

Returns:
```json
{
  "userUuid": "c2ab18fa-1380-40aa-8221-57d2997693e2",
  "roleId": 2,
  "sessionId": "e2688e8e810f503513f0523cb1e7bf84",
  "issuedAt": "2025-11-06T07:28:43.000Z",
  "expiresAt": "2025-11-06T08:08:43.000Z",
  "isExpired": false,
  "timeRemaining": 2112000
}
```

## 🔍 What Gets Extracted

The script extracts the following information:

| Field | Description | Example |
|-------|-------------|---------|
| `userUuid` | User's unique identifier | `c2ab18fa-1380-40aa-8221-57d2997693e2` |
| `roleId` | User's role ID | `2` |
| `sessionId` | Current session ID | `e2688e8e810f503513f0523cb1e7bf84` |
| `issuedAt` | When token was created | `2025-11-06T07:28:43.000Z` |
| `expiresAt` | When token expires | `2025-11-06T08:08:43.000Z` |
| `isExpired` | Is token expired? | `false` |
| `timeRemaining` | Time until expiry (ms) | `2112000` |

## 🛡️ Security Features

The script verifies:
1. **HMAC Signature** - Ensures cookie hasn't been tampered with
2. **JWT Signature** - Validates token authenticity
3. **Token Expiration** - Checks if token is still valid

## ❌ Common Errors

### "Invalid HMAC signature!"
- **Cause**: COOKIE_SECRET doesn't match
- **Solution**: Use the correct COOKIE_SECRET from your `.env` file

### "Invalid signature"
- **Cause**: JWT_SECRET doesn't match
- **Solution**: Use the correct JWT_SECRET from your `.env` file

### "Invalid token format"
- **Cause**: Cookie value is incomplete or corrupted
- **Solution**: Copy the entire cookie value from your browser/Postman

### "jwt malformed"
- **Cause**: Cookie value is not properly formatted
- **Solution**: Ensure you copied the complete cookie value

## 🔧 Getting Cookie Value

### From Postman
1. Click on **Cookies** below the Send button
2. Find `wealth360_token`
3. Copy the entire value

### From Browser DevTools
1. Open Developer Tools (F12)
2. Go to **Application** tab → **Cookies**
3. Find `wealth360_token`
4. Copy the value

### From HTTP Response
Look for the `Set-Cookie` header:
```
Set-Cookie: wealth360_token=<copy-this-value>; HttpOnly; Secure; ...
```

## 💻 Integration Example

Use the script in your Node.js application:

```javascript
const { execSync } = require('child_process');

function decodeCookie(cookieValue) {
  const result = execSync(
    `JSON_OUTPUT=true node decode-cookie.js "${cookieValue}"`,
    { encoding: 'utf-8' }
  );
  
  // Parse JSON from output
  const lines = result.split('\n');
  const jsonLine = lines.find(line => line.startsWith('{'));
  return JSON.parse(jsonLine);
}

// Usage
const userInfo = decodeCookie('cookie-value-here');
console.log(`User: ${userInfo.userUuid}`);
console.log(`Role: ${userInfo.roleId}`);
console.log(`Session: ${userInfo.sessionId}`);
```

## 📝 Notes

- The script can decode **expired tokens** (it will show as expired but still extract the data)
- The script works **offline** (no API calls needed)
- The script requires the **same secrets** used to create the cookie
- The decoded information is the **original data** from login time

## 🆘 Need Help?

If you encounter issues:
1. Check that you have the correct `COOKIE_SECRET` and `JWT_SECRET`
2. Verify you copied the complete cookie value
3. Ensure `jsonwebtoken` package is installed
4. Check that the cookie hasn't been truncated

---

**Created for WEALTH360 IAM System** 🔐

