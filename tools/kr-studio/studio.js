const byId = id => document.getElementById(id);
const drawer = byId("drawer");
const locales = ["zh-Hans", "zh-Hant", "en", "jp"];
let library;
let current;
let timer;
function notify(message) {
  const notice = byId("notice");
  (drawer.open ? drawer : document.body).append(notice);
  notice.hidden = false;
  notice.textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => notice.hidden = true, 5500);
}
async function api(url, body) {
  const response = await fetch(url, body ? { method: "POST", headers: { "X-KR-Studio": "1" }, body } : {});
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "请求失败");
  return result;
}
function imageUrl(item) {
  return "/image?url=" + encodeURIComponent(item.url) + "&v=" + item.stamp;
}
function render() {
  const grid = byId("grid");
  grid.replaceChildren();
  const query = byId("search").value.trim().toLowerCase();
  for (const item of library.assets) {
    const state = item.missing ? "缺失" : item.refs.length ? "已引用" : "未引用";
    if (byId("category").value && item.kind !== byId("category").value) continue;
    if (byId("usage").value && byId("usage").value !== state) continue;
    if (![item.title, item.url, item.credit, ...item.refs, ...Object.values(item.alt)].join(" ").toLowerCase().includes(query)) continue;
    const button = document.createElement("button");
    const photo = document.createElement("img");
    photo.loading = "lazy";
    photo.alt = item.missing ? "文件缺失或损坏" : "";
    if (!item.missing) photo.src = imageUrl(item);
    if (item.kind === "线路图") photo.className = "map";
    const title = document.createElement("span");
    title.textContent = item.title;
    const label = document.createElement("small");
    label.textContent = item.kind + " · " + (item.missing ? state : item.refs.length + " 处引用");
    button.append(photo, title, label);
    button.onclick = () => inspect(item);
    grid.append(button);
  }
  byId("total").textContent = grid.childElementCount + " / " + library.assets.length;
  if (!grid.childElementCount) grid.textContent = "没有匹配的资源";
}
async function refresh(url) {
  library = await api("/library");
  if (!byId("kind").length) for (const kind of library.kinds) {
    byId("category").add(new Option(kind));
    byId("kind").add(new Option(kind));
  }
  render();
  if (url) inspect(library.assets.find(item => item.url === url));
}
function inspect(item) {
  current = item;
  byId("zoom").hidden = item.missing;
  if (!item.missing) byId("preview").src = byId("zoom").href = imageUrl(item) + "&full";
  byId("location").textContent = (item.missing ? "文件缺失 · " : item.width + " × " + item.height + " · " + Math.ceil(item.size / 1024) + " KB · ") + item.url;
  for (const field of ["title", "kind", "credit"]) byId(field).value = item[field];
  byId("alt").replaceChildren();
  for (const locale of locales) {
    const label = document.createElement("label");
    label.textContent = locale;
    const input = document.createElement("input");
    input.id = locale;
    input.value = item.alt[locale] || "";
    label.append(input);
    byId("alt").append(label);
  }
  byId("refs").textContent = item.refs.join("\n") || "未在铁路配置中引用";
  byId("assign").hidden = item.missing || item.kind === "线路图" || item.kind === "运营公司";
  byId("station").replaceChildren(new Option("请选择车站", ""));
  for (const station of library.stations) byId("station").add(new Option(station.name + (station.photo ? "（已有照片）" : ""), station.id));
  if (!drawer.open) drawer.showModal();
}
async function save(changes) {
  const { url, revision } = current;
  await api("/save", JSON.stringify({ url, revision, ...changes }));
  await refresh(url);
  notify("已写入本地项目");
}
byId("editor").onsubmit = event => {
  event.preventDefault();
  const details = Object.fromEntries(["title", "kind", "credit"].map(key => [key, byId(key).value]));
  details.alt = Object.fromEntries(locales.map(key => [key, byId(key).value.trim()]).filter(entry => entry[1]));
  save({ details }).catch(error => notify(error.message));
};
byId("assign").onsubmit = event => {
  event.preventDefault();
  const station = library.stations.find(item => item.id === byId("station").value);
  if (!confirm("将「" + current.title + "」设为「" + station.name + "」的照片？关联封面和相册也会更新。未保存的资料将丢失。")) return;
  save({ station: station.id, previous: station.photo }).catch(error => notify(error.message));
};
async function upload(files) {
  if (!files.length || drawer.open || byId("upload").disabled) return;
  byId("upload").disabled = true;
  let added = 0;
  let duplicates = 0;
  let url;
  const errors = [];
  try {
    for (const file of files) {
      notify("正在处理 " + file.name);
      try {
        if (file.size > 32 * 1024 * 1024) throw new Error("超过 32 MB");
        const result = await api("/upload?name=" + encodeURIComponent(file.name), file);
        url = result.url;
        if (result.duplicate) duplicates++;
        else added++;
      } catch (error) { errors.push(file.name + "：" + error.message); }
    }
    if (url) {
      for (const key of ["category", "usage", "search"]) byId(key).value = "";
      await refresh(url);
    }
    notify("新增 " + added + " · 重复 " + duplicates + " · 失败 " + errors.length + " " + (errors[0] || ""));
  } catch (error) { notify(error.message); }
  finally { byId("upload").disabled = false; }
}
byId("files").after(window.imageLinkForm(async url => {
  for (const key of ["category", "usage", "search"]) byId(key).value = "";
  await refresh(url);
}, notify));
byId("upload").onclick = () => byId("files").click();
byId("files").onchange = event => {
  upload([...event.target.files]);
  event.target.value = "";
};
byId("copy").onclick = () => navigator.clipboard.writeText(current.url).then(() => notify("已复制"), () => notify("请手动复制路径"));
byId("close").onclick = () => drawer.close();
for (const id of ["search", "category", "usage"]) byId(id).oninput = () => library && render();
document.ondragover = event => { event.preventDefault(); document.body.classList.add("drag"); };
document.ondragleave = () => document.body.classList.remove("drag");
document.ondrop = event => {
  event.preventDefault();
  document.body.classList.remove("drag");
  upload([...event.dataTransfer.files]);
};
document.onpaste = event => upload([...event.clipboardData.files]);
byId("refresh").onclick = () => refresh().catch(error => notify(error.message));
byId("refresh").click();
