"use strict";

const get = id => document.getElementById(id);
const dialog = document.querySelector("dialog");
let desk = createDesk();

function options(id, values, prefix = "") {
  const select = get(id);
  select.add(new Option(id.startsWith("by") ? "すべて" : "選択", ""));
  for (const value of values) select.add(new Option(prefix + value, value));
}
options("room", rooms, "会議室 ");
options("day", days);
options("start", times);
options("end", times);
options("byRoom", rooms, "会議室 ");
options("byDay", days);

function statusText(row) {
  return row.state === "申請中" ? "申請中（未確定）" : row.state;
}

function line(parent, tag, text) {
  const child = document.createElement(tag);
  child.textContent = text;
  parent.append(child);
  return child;
}

function guidance(row) {
  if (row?.state !== "申請中") return "";
  const other = desk.conflict(row);
  if (!other) return "職員の承認を待ってください。";
  return "受付番号 " + other.id + " の確定枠と重なっています。別の時間を希望する場合は、" +
    row.id + " を取り消し、時間を変えて再申請してください。";
}

function render() {
  const visible = desk.list().filter(row =>
    (!get("byRoom").value || row.room === get("byRoom").value) &&
    (!get("byDay").value || row.day === get("byDay").value));
  for (const role of ["user", "staff"]) {
    const list = get(role);
    list.replaceChildren();
    if (!visible.length) line(list, "li", "該当する予約はありません。");
    for (const row of visible) {
      const item = line(list, "li", "");
      item.dataset.id = row.id;
      line(item, "strong", "受付番号 " + row.id);
      line(item, "span", statusText(row)).dataset.state = row.state;
      line(item, "p", "会議室 " + row.room + "　" + row.day + "　" + row.start + "〜" + row.end);
      if (row.state === "申請中") {
        const hint = line(item, "p", guidance(row));
        if (desk.conflict(row)) hint.className = "warning";
      }
      const approve = role === "staff";
      if (approve ? row.state !== "申請中" : row.state === "取消済み") continue;
      const label = approve ? "承認" : "取消";
      const button = line(item, "button", label);
      button.setAttribute("aria-label", label + "（受付番号 " + row.id + "）");
      button.onclick = () => {
        if (approve) finish(row.id, desk.approve(row.id));
        else confirmAction("受付番号 " + row.id + " を取り消しますか？", "取消を確定",
          () => finish(row.id, desk.cancel(row.id)));
      };
    }
  }
}

function finish(id, error) {
  render();
  const message = get("message");
  const row = desk.list().find(item => item.id === id);
  message.textContent = (row ? "受付番号 " + id + "・" + statusText(row) + "　" : "") + (guidance(row) || error);
  message.classList.toggle("warning", Boolean(error));
  message.focus();
}

function confirmAction(question, action, run) {
  get("question").textContent = question;
  get("accept").textContent = action;
  dialog.returnValue = "";
  dialog.onclose = () => {
    if (dialog.returnValue === "ok") run();
  };
  dialog.showModal();
}

function reset() {
  desk = createDesk();
  get("room").value = "A";
  get("day").value = days[0];
  get("start").value = "13:00";
  get("end").value = "14:00";
  get("byRoom").value = get("byDay").value = "";
  get("message").textContent = "申請だけでは会議室を使えません。職員の承認が必要です。";
  get("message").classList.remove("warning");
  render();
}

get("request").onsubmit = event => {
  event.preventDefault();
  const error = desk.apply({
    room: get("room").value, day: get("day").value,
    start: get("start").value, end: get("end").value
  });
  if (!error) get("byRoom").value = get("byDay").value = "";
  finish(error ? null : desk.list().at(-1).id, error);
};
get("byRoom").onchange = get("byDay").onchange = render;
get("reset").onclick = () => confirmAction("すべての操作を初期化しますか？", "初期化する", () => {
  reset();
  get("message").focus();
});
reset();
