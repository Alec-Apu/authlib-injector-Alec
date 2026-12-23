(() => {
  const button = document.querySelector("#ygg-dnd-button");
  const endpoint = button?.dataset.clipboardText;
  if (button && endpoint) {
    const label = button.textContent;
    let resetLabel;
    button.addEventListener("dragstart", ({ dataTransfer }) => {
      if (!dataTransfer) return;
      const uri = "authlib-injector:yggdrasil-server:" + encodeURIComponent(endpoint);
      dataTransfer.setData("text/plain", uri);
      dataTransfer.effectAllowed = "copy";
    });
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(endpoint);
      button.textContent = globalThis.blessing?.t?.("yggdrasil-api.copied") || "已复制";
      } catch {
        const address = document.getElementById("ygg-api-url");
        if (address) window.getSelection()?.selectAllChildren(address);
      button.textContent = globalThis.blessing?.t?.("yggdrasil-api.copy-manually") || "请手动复制已选中的地址";
      }
      window.clearTimeout(resetLabel);
      resetLabel = window.setTimeout(() => {
        button.textContent = label;
      }, 2e3);
    });
  }
})();
