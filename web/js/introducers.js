(function () {
  const UI = window.CommissionUI;
  const Store = window.CommissionStore;
  let data = Store.load();
  let filters = defaultFilters();
  let sortKey = "createdAt";
  let sortDir = "desc";

  function defaultFilters() {
    return { biz: "代发", merchantId: "", name: "", status: "全部", dateStatus: "全部", createdStart: "", createdEnd: "" };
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

  function customerCount(item) {
    const ids = {};
    (data.relationships || []).forEach(function (rel) {
      if (rel.biz === item.biz && rel.introducerId === item.merchantId && rel.refereeId) {
        ids[rel.refereeId] = true;
      }
    });
    return Object.keys(ids).length;
  }

  function sortValue(item) {
    if (sortKey === "rebateStart") return item.rebateStart || "";
    if (sortKey === "rebateEnd") return item.rebateEnd || "9999-12-31";
    return item.createdAt || "";
  }

  function sortHeader(key, label) {
    const active = sortKey === key;
    return '<th><button class="sort-trigger' + (active ? " is-active" : "") + '" type="button" data-sort="' + key + '">' +
      label + (active ? (sortDir === "desc" ? " ↓" : " ↑") : "") + "</button></th>";
  }

  function filteredRows() {
    return data.introducers.filter(function (item) {
      if (filters.biz && item.biz !== filters.biz) return false;
      if (filters.merchantId && item.merchantId !== filters.merchantId) return false;
      if (filters.name && String(item.name || "").indexOf(filters.name) === -1) return false;
      if (filters.status !== "全部" && item.status !== filters.status) return false;
      if (filters.dateStatus !== "全部" && Store.rebateDateStatus(item.rebateStart, item.rebateEnd) !== filters.dateStatus) return false;
      const createdDay = Store.createdDate(item.createdAt);
      if (filters.createdStart && (!createdDay || createdDay < filters.createdStart)) return false;
      if (filters.createdEnd && (!createdDay || createdDay > filters.createdEnd)) return false;
      return true;
    }).sort(function (a, b) {
      const left = sortValue(a);
      const right = sortValue(b);
      return sortDir === "asc" ? left.localeCompare(right) : right.localeCompare(left);
    });
  }

  function render() {
    const writableBiz = filters.biz === "代发" && UI.canWrite("代发");
    const rows = filteredRows();
    UI.$("pageRoot").innerHTML =
      '<section class="admin-card"><div class="admin-card__body">' +
        '<div class="filter-grid">' +
          fieldSelect("业务线", "filterBiz", filters.biz, [["代发", "代发"], ["广告", "广告"]]) +
          fieldInput("介绍人商户ID", "filterMerchant", filters.merchantId, "请输入介绍人商户ID") +
          fieldInput("介绍人名称", "filterName", filters.name, "请输入介绍人名称") +
          fieldSelect("状态", "filterStatus", filters.status, [["全部", "全部"], ["启用", "启用"], ["停用", "停用"]]) +
          fieldSelect("返佣日期状态", "filterDateStatus", filters.dateStatus, [["全部", "全部"], ["未开始", "未开始"], ["返佣中", "返佣中"], ["已过期", "已过期"]]) +
          fieldDateRange("创建时间", "filterCreatedStart", "filterCreatedEnd", filters.createdStart, filters.createdEnd) +
          '<div class="filter-actions"><button class="btn" type="button" id="btnReset">重置</button><button class="btn btn-primary" type="button" id="btnSearch">查询</button></div>' +
        "</div>" +
      "</div></section>" +
      '<section class="admin-card">' +
        '<div class="admin-card__header"><h2 class="admin-card__title">介绍人列表</h2>' +
          (writableBiz ? '<button class="btn btn-primary" type="button" id="btnGrant">创建介绍人</button>' : "") +
        "</div>" +
        '<div class="table-scroll">' +
          (rows.length ? tableHtml(rows) : '<div class="empty-state">没有符合条件的介绍人</div>') +
        "</div>" +
        '<div class="pagination">共 ' + rows.length + " 条</div>" +
      "</section>";

    UI.$("btnSearch").onclick = onSearch;
    UI.$("btnReset").onclick = onReset;
    if (UI.$("btnGrant")) UI.$("btnGrant").onclick = function () { openGrant(); };
    document.querySelectorAll("[data-sort]").forEach(function (btn) {
      btn.onclick = function () {
        const key = btn.getAttribute("data-sort");
        if (sortKey === key) sortDir = sortDir === "desc" ? "asc" : "desc";
        else {
          sortKey = key;
          sortDir = "desc";
        }
        render();
      };
    });
    document.querySelectorAll("[data-adjust]").forEach(function (btn) {
      btn.onclick = function () { openAdjust(btn.getAttribute("data-adjust"), btn.getAttribute("data-biz")); };
    });
    document.querySelectorAll("[data-view]").forEach(function (btn) {
      btn.onclick = function () { openView(btn.getAttribute("data-view"), btn.getAttribute("data-biz")); };
    });
    document.querySelectorAll("[data-rules]").forEach(function (btn) {
      btn.onclick = function () {
        const item = Store.findIntroducer(data, btn.getAttribute("data-biz"), btn.getAttribute("data-rules"));
        CommissionRules.openIntroducer(data, item, {
          onChange: function () {
            data = Store.load();
            render();
          }
        });
      };
    });
  }

  function fieldInput(label, id, value, placeholder) {
    return '<div class="filter-field"><label>' + label + '</label><input id="' + id + '" value="' + value + '" placeholder="' + placeholder + '"></div>';
  }

  function fieldDateRange(label, startId, endId, startValue, endValue) {
    return '<div class="filter-field filter-field--range"><label>' + label + '</label><div class="datetime-range">' +
      '<input id="' + startId + '" type="date" value="' + startValue + '">' +
      '<span class="datetime-sep">至</span>' +
      '<input id="' + endId + '" type="date" value="' + endValue + '">' +
      "</div></div>";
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
      sortHeader("rebateStart", "返佣开始") +
      sortHeader("rebateEnd", "返佣结束") +
      "<th>返佣日期状态</th><th>默认结算周期</th><th>默认规则</th><th>介绍客户数量</th>" +
      sortHeader("createdAt", "创建时间") +
      "<th>创建来源</th><th>操作人</th><th class=\"ops\">操作</th>" +
      "</tr></thead><tbody>" +
      rows.map(function (item) {
        const writable = UI.canWrite(item.biz);
        const writableRules = UI.canWriteRules(item.biz);
        const count = customerCount(item);
        const href = "relationships.html?biz=" + encodeURIComponent(item.biz) + "&introducerId=" + encodeURIComponent(item.merchantId);
        return "<tr>" +
          "<td>" + item.biz + "</td>" +
          "<td>" + item.merchantId + "</td>" +
          "<td>" + UI.dash(item.name) + "</td>" +
          "<td>" + UI.statusTag(item.status) + "</td>" +
          "<td>" + item.rebateStart + "</td>" +
          "<td>" + (item.rebateEnd || "长期") + "</td>" +
          "<td>" + UI.dateStatusTag(Store.rebateDateStatus(item.rebateStart, item.rebateEnd)) + "</td>" +
          '<td class="wrap">' + Store.cycleText(item) + "</td>" +
          '<td class="wrap">' + Store.introducerDefaultRuleText(data, item) + "</td>" +
          '<td><a class="btn-link" href="' + href + '">' + count + "</a></td>" +
          "<td>" + UI.dash(item.createdAt) + "</td>" +
          "<td>" + UI.dash(item.createdSource) + "</td>" +
          "<td>" + UI.dash(item.operator) + "</td>" +
          '<td class="ops">' + (writable
            ? '<button class="btn-link" type="button" data-adjust="' + item.merchantId + '" data-biz="' + item.biz + '">调整</button>'
            : '<button class="btn-link" type="button" data-view="' + item.merchantId + '" data-biz="' + item.biz + '">查看</button>') +
            '<button class="btn-link" type="button" data-rules="' + item.merchantId + '" data-biz="' + item.biz + '">' + (writableRules ? "规则" : "查看规则") + "</button>" +
          "</td></tr>";
      }).join("") +
      "</tbody></table>";
  }

  function onSearch() {
    const merchantId = UI.$("filterMerchant").value.trim();
    const name = UI.$("filterName").value.trim();
    const createdStart = UI.$("filterCreatedStart").value;
    const createdEnd = UI.$("filterCreatedEnd").value;
    if (merchantId.length > 64) {
      UI.toast("介绍人商户 ID 超长", true);
      return;
    }
    if (name.length > 128) {
      UI.toast("介绍人名称超长", true);
      return;
    }
    if (createdStart && createdEnd && createdEnd < createdStart) {
      UI.toast("创建时间结束日期不得早于开始日期", true);
      return;
    }
    filters = {
      biz: UI.$("filterBiz").value,
      merchantId: merchantId,
      name: name,
      status: UI.$("filterStatus").value,
      dateStatus: UI.$("filterDateStatus").value,
      createdStart: createdStart,
      createdEnd: createdEnd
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
    UI.openModal("创建介绍人", formHtml(null, false), submitGrant);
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
      settleDay: cycle.settleDay,
      createdAt: Store.nowStamp(),
      createdSource: "佣金",
      operator: UI.currentRole() === "CRM" ? "crm.demo" : "ops.demo"
    });
    Store.save(data);
    UI.closeModal();
    UI.toast("已创建介绍人");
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
