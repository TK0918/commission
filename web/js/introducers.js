(function () {
  const UI = window.CommissionUI;
  const Store = window.CommissionStore;
  let data = Store.load();
  let filters = defaultFilters();
  let sortDir = "desc";

  function defaultFilters() {
    return { biz: "代发", merchantId: "", status: "全部", dateStatus: "全部" };
  }

  function cycleFields(prefix, item) {
    const type = item && item.cycleType ? item.cycleType : "自然月";
    return (
      '<div class="form-field"><label><span class="required">*</span>默认结算周期</label>' +
        '<select id="' + prefix + 'Cycle">' +
          option("自然月", type) + option("自然周", type) + option("自然季度", type) + option("每隔N天", type) + option("每月固定日", type) +
        "</select></div>" +
      '<div class="form-field" id="' + prefix + 'IntervalWrap"><label><span class="required">*</span>间隔天数</label><input id="' + prefix + 'Interval" type="number" min="1" max="366" value="' + (item && item.intervalDays ? item.intervalDays : "") + '"></div>' +
      '<div class="form-field" id="' + prefix + 'StartWrap"><label><span class="required">*</span>起算日</label><input id="' + prefix + 'CycleStart" type="date" value="' + (item && item.cycleStart ? item.cycleStart : "") + '"></div>' +
      '<div class="form-field" id="' + prefix + 'DayWrap"><label><span class="required">*</span>每月结算日</label><input id="' + prefix + 'SettleDay" type="number" min="1" max="31" value="' + (item && item.settleDay ? item.settleDay : "") + '"></div>'
    );
  }

  function option(value, current) {
    return '<option value="' + value + '"' + (value === current ? " selected" : "") + ">" + value + "</option>";
  }

  function bindCycleToggle(prefix) {
    const select = UI.$(prefix + "Cycle");
    function sync() {
      const type = select.value;
      UI.$(prefix + "IntervalWrap").hidden = type !== "每隔N天";
      UI.$(prefix + "StartWrap").hidden = type !== "每隔N天";
      UI.$(prefix + "DayWrap").hidden = type !== "每月固定日";
    }
    select.addEventListener("change", sync);
    sync();
  }

  function readCycle(prefix) {
    return {
      cycleType: UI.$(prefix + "Cycle").value,
      intervalDays: UI.$(prefix + "Interval").value,
      cycleStart: UI.$(prefix + "CycleStart").value,
      settleDay: UI.$(prefix + "SettleDay").value
    };
  }

  function filteredRows() {
    return data.introducers.filter(function (item) {
      if (filters.biz && item.biz !== filters.biz) return false;
      if (filters.merchantId && item.merchantId !== filters.merchantId) return false;
      if (filters.status !== "全部" && item.status !== filters.status) return false;
      if (filters.dateStatus !== "全部" && Store.rebateDateStatus(item.rebateStart, item.rebateEnd) !== filters.dateStatus) return false;
      return true;
    }).sort(function (a, b) {
      return sortDir === "asc" ? a.rebateStart.localeCompare(b.rebateStart) : b.rebateStart.localeCompare(a.rebateStart);
    });
  }

  function render() {
    const writableBiz = filters.biz === "代发" && UI.canWrite("代发");
    const rows = filteredRows();
    UI.$("pageRoot").innerHTML =
      '<section class="admin-card"><div class="admin-card__body">' +
        '<div class="filter-grid">' +
          fieldSelect("业务线", "filterBiz", filters.biz, [["代发", "代发"], ["广告", "广告"]]) +
          fieldInput("介绍人", "filterMerchant", filters.merchantId, "请输入介绍人") +
          fieldSelect("状态", "filterStatus", filters.status, [["全部", "全部"], ["启用", "启用"], ["停用", "停用"]]) +
          fieldSelect("返佣日期状态", "filterDateStatus", filters.dateStatus, [["全部", "全部"], ["未开始", "未开始"], ["返佣中", "返佣中"], ["已过期", "已过期"]]) +
          '<div class="filter-actions"><button class="btn" type="button" id="btnReset">重置</button><button class="btn btn-primary" type="button" id="btnSearch">查询</button></div>' +
        "</div>" +
      "</div></section>" +
      '<section class="admin-card">' +
        '<div class="admin-card__header"><h2 class="admin-card__title">介绍人列表</h2>' +
          (writableBiz ? '<button class="btn btn-primary" type="button" id="btnGrant">授予介绍人</button>' : "") +
        "</div>" +
        '<div class="table-scroll">' +
          (rows.length ? tableHtml(rows) : '<div class="empty-state">没有符合条件的介绍人</div>') +
        "</div>" +
        '<div class="pagination">共 ' + rows.length + " 条</div>" +
      "</section>";

    UI.$("btnSearch").onclick = onSearch;
    UI.$("btnReset").onclick = onReset;
    if (UI.$("btnGrant")) UI.$("btnGrant").onclick = function () { openGrant(); };
    UI.$("sortStart").onclick = function () {
      sortDir = sortDir === "desc" ? "asc" : "desc";
      render();
    };
    document.querySelectorAll("[data-adjust]").forEach(function (btn) {
      btn.onclick = function () { openAdjust(btn.getAttribute("data-adjust"), btn.getAttribute("data-biz")); };
    });
    document.querySelectorAll("[data-view]").forEach(function (btn) {
      btn.onclick = function () { openView(btn.getAttribute("data-view"), btn.getAttribute("data-biz")); };
    });
  }

  function fieldInput(label, id, value, placeholder) {
    return '<div class="filter-field"><label>' + label + '</label><input id="' + id + '" value="' + value + '" placeholder="' + placeholder + '"></div>';
  }

  function fieldSelect(label, id, value, options) {
    return '<div class="filter-field"><label>' + label + '</label><select id="' + id + '">' +
      options.map(function (item) {
        return '<option value="' + item[0] + '"' + (item[0] === value ? " selected" : "") + ">" + item[1] + "</option>";
      }).join("") +
      "</select></div>";
  }

  function tableHtml(rows) {
    return '<table class="admin-table"><thead><tr>' +
      "<th>业务线</th><th>介绍人商户 ID</th><th>介绍人名称</th><th>状态</th>" +
      '<th><button class="sort-trigger is-active" type="button" id="sortStart">返佣开始 ' + (sortDir === "desc" ? "↓" : "↑") + "</button></th>" +
      "<th>返佣结束</th><th>返佣日期状态</th><th>默认结算周期</th><th class=\"ops\">操作</th>" +
      "</tr></thead><tbody>" +
      rows.map(function (item) {
        const writable = UI.canWrite(item.biz);
        return "<tr>" +
          "<td>" + item.biz + "</td>" +
          "<td>" + item.merchantId + "</td>" +
          "<td>" + UI.dash(item.name) + "</td>" +
          "<td>" + UI.statusTag(item.status) + "</td>" +
          "<td>" + item.rebateStart + "</td>" +
          "<td>" + (item.rebateEnd || "长期") + "</td>" +
          "<td>" + UI.dateStatusTag(Store.rebateDateStatus(item.rebateStart, item.rebateEnd)) + "</td>" +
          '<td class="wrap">' + Store.cycleText(item) + "</td>" +
          '<td class="ops">' + (writable
            ? '<button class="btn-link" type="button" data-adjust="' + item.merchantId + '" data-biz="' + item.biz + '">调整</button>'
            : '<button class="btn-link" type="button" data-view="' + item.merchantId + '" data-biz="' + item.biz + '">查看</button>') +
          "</td></tr>";
      }).join("") +
      "</tbody></table>";
  }

  function onSearch() {
    const merchantId = UI.$("filterMerchant").value.trim();
    if (merchantId.length > 64) {
      UI.toast("介绍人商户 ID 超长", true);
      return;
    }
    filters = {
      biz: UI.$("filterBiz").value,
      merchantId: merchantId,
      status: UI.$("filterStatus").value,
      dateStatus: UI.$("filterDateStatus").value
    };
    render();
  }

  function onReset() {
    filters = defaultFilters();
    render();
  }

  function formHtml(item, readonly) {
    const disabled = readonly ? " disabled" : "";
    return '<div class="form-grid">' +
      '<div class="form-field"><label><span class="required">*</span>业务线</label><select id="formBiz" disabled>' + option(item ? item.biz : "代发", item ? item.biz : "代发") + "</select></div>" +
      '<div class="form-field"><label><span class="required">*</span>介绍人商户 ID</label><input id="formMerchant" value="' + (item ? item.merchantId : "") + '"' + (item || readonly ? " disabled" : "") + "></div>" +
      '<div class="form-field"><label>介绍人名称</label><input id="formName" value="' + (item && item.name ? item.name : "") + '"' + disabled + "></div>" +
      '<div class="form-field"><label><span class="required">*</span>状态</label><select id="formStatus"' + disabled + ">" + option("启用", item ? item.status : "启用") + option("停用", item ? item.status : "启用") + "</select></div>" +
      '<div class="form-field"><label><span class="required">*</span>返佣开始</label><input id="formStart" type="date" value="' + (item ? item.rebateStart : "") + '"' + disabled + "></div>" +
      '<div class="form-field"><label>返佣结束</label><input id="formEnd" type="date" value="' + (item && item.rebateEnd ? item.rebateEnd : "") + '"' + disabled + "></div>" +
      cycleFields("form", item) +
      "</div>";
  }

  function lockCycle(readonly) {
    if (!readonly) return;
    ["formCycle", "formInterval", "formCycleStart", "formSettleDay"].forEach(function (id) {
      if (UI.$(id)) UI.$(id).disabled = true;
    });
  }

  function openGrant() {
    UI.openModal("授予介绍人", formHtml(null, false), submitGrant);
    bindCycleToggle("form");
  }

  function submitGrant() {
    const merchantId = UI.$("formMerchant").value.trim();
    const name = UI.$("formName").value.trim();
    const start = UI.$("formStart").value;
    const end = UI.$("formEnd").value;
    const cycle = readCycle("form");
    if (!merchantId) return UI.showModalError("请输入介绍人商户 ID");
    if (merchantId.length > 64) return UI.showModalError("介绍人商户 ID 超长");
    if (name.length > 128) return UI.showModalError("介绍人名称超长");
    if (!Store.merchantExists(merchantId)) return UI.showModalError("商户中心查不到该介绍人商户");
    if (!start) return UI.showModalError("请填写返佣开始");
    if (end && end < start) return UI.showModalError("返佣结束不得早于返佣开始");
    const cycleError = Store.validateCycle(cycle.cycleType, cycle.intervalDays, cycle.cycleStart, cycle.settleDay, true);
    if (cycleError) return UI.showModalError(cycleError);
    if (Store.findIntroducer(data, "代发", merchantId)) return UI.showModalError("该商户在代发已有介绍人身份，请改为调整");
    data.introducers.push({
      biz: "代发",
      merchantId: merchantId,
      name: name || Store.merchantName(merchantId),
      status: UI.$("formStatus").value,
      rebateStart: start,
      rebateEnd: end,
      cycleType: cycle.cycleType,
      intervalDays: cycle.intervalDays,
      cycleStart: cycle.cycleStart,
      settleDay: cycle.settleDay
    });
    Store.save(data);
    UI.closeModal();
    UI.toast("已授予介绍人");
    render();
  }

  function openAdjust(merchantId, biz) {
    const item = Store.findIntroducer(data, biz, merchantId);
    UI.openModal("调整介绍人", formHtml(item, false), function () { submitAdjust(item); });
    bindCycleToggle("form");
  }

  function submitAdjust(item) {
    const name = UI.$("formName").value.trim();
    const start = UI.$("formStart").value;
    const end = UI.$("formEnd").value;
    const cycle = readCycle("form");
    if (name.length > 128) return UI.showModalError("介绍人名称超长");
    if (!start) return UI.showModalError("请填写返佣开始");
    if (end && end < start) return UI.showModalError("返佣结束不得早于返佣开始");
    const cycleError = Store.validateCycle(cycle.cycleType, cycle.intervalDays, cycle.cycleStart, cycle.settleDay, true);
    if (cycleError) return UI.showModalError(cycleError);
    item.name = name;
    item.status = UI.$("formStatus").value;
    item.rebateStart = start;
    item.rebateEnd = end;
    item.cycleType = cycle.cycleType;
    item.intervalDays = cycle.intervalDays;
    item.cycleStart = cycle.cycleStart;
    item.settleDay = cycle.settleDay;
    Store.save(data);
    UI.closeModal();
    UI.toast("介绍人已调整");
    render();
  }

  function openView(merchantId, biz) {
    const item = Store.findIntroducer(data, biz, merchantId);
    UI.openModal("查看介绍人", formHtml(item, true), null);
    bindCycleToggle("form");
    lockCycle(true);
  }

  UI.renderShell("introducers");
  render();
})();
