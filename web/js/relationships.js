(function () {
  const UI = window.CommissionUI;
  const Store = window.CommissionStore;
  let data = Store.load();
  let filters = defaultFilters();
  let sortDir = "desc";
  let manageCtx = null;

  function defaultFilters() {
    const params = new URLSearchParams(location.search);
    const biz = params.get("biz");
    return {
      biz: biz === "广告" || biz === "代发" ? biz : "代发",
      id: params.get("id") || "",
      introducerId: params.get("introducerId") || "",
      refereeId: "",
      status: "全部",
      dateStatus: "全部"
    };
  }

  function option(value, current) {
    return '<option value="' + value + '"' + (value === current ? " selected" : "") + ">" + value + "</option>";
  }

  function cycleFields(item, inherited) {
    const type = item && item.cycleType ? item.cycleType : "";
    return (
      '<div class="form-field"><label>结算周期</label>' +
        '<select id="formCycle">' +
          '<option value="">使用介绍人默认周期' + (inherited ? "（" + inherited + "）" : "") + "</option>" +
          option("自然月", type) + option("自然周", type) + option("自然季度", type) + option("每隔N天", type) + option("每月固定日", type) +
        "</select></div>" +
      '<div class="form-field" id="formIntervalWrap"><label><span class="required">*</span>间隔天数</label><input id="formInterval" type="number" min="1" max="366" value="' + (item && item.intervalDays ? item.intervalDays : "") + '"></div>' +
      '<div class="form-field" id="formStartWrap"><label><span class="required">*</span>起算日</label><input id="formCycleStart" type="date" value="' + (item && item.cycleStart ? item.cycleStart : "") + '"></div>' +
      '<div class="form-field" id="formDayWrap"><label><span class="required">*</span>每月结算日</label><input id="formSettleDay" type="number" min="1" max="31" value="' + (item && item.settleDay ? item.settleDay : "") + '"></div>'
    );
  }

  function bindCycleToggle() {
    const select = UI.$("formCycle");
    function sync() {
      const type = select.value;
      UI.$("formIntervalWrap").hidden = type !== "每隔N天";
      UI.$("formStartWrap").hidden = type !== "每隔N天";
      UI.$("formDayWrap").hidden = type !== "每月固定日";
    }
    select.addEventListener("change", sync);
    sync();
  }

  function actualCycle(item) {
    const introducer = Store.findIntroducer(data, item.biz, item.introducerId);
    if (item.cycleType) return Store.cycleText(item);
    return Store.cycleText(introducer) + "（来自介绍人）";
  }

  function tripleKey(item) {
    return item.biz + "\t" + item.introducerId + "\t" + item.refereeId;
  }

  function compareLatest(a, b) {
    const start = String(b.rebateStart || "").localeCompare(String(a.rebateStart || ""));
    if (start) return start;
    return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
  }

  function segmentsOf(biz, introducerId, refereeId) {
    return data.relationships.filter(function (item) {
      return item.biz === biz && item.introducerId === introducerId && item.refereeId === refereeId;
    }).sort(compareLatest);
  }

  function latestSegment(segments) {
    return segments.slice().sort(compareLatest)[0];
  }

  function filteredRows() {
    const matchedIds = {};
    if (filters.id) {
      const hit = data.relationships.find(function (item) { return item.id === filters.id; });
      if (!hit) return [];
      matchedIds[tripleKey(hit)] = true;
    }
    const groups = {};
    data.relationships.forEach(function (item) {
      if (filters.biz && item.biz !== filters.biz) return;
      if (filters.introducerId && item.introducerId !== filters.introducerId) return;
      if (filters.refereeId && item.refereeId !== filters.refereeId) return;
      const key = tripleKey(item);
      if (filters.id && !matchedIds[key]) return;
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return Object.keys(groups).map(function (key) {
      return latestSegment(groups[key]);
    }).filter(function (item) {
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
          fieldInput("关系编号", "filterId", filters.id, "请输入关系编号") +
          fieldInput("介绍人商户 ID", "filterIntroducer", filters.introducerId, "请输入介绍人商户 ID") +
          fieldInput("被介绍人商户 ID", "filterReferee", filters.refereeId, "请输入被介绍人商户 ID") +
          fieldSelect("状态", "filterStatus", filters.status, [["全部", "全部"], ["启用", "启用"], ["停用", "停用"]]) +
          fieldSelect("返佣日期状态", "filterDateStatus", filters.dateStatus, [["全部", "全部"], ["未开始", "未开始"], ["返佣中", "返佣中"], ["已过期", "已过期"]]) +
          '<div class="filter-actions"><button class="btn" type="button" id="btnReset">重置</button><button class="btn btn-primary" type="button" id="btnSearch">查询</button></div>' +
        "</div>" +
      "</div></section>" +
      '<section class="admin-card">' +
        '<div class="admin-card__header"><h2 class="admin-card__title">介绍关系列表</h2>' +
          (writableBiz ? '<button class="btn btn-primary" type="button" id="btnCreate">新建关系</button>' : "") +
        "</div>" +
        '<div class="table-scroll">' +
          (rows.length ? tableHtml(rows) : '<div class="empty-state">' + (filters.id ? "关系尚未建立" : "没有符合条件的介绍关系") + "</div>") +
        "</div>" +
        '<div class="pagination">共 ' + rows.length + " 条</div>" +
      "</section>";

    UI.$("btnSearch").onclick = onSearch;
    UI.$("btnReset").onclick = onReset;
    if (UI.$("btnCreate")) UI.$("btnCreate").onclick = openCreate;
    UI.$("sortStart").onclick = function () {
      sortDir = sortDir === "desc" ? "asc" : "desc";
      render();
    };
    document.querySelectorAll("[data-manage]").forEach(function (btn) {
      btn.onclick = function () {
        openManage(btn.getAttribute("data-biz"), btn.getAttribute("data-introducer"), btn.getAttribute("data-referee"));
      };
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
      "<th>关系编号</th><th>业务线</th><th>介绍人商户 ID</th><th>介绍人名称</th><th>被介绍人商户 ID</th><th>被介绍人名称</th><th>状态</th>" +
      '<th><button class="sort-trigger is-active" type="button" id="sortStart">返佣开始 ' + (sortDir === "desc" ? "↓" : "↑") + "</button></th>" +
      "<th>返佣结束</th><th>返佣日期状态</th><th>结算周期</th><th>当前规则</th>" +
      "<th>创建来源</th><th>创建时间</th><th>修改时间</th><th>操作人</th><th class=\"ops\">操作</th>" +
      "</tr></thead><tbody>" +
      rows.map(function (item) {
        const writable = UI.canWrite(item.biz);
        return "<tr>" +
          "<td>" + item.id + "</td>" +
          "<td>" + item.biz + "</td>" +
          "<td>" + item.introducerId + "</td>" +
          "<td>" + UI.dash(item.introducerName) + "</td>" +
          "<td>" + item.refereeId + "</td>" +
          "<td>" + UI.dash(item.refereeName) + "</td>" +
          "<td>" + UI.statusTag(item.status) + "</td>" +
          "<td>" + item.rebateStart + "</td>" +
          "<td>" + (item.rebateEnd || "长期") + "</td>" +
          "<td>" + UI.dateStatusTag(Store.rebateDateStatus(item.rebateStart, item.rebateEnd)) + "</td>" +
          '<td class="wrap">' + actualCycle(item) + "</td>" +
          '<td class="wrap">' + Store.relationCurrentRuleText(data, item) + "</td>" +
          "<td>" + UI.dash(item.createdSource) + "</td>" +
          "<td>" + UI.dash(item.createdAt) + "</td>" +
          "<td>" + UI.dash(item.updatedAt) + "</td>" +
          "<td>" + UI.dash(item.operator) + "</td>" +
          '<td class="ops"><button class="btn-link" type="button" data-manage="1" data-biz="' + item.biz + '" data-introducer="' + item.introducerId + '" data-referee="' + item.refereeId + '">' + (writable ? "管理" : "查看") + "</button></td>" +
          "</tr>";
      }).join("") +
      "</tbody></table>";
  }

  function onSearch() {
    const id = UI.$("filterId").value.trim();
    const introducerId = UI.$("filterIntroducer").value.trim();
    const refereeId = UI.$("filterReferee").value.trim();
    if (id.length > 64) return UI.toast("关系编号超长", true);
    if (introducerId.length > 64 || refereeId.length > 64) return UI.toast("商户 ID 超长", true);
    filters = {
      biz: UI.$("filterBiz").value,
      id: id,
      introducerId: introducerId,
      refereeId: refereeId,
      status: UI.$("filterStatus").value,
      dateStatus: UI.$("filterDateStatus").value
    };
    render();
  }

  function onReset() {
    filters = { biz: "代发", id: "", introducerId: "", refereeId: "", status: "全部", dateStatus: "全部" };
    if (location.search) history.replaceState({}, "", "relationships.html");
    render();
  }

  function formHtml(item, readonly, preset) {
    const disabled = readonly ? " disabled" : "";
    const biz = item ? item.biz : (preset && preset.biz ? preset.biz : "代发");
    const introducerId = item ? item.introducerId : (preset && preset.introducerId ? preset.introducerId : "");
    const refereeId = item ? item.refereeId : (preset && preset.refereeId ? preset.refereeId : "");
    const introducer = Store.findIntroducer(data, biz, introducerId);
    const inherited = introducer ? Store.cycleText(introducer) : "";
    const stopped = item && item.status === "停用";
    const lockMerchants = Boolean(item || readonly || preset);
    return '<div class="form-grid">' +
      (item ? '<div class="form-field"><label>关系编号</label><input value="' + item.id + '" disabled></div>' : "") +
      '<div class="form-field"><label><span class="required">*</span>业务线</label><select id="formBiz" disabled>' + option(biz, biz) + "</select></div>" +
      '<div class="form-field"><label><span class="required">*</span>介绍人商户 ID</label><input id="formIntroducer" value="' + introducerId + '"' + (lockMerchants ? " disabled" : "") + "></div>" +
      '<div class="form-field"><label><span class="required">*</span>被介绍人商户 ID</label><input id="formReferee" value="' + refereeId + '"' + (lockMerchants ? " disabled" : "") + "></div>" +
      '<div class="form-field"><label>介绍人名称</label><input id="formIntroducerName" value="' + (item && item.introducerName ? item.introducerName : (preset && preset.introducerName ? preset.introducerName : "")) + '"' + (readonly || stopped ? " disabled" : "") + "></div>" +
      '<div class="form-field"><label>被介绍人名称</label><input id="formRefereeName" value="' + (item && item.refereeName ? item.refereeName : (preset && preset.refereeName ? preset.refereeName : "")) + '"' + (readonly || stopped ? " disabled" : "") + "></div>" +
      '<div class="form-field"><label><span class="required">*</span>返佣开始</label><input id="formStart" type="date" value="' + (item ? item.rebateStart : "") + '"' + disabled + "></div>" +
      '<div class="form-field"><label>返佣结束</label><input id="formEnd" type="date" value="' + (item && item.rebateEnd ? item.rebateEnd : "") + '"' + disabled + "></div>" +
      cycleFields(item, inherited) +
      '<div class="form-field"><label><span class="required">*</span>状态</label><select id="formStatus"' + disabled + ">" + option("启用", item ? item.status : "启用") + option("停用", item ? item.status : "启用") + "</select></div>" +
      "</div>" +
      (item ? '<div class="form-hint">换人时不能在原关系上修改商户。请改返佣结束日期后，再新建一段。停用不影响结算。</div>' : "") +
      (preset ? '<div class="form-hint">请对照上方已有关系段的返佣起止日期。新段不得与已有段重叠。</div>' : "");
  }

  function lockReadonly(item, readonly) {
    if (readonly || (item && item.status === "停用")) {
      ["formCycle", "formInterval", "formCycleStart", "formSettleDay"].forEach(function (id) {
        if (UI.$(id)) UI.$(id).disabled = true;
      });
    }
    if (readonly) {
      ["formIntroducerName", "formRefereeName", "formStart", "formEnd", "formStatus"].forEach(function (id) {
        if (UI.$(id)) UI.$(id).disabled = true;
      });
    }
  }

  function readCycle() {
    return {
      cycleType: UI.$("formCycle").value,
      intervalDays: UI.$("formInterval").value,
      cycleStart: UI.$("formCycleStart").value,
      settleDay: UI.$("formSettleDay").value
    };
  }

  function findRelation(id) {
    return data.relationships.find(function (item) { return item.id === id; });
  }

  function overlapExists(biz, introducerId, refereeId, start, end, excludeId) {
    return data.relationships.some(function (item) {
      if (item.biz !== biz || item.introducerId !== introducerId || item.refereeId !== refereeId) return false;
      if (excludeId && item.id === excludeId) return false;
      return Store.rangesOverlap(start, end, item.rebateStart, item.rebateEnd);
    });
  }

  function openCreate() {
    manageCtx = null;
    UI.openModal("新建关系", formHtml(null, false), submitCreate);
    bindCycleToggle();
  }

  function submitCreate() {
    const introducerId = UI.$("formIntroducer").value.trim();
    const refereeId = UI.$("formReferee").value.trim();
    const start = UI.$("formStart").value;
    const end = UI.$("formEnd").value;
    const cycle = readCycle();
    const introducer = Store.findIntroducer(data, "代发", introducerId);
    if (!introducerId || !refereeId) return UI.showModalError("请填写介绍人和被介绍人商户 ID");
    if (introducerId.length > 64 || refereeId.length > 64) return UI.showModalError("商户 ID 超长");
    if (!introducer) return UI.showModalError("介绍人身份不存在");
    if (introducer.status !== "启用") return UI.showModalError("介绍人身份已停用，不能新建关系");
    if (introducerId === refereeId) return UI.showModalError("介绍人与被介绍人不能相同");
    if (!Store.merchantExists(refereeId)) return UI.showModalError("商户中心查不到该被介绍人商户");
    if (!start) return UI.showModalError("请填写返佣开始");
    if (end && end < start) return UI.showModalError("返佣结束不得早于返佣开始");
    const cycleError = Store.validateCycle(cycle.cycleType, cycle.intervalDays, cycle.cycleStart, cycle.settleDay, false);
    if (cycleError) return UI.showModalError(cycleError);
    if (!cycle.cycleType && !introducer.cycleType) return UI.showModalError("介绍人没有默认结算周期，请为关系选择周期");
    if (overlapExists("代发", introducerId, refereeId, start, end)) return UI.showModalError("与同一对商户的另一段返佣日期重叠");
    const id = Store.nextRelationId(data);
    data.relationships.push({
      id: id,
      biz: "代发",
      introducerId: introducerId,
      introducerName: UI.$("formIntroducerName").value.trim() || introducer.name,
      refereeId: refereeId,
      refereeName: UI.$("formRefereeName").value.trim() || Store.merchantName(refereeId),
      status: UI.$("formStatus").value,
      rebateStart: start,
      rebateEnd: end,
      cycleType: cycle.cycleType,
      intervalDays: cycle.intervalDays,
      cycleStart: cycle.cycleStart,
      settleDay: cycle.settleDay,
      createdAt: Store.nowStamp(),
      createdSource: "佣金",
      updatedAt: "",
      operator: UI.currentRole() === "CRM" ? "crm.demo" : "ops.demo"
    });
    Store.save(data);
    UI.toast("关系已创建，编号 " + id);
    render();
    if (manageCtx && manageCtx.mode === "create") {
      openManage(manageCtx.biz, manageCtx.introducerId, manageCtx.refereeId, id, "adjust");
      return;
    }
    UI.closeModal();
  }

  function manageHtml() {
    const biz = manageCtx.biz;
    const introducerId = manageCtx.introducerId;
    const refereeId = manageCtx.refereeId;
    const segments = segmentsOf(biz, introducerId, refereeId);
    const writable = UI.canWrite(biz);
    const first = segments[0] || {};
    const creating = manageCtx.mode === "create";
    const editing = manageCtx.mode === "adjust" || manageCtx.mode === "view";
    const selected = creating ? null : findRelation(manageCtx.selectedId);
    const readonly = !writable || manageCtx.mode === "view";
    return '<div class="manage-layout">' +
      '<div class="manage-summary">' + biz + " · 介绍人商户 ID " + introducerId + " " + UI.dash(first.introducerName) +
        " · 被介绍人商户 ID " + refereeId + " " + UI.dash(first.refereeName) + "</div>" +
      (writable ? '<div class="manage-toolbar"><button class="btn btn-primary" type="button" id="btnCreateSegment">新建一段</button></div>' : "") +
      '<div class="table-scroll"><table class="admin-table manage-table"><thead><tr>' +
      "<th>关系编号</th><th>状态</th><th>返佣开始</th><th>返佣结束</th><th>返佣日期状态</th><th>结算周期</th><th>当前规则</th>" +
      "<th>创建来源</th><th>创建时间</th><th>修改时间</th><th>操作人</th><th>操作</th>" +
      "</tr></thead><tbody>" +
      segments.map(function (item) {
        const selectedRow = editing && item.id === manageCtx.selectedId;
        return '<tr class="' + (selectedRow ? "is-selected" : "") + '">' +
          "<td>" + item.id + "</td>" +
          "<td>" + UI.statusTag(item.status) + "</td>" +
          "<td>" + item.rebateStart + "</td>" +
          "<td>" + (item.rebateEnd || "长期") + "</td>" +
          "<td>" + UI.dateStatusTag(Store.rebateDateStatus(item.rebateStart, item.rebateEnd)) + "</td>" +
          '<td class="wrap">' + actualCycle(item) + "</td>" +
          '<td class="wrap">' + Store.relationCurrentRuleText(data, item) + "</td>" +
          "<td>" + UI.dash(item.createdSource) + "</td>" +
          "<td>" + UI.dash(item.createdAt) + "</td>" +
          "<td>" + UI.dash(item.updatedAt) + "</td>" +
          "<td>" + UI.dash(item.operator) + "</td>" +
          "<td>" + (writable
            ? '<button class="btn-link" type="button" data-adjust="' + item.id + '">调整</button>'
            : '<button class="btn-link" type="button" data-view="' + item.id + '">查看</button>') +
            '<button class="btn-link" type="button" data-rules="' + item.id + '">' + (UI.canWriteRules(item.biz) ? "规则" : "查看规则") + "</button>" +
          "</td></tr>";
      }).join("") +
      "</tbody></table></div>" +
      (creating || editing
        ? '<div class="manage-form">' +
            '<div class="manage-form__header"><strong>' + (creating ? "新建一段" : ((readonly ? "查看 " : "调整 ") + (selected ? selected.id : ""))) + "</strong></div>" +
            (creating
              ? formHtml(null, false, { biz: biz, introducerId: introducerId, refereeId: refereeId, introducerName: first.introducerName, refereeName: first.refereeName })
              : formHtml(selected, readonly)) +
            (writable && !readonly ? '<div class="manage-form-actions"><button class="btn btn-primary" type="button" id="btnSaveSegment">保存</button></div>' : "") +
          "</div>"
        : "") +
    "</div>";
  }

  function paintManage() {
    UI.openModal(UI.canWrite(manageCtx.biz) ? "管理关系" : "查看关系", manageHtml(), null);
    const modal = document.querySelector("#activeModal .modal");
    if (modal) modal.classList.add("modal--wide");
    if (UI.$("btnCreateSegment")) {
      UI.$("btnCreateSegment").onclick = function () {
        manageCtx.mode = "create";
        manageCtx.selectedId = "";
        paintManage();
      };
    }
    document.querySelectorAll("#activeModal [data-adjust]").forEach(function (btn) {
      btn.onclick = function () {
        manageCtx.mode = "adjust";
        manageCtx.selectedId = btn.getAttribute("data-adjust");
        paintManage();
      };
    });
    document.querySelectorAll("#activeModal [data-view]").forEach(function (btn) {
      btn.onclick = function () {
        manageCtx.mode = "view";
        manageCtx.selectedId = btn.getAttribute("data-view");
        paintManage();
      };
    });
    document.querySelectorAll("#activeModal [data-rules]").forEach(function (btn) {
      btn.onclick = function () {
        const relation = findRelation(btn.getAttribute("data-rules"));
        const backBiz = manageCtx.biz;
        const backIntroducer = manageCtx.introducerId;
        const backReferee = manageCtx.refereeId;
        const backId = relation.id;
        CommissionRules.openRelation(data, relation, {
          onChange: function () {
            data = Store.load();
            render();
          },
          onBack: function () {
            data = Store.load();
            render();
            openManage(backBiz, backIntroducer, backReferee);
          }
        });
      };
    });
    if (UI.$("btnSaveSegment")) {
      UI.$("btnSaveSegment").onclick = function () {
        if (manageCtx.mode === "create") submitCreate();
        else submitAdjust(findRelation(manageCtx.selectedId));
      };
    }
    if (UI.$("formCycle")) {
      bindCycleToggle();
      if (manageCtx.mode !== "create") lockReadonly(findRelation(manageCtx.selectedId), !UI.canWrite(manageCtx.biz));
    }
  }

  function openManage(biz, introducerId, refereeId, selectedId, mode) {
    manageCtx = {
      biz: biz,
      introducerId: introducerId,
      refereeId: refereeId,
      mode: mode || "",
      selectedId: selectedId || ""
    };
    paintManage();
  }

  function submitAdjust(item) {
    const start = UI.$("formStart").value;
    const end = UI.$("formEnd").value;
    if (!start) return UI.showModalError("请填写返佣开始");
    if (end && end < start) return UI.showModalError("返佣结束不得早于返佣开始");
    if (overlapExists(item.biz, item.introducerId, item.refereeId, start, end, item.id)) {
      return UI.showModalError("与同一对商户的另一段返佣日期重叠");
    }
    item.rebateStart = start;
    item.rebateEnd = end;
    item.status = UI.$("formStatus").value;
    if (item.status === "启用") {
      const cycle = readCycle();
      const cycleError = Store.validateCycle(cycle.cycleType, cycle.intervalDays, cycle.cycleStart, cycle.settleDay, false);
      if (cycleError) return UI.showModalError(cycleError);
      item.introducerName = UI.$("formIntroducerName").value.trim();
      item.refereeName = UI.$("formRefereeName").value.trim();
      item.cycleType = cycle.cycleType;
      item.intervalDays = cycle.intervalDays;
      item.cycleStart = cycle.cycleStart;
      item.settleDay = cycle.settleDay;
    }
    item.updatedAt = Store.nowStamp();
    item.operator = UI.currentRole() === "CRM" ? "crm.demo" : "ops.demo";
    Store.save(data);
    UI.toast("关系已调整");
    render();
    openManage(item.biz, item.introducerId, item.refereeId, item.id, "adjust");
  }

  UI.renderShell("relationships");
  render();
})();
