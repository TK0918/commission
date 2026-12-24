(function (global) {
  function $(id) {
    return document.getElementById(id);
  }

  function toast(message, isError) {
    const el = $("toast");
    el.hidden = false;
    el.textContent = message;
    el.classList.toggle("is-error", Boolean(isError));
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () {
      el.hidden = true;
    }, 2200);
  }

  function currentRole() {
    return localStorage.getItem("commission-prototype-role") || "运营";
  }

  function setRole(role) {
    localStorage.setItem("commission-prototype-role", role);
  }

  function canWrite(biz) {
    const role = currentRole();
    return (role === "运营" || role === "CRM") && biz === "代发";
  }

  function canWriteRules(biz) {
    return currentRole() === "运营" && biz === "代发";
  }

  function renderShell(active) {
    const role = currentRole();
    document.body.insertAdjacentHTML("afterbegin",
      '<div class="admin-frame">' +
        '<aside class="admin-sidebar">' +
          '<div class="admin-brand"><span class="admin-brand-mark">佣</span>佣金中台</div>' +
          '<nav class="admin-nav">' +
            '<div class="admin-nav-group">介绍关系</div>' +
            '<a href="introducers.html" class="' + (active === "introducers" ? "is-active" : "") + '">介绍人</a>' +
            '<a href="relationships.html" class="' + (active === "relationships" ? "is-active" : "") + '">介绍关系</a>' +
          "</nav>" +
        "</aside>" +
        '<div class="admin-content">' +
          '<header class="admin-header">' +
            '<div class="admin-breadcrumb">介绍关系 / <strong>' + (active === "introducers" ? "介绍人" : "介绍关系") + "</strong></div>" +
            '<div class="admin-header-tools">' +
              "<span>当前角色</span>" +
              '<select id="roleSwitch">' +
                '<option value="运营">运营</option>' +
                '<option value="CRM">CRM</option>' +
                '<option value="财务">财务</option>' +
              "</select>" +
            "</div>" +
          "</header>" +
          '<main class="admin-page" id="pageRoot"></main>' +
        "</div>" +
      "</div>" +
      '<div class="toast" id="toast" hidden></div>'
    );
    $("roleSwitch").value = role;
    $("roleSwitch").addEventListener("change", function () {
      setRole(this.value);
      location.reload();
    });
  }

  function openModal(title, bodyHtml, onConfirm, confirmText) {
    closeModal();
    const wrap = document.createElement("div");
    wrap.className = "modal-backdrop";
    wrap.id = "activeModal";
    wrap.innerHTML =
      '<div class="modal">' +
        '<div class="modal__header"><h3 class="modal__title">' + title + '</h3><button class="btn" type="button" data-close="1">关闭</button></div>' +
        '<div class="modal__body">' + bodyHtml + '<div class="form-error" id="modalError" hidden></div></div>' +
        '<div class="modal__footer">' +
          '<button class="btn" type="button" data-close="1">取消</button>' +
          (onConfirm ? '<button class="btn btn-primary" type="button" id="modalConfirm">' + (confirmText || "确定") + "</button>" : "") +
        "</div>" +
      "</div>";
    document.body.appendChild(wrap);
    wrap.addEventListener("click", function (event) {
      if (event.target === wrap || event.target.getAttribute("data-close")) closeModal();
    });
    if (onConfirm) {
      $("modalConfirm").addEventListener("click", onConfirm);
    }
  }

  function closeModal() {
    const modal = $("activeModal");
    if (modal) modal.remove();
  }

  function showModalError(message) {
    const el = $("modalError");
    el.hidden = false;
    el.textContent = message;
  }

  function tag(text, kind) {
    return '<span class="status-tag status-' + kind + '">' + text + "</span>";
  }

  function statusTag(status) {
    return tag(status, status === "启用" ? "success" : "muted");
  }

  function dateStatusTag(status) {
    if (status === "返佣中") return tag(status, "info");
    if (status === "未开始") return tag(status, "warning");
    return tag(status, "muted");
  }

  function dash(value) {
    return value ? value : "-";
  }

  global.CommissionUI = {
    $: $,
    toast: toast,
    currentRole: currentRole,
    canWrite: canWrite,
    canWriteRules: canWriteRules,
    renderShell: renderShell,
    openModal: openModal,
    closeModal: closeModal,
    showModalError: showModalError,
    statusTag: statusTag,
    dateStatusTag: dateStatusTag,
    dash: dash
  };
})(window);
