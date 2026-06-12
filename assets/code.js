/* ============================================================================
   code.js  —  Progress-code encoder / decoder
   ----------------------------------------------------------------------------
   Turns a student's run (the option they picked at each scored decision) into a
   short, license-key-looking code such as  Q7KM-2P9X-4WZ3-RJ6  and back again.

   Design goals (per project brief):
     * Collect NO personal data. The code only contains choice indices.
     * Look random/opaque to a casual eye so students can't trivially edit it
       to inflate a score. This is obfuscation + a checksum, NOT cryptographic
       security (everything runs client-side). Tampering is possible for a
       determined person, but it takes real effort and a wrong edit fails the
       checksum and is rejected by the decoder.

   This file is SHARED, byte-for-byte, by:
     * /index.html            (the flashy web game)
     * /instructor/index.html (the decoder)
   and an identical inlined copy lives inside the single-file Canvas version
   (/canvas/zebrafish-research-quest.html).  >>> KEEP ALL COPIES IN SYNC <<<

   Public API (attached to window.ScoreCode):
     ScoreCode.encode({ version, choices:[..6 ints 0..2], terminal:0|1 })  -> "XXXX-XXXX-..."
     ScoreCode.decode("XXXX-XXXX-...")  -> { version, choices, terminal } | null
   ============================================================================ */
(function (global) {
  "use strict";

  // How many scored decisions a run contains. Must match scenario.js.
  var CHOICE_COUNT = 6;

  // --- Deterministic, unambiguous base-32 alphabet -------------------------
  // Clean characters only (no 0/O/1/I/L mix-ups), then shuffled with a fixed
  // seed so the output looks scrambled. Encoder and decoder build it the same
  // way, so they always agree.
  var BASE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789" + "0"; // 32 unique chars

  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildAlphabet() {
    var arr = BASE_CHARS.split("");
    var rng = mulberry32(0x5A3D17); // fixed seed -> fixed permutation
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr.join("");
  }

  var ALPHABET = buildAlphabet();           // 32 chars, scrambled
  var INDEX = {};                            // char -> 5-bit value
  for (var a = 0; a < ALPHABET.length; a++) INDEX[ALPHABET[a]] = a;

  // --- Keystream for the XOR scramble --------------------------------------
  // Position-dependent so identical bytes don't encode to identical output.
  var KEY = [0x3F, 0xA2, 0x5C, 0x91, 0x6E, 0xDB, 0x07, 0xB4];
  function ks(i) {
    return (KEY[i % KEY.length] ^ ((i * 31 + 7) & 0xFF)) & 0xFF;
  }

  // --- Checksum over the meaningful bytes -----------------------------------
  function checksum(version, choices, terminal) {
    var sum = (version * 7 + terminal * 101 + 17) & 0xFF;
    for (var i = 0; i < choices.length; i++) {
      sum = (sum + choices[i] * (i + 2) * 13) & 0xFF;
    }
    return sum & 0xFF;
  }

  // --- base32 over a fixed-length byte array --------------------------------
  function bytesToBase32(bytes) {
    var bits = 0, value = 0, out = "";
    for (var i = 0; i < bytes.length; i++) {
      value = (value << 8) | bytes[i];
      bits += 8;
      while (bits >= 5) {
        out += ALPHABET[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }
    if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
    return out;
  }

  function base32ToBytes(str, byteLen) {
    var bits = 0, value = 0, out = [];
    for (var i = 0; i < str.length; i++) {
      var idx = INDEX[str[i]];
      if (idx === undefined) return null;
      value = (value << 5) | idx;
      bits += 5;
      if (bits >= 8) {
        out.push((value >>> (bits - 8)) & 0xFF);
        bits -= 8;
      }
    }
    if (out.length < byteLen) return null;
    return out.slice(0, byteLen);
  }

  function group4(str) {
    return str.replace(/(.{4})/g, "$1-").replace(/-$/, "");
  }

  // --- Public: encode -------------------------------------------------------
  function encode(run) {
    var version = (run && run.version) || 1;
    var terminal = run && run.terminal ? 1 : 0;
    var choices = (run && run.choices) ? run.choices.slice(0, CHOICE_COUNT) : [];
    while (choices.length < CHOICE_COUNT) choices.push(0);

    var bytes = [version & 0xFF];
    for (var i = 0; i < CHOICE_COUNT; i++) bytes.push(choices[i] & 0xFF);
    bytes.push(terminal & 0xFF);
    bytes.push(checksum(version, choices, terminal));

    for (var b = 0; b < bytes.length; b++) bytes[b] = (bytes[b] ^ ks(b)) & 0xFF;

    return group4(bytesToBase32(bytes));
  }

  // --- Public: decode -------------------------------------------------------
  function decode(code) {
    if (!code || typeof code !== "string") return null;
    var clean = code.toUpperCase().replace(/[^A-Z0-9]/g, "");
    // 9 bytes -> 15 base32 chars
    var BYTE_LEN = CHOICE_COUNT + 3; // version + choices + terminal + checksum
    var bytes = base32ToBytes(clean, BYTE_LEN);
    if (!bytes) return null;

    for (var b = 0; b < bytes.length; b++) bytes[b] = (bytes[b] ^ ks(b)) & 0xFF;

    var version = bytes[0];
    var choices = bytes.slice(1, 1 + CHOICE_COUNT);
    var terminal = bytes[1 + CHOICE_COUNT];
    var given = bytes[2 + CHOICE_COUNT];

    if (terminal !== 0 && terminal !== 1) return null;
    for (var i = 0; i < choices.length; i++) {
      if (choices[i] < 0 || choices[i] > 9) return null; // sane range guard
    }
    if (checksum(version, choices, terminal) !== given) return null;

    return { version: version, choices: choices, terminal: terminal };
  }

  global.ScoreCode = { encode: encode, decode: decode, CHOICE_COUNT: CHOICE_COUNT };

})(typeof window !== "undefined" ? window : this);
