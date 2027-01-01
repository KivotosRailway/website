window.imageLinkForm = function (onImport, notify) {
  const form = document.createElement("form");
  form.className = "image-link";
  const input = document.createElement("input");
  input.type = "url";
  input.required = true;
  input.maxLength = 8192;
  input.placeholder = "粘贴公开图片直链（https://…）";
  input.setAttribute("aria-label", "图片直链");
  input.autocomplete = "off";
  const submit = document.createElement("button");
  submit.textContent = "导入为本地图片";
  form.append(input, submit);
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    input.disabled = submit.disabled = true;
    submit.textContent = "正在下载…";
    try {
      const response = await fetch("/import-url", {
        method: "POST", headers: { "X-KR-Studio": "1" }, body: input.value.trim(),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "下载失败");
      await onImport(result.url);
      input.value = "";
      notify(result.duplicate ? "已复用媒体库中的相同图片" : "图片已保存至本地媒体库");
    } catch (error) { notify(error.message); }
    finally {
      input.disabled = submit.disabled = false;
      submit.textContent = "导入为本地图片";
    }
  };
  return form;
};
