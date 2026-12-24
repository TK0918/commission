(function (global) {
  const UI = global.CommissionUI;
  const Store = global.CommissionStore;
  let ctx = null;

  function operatorName() {
    return UI.currentRole() === "CRM" ? "crm.demo" : "ops.demo";
  }

  function option(value, current) {
    return '<option value="' + value + '"' + (value === current ? " selected" : "") + ">" + value + "</option>";
  }

  function dateStatusTag(status) {
    if (status === "生效中") return UI.dateStatusTag("返佣中").replace("返佣中", "生效中");
    if (status === "未开始") return UI.dateStatusTag("未开始");
    return UI.dateStatusTag("已过期").replace("已过期", "已结束");
  }

  function emptyRule() {
    return {
      id: "",
      level: ctx.level,
      biz: ctx.biz,
      introducerId: ctx.introducerId,
      relationId: ctx.relationId || "",
      conditionType: ctx.level === "L3" ? Store.conditionTypeOf(ctx.biz) : "",
      conditionValue: "",
      unit: "数量",
      calcMode: "固定",
      ladderType: "",
      currency: "USD",
      unitPrice: "",
      ratio: "",
      summaryMode: "按单个被介绍人",
      tiers: [{ start: "1", end: "", unitPrice: "", ratio: "" }],
      effectiveStart: "",
      effectiveEnd: "",
      status: "启用",
      voided: false,
      usedInResult: false
    };
  }

  function currentList() {
    if (ctx.kind === "introducer") return Store.rulesOfIntroducer(ctx.data, ctx.biz, ctx.introducerId);
    return Store.rulesOfRelation(ctx.data, ctx.relationId);
  }

  function selectedRule() {
    return ctx.selectedId ? Store.findRule(ctx.data, ctx.selectedId) : null;
  }

  function canEditValues(rule) {
    if (!rule || !rule.id) return true;
    return Store.ruleDateStatus(rule.effectiveStart, rule.effectiveEnd) === "未开始" && !rule.usedInResult && !rule.voided;
  }

  function canVoid(rule) {
    return Boolean(rule && rule.id && !rule.voided && Store.ruleDateStatus(rule.effectiveStart, rule.effectiveEnd) === "未开始" && !rule.usedInResult);
  }

  function listHtml() {
    const rows = currentList();
    const writable = ctx.writable;
    const showCondition = ctx.kind === "relation";
    const colCount = showCondition ? 11 : 9;
    return '<div class="table-scroll"><table class="admin-table manage-table rule-table"><thead><tr>' +
      "<th>规则编号</th><th>层级</th>" +
      (showCondition ? "<th>条件类型</th><th>条件值</th>" : "") +
      "<th>规则摘要</th>" +
      "<th>生效开始</th><th>生效结束</th><th>规则状态</th><th>生效日期状态</th><th>操作人</th><th>操作</th>" +
      "</tr></thead><tbody>" +
      (rows.length ? rows.map(function (item) {
        const selected = (ctx.mode === "adjust" || ctx.mode === "view") && item.id === ctx.selectedId;
        return '<tr class="' + (selected ? "is-selected" : "") + '">' +
          "<td>" + item.id + "</td>" +
          "<td>" + item.level + "</td>" +
          (showCondition ? "<td>" + UI.dash(item.conditionType) + "</td><td>" + UI.dash(item.conditionValue) + "</td>" : "") +
          '<td class="wrap">' + (item.voided ? "已作废" : Store.ruleSummary(item)) + "</td>" +
          "<td>" + item.effectiveStart + "</td>" +
          "<td>" + (item.effectiveEnd || "长期") + "</td>" +
          "<td>" + (item.voided ? UI.statusTag("停用").replace("停用", "已作废") : UI.statusTag(item.status)) + "</td>" +
          "<td>" + dateStatusTag(Store.ruleDateStatus(item.effectiveStart, item.effectiveEnd)) + "</td>" +
          "<td>" + UI.dash(item.operator) + "</td>" +
          "<td>" +
            (writable && !item.voided
              ? '<button class="btn-link" type="button" data-rule-adjust="' + item.id + '">调整</button>'
              : '<button class="btn-link" type="button" data-rule-view="' + item.id + '">查看</button>') +
            (writable && !item.voided
              ? '<button class="btn-link" type="button" data-rule-toggle="' + item.id + '">' + (item.status === "启用" ? "停用" : "启用") + "</button>"
              : "") +
            (writable && canVoid(item)
              ? '<button class="btn-link" type="button" data-rule-void="' + item.id + '">作废</button>'
              : "") +
          "</td></tr>";
      }).join("") : '<tr><td colspan="' + colCount + '">还没有规则</td></tr>') +
      "</tbody></table></div>";
  }

  function defaultTier(unit) {
    return { start: unit === "金额" ? "0" : "1", end: "", unitPrice: "", ratio: "" };
  }

  function tierRows(rule, readonly) {
    const unit = rule.unit || "数量";
    return (rule.tiers && rule.tiers.length ? rule.tiers : [defaultTier(unit)]).map(function (tier, index) {
      return '<div class="tier-row" data-tier="' + index + '">' +
        '<input class="tier-start" value="' + (tier.start || "") + '"' + (readonly ? " disabled" : "") + ' placeholder="起始">' +
        '<input class="tier-end" value="' + (tier.end || "") + '"' + (readonly ? " disabled" : "") + ' placeholder="结束，最后一档可空">' +
        (unit === "金额"
          ? '<input class="tier-ratio" value="' + (tier.ratio || "") + '"' + (readonly ? " disabled" : "") + ' placeholder="比例，填 4 表示 4%">'
          : '<input class="tier-price" value="' + (tier.unitPrice || "") + '"' + (readonly ? " disabled" : "") + ' placeholder="单价">') +
        (readonly ? "" : '<button class="btn" type="button" data-tier-remove="' + index + '">删除</button>') +
        "</div>";
    }).join("");
  }

  function exampleHtml(rule) {
    const lines = Store.ruleExampleLines(rule);
    return '<div class="rule-example" id="ruleExample"><strong>计算例子</strong>' +
      lines.map(function (line) { return "<p>" + line + "</p>"; }).join("") +
      "</div>";
  }

  function formHtml(rule, readonly) {
    Store.normalizeRule(rule);
    const disabled = readonly ? " disabled" : "";
    const lockValues = readonly || !canEditValues(rule);
    const valueDisabled = lockValues ? " disabled" : "";
    const unit = rule.unit || "数量";
    const calcMode = rule.calcMode || "固定";
    const canPickLevel = !rule.id && !readonly && ctx.kind === "relation";
    return '<div class="rule-block">' +
      (rule.id ? '<div class="form-grid"><div class="form-field"><label>规则编号</label><input value="' + rule.id + '" disabled></div></div>' : "") +
      '<div class="form-grid form-grid--4">' +
        '<div class="form-field"><label><span class="required">*</span>规则层级</label>' +
          (canPickLevel
            ? '<select id="ruleLevel">' + option("L2", rule.level) + option("L3", rule.level) + "</select>"
            : '<input value="' + rule.level + '" disabled>') +
        "</div>" +
        '<div class="form-field"><label><span class="required">*</span>规则状态</label><select id="ruleStatus"' + disabled + ">" +
          option("启用", rule.status || "启用") + option("停用", rule.status || "启用") +
        "</select></div>" +
        '<div class="form-field"><label><span class="required">*</span>生效开始</label><input id="ruleStart" type="date" value="' + (rule.effectiveStart || "") + '"' + valueDisabled + "></div>" +
        '<div class="form-field"><label>生效结束</label><input id="ruleEnd" type="date" value="' + (rule.effectiveEnd || "") + '"' + disabled + "></div>" +
      "</div>" +
      (rule.level === "L3" || canPickLevel
        ? '<div class="form-grid">' +
            '<div class="form-field" id="ruleCondTypeWrap"><label>条件类型</label><input id="ruleCondType" value="' + Store.conditionTypeOf(ctx.biz) + '" disabled></div>' +
            '<div class="form-field" id="ruleCondValueWrap"><label><span class="required">*</span>条件值</label><input id="ruleCondValue" value="' + (rule.conditionValue || "") + '"' + (rule.id || readonly ? " disabled" : "") + ' placeholder="代发填店铺 ID"></div>' +
          "</div>"
        : "") +
      "</div>" +
      '<div class="rule-block">' +
        '<div class="rule-block__title">规则设定</div>' +
        '<div class="form-grid">' +
          '<div class="form-field"><label><span class="required">*</span>计量单位</label><select id="ruleUnit"' + valueDisabled + ">" +
            option("数量", unit) + option("金额", unit) +
          "</select></div>" +
          '<div class="form-field"><label><span class="required">*</span>计算模式</label><select id="ruleCalcMode"' + valueDisabled + ">" +
            option("固定", calcMode) + option("阶梯", calcMode) +
          "</select></div>" +
          '<div class="form-field" id="rulePriceWrap"><label><span class="required">*</span>单价</label><input id="rulePrice" value="' + (rule.unitPrice || "") + '"' + valueDisabled + ' placeholder="大于 0，最多 2 位小数"></div>' +
          '<div class="form-field" id="ruleCurrencyWrap"><label><span class="required">*</span>币种</label><select id="ruleCurrency"' + valueDisabled + ">" +
            option("USD", rule.currency || "USD") + option("EUR", rule.currency || "USD") +
          "</select></div>" +
          '<div class="form-field" id="ruleRatioWrap"><label><span class="required">*</span>比例</label><input id="ruleRatio" value="' + (rule.ratio || "") + '"' + valueDisabled + ' placeholder="填 4 表示 4%"></div>' +
          '<div class="form-field" id="ruleLadderTypeWrap"><label><span class="required">*</span>累进方式</label><select id="ruleLadderType"' + valueDisabled + ">" +
            option("超额累进", rule.ladderType || "超额累进") + option("全额累进", rule.ladderType || "超额累进") +
          "</select></div>" +
          '<div class="form-field" id="ruleSummaryWrap"><label><span class="required">*</span>汇总方式</label><select id="ruleSummaryMode"' + valueDisabled + ">" +
            option("按单个被介绍人", rule.summaryMode || "按单个被介绍人") + option("名下合计后分摊", rule.summaryMode || "按单个被介绍人") +
          "</select></div>" +
        "</div>" +
        '<div class="form-hint" id="ruleLadderHint"></div>' +
        '<div id="ruleTierWrap"><div class="tier-head"><strong>阶梯档位</strong>' +
          (lockValues ? "" : '<button class="btn" type="button" id="btnAddTier">增加一档</button>') +
        '</div><div id="ruleTierList">' + tierRows(rule, lockValues) + "</div></div>" +
        exampleHtml(rule) +
      "</div>" +
      (rule.usedInResult ? '<div class="form-hint">该规则已被已出结果使用。不能改单价、比例或档位。已出结果不重算。</div>' : "") +
      (!canEditValues(rule) && rule.id && !rule.voided ? '<div class="form-hint">规则已经生效。不能直接改单价、比例或档位。要从新的日期改数值，请新增后续规则，系统会截断旧规则。</div>' : "") +
      (rule.level === "L3" ? '<div class="form-hint">第一期代发计算不启用 L3。这里可以先配店铺规则，命中试算仍按 L2、L1 回退。</div>' : "") +
      (ctx.kind === "relation" && ctx.biz === "代发" ? trialHtml() : "");
  }

  function trialHtml() {
    return '<div class="rule-trial">' +
      '<div class="manage-form__header"><strong>命中试算</strong></div>' +
      '<div class="form-grid">' +
        '<div class="form-field"><label>业务日期</label><input id="trialDate" type="date" value="' + Store.TODAY + '"></div>' +
        '<div class="form-field"><label>店铺 ID</label><input id="trialCond" placeholder="可不填。第一期代发计算不启用 L3"></div>' +
      "</div>" +
      '<div class="manage-form-actions"><button class="btn" type="button" id="btnTrial">试算</button></div>' +
      '<div class="form-hint" id="trialResult">只判断命中哪一层规则，不算金额。</div>' +
    "</div>";
  }

  function modalHtml() {
    const writable = ctx.writable;
    const creating = ctx.mode === "create";
    const editing = ctx.mode === "adjust" || ctx.mode === "view";
    const showingForm = creating || editing;
    const rule = creating ? emptyRule() : (selectedRule() || emptyRule());
    const readonly = !writable || ctx.mode === "view" || (rule && rule.voided);
    const createButtons = !writable ? "" : (ctx.kind === "relation"
      ? '<button class="btn btn-primary" type="button" id="btnCreateL2">新建 L2</button>' +
        '<button class="btn btn-primary" type="button" id="btnCreateL3">新建 L3</button>'
      : '<button class="btn btn-primary" type="button" id="btnCreateRule">新建规则</button>');
    return '<div class="manage-layout">' +
      '<div class="manage-summary">' + ctx.summary + "</div>" +
      (ctx.kind === "relation" && ctx.biz === "代发"
        ? '<div class="form-hint">L2 挂在本段关系上。L3 再加条件类型和条件值，代发条件类型为店铺。第一期代发计算不启用 L3。</div>'
        : "") +
      '<div class="manage-toolbar">' +
        (ctx.onBack ? '<button class="btn" type="button" id="btnRuleBack">返回关系</button>' : "") +
        createButtons +
      "</div>" +
      listHtml() +
      (showingForm
        ? '<div class="manage-form">' +
            '<div class="manage-form__header"><strong>' + (creating ? ("新建 " + (ctx.level || "规则")) : ((readonly ? "查看 " : "调整 ") + (rule.id || ""))) + "</strong></div>" +
            formHtml(creating ? emptyRule() : rule, readonly) +
            (writable && !readonly ? '<div class="manage-form-actions"><button class="btn btn-primary" type="button" id="btnSaveRule">保存</button></div>' : "") +
          "</div>"
        : "") +
    "</div>";
  }

  function syncFormVisibility() {
    const levelSelect = UI.$("ruleLevel");
    const level = levelSelect ? levelSelect.value : (selectedRule() ? selectedRule().level : ctx.level);
    ctx.level = level;
    const unit = UI.$("ruleUnit") ? UI.$("ruleUnit").value : "数量";
    const calcMode = UI.$("ruleCalcMode") ? UI.$("ruleCalcMode").value : "固定";
    const ladder = calcMode === "阶梯";
    if (UI.$("ruleCondTypeWrap")) UI.$("ruleCondTypeWrap").hidden = level !== "L3";
    if (UI.$("ruleCondValueWrap")) UI.$("ruleCondValueWrap").hidden = level !== "L3";
    if (UI.$("rulePriceWrap")) UI.$("rulePriceWrap").hidden = ladder || unit !== "数量";
    if (UI.$("ruleCurrencyWrap")) UI.$("ruleCurrencyWrap").hidden = unit !== "数量";
    if (UI.$("ruleRatioWrap")) UI.$("ruleRatioWrap").hidden = ladder || unit !== "金额";
    if (UI.$("ruleLadderTypeWrap")) UI.$("ruleLadderTypeWrap").hidden = !ladder;
    if (UI.$("ruleSummaryWrap")) UI.$("ruleSummaryWrap").hidden = !ladder;
    if (UI.$("ruleLadderHint")) {
      UI.$("ruleLadderHint").hidden = !ladder;
      if (ladder) {
        const ladderType = UI.$("ruleLadderType") ? UI.$("ruleLadderType").value : "超额累进";
        UI.$("ruleLadderHint").textContent = ladderType === "全额累进"
          ? "全额累进：达到某一档后，全部数量或金额都按该档单价或比例计算。"
          : "超额累进：每一档只计算落在本档区间内的数量或金额。";
      }
    }
    if (UI.$("ruleTierWrap")) UI.$("ruleTierWrap").hidden = !ladder;
    refreshExample();
  }

  function draftRule() {
    const unit = UI.$("ruleUnit") ? UI.$("ruleUnit").value : "数量";
    const calcMode = UI.$("ruleCalcMode") ? UI.$("ruleCalcMode").value : "固定";
    return {
      unit: unit,
      calcMode: calcMode,
      ladderType: calcMode === "阶梯" && UI.$("ruleLadderType") ? UI.$("ruleLadderType").value : "",
      currency: unit === "数量" && UI.$("ruleCurrency") ? UI.$("ruleCurrency").value : "",
      unitPrice: UI.$("rulePrice") ? UI.$("rulePrice").value.trim() : "",
      ratio: UI.$("ruleRatio") ? UI.$("ruleRatio").value.trim() : "",
      tiers: calcMode === "阶梯" ? readTiers() : []
    };
  }

  function refreshExample() {
    const box = UI.$("ruleExample");
    if (!box) return;
    const lines = Store.ruleExampleLines(draftRule());
    box.innerHTML = "<strong>计算例子</strong>" + lines.map(function (line) {
      return "<p>" + line + "</p>";
    }).join("");
  }

  function readTiers() {
    return Array.prototype.map.call(document.querySelectorAll("#ruleTierList .tier-row"), function (row) {
      return {
        start: row.querySelector(".tier-start").value.trim(),
        end: row.querySelector(".tier-end").value.trim(),
        unitPrice: row.querySelector(".tier-price") ? row.querySelector(".tier-price").value.trim() : "",
        ratio: row.querySelector(".tier-ratio") ? row.querySelector(".tier-ratio").value.trim() : ""
      };
    });
  }

  function readForm(base) {
    const level = UI.$("ruleLevel") ? UI.$("ruleLevel").value : base.level;
    return {
      id: base.id || "",
      level: level,
      biz: ctx.biz,
      introducerId: ctx.introducerId,
      relationId: level === "L1" ? "" : ctx.relationId,
      conditionType: level === "L3" ? Store.conditionTypeOf(ctx.biz) : "",
      conditionValue: level === "L3" && UI.$("ruleCondValue") ? UI.$("ruleCondValue").value.trim() : "",
      unit: UI.$("ruleUnit").value,
      calcMode: UI.$("ruleCalcMode").value,
      ladderType: UI.$("ruleCalcMode").value === "阶梯" ? UI.$("ruleLadderType").value : "",
      currency: UI.$("ruleUnit").value === "数量" ? UI.$("ruleCurrency").value : "",
      unitPrice: UI.$("rulePrice").value.trim(),
      ratio: UI.$("ruleRatio").value.trim(),
      summaryMode: UI.$("ruleSummaryMode").value,
      tiers: UI.$("ruleCalcMode").value === "阶梯" ? readTiers() : [],
      effectiveStart: UI.$("ruleStart").value,
      effectiveEnd: UI.$("ruleEnd").value,
      status: UI.$("ruleStatus").value,
      voided: Boolean(base.voided),
      usedInResult: Boolean(base.usedInResult),
      createdAt: base.createdAt || "",
      createdSource: base.createdSource || "",
      updatedAt: base.updatedAt || "",
      operator: base.operator || ""
    };
  }

  function paint() {
    UI.openModal(ctx.title, modalHtml(), null);
    const modal = document.querySelector("#activeModal .modal");
    if (modal) modal.classList.add("modal--wide");
    bind();
    if (ctx.mode === "create" || ctx.mode === "adjust" || ctx.mode === "view") syncFormVisibility();
  }

  function startCreate(level) {
    ctx.mode = "create";
    ctx.selectedId = "";
    ctx.level = level;
    paint();
  }

  function bind() {
    if (UI.$("btnRuleBack")) {
      UI.$("btnRuleBack").onclick = function () {
        const back = ctx.onBack;
        ctx = null;
        if (back) back();
      };
    }
    if (UI.$("btnCreateRule")) {
      UI.$("btnCreateRule").onclick = function () {
        startCreate("L1");
      };
    }
    if (UI.$("btnCreateL2")) {
      UI.$("btnCreateL2").onclick = function () {
        startCreate("L2");
      };
    }
    if (UI.$("btnCreateL3")) {
      UI.$("btnCreateL3").onclick = function () {
        startCreate("L3");
      };
    }
    document.querySelectorAll("#activeModal [data-rule-adjust]").forEach(function (btn) {
      btn.onclick = function () {
        ctx.mode = "adjust";
        ctx.selectedId = btn.getAttribute("data-rule-adjust");
        const rule = selectedRule();
        ctx.level = rule ? rule.level : ctx.level;
        paint();
      };
    });
    document.querySelectorAll("#activeModal [data-rule-view]").forEach(function (btn) {
      btn.onclick = function () {
        ctx.mode = "view";
        ctx.selectedId = btn.getAttribute("data-rule-view");
        paint();
      };
    });
    document.querySelectorAll("#activeModal [data-rule-toggle]").forEach(function (btn) {
      btn.onclick = function () {
        const rule = Store.findRule(ctx.data, btn.getAttribute("data-rule-toggle"));
        if (!rule || rule.voided) return;
        rule.status = rule.status === "启用" ? "停用" : "启用";
        rule.updatedAt = Store.nowStamp();
        rule.operator = operatorName();
        Store.save(ctx.data);
        UI.toast(rule.status === "停用" ? "规则已停用，不再参与计算" : "规则已启用");
        if (ctx.onChange) ctx.onChange();
        paint();
      };
    });
    document.querySelectorAll("#activeModal [data-rule-void]").forEach(function (btn) {
      btn.onclick = function () {
        const rule = Store.findRule(ctx.data, btn.getAttribute("data-rule-void"));
        if (!canVoid(rule)) return UI.toast("只能作废尚未生效、且没有被已出结果使用的规则", true);
        rule.voided = true;
        rule.updatedAt = Store.nowStamp();
        rule.operator = operatorName();
        Store.save(ctx.data);
        UI.toast("规则已作废");
        if (ctx.onChange) ctx.onChange();
        ctx.selectedId = "";
        ctx.mode = "";
        paint();
      };
    });
    if (UI.$("ruleCalcMode")) UI.$("ruleCalcMode").onchange = syncFormVisibility;
    if (UI.$("ruleLadderType")) UI.$("ruleLadderType").onchange = syncFormVisibility;
    if (UI.$("ruleLevel")) {
      UI.$("ruleLevel").onchange = function () {
        ctx.level = UI.$("ruleLevel").value;
        syncFormVisibility();
      };
    }
    if (UI.$("ruleUnit")) {
      UI.$("ruleUnit").onchange = function () {
        const unit = UI.$("ruleUnit").value;
        if (UI.$("ruleTierList")) {
          UI.$("ruleTierList").innerHTML = tierRows({ unit: unit, tiers: [defaultTier(unit)] }, false);
          bindTierButtons();
        }
        syncFormVisibility();
      };
    }
    if (UI.$("rulePrice")) UI.$("rulePrice").oninput = refreshExample;
    if (UI.$("ruleRatio")) UI.$("ruleRatio").oninput = refreshExample;
    if (UI.$("ruleCurrency")) UI.$("ruleCurrency").onchange = refreshExample;
    bindTierButtons();
    if (UI.$("btnSaveRule")) UI.$("btnSaveRule").onclick = saveCurrent;
    if (UI.$("btnTrial")) UI.$("btnTrial").onclick = runTrial;
  }

  function bindTierButtons() {
    if (UI.$("btnAddTier")) {
      UI.$("btnAddTier").onclick = function () {
        const unit = UI.$("ruleUnit").value;
        const tiers = readTiers();
        const last = tiers[tiers.length - 1] || {};
        let start = "";
        if (last.end) start = unit === "数量" ? String(Number(last.end) + 1) : last.end;
        tiers.push({ start: start, end: "", unitPrice: "", ratio: "" });
        UI.$("ruleTierList").innerHTML = tierRows({ unit: unit, tiers: tiers }, false);
        bindTierButtons();
        refreshExample();
      };
    }
    document.querySelectorAll("[data-tier-remove]").forEach(function (btn) {
      btn.onclick = function () {
        const tiers = readTiers();
        if (tiers.length <= 1) return UI.toast("阶梯至少一档", true);
        tiers.splice(Number(btn.getAttribute("data-tier-remove")), 1);
        UI.$("ruleTierList").innerHTML = tierRows({ unit: UI.$("ruleUnit").value, tiers: tiers }, false);
        bindTierButtons();
        refreshExample();
      };
    });
    document.querySelectorAll("#ruleTierList input").forEach(function (input) {
      input.oninput = refreshExample;
    });
  }

  function saveCurrent() {
    const base = ctx.mode === "create" ? emptyRule() : selectedRule();
    if (!base) return UI.showModalError("请选择要调整的规则");
    if (base.voided) return UI.showModalError("已作废规则不能修改");
    const incoming = readForm(base);
    if (base.id && !canEditValues(base)) {
      Store.normalizeRule(base);
      incoming.unit = base.unit;
      incoming.calcMode = base.calcMode;
      incoming.ladderType = base.ladderType;
      incoming.currency = base.currency;
      incoming.unitPrice = base.unitPrice;
      incoming.ratio = base.ratio;
      incoming.summaryMode = base.summaryMode;
      incoming.tiers = base.tiers;
      incoming.effectiveStart = base.effectiveStart;
      incoming.level = base.level;
      incoming.conditionType = base.conditionType;
      incoming.conditionValue = base.conditionValue;
    }
    if (base.id && base.usedInResult && incoming.effectiveEnd && incoming.effectiveEnd < Store.TODAY) {
      return UI.showModalError("已被已出结果使用的规则，不能把结束日改进已出周期");
    }
    const prepared = Store.prepareSave(ctx.data, incoming, base.id);
    if (prepared.error) return UI.showModalError(prepared.error);
    const id = Store.applySave(ctx.data, prepared, operatorName());
    UI.toast(base.id ? "规则已调整" : "规则已保存");
    if (ctx.onChange) ctx.onChange();
    ctx.mode = "adjust";
    ctx.selectedId = id;
    paint();
  }

  function runTrial() {
    const relation = Store.findRelation(ctx.data, ctx.relationId);
    const bizDate = UI.$("trialDate").value;
    const cond = UI.$("trialCond").value.trim();
    if (!relation) {
      UI.$("trialResult").textContent = "关系尚未建立";
      return;
    }
    if (!bizDate) {
      UI.$("trialResult").textContent = "请填写业务日期";
      return;
    }
    const result = Store.trialHit(ctx.data, relation, bizDate, cond);
    if (!result.relationHit) {
      UI.$("trialResult").textContent = "关系未命中：" + result.reason + "。介绍人状态、关系状态不影响命中。";
      return;
    }
    let text = "关系已命中。";
    if (cond && result.l3Configured) {
      text += " 已找到 L3 " + result.l3Configured.id + "，但第一期代发计算不启用 L3。";
    } else if (cond) {
      text += " 没有匹配的 L3。";
    }
    if (result.used) {
      text += " 本期使用 " + result.level + " " + result.used.id + "，" + result.summary + "。";
    } else {
      text += " 没有可用规则，不算佣金。";
    }
    UI.$("trialResult").textContent = text;
  }

  function openIntroducer(data, introducer, options) {
    const writable = UI.canWriteRules(introducer.biz);
    ctx = {
      kind: "introducer",
      data: data,
      biz: introducer.biz,
      introducerId: introducer.merchantId,
      relationId: "",
      level: "L1",
      writable: writable,
      title: writable ? "介绍人默认规则" : "查看介绍人默认规则",
      summary: introducer.biz + " · 介绍人商户 ID " + introducer.merchantId + " " + UI.dash(introducer.name) + " · L1 默认规则",
      mode: "",
      selectedId: "",
      onChange: options && options.onChange,
      onBack: null
    };
    paint();
  }

  function openRelation(data, relation, options) {
    const writable = UI.canWriteRules(relation.biz);
    ctx = {
      kind: "relation",
      data: data,
      biz: relation.biz,
      introducerId: relation.introducerId,
      relationId: relation.id,
      level: "L2",
      writable: writable,
      title: writable ? "关系规则" : "查看关系规则",
      summary: relation.biz + " · 关系编号 " + relation.id + " · 介绍人 " + relation.introducerId + " · 被介绍人 " + relation.refereeId,
      mode: "",
      selectedId: "",
      onChange: options && options.onChange,
      onBack: options && options.onBack
    };
    paint();
  }

  global.CommissionRules = {
    openIntroducer: openIntroducer,
    openRelation: openRelation
  };
})(window);
