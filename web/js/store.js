(function (global) {
  const STORAGE_KEY = "commission-relation-prototype-v3";
  const TODAY = "2026-12-23";
  const MERCHANTS = {
    "10001": "启航培训",
    "10002": "青禾电商",
    "10003": "北岛贸易",
    "10076": "林夏渠道",
    "10088": "旧介绍人",
    "10120": "南湾商贸",
    "10188": "未成为介绍人的商户"
  };

  const seed = {
    introducers: [
      { biz: "代发", merchantId: "10001", name: "启航培训", status: "启用", rebateStart: "2026-01-03", rebateEnd: "2026-07-02", cycleType: "自然月", intervalDays: "", cycleStart: "", settleDay: "", createdAt: "2026-01-02 09:15:03", createdSource: "CRM", operator: "crm.demo" },
      { biz: "代发", merchantId: "10076", name: "林夏渠道", status: "启用", rebateStart: "2026-10-20", rebateEnd: "", cycleType: "每隔N天", intervalDays: "10", cycleStart: "2026-10-20", settleDay: "", createdAt: "2026-10-18 14:22:41", createdSource: "代发", operator: "df.demo" },
      { biz: "代发", merchantId: "10088", name: "旧介绍人", status: "停用", rebateStart: "2026-03-01", rebateEnd: "2026-08-31", cycleType: "自然月", intervalDays: "", cycleStart: "", settleDay: "", createdAt: "2026-02-20 11:08:16", createdSource: "佣金", operator: "mid.demo" },
      { biz: "广告", merchantId: "10001", name: "启航培训", status: "启用", rebateStart: "2026-01-01", rebateEnd: "", cycleType: "自然季度", intervalDays: "", cycleStart: "", settleDay: "", createdAt: "2026-01-01 08:00:00", createdSource: "广告", operator: "ad.demo" }
    ],
    relationships: [
      { id: "REL20260103001", biz: "代发", introducerId: "10001", introducerName: "启航培训", refereeId: "10002", refereeName: "青禾电商", status: "启用", rebateStart: "2026-01-03", rebateEnd: "2026-03-31", cycleType: "", intervalDays: "", cycleStart: "", settleDay: "", createdAt: "2026-01-02 10:08:21", createdSource: "CRM", updatedAt: "2026-03-28 16:41:09", operator: "ops.demo" },
      { id: "REL20260401001", biz: "代发", introducerId: "10001", introducerName: "启航培训", refereeId: "10002", refereeName: "青禾电商", status: "启用", rebateStart: "2026-04-01", rebateEnd: "2026-06-30", cycleType: "", intervalDays: "", cycleStart: "", settleDay: "", createdAt: "2026-03-28 16:42:55", createdSource: "代发", updatedAt: "", operator: "df.demo" },
      { id: "REL20261020001", biz: "代发", introducerId: "10076", introducerName: "林夏渠道", refereeId: "10003", refereeName: "北岛贸易", status: "启用", rebateStart: "2026-10-20", rebateEnd: "", cycleType: "自然月", intervalDays: "", cycleStart: "", settleDay: "", createdAt: "2026-10-18 15:03:12", createdSource: "佣金", updatedAt: "", operator: "ops.demo" },
      { id: "REL20260301001", biz: "代发", introducerId: "10088", introducerName: "旧介绍人", refereeId: "10120", refereeName: "南湾商贸", status: "停用", rebateStart: "2026-03-01", rebateEnd: "2026-08-31", cycleType: "", intervalDays: "", cycleStart: "", settleDay: "", createdAt: "2026-02-21 09:30:44", createdSource: "佣金", updatedAt: "2026-08-31 18:05:27", operator: "ops.demo" },
      { id: "REL20260101001", biz: "广告", introducerId: "10001", introducerName: "启航培训", refereeId: "10002", refereeName: "青禾电商", status: "启用", rebateStart: "2026-01-01", rebateEnd: "", cycleType: "", intervalDays: "", cycleStart: "", settleDay: "", createdAt: "2026-01-01 08:12:06", createdSource: "广告", updatedAt: "", operator: "ad.demo" }
    ],
    rules: [
      { id: "RUL20260103001", level: "L1", biz: "代发", introducerId: "10001", relationId: "", conditionType: "", conditionValue: "", unit: "数量", calcMode: "固定", ladderType: "", currency: "USD", unitPrice: "0.30", ratio: "", summaryMode: "", tiers: [], effectiveStart: "2026-01-03", effectiveEnd: "2026-07-02", status: "启用", voided: false, usedInResult: true, createdAt: "2026-01-02 11:20:08", createdSource: "佣金", updatedAt: "", operator: "ops.demo" },
      { id: "RUL20260103002", level: "L2", biz: "代发", introducerId: "10001", relationId: "REL20260103001", conditionType: "", conditionValue: "", unit: "金额", calcMode: "固定", ladderType: "", currency: "", unitPrice: "", ratio: "1", summaryMode: "", tiers: [], effectiveStart: "2026-01-03", effectiveEnd: "2026-03-31", status: "启用", voided: false, usedInResult: true, createdAt: "2026-01-02 11:26:41", createdSource: "佣金", updatedAt: "", operator: "ops.demo" },
      { id: "RUL20260103003", level: "L3", biz: "代发", introducerId: "10001", relationId: "REL20260103001", conditionType: "店铺", conditionValue: "SHOP10002A", unit: "金额", calcMode: "固定", ladderType: "", currency: "", unitPrice: "", ratio: "2", summaryMode: "", tiers: [], effectiveStart: "2026-01-03", effectiveEnd: "2026-03-31", status: "启用", voided: false, usedInResult: false, createdAt: "2026-01-02 11:40:15", createdSource: "佣金", updatedAt: "", operator: "ops.demo" },
      { id: "RUL20261020001", level: "L1", biz: "代发", introducerId: "10076", relationId: "", conditionType: "", conditionValue: "", unit: "数量", calcMode: "固定", ladderType: "", currency: "USD", unitPrice: "0.30", ratio: "", summaryMode: "", tiers: [], effectiveStart: "2026-10-20", effectiveEnd: "", status: "启用", voided: false, usedInResult: true, createdAt: "2026-10-18 16:02:33", createdSource: "佣金", updatedAt: "", operator: "ops.demo" },
      { id: "RUL20261020002", level: "L2", biz: "代发", introducerId: "10076", relationId: "REL20261020001", conditionType: "", conditionValue: "", unit: "数量", calcMode: "阶梯", ladderType: "超额累进", currency: "USD", unitPrice: "", ratio: "", summaryMode: "按单个被介绍人", tiers: [{ start: "1", end: "10000", unitPrice: "0.30", ratio: "" }, { start: "10001", end: "", unitPrice: "0.40", ratio: "" }], effectiveStart: "2026-10-20", effectiveEnd: "2026-12-31", status: "启用", voided: false, usedInResult: true, createdAt: "2026-10-18 16:10:09", createdSource: "佣金", updatedAt: "", operator: "ops.demo" },
      { id: "RUL20270101001", level: "L2", biz: "代发", introducerId: "10076", relationId: "REL20261020001", conditionType: "", conditionValue: "", unit: "数量", calcMode: "固定", ladderType: "", currency: "USD", unitPrice: "0.35", ratio: "", summaryMode: "", tiers: [], effectiveStart: "2027-01-01", effectiveEnd: "", status: "启用", voided: false, usedInResult: false, createdAt: "2026-12-20 09:18:44", createdSource: "佣金", updatedAt: "", operator: "ops.demo" },
      { id: "RUL20260301001", level: "L2", biz: "代发", introducerId: "10088", relationId: "REL20260301001", conditionType: "", conditionValue: "", unit: "数量", calcMode: "固定", ladderType: "", currency: "USD", unitPrice: "0.20", ratio: "", summaryMode: "", tiers: [], effectiveStart: "2026-03-01", effectiveEnd: "2026-08-31", status: "启用", voided: false, usedInResult: true, createdAt: "2026-02-21 10:02:18", createdSource: "佣金", updatedAt: "", operator: "ops.demo" }
    ]
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function seedIntroducer(biz, merchantId) {
    return seed.introducers.find(function (item) {
      return item.biz === biz && item.merchantId === merchantId;
    });
  }

  function seedRelation(id) {
    return seed.relationships.find(function (item) {
      return item.id === id;
    });
  }

  function createdDate(value) {
    return String(value || "").slice(0, 10);
  }

  function nowStamp() {
    return TODAY + " 12:00:00";
  }

  function addDays(iso, days) {
    const parts = String(iso || "").split("-").map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2] + days);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
  }

  function ensureIntroducerAudit(data) {
    let changed = false;
    (data.introducers || []).forEach(function (item) {
      const seeded = seedIntroducer(item.biz, item.merchantId);
      if (!item.createdAt || String(item.createdAt).length === 10) {
        item.createdAt = seeded && seeded.createdAt ? seeded.createdAt : createdDate(item.createdAt || TODAY) + " 00:00:00";
        changed = true;
      }
      if (!item.createdSource) {
        item.createdSource = seeded && seeded.createdSource ? seeded.createdSource : (item.biz === "广告" ? "广告" : "佣金");
        changed = true;
      }
      if (item.operator == null) {
        item.operator = seeded && seeded.operator ? seeded.operator : "";
        changed = true;
      }
    });
    if (changed) save(data);
    return data;
  }

  function ensureRelationshipAudit(data) {
    let changed = false;
    (data.relationships || []).forEach(function (item) {
      const seeded = seedRelation(item.id);
      if (!item.createdAt || String(item.createdAt).length === 10) {
        item.createdAt = seeded && seeded.createdAt ? seeded.createdAt : createdDate(item.createdAt || item.rebateStart || TODAY) + " 00:00:00";
        changed = true;
      }
      if (!item.createdSource) {
        item.createdSource = seeded && seeded.createdSource ? seeded.createdSource : (item.biz === "广告" ? "广告" : "佣金");
        changed = true;
      }
      if (item.updatedAt == null) {
        item.updatedAt = seeded && seeded.updatedAt != null ? seeded.updatedAt : "";
        changed = true;
      }
      if (item.operator == null) {
        item.operator = seeded && seeded.operator ? seeded.operator : "";
        changed = true;
      }
    });
    if (changed) save(data);
    return data;
  }

  function normalizeRule(rule) {
    if (!rule.unit) {
      if (rule.mode === "按金额") rule.unit = "金额";
      else if (rule.mode === "阶梯") rule.unit = rule.ladderMetric || "数量";
      else rule.unit = "数量";
    }
    if (!rule.calcMode) rule.calcMode = rule.mode === "阶梯" ? "阶梯" : "固定";
    if (rule.calcMode === "阶梯" && !rule.ladderType) rule.ladderType = "超额累进";
    if (rule.calcMode !== "阶梯") rule.ladderType = "";
    if (rule.unit === "数量" && rule.currency !== "USD" && rule.currency !== "EUR") rule.currency = "USD";
    if (rule.unit !== "数量") rule.currency = "";
    return rule;
  }

  function currencyText(rule) {
    return rule && rule.currency ? rule.currency : "USD";
  }

  function ensureRules(data) {
    if (!Array.isArray(data.rules)) {
      data.rules = clone(seed.rules);
      save(data);
    } else {
      data.rules.forEach(normalizeRule);
    }
    return data;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return ensureRules(ensureRelationshipAudit(ensureIntroducerAudit(JSON.parse(raw))));
    } catch (err) {}
    const data = clone(seed);
    save(data);
    return data;
  }

  function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function merchantExists(id) {
    return Boolean(MERCHANTS[id]);
  }

  function merchantName(id) {
    return MERCHANTS[id] || "";
  }

  function rebateDateStatus(start, end, today) {
    const day = today || TODAY;
    if (day < start) return "未开始";
    if (end && day > end) return "已过期";
    return "返佣中";
  }

  function ruleDateStatus(start, end, today) {
    const day = today || TODAY;
    if (day < start) return "未开始";
    if (end && day > end) return "已结束";
    return "生效中";
  }

  function cycleText(item, fallback) {
    const source = item.cycleType ? item : fallback;
    if (!source || !source.cycleType) return "-";
    if (source.cycleType === "每隔N天") return "每隔 " + source.intervalDays + " 天，起算日 " + source.cycleStart;
    if (source.cycleType === "每月固定日") return "每月固定日 " + source.settleDay;
    return source.cycleType;
  }

  function findIntroducer(data, biz, merchantId) {
    return data.introducers.find(function (item) {
      return item.biz === biz && item.merchantId === merchantId;
    });
  }

  function findRelation(data, id) {
    return (data.relationships || []).find(function (item) {
      return item.id === id;
    });
  }

  function findRule(data, id) {
    return (data.rules || []).find(function (item) {
      return item.id === id;
    });
  }

  function rangesOverlap(aStart, aEnd, bStart, bEnd) {
    const aStop = aEnd || "9999-12-31";
    const bStop = bEnd || "9999-12-31";
    return aStart <= bStop && bStart <= aStop;
  }

  function dateInRange(day, start, end) {
    if (!day || !start) return false;
    if (day < start) return false;
    if (end && day > end) return false;
    return true;
  }

  function asOfDate(start, end, today) {
    const day = today || TODAY;
    if (start && day < start) return start;
    if (end && day > end) return end;
    return day;
  }

  function validateCycle(cycleType, intervalDays, cycleStart, settleDay, required) {
    if (!cycleType) return required ? "请选择结算周期" : "";
    if (cycleType === "每隔N天") {
      const n = Number(intervalDays);
      if (!intervalDays || n < 1 || n > 366) return "每隔 N 天时，间隔天数须为 1 到 366";
      if (!cycleStart) return "每隔 N 天时，起算日必填";
    }
    if (cycleType === "每月固定日") {
      const day = Number(settleDay);
      if (!settleDay || day < 1 || day > 31) return "每月固定日须为 1 到 31";
    }
    return "";
  }

  function nextRelationId(data) {
    const stamp = TODAY.replace(/-/g, "");
    const count = data.relationships.filter(function (item) {
      return item.id.indexOf("REL" + stamp) === 0;
    }).length + 1;
    return "REL" + stamp + String(count).padStart(3, "0");
  }

  function nextRuleId(data) {
    const stamp = TODAY.replace(/-/g, "");
    const count = (data.rules || []).filter(function (item) {
      return item.id.indexOf("RUL" + stamp) === 0;
    }).length + 1;
    return "RUL" + stamp + String(count).padStart(3, "0");
  }

  function conditionTypeOf(biz) {
    return biz === "广告" ? "广告账户" : "店铺";
  }

  function l3Enabled(biz) {
    return false;
  }

  function sameHang(a, b) {
    if (a.level !== b.level || a.biz !== b.biz) return false;
    if (a.level === "L1") return a.introducerId === b.introducerId;
    if (a.level === "L2") return a.relationId === b.relationId;
    return a.relationId === b.relationId && a.conditionType === b.conditionType && a.conditionValue === b.conditionValue;
  }

  function activeRules(data) {
    return (data.rules || []).filter(function (item) {
      return !item.voided;
    });
  }

  function coveringRule(data, matcher, day) {
    return activeRules(data).find(function (item) {
      return matcher(item) && item.status === "启用" && dateInRange(day, item.effectiveStart, item.effectiveEnd);
    }) || null;
  }

  function coveringAnyStatus(data, matcher, day) {
    return activeRules(data).find(function (item) {
      return matcher(item) && dateInRange(day, item.effectiveStart, item.effectiveEnd);
    }) || null;
  }

  function moneyText(value) {
    return Number(value).toFixed(2);
  }

  function ruleSummary(rule) {
    if (!rule) return "未配置";
    normalizeRule(rule);
    if (rule.calcMode === "固定" && rule.unit === "数量") return "数量固定，每单位 " + rule.unitPrice + " " + currencyText(rule);
    if (rule.calcMode === "固定" && rule.unit === "金额") return "金额固定，比例 " + rule.ratio + "%";
    if (rule.calcMode === "阶梯") {
      return (rule.unit === "金额" ? "金额阶梯" : "数量阶梯，" + currencyText(rule)) + "，" + (rule.ladderType || "超额累进") + "，" + (rule.summaryMode || "按单个被介绍人");
    }
    return "未配置";
  }

  function tierContains(unit, tier, value, index) {
    const start = Number(tier.start);
    const end = tier.end === "" || tier.end == null ? null : Number(tier.end);
    if (unit === "数量") {
      if (value < start) return false;
      return end == null || value <= end;
    }
    if (index === 0) {
      if (value < start) return false;
    } else if (value <= start) {
      return false;
    }
    return end == null || value <= end;
  }

  function findTier(unit, tiers, value) {
    for (let i = 0; i < tiers.length; i += 1) {
      if (tierContains(unit, tiers[i], value, i)) return tiers[i];
    }
    return tiers[tiers.length - 1] || null;
  }

  function overlapAmount(unit, tier, value) {
    const start = Number(tier.start);
    const end = tier.end === "" || tier.end == null ? value : Number(tier.end);
    if (unit === "数量") {
      if (value < start) return 0;
      return Math.max(0, Math.min(value, end) - start + 1);
    }
    if (value <= start) return 0;
    return Math.max(0, Math.min(value, end) - start);
  }

  function calcCommission(rule, value) {
    normalizeRule(rule);
    const amount = Number(value);
    if (!(amount > 0) && !(rule.unit === "金额" && amount === 0)) return 0;
    if (rule.calcMode === "固定") {
      return rule.unit === "数量" ? amount * Number(rule.unitPrice) : amount * Number(rule.ratio) / 100;
    }
    const tiers = rule.tiers || [];
    if (rule.ladderType === "全额累进") {
      const tier = findTier(rule.unit, tiers, amount);
      if (!tier) return 0;
      return rule.unit === "数量" ? amount * Number(tier.unitPrice) : amount * Number(tier.ratio) / 100;
    }
    return tiers.reduce(function (sum, tier) {
      const part = overlapAmount(rule.unit, tier, amount);
      return sum + (rule.unit === "数量" ? part * Number(tier.unitPrice) : part * Number(tier.ratio) / 100);
    }, 0);
  }

  function sampleValues(rule) {
    normalizeRule(rule);
    if (rule.calcMode !== "阶梯") return rule.unit === "金额" ? [10000] : [100];
    const tiers = rule.tiers || [];
    const values = [];
    if (!tiers.length) return values;
    const first = tiers[0];
    if (rule.unit === "数量") {
      values.push(first.end ? Number(first.end) : 100);
      if (tiers[1]) values.push(Number(tiers[1].start) + 3999);
    } else {
      values.push(first.end ? Number(first.end) : 10000);
      if (tiers[1]) values.push(Number(tiers[1].start) + 4000);
    }
    return values;
  }

  function ruleExampleLines(rule) {
    normalizeRule(rule);
    if (rule.calcMode === "固定") {
      if (rule.unit === "数量") {
        if (!rule.unitPrice || Number(rule.unitPrice) <= 0) return ["请先填写单价，系统会按单价给出计算例子。"];
        const qty = 100;
        const commission = calcCommission(rule, qty);
        const currency = currencyText(rule);
        return ["例：有效数量 " + qty + "，单价 " + rule.unitPrice + " " + currency + "，佣金 = " + qty + " × " + rule.unitPrice + " = " + moneyText(commission) + " " + currency + "。"];
      }
      if (!rule.ratio || Number(rule.ratio) <= 0) return ["请先填写比例，系统会按比例给出计算例子。"];
      const amount = 10000;
      const commission = calcCommission(rule, amount);
      return ["例：有效金额 " + moneyText(amount) + " 美元，比例 " + rule.ratio + "%，佣金 = " + moneyText(amount) + " × " + rule.ratio + "% = " + moneyText(commission) + " 美元。"];
    }
    const tierError = validateTiers(rule.unit, rule.tiers);
    if (tierError) return ["请先把阶梯档位填完整，系统会按当前档位给出计算例子。"];
    const currency = rule.unit === "数量" ? currencyText(rule) : "美元";
    const lines = ["当前按「" + rule.ladderType + "」计算。"];
    sampleValues(rule).forEach(function (value) {
      const commission = calcCommission(rule, value);
      if (rule.ladderType === "全额累进") {
        const tier = findTier(rule.unit, rule.tiers, value);
        if (rule.unit === "数量") {
          lines.push("例：有效数量 " + value + "，落到该档后全部按每单位 " + tier.unitPrice + " " + currency + "，佣金 = " + value + " × " + tier.unitPrice + " = " + moneyText(commission) + " " + currency + "。");
        } else {
          lines.push("例：有效金额 " + moneyText(value) + " 美元，落到该档后全部按 " + tier.ratio + "%，佣金 = " + moneyText(value) + " × " + tier.ratio + "% = " + moneyText(commission) + " 美元。");
        }
        return;
      }
      const parts = [];
      (rule.tiers || []).forEach(function (tier, index) {
        const part = overlapAmount(rule.unit, tier, value);
        if (!part) return;
        if (rule.unit === "数量") parts.push("第 " + (index + 1) + " 档 " + part + " × " + tier.unitPrice);
        else parts.push("第 " + (index + 1) + " 档 " + moneyText(part) + " × " + tier.ratio + "%");
      });
      if (rule.unit === "数量") {
        lines.push("例：有效数量 " + value + "，" + parts.join(" + ") + "，佣金 = " + moneyText(commission) + " " + currency + "。");
      } else {
        lines.push("例：有效金额 " + moneyText(value) + " 美元，" + parts.join(" + ") + "，佣金 = " + moneyText(commission) + " 美元。");
      }
    });
    return lines;
  }

  function introducerDefaultRuleText(data, introducer) {
    const day = asOfDate(introducer.rebateStart, introducer.rebateEnd);
    const enabled = coveringRule(data, function (item) {
      return item.level === "L1" && item.biz === introducer.biz && item.introducerId === introducer.merchantId;
    }, day);
    if (enabled) return ruleSummary(enabled);
    const any = coveringAnyStatus(data, function (item) {
      return item.level === "L1" && item.biz === introducer.biz && item.introducerId === introducer.merchantId;
    }, day);
    if (any && any.status === "停用") return "已停用";
    return "未配置";
  }

  function relationCurrentRuleText(data, relation) {
    const day = asOfDate(relation.rebateStart, relation.rebateEnd);
    const l2 = coveringRule(data, function (item) {
      return item.level === "L2" && item.relationId === relation.id;
    }, day);
    if (l2) return ruleSummary(l2);
    const l2Any = coveringAnyStatus(data, function (item) {
      return item.level === "L2" && item.relationId === relation.id;
    }, day);
    if (l2Any && l2Any.status === "停用") {
      const l1 = coveringRule(data, function (item) {
        return item.level === "L1" && item.biz === relation.biz && item.introducerId === relation.introducerId;
      }, day);
      return l1 ? "使用介绍人默认规则" : "未配置";
    }
    const l1 = coveringRule(data, function (item) {
      return item.level === "L1" && item.biz === relation.biz && item.introducerId === relation.introducerId;
    }, day);
    if (l1) return "使用介绍人默认规则";
    return "未配置";
  }

  function liveRank(rule) {
    if (rule.voided) return 2;
    if (rule.status === "启用" && ruleDateStatus(rule.effectiveStart, rule.effectiveEnd) === "生效中") return 0;
    return 1;
  }

  function rulesOfIntroducer(data, biz, introducerId) {
    return (data.rules || []).filter(function (item) {
      return item.level === "L1" && item.biz === biz && item.introducerId === introducerId;
    }).sort(function (a, b) {
      const live = liveRank(a) - liveRank(b);
      if (live) return live;
      return String(b.effectiveStart).localeCompare(String(a.effectiveStart));
    });
  }

  function rulesOfRelation(data, relationId) {
    return (data.rules || []).filter(function (item) {
      return (item.level === "L2" || item.level === "L3") && item.relationId === relationId;
    }).sort(function (a, b) {
      if (a.level !== b.level) return a.level.localeCompare(b.level);
      const live = liveRank(a) - liveRank(b);
      if (live) return live;
      const cond = String(a.conditionValue || "").localeCompare(String(b.conditionValue || ""));
      if (cond) return cond;
      return String(b.effectiveStart).localeCompare(String(a.effectiveStart));
    });
  }

  function validateTiers(metric, tiers) {
    if (!tiers || !tiers.length) return "阶梯至少一档";
    for (let i = 0; i < tiers.length; i += 1) {
      const tier = tiers[i];
      if (tier.start === "" || tier.start == null) return "请填写第 " + (i + 1) + " 档起始";
      if (i < tiers.length - 1 && (tier.end === "" || tier.end == null)) return "只有最后一档的结束可空";
      if (tier.end !== "" && tier.end != null && Number(tier.end) < Number(tier.start)) return "第 " + (i + 1) + " 档结束不得小于起始";
      if (metric === "数量") {
        if (!Number.isInteger(Number(tier.start)) || (tier.end !== "" && tier.end != null && !Number.isInteger(Number(tier.end)))) {
          return "数量档须为整数";
        }
        if (!tier.unitPrice || Number(tier.unitPrice) <= 0) return "请填写第 " + (i + 1) + " 档单价";
      } else {
        if (!tier.ratio || Number(tier.ratio) <= 0 || Number(tier.ratio) > 100) return "请填写第 " + (i + 1) + " 档比例";
      }
      if (i === 0) {
        if (metric === "数量" && Number(tier.start) !== 1) return "数量第一档从 1 开始";
        if (metric === "金额" && Number(tier.start) !== 0) return "金额第一档从 0 开始";
      } else {
        const prev = tiers[i - 1];
        if (metric === "数量" && Number(tier.start) !== Number(prev.end) + 1) return "数量档须首尾相接，下一档起始等于上一档结束加 1";
        if (metric === "金额" && Number(tier.start) !== Number(prev.end)) return "金额档须首尾相接，下一档起始等于上一档结束";
      }
    }
    return "";
  }

  function sameTiers(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    return a.every(function (tier, index) {
      const other = b[index];
      return String(tier.start) === String(other.start) &&
        String(tier.end || "") === String(other.end || "") &&
        String(tier.unitPrice || "") === String(other.unitPrice || "") &&
        String(tier.ratio || "") === String(other.ratio || "");
    });
  }

  function validateLadderShare(data, rule) {
    normalizeRule(rule);
    if (rule.calcMode !== "阶梯" || rule.summaryMode !== "名下合计后分摊") return "";
    const others = activeRules(data).filter(function (item) {
      normalizeRule(item);
      if (item.id === rule.id) return false;
      if (item.biz !== rule.biz || item.introducerId !== rule.introducerId) return false;
      if (item.calcMode !== "阶梯" || item.summaryMode !== "名下合计后分摊") return false;
      if (item.status !== "启用") return false;
      return item.level === "L1" || item.level === "L2";
    });
    const conflict = others.find(function (item) {
      return item.unit !== rule.unit || item.ladderType !== rule.ladderType || item.currency !== rule.currency || !sameTiers(item.tiers, rule.tiers);
    });
    if (conflict) return "名下合计后分摊须与该介绍人其他合计规则使用同一计量单位、同一币种、同一累进方式和同一套档位";
    return "";
  }

  function validateRuleContent(rule) {
    normalizeRule(rule);
    if (!rule.effectiveStart) return "请填写生效开始";
    if (rule.effectiveEnd && rule.effectiveEnd < rule.effectiveStart) return "生效结束不得早于生效开始";
    if (rule.unit !== "数量" && rule.unit !== "金额") return "请选择计量单位";
    if (rule.unit === "数量" && rule.currency !== "USD" && rule.currency !== "EUR") return "请选择币种";
    if (rule.calcMode === "固定") {
      if (rule.unit === "数量" && (!rule.unitPrice || Number(rule.unitPrice) <= 0)) return "数量固定时单价须大于 0";
      if (rule.unit === "金额" && (!rule.ratio || Number(rule.ratio) <= 0 || Number(rule.ratio) > 100)) return "金额固定时比例须大于 0 且不超过 100";
    } else if (rule.calcMode === "阶梯") {
      if (rule.ladderType !== "超额累进" && rule.ladderType !== "全额累进") return "请选择累进方式";
      if (rule.summaryMode !== "名下合计后分摊" && rule.summaryMode !== "按单个被介绍人") return "请选择汇总方式";
      const tierError = validateTiers(rule.unit, rule.tiers);
      if (tierError) return tierError;
    } else {
      return "请选择计算模式";
    }
    if (rule.level === "L3") {
      if (!rule.conditionType) return "请填写条件类型";
      if (!rule.conditionValue) return "请填写条件值";
      if (rule.conditionValue.length > 64) return "条件值超长";
    }
    return "";
  }

  function overlappingRules(data, rule, excludeId) {
    return activeRules(data).filter(function (item) {
      if (excludeId && item.id === excludeId) return false;
      if (!sameHang(item, rule)) return false;
      return rangesOverlap(rule.effectiveStart, rule.effectiveEnd, item.effectiveStart, item.effectiveEnd);
    });
  }

  function prepareSave(data, incoming, editingId) {
    const rule = clone(incoming);
    const contentError = validateRuleContent(rule);
    if (contentError) return { error: contentError };
    const shareError = validateLadderShare(data, rule);
    if (shareError) return { error: shareError };
    const overlaps = overlappingRules(data, rule, editingId);
    const truncated = [];
    for (let i = 0; i < overlaps.length; i += 1) {
      const old = overlaps[i];
      if (old.effectiveStart < rule.effectiveStart && (!old.effectiveEnd || old.effectiveEnd >= rule.effectiveStart)) {
        const nextEnd = addDays(rule.effectiveStart, -1);
        if (nextEnd < old.effectiveStart) return { error: "截断后旧规则生效期不合法，不能保存" };
        truncated.push({ id: old.id, effectiveEnd: nextEnd });
      } else {
        return { error: "与同一挂载对象的其他规则生效期重叠" };
      }
    }
    return { rule: rule, truncated: truncated };
  }

  function applySave(data, prepared, operator) {
    prepared.truncated.forEach(function (item) {
      const old = findRule(data, item.id);
      if (!old) return;
      old.effectiveEnd = item.effectiveEnd;
      old.updatedAt = nowStamp();
      old.operator = operator;
    });
    const existing = prepared.rule.id ? findRule(data, prepared.rule.id) : null;
    if (existing) {
      Object.keys(prepared.rule).forEach(function (key) {
        existing[key] = prepared.rule[key];
      });
      existing.updatedAt = nowStamp();
      existing.operator = operator;
    } else {
      prepared.rule.id = nextRuleId(data);
      prepared.rule.createdAt = nowStamp();
      prepared.rule.createdSource = "佣金";
      prepared.rule.updatedAt = "";
      prepared.rule.operator = operator;
      prepared.rule.voided = false;
      prepared.rule.usedInResult = false;
      data.rules.push(prepared.rule);
    }
    save(data);
    return prepared.rule.id || existing.id;
  }

  function relationHit(data, relation, bizDate) {
    const introducer = findIntroducer(data, relation.biz, relation.introducerId);
    if (!introducer) return { hit: false, reason: "介绍人身份不存在" };
    if (!dateInRange(bizDate, introducer.rebateStart, introducer.rebateEnd)) {
      return { hit: false, reason: "业务日期不在介绍人返佣日期内" };
    }
    if (!dateInRange(bizDate, relation.rebateStart, relation.rebateEnd)) {
      return { hit: false, reason: "业务日期不在该段关系返佣日期内" };
    }
    return { hit: true, introducer: introducer };
  }

  function trialHit(data, relation, bizDate, conditionValue) {
    const hit = relationHit(data, relation, bizDate);
    if (!hit.hit) return { relationHit: false, reason: hit.reason };
    const l3 = conditionValue ? coveringRule(data, function (item) {
      return item.level === "L3" && item.relationId === relation.id && item.conditionType === conditionTypeOf(relation.biz) && item.conditionValue === conditionValue;
    }, bizDate) : null;
    const l2 = coveringRule(data, function (item) {
      return item.level === "L2" && item.relationId === relation.id;
    }, bizDate);
    const l1 = coveringRule(data, function (item) {
      return item.level === "L1" && item.biz === relation.biz && item.introducerId === relation.introducerId;
    }, bizDate);
    let used = null;
    let level = "";
    if (l3Enabled(relation.biz) && l3) {
      used = l3;
      level = "L3";
    } else if (l2) {
      used = l2;
      level = "L2";
    } else if (l1) {
      used = l1;
      level = "L1";
    }
    return {
      relationHit: true,
      l3Configured: l3,
      l3Enabled: l3Enabled(relation.biz),
      used: used,
      level: level,
      summary: used ? ruleSummary(used) : "没有可用规则，不算佣金"
    };
  }

  global.CommissionStore = {
    TODAY: TODAY,
    createdDate: createdDate,
    nowStamp: nowStamp,
    addDays: addDays,
    MERCHANTS: MERCHANTS,
    load: load,
    save: save,
    merchantExists: merchantExists,
    merchantName: merchantName,
    rebateDateStatus: rebateDateStatus,
    ruleDateStatus: ruleDateStatus,
    cycleText: cycleText,
    findIntroducer: findIntroducer,
    findRelation: findRelation,
    findRule: findRule,
    rangesOverlap: rangesOverlap,
    dateInRange: dateInRange,
    asOfDate: asOfDate,
    validateCycle: validateCycle,
    nextRelationId: nextRelationId,
    nextRuleId: nextRuleId,
    conditionTypeOf: conditionTypeOf,
    l3Enabled: l3Enabled,
    ruleSummary: ruleSummary,
    ruleExampleLines: ruleExampleLines,
    normalizeRule: normalizeRule,
    introducerDefaultRuleText: introducerDefaultRuleText,
    relationCurrentRuleText: relationCurrentRuleText,
    rulesOfIntroducer: rulesOfIntroducer,
    rulesOfRelation: rulesOfRelation,
    validateRuleContent: validateRuleContent,
    prepareSave: prepareSave,
    applySave: applySave,
    trialHit: trialHit
  };
})(window);
