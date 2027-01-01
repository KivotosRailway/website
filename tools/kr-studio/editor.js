const el = id => document.getElementById(id);
const languages = { "zh-Hans": "简体中文", "zh-Hant": "繁體中文", en: "English", jp: "日本語" };
const statuses = { open: "正常运营", deferred: "暂缓开通", suspended: "暂停运营", planned: "规划中", closed: "已关闭" };
const tabs = ["线路", "站序与区段", "交路", "车站", "换乘"];
let tab = 0;
let lineId = "HH";
let stationId;
let original, files, media, timer;
const stationKey = id => "stations/" + id + ".json";
const base = (id = lineId) => "lines/" + id + "/";
const line = (id = lineId) => files[base(id) + "line.json"];
const stops = (id = lineId) => files[base(id) + "stations.json"];
const ids = (id = lineId) => stops(id).stations.map(stop => stop.id);
const stations = () => Object.keys(files).filter(key => key.startsWith("stations/")).map(key => files[key].id);
const lines = () => Object.keys(files).filter(key => key.endsWith("/line.json")).map(key => files[key].id)
  .sort((left, right) => line(left).code.length - line(right).code.length || line(left).code.localeCompare(line(right).code));
const nameOf = id => files[stationKey(id)]?.name?.["zh-Hans"] || id;
const lineName = id => line(id) ? line(id).code + " · " + line(id).name["zh-Hans"] : id;
const members = id => lines().filter(code => ids(code).includes(id));
const options = (values, label = nameOf) => Object.fromEntries(values.map(value => [value, label(value)]));
const changes = () => Object.fromEntries(Object.entries(files).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(original.files[key])));

