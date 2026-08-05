/* ============================================================
   轻量 Markdown 渲染器（浏览器 / Node 通用）
  支持：标题、段落、粗体、斜体、行内代码、围栏代码块、
        无序/有序列表、引用、分隔线、表格、链接、图片
   原始 HTML 会被转义，仅输出受控标签
   ============================================================ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Markdown = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function safeUrl(u) {
    return /^(https?:|mailto:|#|\/|\.\/|\.\.\/)/i.test(u);
  }

  function inline(text) {
    text = escapeHtml(text);
    var codes = [];
    text = text.replace(/`([^`\n]+)`/g, function (m, c) {
      codes.push(c);
      return "\u0000" + (codes.length - 1) + "\u0000";
    });
    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
    text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (m, alt, src) {
      return safeUrl(src) ? '<img src="' + src + '" alt="' + alt + '">' : alt;
    });
    text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, label, url) {
      return safeUrl(url) ? '<a href="' + url + '">' + label + "</a>" : label;
    });
    text = text.replace(/\u0000(\d+)\u0000/g, function (m, i) {
      return "<code>" + codes[+i] + "</code>";
    });
    return text;
  }

  function splitRow(line) {
    return line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map(function (c) {
        return inline(c.trim());
      });
  }

  function render(src) {
    var lines = String(src || "").replace(/\r\n?/g, "\n").split("\n");
    var html = [];
    var i = 0;
    var n = lines.length;

    while (i < n) {
      var line = lines[i];

      // 围栏代码块
      var fm = line.match(/^```([\w+-]*)\s*$/);
      if (fm) {
        var buf = [];
        i++;
        while (i < n && !/^```\s*$/.test(lines[i])) {
          buf.push(lines[i]);
          i++;
        }
        i++;
        html.push(
          '<pre><code class="language-' +
            (fm[1] || "") +
            '">' +
            escapeHtml(buf.join("\n")) +
            "</code></pre>"
        );
        continue;
      }

      // 标题
      var hm = line.match(/^(#{1,6})\s+(.*)$/);
      if (hm) {
        var lvl = hm[1].length;
        html.push("<h" + lvl + ">" + inline(hm[2]) + "</h" + lvl + ">");
        i++;
        continue;
      }

      // 分隔线
      if (/^\s*([-*_])\1{2,}\s*$/.test(line) && line.trim().length >= 3) {
        html.push("<hr>");
        i++;
        continue;
      }

      // 表格：| 表头 | 分隔行 | 数据行 |
      if (
        /^\s*\|.*\|\s*$/.test(line) &&
        i + 1 < n &&
        /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])
      ) {
        var head = splitRow(line);
        var trows = [];
        i += 2;
        while (i < n && /^\s*\|.*\|\s*$/.test(lines[i])) {
          trows.push(splitRow(lines[i]));
          i++;
        }
        html.push(
          "<table><thead><tr>" +
            head
              .map(function (c) {
                return "<th>" + c + "</th>";
              })
              .join("") +
            "</tr></thead><tbody>" +
            trows
              .map(function (r) {
                return (
                  "<tr>" +
                  r
                    .map(function (c) {
                      return "<td>" + c + "</td>";
                    })
                    .join("") +
                  "</tr>"
                );
              })
              .join("") +
            "</tbody></table>"
        );
        continue;
      }

      // 引用
      if (/^\s*>\s?/.test(line)) {
        var q = [];
        while (i < n && /^\s*>\s?/.test(lines[i])) {
          q.push(lines[i].replace(/^\s*>\s?/, ""));
          i++;
        }
        html.push("<blockquote>" + render(q.join("\n")) + "</blockquote>");
        continue;
      }

      // 无序列表
      if (/^\s*[-*+]\s+/.test(line)) {
        var items = [];
        while (i < n && /^\s*[-*+]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*+]\s+/, ""));
          i++;
        }
        html.push(
          "<ul>" +
            items
              .map(function (t) {
                return "<li>" + inline(t) + "</li>";
              })
              .join("") +
            "</ul>"
        );
        continue;
      }

      // 有序列表
      var om = line.match(/^\s*\d+[.)]\s+(.*)$/);
      if (om) {
        var oitems = [];
        while (i < n) {
          var m2 = lines[i].match(/^\s*\d+[.)]\s+(.*)$/);
          if (!m2) break;
          oitems.push(m2[1]);
          i++;
        }
        html.push(
          "<ol>" +
            oitems
              .map(function (t) {
                return "<li>" + inline(t) + "</li>";
              })
              .join("") +
            "</ol>"
        );
        continue;
      }

      // 段落
      var para = [];
      while (
        i < n &&
        lines[i].trim() !== "" &&
        !/^(#{1,6}\s|```|>\s?|[-*+]\s|\d+[.)]\s)/.test(lines[i]) &&
        !/^\s*([-*_])\1{2,}\s*$/.test(lines[i])
      ) {
        para.push(lines[i]);
        i++;
      }
      if (para.length) {
        html.push("<p>" + inline(para.join(" ")) + "</p>");
        continue;
      }

      i++;
    }

    return html.join("\n");
  }

  return { render: render };
});
