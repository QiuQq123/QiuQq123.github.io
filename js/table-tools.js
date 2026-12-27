document.addEventListener("DOMContentLoaded", function () {
  const container = document.querySelector("#article-container");
  if (!container) return;

  const tables = container.querySelectorAll("table");
  tables.forEach(function (table) {
    if (table.dataset.enhanced === "1") return;
    table.dataset.enhanced = "1";

    // 创建滚动容器
    const wrap = document.createElement("div");
    wrap.className = "table-scroll-wrap";
    table.parentNode.insertBefore(wrap, table);
    wrap.appendChild(table);

    // 创建搜索框
    const searchBox = document.createElement("div");
    searchBox.className = "table-search-box";
    searchBox.innerHTML =
      '<input type="text" placeholder="搜索表格内容..." />' +
      '<span class="table-search-count"></span>';
    wrap.parentNode.insertBefore(searchBox, wrap);

    const input = searchBox.querySelector("input");
    const count = searchBox.querySelector(".table-search-count");

    const rows = table.querySelectorAll("tbody tr");
    const total = rows.length;
    count.textContent = "共 " + total + " 行";

    input.addEventListener("input", function () {
      const keyword = this.value.trim().toLowerCase();
      let visible = 0;

      rows.forEach(function (row) {
        const text = row.textContent.toLowerCase();
        if (!keyword || text.includes(keyword)) {
          row.classList.remove("table-row-hidden");
          visible++;
        } else {
          row.classList.add("table-row-hidden");
        }
      });

      count.textContent = keyword
        ? "匹配 " + visible + " / " + total + " 行"
        : "共 " + total + " 行";
    });
  });
});