function note(message) {
  el("message").textContent = message;
  el("message").hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => el("message").hidden = true, 9000);
}
async function api(url, payload) {
  const response = await fetch(url, payload ? { method: "POST", headers: { "X-KR-Studio": "1" }, body: JSON.stringify(payload) } : {});
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "请求失败，请检查终端");
  return data;
}
function node(tag, className, ...children) {
  const element = document.createElement(tag);
  element.className = className;
  element.append(...children.filter(child => child != null));
  return element;
}
const group = (...children) => node("div", "fields", ...children);
const card = (title, ...children) => node("div", "card", node("h3", "", title), ...children);
const more = (title, ...children) => node("details", "", node("summary", "", title), ...children);
const hint = text => node("p", "", text);
function button(title, action, style = "secondary", pressed) {
  const control = node("button", style, title);
  if (pressed !== undefined) control.setAttribute("aria-pressed", String(pressed));
  control.onclick = action;
  return control;
}
function updateCount() {
  const count = Object.keys(changes()).length;
  el("count").textContent = count ? count + " 个文件待保存" : "已同步";
  el("reset").disabled = !count;
}
function field(label, value, set, type = "text", redraw = false) {
  const select = typeof type === "object";
  const control = node(select ? "select" : type === "long" ? "textarea" : "input", "");
  if (select) {
    if (value && !Object.hasOwn(type, value)) control.add(new Option("需修正 · " + value, value));
    for (const [key, text] of Object.entries(type)) control.add(new Option(text, key));
  } else if (type !== "long") control.type = type;
  control.value = value ?? "";
  control[select ? "onchange" : "oninput"] = () => {
    set(control.value);
    if (redraw) render();
    else updateCount();
  };
  return node("label", "", label, control);
}
function put(target, key, value) {
  if (value === "" || value === undefined) delete target[key];
  else target[key] = value;
}
function prop(label, data, key, type, redraw) {
  return field(label, data[key], value => put(data, key, type === "number" && value ? Number(value) : value), type, redraw);
}
function translated(data, key, long = false) {
  return group(...Object.entries(languages).map(([locale, label]) => field(label, data[key]?.[locale], value => {
    const values = data[key] ??= {};
    put(values, locale, value);
    if (!Object.keys(values).length) delete data[key];
  }, long ? "long" : "text")));
}
function chips(choices, selected, set) {
  const values = [...new Set([...Object.keys(choices), ...selected])];
  return node("div", "chips", ...values.map(key => button(choices[key] ?? ("需修正 · " + key), () => {
    set(selected.includes(key) ? selected.filter(item => item !== key) : [...selected, key]);
    render();
  }, "", selected.includes(key))));
}
function controls(items, index, changed = () => {}) {
  function move(offset) {
    const [item] = items.splice(index, 1);
    if (offset) items.splice(index + offset, 0, item);
    changed();
    render();
  }
  return node("div", "tools", index > 0 ? button("↑", () => move(-1)) : null,
    index < items.length - 1 ? button("↓", () => move(1)) : null, button("移除", () => move(0), "remove"));
}
function add(label, action) {
  return button("＋ " + label, () => { action(); render(); });
}
function show(next, id) {
  if (id && next >= 3) stationId = id;
  if (id && next < 3) lineId = id;
  if ((tab >= 3) !== (next >= 3)) el("filter").value = "";
  tab = next;
  render();
  window.scrollTo(0, 0);
}
function list() {
  const query = el("filter").value.toLowerCase().trim();
  const station = tab >= 3;
  const items = station ? stations() : lines();
  el("list").replaceChildren(...items.filter(id => {
    const item = station ? files[stationKey(id)] : line(id);
    return [id, item.code, ...Object.values(item.name ?? {})].join(" ").toLowerCase().includes(query);
  }).map(id => button(station ? nameOf(id) : lineName(id), () => show(tab, id), "", id === (station ? stationId : lineId))));
}
function render() {
  el("tabs").replaceChildren(...tabs.map((title, index) => button(title, () => show(index), "", tab === index)));
  el("create").textContent = tab >= 3 ? "＋ 新建车站" : "＋ 新建线路";
  list();
  const title = tab >= 3 ? nameOf(stationId) + " · " + stationId : lineName(lineId) + " / " + line().slug;
  const sections = [linePanel, orderPanel, servicePanel, stationPanel, transferPanel][tab]();
  if (tab === 0 || tab === 3) {
    const heading = tab === 3 ? sections.splice(0, 1) : [];
    const left = sections.splice(0, tab === 3 ? 1 : 2);
    const columns = node("div", tab === 3 ? "columns station-columns" : "columns",
      node("div", "stack", ...left), node("div", "stack", ...sections));
    sections.splice(0, sections.length, ...heading, columns);
  }
  el("panel").replaceChildren(node("h2", "", title), ...sections);
  updateCount();
}
function create() {
  const station = tab >= 3;
  const id = prompt(station ? "车站网址标识，例如 new-town（保存后固定）" : "线路内部编号，例如 AB（保存后固定）")?.trim();
  if (!id) return;
  if (station ? !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || files[stationKey(id)] : !/^[A-Z][A-Z0-9]*$/.test(id) || line(id)) return note("编号格式不正确或已存在");
  const title = prompt("简体中文名称")?.trim();
  if (!title) return;
  const name = { "zh-Hans": title };
  el("filter").value = "";
  if (station) {
    files[stationKey(id)] = { id, name };
    show(3, id);
  } else {
    files[base(id) + "line.json"] = { id, code: id, name, slug: id.toLowerCase(), operator: original.operators[0].id, badge: { color: "#0061af", shape: "square" } };
    files[base(id) + "stations.json"] = { stations: [] };
    show(0, id);
    note("请确认运营机构，并在站序与区段中添加至少两站");
  }
}
function linePanel() {
  const data = line();
  const galleryKey = base() + "gallery.json";
  const historyKey = base() + "history.json";
  const history = files[historyKey]?.history ?? [];
  const photos = options(ids().filter(id => files[stationKey(id)].photo));
  const links = data.links ?? {};
  const linkField = (label, key, type) => field(label, links[key], value => {
    put(links, key, value);
    put(data, "links", Object.keys(links).length ? links : undefined);
  }, type);
  return [card("基本信息", group(prop("显示编号", data, "code"), prop("运营机构", data, "operator", Object.fromEntries(original.operators.map(item => [item.id, item.name["zh-Hans"]]))),
    prop("线路色", data.badge, "color", "color"), prop("标志形状", data.badge, "shape", { square: "方形", circle: "圆形" })),
    translated(data, "name"), group(prop("里程 km", data, "lengthKm", "number"), prop("最高速度 km/h", data, "maxSpeed", "number"), prop("车辆", data, "vehicle"), prop("资料日期", data, "asOf"))),
  card("线路简介", translated(data, "description", true)),
  card("封面和沿线相册", prop("封面车站", data, "coverStation", { "": "默认横幅", ...photos }), hint("选择有照片的本站线路车站，按点击顺序排列。"),
    chips(photos, files[galleryKey]?.stations ?? [], values => { (files[galleryKey] ??= {}).stations = values; }),
    group(linkField("线路图", "diagram", { "": "全网图", ...media }), linkField("新闻报道", "report"), linkField("原始文章", "original"))),
  card("线路历史", ...history.map((entry, index) => card("事件 " + (index + 1), prop("日期", entry, "date"), translated(entry, "text", true), controls(history, index))),
    add("添加历史事件", () => { (files[historyKey] ??= { history }).history.push({ date: "", text: {} }); }))];
}
function stationPanel() {
  const data = files[stationKey(stationId)];
  const linkForm = window.imageLinkForm(async url => {
    await refreshMedia();
    if (linkForm.isConnected && data === files[stationKey(stationId)]) {
      data.photo = url;
      render();
    }
  }, note);
  const preview = node("img", "");
  if (data.photo) preview.src = "/image?url=" + encodeURIComponent(data.photo);
  return [card("车站名称 · 各线路共用", translated(data, "name"), hint("其他语言留空时回退至简体中文，不会复制译文。")),
    card("途经线路 · 点击修改线路站号", node("div", "chips", ...members(stationId).map(id => button(lineName(id), () => show(1, id)))),
      add("加入当前线路 " + line().code, () => { if (!ids().includes(stationId)) stops().stations.push({ id: stationId }); })),
    card("简介", translated(data, "text", true)), card("说明", translated(data, "access", true)),
    card("图片", prop("媒体资源库", data, "photo", { "": "无照片", ...media }, true), data.photo ? preview : null,
      linkForm, hint("仅导入可公开的图片。导入后自动选中，检查与保存后更新车站。"),
      button("刷新媒体资源", () => refreshMedia().then(render).catch(error => note(error.message))))];
}

