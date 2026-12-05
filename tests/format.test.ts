import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { formatDate, formatRupiah, normalizePhone, whatsappLink } from "../src/lib/format.ts";
import { terbilang, terbilangRupiah } from "../src/lib/terbilang.ts";
import { periodOptions, periodPrice, startingPrice } from "../src/components/public/periods.ts";

// Intl memakai spasi tak terputus (U+00A0) setelah "Rp"
const plain = (s: string) => s.replace(/\s/g, " ");

describe("formatRupiah", () => {
  test("format Rupiah tanpa desimal dengan pemisah ribuan titik", () => {
    assert.equal(plain(formatRupiah(1_250_000)), "Rp 1.250.000");
    assert.equal(plain(formatRupiah(1500.6)), "Rp 1.501");
  });

  test("null/undefined ditampilkan sebagai Rp 0", () => {
    assert.equal(plain(formatRupiah(null)), "Rp 0");
    assert.equal(plain(formatRupiah(undefined)), "Rp 0");
  });
});

describe("formatDate", () => {
  test("tanggal murni YYYY-MM-DD tidak bergeser zona waktu", () => {
    assert.equal(formatDate("2026-01-31"), "31 Januari 2026");
    assert.equal(formatDate("2026-01-01", { short: true }), "1 Jan 2026");
  });

  test("nilai kosong ditampilkan sebagai tanda strip", () => {
    assert.equal(formatDate(null), "-");
    assert.equal(formatDate(""), "-");
  });
});

describe("terbilang", () => {
  test("bilangan dasar dan bentuk khusus se-", () => {
    assert.equal(terbilang(0), "nol");
    assert.equal(terbilang(11), "sebelas");
    assert.equal(terbilang(15), "lima belas");
    assert.equal(terbilang(100), "seratus");
    assert.equal(terbilang(1000), "seribu");
    assert.equal(terbilang(1250), "seribu dua ratus lima puluh");
  });

  test("skala juta/miliar dan nominal sewa", () => {
    assert.equal(terbilangRupiah(1_250_000), "satu juta dua ratus lima puluh ribu rupiah");
    assert.equal(terbilang(2_000_011_000), "dua miliar sebelas ribu");
    assert.equal(terbilang(111_000), "seratus sebelas ribu");
  });

  test("negatif dan pecahan", () => {
    assert.equal(terbilang(-25), "minus dua puluh lima");
    assert.equal(terbilang(99.9), "sembilan puluh sembilan");
  });
});

describe("normalizePhone / whatsappLink", () => {
  test("berbagai format nomor HP Indonesia dinormalisasi ke 62xxxx", () => {
    assert.equal(normalizePhone("0812-3456-7890"), "6281234567890");
    assert.equal(normalizePhone("+62 812 3456 7890"), "6281234567890");
    assert.equal(normalizePhone("81234567890"), "6281234567890");
    assert.equal(normalizePhone("6281234567890"), "6281234567890");
    assert.equal(normalizePhone(null), "");
  });

  test("tautan wa.me memakai nomor ternormalisasi dan teks ter-encode", () => {
    assert.equal(whatsappLink("0812 345"), "https://wa.me/62812345");
    assert.equal(whatsappLink("0812345", "Halo & salam"), "https://wa.me/62812345?text=Halo%20%26%20salam");
  });
});

describe("harga periode sewa", () => {
  const settings = { price_daily: 0, price_weekly: 350_000, price_monthly: 1_200_000 };

  test("periodPrice memilih harga sesuai periode", () => {
    assert.equal(periodPrice(settings, "harian"), 0);
    assert.equal(periodPrice(settings, "mingguan"), 350_000);
    assert.equal(periodPrice(settings, "bulanan"), 1_200_000);
  });

  test("periode dengan harga 0 disembunyikan; harga mulai utamakan bulanan", () => {
    assert.deepEqual(periodOptions(settings), [
      { period: "mingguan", price: 350_000 },
      { period: "bulanan", price: 1_200_000 },
    ]);
    assert.deepEqual(startingPrice(settings), { period: "bulanan", price: 1_200_000 });
    assert.deepEqual(startingPrice({ ...settings, price_monthly: 0 }), { period: "mingguan", price: 350_000 });
    assert.equal(startingPrice({ price_daily: 0, price_weekly: 0, price_monthly: 0 }), null);
  });
});
