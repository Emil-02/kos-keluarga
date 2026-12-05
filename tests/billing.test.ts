import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { addPeriod, daysBetween, periodEndAfter } from "../src/lib/format.ts";
import { reminderKind } from "../src/lib/reminders.ts";

describe("addPeriod", () => {
  test("harian dan mingguan menambah hari secara tetap, melewati batas bulan/tahun", () => {
    assert.equal(addPeriod("2026-12-30", "harian", 3), "2027-01-02");
    assert.equal(addPeriod("2026-02-25", "mingguan", 1), "2026-03-04");
    assert.equal(addPeriod("2026-01-01", "mingguan", 4), "2026-01-29");
  });

  test("bulanan dipotong ke hari terakhir bulan tujuan (termasuk tahun kabisat)", () => {
    assert.equal(addPeriod("2026-01-31", "bulanan", 1), "2026-02-28");
    assert.equal(addPeriod("2024-01-31", "bulanan", 1), "2024-02-29");
    assert.equal(addPeriod("2026-03-31", "bulanan", 1), "2026-04-30");
    assert.equal(addPeriod("2026-11-15", "bulanan", 3), "2027-02-15");
  });

  test("bulanan dengan n = 0 tidak mengubah tanggal", () => {
    assert.equal(addPeriod("2026-05-31", "bulanan", 0), "2026-05-31");
  });
});

describe("periodEndAfter", () => {
  test("sewa bulanan mulai tgl 31 kembali ke tgl 31 setelah melewati Februari", () => {
    const anchor = "2026-01-31";
    assert.equal(periodEndAfter(anchor, "bulanan", "2026-01-31", 1), "2026-02-28");
    // periode berikutnya dihitung dari tanggal mulai sewa, bukan dari 28 Feb
    assert.equal(periodEndAfter(anchor, "bulanan", "2026-02-28", 1), "2026-03-31");
    assert.equal(periodEndAfter(anchor, "bulanan", "2026-03-31", 2), "2026-05-31");
  });

  test("sewa harian/mingguan cukup menambah dari tanggal `from`", () => {
    assert.equal(periodEndAfter("2026-01-01", "harian", "2026-01-10", 5), "2026-01-15");
    assert.equal(periodEndAfter("2026-01-01", "mingguan", "2026-01-08", 2), "2026-01-22");
  });
});

describe("daysBetween", () => {
  test("menghitung selisih hari kalender, negatif bila tanggal tujuan sudah lewat", () => {
    assert.equal(daysBetween("2026-02-27", "2026-03-01"), 2);
    assert.equal(daysBetween("2024-02-27", "2024-03-01"), 3);
    assert.equal(daysBetween("2026-03-10", "2026-03-10"), 0);
    assert.equal(daysBetween("2026-03-10", "2026-03-04"), -6);
  });
});

describe("reminderKind", () => {
  test("pengingat sebelum jatuh tempo hanya pada H-3, H-1, dan H-0", () => {
    assert.equal(reminderKind(3), "pengingat_h-3");
    assert.equal(reminderKind(1), "pengingat_h-1");
    assert.equal(reminderKind(0), "pengingat_h-0");
    for (const d of [2, 4, 7, 30]) assert.equal(reminderKind(d), null, `H-${d}`);
  });

  test("pengingat terlambat tiap 3 hari sampai maksimal 30 hari", () => {
    assert.equal(reminderKind(-3), "terlambat_3");
    assert.equal(reminderKind(-30), "terlambat_30");
    for (const d of [-1, -2, -4, -29, -33, -60]) assert.equal(reminderKind(d), null, `terlambat ${-d}`);
  });
});
