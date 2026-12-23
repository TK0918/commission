(function (global) {
  const STORAGE_KEY = "commission-relation-prototype-v1";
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
      { biz: "代发", merchantId: "10001", name: "启航培训", status: "启用", rebateStart: "2026-01-03", rebateEnd: "2026-07-02", cycleType: "自然月", intervalDays: "", cycleStart: "", settleDay: "" },
      { biz: "代发", merchantId: "10076", name: "林夏渠道", status: "启用", rebateStart: "2026-10-20", rebateEnd: "", cycleType: "每隔N天", intervalDays: "10", cycleStart: "2026-10-20", settleDay: "" },
      { biz: "代发", merchantId: "10088", name: "旧介绍人", status: "停用", rebateStart: "2026-03-01", rebateEnd: "2026-08-31", cycleType: "自然月", intervalDays: "", cycleStart: "", settleDay: "" },
      { biz: "广告", merchantId: "10001", name: "启航培训", status: "启用", rebateStart: "2026-01-01", rebateEnd: "", cycleType: "自然季度", intervalDays: "", cycleStart: "", settleDay: "" }
    ],
    relationships: [
      { id: "REL20260103001", biz: "代发", introducerId: "10001", introducerName: "启航培训", refereeId: "10002", refereeName: "青禾电商", status: "启用", rebateStart: "2026-01-03", rebateEnd: "2026-03-31", cycleType: "", intervalDays: "", cycleStart: "", settleDay: "", hasRule: true },
      { id: "REL20260401001", biz: "代发", introducerId: "10001", introducerName: "启航培训", refereeId: "10002", refereeName: "青禾电商", status: "启用", rebateStart: "2026-04-01", rebateEnd: "2026-06-30", cycleType: "", intervalDays: "", cycleStart: "", settleDay: "", hasRule: false },
      { id: "REL20261020001", biz: "代发", introducerId: "10076", introducerName: "林夏渠道", refereeId: "10003", refereeName: "北岛贸易", status: "启用", rebateStart: "2026-10-20", rebateEnd: "", cycleType: "自然月", intervalDays: "", cycleStart: "", settleDay: "", hasRule: true },
      { id: "REL20260301001", biz: "代发", introducerId: "10088", introducerName: "旧介绍人", refereeId: "10120", refereeName: "南湾商贸", status: "停用", rebateStart: "2026-03-01", rebateEnd: "2026-08-31", cycleType: "", intervalDays: "", cycleStart: "", settleDay: "", hasRule: true },
      { id: "REL20260101001", biz: "广告", introducerId: "10001", introducerName: "启航培训", refereeId: "10002", refereeName: "青禾电商", status: "启用", rebateStart: "2026-01-01", rebateEnd: "", cycleType: "", intervalDays: "", cycleStart: "", settleDay: "", hasRule: false }
    ]
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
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

  function rangesOverlap(aStart, aEnd, bStart, bEnd) {
    const aStop = aEnd || "9999-12-31";
    const bStop = bEnd || "9999-12-31";
    return aStart <= bStop && bStart <= aStop;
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

  global.CommissionStore = {
    TODAY: TODAY,
    MERCHANTS: MERCHANTS,
    load: load,
    save: save,
    merchantExists: merchantExists,
    merchantName: merchantName,
    rebateDateStatus: rebateDateStatus,
    cycleText: cycleText,
    findIntroducer: findIntroducer,
    rangesOverlap: rangesOverlap,
    validateCycle: validateCycle,
    nextRelationId: nextRelationId
  };
})(window);
