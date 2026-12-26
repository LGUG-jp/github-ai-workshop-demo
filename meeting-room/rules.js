"use strict";

const rooms = ["A", "B"];
const days = ["2027-04-01", "2027-04-02"];
const times = Array.from({ length: 17 }, (_, i) =>
  String(9 + Math.floor(i / 2)).padStart(2, "0") + (i % 2 ? ":30" : ":00")
);

function createDesk() {
  const rows = [{
    id: "041", room: "A", day: days[0], start: "10:00", end: "11:00", state: "予約確定"
  }];

  // 固定長の HH:MM だけを受け付けるので、文字列の順序と時刻の順序が一致する。
  function conflict(slot) {
    return rows.find(row => row.state === "予約確定" &&
      row.room === slot.room && row.day === slot.day &&
      slot.start < row.end && row.start < slot.end);
  }

  function apply({ room, day, start, end }) {
    if (!rooms.includes(room) || !days.includes(day)) return "会議室と利用日を選んでください。";
    if (!times.includes(start) || !times.includes(end)) return "09:00〜17:00の間で30分単位の時刻を選んでください。";
    if (start >= end) return "終了時刻は開始時刻より後にしてください。";
    const taken = conflict({ room, day, start, end });
    if (taken) return "予約確定済みの受付番号 " + taken.id + " と重なるため申請できません。";
    const id = String(41 + rows.length).padStart(3, "0");
    rows.push({ id, room, day, start, end, state: "申請中" });
    return "";
  }

  function approve(id) {
    const row = rows.find(item => item.id === id);
    if (row?.state !== "申請中") return "申請中の受付番号を選んでください。";
    const taken = conflict(row);
    if (taken) return "受付番号 " + taken.id + " が先に確定したため、承認できません。";
    row.state = "予約確定";
    return "";
  }

  function cancel(id) {
    const row = rows.find(item => item.id === id);
    if (!row || row.state === "取消済み") return "取り消せる予約がありません。";
    row.state = "取消済み";
    return "";
  }

  return { apply, approve, cancel, conflict, list: () => rows.map(row => ({ ...row })) };
}

if (typeof module !== "undefined") module.exports = { createDesk };
