import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { csvCell } from "../src/lib/csv.ts";

describe("csvCell", () => {
  test("nilai biasa dan angka positif tidak diubah; null/undefined menjadi kosong", () => {
    assert.equal(csvCell("Sewa kamar"), "Sewa kamar");
    assert.equal(csvCell(1_250_000), "1250000");
    assert.equal(csvCell(null), "");
    assert.equal(csvCell(undefined), "");
  });

  test("sel berisi koma, titik koma, kutip, atau baris baru dibungkus kutip ganda", () => {
    assert.equal(csvCell("Listrik, air"), '"Listrik, air"');
    assert.equal(csvCell("a;b"), '"a;b"');
    assert.equal(csvCell('Kamar "VIP"'), '"Kamar ""VIP"""');
    assert.equal(csvCell("baris 1\nbaris 2"), '"baris 1\nbaris 2"');
  });

  test("awalan formula (= + - @) dinetralkan dengan tanda kutip tunggal", () => {
    assert.equal(csvCell("=1+1"), "'=1+1");
    assert.equal(csvCell("+1+1"), "'+1+1");
    assert.equal(csvCell("@SUM(A1)"), "'@SUM(A1)");
    assert.equal(csvCell("-2+3"), "'-2+3");
  });

  test("angka negatif (mis. laba bersih rugi) tetap angka, tidak diberi kutip", () => {
    assert.equal(csvCell(-50_000), "-50000");
    assert.equal(csvCell("-50000"), "'-50000");
  });

  test("formula yang juga berisi pemisah tetap dinetralkan lalu di-quote", () => {
    assert.equal(csvCell("=1,2"), `"'=1,2"`);
    assert.equal(csvCell('=HYPERLINK("x")'), `"'=HYPERLINK(""x"")"`);
  });
});
