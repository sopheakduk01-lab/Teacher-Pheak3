(function () {
  if (typeof window === "undefined") return;

  var MM_TO_PT = 72 / 25.4;
  var MM_TO_PX = 96 / 25.4; // ~3.7795 px/mm

  function getPaperDims(paperSize, orientation) {
    var ps = String(paperSize || "A4").toUpperCase();
    var wMm = 210;
    var hMm = 297;
    if (ps === "A5") {
      wMm = 148;
      hMm = 210;
    } else if (ps === "A3") {
      wMm = 297;
      hMm = 420;
    }
    var isLand = String(orientation || "portrait").toLowerCase() === "landscape";
    if (isLand) {
      var tmp = wMm;
      wMm = hMm;
      hMm = tmp;
    }
    return {
      paperSize: ps,
      orientation: isLand ? "landscape" : "portrait",
      wMm: wMm,
      hMm: hMm,
      wPt: Number((wMm * MM_TO_PT).toFixed(2)),
      hPt: Number((hMm * MM_TO_PT).toFixed(2)),
      wPx: Math.round(wMm * MM_TO_PX),
      hPx: Math.round(hMm * MM_TO_PX)
    };
  }

  function ensureHtml2Canvas() {
    if (typeof window.html2canvas === "function") {
      return Promise.resolve(window.html2canvas);
    }
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[src*="html2canvas"]');
      if (existing) {
        var tries = 0;
        var poll = setInterval(function () {
          tries++;
          if (typeof window.html2canvas === "function") {
            clearInterval(poll);
            resolve(window.html2canvas);
          } else if (tries > 100) {
            clearInterval(poll);
            reject(new Error("html2canvas load timeout"));
          }
        }, 80);
        return;
      }
      var sc = document.createElement("script");
      sc.src = "/html2canvas.min.js";
      sc.async = true;
      sc.onload = function () {
        if (typeof window.html2canvas === "function") {
          resolve(window.html2canvas);
        } else {
          reject(new Error("html2canvas unavailable after load"));
        }
      };
      sc.onerror = function () {
        reject(new Error("Failed to load html2canvas.min.js"));
      };
      document.head.appendChild(sc);
    });
  }

  function sanitizeHtmlForCapture(htmlStr) {
    // Remove inline auto-print scripts so offscreen capture iframe never pops print dialog
    return String(htmlStr || "").replace(
      /<script\b[^>]*>[\s\S]*?window\.print\s*\([\s\S]*?<\/script>/gi,
      ""
    );
  }

  function waitImagesAndFonts(doc) {
    var fontPromise = Promise.resolve();
    try {
      if (doc.fonts && doc.fonts.ready) {
        fontPromise = Promise.race([
          doc.fonts.ready,
          new Promise(function (r) { setTimeout(r, 2200); })
        ]);
      }
    } catch (_) {}

    var imgs = Array.prototype.slice.call(doc.querySelectorAll("img"));
    var imgPromise = Promise.all(
      imgs.map(function (img) {
        if (img.complete) return Promise.resolve();
        return new Promise(function (resolve) {
          var done = false;
          var fin = function () {
            if (done) return;
            done = true;
            resolve();
          };
          img.addEventListener("load", fin, { once: true });
          img.addEventListener("error", fin, { once: true });
          setTimeout(fin, 2000);
        });
      })
    );

    return Promise.all([fontPromise, imgPromise]).then(function () {
      return new Promise(function (r) { setTimeout(r, 150); });
    });
  }

  function findCleanCutY(canvas, targetY, minY, maxY) {
    try {
      var w = canvas.width;
      var lo = Math.max(minY, Math.floor(targetY - 90));
      var hi = Math.min(maxY, Math.ceil(targetY + 35));
      if (hi <= lo) return Math.floor(targetY);
      var ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return Math.floor(targetY);
      var bandH = hi - lo;
      var imgData = ctx.getImageData(0, lo, w, bandH).data;
      var bestY = Math.floor(targetY);
      var bestDark = Infinity;
      // Search backward from targetY first to prefer earlier clean whitespace
      for (var y = Math.floor(targetY); y >= lo; y--) {
        var rowIdx = (y - lo) * w * 4;
        var darkCount = 0;
        for (var x = 0; x < w; x += 4) {
          var p = rowIdx + x * 4;
          var r = imgData[p];
          var g = imgData[p + 1];
          var b = imgData[p + 2];
          if (r < 238 || g < 238 || b < 238) {
            darkCount++;
            if (darkCount >= bestDark) break;
          }
        }
        if (darkCount === 0) return y;
        if (darkCount < bestDark) {
          bestDark = darkCount;
          bestY = y;
        }
      }
      return bestY;
    } catch (_) {
      return Math.floor(targetY);
    }
  }

  function base64ToUint8(b64) {
    var bin = atob(b64);
    var len = bin.length;
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  function canvasToJpegEntry(canvas, pageWpt, pageHpt, marginPt) {
    var dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    var b64 = dataUrl.split(",")[1];
    return {
      bytes: base64ToUint8(b64),
      imgW: canvas.width,
      imgH: canvas.height,
      pageWpt: pageWpt,
      pageHpt: pageHpt,
      marginPt: marginPt || 0
    };
  }

  function buildPdfFromJpegPages(pages) {
    var enc = new TextEncoder();
    var chunks = [];
    var byteLen = 0;
    var offsets = [0]; // 1-based objects

    function pushStr(str) {
      var u8 = enc.encode(str);
      chunks.push(u8);
      byteLen += u8.length;
    }
    function pushBytes(u8) {
      chunks.push(u8);
      byteLen += u8.length;
    }

    pushStr("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");

    // 1: Catalog, 2: Pages
    var n = pages.length;
    var pageObjIds = [];
    for (var i = 0; i < n; i++) {
      pageObjIds.push(3 + i * 3);
    }

    // Object 1: Catalog
    offsets[1] = byteLen;
    pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

    // Object 2: Pages
    offsets[2] = byteLen;
    pushStr(
      "2 0 obj\n<< /Type /Pages /Kids [" +
        pageObjIds.map(function (id) { return id + " 0 R"; }).join(" ") +
        "] /Count " + n + " >>\nendobj\n"
    );

    for (var p = 0; p < n; p++) {
      var pg = pages[p];
      var pageId = 3 + p * 3;
      var imgId = pageId + 1;
      var contentId = pageId + 2;

      var pw = pg.pageWpt;
      var ph = pg.pageHpt;
      var pad = pg.marginPt || 0;
      var availW = Math.max(10, pw - pad * 2);
      var availH = Math.max(10, ph - pad * 2);
      var ratio = Math.min(availW / pg.imgW, availH / pg.imgH);
      var drawW = (pg.imgW * ratio).toFixed(2);
      var drawH = (pg.imgH * ratio).toFixed(2);
      var dx = ((pw - pg.imgW * ratio) / 2).toFixed(2);
      var dy = (ph - pad - pg.imgH * ratio).toFixed(2);
      if (Number(dy) < 0) {
        dy = ((ph - pg.imgH * ratio) / 2).toFixed(2);
      }

      var streamStr = "q\n" + drawW + " 0 0 " + drawH + " " + dx + " " + dy + " cm\n/Im" + p + " Do\nQ\n";

      // Page Object
      offsets[pageId] = byteLen;
      pushStr(
        pageId +
          " 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " +
          pw.toFixed(2) + " " + ph.toFixed(2) +
          "] /Resources << /XObject << /Im" + p + " " + imgId + " 0 R >> >> /Contents " +
          contentId + " 0 R >>\nendobj\n"
      );

      // Image XObject
      offsets[imgId] = byteLen;
      pushStr(
        imgId +
          " 0 obj\n<< /Type /XObject /Subtype /Image /Width " +
          pg.imgW + " /Height " + pg.imgH +
          " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " +
          pg.bytes.length + " >>\nstream\n"
      );
      pushBytes(pg.bytes);
      pushStr("\nendstream\nendobj\n");

      // Content Stream
      offsets[contentId] = byteLen;
      pushStr(
        contentId +
          " 0 obj\n<< /Length " + enc.encode(streamStr).length + " >>\nstream\n" +
          streamStr +
          "endstream\nendobj\n"
      );
    }

    var totalObjs = 2 + n * 3;
    var xrefPos = byteLen;
    pushStr("xref\n0 " + (totalObjs + 1) + "\n0000000000 65535 f \n");
    for (var k = 1; k <= totalObjs; k++) {
      var offStr = String(offsets[k]).padStart(10, "0");
      pushStr(offStr + " 00000 n \n");
    }
    pushStr(
      "trailer\n<< /Size " + (totalObjs + 1) + " /Root 1 0 R >>\nstartxref\n" +
        xrefPos + "\n%%EOF"
    );

    var out = new Uint8Array(byteLen);
    var pos = 0;
    for (var c = 0; c < chunks.length; c++) {
      out.set(chunks[c], pos);
      pos += chunks[c].length;
    }
    return out;
  }

  function sanitizeFilename(name) {
    return (
      String(name || "MoEYS_Document")
        .replace(/[\\/:*?"<>|]+/g, "_")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 110) || "MoEYS_Document"
    );
  }

  function triggerBlobDownload(bytes, filename) {
    var blob = new Blob([bytes], { type: "application/pdf" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = sanitizeFilename(filename) + ".pdf";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { a.remove(); } catch (_) {}
      try { URL.revokeObjectURL(url); } catch (_) {}
    }, 4000);
  }

  function cleanupFrame(iframe) {
    if (iframe && iframe.parentNode) {
      try { iframe.parentNode.removeChild(iframe); } catch (_) {}
    }
  }

  async function downloadPdfFromHtml(htmlString, options) {
    var opts = options || {};
    var dims = getPaperDims(opts.paperSize, opts.orientation);
    var h2c = await ensureHtml2Canvas();

    var iframe = document.createElement("iframe");
    iframe.setAttribute("aria-hidden", "true");
    iframe.style.cssText =
      "position:fixed;left:-16000px;top:0;width:" +
      dims.wPx +
      "px;height:" +
      dims.hPx +
      "px;border:none;background:#ffffff;opacity:1;pointer-events:none;z-index:-1;";
    document.body.appendChild(iframe);

    try {
      var idoc = (iframe.contentWindow && iframe.contentWindow.document) || iframe.contentDocument;
      if (!idoc) throw new Error("Unable to access capture iframe document");

      var cleanHtml = sanitizeHtmlForCapture(htmlString);
      idoc.open();
      idoc.write(cleanHtml);
      idoc.close();

      await waitImagesAndFonts(idoc);

      try {
        if (iframe.contentWindow && typeof iframe.contentWindow.__fitOiOnePage === "function") {
          iframe.contentWindow.__fitOiOnePage();
        }
      } catch (_) {}

      // Apply clean body padding so margins look crisp inside PDF (since @page margin only applies to print media)
      var padMap = {
        tight: { x: 18, y: 14 },
        normal: { x: 28, y: 22 },
        wide: { x: 40, y: 32 }
      };
      var pad = padMap[opts.marginSize] || padMap.normal;
      var hasCoverEl = !!idoc.querySelector('[style*="page-break-after:always"], [style*="page-break-after: always"]');
      var bodyStylePad = hasCoverEl ? "0px" : pad.y + "px " + pad.x + "px";

      var captureCss = idoc.createElement("style");
      captureCss.textContent =
        "html,body{background:#ffffff !important;margin:0 !important;padding:" +
        bodyStylePad +
        " !important;width:" +
        dims.wPx +
        "px !important;min-height:" +
        dims.hPx +
        "px !important;height:auto !important;max-height:none !important;overflow:visible !important;}" +
        "*{letter-spacing:normal !important;}" +
        (hasCoverEl ? ".pdf-main-content > div:not(:first-child), body > div:not(:first-child){padding-left:" + pad.x + "px;padding-right:" + pad.x + "px;}" : "");
      if (idoc.head) idoc.head.appendChild(captureCss);

      await new Promise(function (r) { setTimeout(r, 80); });

      var pageEntries = [];
      var scale = opts.scale || 2;
      var bookletPages = Array.prototype.slice.call(idoc.querySelectorAll(".committee-pdf-page"));

      if (bookletPages.length > 0) {
        for (var bp = 0; bp < bookletPages.length; bp++) {
          var bpEl = bookletPages[bp];
          var bpCanvas = await h2c(bpEl, {
            scale: scale,
            useCORS: true,
            allowTaint: false,
            backgroundColor: "#ffffff",
            width: Math.max(dims.wPx - pad.x * 2, bpEl.scrollWidth),
            windowWidth: dims.wPx,
            logging: false
          });
          pageEntries.push(canvasToJpegEntry(bpCanvas, dims.wPt, dims.hPt, 14));
        }
      } else {
        var totalH = Math.max(dims.hPx, idoc.body.scrollHeight, idoc.documentElement.scrollHeight);
        var fullCanvas = await h2c(idoc.body, {
          scale: scale,
          useCORS: true,
          allowTaint: false,
          backgroundColor: "#ffffff",
          width: dims.wPx,
          height: totalH,
          windowWidth: dims.wPx,
          windowHeight: totalH,
          logging: false
        });

        var isOnePage = Boolean(opts.onePage) || fullCanvas.height <= dims.hPx * scale * 1.16;
        if (isOnePage) {
          pageEntries.push(canvasToJpegEntry(fullCanvas, dims.wPt, dims.hPt, 6));
        } else {
          // Multi-page smart slicing (respecting book cover page-break if present)
          var coverEl = idoc.querySelector('[style*="page-break-after:always"], [style*="page-break-after: always"]');
          var startY = 0;
          if (coverEl) {
            var cRect = coverEl.getBoundingClientRect();
            var cBottom = Math.round((cRect.bottom + (idoc.defaultView ? idoc.defaultView.scrollY : 0)) * scale);
            if (cBottom > 120 && cBottom < fullCanvas.height - 60) {
              var covCanvas = document.createElement("canvas");
              covCanvas.width = fullCanvas.width;
              covCanvas.height = cBottom;
              covCanvas.getContext("2d").drawImage(fullCanvas, 0, 0, fullCanvas.width, cBottom, 0, 0, fullCanvas.width, cBottom);
              pageEntries.push(canvasToJpegEntry(covCanvas, dims.wPt, dims.hPt, 8));
              startY = cBottom;
            }
          }

          var sliceH = Math.round(dims.hPx * scale);
          var y = startY;
          while (y < fullCanvas.height - 20) {
            var remaining = fullCanvas.height - y;
            var endY;
            if (remaining <= sliceH * 1.04) {
              endY = fullCanvas.height;
            } else {
              endY = findCleanCutY(fullCanvas, y + sliceH, y + Math.floor(sliceH * 0.68), Math.min(fullCanvas.height, y + sliceH + 20));
              if (endY <= y + 120) endY = Math.min(fullCanvas.height, y + sliceH);
            }
            var segH = endY - y;
            var sliceCanvas = document.createElement("canvas");
            sliceCanvas.width = fullCanvas.width;
            sliceCanvas.height = segH;
            var sctx = sliceCanvas.getContext("2d");
            sctx.fillStyle = "#ffffff";
            sctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
            sctx.drawImage(fullCanvas, 0, y, fullCanvas.width, segH, 0, 0, fullCanvas.width, segH);
            pageEntries.push(canvasToJpegEntry(sliceCanvas, dims.wPt, dims.hPt, 12));
            y = endY;
          }
        }
      }

      if (pageEntries.length === 0) {
        throw new Error("No rendered PDF pages");
      }

      var pdfBytes = buildPdfFromJpegPages(pageEntries);
      triggerBlobDownload(pdfBytes, opts.filename || "MoEYS_Document");
      return { success: true, pages: pageEntries.length };
    } finally {
      cleanupFrame(iframe);
    }
  }

  function printHtmlClean(htmlString, options) {
    var opts = options || {};
    var dims = getPaperDims(opts.paperSize, opts.orientation);

    var iframe = document.getElementById("pdf-print-hidden-iframe");
    if (!iframe) {
      iframe = document.createElement("iframe");
      iframe.id = "pdf-print-hidden-iframe";
      document.body.appendChild(iframe);
    }
    // Give the iframe real page dimensions offscreen so landscape/responsive layouts never collapse to 1px
    iframe.style.cssText =
      "position:fixed;left:-16000px;top:0;width:" +
      dims.wPx +
      "px;height:" +
      dims.hPx +
      "px;border:none;opacity:1;pointer-events:none;z-index:-1;";

    var idoc = (iframe.contentWindow && iframe.contentWindow.document) || iframe.contentDocument;
    if (!idoc) return false;

    idoc.open();
    idoc.write(sanitizeHtmlForCapture(htmlString));
    idoc.close();

    var printed = false;
    var fire = function () {
      if (printed) return;
      printed = true;
      try {
        if (iframe.contentWindow && typeof iframe.contentWindow.__fitOiOnePage === "function") {
          iframe.contentWindow.__fitOiOnePage();
        }
      } catch (_) {}
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch (_) {}
    };

    try {
      if (idoc.fonts && idoc.fonts.ready) {
        Promise.race([
          idoc.fonts.ready,
          new Promise(function (r) { setTimeout(r, 900); })
        ]).then(function () {
          setTimeout(fire, 150);
        });
      } else {
        setTimeout(fire, 550);
      }
    } catch (_) {
      setTimeout(fire, 550);
    }
    setTimeout(fire, 1250);
    return true;
  }

  window.__khmPdfExport = {
    downloadPdfFromHtml: downloadPdfFromHtml,
    printHtmlClean: printHtmlClean,
    buildPdfFromJpegPages: buildPdfFromJpegPages,
    getPaperDims: getPaperDims
  };
  window.__khmDownloadPdfFromHtml = downloadPdfFromHtml;
  window.__khmPrintHtml = printHtmlClean;
})();
