/**
 * MC3 Streaming Projection — Auth Layer
 *
 * AES-GCM encryption/decryption using Web Crypto API.
 * Password → PBKDF2 key derivation → AES-256-GCM encrypt/decrypt.
 *
 * On page load: shows lock screen, hides app.
 * On correct password: decrypts default data, unlocks app, stores session key.
 */

window.MC3Auth = (function () {
  'use strict';

  // Salt and IV are public — security comes from the password + PBKDF2 iterations
  var PBKDF2_ITERATIONS = 100000;

  /**
   * Derive an AES-256-GCM key from a password string.
   */
  async function deriveKey(password, salt) {
    var enc = new TextEncoder();
    var keyMaterial = await crypto.subtle.importKey(
      'raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * Encrypt a string. Returns base64-encoded string containing salt + iv + ciphertext.
   */
  async function encrypt(plaintext, password) {
    var enc = new TextEncoder();
    var salt = crypto.getRandomValues(new Uint8Array(16));
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var key = await deriveKey(password, salt);
    var ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv },
      key,
      enc.encode(plaintext)
    );
    // Combine: salt (16) + iv (12) + ciphertext
    var combined = new Uint8Array(salt.length + iv.length + ciphertext.byteLength);
    combined.set(salt, 0);
    combined.set(iv, salt.length);
    combined.set(new Uint8Array(ciphertext), salt.length + iv.length);
    return btoa(String.fromCharCode.apply(null, combined));
  }

  /**
   * Decrypt a base64-encoded encrypted string. Returns plaintext or throws on wrong password.
   */
  async function decrypt(encryptedBase64, password) {
    var raw = Uint8Array.from(atob(encryptedBase64), function (c) { return c.charCodeAt(0); });
    var salt = raw.slice(0, 16);
    var iv = raw.slice(16, 28);
    var ciphertext = raw.slice(28);
    var key = await deriveKey(password, salt);
    var decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv },
      key,
      ciphertext
    );
    return new TextDecoder().decode(decrypted);
  }

  /**
   * Check if user is already authenticated this session.
   */
  function isAuthenticated() {
    return sessionStorage.getItem('mc3_authed') === '1';
  }

  /**
   * Mark session as authenticated.
   */
  function setAuthenticated() {
    sessionStorage.setItem('mc3_authed', '1');
  }

  /**
   * Show the lock screen, hide the app.
   */
  function showLockScreen() {
    document.getElementById('lock-screen').style.display = 'flex';
    document.getElementById('app-wrapper').style.display = 'none';
    // Focus password input
    setTimeout(function () {
      var input = document.getElementById('lock-password');
      if (input) input.focus();
    }, 100);
  }

  /**
   * Hide the lock screen, show the app.
   */
  function unlock() {
    document.getElementById('lock-screen').style.display = 'none';
    document.getElementById('app-wrapper').style.display = '';
    setAuthenticated();
  }

  return {
    encrypt: encrypt,
    decrypt: decrypt,
    isAuthenticated: isAuthenticated,
    setAuthenticated: setAuthenticated,
    showLockScreen: showLockScreen,
    unlock: unlock
  };
})();