function endpoints(segment, code) {
  const paths = stops(code).paths;
  const choices = options(paths?.[segment.path] ?? ids(code));
  return group(paths || segment.path !== undefined ? field("路径", segment.path, value => put(segment, "path", value === "" ? undefined : Number(value)),
    { "": "自动匹配", ...Object.fromEntries((paths ?? []).map((path, index) => [index, (index + 1) + " · " + nameOf(path[0]) + " → " + nameOf(path.at(-1))])) }, true) : null,
    prop("起点", segment, "from", choices, true), prop("终点", segment, "to", choices, true));
}
function orderPanel() {
  const data = stops();
  const rows = data.stations;
  const sections = data.sections ?? [];
  const paths = data.paths ?? [];
  const remaining = stations().filter(id => !ids().includes(id));
  let next = remaining[0];
  let insertAt = rows.length;
  const positions = Object.fromEntries(rows.map((stop, index) => [index, (index + 1) + " · " + nameOf(stop.id)]));
  function place(stop, index) {
    const source = rows.indexOf(stop);
    if (source !== -1) rows.splice(source, 1);
    rows.splice(index, 0, stop);
    render();
    const target = el("panel").querySelectorAll(".stop")[index];
    target.scrollIntoView({ block: "nearest" });
    target.querySelector("input").focus({ preventScroll: true });
  }
  function row(stop, index) {
    const handle = node("span", "handle", "⠿");
    handle.title = "拖动调整站序";
    handle.draggable = true;
    const number = field("站号", stop.number, value => put(stop, "number", value.trim()));
    number.querySelector("input").placeholder = "10 / 10a";
    const item = node("div", "stop" + (stop.status && stop.status !== "open" ? " off" : ""),
      node("div", "stop-name", handle, button(nameOf(stop.id), () => show(3, stop.id))),
      field("移至位置", index, value => place(stop, Number(value)), positions), number,
      field("状态", stop.status || "open", value => put(stop, "status", value === "open" ? undefined : value), statuses, true), controls(rows, index));
    handle.ondragstart = event => event.dataTransfer.setData("application/x-kr-stop", String(index));
    item.ondragover = event => { event.preventDefault(); item.classList.add("drop"); };
    item.ondragleave = () => item.classList.remove("drop");
    item.ondrop = event => {
      event.preventDefault();
      item.classList.remove("drop");
      const source = event.dataTransfer.getData("application/x-kr-stop");
      if (!source || !rows[Number(source)]) return;
      place(rows[Number(source)], index);
    };
    return item;
  }
  return [card("站序 · " + rows.length + " 站", hint("拖动或用箭头调整顺序，站号随站移动。移除仅解除本线关联。自定义路径须单独调整。"),
    remaining.length ? group(field("待加入车站", next, value => next = value, options(remaining)),
      field("插入位置", insertAt, value => insertAt = Number(value), { ...Object.fromEntries(rows.map((stop, index) => [index, nameOf(stop.id) + " 之前"])), [rows.length]: "末尾" }),
      button("＋ 插入车站", () => place({ id: next }, insertAt))) : null,
    ...rows.map(row)),
    card("区段运营状态", ...sections.map((section, index) => card("区段 " + (index + 1), endpoints(section, lineId), prop("运营状态", section, "status", statuses),
      controls(sections, index, () => { if (!sections.length) delete data.sections; }))),
    add("添加区段", () => { (data.sections ??= []).push({ from: ids()[0], to: ids().at(-1), status: "deferred" }); })),
    card("支线与环线", hint("默认按站序运行。启用自定义路径后应覆盖全部车站，环线在末尾重复首站。"),
      ...paths.map((path, part) => card("路径 " + (part + 1), ...path.map((id, index) => node("div", "row",
        field("站点 " + (index + 1), id, value => path[index] = value, options(ids())), controls(path, index))),
        add("添加路径站点", () => path.push(ids()[0])), button("移除路径", () => {
          paths.splice(part, 1);
          if (!paths.length) delete data.paths;
          render();
        }, "remove"))), add("新建路径", () => { (data.paths ??= []).push(ids()); }))];
}
function segmentPanel(segment, index, segments) {
  const paths = stops(segment.line).paths ?? [ids(segment.line)];
  const path = paths.find((items, part) => (segment.path === undefined || part === segment.path) && items.includes(segment.from) && items.includes(segment.to)) ?? [];
  const start = path.indexOf(segment.from);
  const end = path.indexOf(segment.to);
  const route = start <= end ? path.slice(start, end + 1) : path.slice(end, start + 1).reverse();
  const mode = segment.stops === "all" ? "all" : Array.isArray(segment.stops) ? "include" : "except";
  const selected = mode === "include" ? segment.stops : segment.stops.stations ?? [];
  return card("第 " + (index + 1) + " 段", group(index ? field("直通线路", segment.line, value => {
    segment.line = value;
    segment.from = segments[index - 1].to;
    segment.to = ids(value).findLast(id => id !== segment.from);
    delete segment.path;
    segment.stops = "all";
  }, options(lines().filter(code => ids(code).includes(segments[index - 1].to)), lineName), true) : hint("始发线路 · " + lineName(lineId)),
    prop("列车种别", segment, "type", { local: "普通", rapid: "快速" })), endpoints(segment, segment.line),
    field("停站方式", mode, value => {
      segment.stops = value === "all" ? "all" : value === "include" ? [segment.from, segment.to] : { mode: "except", stations: [] };
    }, { all: "各站停车", include: "仅停选中站", except: "跳过选中站" }, true),
    mode === "all" ? hint(route.map(nameOf).join(" → ")) : chips(options(route), selected, values => {
      if (mode === "except") segment.stops.stations = values;
      else segment.stops = route.filter(id => values.includes(id));
    }), controls(segments, index));
}
function servicePanel() {
  const key = base() + "services.json";
  const services = files[key]?.services ?? [];
  const segment = from => ({ line: lineId, from, to: ids().at(-1), type: "local", stops: "all" });
  return [hint("首段从本线始发，后续直通段从上一段终点衔接。仅停选中站时请包含首尾站。"),
    ...services.map((service, index) => card("交路 " + (index + 1), prop("交路标识（全网唯一）", service, "id"),
      ...service.segments.map(segmentPanel), add("添加直通段", () => service.segments.push(segment(service.segments.at(-1)?.to ?? ids()[0]))), controls(services, index))),
    add("新建交路", () => {
      if (ids().length < 2) return note("请先添加至少两站");
      (files[key] ??= { services }).services.push({ id: lineId + "-" + (services.length + 1), segments: [segment(ids()[0])] });
    })];
}
function transferPanel() {
  const key = "transfers/" + stationId + ".json";
  const links = files[key]?.connections ?? [];
  const source = options(members(stationId), lineName);
  const targets = stations().filter(id => id !== stationId && members(id).length);
  const external = Object.fromEntries(original.external.map(item => [item.id, item.name?.["zh-Hans"] || item.text || item.id]));
  const incoming = Object.values(files).filter(data => data.connections?.some(link => link.to === stationId && !link.oneWay));
  function connection(link, index) {
    return card("换乘 " + (index + 1), field("方式", link.type, value => {
      links[index] = { type: value, lines: [] };
      if (value === "walk") links[index].to = targets[0];
    }, { walk: "步行前往其他车站", exit: "同站出站换乘", external: "外部交通" }, true),
    link.type === "walk" ? field("目标车站", link.to, value => { link.to = value; link.lines = []; }, options(targets), true) : null,
    hint("目标线路 · 至少选择一条"), chips(link.type === "external" ? external : options(members(link.to ?? stationId), lineName), link.lines, values => link.lines = values),
    hint("出发线路 · 不选表示本站全部线路"), chips(source, link.fromLines ?? [], values => put(link, "fromLines", values.length ? values : undefined)),
    link.type !== "external" ? field("方向", link.oneWay ? "one" : "both", value => put(link, "oneWay", value === "one" ? true : undefined), { both: "双向", one: "仅单向" }, true) : null,
    link.type === "walk" && !link.oneWay ? node("div", "", hint("返程可换线路 · 留空沿用出发线路"), chips(source, link.reverseLines ?? [], values => put(link, "reverseLines", values.length ? values : undefined))) : null,
    controls(links, index));
  }
  return [card("同站关联 · 按途经线路自动计算", hint(Object.values(source).join(" / ") || "请先将车站加入线路"),
    ...incoming.map(item => button("反向关联 · 前往 " + nameOf(item.station) + " 编辑", () => show(4, item.station)))),
    ...links.map(connection), add("新增换乘", () => { (files[key] ??= { station: stationId, connections: links }).connections.push({ type: "walk", to: targets[0], lines: [] }); })];
}
async function refreshMedia() {
  const result = await api("/library");
  media = Object.fromEntries(result.assets.filter(asset => !asset.missing).map(asset => [asset.url, asset.title]));
}
async function load() {
  const [data] = await Promise.all([api("/railway"), refreshMedia()]);
  original = data;
  files = structuredClone(data.files);
  if (!line()) lineId = lines()[0];
  if (!files[stationKey(stationId)]) stationId = ids()[0] ?? stations()[0];
  render();
}
let pending;
el("check").onclick = async () => {
  const payload = { revision: original.revision, changes: structuredClone(changes()) };
  el("check").disabled = true;
  try {
    const result = await api("/railway/check", payload);
    if (JSON.stringify(payload.changes) !== JSON.stringify(changes())) return note("检查期间草稿已变化，请重新检查");
    if (!result.names.length) return note("检查通过，没有待保存的修改");
    pending = payload;
    el("summary").replaceChildren(hint(result.inactive.length ? "因运营状态不展示的交路：" + result.inactive.join("、") : "全网检查通过"),
      ...result.names.map(name => more(name, node("pre", "", "修改前\n" + JSON.stringify(original.files[name] ?? null, null, 2) + "\n修改后\n" + JSON.stringify(payload.changes[name], null, 2)))));
    el("review").showModal();
  } catch (error) { note(error.message); }
  finally { el("check").disabled = false; }
};
el("cancel").onclick = () => el("review").close();
el("save").onclick = async () => {
  el("save").disabled = true;
  el("cancel").disabled = true;
  try {
    const result = await api("/railway/save", pending);
    await load();
    note("已保存 " + result.names.length + " 个文件 · 备份 " + result.backup);
  } catch (error) { note(error.message); }
  finally {
    el("review").close();
    el("save").disabled = false;
    el("cancel").disabled = false;
  }
};
el("review").oncancel = event => { if (el("save").disabled) event.preventDefault(); };
el("filter").oninput = list;
el("create").onclick = create;
el("reset").onclick = () => { if (confirm("放弃所有未保存的修改？")) load().catch(error => note(error.message)); };
window.onbeforeunload = event => { if (files && Object.keys(changes()).length) event.preventDefault(); };
load().catch(error => note(error.message));
