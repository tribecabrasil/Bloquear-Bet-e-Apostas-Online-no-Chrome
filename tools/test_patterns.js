// Functional tests for the pattern logic (the part prone to false positives).
// Run: node tools/test_patterns.js  (or `npm test`)
import assert from "node:assert/strict";
import { regexForEntry, matchesEntry, parseInput, bypassRegex } from "../src/lib/patterns.js";

let pass = 0;
const check = (name, fn) => {
  try {
    fn();
    pass++;
    console.log("  ✓ " + name);
  } catch (e) {
    console.error("  ✗ " + name + "\n    " + e.message);
    process.exitCode = 1;
  }
};

const tld = { type: "tld", value: "bet" };
const dom = { type: "domain", value: "casino.com" };
const betbr = { type: "domain", value: "bet.br" };
const kw = { type: "keyword", value: "aposta" };

console.log("TLD .bet");
check("matches casino.bet", () => assert.ok(matchesEntry("https://casino.bet/", tld)));
check("matches sub.casino.bet", () => assert.ok(matchesEntry("https://sub.casino.bet/x?y=1", tld)));
check("matches casino.bet with port", () => assert.ok(matchesEntry("http://casino.bet:8080/", tld)));
check("matches bare casino.bet (no slash)", () => assert.ok(matchesEntry("https://casino.bet", tld)));
check("rejects betterhelp.com", () => assert.ok(!matchesEntry("https://betterhelp.com/", tld)));
check("rejects thebet.com", () => assert.ok(!matchesEntry("https://thebet.com/", tld)));
check("rejects casino.bet.evil.com (phishing)", () => assert.ok(!matchesEntry("https://casino.bet.evil.com/", tld)));
check("rejects .bet in the path", () => assert.ok(!matchesEntry("https://example.com/file.bet/x", tld)));
check("rejects bet.example.com", () => assert.ok(!matchesEntry("https://bet.example.com/", tld)));

console.log("Domain casino.com");
check("matches casino.com", () => assert.ok(matchesEntry("https://casino.com/", dom)));
check("matches www.casino.com", () => assert.ok(matchesEntry("https://www.casino.com/", dom)));
check("matches deep.sub.casino.com", () => assert.ok(matchesEntry("https://deep.sub.casino.com/x", dom)));
check("rejects notcasino.com", () => assert.ok(!matchesEntry("https://notcasino.com/", dom)));
check("rejects casino.com.evil.com (phishing)", () => assert.ok(!matchesEntry("https://casino.com.evil.com/", dom)));
check("rejects casino.com in query", () => assert.ok(!matchesEntry("https://safe.com/?ref=casino.com", dom)));

console.log("Domain bet.br (Brazilian regulated market)");
check("matches operador.bet.br", () => assert.ok(matchesEntry("https://operador.bet.br/", betbr)));
check("matches bet.br", () => assert.ok(matchesEntry("https://bet.br/", betbr)));
check("rejects superbet.br", () => assert.ok(!matchesEntry("https://superbet.br/", betbr)));

console.log("Keyword aposta");
check("matches apostas.com", () => assert.ok(matchesEntry("https://apostas.com/", kw)));
check("matches melhor-aposta.net", () => assert.ok(matchesEntry("https://melhor-aposta.net/", kw)));
check("matches aposta at host start", () => assert.ok(matchesEntry("https://aposta.bet/", kw)));
check("rejects when keyword only in path", () => assert.ok(!matchesEntry("https://example.com/aposta", kw)));
check("rejects example.com", () => assert.ok(!matchesEntry("https://example.com/", kw)));

console.log("parseInput");
check("'.bet' -> tld bet", () => assert.deepEqual(parseInput(".bet"), { type: "tld", value: "bet" }));
check("'casino.com' -> domain", () => assert.deepEqual(parseInput("casino.com"), { type: "domain", value: "casino.com" }));
check("'https://www.X.com/p' -> domain X.com", () =>
  assert.deepEqual(parseInput("https://www.estrelabet.com/casino?x=1"), { type: "domain", value: "estrelabet.com" }));
check("'aposta' -> keyword", () => assert.deepEqual(parseInput("aposta"), { type: "keyword", value: "aposta" }));
check("'  ' -> error", () => assert.ok(parseInput("   ").error));
check("'.123' -> error", () => assert.ok(parseInput(".123").error));
check("'a' (too short keyword) -> error", () => assert.ok(parseInput("a").error));

console.log("bypassRegex");
check("builds host regex that allows the site", () => {
  const re = new RegExp(bypassRegex("https://casino.bet/path"), "i");
  assert.ok(re.test("https://casino.bet/path"));
  assert.ok(re.test("https://www.casino.bet/other")); // www + other paths
  assert.ok(!re.test("https://other.bet/"));
});

console.log("regexForEntry shape (capture group for \\1 substitution)");
check("starts with ^( and ends with )$", () => {
  const r = regexForEntry(tld);
  assert.ok(r.startsWith("^(") && r.endsWith(")$"), r);
});

console.log(`\n${pass} checks passed.`);
