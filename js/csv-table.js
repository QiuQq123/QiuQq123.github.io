document.addEventListener("DOMContentLoaded", function () {
  function parseCSV(text) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          row.push(field);
          field = "";
        } else if (ch === "\n" || ch === "\r") {
          if (ch === "\r" && next === "\n") i++;
          row.push(field);
          field = "";
          if (row.some((c) => c.trim() !== "")) rows.push(row);
          row = [];
        } else {
          field += ch;
        }
      }
    }
    if (field !== "" || row.length) {
      row.push(field);
      if (row.some((c) => c.trim() !== "")) rows.push(row);
    }
    return rows;
  }

  function renderTable(container, csvText) {
    const rows = parseCSV(csvText);
    if (!rows.length) return;

    const header = rows[0];
    const body = rows.slice(1);

    const wrap = document.createElement("div");
    wrap.className = "csv-table-block";

    const searchBox = document.createElement("div");
    searchBox.className = "csv-table-search";
    searchBox.innerHTML =
      '<input type="text" placeholder="搜索表格内容..." />' +
      '<span class="csv-table-count"></span>';

    const scroll = document.createElement("div");
    scroll.className = "csv-table-scroll";

    const table = document.createElement("table");
    table.className = "csv-table";

    const thead = document.createElement("thead");
    const trHead = document.createElement("tr");
    header.forEach(function (h) {
      const th = document.createElement("th");
      th.textContent = h.trim();
      trHead.appendChild(th);
    });
    thead.appendChild(trHead);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    body.forEach(function (r) {
      const tr = document.createElement("tr");
      header.forEach(function (_, idx) {
        const td = document.createElement("td");
        td.textContent = (r[idx] || "").trim();
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);

    scroll.appendChild(table);
    wrap.appendChild(searchBox);
    wrap.appendChild(scroll);
    container.appendChild(wrap);

    const input = searchBox.querySelector("input");
    const count = searchBox.querySelector(".csv-table-count");
    const trs = tbody.querySelectorAll("tr");
    const total = trs.length;
    count.textContent = "共 " + total + " 行";

    input.addEventListener("input", function () {
      const kw = this.value.trim().toLowerCase();
      let visible = 0;
      trs.forEach(function (tr) {
        const txt = tr.textContent.toLowerCase();
        if (!kw || txt.includes(kw)) {
          tr.style.display = "";
          visible++;
        } else {
          tr.style.display = "none";
        }
      });
      count.textContent = kw
        ? "匹配 " + visible + " / " + total + " 行"
        : "共 " + total + " 行";
    });
  }

  document.querySelectorAll("[data-csv]").forEach(function (el) {
    const url = el.getAttribute("data-csv");
    el.innerHTML = '<div class="csv-loading">正在加载表格...</div>';
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("加载失败");
        return res.text();
      })
      .then((text) => {
        el.innerHTML = "";
        renderTable(el, text);
      })
      .catch((err) => {
        el.innerHTML =
          '<div class="csv-error">表格加载失败，请检查路径：' + url + "</div>";
      });
  });
});
