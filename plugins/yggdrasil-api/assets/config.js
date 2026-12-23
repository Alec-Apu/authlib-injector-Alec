(() => {
  const generateButton = document.querySelector(
    'button[name="generate-key"]'
  );
  generateButton?.addEventListener("click", async () => {
    const form = generateButton.form;
    const keyField = form?.querySelector(
      'textarea[name="ygg_private_key"]'
    );
    if (!form || !keyField) return;
    const { fetch, notify, t } = globalThis.blessing;
    generateButton.disabled = true;
    try {
      const response = await fetch.post(
        "/admin/plugins/config/yggdrasil-api/generate"
      );
      if (response?.code !== 0) {
        notify.toast.error(response?.message || t("general.fatalError"));
        return;
      }
      keyField.value = response.key;
      notify.toast.success(t("yggdrasil-api.key-generated"));
      form.submit();
    } finally {
      generateButton.disabled = false;
    }
  });
})();
