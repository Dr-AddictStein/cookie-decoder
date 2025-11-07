#!/usr/bin/env node

/**
 * Cookie Decoder Script
 * Decodes the double-signed obfuscated cookie to extract user information
 * 
 * Usage:
 *   node decode-cookie.js "your-cookie-value-here"
 * 
 * Or run interactively:
 *   node decode-cookie.js
 */

const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// Configuration (load from environment or use defaults)
const COOKIE_SECRET = process.env.COOKIE_SECRET || 'your-very-strong-cookie-secret-key-here';
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

/**
 * Verifies HMAC signature and extracts JWT from double-signed token
 */
function verifyAndExtractToken(signedToken) {
  const parts = signedToken.split('.');
  
  if (parts.length < 4) {
    throw new Error('Invalid token format. Expected: <hmac_signature>.<jwt_header>.<jwt_payload>.<jwt_signature>');
  }
  
  // First part is HMAC signature, rest is JWT
  const hmacSignature = parts[0];
  const jwtToken = parts.slice(1).join('.');
  
  // Verify HMAC signature
  const expectedSignature = crypto
    .createHmac('sha256', COOKIE_SECRET)
    .update(jwtToken)
    .digest('base64url');
  
  if (hmacSignature !== expectedSignature) {
    throw new Error('Invalid HMAC signature! Token may have been tampered with.');
  }
  
  console.log('✅ HMAC signature verified successfully!\n');
  return jwtToken;
}

/**
 * Decodes JWT and extracts user information
 */
function decodeUserInfo(jwtToken) {
  try {
    // Verify JWT signature and decode
    const decoded = jwt.verify(jwtToken, JWT_SECRET);
    
    console.log('✅ JWT signature verified successfully!\n');
    
    // Extract obfuscated claims
    const userInfo = {
      userUuid: decoded._u,
      roleId: decoded._r,
      sessionId: decoded._si,
      issuedAt: new Date(decoded.iat * 1000).toISOString(),
      expiresAt: new Date(decoded.exp * 1000).toISOString(),
      isExpired: decoded.exp * 1000 < Date.now(),
      timeRemaining: decoded.exp * 1000 - Date.now()
    };
    
    return userInfo;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      // Even if expired, we can decode it
      const decoded = jwt.decode(jwtToken);
      
      console.log('⚠️  JWT token has EXPIRED!\n');
      
      return {
        userUuid: decoded._u,
        roleId: decoded._r,
        sessionId: decoded._si,
        issuedAt: new Date(decoded.iat * 1000).toISOString(),
        expiresAt: new Date(decoded.exp * 1000).toISOString(),
        isExpired: true,
        timeRemaining: 0
      };
    }
    throw error;
  }
}

/**
 * Format time remaining in human-readable format
 */
function formatTimeRemaining(ms) {
  if (ms <= 0) return 'Expired';
  
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  
  if (minutes > 0) {
    return `${minutes} minute${minutes !== 1 ? 's' : ''} ${seconds} second${seconds !== 1 ? 's' : ''}`;
  }
  return `${seconds} second${seconds !== 1 ? 's' : ''}`;
}

/**
 * Pretty print user information
 */
function displayUserInfo(userInfo) {
  console.log('═══════════════════════════════════════════════════════');
  console.log('                   USER INFORMATION                    ');
  console.log('═══════════════════════════════════════════════════════');
  console.log();
  console.log(`  User UUID:      ${userInfo.userUuid}`);
  console.log(`  Role ID:        ${userInfo.roleId}`);
  console.log(`  Session ID:     ${userInfo.sessionId}`);
  console.log();
  console.log('───────────────────────────────────────────────────────');
  console.log('                   TOKEN VALIDITY                      ');
  console.log('───────────────────────────────────────────────────────');
  console.log();
  console.log(`  Issued At:      ${userInfo.issuedAt}`);
  console.log(`  Expires At:     ${userInfo.expiresAt}`);
  console.log(`  Status:         ${userInfo.isExpired ? '❌ EXPIRED' : '✅ VALID'}`);
  console.log(`  Time Remaining: ${formatTimeRemaining(userInfo.timeRemaining)}`);
  console.log();
  console.log('═══════════════════════════════════════════════════════');
  console.log();
}

/**
 * Main function
 */
async function main() {
  console.log();
  console.log('🔓 Cookie Decoder - WEALTH360 IAM System');
  console.log('═══════════════════════════════════════════════════════');
  console.log();

  let cookieValue = process.argv[2];

  // If no argument provided, prompt for input (in Node.js 14+)
  if (!cookieValue) {
    console.log('Please provide the cookie value:');
    console.log();
    console.log('Usage:');
    console.log('  node decode-cookie.js "your-cookie-value"');
    console.log();
    console.log('Or set as argument when running the script.');
    console.log();
    process.exit(1);
  }

  try {
    console.log('🔍 Analyzing cookie...\n');
    
    // Step 1: Verify HMAC and extract JWT
    console.log('Step 1: Verifying HMAC signature...');
    const jwtToken = verifyAndExtractToken(cookieValue);
    
    // Step 2: Decode JWT and extract user info
    console.log('Step 2: Decoding JWT token...');
    const userInfo = decodeUserInfo(jwtToken);
    
    // Step 3: Display results
    console.log();
    displayUserInfo(userInfo);
    
    // Return as JSON for programmatic use
    if (process.env.JSON_OUTPUT === 'true') {
      console.log('JSON Output:');
      console.log(JSON.stringify(userInfo, null, 2));
    }
    
  } catch (error) {
    console.error();
    console.error('❌ ERROR:', error.message);
    console.error();
    
    if (error.message.includes('HMAC')) {
      console.error('💡 Hint: Make sure COOKIE_SECRET matches the one used to create the cookie');
    } else if (error.message.includes('signature')) {
      console.error('💡 Hint: Make sure JWT_SECRET matches the one used to create the token');
    } else if (error.message.includes('malformed')) {
      console.error('💡 Hint: Check if the cookie value is complete and not truncated');
    }
    
    console.error();
    console.error('Environment variables:');
    console.error(`  COOKIE_SECRET: ${COOKIE_SECRET === 'your-very-strong-cookie-secret-key-here' ? '⚠️  Using default!' : '✓ Set'}`);
    console.error(`  JWT_SECRET: ${JWT_SECRET === 'supersecretkey' ? '⚠️  Using default!' : '✓ Set'}`);
    console.error();
    
    process.exit(1);
  }
}

// Run the script
main();

