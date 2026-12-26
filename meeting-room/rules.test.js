const test = require("node:test");
const assert = require("node:assert/strict");
const { createDesk } = require("./rules.js");
const slot = { room: "A", day: "2027-04-01", start: "13:00", end: "14:00" };

function reject(desk, operation) {
  const before = desk.list();
  assert.ok(operation());
  assert.deepEqual(desk.list(), before);
}

test("R01 申請と承認", () => {
  const desk = createDesk();
  const first = desk.list()[0];
  assert.equal(desk.apply(slot), "");
  assert.equal(desk.list()[1].state, "申請中");
  assert.equal(desk.approve("042"), "");
  assert.deepEqual(desk.list(), [first, { ...slot, id: "042", state: "予約確定" }]);
});

test("R02 接する枠と終端", () => {
  const desk = createDesk();
  for (const [start, end] of [["09:00","10:00"],["11:00","11:30"],["16:30","17:00"]]) {
    assert.equal(desk.apply({ ...slot, start, end }), "");
    assert.equal(desk.approve(desk.list().at(-1).id), "");
  }
});

test("R03 重複の5パターン", () => {
  const desk = createDesk();
  for (const [start, end] of [["10:00","11:00"],["09:30","10:30"],["10:30","11:30"],["09:30","11:30"],["10:00","10:30"]]) {
    reject(desk, () => desk.apply({ ...slot, start, end }));
  }
  desk.apply(slot);
  assert.equal(desk.list()[1].id, "042");
});

test("R04 別室・翌日", () => {
  const desk = createDesk();
  for (const change of [{room:"B"}, {day:"2027-04-02"}]) {
    assert.equal(desk.apply({ ...slot, start:"10:00", end:"11:00", ...change }), "");
    assert.equal(desk.approve(desk.list().at(-1).id), "");
  }
});

function competing() {
  const desk = createDesk();
  assert.equal(desk.apply(slot), "");
  assert.equal(desk.apply({ ...slot, start:"13:30", end:"14:30" }), "");
  assert.equal(desk.approve("043"), "");
  return desk;
}

test("R05 先に承認した043だけが確定", () => {
  const desk = competing();
  reject(desk, () => desk.approve("042"));
  assert.deepEqual(desk.list().map(row => row.state), ["予約確定", "申請中", "予約確定"]);
});

test("R06 取消後の再申請", () => {
  const desk = createDesk();
  desk.cancel("041");
  assert.equal(desk.apply({ ...slot, start:"10:00", end:"11:00" }), "");
  assert.equal(desk.cancel("042"), "");
  for (const id of ["041","042"]) reject(desk, () => desk.approve(id));
  desk.apply(slot);
  assert.equal(desk.list()[2].id, "043");
});

test("R07 不正入力で採番しない", () => {
  const desk = createDesk();
  for (const change of [{room:""}, {day:""}, {start:""}, {end:""}, {room:"C"}, {day:"2027-04-03"},
    {start:"14:00"}, {start:"14:30"}, {start:"08:30"}, {end:"17:30"}, {start:"13:15"}, {end:"14:01"}]) {
    reject(desk, () => desk.apply({ ...slot, ...change }));
  }
  desk.apply(slot);
  assert.equal(desk.list()[1].id, "042");
});

test("R08 手動承認と二重操作", () => {
  const desk = competing();
  desk.cancel("043");
  assert.equal(desk.list()[1].state, "申請中");
  assert.equal(desk.approve("042"), "");
  reject(desk, () => desk.approve("042"));
  reject(desk, () => desk.cancel("043"));
  reject(desk, () => desk.approve("999"));
  reject(desk, () => desk.cancel("999"));
});
