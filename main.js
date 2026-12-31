/* Generated from src/main.ts. See the repository for source. */
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/color-classifier/color-classifier.js
var require_color_classifier = __commonJS({
  "node_modules/color-classifier/color-classifier.js"(exports, module2) {
    (function(global, factory) {
      typeof exports === "object" && typeof module2 !== "undefined" ? module2.exports = factory() : typeof define === "function" && define.amd ? define(factory) : global.ColorClassifier = factory();
    })(exports, function() {
      "use strict";
      var babelHelpers = {};
      babelHelpers.typeof = typeof Symbol === "function" && typeof Symbol.iterator === "symbol" ? function(obj) {
        return typeof obj;
      } : function(obj) {
        return obj && typeof Symbol === "function" && obj.constructor === Symbol ? "symbol" : typeof obj;
      };
      babelHelpers.classCallCheck = function(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      };
      babelHelpers.createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      babelHelpers.defineProperty = function(obj, key, value) {
        if (key in obj) {
          Object.defineProperty(obj, key, {
            value,
            enumerable: true,
            configurable: true,
            writable: true
          });
        } else {
          obj[key] = value;
        }
        return obj;
      };
      babelHelpers.slicedToArray = /* @__PURE__ */ (function() {
        function sliceIterator(arr, i) {
          var _arr = [];
          var _n = true;
          var _d = false;
          var _e = void 0;
          try {
            for (var _i = arr[Symbol.iterator](), _s; !(_n = (_s = _i.next()).done); _n = true) {
              _arr.push(_s.value);
              if (i && _arr.length === i) break;
            }
          } catch (err) {
            _d = true;
            _e = err;
          } finally {
            try {
              if (!_n && _i["return"]) _i["return"]();
            } finally {
              if (_d) throw _e;
            }
          }
          return _arr;
        }
        return function(arr, i) {
          if (Array.isArray(arr)) {
            return arr;
          } else if (Symbol.iterator in Object(arr)) {
            return sliceIterator(arr, i);
          } else {
            throw new TypeError("Invalid attempt to destructure non-iterable instance");
          }
        };
      })();
      babelHelpers.toConsumableArray = function(arr) {
        if (Array.isArray(arr)) {
          for (var i = 0, arr2 = Array(arr.length); i < arr.length; i++) arr2[i] = arr[i];
          return arr2;
        } else {
          return Array.from(arr);
        }
      };
      babelHelpers;
      function minBy(array, key) {
        var sortedArray = [].concat(babelHelpers.toConsumableArray(array));
        sortedArray.sort(function(a, b) {
          if (a[key] < b[key]) return -1;
          if (a[key] > b[key]) return 1;
          return 0;
        });
        return sortedArray.shift();
      }
      var HEX_SHORT = /^#([a-fA-F0-9]{3})$/;
      var HEX = /^#([a-fA-F0-9]{6})$/;
      function roundColors(obj, round) {
        if (!round) return obj;
        var o = {};
        for (var k in obj) {
          o[k] = Math.round(obj[k]);
        }
        return o;
      }
      function hasProp(obj, key) {
        return obj.hasOwnProperty(key);
      }
      function isRgb(obj) {
        return hasProp(obj, "r") && hasProp(obj, "g") && hasProp(obj, "b");
      }
      var Color = (function() {
        babelHelpers.createClass(Color2, null, [{
          key: "normalizeHex",
          value: function normalizeHex(hex) {
            if (HEX.test(hex)) {
              return hex;
            } else if (HEX_SHORT.test(hex)) {
              var r = hex.slice(1, 2);
              var g = hex.slice(2, 3);
              var b = hex.slice(3, 4);
              return "#" + (r + r) + (g + g) + (b + b);
            }
            return null;
          }
        }, {
          key: "hexToRgb",
          value: function hexToRgb(hex) {
            var normalizedHex = this.normalizeHex(hex);
            if (normalizedHex == null) {
              return null;
            }
            var m = normalizedHex.match(HEX);
            var i = parseInt(m[1], 16);
            var r = i >> 16 & 255;
            var g = i >> 8 & 255;
            var b = i & 255;
            return { r, g, b };
          }
        }, {
          key: "rgbToHex",
          value: function rgbToHex(rgb) {
            var r = rgb.r;
            var g = rgb.g;
            var b = rgb.b;
            var i = ((Math.round(r) & 255) << 16) + ((Math.round(g) & 255) << 8) + (Math.round(b) & 255);
            var s = i.toString(16).toLowerCase();
            return "#" + ("000000".substring(s.length) + s);
          }
        }, {
          key: "rgbToHsv",
          value: function rgbToHsv(rgb) {
            var round = arguments.length <= 1 || arguments[1] === void 0 ? true : arguments[1];
            var r = rgb.r;
            var g = rgb.g;
            var b = rgb.b;
            var min2 = Math.min(r, g, b);
            var max = Math.max(r, g, b);
            var delta = max - min2;
            var hsv = {};
            if (max === 0) {
              hsv.s = 0;
            } else {
              hsv.s = delta / max * 1e3 / 10;
            }
            if (max === min2) {
              hsv.h = 0;
            } else if (r === max) {
              hsv.h = (g - b) / delta;
            } else if (g === max) {
              hsv.h = 2 + (b - r) / delta;
            } else {
              hsv.h = 4 + (r - g) / delta;
            }
            hsv.h = Math.min(hsv.h * 60, 360);
            hsv.h = hsv.h < 0 ? hsv.h + 360 : hsv.h;
            hsv.v = max / 255 * 1e3 / 10;
            return roundColors(hsv, round);
          }
        }, {
          key: "rgbToXyz",
          value: function rgbToXyz(rgb) {
            var round = arguments.length <= 1 || arguments[1] === void 0 ? true : arguments[1];
            var r = rgb.r / 255;
            var g = rgb.g / 255;
            var b = rgb.b / 255;
            var rr = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
            var gg = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
            var bb = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;
            var x = (rr * 0.4124 + gg * 0.3576 + bb * 0.1805) * 100;
            var y = (rr * 0.2126 + gg * 0.7152 + bb * 0.0722) * 100;
            var z = (rr * 0.0193 + gg * 0.1192 + bb * 0.9505) * 100;
            return roundColors({ x, y, z }, round);
          }
        }, {
          key: "rgbToLab",
          value: function rgbToLab(rgb) {
            var round = arguments.length <= 1 || arguments[1] === void 0 ? true : arguments[1];
            var xyz = Color2.rgbToXyz(rgb, false);
            var x = xyz.x;
            var y = xyz.y;
            var z = xyz.z;
            x /= 95.047;
            y /= 100;
            z /= 108.883;
            x = x > 8856e-6 ? Math.pow(x, 1 / 3) : 7.787 * x + 16 / 116;
            y = y > 8856e-6 ? Math.pow(y, 1 / 3) : 7.787 * y + 16 / 116;
            z = z > 8856e-6 ? Math.pow(z, 1 / 3) : 7.787 * z + 16 / 116;
            var l = 116 * y - 16;
            var a = 500 * (x - y);
            var b = 200 * (y - z);
            return roundColors({ l, a, b }, round);
          }
        }]);
        function Color2(value) {
          babelHelpers.classCallCheck(this, Color2);
          this.original = value;
          if (isRgb(value)) {
            this.rgb = value;
            this.hex = Color2.rgbToHex(value);
          } else {
            this.hex = Color2.normalizeHex(value);
            this.rgb = Color2.hexToRgb(this.hex);
          }
          this.hsv = Color2.rgbToHsv(this.rgb);
        }
        return Color2;
      })();
      function radians(n) {
        return n * Math.PI / 180;
      }
      function degrees(n) {
        return n * (180 / Math.PI);
      }
      function hypot(a, b) {
        return Math.sqrt(a * a + b * b);
      }
      function pow2(n) {
        return n * n;
      }
      function pow7(n) {
        return n * n * n * n * n * n * n;
      }
      var _diffMethodMap;
      var abs = Math.abs;
      var atan2 = Math.atan2;
      var cos = Math.cos;
      var min = Math.min;
      var exp = Math.exp;
      var sqrt = Math.sqrt;
      var sin = Math.sin;
      var AlgorithmTypes2 = {
        CIEDE2000: "CIEDE2000",
        HSV: "HSV",
        RGB: "RGB"
      };
      var diffMethodMap = (_diffMethodMap = {}, babelHelpers.defineProperty(_diffMethodMap, AlgorithmTypes2.CIEDE2000, "ciede2000"), babelHelpers.defineProperty(_diffMethodMap, AlgorithmTypes2.HSV, "hsv"), babelHelpers.defineProperty(_diffMethodMap, AlgorithmTypes2.RGB, "rgb"), _diffMethodMap);
      var kl = 1;
      var kc = 1;
      var kh = 1;
      var pow7_25 = pow7(25);
      var ColorDiff = (function() {
        function ColorDiff2() {
          babelHelpers.classCallCheck(this, ColorDiff2);
        }
        babelHelpers.createClass(ColorDiff2, null, [{
          key: "diff",
          value: function diff(algorithmType, color1, color2) {
            var method = diffMethodMap[algorithmType];
            return ColorDiff2[method](color1, color2);
          }
        }, {
          key: "ciede2000",
          value: function ciede2000(color1, color2) {
            var a = Color.rgbToLab(color1.rgb);
            var b = Color.rgbToLab(color2.rgb);
            return ColorDiff2._ciede2000(a.l, a.a, a.b, b.l, b.a, b.b);
          }
        }, {
          key: "_ciede2000",
          value: function _ciede2000(l1, a1, b1, l2, a2, b2) {
            var c1 = hypot(a1, b1);
            var c2 = hypot(a2, b2);
            var ac1c2 = (c1 + c2) / 2;
            var g = 0.5 * (1 - sqrt(pow7(ac1c2) / (pow7(ac1c2) + pow7_25)));
            var a1p = (1 + g) * a1;
            var a2p = (1 + g) * a2;
            var c1p = sqrt(pow2(a1p) + pow2(b1));
            var c2p = sqrt(pow2(a2p) + pow2(b2));
            var h1pd = degrees(atan2(b1, a1p));
            var h1p = b1 === 0 && a1p === 0 ? 0 : h1pd > 0 ? h1pd : h1pd + 360;
            var h2pd = degrees(atan2(b2, a2p));
            var h2p = b2 === 0 && a2p === 0 ? 0 : h2pd > 0 ? h2pd : h2pd + 360;
            var dlp = l2 - l1;
            var dcp = c2p - c1p;
            var dhp = 2 * sqrt(c1p * c2p) * sin(radians(c1 * c2 === 0 ? 0 : abs(h2p - h1p) <= 180 ? h2p - h1p : h2p - h1p > 180 ? h2p - h1p - 360 : h2p - h1p + 360) / 2);
            var al = (l1 + l2) / 2;
            var acp = (c1p + c2p) / 2;
            var ahp = void 0;
            if (c1 * c2 === 0) {
              ahp = h1p + h2p;
            } else if (abs(h1p - h2p) <= 180) {
              ahp = (h1p + h2p) / 2;
            } else if (abs(h1p - h2p) > 180 && h1p + h2p < 360) {
              ahp = (h1p + h2p + 360) / 2;
            } else {
              ahp = (h1p + h2p - 360) / 2;
            }
            var t = 1 - 0.17 * cos(radians(ahp - 30)) + 0.24 * cos(radians(2 * ahp)) + 0.32 * cos(radians(3 * ahp + 6)) - 0.2 * cos(radians(4 * ahp - 63));
            var dro = 30 * exp(-pow2((ahp - 275) / 25));
            var rc = sqrt(pow7(acp) / (pow7(acp) + pow7_25));
            var sl = 1 + 0.015 * pow2(al - 50) / sqrt(20 + pow2(al - 50));
            var sc = 1 + 0.045 * acp;
            var sh = 1 + 0.015 * acp * t;
            var rt = -2 * rc * sin(radians(2 * dro));
            return sqrt(pow2(dlp / (sl * kl)) + pow2(dcp / (sc * kc)) + pow2(dhp / (sh * kh)) + rt * (dcp / (sc * kc)) * (dhp / (sh * kh)));
          }
        }, {
          key: "hsv",
          value: function hsv(color1, color2) {
            var a = color1.hsv;
            var b = color2.hsv;
            var h = 0;
            if (a.h > b.h) {
              h = min(a.h - b.h, b.h - a.h + 360);
            } else {
              h = min(b.h - a.h, a.h - b.h + 360);
            }
            return sqrt(pow2(h) + pow2(a.s - b.s) + pow2(a.v - b.v));
          }
        }, {
          key: "rgb",
          value: function rgb(color1, color2) {
            var a = color1.rgb;
            var b = color2.rgb;
            return sqrt(pow2(a.r - b.r) + pow2(a.g - b.g) + pow2(a.b - b.b));
          }
        }]);
        return ColorDiff2;
      })();
      var W3C = ["#000000", "#808080", "#c0c0c0", "#ffffff", "#800000", "#ff0000", "#008000", "#00ff00", "#808000", "#ffff00", "#008080", "#00ffff", "#000080", "#0000ff", "#800080", "#ff00ff"];
      var RAINBOW = ["#000000", "#808080", "#ffffff", "#ff0000", "#ffa500", "#ffff00", "#008000", "#00ffff", "#0000ff", "#800080"];
      var Palette2 = Object.freeze({
        W3C,
        RAINBOW
      });
      function equal(a, b) {
        if (a === b) return true;
        var ka = void 0;
        var kb = void 0;
        try {
          ka = Object.keys(a);
          kb = Object.keys(b);
        } catch (e) {
          return false;
        }
        if (ka.length !== kb.length) return false;
        for (var i = 0; ka.length - 1; i++) {
          var key = ka[i];
          if (a[key] !== b[key]) return false;
        }
        return (typeof a === "undefined" ? "undefined" : babelHelpers.typeof(a)) === (typeof b === "undefined" ? "undefined" : babelHelpers.typeof(b));
      }
      var ColorClassifier2 = (function() {
        babelHelpers.createClass(ColorClassifier3, null, [{
          key: "throwError",
          value: function throwError(msg) {
            throw new Error("[ColorClassifier] " + msg);
          }
        }]);
        function ColorClassifier3() {
          var palette = arguments.length <= 0 || arguments[0] === void 0 ? W3C : arguments[0];
          var algorithmType = arguments.length <= 1 || arguments[1] === void 0 ? AlgorithmTypes2.CIEDE2000 : arguments[1];
          babelHelpers.classCallCheck(this, ColorClassifier3);
          this.setPalette(palette);
          this.setAlgorithmType(algorithmType);
        }
        babelHelpers.createClass(ColorClassifier3, [{
          key: "setPalette",
          value: function setPalette(palette) {
            if (!Array.isArray(palette)) {
              ColorClassifier3.throwError("palette is should be a Array.");
            }
            this.palette = palette.map(function(c) {
              return new Color(c);
            });
          }
        }, {
          key: "getPalette",
          value: function getPalette() {
            return this.palette;
          }
        }, {
          key: "setAlgorithmType",
          value: function setAlgorithmType(algorithmType) {
            if (!AlgorithmTypes2.hasOwnProperty(algorithmType)) {
              ColorClassifier3.throwError(algorithmType + " is an undefined algorithm type.");
            }
            this.algorithmType = algorithmType;
          }
        }, {
          key: "getAlgorithmType",
          value: function getAlgorithmType() {
            return this.algorithmType;
          }
        }, {
          key: "classify",
          value: function classify(value) {
            var format = arguments.length <= 1 || arguments[1] === void 0 ? "rgb" : arguments[1];
            var palette = this.palette;
            var algorithmType = this.algorithmType;
            var color = new Color(value);
            var array = [];
            palette.forEach(function(paletteColor) {
              array.push({
                distance: ColorDiff.diff(algorithmType, paletteColor, color),
                color: format === "raw" ? paletteColor : paletteColor[format]
              });
            });
            return minBy(array, "distance").color;
          }
        }, {
          key: "classifyFromArray",
          value: function classifyFromArray(colors) {
            var _this = this;
            var format = arguments.length <= 1 || arguments[1] === void 0 ? "rgb" : arguments[1];
            var results = [];
            var array = [];
            colors.forEach(function(value) {
              var color = new Color(value);
              var palette = _this.classify(color.rgb, "raw");
              array.push({ palette, color });
            });
            array.forEach(function(obj) {
              var palette = obj.palette;
              var color = obj.color;
              var _results$filter = results.filter(function(o) {
                return equal(o.palette, palette[format]);
              });
              var _results$filter2 = babelHelpers.slicedToArray(_results$filter, 1);
              var paletteColor = _results$filter2[0];
              if (!paletteColor) {
                results.push({
                  palette: palette[format],
                  colors: [color[format]]
                });
              } else {
                paletteColor.colors.push(color[format]);
              }
            });
            return results;
          }
        }]);
        return ColorClassifier3;
      })();
      ColorClassifier2.Palette = Palette2;
      ColorClassifier2.AlgorithmTypes = AlgorithmTypes2;
      return ColorClassifier2;
    });
  }
});

// src/main.ts
var main_exports = {};
__export(main_exports, {
  ZoteroLibraryView: () => ZoteroLibraryView,
  default: () => ZoteroLibraryPlugin
});
module.exports = __toCommonJS(main_exports);

// src/note-names.ts
function creatorKey(creators, style) {
  const authors = creators.filter((person) => person.creatorType === "author");
  const primary = authors.length ? authors : creators.filter((person) => person.creatorType === "editor");
  const names = primary.map(({ name, lastName, firstName }, index) => {
    if (name) return name;
    if (!lastName || !firstName) return lastName || firstName || "";
    if (style === "initials") return `${lastName}, ${firstName[0]}.`;
    if (style === "full") return index === 0 ? `${lastName}, ${firstName}` : `${firstName} ${lastName}`;
    return lastName;
  }).filter(Boolean);
  if (names.length > 3) return names[0] + " et al.";
  if (names.length < 2) return names[0] || "";
  return names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
}
var createAuthorKey = (creators) => creatorKey(creators, "short");
var createAuthorKeyFullName = (creators) => creatorKey(creators, "full");
var createAuthorKeyInitials = (creators) => creatorKey(creators, "initials");
function noteNameFields(entry) {
  return {
    authorKey: createAuthorKey(entry.creators),
    authorKeyInitials: createAuthorKeyInitials(entry.creators),
    authorKeyFullName: createAuthorKeyFullName(entry.creators),
    year: Array.from(new Set((entry.date || "").match(/\d{4}/g) || [])).join(",") || entry.year || ""
  };
}
function noteFileName(selectedEntry, exportTitle) {
  const key = selectedEntry.citationKey || selectedEntry.citeKey || selectedEntry.itemKey || "";
  const values = {
    citeKey: key,
    citekey: key,
    citationKey: key,
    citationkey: key,
    title: selectedEntry.title,
    author: selectedEntry.authorKey,
    authors: selectedEntry.authorKey,
    authorInitials: selectedEntry.authorKeyInitials,
    authorsInitials: selectedEntry.authorKeyInitials,
    authorFullName: selectedEntry.authorKeyFullName,
    authorsFullName: selectedEntry.authorKeyFullName,
    year: selectedEntry.year,
    date: selectedEntry.year
  };
  const name = exportTitle.replace(/\{\{(\w+)\}\}/g, (token, field) => Object.prototype.hasOwnProperty.call(values, field) ? values[field] || "" : token);
  return name.replace(/[/\\?%*:|"<>]/g, "") + ".md";
}

// src/debug-log.ts
var DebugLog = class {
  constructor(enabled) {
    this.enabled = enabled;
    this.lines = [];
  }
  log(value) {
    if (this.enabled) this.lines.push(typeof value === "string" ? value : JSON.stringify(value));
  }
  downloadLog() {
    if (!this.enabled) return;
    const url = URL.createObjectURL(new Blob([this.lines.join("\n")], { type: "text/plain" }));
    const link = createEl("a", { attr: { href: url, download: "zotero-library-debug.txt" } });
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
};

// src/bib-data.ts
var ATTACHMENT_KEY_RE = /\/items\/([A-Za-z0-9]+)(?:[?#]|$)/;
function normalizeAttachmentLinkMode(value) {
  if (value === 0 || value === "0" || value === "imported_file") return "imported_file";
  if (value === 1 || value === "1" || value === "imported_url") return "imported_url";
  if (value === 2 || value === "2" || value === "linked_file") return "linked_file";
  if (value === 3 || value === "3" || value === "linked_url") return "linked_url";
  return void 0;
}
function extractAttachmentKeyFromAddress(select, uri) {
  for (const candidate of [select, uri]) {
    if (typeof candidate !== "string" || !candidate) continue;
    const match = candidate.match(ATTACHMENT_KEY_RE);
    if (match && match[1]) return match[1];
  }
  return "";
}
var CITATION_KEY_EXTRA_RE = /^Citation Key:\s*(.+)$/im;
function extractCitationKeyFromExtra(extra) {
  if (!extra) return "";
  const match = extra.match(CITATION_KEY_EXTRA_RE);
  return match ? match[1].trim() : "";
}
function getCitationKeyCandidates(options) {
  const candidates = [];
  const push = (raw) => {
    const value = (raw || "").trim();
    if (value && !candidates.includes(value)) candidates.push(value);
  };
  push(options.nativeCitationKey);
  push(extractCitationKeyFromExtra(options.extra || ""));
  push(options.bbtCitationKey);
  push(options.itemKey);
  return candidates;
}
function resolveCitationKey(options) {
  return getCitationKeyCandidates(options)[0] || "";
}
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function text(value) {
  return typeof value === "string" ? value : "";
}
function numeric(value) {
  return typeof value === "number" ? value : Number(value) || 0;
}
function records(value) {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}
function strings(value) {
  return Array.isArray(value) ? value.map((value2) => String(value2)) : [];
}
function createReference(value = {}) {
  var _a;
  const creators = records(value.creators).map((creator) => ({
    creatorType: text(creator.creatorType),
    ...typeof creator.firstName === "string" ? { firstName: creator.firstName } : {},
    ...typeof creator.lastName === "string" ? { lastName: creator.lastName } : {},
    ...typeof creator.name === "string" ? { name: creator.name } : {}
  }));
  const tags = Array.isArray(value.tags) ? value.tags.map((tag) => ({ tag: typeof tag === "string" ? tag : isRecord(tag) ? text(tag.tag) : "" })).filter((tag) => tag.tag) : [];
  return {
    ...value,
    authorKey: text(value.authorKey),
    authorKeyInitials: text(value.authorKeyInitials),
    authorKeyFullName: text(value.authorKeyFullName),
    id: numeric(value.id),
    itemID: typeof value.itemID === "string" ? value.itemID : numeric((_a = value.itemID) != null ? _a : value.id),
    citationKey: text(value.citationKey),
    citeKey: text(value.citeKey),
    year: text(value.year),
    citationInLine: text(value.citationInLine),
    citationInLineInitials: text(value.citationInLineInitials),
    citationInLineFullName: text(value.citationInLineFullName),
    citationShort: text(value.citationShort),
    citationFull: text(value.citationFull),
    itemType: text(value.itemType),
    inlineReference: text(value.inlineReference),
    date: text(value.date),
    dateModified: text(value.dateModified),
    dateAdded: text(value.dateAdded),
    itemKey: text(value.itemKey),
    title: text(value.title),
    publicationTitle: text(value.publicationTitle),
    volume: typeof value.volume === "number" ? value.volume : text(value.volume),
    issue: typeof value.issue === "number" ? value.issue : text(value.issue),
    pages: text(value.pages),
    creators,
    file: text(value.file),
    filePath: text(value.filePath),
    zoteroReaderLink: text(value.zoteroReaderLink),
    localLibrary: text(value.localLibrary),
    localLibraryLink: text(value.localLibraryLink),
    select: text(value.select),
    uri: text(value.uri),
    url: text(value.url),
    attachments: records(value.attachments).map((attachment) => {
      const select = text(attachment.select);
      const uri = text(attachment.uri);
      const key = text(attachment.key) || extractAttachmentKeyFromAddress(select, uri);
      const linkMode = normalizeAttachmentLinkMode(attachment.linkMode);
      const rawPath = text(attachment.rawPath);
      const filename = text(attachment.filename);
      const url = text(attachment.url);
      return {
        ...key ? { key } : {},
        dateAdded: text(attachment.dateAdded),
        dateModified: text(attachment.dateModified),
        itemType: text(attachment.itemType),
        path: text(attachment.path),
        ...rawPath ? { rawPath } : {},
        ...filename ? { filename } : {},
        ...linkMode ? { linkMode } : {},
        ...url ? { url } : {},
        relations: strings(attachment.relations),
        select,
        tags: strings(attachment.tags),
        title: text(attachment.title),
        uri,
        contentType: text(attachment.contentType)
      };
    }),
    notes: records(value.notes).map((note) => ({
      dateAdded: text(note.dateAdded),
      dateModified: text(note.dateModified),
      itemType: text(note.itemType),
      key: text(note.key),
      note: text(note.note),
      parentItem: text(note.parentItem),
      relations: strings(note.relations),
      tags: strings(note.tags),
      uri: text(note.uri),
      version: numeric(note.version)
    })),
    tags,
    zoteroTags: strings(value.zoteroTags)
  };
}
function parseBibData(json, bbtCitationKeys) {
  const value = JSON.parse(json);
  if (!isRecord(value) || !Array.isArray(value.items)) throw new Error("Expected a Better BibTeX library with an items array");
  const items = value.items.filter(isRecord).map((item) => {
    const itemKey = text(item.itemKey) || text(item.key);
    const citationKey = resolveCitationKey({
      nativeCitationKey: text(item.citationKey),
      extra: text(item.extra),
      bbtCitationKey: itemKey ? bbtCitationKeys == null ? void 0 : bbtCitationKeys.get(itemKey) : void 0,
      itemKey
    });
    if (!citationKey) return null;
    return createReference({
      ...item,
      ...itemKey ? { itemKey } : {},
      citationKey,
      citeKey: text(item.citeKey) || citationKey
    });
  }).filter((item) => item !== null);
  const collections = {};
  if (isRecord(value.collections) || Array.isArray(value.collections)) {
    for (const [key, collection] of Object.entries(value.collections)) {
      if (!isRecord(collection)) continue;
      const parsed = { key: text(collection.key) || key, name: text(collection.name), parent: text(collection.parent), items: strings(collection.items), collections: strings(collection.collections) };
      Object.defineProperty(collections, key, { value: parsed, enumerable: true });
    }
  }
  return { items, collections, config: isRecord(value.config) ? value.config : void 0, version: text(value.version) };
}
function createAnnotationElements(values) {
  return {
    annotationType: "",
    citeKey: "",
    commentText: "",
    commentFormatted: "",
    commentFormattedNoPrepend: "",
    highlightText: "",
    highlightColour: "",
    highlightFormatted: "",
    highlightFormattedNoPrepend: "",
    inlineTagsText: "",
    inlineTagsArray: [],
    inlineTagsFormatted: "",
    inlineTagsFormattedNoPrepend: "",
    indexNote: void 0,
    rowOriginal: "",
    rowEdited: "",
    foundOld: false,
    positionOld: void 0,
    extractionSource: "",
    colourTemplate: "",
    colourTemplateFormatted: "",
    colourTemplateNoPrepend: "",
    colourTextBefore: "",
    colourTextAfter: "",
    imagePath: "",
    pagePDF: 0,
    pageLabel: 0,
    attachmentURI: "",
    zoteroBackLink: "",
    annotationKey: "",
    ...values
  };
}

// src/desktop-files.ts
var import_obsidian2 = require("obsidian");

// src/node-builtins.ts
async function loadNodeBuiltin(moduleName) {
  const loaded = await Promise.resolve().then(() => __toESM(require(moduleName)));
  return loaded;
}
function loadNodeFs() {
  return loadNodeBuiltin("fs");
}
function loadNodePath() {
  return loadNodeBuiltin("path");
}
function loadNodeOs() {
  return loadNodeBuiltin("os");
}
function loadNodeCrypto() {
  return loadNodeBuiltin("crypto");
}
function loadNodeChildProcess() {
  return loadNodeBuiltin("child_process");
}
function loadNodeHttpTransport(isHttps) {
  return loadNodeBuiltin(isHttps ? "https" : "http");
}
function loadNodeSqlite() {
  return loadNodeBuiltin("node:sqlite");
}
function loadElectronShell() {
  return loadNodeBuiltin("electron");
}

// src/utils.ts
var import_obsidian = require("obsidian");

// src/constants.ts
var templatePlain = "# {{title}}\n\n## Metadata\n- **CiteKey**: {{citekey}}\n - **Type**: {{itemType}}\n - **Title**: {{title}}, \n - **Author**: {{author}};  \n- **Editor**: {{editor}};  \n- **Translator**: {{translator}}\n- **Publisher**: {{publisher}},\n- **Location**: {{place}},\n- **Series**: {{series}}\n- **Series Number**: {{seriesNumber}}\n- **Journal**: {{publicationTitle}}, \n- **Volume**: {{volume}},\n- **Issue**: {{issue}}\n- **Pages**: {{pages}}\n- **Year**: {{year}} \n- **DOI**: {{DOI}}\n- **ISSN**: {{ISSN}}\n- **ISBN**: {{ISBN}}\n\n## Abstract\n{{abstractNote}}\n## Files and Links\n- **Url**: {{url}}\n- **Uri**: {{uri}}\n- **Eprint**: {{eprint}}\n- **File**: {{file}}\n- **Local Library**: [Zotero]({{localLibraryLink}})\n\n## Tags and Collections\n- **Keywords**: {{keywordsAll}}\n- **Collections**: {{collectionsParent}}\n\n\n----\n\n## Comments\n{{UserNotes}}\n\n\n----\n\n## Extracted Annotations\n{{PDFNotes}}";
var templateAdmonition = "# {{title}}\n\n``` ad-info\ntitle: Metadata\n- **CiteKey**: {{citekey}}\n- **Type**: {{itemType}}\n- **Author**: {{author}}\n- **Editor**: {{editor}}\n- **Translator**: {{translator}}\n- **Publisher**: {{publisher}}\n- **Location**: {{place}}\n- **Series**: {{series}}\n- **Series Number**: {{seriesNumber}}\n- **Journal**: {{publicationTitle}}\n- **Volume**: {{volume}}\n- **Issue**: {{issue}}\n- **Pages**: {{pages}}\n- **Year**: {{year}} \n- **DOI**: {{DOI}}\n- **ISSN**: {{ISSN}}\n- **ISBN**: {{ISBN}}\n```\n```ad-quote\ntitle: Abstract\n{{abstractNote}}\n```\n```ad-abstract\ntitle: Files and Links\n- **Url**: {{url}}\n- **Uri**: {{uri}}\n- **Eprint**: {{eprint}}\n- **File**: {{file}}\n- **Local Library**: [Zotero]({{localLibraryLink}})\n```\n```ad-note\ntitle: Tags and Collections\n- **Keywords**: {{keywordsAll}}\n- **Collections**: {{collectionsParent}}\n```\n\n----\n\n## Comments\n{{UserNotes}}\n\n\n----\n\n## Extracted Annotations\n{{PDFNotes}}";
var templateProperties = '---\nCategory: Zotero Library\nYear: {{year}}\nItem Type: {{itemType}}\nTitle: "{{title}}"\nAuthors: [{{author}}]\nCollections:\n{{collectionsYamlWikiList}}\nZotero URI: {{uri}}\nURL: {{url}}\nCitation Key: {{citeKey}}\nPublication: "{{publicationTitle}}"\nDOI: {{DOI}}\nAdded Time: {{dateAdded}}\n---\n';
function getBuiltInTemplateContent(templateType) {
  if (templateType === "Plain") return templatePlain;
  if (templateType === "Admonition") return templateAdmonition;
  if (templateType === "Properties") return templateProperties;
  return null;
}
var ZOTERO_LIBRARY_VIEW_TYPE = "zotero-lib-view";
var ZOTERO_LIBRARY_HEADER_BUTTON_ID = "zotero-library-header-button";
var BUILT_IN_LIBRARY_COLUMNS = ["Obsidian Notes", "Year", "Type", "Title", "Authors", "Publication", "Tags", "Collections", "Parent Collections", "Added", "Actions"];
var DEFAULT_LIBRARY_VIEW_COLUMNS = ["Obsidian Notes", "Year", "Title", "Publication", "Tags", "Added", "Action|Actions"];
var EXCLUDED_DYNAMIC_LIBRARY_FIELDS = /* @__PURE__ */ new Set(["citationKey", "date", "itemType", "title", "creators", "publicationTitle", "tags", "dateAdded", "url", "select", "uri"]);
var DEFAULT_ZOTERO_LOCAL_API_URL = "http://127.0.0.1:23119";
var DEFAULT_SETTINGS = {
  dataSource: "bib-json",
  bibPath: "",
  zoteroDataDir: "",
  zoteroLocalApiUrl: DEFAULT_ZOTERO_LOCAL_API_URL,
  zoteroLinkedAttachmentBaseDir: "",
  autoImportOnBibChange: false,
  libraryTablePath: "Zotero Library Table.md",
  autoExportLibraryTable: false,
  libraryViewColumns: DEFAULT_LIBRARY_VIEW_COLUMNS.slice(),
  libraryViewColumnWidths: {},
  libraryViewSortColumn: "Added",
  libraryViewSortDirection: "desc",
  templateContent: templateAdmonition,
  templatePath: "",
  templateType: "Admonition",
  lastUpdateDate: /* @__PURE__ */ new Date("1995-12-17T03:24:00"),
  updateLibrary: "Only update existing notes",
  exportPath: "",
  exportTitle: "{{citeKey}}",
  pdfCopyFolder: "",
  pdfFileNameFormat: "{{citeKey}}",
  pdfCopyOnNoteCreate: false,
  pdfConflictPolicy: "ask",
  pdfDownloadLinkedUrls: true,
  missingfield: "Leave placeholder",
  saveManualEdits: "Save Entire Note",
  saveManualEditsStart: "",
  saveManualEditsEnd: "",
  imagesImport: true,
  imagesCopy: false,
  imagesPath: "",
  imagesCommentPosition: "Above the image",
  keyMergeAbove: "+",
  keyCommentPrepend: "%",
  commentPrependDefault: false,
  TagBeginningConfig: "Tag: ",
  TagEndConfig: "",
  TagDividerConfig: "; ",
  keyH1: "#",
  keyH2: "##",
  keyH3: "###",
  keyH4: "####",
  keyH5: "#####",
  keyH6: "######",
  keyKeyword: "=",
  keyTask: "todo",
  isHighlightItalic: true,
  isHighlightBold: false,
  isHighlightHighlighted: false,
  isHighlightColoured: false,
  isHighlightBullet: true,
  isHighlightBlockquote: false,
  isHighlightQuote: true,
  highlightCustomTextBefore: "",
  highlightCustomTextAfter: "",
  isCommentItalic: false,
  isCommentBold: true,
  isCommentHighlighted: false,
  isCommentColoured: false,
  isCommentBullet: false,
  isCommentBlockquote: true,
  isCommentQuote: false,
  commentCustomTextBefore: "",
  commentCustomTextAfter: "",
  isTagItalic: false,
  isTagBold: false,
  isTagHighlighted: false,
  isTagColoured: false,
  isTagBullet: false,
  isTagBlockquote: false,
  isTagQuote: false,
  isTagHash: true,
  tagCustomTextBefore: "#",
  tagCustomTextAfter: "",
  tagCustomTextBeforeFirst: "",
  tagCustomTextAfterLast: "",
  isDoubleSpaced: true,
  highlightExportTemplate: "{{highlight}} {{comment}} {{tag}}",
  colourYellowText: "{{highlight}}",
  colourPurpleText: "{{highlight}}",
  colourRedText: "{{highlight}}",
  colourGreenText: "{{highlight}}",
  colourBlueText: "{{highlight}}",
  colourBlackText: "{{highlight}}",
  colourWhiteText: "{{highlight}}",
  colourGrayText: "{{highlight}}",
  colourOrangeText: "{{highlight}}",
  colourCyanText: "{{highlight}}",
  colourMagentaText: "{{highlight}}",
  colourCustomHexValue: "#999999",
  colourCustomHexText: "{{highlight}}",
  multipleFieldsDivider: ";",
  nameFormat: "{{lastName}}, {{firstName}}",
  highlightCitationsFormat: "Author, year, page number",
  highlightCitationsLink: true,
  debugMode: false,
  zoteroStoragePathManual: "",
  missingfieldreplacement: "NA"
};
var TEMPLATE_REG = /\{\{[^}]+\}\}/g;
var TEMPLATE_BRACKET_REG = /\[\[\{\{[^}]+\}\}\]\]/g;

// src/utils.ts
function replaceAllTemplates(entriesArray, note, selectedEntry) {
  let copy = note.slice();
  for (let z = 0; z < entriesArray.length; z++) {
    const KW = entriesArray[z];
    const KW_Brackets = "{{" + KW + "}}";
    copy = replaceTemplate(
      copy,
      KW_Brackets,
      `${selectedEntry[KW]}`
    );
  }
  return copy;
}
function escapeRegExp(stringAdd) {
  return stringAdd.replace(/[.*+\-?^${}()|[\]\\]/g, "\\$&");
}
function replaceTemplate(stringAdd, find, replace) {
  return stringAdd.replace(new RegExp(escapeRegExp(find), "g"), () => replace);
}
var makeWiki = (str) => "[[" + str + "]]";
var makeQuotes = (str) => '"' + str + '"';
var makeTags = (str) => "#" + str;
function removeQuoteFromStart(quote, annotation) {
  let copy = annotation.slice();
  while (copy.charAt(0) === quote) copy = copy.substring(1);
  return copy;
}
function removeQuoteFromEnd(quote, annotation) {
  let copy = annotation.slice();
  while (copy[copy.length - 1] === quote)
    copy = copy.substring(0, copy.length - 1);
  return copy;
}
function orderByDateModified(a, b) {
  if (a.dateModified > b.dateModified) {
    return -1;
  }
  if (a.dateModified < b.dateModified) {
    return 1;
  }
  return 0;
}
function formatCreatorsName(creator, nameCustom) {
  if (Object.prototype.hasOwnProperty.call(creator, "name")) {
    nameCustom = creator.name;
    nameCustom = nameCustom.trim();
    return nameCustom;
  } else if (Object.prototype.hasOwnProperty.call(creator, "lastName") && Object.prototype.hasOwnProperty.call(creator, "firstName")) {
    nameCustom = nameCustom.replace("{{lastName}}", creator.lastName);
    nameCustom = nameCustom.replace("{{firstName}}", creator.firstName);
    const getInitials = function(string) {
      const names = string.split(" ");
      let initials = names[0].substring(0, 1).toUpperCase() + ".";
      if (names.length > 1) {
        initials += names[names.length - 1].substring(0, 1).toUpperCase() + ".";
      }
      return initials;
    };
    nameCustom = nameCustom.replace("{{firstNameInitials}}", getInitials(creator.firstName));
    nameCustom = nameCustom.trim();
    return nameCustom;
  } else if (Object.prototype.hasOwnProperty.call(creator, "lastName") && !Object.prototype.hasOwnProperty.call(creator, "firstName")) {
    nameCustom = nameCustom.replace("{{lastName}}", creator.lastName);
    nameCustom = nameCustom.replace("; {{firstName}}", "");
    nameCustom = nameCustom.replace(", {{firstName}}", "");
    nameCustom = nameCustom.replace("{{firstName}}", "").replace("{{firstNameInitials}}", "");
    nameCustom = nameCustom.trim();
    return nameCustom;
  } else if (!Object.prototype.hasOwnProperty.call(creator, "lastName") && Object.prototype.hasOwnProperty.call(creator, "firstName")) {
    nameCustom = nameCustom.replace("; {{lastName}}", "");
    nameCustom = nameCustom.replace(", {{lastName}}", "");
    nameCustom = nameCustom.replace("{{lastName}}", "");
    nameCustom = nameCustom.replace("{{firstName}}", creator.firstName);
    nameCustom = nameCustom.trim();
    return nameCustom;
  }
}
var createCreatorList = (creators, typeCreator, note, divider, nameFormat) => {
  const creatorList = [];
  for (let creatorindex = 0; creatorindex < creators.length; creatorindex++) {
    const creator = creators[creatorindex];
    if (creator.creatorType === typeCreator) {
      creatorList.push(formatCreatorsName(creator, nameFormat));
    }
  }
  const creatorListBracket = creatorList.map(makeWiki);
  const creatorListQuotes = creatorList.map(makeQuotes);
  if (divider.slice(-1) !== " ") {
    divider = divider + " ";
  }
  if (creatorList.length == 0) {
    return note;
  } else {
    note = replaceTemplate(
      note,
      `[[{{${typeCreator}}}]]`,
      creatorListBracket.join(divider)
    );
    note = replaceTemplate(
      note,
      `"{{${typeCreator}}}"`,
      creatorListQuotes.join(divider)
    );
    note = replaceTemplate(
      note,
      `{{${typeCreator}}}`,
      creatorList.join(divider)
    );
    return note;
  }
};
var createCreatorAllList = (creators, note, divider, nameFormat) => {
  const creatorList = [];
  for (let creatorindex = 0; creatorindex < creators.length; creatorindex++) {
    const creator = creators[creatorindex];
    creatorList.push(formatCreatorsName(creator, nameFormat));
  }
  const creatorListBracket = creatorList.map(makeWiki);
  const creatorListQuotes = creatorList.map(makeQuotes);
  if (divider.slice(-1) !== " ") {
    divider = divider + " ";
  }
  if (creatorList.length == 0) {
    return note;
  } else {
    note = replaceTemplate(
      note,
      `[[{{creator}}]]`,
      creatorListBracket.join(divider)
    );
    note = replaceTemplate(
      note,
      `"{{creator}}"`,
      creatorListQuotes.join(divider)
    );
    note = replaceTemplate(note, `{{creator}}`, creatorList.join(divider));
    note = replaceTemplate(note, `{{Creator}}`, creatorList.join(divider));
    return note;
  }
};
function replaceMissingFields(note, missingfield, missingfieldreplacement) {
  let copy = note.slice();
  if (missingfield === "Replace with custom text") {
    copy = copy.replace(TEMPLATE_BRACKET_REG, missingfieldreplacement).trim();
    copy = copy.replace(TEMPLATE_REG, missingfieldreplacement).trim();
  } else if (missingfield === "Remove (entire row)") {
    const lines = copy.split(/\r?\n/);
    for (let j = 0; j < lines.length; j++) {
      if (lines[j].match(TEMPLATE_REG)) {
        lines.splice(j, 1);
        j--;
      }
    }
    copy = lines.join("\n");
  }
  copy = copy.replace("```ad-quote\ntitle: Abstract\n```\n", "");
  copy = copy.replace(
    "```ad-abstract\ntitle: Files and Links\n```\n",
    ""
  );
  copy = copy.replace(
    "```ad-note\ntitle: Tags and Collections\n```\n",
    ""
  );
  copy = copy.replace(
    "## Abstract\n\n## Files and Links\n",
    "## Files and Links\n"
  );
  copy = copy.replace(
    "## Files and Links\n\n## Tags and Collections\n",
    "## Tags and Collections\n"
  );
  copy = copy.replace("## Tags and Collections\n\n", "\n");
  return copy;
}
function localFileURL(filePath) {
  const normalized = filePath.replace(/\\/g, "/");
  if (/^file:\/\//i.test(normalized)) {
    try {
      return new URL(normalized).href.replace(/[()]/g, (c) => c === "(" ? "%28" : "%29");
    } catch (e) {
      return "";
    }
  }
  const encode = (value) => encodeURIComponent(value).replace(
    /[!'()*]/g,
    (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase()
  );
  const encoded = normalized.split("/").map((part, index) => index === 0 && /^[A-Za-z]:$/.test(part) ? part : encode(part)).join("/");
  if (normalized.startsWith("//")) return "file:" + encoded;
  if (normalized.startsWith("/")) return "file://" + encoded;
  if (/^[A-Za-z]:\//.test(normalized)) return "file:///" + encoded;
  return encoded;
}
function attachmentLinks(reference, usePathLabel) {
  const links = [];
  for (const attachment of reference.attachments || []) {
    if (attachment.itemType && attachment.itemType !== "attachment") continue;
    if (typeof attachment.path !== "string" || !attachment.path.trim()) continue;
    const target = localFileURL(attachment.path);
    if (!target) continue;
    const label = (usePathLabel ? attachment.path : attachment.title || attachment.path.split(/[\\/]/).pop() || "Attachment").replace(/\\/g, "\\\\").replace(/([[\]])/g, "\\$1").replace(/[\r\n]+/g, " ");
    links.push(`[${label}](${target})`);
  }
  return links.join("; ");
}
function createLocalFileLink(reference) {
  return attachmentLinks(reference, false) || "{{localFile}}";
}
function createLocalFilePathLink(reference) {
  return attachmentLinks(reference, true) || "{{localFilePathLink}}";
}
function createAttachmentSelectLink(reference) {
  return (reference.attachments || []).filter((a) => (!a.itemType || a.itemType === "attachment") && a.select).map((a) => `[${(a.title || "Attachment").replace(/([[\]])/g, "\\$1")}](${encodeURI(a.select)})`).join("; ") || "{{filePath}}";
}
function attachmentTemplateFields(reference) {
  const localFile = createLocalFileLink(reference);
  return {
    ...reference,
    file: reference.file || (localFile === "{{localFile}}" ? "{{file}}" : localFile),
    localFile,
    localFilePathLink: createLocalFilePathLink(reference),
    filePath: createAttachmentSelectLink(reference),
    zoteroReaderLink: createZoteroReaderPathLink(reference),
    zoteroReaderLinkYamlList: createZoteroReaderPathLinkYamlList(reference)
  };
}
function createZoteroReaderPathLink(reference) {
  const selected = createAttachmentSelectLink(reference);
  return selected === "{{filePath}}" ? "{{zoteroReaderLink}}" : selected.replace(/zotero:\/\/select\//g, "zotero://open-pdf/");
}
function createZoteroReaderPathLinkYamlList(reference) {
  const readerURIs = /* @__PURE__ */ new Set();
  for (const attachment of reference.attachments || []) {
    if (!attachment || attachment.itemType && attachment.itemType !== "attachment") continue;
    if (typeof attachment.select !== "string" || !attachment.select.trim()) continue;
    try {
      const uri = new URL(attachment.select.trim());
      if (uri.protocol !== "zotero:" || !["select", "open-pdf"].includes(uri.host)) continue;
      if (uri.username || uri.password) continue;
      if (!/^\/(?:library|groups\/\d+)\/items\/[A-Za-z0-9]+$/.test(uri.pathname)) continue;
      readerURIs.add(uri.href.replace(/^zotero:\/\/select\//, "zotero://open-pdf/"));
    } catch (e) {
    }
  }
  return readerURIs.size ? Array.from(readerURIs, (uri) => `  - ${JSON.stringify(uri)}`).join("\n") : "  []";
}
function createNoteTitle(selectedEntry, exportTitle, exportPath) {
  return vaultRelativePath(exportPath + "/" + noteFileName(selectedEntry, exportTitle));
}
function replaceTagList(selectedEntry, arrayExtractedKeywords, metadata, divider) {
  selectedEntry.zoteroTags = [];
  if (selectedEntry.tags.length > 0) {
    for (let indexTag = 0; indexTag < selectedEntry.tags.length; indexTag++) {
      selectedEntry.zoteroTags.push(selectedEntry.tags[indexTag].tag);
    }
  }
  if (divider.slice(-1) !== " ") {
    divider = divider + " ";
  }
  const tagsZotero = selectedEntry.zoteroTags.sort();
  const tagsPDF = arrayExtractedKeywords.sort();
  const tagsCombined = tagsZotero.concat(tagsPDF).sort();
  if (tagsZotero.length > 0) {
    const tagsZoteroBracket = tagsZotero.map(makeWiki);
    metadata = replaceTemplate(
      metadata,
      `[[{{keywordsZotero}}]]`,
      String(tagsZoteroBracket.join(divider))
    );
    const tagsZoteroQuotes = tagsZotero.map(makeQuotes);
    metadata = replaceTemplate(
      metadata,
      `"{{keywordsZotero}}"`,
      String(tagsZoteroQuotes.join(divider))
    );
    const tagsZoteroTags = tagsZotero.map(makeTags);
    metadata = replaceTemplate(
      metadata,
      `#{{keywordsZotero}}`,
      String(tagsZoteroTags.join(divider))
    );
    metadata = replaceTemplate(
      metadata,
      `{{keywordsZotero}}`,
      String(tagsZotero.join(divider))
    );
  }
  if (tagsPDF.length > 0) {
    const tagsPDFBracket = tagsPDF.map(makeWiki);
    metadata = replaceTemplate(
      metadata,
      `[[{{keywordsPDF}}]]`,
      String(tagsPDFBracket.join(divider))
    );
    const tagsPDFQuotes = tagsPDF.map(makeQuotes);
    metadata = replaceTemplate(
      metadata,
      `"{{keywordsPDF}}"`,
      String(tagsPDFQuotes.join(divider))
    );
    const tagsPDFTags = tagsPDF.map(makeTags);
    metadata = replaceTemplate(
      metadata,
      `#{{keywordsPDF}}`,
      String(tagsPDFTags.join(divider))
    );
    metadata = replaceTemplate(
      metadata,
      `{{keywordsPDF}}`,
      String(tagsPDF.join(divider))
    );
  }
  if (tagsCombined.length > 0) {
    const tagsCombinedBracket = tagsCombined.map(makeWiki);
    metadata = replaceTemplate(
      metadata,
      `[[{{keywords}}]]`,
      String(tagsCombinedBracket.join(divider))
    );
    metadata = replaceTemplate(
      metadata,
      `[[{{keywordsAll}}]]`,
      String(tagsCombinedBracket.join(divider))
    );
    const tagsCombinedQuotes = tagsCombined.map(makeQuotes);
    metadata = replaceTemplate(
      metadata,
      `"{{keywordsAll}}"`,
      String(tagsCombinedQuotes.join(divider))
    );
    metadata = replaceTemplate(
      metadata,
      `"{{keywords}}"`,
      String(tagsCombinedQuotes.join(divider))
    );
    const tagsCombinedTags = tagsCombined.map(makeTags);
    metadata = replaceTemplate(
      metadata,
      `#{{keywordsAll}}`,
      String(tagsCombinedTags.join(divider))
    );
    metadata = replaceTemplate(
      metadata,
      `#{{keywords}}`,
      String(tagsCombinedTags.join(divider))
    );
    metadata = replaceTemplate(
      metadata,
      `{{keywordsAll}}`,
      String(tagsCombined.join(divider))
    );
    metadata = replaceTemplate(
      metadata,
      `{{keywords}}`,
      String(tagsCombined.join(divider))
    );
    metadata = replaceTemplate(
      metadata,
      `{{keywordsYamlWikiList}}`,
      String(tagsCombined.map((tag) => `- "${makeWiki(tag)}"`).join("\n"))
    );
  }
  if (selectedEntry.zoteroTags.length == 0) {
    metadata = metadata.replace("# Tags\n", "");
    metadata = metadata.replace("## Tags\n", "");
    metadata = metadata.replace("### Tags\n", "");
  }
  return metadata;
}
async function openSelectedNote(app, selectedEntry, exportTitle, exportPath) {
  const file = app.vault.getAbstractFileByPath(createNoteTitle(selectedEntry, exportTitle, exportPath));
  if (file instanceof import_obsidian.TFile) await app.workspace.getLeaf(false).openFile(file);
}
function parseCiteKeyFromNoteName(noteName, format) {
  var _a, _b;
  const token = /\{\{(?:citekey|citationkey)\}\}/i.exec(format);
  if (!token) return null;
  const surroundingPattern = (part) => part.split(/\{\{[^}]+\}\}/).map(escapeRegExp).join(".*?");
  const before = surroundingPattern(format.slice(0, token.index));
  const after = surroundingPattern(format.slice(token.index + token[0].length));
  return (_b = (_a = new RegExp(`^${before}(.+?)${after}$`).exec(noteName)) == null ? void 0 : _a[1]) != null ? _b : null;
}
function vaultRelativePath(path) {
  const relative = path.replace(/\\/g, "/").replace(/^\/+/, "");
  if (/^[A-Za-z]:/.test(relative) || relative.split("/").includes("..")) throw new Error("Path must stay inside the vault");
  return (0, import_obsidian.normalizePath)(relative);
}
function decodeLegacyEscapes(value) {
  return value.replace(/%u([0-9a-f]{4})|%([0-9a-f]{2})/gi, (_match, unicode, byte) => {
    var _a;
    return String.fromCharCode(parseInt((_a = unicode != null ? unicode : byte) != null ? _a : "0", 16));
  });
}

// src/desktop-files.ts
async function copyExternalImage(app, source, destination) {
  if (!import_obsidian2.Platform.isDesktop) {
    new import_obsidian2.Notice("Copying images from Zotero storage requires the desktop app");
    return false;
  }
  const path = vaultRelativePath(destination);
  if (await app.vault.adapter.exists(path)) return true;
  const fs = await loadNodeFs();
  const bytes = await fs.promises.readFile(source);
  const folder = path.split("/").slice(0, -1).join("/");
  if (folder && !await app.vault.adapter.exists(folder)) await app.vault.adapter.mkdir(folder);
  await app.vault.adapter.writeBinary(path, Uint8Array.from(bytes).buffer);
  return true;
}
async function openExternalPdf(path) {
  if (!import_obsidian2.Platform.isDesktop) return false;
  if (/^file:\/\//i.test(path)) {
    const url = new URL(path);
    if (url.hostname) return false;
    path = decodeURIComponent(url.pathname).replace(/^\/([A-Za-z]:\/)/, "$1");
  }
  if (!/^(?:\/(?!\/)|[a-z]:\/)/i.test(path) || !/\.pdf$/i.test(path)) return false;
  const fs = await loadNodeFs();
  if (!fs.existsSync(path) || !fs.statSync(path).isFile()) return false;
  const { shell } = await loadElectronShell();
  const error = await shell.openPath(path);
  if (error) throw new Error(error);
  return true;
}

// src/library-filter.ts
var FILTER_NONE_VALUE = "__none__";
var ADDED_RANGE_DAYS = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
  "365d": 365
};
var ADDED_RANGE_LABELS = {
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  "90d": "Last 90 days",
  "365d": "Last year"
};
function createDefaultLibraryFilterState() {
  return {
    collection: "",
    tag: "",
    itemType: "",
    publication: "",
    yearFrom: "",
    yearTo: "",
    author: "",
    addedRange: "",
    hasPdf: "any",
    hasNote: "any",
    hasZoteroNotes: "any",
    hasDoi: "any"
  };
}
function getEntryCollections(entry) {
  if (Array.isArray(entry.collectionsArray)) {
    return entry.collectionsArray.map((value) => value.trim()).filter(Boolean);
  }
  const raw = String(entry.collections || "").trim();
  if (raw === "") return [];
  return raw.split(/[;,]/).map((value) => value.trim()).filter(Boolean);
}
function getEntryDoi(entry) {
  var _a;
  const raw = entry.rawEntry;
  if (!raw) return "";
  const doi = (_a = raw.DOI) != null ? _a : raw.doi;
  return typeof doi === "string" ? doi.trim() : "";
}
function entryHasPdf(entry) {
  return Boolean(entry.pdfLink || entry.pdfPath);
}
function entryHasObsidianNote(entry) {
  return entry.noteFile != null;
}
function entryHasZoteroNotes(entry) {
  var _a;
  const notes = (_a = entry.rawEntry) == null ? void 0 : _a.notes;
  return Array.isArray(notes) && notes.length > 0;
}
function entryHasDoi(entry) {
  return getEntryDoi(entry) !== "";
}
function parseEntryAddedTimestamp(entry) {
  const raw = String(entry.dateAdded || entry.dateAddedShort || "").trim();
  if (raw === "") return null;
  const normalized = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(raw) ? raw.replace(" ", "T") : raw;
  const parsed = Date.parse(normalized);
  if (Number.isFinite(parsed)) return parsed;
  const datePrefix = raw.slice(0, 10);
  const fallback = Date.parse(datePrefix);
  return Number.isFinite(fallback) ? fallback : null;
}
function buildEntryAuthorSearchText(entry) {
  var _a;
  const parts = [];
  if (entry.authors) parts.push(entry.authors);
  const creators = (_a = entry.rawEntry) == null ? void 0 : _a.creators;
  if (Array.isArray(creators)) {
    for (const creator of creators) {
      if (!creator) continue;
      if (creator.name) parts.push(creator.name);
      const first = (creator.firstName || "").trim();
      const last = (creator.lastName || "").trim();
      if (first || last) {
        parts.push(`${first} ${last}`.trim());
        parts.push(`${last}, ${first}`.trim());
      }
    }
  }
  return parts.join(" ").toLowerCase();
}
function matchesTriState(actual, filter) {
  if (filter === "any") return true;
  return filter === "yes" ? actual : !actual;
}
function parseNumericYear(value) {
  const trimmed = String(value || "").trim();
  if (!/^\d{4}$/.test(trimmed)) return null;
  const year = Number(trimmed);
  return Number.isFinite(year) && year > 0 ? year : null;
}
function sortByCountThenLabel(counts) {
  return Array.from(counts.entries()).map(([value, count]) => ({ value, label: value, count })).sort((first, second) => second.count - first.count || first.label.localeCompare(second.label));
}
function sortAlphabetically(counts) {
  return Array.from(counts.entries()).map(([value, count]) => ({ value, label: value, count })).sort((first, second) => first.label.localeCompare(second.label));
}
function buildLibraryFilterOptions(entries) {
  const collectionCounts = /* @__PURE__ */ new Map();
  const tagCounts = /* @__PURE__ */ new Map();
  const itemTypeCounts = /* @__PURE__ */ new Map();
  const publicationCounts = /* @__PURE__ */ new Map();
  const yearSet = /* @__PURE__ */ new Set();
  let uncollectedCount = 0;
  let untaggedCount = 0;
  let noPublicationCount = 0;
  for (const entry of entries) {
    const collections = [...new Set(getEntryCollections(entry))];
    if (collections.length === 0) {
      uncollectedCount += 1;
    } else {
      for (const name of collections) {
        collectionCounts.set(name, (collectionCounts.get(name) || 0) + 1);
      }
    }
    const tags = [...new Set((entry.tagsArray || []).map((tag) => tag.trim()).filter(Boolean))];
    if (tags.length === 0) {
      untaggedCount += 1;
    } else {
      for (const tag of tags) {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      }
    }
    const itemType = String(entry.itemType || "").trim();
    if (itemType !== "") {
      itemTypeCounts.set(itemType, (itemTypeCounts.get(itemType) || 0) + 1);
    }
    const publication = String(entry.publication || "").trim();
    if (publication === "") {
      noPublicationCount += 1;
    } else {
      publicationCounts.set(publication, (publicationCounts.get(publication) || 0) + 1);
    }
    const year = parseNumericYear(entry.year);
    if (year !== null) {
      yearSet.add(String(year));
    }
  }
  const years = Array.from(yearSet).sort((first, second) => Number(second) - Number(first));
  return {
    collections: sortAlphabetically(collectionCounts),
    uncollectedCount,
    tags: sortByCountThenLabel(tagCounts),
    untaggedCount,
    itemTypes: sortByCountThenLabel(itemTypeCounts),
    publications: sortByCountThenLabel(publicationCounts),
    noPublicationCount,
    years
  };
}
function matchesLibraryFilter(entry, state, nowMs = Date.now()) {
  if (state.collection !== "") {
    const collections = getEntryCollections(entry);
    if (state.collection === FILTER_NONE_VALUE) {
      if (collections.length > 0) return false;
    } else if (!collections.includes(state.collection)) {
      return false;
    }
  }
  if (state.tag !== "") {
    const tags = (entry.tagsArray || []).map((tag) => tag.trim()).filter(Boolean);
    if (state.tag === FILTER_NONE_VALUE) {
      if (tags.length > 0) return false;
    } else if (!tags.includes(state.tag)) {
      return false;
    }
  }
  if (state.itemType !== "") {
    if (String(entry.itemType || "").trim() !== state.itemType) return false;
  }
  if (state.publication !== "") {
    const publication = String(entry.publication || "").trim();
    if (state.publication === FILTER_NONE_VALUE) {
      if (publication !== "") return false;
    } else if (publication !== state.publication) {
      return false;
    }
  }
  const fromYear = parseNumericYear(state.yearFrom);
  const toYear = parseNumericYear(state.yearTo);
  if (fromYear !== null || toYear !== null) {
    const entryYear = parseNumericYear(entry.year);
    if (entryYear === null) return false;
    const minYear = fromYear !== null && toYear !== null ? Math.min(fromYear, toYear) : fromYear;
    const maxYear = fromYear !== null && toYear !== null ? Math.max(fromYear, toYear) : toYear;
    if (minYear !== null && entryYear < minYear) return false;
    if (maxYear !== null && entryYear > maxYear) return false;
  }
  const authorQuery = state.author.trim().toLowerCase();
  if (authorQuery !== "") {
    if (!buildEntryAuthorSearchText(entry).includes(authorQuery)) return false;
  }
  if (state.addedRange !== "") {
    const days = ADDED_RANGE_DAYS[state.addedRange];
    const timestamp = parseEntryAddedTimestamp(entry);
    if (timestamp === null) return false;
    const cutoff = nowMs - days * 864e5;
    if (timestamp < cutoff) return false;
  }
  if (!matchesTriState(entryHasObsidianNote(entry), state.hasNote)) return false;
  if (!matchesTriState(entryHasPdf(entry), state.hasPdf)) return false;
  if (!matchesTriState(entryHasZoteroNotes(entry), state.hasZoteroNotes)) return false;
  if (!matchesTriState(entryHasDoi(entry), state.hasDoi)) return false;
  return true;
}
function filterLibraryEntries(entries, query, state, nowMs = Date.now()) {
  const normalizedQuery = String(query || "").trim().toLowerCase();
  const hasFilters = hasActiveLibraryFilters(state);
  if (normalizedQuery === "" && !hasFilters) {
    return entries.slice();
  }
  return entries.filter((entry) => {
    if (normalizedQuery !== "" && !entry.searchText.includes(normalizedQuery)) {
      return false;
    }
    if (hasFilters && !matchesLibraryFilter(entry, state, nowMs)) {
      return false;
    }
    return true;
  });
}
function getActiveLibraryFilterChips(state) {
  const chips = [];
  if (state.collection !== "") {
    const value = state.collection === FILTER_NONE_VALUE ? "Uncollected" : state.collection;
    chips.push({
      key: "collection",
      label: "Collection",
      value,
      ariaLabel: `Remove Collection filter: ${value}`
    });
  }
  if (state.tag !== "") {
    const value = state.tag === FILTER_NONE_VALUE ? "Untagged" : state.tag;
    chips.push({
      key: "tag",
      label: "Tag",
      value,
      ariaLabel: `Remove Tag filter: ${value}`
    });
  }
  if (state.itemType !== "") {
    chips.push({
      key: "itemType",
      label: "Type",
      value: state.itemType,
      ariaLabel: `Remove Type filter: ${state.itemType}`
    });
  }
  if (state.publication !== "") {
    const value = state.publication === FILTER_NONE_VALUE ? "None" : state.publication;
    chips.push({
      key: "publication",
      label: "Publication",
      value,
      ariaLabel: `Remove Publication filter: ${value}`
    });
  }
  const fromYear = parseNumericYear(state.yearFrom);
  const toYear = parseNumericYear(state.yearTo);
  if (fromYear !== null || toYear !== null) {
    let value;
    if (fromYear !== null && toYear !== null) {
      const minYear = Math.min(fromYear, toYear);
      const maxYear = Math.max(fromYear, toYear);
      value = minYear === maxYear ? String(minYear) : `${minYear}\u2013${maxYear}`;
    } else if (fromYear !== null) {
      value = `\u2265 ${fromYear}`;
    } else {
      value = `\u2264 ${toYear}`;
    }
    chips.push({
      key: "year",
      label: "Year",
      value,
      ariaLabel: `Remove Year filter: ${value}`
    });
  }
  const author = state.author.trim();
  if (author !== "") {
    chips.push({
      key: "author",
      label: "Author",
      value: author,
      ariaLabel: `Remove Author filter: ${author}`
    });
  }
  if (state.addedRange !== "") {
    const value = ADDED_RANGE_LABELS[state.addedRange];
    chips.push({
      key: "addedRange",
      label: "Added",
      value,
      ariaLabel: `Remove Added filter: ${value}`
    });
  }
  if (state.hasNote !== "any") {
    const value = state.hasNote === "yes" ? "Has" : "None";
    chips.push({
      key: "hasNote",
      label: "Note",
      value,
      ariaLabel: `Remove Obsidian Note filter: ${value}`
    });
  }
  if (state.hasPdf !== "any") {
    const value = state.hasPdf === "yes" ? "Has" : "None";
    chips.push({
      key: "hasPdf",
      label: "PDF",
      value,
      ariaLabel: `Remove PDF filter: ${value}`
    });
  }
  if (state.hasZoteroNotes !== "any") {
    const value = state.hasZoteroNotes === "yes" ? "Has" : "None";
    chips.push({
      key: "hasZoteroNotes",
      label: "Zotero Notes",
      value,
      ariaLabel: `Remove Zotero Notes filter: ${value}`
    });
  }
  if (state.hasDoi !== "any") {
    const value = state.hasDoi === "yes" ? "Has" : "None";
    chips.push({
      key: "hasDoi",
      label: "DOI",
      value,
      ariaLabel: `Remove DOI filter: ${value}`
    });
  }
  return chips;
}
function countActiveLibraryFilters(state) {
  return getActiveLibraryFilterChips(state).length;
}
function hasActiveLibraryFilters(state) {
  return countActiveLibraryFilters(state) > 0;
}
function clearLibraryFilterChip(state, key) {
  const next2 = { ...state };
  switch (key) {
    case "collection":
      next2.collection = "";
      break;
    case "tag":
      next2.tag = "";
      break;
    case "itemType":
      next2.itemType = "";
      break;
    case "publication":
      next2.publication = "";
      break;
    case "year":
      next2.yearFrom = "";
      next2.yearTo = "";
      break;
    case "author":
      next2.author = "";
      break;
    case "addedRange":
      next2.addedRange = "";
      break;
    case "hasNote":
      next2.hasNote = "any";
      break;
    case "hasPdf":
      next2.hasPdf = "any";
      break;
    case "hasZoteroNotes":
      next2.hasZoteroNotes = "any";
      break;
    case "hasDoi":
      next2.hasDoi = "any";
      break;
  }
  return next2;
}

// src/library-table.ts
function escapeMarkdownTableCell(value) {
  return String(value || "").replace(/\r?\n+/g, " ").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
}
function getEntryNoteTitle(entry) {
  var _a, _b;
  return ((_a = entry.noteFile) == null ? void 0 : _a.basename) || ((_b = entry.notePathShort.split("/").pop()) == null ? void 0 : _b.replace(/\.md$/i, "")) || entry.citeKey;
}
function formatObsidianNoteLink(entry) {
  var _a;
  const noteTitle = getEntryNoteTitle(entry);
  const rawTarget = (((_a = entry.noteFile) == null ? void 0 : _a.path) || entry.notePathShort || noteTitle).replace(/\.md$/i, "");
  if (!rawTarget) return noteTitle;
  const targetBase = rawTarget.split("/").pop() || rawTarget;
  if (targetBase === noteTitle) {
    return `[[${rawTarget}]]`;
  }
  return `[[${rawTarget}|${noteTitle}]]`;
}
function formatActionsCell(entry) {
  const links = [];
  if (entry.pdfLink !== "") {
    links.push(`[PDF](${entry.pdfLink})`);
  }
  if (entry.url !== "") {
    links.push(`[Web](${entry.url})`);
  }
  if (entry.zoteroLink !== "") {
    links.push(`[Zotero](${entry.zoteroLink})`);
  }
  if (entry.noteFile != null) {
    const target = entry.noteFile.path.replace(/\.md$/i, "");
    links.push(`[[${target}|Note]]`);
  }
  return links.join(" \xB7 ");
}
function formatLibraryTableCell(entry, field) {
  if (field === "Obsidian Notes") {
    return escapeMarkdownTableCell(formatObsidianNoteLink(entry));
  }
  if (field === "citationKey") {
    return escapeMarkdownTableCell(entry.citeKey);
  }
  if (field === "date" || field === "Year") {
    return escapeMarkdownTableCell(entry.year);
  }
  if (field === "itemType" || field === "Type") {
    return escapeMarkdownTableCell(entry.itemType);
  }
  if (field === "title" || field === "Title") {
    return escapeMarkdownTableCell(entry.title);
  }
  if (field === "creators" || field === "Authors") {
    return escapeMarkdownTableCell(entry.authors);
  }
  if (field === "publicationTitle" || field === "Publication") {
    return escapeMarkdownTableCell(entry.publication);
  }
  if (field === "tags" || field === "Tags") {
    return escapeMarkdownTableCell(entry.tags);
  }
  if (field === "collections" || field === "Collections") {
    return escapeMarkdownTableCell(entry.collections);
  }
  if (field === "parentCollections" || field === "Parent Collections") {
    return escapeMarkdownTableCell(entry.parentCollections);
  }
  if (field === "dateAdded" || field === "Added") {
    return escapeMarkdownTableCell(entry.dateAddedShort);
  }
  if (field === "Actions") {
    return escapeMarkdownTableCell(formatActionsCell(entry));
  }
  return escapeMarkdownTableCell((entry.customFieldValues || {})[field] || "");
}
function resolveLibraryTableOutputPath(configuredPath, exportPath) {
  const trimmed = String(configuredPath || "").trim().replace(/^\/+/, "");
  let targetPath = trimmed;
  if (targetPath === "") {
    const normalizedExport = String(exportPath || "").trim().replace(/^\/+|\/+$/g, "");
    targetPath = normalizedExport ? `${normalizedExport}/Zotero Library Table.md` : "Zotero Library Table.md";
  }
  if (!targetPath.toLowerCase().endsWith(".md")) {
    targetPath = `${targetPath}.md`;
  }
  return targetPath;
}
function yamlQuote(value) {
  return JSON.stringify(value);
}
function renderLibraryTableMarkdown(options) {
  const {
    entries,
    columns,
    normalizeColumn,
    resolveColumnField,
    compareEntries,
    sortColumn,
    sortDirection,
    bibPath,
    generatedAt = /* @__PURE__ */ new Date()
  } = options;
  const normalizedSortColumn = normalizeColumn(sortColumn || "Added");
  const sortedEntries = entries.slice().sort(
    (first, second) => compareEntries(first, second, normalizedSortColumn, sortDirection)
  );
  const resolvedColumns = columns.map((columnString) => {
    const normalized = normalizeColumn(columnString);
    const label = normalized.split("|")[0] || normalized;
    const field = resolveColumnField(normalized);
    return {
      label: escapeMarkdownTableCell(label),
      field
    };
  });
  const years = sortedEntries.map((entry) => Number(entry.year)).filter((year) => Number.isFinite(year) && year > 0);
  const tags = [...new Set(sortedEntries.flatMap((entry) => entry.tagsArray))];
  const publications = [...new Set(sortedEntries.map((entry) => entry.publication).filter((value) => value !== ""))];
  const yearSummary = years.length > 0 ? `${Math.min(...years)}-${Math.max(...years)}` : "N/A";
  const sourceLabel = bibPath || "My Library.json";
  const headerRow = `| ${resolvedColumns.map((col) => col.label).join(" | ")} |`;
  const separatorRow = `| ${resolvedColumns.map(() => "---").join(" | ")} |`;
  const bodyRows = sortedEntries.map((entry) => {
    const cells = resolvedColumns.map((col) => formatLibraryTableCell(entry, col.field));
    return `| ${cells.join(" | ")} |`;
  });
  const lines = [
    "---",
    `source: ${yamlQuote(sourceLabel)}`,
    `references: ${sortedEntries.length}`,
    `years: ${yamlQuote(yearSummary)}`,
    `tags_count: ${tags.length}`,
    `publications_count: ${publications.length}`,
    `sort_column: ${yamlQuote(normalizedSortColumn)}`,
    `sort_direction: ${yamlQuote(sortDirection)}`,
    `updated: ${yamlQuote(generatedAt.toISOString())}`,
    "---",
    "",
    "# Zotero Library Table",
    "",
    `> Generated by Zotero Lib View \xB7 Source: \`${sourceLabel}\` \xB7 References: ${sortedEntries.length} \xB7 Years: ${yearSummary} \xB7 Tags: ${tags.length} \xB7 Publications: ${publications.length}`,
    "",
    headerRow,
    separatorRow,
    ...bodyRows,
    ""
  ];
  return lines.join("\n");
}
var MIN_LIBRARY_COLUMN_WIDTH = 56;
var MAX_LIBRARY_COLUMN_WIDTH = 1200;
var DEFAULT_LIBRARY_COLUMN_WIDTH = 160;
var MAX_AUTO_LIBRARY_COLUMN_WIDTH = 360;
var MAX_AUTO_EXPAND_LIBRARY_COLUMN_WIDTH = 640;
var CELL_HORIZONTAL_PADDING_PX = 26;
var HEADER_EXTRA_WIDTH_PX = 48;
var MAX_ESTIMATE_SAMPLE_ROWS = 500;
var MAX_ESTIMATE_TEXT_CHARS = 160;
var DISALLOWED_WIDTH_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
function clampLibraryColumnWidth(width) {
  if (!Number.isFinite(width)) return DEFAULT_LIBRARY_COLUMN_WIDTH;
  return Math.min(MAX_LIBRARY_COLUMN_WIDTH, Math.max(MIN_LIBRARY_COLUMN_WIDTH, Math.round(width)));
}
function estimateTextPixelWidth(text2) {
  const value = String(text2 || "").trim();
  if (value === "") return 0;
  const sample = value.length > MAX_ESTIMATE_TEXT_CHARS ? value.slice(0, MAX_ESTIMATE_TEXT_CHARS) : value;
  let width = 0;
  for (let index = 0; index < sample.length; index++) {
    const code = sample.charCodeAt(index);
    if (code >= 11904) {
      width += 13.5;
    } else if (code === 32 || code === 44 || code === 45 || code === 46 || code === 47 || code === 58 || code === 59 || code === 105 || code === 108 || code === 73 || code === 49 || code === 124) {
      width += 4.5;
    } else if (code >= 65 && code <= 90 || code === 64 || code === 37) {
      width += 8.6;
    } else {
      width += 7.4;
    }
  }
  return Math.ceil(width);
}
function estimateActionsCellWidth(entry) {
  const buttonWidths = [];
  if (entry.pdfLink || entry.pdfPath) buttonWidths.push(48, 76);
  if (entry.url !== "") buttonWidths.push(52);
  if (entry.zoteroLink !== "") buttonWidths.push(64);
  buttonWidths.push(entry.noteFile != null ? 54 : 64);
  const gaps = Math.max(0, buttonWidths.length - 1) * 6;
  return buttonWidths.reduce((sum, width) => sum + width, 0) + gaps + CELL_HORIZONTAL_PADDING_PX;
}
function getEntryDisplayCellText(entry, field) {
  if (field === "Obsidian Notes") {
    return getEntryNoteTitle(entry);
  }
  if (field === "citationKey") return entry.citeKey;
  if (field === "date" || field === "Year") return entry.year;
  if (field === "itemType" || field === "Type") return entry.itemType;
  if (field === "title" || field === "Title") return entry.title;
  if (field === "creators" || field === "Authors") return entry.authors;
  if (field === "publicationTitle" || field === "Publication") return entry.publication;
  if (field === "tags" || field === "Tags") return entry.tags;
  if (field === "collections" || field === "Collections") return entry.collections;
  if (field === "parentCollections" || field === "Parent Collections") return entry.parentCollections;
  if (field === "dateAdded" || field === "Added") return entry.dateAddedShort;
  return (entry.customFieldValues || {})[field] || "";
}
function estimateLibraryColumnWidths(entries, columns, normalizeColumn, resolveColumnField) {
  const sampleEntries = entries.length > MAX_ESTIMATE_SAMPLE_ROWS ? entries.slice(0, MAX_ESTIMATE_SAMPLE_ROWS) : entries;
  return columns.map((columnString) => {
    const normalized = normalizeColumn(columnString);
    const label = normalized.split("|")[0] || normalized;
    const field = resolveColumnField(normalized);
    let maxWidth = Math.max(MIN_LIBRARY_COLUMN_WIDTH, estimateTextPixelWidth(label) + HEADER_EXTRA_WIDTH_PX);
    for (const entry of sampleEntries) {
      const cellWidth = field === "Actions" ? estimateActionsCellWidth(entry) : estimateTextPixelWidth(getEntryDisplayCellText(entry, field)) + CELL_HORIZONTAL_PADDING_PX;
      if (cellWidth > maxWidth) {
        maxWidth = cellWidth;
      }
    }
    return clampLibraryColumnWidth(maxWidth);
  });
}
function sanitizeLibraryColumnWidths(raw, normalizeColumn = (column) => column) {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  const entries = [];
  for (const [key, value] of Object.entries(raw)) {
    const trimmedKey = key.trim();
    if (trimmedKey === "" || DISALLOWED_WIDTH_KEYS.has(trimmedKey)) continue;
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) continue;
    const normalizedKey = normalizeColumn(trimmedKey);
    if (normalizedKey === "" || DISALLOWED_WIDTH_KEYS.has(normalizedKey)) continue;
    entries.push([normalizedKey, clampLibraryColumnWidth(value)]);
  }
  return Object.fromEntries(entries);
}
function shrinkColumns(widths, indices, excess) {
  let capacity = indices.reduce((sum, index) => sum + widths[index] - MIN_LIBRARY_COLUMN_WIDTH, 0);
  for (const index of indices) {
    if (capacity <= 0 || excess <= 0) break;
    const room = widths[index] - MIN_LIBRARY_COLUMN_WIDTH;
    const reduction = Math.min(room, Math.round(excess * room / capacity));
    widths[index] -= reduction;
    excess -= reduction;
    capacity -= room;
  }
  return excess;
}
function resolveLibraryColumnWidths(columns, savedWidths, normalizeColumn, naturalWidths, containerWidth) {
  const widthsMap = savedWidths || {};
  let hasCustomWidths = false;
  const desiredExpand = [];
  const autoIndices = [];
  const widths = columns.map((columnString, index) => {
    const normalized = normalizeColumn(columnString);
    const saved = index < columns.length - 1 && Object.prototype.hasOwnProperty.call(widthsMap, normalized) ? widthsMap[normalized] : void 0;
    if (typeof saved === "number" && Number.isFinite(saved) && saved > 0) {
      hasCustomWidths = true;
      desiredExpand.push(0);
      return clampLibraryColumnWidth(saved);
    }
    autoIndices.push(index);
    const rawNatural = naturalWidths == null ? void 0 : naturalWidths[index];
    const naturalWidth = typeof rawNatural === "number" && Number.isFinite(rawNatural) && rawNatural > 0 ? Math.max(MIN_LIBRARY_COLUMN_WIDTH, Math.ceil(rawNatural)) : DEFAULT_LIBRARY_COLUMN_WIDTH;
    const baseWidth = clampLibraryColumnWidth(Math.min(MAX_AUTO_LIBRARY_COLUMN_WIDTH, naturalWidth));
    const maxExpandedWidth = clampLibraryColumnWidth(Math.min(MAX_AUTO_EXPAND_LIBRARY_COLUMN_WIDTH, naturalWidth));
    desiredExpand.push(Math.max(0, maxExpandedWidth - baseWidth));
    return baseWidth;
  });
  if (typeof containerWidth === "number" && Number.isFinite(containerWidth) && containerWidth > 0 && widths.length > 0) {
    const targetTotal = Math.floor(containerWidth);
    const currentTotal = widths.reduce((sum, width) => sum + width, 0);
    const extraSpace = targetTotal - currentTotal;
    const totalDesired = desiredExpand.reduce((sum, want) => sum + want, 0);
    if (extraSpace > 0 && totalDesired > 0) {
      const budget = Math.min(extraSpace, totalDesired);
      let remaining = budget;
      desiredExpand.forEach((want, index) => {
        if (want <= 0 || remaining <= 0) return;
        const share = Math.min(want, remaining, Math.floor(budget * want / totalDesired));
        widths[index] = clampLibraryColumnWidth(widths[index] + share);
        remaining -= share;
      });
      for (let index = 0; index < desiredExpand.length && remaining > 0; index++) {
        if (desiredExpand[index] <= 0) continue;
        const maxAllowed = clampLibraryColumnWidth(Math.min(MAX_AUTO_EXPAND_LIBRARY_COLUMN_WIDTH, Math.ceil((naturalWidths == null ? void 0 : naturalWidths[index]) || DEFAULT_LIBRARY_COLUMN_WIDTH)));
        const headroom = Math.max(0, maxAllowed - widths[index]);
        if (headroom > 0) {
          const extra = Math.min(headroom, remaining);
          widths[index] = clampLibraryColumnWidth(widths[index] + extra);
          remaining -= extra;
        }
      }
    }
    const gap = targetTotal - widths.reduce((sum, width) => sum + width, 0);
    if (gap >= 0) {
      widths[widths.length - 1] += gap;
    } else {
      const excess = shrinkColumns(widths, autoIndices, -gap);
      if (excess > 0) shrinkColumns(widths, widths.map((_, index) => index), excess);
    }
  }
  const totalWidth = widths.reduce((sum, width) => sum + width, 0);
  return { hasCustomWidths, widths, totalWidth };
}
function resizeLibraryColumnWidths(baseWidths, columnIndex, targetWidth, containerWidth) {
  const last = baseWidths.length - 1;
  if (columnIndex < 0 || columnIndex >= last) return baseWidths.slice();
  const widths = baseWidths.map((width) => Math.max(MIN_LIBRARY_COLUMN_WIDTH, Math.round(width)));
  widths[columnIndex] = clampLibraryColumnWidth(targetWidth);
  if (typeof containerWidth === "number" && Number.isFinite(containerWidth) && containerWidth > 0) {
    const gap = Math.floor(containerWidth) - widths.reduce((sum, width) => sum + width, 0);
    widths[last] += gap;
    if (widths[last] < MIN_LIBRARY_COLUMN_WIDTH) {
      const excess = MIN_LIBRARY_COLUMN_WIDTH - widths[last];
      widths[last] = MIN_LIBRARY_COLUMN_WIDTH;
      const right = widths.map((_, index) => index).slice(columnIndex + 1, last);
      const remaining = shrinkColumns(widths, right, excess);
      widths[columnIndex] = Math.max(MIN_LIBRARY_COLUMN_WIDTH, widths[columnIndex] - remaining);
    }
  }
  return widths;
}

// src/pdf-sync.ts
var import_obsidian3 = require("obsidian");

// src/sources/zotero-normalizer.ts
var NON_TOP_LEVEL_TYPES = /* @__PURE__ */ new Set(["attachment", "note", "annotation"]);
function normalizeZoteroDateToIso(value) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(trimmed)) {
    return trimmed.replace(" ", "T") + "Z";
  }
  return trimmed;
}
function decodeFileUriToPath(fileUri) {
  const trimmed = fileUri.trim();
  if (!trimmed) return "";
  if (!trimmed.toLowerCase().startsWith("file://")) return trimmed;
  try {
    const url = new URL(trimmed);
    let pathname = decodeURIComponent(url.pathname);
    if (/^\/[A-Za-z]:\//.test(pathname)) {
      pathname = pathname.slice(1);
    }
    return pathname;
  } catch (e) {
    return trimmed.replace(/^file:\/\//i, "");
  }
}
function zoteroAnnotationTypeFromCode(code) {
  switch (code) {
    case 1:
      return "highlight";
    case 2:
      return "note";
    case 3:
      return "image";
    case 4:
      return "ink";
    case 5:
      return "underline";
    case 6:
      return "text";
    default:
      return "highlight";
  }
}
function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function buildShortCitationLabel(creators, date, pageLabel) {
  const authors = creators.filter((c) => c.creatorType === "author");
  const list = authors.length > 0 ? authors : creators;
  let authorPart = "Unknown";
  if (list.length === 1) {
    authorPart = list[0].lastName || list[0].name || list[0].firstName || "Unknown";
  } else if (list.length === 2) {
    const a = list[0].lastName || list[0].name || list[0].firstName || "";
    const b = list[1].lastName || list[1].name || list[1].firstName || "";
    authorPart = [a, b].filter(Boolean).join(" and ") || "Unknown";
  } else if (list.length > 2) {
    const first = list[0].lastName || list[0].name || list[0].firstName || "Unknown";
    authorPart = `${first} et al.`;
  }
  const yearMatch = (date || "").match(/\d{4}/);
  const yearPart = yearMatch ? yearMatch[0] : "";
  const pagePart = pageLabel ? `p. ${pageLabel}` : "";
  return [authorPart, yearPart, pagePart].filter(Boolean).join(", ");
}
function parsePositionJson(positionRaw) {
  if (!positionRaw) return { pageIndex: 0 };
  try {
    const parsed = JSON.parse(positionRaw);
    if (isRecord(parsed)) return parsed;
  } catch (e) {
  }
  return { pageIndex: 0 };
}
function synthesizeAnnotationNoteHtml(options) {
  const { parentItemKey, creators, date, annotations, existingNotes } = options;
  if (annotations.length === 0) return null;
  const existingDecodedNotes = existingNotes.map((n) => {
    try {
      return decodeURIComponent(n.note);
    } catch (e) {
      return n.note;
    }
  });
  const missingAnnotations = annotations.filter((ann) => {
    if (!ann.key) return false;
    const alreadyExported = existingDecodedNotes.some((text2) => text2.includes(ann.key));
    return !alreadyExported;
  }).sort((a, b) => (a.sortIndex || "").localeCompare(b.sortIndex || "") || a.key.localeCompare(b.key));
  if (missingAnnotations.length === 0) return null;
  const paragraphs = [];
  let latestModified = "";
  let earliestAdded = "";
  const allTags = /* @__PURE__ */ new Set();
  for (const ann of missingAnnotations) {
    if (ann.dateModified && ann.dateModified > latestModified) latestModified = ann.dateModified;
    if (ann.dateAdded && (!earliestAdded || ann.dateAdded < earliestAdded)) earliestAdded = ann.dateAdded;
    for (const tag of ann.tags) {
      if (tag) allTags.add(tag);
    }
    const position = parsePositionJson(ann.position);
    const attachmentURI = `http://zotero.org/users/local/0/items/${ann.parentAttachmentKey}`;
    const annotationData = {
      attachmentURI,
      annotationKey: ann.key,
      color: ann.color || "#ffd400",
      pageLabel: ann.pageLabel || "",
      position
    };
    const encodedData = encodeURIComponent(JSON.stringify(annotationData));
    const citationLabel = escapeHtml(buildShortCitationLabel(creators, date, ann.pageLabel));
    const commentPart = ann.comment.trim() ? ` ${escapeHtml(ann.comment.trim())}` : "";
    if (ann.annotationType === "image") {
      paragraphs.push(
        `<p><img data-attachment-key="${escapeHtml(ann.key)}" data-annotation="${encodedData}" /> <span class="citation">(<span class="citation-item">${citationLabel}</span>)</span>${commentPart}</p>`
      );
    } else {
      const quotedText = ann.text.trim() ? `\u201C${escapeHtml(ann.text.trim())}\u201D` : "";
      paragraphs.push(
        `<p><span class="highlight" data-annotation="${encodedData}">${quotedText}</span> <span class="citation">(<span class="citation-item">${citationLabel}</span>)</span>${commentPart}</p>`
      );
    }
  }
  const html = `<div data-schema-version="8"><h1>Annotations</h1>${paragraphs.join("\n")}</div>`;
  return {
    key: `ANNOTATIONS_${parentItemKey}`,
    parentItemKey,
    note: html,
    dateAdded: earliestAdded,
    dateModified: latestModified,
    tags: Array.from(allTags),
    uri: `http://zotero.org/users/local/0/items/${parentItemKey}`,
    version: 0
  };
}
function buildBibDataFromNormalized(options) {
  const {
    items,
    attachments,
    notes,
    annotations,
    collections: rawCollections,
    bbtCitationKeys,
    sourceVersion
  } = options;
  const attachmentsByParent = /* @__PURE__ */ new Map();
  const attachmentParentMap = /* @__PURE__ */ new Map();
  for (const att of attachments) {
    if (!att.parentItemKey) continue;
    attachmentParentMap.set(att.key, att.parentItemKey);
    const list = attachmentsByParent.get(att.parentItemKey);
    if (list) list.push(att);
    else attachmentsByParent.set(att.parentItemKey, [att]);
  }
  const notesByParent = /* @__PURE__ */ new Map();
  for (const note of notes) {
    if (!note.parentItemKey) continue;
    const list = notesByParent.get(note.parentItemKey);
    if (list) list.push(note);
    else notesByParent.set(note.parentItemKey, [note]);
  }
  const annotationsByTopParent = /* @__PURE__ */ new Map();
  for (const ann of annotations) {
    const topParentKey = attachmentParentMap.get(ann.parentAttachmentKey);
    if (!topParentKey) continue;
    const list = annotationsByTopParent.get(topParentKey);
    if (list) list.push(ann);
    else annotationsByTopParent.set(topParentKey, [ann]);
  }
  const collections = {};
  const childCollectionKeys = /* @__PURE__ */ new Map();
  for (const col of rawCollections) {
    if (col.parentKey) {
      const children = childCollectionKeys.get(col.parentKey);
      if (children) children.push(col.key);
      else childCollectionKeys.set(col.parentKey, [col.key]);
    }
  }
  const collectionItemSets = /* @__PURE__ */ new Map();
  for (const col of rawCollections) {
    collectionItemSets.set(col.key, new Set(col.itemKeys));
  }
  const references = [];
  for (const item of items) {
    if (NON_TOP_LEVEL_TYPES.has(item.itemType)) continue;
    for (const colKey of item.collectionKeys) {
      const itemSet = collectionItemSets.get(colKey);
      if (itemSet) itemSet.add(item.itemKey);
    }
    const citationKey = resolveCitationKey({
      nativeCitationKey: item.fields.citationKey,
      extra: item.fields.extra,
      bbtCitationKey: bbtCitationKeys == null ? void 0 : bbtCitationKeys.get(item.itemKey),
      itemKey: item.itemKey
    });
    const itemAttachments = attachmentsByParent.get(item.itemKey) || [];
    const itemNotes = [...notesByParent.get(item.itemKey) || []];
    const itemAnnotations = annotationsByTopParent.get(item.itemKey) || [];
    const synthesizedNote = synthesizeAnnotationNoteHtml({
      parentItemKey: item.itemKey,
      creators: item.creators,
      date: item.fields.date || "",
      annotations: itemAnnotations,
      existingNotes: itemNotes
    });
    if (synthesizedNote) {
      itemNotes.push(synthesizedNote);
    }
    const record = {
      ...item.fields,
      id: typeof item.itemID === "number" ? item.itemID : 0,
      itemID: item.itemID,
      itemKey: item.itemKey,
      citationKey,
      citeKey: citationKey,
      itemType: item.itemType,
      dateAdded: item.dateAdded,
      dateModified: item.dateModified,
      creators: item.creators,
      tags: item.tags.map((tag) => ({ tag })),
      zoteroTags: item.tags,
      uri: item.uri,
      select: item.select,
      attachments: itemAttachments.map((att) => ({
        key: att.key,
        dateAdded: att.dateAdded,
        dateModified: att.dateModified,
        itemType: "attachment",
        path: att.path,
        ...att.rawPath ? { rawPath: att.rawPath } : {},
        ...att.filename ? { filename: att.filename } : {},
        ...att.linkMode ? { linkMode: att.linkMode } : {},
        ...att.url ? { url: att.url } : {},
        relations: [],
        select: att.select,
        tags: att.tags,
        title: att.title,
        uri: att.uri,
        contentType: att.contentType
      })),
      notes: itemNotes.map((note) => ({
        dateAdded: note.dateAdded,
        dateModified: note.dateModified,
        itemType: "note",
        key: note.key,
        note: note.note,
        parentItem: note.parentItemKey,
        relations: [],
        tags: note.tags,
        uri: note.uri,
        version: note.version
      }))
    };
    references.push(createReference(record));
  }
  for (const col of rawCollections) {
    const itemsArray = Array.from(collectionItemSets.get(col.key) || []);
    const parsed = {
      key: col.key,
      name: col.name,
      parent: col.parentKey,
      items: itemsArray,
      collections: childCollectionKeys.get(col.key) || []
    };
    Object.defineProperty(collections, col.key, { value: parsed, enumerable: true });
  }
  return {
    items: references,
    collections,
    version: sourceVersion
  };
}
function readString(record, key) {
  const value = record[key];
  return typeof value === "string" ? value : "";
}
function readNumber(record, key) {
  const value = record[key];
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}
function readTagsFromApi(raw) {
  if (!Array.isArray(raw)) return [];
  const tags = [];
  for (const entry of raw) {
    if (typeof entry === "string" && entry.trim()) {
      tags.push(entry.trim());
    } else if (isRecord(entry) && typeof entry.tag === "string" && entry.tag.trim()) {
      tags.push(entry.tag.trim());
    }
  }
  return tags;
}
function readCreatorsFromApi(raw) {
  if (!Array.isArray(raw)) return [];
  const creators = [];
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    const creatorType = readString(entry, "creatorType") || "author";
    const name = readString(entry, "name");
    const firstName = readString(entry, "firstName");
    const lastName = readString(entry, "lastName");
    if (name) {
      creators.push({ creatorType, name });
    } else {
      creators.push({
        creatorType,
        ...firstName ? { firstName } : {},
        ...lastName ? { lastName } : {}
      });
    }
  }
  return creators;
}
function extractEnclosurePathFromApi(entry, data) {
  if (isRecord(entry.links) && isRecord(entry.links.enclosure)) {
    const href = readString(entry.links.enclosure, "href");
    if (href) {
      return decodeFileUriToPath(href);
    }
  }
  const rawPath = readString(data, "path");
  if (rawPath) return decodeFileUriToPath(rawPath);
  return readString(data, "filename");
}
var API_RESERVED_DATA_KEYS = /* @__PURE__ */ new Set([
  "key",
  "version",
  "itemType",
  "creators",
  "tags",
  "collections",
  "relations",
  "dateAdded",
  "dateModified",
  "parentItem"
]);
function buildBibDataFromLocalApiPayloads(rawItems, rawCollections, sourceVersion, bbtCitationKeys) {
  const items = [];
  const attachments = [];
  const notes = [];
  const annotations = [];
  const collections = [];
  for (const rawCol of rawCollections) {
    if (!isRecord(rawCol)) continue;
    const data = isRecord(rawCol.data) ? rawCol.data : rawCol;
    const key = readString(data, "key") || readString(rawCol, "key");
    if (!key) continue;
    const name = readString(data, "name");
    const parentRaw = data.parentCollection;
    const parentKey = typeof parentRaw === "string" ? parentRaw : "";
    collections.push({
      key,
      name,
      parentKey,
      itemKeys: []
    });
  }
  for (const rawItem of rawItems) {
    if (!isRecord(rawItem)) continue;
    const data = isRecord(rawItem.data) ? rawItem.data : rawItem;
    const key = readString(data, "key") || readString(rawItem, "key");
    const itemType = readString(data, "itemType");
    if (!key || !itemType) continue;
    const dateAdded = normalizeZoteroDateToIso(readString(data, "dateAdded"));
    const dateModified = normalizeZoteroDateToIso(readString(data, "dateModified"));
    const version = readNumber(data, "version") || readNumber(rawItem, "version");
    const tags = readTagsFromApi(data.tags);
    const uri = isRecord(rawItem.links) && isRecord(rawItem.links.alternate) && readString(rawItem.links.alternate, "href") || `http://zotero.org/users/local/0/items/${key}`;
    const select = `zotero://select/library/items/${key}`;
    if (itemType === "attachment") {
      const linkMode = normalizeAttachmentLinkMode(data.linkMode);
      const rawPath = readString(data, "path");
      const filename = readString(data, "filename");
      const attachmentUrl = readString(data, "url");
      attachments.push({
        key,
        parentItemKey: readString(data, "parentItem"),
        title: readString(data, "title") || filename,
        path: extractEnclosurePathFromApi(rawItem, data),
        ...rawPath ? { rawPath } : {},
        ...filename ? { filename } : {},
        ...linkMode ? { linkMode } : {},
        ...attachmentUrl ? { url: attachmentUrl } : {},
        contentType: readString(data, "contentType"),
        dateAdded,
        dateModified,
        tags,
        uri,
        select
      });
      continue;
    }
    if (itemType === "note") {
      notes.push({
        key,
        parentItemKey: readString(data, "parentItem"),
        note: readString(data, "note"),
        dateAdded,
        dateModified,
        tags,
        uri,
        version
      });
      continue;
    }
    if (itemType === "annotation") {
      annotations.push({
        key,
        parentAttachmentKey: readString(data, "parentItem"),
        annotationType: readString(data, "annotationType") || "highlight",
        text: readString(data, "annotationText"),
        comment: readString(data, "annotationComment"),
        color: readString(data, "annotationColor") || "#ffd400",
        pageLabel: readString(data, "annotationPageLabel"),
        sortIndex: readString(data, "annotationSortIndex"),
        position: readString(data, "annotationPosition"),
        dateAdded,
        dateModified,
        tags,
        version
      });
      continue;
    }
    const fields = {};
    for (const [fieldKey, fieldValue] of Object.entries(data)) {
      if (API_RESERVED_DATA_KEYS.has(fieldKey)) continue;
      if (typeof fieldValue === "string" || typeof fieldValue === "number") {
        fields[fieldKey] = String(fieldValue);
      }
    }
    const collectionKeys = Array.isArray(data.collections) ? data.collections.filter((v) => typeof v === "string" && v.length > 0) : [];
    items.push({
      itemID: key,
      itemKey: key,
      itemType,
      dateAdded,
      dateModified,
      version,
      fields,
      creators: readCreatorsFromApi(data.creators),
      tags,
      collectionKeys,
      uri,
      select
    });
  }
  return buildBibDataFromNormalized({
    items,
    attachments,
    notes,
    annotations,
    collections,
    bbtCitationKeys,
    sourceVersion
  });
}

// src/sources/zotero-local-api.ts
var DEFAULT_PAGE_LIMIT = 100;
function normalizeLocalApiBaseUrl(rawUrl) {
  const trimmed = (rawUrl || "").trim();
  const candidate = trimmed || DEFAULT_ZOTERO_LOCAL_API_URL;
  const withoutTrailing = candidate.replace(/\/+$/, "");
  return withoutTrailing.replace(/\/api(?:\/users\/\d+)?$/i, "");
}
function getHeaderCaseInsensitive(headers, targetName) {
  const lowered = targetName.toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === lowered) return value;
  }
  return "";
}
async function fetchPaginatedJsonArray(endpointUrl, httpGet) {
  const rows = [];
  let start = 0;
  let libraryVersion = "";
  while (true) {
    const separator = endpointUrl.includes("?") ? "&" : "?";
    const pageUrl = `${endpointUrl}${separator}limit=${DEFAULT_PAGE_LIMIT}&start=${start}`;
    const response = await httpGet(pageUrl);
    if (response.status < 200 || response.status >= 300) {
      throw new Error(
        `Zotero Local API returned HTTP ${response.status} for ${pageUrl}. Make sure Zotero 7+ is running and "Allow other applications on this computer to communicate with Zotero" is enabled in Settings -> Advanced.`
      );
    }
    const headerVersion = getHeaderCaseInsensitive(response.headers, "Last-Modified-Version");
    if (headerVersion) libraryVersion = headerVersion;
    let parsed;
    try {
      parsed = JSON.parse(response.text);
    } catch (e) {
      throw new Error(`Invalid JSON received from Zotero Local API at ${pageUrl}`);
    }
    if (!Array.isArray(parsed)) {
      throw new Error(`Unexpected response payload from Zotero Local API at ${pageUrl}`);
    }
    rows.push(...parsed);
    const totalHeader = getHeaderCaseInsensitive(response.headers, "Total-Results");
    const totalResults = totalHeader ? Number(totalHeader) : Number.NaN;
    if (parsed.length < DEFAULT_PAGE_LIMIT) {
      break;
    }
    if (Number.isFinite(totalResults) && rows.length >= totalResults) {
      break;
    }
    start += parsed.length;
  }
  return { rows, libraryVersion };
}
async function fetchZoteroLocalApiBibData(rawBaseUrl, httpGet, bbtCitationKeys) {
  const baseUrl = normalizeLocalApiBaseUrl(rawBaseUrl);
  const [collectionsResult, itemsResult] = await Promise.all([
    fetchPaginatedJsonArray(`${baseUrl}/api/users/0/collections`, httpGet),
    fetchPaginatedJsonArray(`${baseUrl}/api/users/0/items`, httpGet)
  ]);
  const libraryVersion = itemsResult.libraryVersion || collectionsResult.libraryVersion || "";
  const data = buildBibDataFromLocalApiPayloads(
    itemsResult.rows,
    collectionsResult.rows,
    libraryVersion ? `zotero-local-api:${libraryVersion}` : "zotero-local-api",
    bbtCitationKeys
  );
  return {
    data,
    baseUrl,
    libraryVersion
  };
}
async function desktopNodeHttpGet(url) {
  const parsed = new URL(url);
  const isHttps = parsed.protocol === "https:";
  const transport = await loadNodeHttpTransport(isHttps);
  const hostnameLower = parsed.hostname.toLowerCase();
  const forceIpv4 = hostnameLower === "localhost" || hostnameLower === "127.0.0.1";
  return await new Promise((resolve, reject) => {
    const req = transport.request(
      {
        protocol: parsed.protocol,
        hostname: parsed.hostname,
        port: parsed.port || (isHttps ? 443 : 80),
        path: `${parsed.pathname}${parsed.search}`,
        method: "GET",
        ...forceIpv4 ? { family: 4 } : {},
        headers: {
          Accept: "application/json",
          "Zotero-API-Version": "3"
        },
        timeout: 15e3
      },
      (res) => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          body += typeof chunk === "string" ? chunk : new TextDecoder().decode(chunk);
        });
        res.on("end", () => {
          var _a;
          const headers = {};
          for (const [key, value] of Object.entries(res.headers)) {
            if (typeof value === "string") {
              headers[key] = value;
            } else if (Array.isArray(value)) {
              headers[key] = value.join(", ");
            }
          }
          resolve({
            status: (_a = res.statusCode) != null ? _a : 0,
            text: body,
            headers
          });
        });
      }
    );
    req.on("timeout", () => {
      req.destroy(new Error("Request timed out after 15s"));
    });
    req.on("error", (error) => {
      const detail = error instanceof Error ? error.message : String(error);
      reject(
        new Error(
          `Could not connect to Zotero Local API at ${url} (${detail}). Ensure Zotero 7+ is open and "Allow other applications on this computer to communicate with Zotero" is enabled in Settings -> Advanced.`
        )
      );
    });
    req.end();
  });
}
var DEFAULT_BINARY_MAX_REDIRECTS = 5;
var DEFAULT_BINARY_MAX_BYTES = 200 * 1024 * 1024;
var DEFAULT_BINARY_TIMEOUT_MS = 3e4;
async function desktopNodeHttpGetBinary(url, options = {}) {
  var _a, _b, _c, _d;
  const maxRedirects = (_a = options.maxRedirects) != null ? _a : DEFAULT_BINARY_MAX_REDIRECTS;
  const maxBytes = (_b = options.maxBytes) != null ? _b : DEFAULT_BINARY_MAX_BYTES;
  const timeoutMs = (_c = options.timeoutMs) != null ? _c : DEFAULT_BINARY_TIMEOUT_MS;
  const extraHeaders = (_d = options.headers) != null ? _d : {};
  let currentUrl = url;
  for (let hop = 0; hop <= maxRedirects; hop++) {
    const parsed = new URL(currentUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error(`Unsupported protocol for PDF download: ${parsed.protocol}`);
    }
    const isHttps = parsed.protocol === "https:";
    const transport = await loadNodeHttpTransport(isHttps);
    const hostnameLower = parsed.hostname.toLowerCase();
    const isLocalhost = hostnameLower === "localhost" || hostnameLower === "127.0.0.1";
    const result = await new Promise((resolve, reject) => {
      let settled = false;
      const finishError = (err) => {
        if (settled) return;
        settled = true;
        reject(err);
      };
      const req = transport.request(
        {
          protocol: parsed.protocol,
          hostname: parsed.hostname,
          port: parsed.port || (isHttps ? 443 : 80),
          path: `${parsed.pathname}${parsed.search}`,
          method: "GET",
          ...isLocalhost ? { family: 4 } : {},
          headers: {
            Accept: "application/pdf, application/octet-stream;q=0.9, */*;q=0.8",
            ...isLocalhost ? { "Zotero-API-Version": "3" } : {},
            ...extraHeaders
          },
          timeout: timeoutMs
        },
        (res) => {
          var _a2, _b2;
          const status = (_a2 = res.statusCode) != null ? _a2 : 0;
          const headers = {};
          for (const [key, value] of Object.entries(res.headers)) {
            if (typeof value === "string") {
              headers[key.toLowerCase()] = value;
            } else if (Array.isArray(value)) {
              headers[key.toLowerCase()] = value.join(", ");
            }
          }
          if (status >= 300 && status < 400 && headers.location) {
            (_b2 = res.resume) == null ? void 0 : _b2.call(res);
            if (!settled) {
              settled = true;
              resolve({ status, data: new Uint8Array(0), headers, finalUrl: currentUrl });
            }
            return;
          }
          const chunks = [];
          let totalBytes = 0;
          res.on("data", (chunk) => {
            const bytes = typeof chunk === "string" ? new TextEncoder().encode(chunk) : new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength);
            totalBytes += bytes.byteLength;
            if (totalBytes > maxBytes) {
              req.destroy(new Error(`PDF download exceeded limit of ${Math.round(maxBytes / (1024 * 1024))} MB`));
              return;
            }
            chunks.push(bytes);
          });
          res.on("error", (err) => finishError(err instanceof Error ? err : new Error(String(err))));
          res.on("end", () => {
            if (settled) return;
            settled = true;
            const merged = new Uint8Array(totalBytes);
            let offset = 0;
            for (const part of chunks) {
              merged.set(part, offset);
              offset += part.byteLength;
            }
            resolve({ status, data: merged, headers, finalUrl: currentUrl });
          });
        }
      );
      req.on("timeout", () => {
        req.destroy(new Error(`Request timed out after ${Math.round(timeoutMs / 1e3)}s`));
      });
      req.on("error", (error) => {
        finishError(error instanceof Error ? error : new Error(String(error)));
      });
      req.end();
    });
    if (result.status >= 300 && result.status < 400 && result.headers.location) {
      if (hop === maxRedirects) {
        throw new Error(`Too many redirects (>${maxRedirects}) while downloading ${url}`);
      }
      currentUrl = new URL(result.headers.location, currentUrl).href;
      continue;
    }
    return result;
  }
  throw new Error(`Failed to download ${url}`);
}

// src/sources/zotero-sqlite.ts
function asStr(value) {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}
function asNum(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}
function normalizeZoteroSqliteDate(value) {
  const trimmed = value.trim();
  const match = trimmed.match(/^\d{4}-\d{2}-\d{2}\s+(.+)$/);
  return match ? match[1].trim() : trimmed;
}
async function expandHomePath(rawPath) {
  const os = await loadNodeOs();
  const path = await loadNodePath();
  const trimmed = (rawPath || "").trim();
  if (!trimmed) {
    return path.join(os.homedir(), "Zotero");
  }
  if (trimmed === "~") {
    return os.homedir();
  }
  if (trimmed.startsWith("~/") || trimmed.startsWith("~\\")) {
    return path.join(os.homedir(), trimmed.slice(2));
  }
  return path.resolve(trimmed);
}
async function resolveSqliteDatabasePaths(configuredPath) {
  const fs = await loadNodeFs();
  const path = await loadNodePath();
  const resolved = await expandHomePath(configuredPath);
  if (resolved.toLowerCase().endsWith(".sqlite") || resolved.toLowerCase().endsWith(".db")) {
    return {
      zoteroDataDir: path.dirname(resolved),
      dbPath: resolved
    };
  }
  try {
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      return {
        zoteroDataDir: path.dirname(resolved),
        dbPath: resolved
      };
    }
  } catch (e) {
  }
  return {
    zoteroDataDir: resolved,
    dbPath: path.join(resolved, "zotero.sqlite")
  };
}
async function getSqliteSourceFingerprint(dbPath) {
  const fs = await loadNodeFs();
  if (!fs.existsSync(dbPath)) {
    throw new Error(`Zotero SQLite database not found at "${dbPath}".`);
  }
  const mainStat = fs.statSync(dbPath);
  let latestMtimeMs = mainStat.mtimeMs;
  const parts = [`main:${mainStat.mtimeMs}:${mainStat.size}`];
  const walPath = `${dbPath}-wal`;
  if (fs.existsSync(walPath)) {
    const walStat = fs.statSync(walPath);
    if (walStat.mtimeMs > latestMtimeMs) latestMtimeMs = walStat.mtimeMs;
    parts.push(`wal:${walStat.mtimeMs}:${walStat.size}`);
  }
  return {
    fingerprint: parts.join("|"),
    lastModifiedIso: new Date(latestMtimeMs).toISOString()
  };
}
async function copySqliteWithSidecars(sourceDbPath, targetDir, targetBaseName) {
  const fs = await loadNodeFs();
  const path = await loadNodePath();
  const targetDbPath = path.join(targetDir, targetBaseName);
  await fs.promises.copyFile(sourceDbPath, targetDbPath);
  for (const suffix of ["-wal", "-shm"]) {
    const sidecarSource = `${sourceDbPath}${suffix}`;
    if (fs.existsSync(sidecarSource)) {
      try {
        await fs.promises.copyFile(sidecarSource, `${targetDbPath}${suffix}`);
      } catch (e) {
      }
    }
  }
  return targetDbPath;
}
async function createSqliteRunner(snapshotDbPath) {
  try {
    const sqliteMod = await loadNodeSqlite();
    if (typeof sqliteMod.DatabaseSync === "function") {
      const db = new sqliteMod.DatabaseSync(snapshotDbPath);
      if (typeof db.exec === "function") {
        try {
          db.exec("PRAGMA query_only = ON;");
        } catch (e) {
        }
      }
      return {
        query(sql) {
          const rawRows = db.prepare(sql).all();
          return Promise.resolve(rawRows.filter(isRecord));
        },
        close() {
          db.close();
        }
      };
    }
  } catch (e) {
  }
  const childProcess = await loadNodeChildProcess();
  return {
    query(sql) {
      return new Promise((resolve, reject) => {
        childProcess.execFile(
          "sqlite3",
          ["-json", snapshotDbPath, sql],
          { maxBuffer: 64 * 1024 * 1024 },
          (error, stdout, stderr) => {
            if (error) {
              reject(
                new Error(
                  `Failed to query Zotero SQLite database (neither node:sqlite nor sqlite3 CLI succeeded): ${stderr || error.message}`
                )
              );
              return;
            }
            const trimmed = stdout.trim();
            if (!trimmed) {
              resolve([]);
              return;
            }
            try {
              const parsed = JSON.parse(trimmed);
              resolve(Array.isArray(parsed) ? parsed.filter(isRecord) : []);
            } catch (parseErr) {
              reject(
                new Error(
                  `Failed to parse sqlite3 JSON output: ${parseErr instanceof Error ? parseErr.message : String(parseErr)}`
                )
              );
            }
          }
        );
      });
    },
    close() {
    }
  };
}
async function listTables(runner) {
  const rows = await runner.query("SELECT name FROM sqlite_master WHERE type IN ('table', 'view');");
  return new Set(rows.map((r) => asStr(r.name)));
}
async function readOptionalBbtCitationKeys(zoteroDataDir, tempDir) {
  const fs = await loadNodeFs();
  const path = await loadNodePath();
  const map = /* @__PURE__ */ new Map();
  const bbtDbPath = path.join(zoteroDataDir, "better-bibtex.sqlite");
  if (!fs.existsSync(bbtDbPath)) return map;
  let runner = null;
  try {
    const snapshotPath = await copySqliteWithSidecars(bbtDbPath, tempDir, "better-bibtex.sqlite");
    runner = await createSqliteRunner(snapshotPath);
    const tables = await listTables(runner);
    if (!tables.has("citationkey")) return map;
    const rows = await runner.query("SELECT itemKey, citationKey FROM citationkey WHERE itemKey IS NOT NULL AND citationKey IS NOT NULL;");
    for (const row of rows) {
      const itemKey = asStr(row.itemKey).trim();
      const citationKey = asStr(row.citationKey).trim();
      if (itemKey && citationKey) {
        map.set(itemKey, citationKey);
      }
    }
  } catch (e) {
  } finally {
    runner == null ? void 0 : runner.close();
  }
  return map;
}
async function loadOptionalBbtCitationKeys(configuredPath) {
  const fs = await loadNodeFs();
  const os = await loadNodeOs();
  const path = await loadNodePath();
  try {
    const { zoteroDataDir } = await resolveSqliteDatabasePaths(configuredPath);
    const bbtDbPath = path.join(zoteroDataDir, "better-bibtex.sqlite");
    if (!fs.existsSync(bbtDbPath)) return /* @__PURE__ */ new Map();
    const tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), "zotero-lib-view-bbt-"));
    try {
      return await readOptionalBbtCitationKeys(zoteroDataDir, tempDir);
    } finally {
      try {
        await fs.promises.rm(tempDir, { recursive: true, force: true });
      } catch (e) {
      }
    }
  } catch (e) {
    return /* @__PURE__ */ new Map();
  }
}
function resolveAttachmentLocalPath(rawPath, attachmentKey, zoteroDataDir, joinPath, linkedAttachmentBaseDir = "") {
  const trimmed = rawPath.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("storage:")) {
    const fileName = trimmed.slice("storage:".length);
    if (!fileName) return "";
    return joinPath(zoteroDataDir, "storage", attachmentKey, fileName);
  }
  if (trimmed.startsWith("attachments:")) {
    const relative = trimmed.slice("attachments:".length).replace(/^[/\\]+/, "");
    if (!relative) return "";
    if (linkedAttachmentBaseDir) {
      return joinPath(linkedAttachmentBaseDir, relative);
    }
    return trimmed;
  }
  if (trimmed.toLowerCase().startsWith("file://")) {
    return decodeFileUriToPath(trimmed);
  }
  return trimmed;
}
async function readZoteroSqliteBibData(configuredPath, options) {
  const fs = await loadNodeFs();
  const os = await loadNodeOs();
  const path = await loadNodePath();
  const { zoteroDataDir, dbPath } = await resolveSqliteDatabasePaths(configuredPath);
  const resolvedLinkedBaseDir = ((options == null ? void 0 : options.linkedAttachmentBaseDir) || "").trim() ? await expandHomePath((options == null ? void 0 : options.linkedAttachmentBaseDir) || "") : "";
  const { fingerprint, lastModifiedIso } = await getSqliteSourceFingerprint(dbPath);
  const tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), "zotero-lib-view-sqlite-"));
  let runner = null;
  try {
    const snapshotPath = await copySqliteWithSidecars(dbPath, tempDir, "zotero.sqlite");
    runner = await createSqliteRunner(snapshotPath);
    const tables = await listTables(runner);
    if (!tables.has("items") || !tables.has("itemTypes")) {
      throw new Error(`The file "${dbPath}" does not appear to be a valid Zotero SQLite database.`);
    }
    let userLibraryId = 1;
    if (tables.has("libraries")) {
      const libRows = await runner.query("SELECT libraryID FROM libraries WHERE type = 'user' ORDER BY libraryID ASC LIMIT 1;");
      if (libRows.length > 0) {
        userLibraryId = asNum(libRows[0].libraryID) || 1;
      }
    }
    const hasDeletedItems = tables.has("deletedItems");
    const deletedItemsJoin = hasDeletedItems ? "LEFT JOIN deletedItems d ON d.itemID = i.itemID" : "";
    const notDeletedClause = hasDeletedItems ? "AND d.itemID IS NULL" : "";
    const fieldsTable = tables.has("fieldsCombined") ? "fieldsCombined" : "fields";
    const rawItems = await runner.query(
      `SELECT i.itemID, i.key, it.typeName AS itemType, i.dateAdded, i.dateModified, i.version
			 FROM items i
			 JOIN itemTypes it ON it.itemTypeID = i.itemTypeID
			 ${deletedItemsJoin}
			 WHERE i.libraryID = ${userLibraryId} ${notDeletedClause};`
    );
    const fieldsByItemId = /* @__PURE__ */ new Map();
    if (tables.has("itemData") && tables.has("itemDataValues") && tables.has(fieldsTable)) {
      const fieldRows = await runner.query(
        `SELECT id.itemID, f.fieldName, v.value
				 FROM itemData id
				 JOIN items i ON i.itemID = id.itemID
				 ${deletedItemsJoin}
				 JOIN ${fieldsTable} f ON f.fieldID = id.fieldID
				 JOIN itemDataValues v ON v.valueID = id.valueID
				 WHERE i.libraryID = ${userLibraryId} ${notDeletedClause};`
      );
      for (const row of fieldRows) {
        const itemId = asNum(row.itemID);
        const fieldName = asStr(row.fieldName);
        if (!fieldName) continue;
        const value = fieldName === "date" ? normalizeZoteroSqliteDate(asStr(row.value)) : asStr(row.value);
        let map = fieldsByItemId.get(itemId);
        if (!map) {
          map = {};
          fieldsByItemId.set(itemId, map);
        }
        map[fieldName] = value;
      }
    }
    const creatorsByItemId = /* @__PURE__ */ new Map();
    if (tables.has("itemCreators") && tables.has("creators") && tables.has("creatorTypes")) {
      const creatorRows = await runner.query(
        `SELECT ic.itemID, ct.creatorType, c.firstName, c.lastName, c.fieldMode
				 FROM itemCreators ic
				 JOIN items i ON i.itemID = ic.itemID
				 ${deletedItemsJoin}
				 JOIN creators c ON c.creatorID = ic.creatorID
				 JOIN creatorTypes ct ON ct.creatorTypeID = ic.creatorTypeID
				 WHERE i.libraryID = ${userLibraryId} ${notDeletedClause}
				 ORDER BY ic.itemID ASC, ic.orderIndex ASC;`
      );
      for (const row of creatorRows) {
        const itemId = asNum(row.itemID);
        const creatorType = asStr(row.creatorType) || "author";
        const firstName = asStr(row.firstName);
        const lastName = asStr(row.lastName);
        const fieldMode = asNum(row.fieldMode);
        const creator = fieldMode === 1 ? { creatorType, name: lastName || firstName } : {
          creatorType,
          ...firstName ? { firstName } : {},
          ...lastName ? { lastName } : {}
        };
        const list = creatorsByItemId.get(itemId);
        if (list) list.push(creator);
        else creatorsByItemId.set(itemId, [creator]);
      }
    }
    const tagsByItemId = /* @__PURE__ */ new Map();
    if (tables.has("itemTags") && tables.has("tags")) {
      const tagRows = await runner.query(
        `SELECT it.itemID, t.name
				 FROM itemTags it
				 JOIN items i ON i.itemID = it.itemID
				 ${deletedItemsJoin}
				 JOIN tags t ON t.tagID = it.tagID
				 WHERE i.libraryID = ${userLibraryId} ${notDeletedClause};`
      );
      for (const row of tagRows) {
        const itemId = asNum(row.itemID);
        const name = asStr(row.name).trim();
        if (!name) continue;
        const list = tagsByItemId.get(itemId);
        if (list) list.push(name);
        else tagsByItemId.set(itemId, [name]);
      }
    }
    const collections = [];
    const itemKeysByCollectionKey = /* @__PURE__ */ new Map();
    if (tables.has("collections")) {
      const deletedColJoin = tables.has("deletedCollections") ? "LEFT JOIN deletedCollections dc ON dc.collectionID = c.collectionID" : "";
      const deletedColWhere = tables.has("deletedCollections") ? "AND dc.collectionID IS NULL" : "";
      const colRows = await runner.query(
        `SELECT c.collectionID, c.key, c.collectionName, p.key AS parentKey
				 FROM collections c
				 LEFT JOIN collections p ON p.collectionID = c.parentCollectionID
				 ${deletedColJoin}
				 WHERE c.libraryID = ${userLibraryId} ${deletedColWhere};`
      );
      if (tables.has("collectionItems")) {
        const colItemRows = await runner.query(
          `SELECT c.key AS collectionKey, i.key AS itemKey
					 FROM collectionItems ci
					 JOIN collections c ON c.collectionID = ci.collectionID
					 ${deletedColJoin}
					 JOIN items i ON i.itemID = ci.itemID
					 ${deletedItemsJoin}
					 WHERE c.libraryID = ${userLibraryId} ${deletedColWhere} ${notDeletedClause};`
        );
        for (const row of colItemRows) {
          const collectionKey = asStr(row.collectionKey);
          const itemKey = asStr(row.itemKey);
          if (!collectionKey || !itemKey) continue;
          const list = itemKeysByCollectionKey.get(collectionKey);
          if (list) list.push(itemKey);
          else itemKeysByCollectionKey.set(collectionKey, [itemKey]);
        }
      }
      for (const row of colRows) {
        const key = asStr(row.key);
        if (!key) continue;
        collections.push({
          key,
          name: asStr(row.collectionName),
          parentKey: asStr(row.parentKey),
          itemKeys: itemKeysByCollectionKey.get(key) || []
        });
      }
    }
    const attachments = [];
    if (tables.has("itemAttachments")) {
      const attRows = await runner.query(
        `SELECT ia.itemID, i.key, p.key AS parentKey, ia.linkMode, ia.contentType, ia.path, i.dateAdded, i.dateModified
				 FROM itemAttachments ia
				 JOIN items i ON i.itemID = ia.itemID
				 LEFT JOIN items p ON p.itemID = ia.parentItemID
				 ${deletedItemsJoin}
				 WHERE i.libraryID = ${userLibraryId} ${notDeletedClause};`
      );
      for (const row of attRows) {
        const itemId = asNum(row.itemID);
        const key = asStr(row.key);
        const parentItemKey = asStr(row.parentKey);
        if (!key || !parentItemKey) continue;
        const itemFields = fieldsByItemId.get(itemId) || {};
        const rawPath = asStr(row.path).trim();
        const linkMode = normalizeAttachmentLinkMode(row.linkMode);
        const attachmentUrl = (itemFields.url || "").trim();
        const resolvedPath = resolveAttachmentLocalPath(
          rawPath,
          key,
          zoteroDataDir,
          (...segments) => path.join(...segments),
          resolvedLinkedBaseDir
        );
        const filename = rawPath.startsWith("storage:") ? rawPath.slice("storage:".length) : resolvedPath && !resolvedPath.startsWith("attachments:") ? path.basename(resolvedPath) : "";
        attachments.push({
          key,
          parentItemKey,
          title: itemFields.title || filename || (resolvedPath ? path.basename(resolvedPath) : ""),
          path: resolvedPath,
          ...rawPath ? { rawPath } : {},
          ...filename ? { filename } : {},
          ...linkMode ? { linkMode } : {},
          ...attachmentUrl ? { url: attachmentUrl } : {},
          contentType: asStr(row.contentType),
          dateAdded: normalizeZoteroDateToIso(asStr(row.dateAdded)),
          dateModified: normalizeZoteroDateToIso(asStr(row.dateModified)),
          tags: tagsByItemId.get(itemId) || [],
          uri: `http://zotero.org/users/local/0/items/${key}`,
          select: `zotero://select/library/items/${key}`
        });
      }
    }
    const notes = [];
    if (tables.has("itemNotes")) {
      const noteRows = await runner.query(
        `SELECT n.itemID, i.key, p.key AS parentKey, n.note, i.dateAdded, i.dateModified, i.version
				 FROM itemNotes n
				 JOIN items i ON i.itemID = n.itemID
				 LEFT JOIN items p ON p.itemID = n.parentItemID
				 ${deletedItemsJoin}
				 WHERE i.libraryID = ${userLibraryId} ${notDeletedClause};`
      );
      for (const row of noteRows) {
        const itemId = asNum(row.itemID);
        const key = asStr(row.key);
        const parentItemKey = asStr(row.parentKey);
        if (!key || !parentItemKey) continue;
        notes.push({
          key,
          parentItemKey,
          note: asStr(row.note),
          dateAdded: normalizeZoteroDateToIso(asStr(row.dateAdded)),
          dateModified: normalizeZoteroDateToIso(asStr(row.dateModified)),
          tags: tagsByItemId.get(itemId) || [],
          uri: `http://zotero.org/users/local/0/items/${key}`,
          version: asNum(row.version)
        });
      }
    }
    const annotations = [];
    if (tables.has("itemAnnotations")) {
      const deletedParentJoin = hasDeletedItems ? "LEFT JOIN deletedItems dp ON dp.itemID = p.itemID" : "";
      const deletedParentWhere = hasDeletedItems ? "AND dp.itemID IS NULL" : "";
      const annRows = await runner.query(
        `SELECT a.itemID, i.key, p.key AS parentKey, a.type, a.text, a.comment, a.color, a.pageLabel, a.sortIndex, a.position, i.dateAdded, i.dateModified, i.version
				 FROM itemAnnotations a
				 JOIN items i ON i.itemID = a.itemID
				 JOIN items p ON p.itemID = a.parentItemID
				 ${deletedItemsJoin}
				 ${deletedParentJoin}
				 WHERE i.libraryID = ${userLibraryId} ${notDeletedClause} ${deletedParentWhere};`
      );
      for (const row of annRows) {
        const itemId = asNum(row.itemID);
        const key = asStr(row.key);
        const parentAttachmentKey = asStr(row.parentKey);
        if (!key || !parentAttachmentKey) continue;
        annotations.push({
          key,
          parentAttachmentKey,
          annotationType: zoteroAnnotationTypeFromCode(asNum(row.type)),
          text: asStr(row.text),
          comment: asStr(row.comment),
          color: asStr(row.color) || "#ffd400",
          pageLabel: asStr(row.pageLabel),
          sortIndex: asStr(row.sortIndex),
          position: asStr(row.position),
          dateAdded: normalizeZoteroDateToIso(asStr(row.dateAdded)),
          dateModified: normalizeZoteroDateToIso(asStr(row.dateModified)),
          tags: tagsByItemId.get(itemId) || [],
          version: asNum(row.version)
        });
      }
    }
    const bbtCitationKeys = await readOptionalBbtCitationKeys(zoteroDataDir, tempDir);
    const normalizedItems = [];
    for (const row of rawItems) {
      const itemID = asNum(row.itemID);
      const itemKey = asStr(row.key);
      const itemType = asStr(row.itemType);
      if (!itemKey || !itemType) continue;
      if (itemType === "attachment" || itemType === "note" || itemType === "annotation") continue;
      normalizedItems.push({
        itemID,
        itemKey,
        itemType,
        dateAdded: normalizeZoteroDateToIso(asStr(row.dateAdded)),
        dateModified: normalizeZoteroDateToIso(asStr(row.dateModified)),
        version: asNum(row.version),
        fields: fieldsByItemId.get(itemID) || {},
        creators: creatorsByItemId.get(itemID) || [],
        tags: tagsByItemId.get(itemID) || [],
        collectionKeys: [],
        uri: `http://zotero.org/users/local/0/items/${itemKey}`,
        select: `zotero://select/library/items/${itemKey}`
      });
    }
    const data = buildBibDataFromNormalized({
      items: normalizedItems,
      attachments,
      notes,
      annotations,
      collections,
      bbtCitationKeys,
      sourceVersion: `zotero-sqlite:${lastModifiedIso}`
    });
    return {
      data,
      dbPath,
      zoteroDataDir,
      fingerprint,
      lastModifiedIso,
      bbtCitationKeys
    };
  } finally {
    runner == null ? void 0 : runner.close();
    try {
      await fs.promises.rm(tempDir, { recursive: true, force: true });
    } catch (e) {
    }
  }
}

// src/pdf-sync.ts
var PDF_MAGIC = [37, 80, 68, 70, 45];
function isValidPdfBuffer(bytes) {
  if (!bytes || bytes.byteLength < PDF_MAGIC.length) return false;
  const limit = Math.min(bytes.byteLength - PDF_MAGIC.length + 1, 1024);
  for (let i = 0; i < limit; i++) {
    let matched = true;
    for (let j = 0; j < PDF_MAGIC.length; j++) {
      if (bytes[i + j] !== PDF_MAGIC[j]) {
        matched = false;
        break;
      }
    }
    if (matched) return true;
  }
  return false;
}
function urlLooksLikePdf(rawUrl) {
  var _a;
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    const pathname = decodeURIComponent(parsed.pathname).toLowerCase();
    if (pathname.endsWith(".pdf")) return true;
    const host = parsed.hostname.toLowerCase();
    if ((host === "arxiv.org" || host.endsWith(".arxiv.org")) && pathname.startsWith("/pdf/")) {
      return true;
    }
    if (/\/pdf\/[^/]+$/i.test(pathname)) return true;
    if (((_a = parsed.searchParams.get("type")) == null ? void 0 : _a.toLowerCase()) === "pdf") return true;
  } catch (e) {
    if (/\.pdf(?:[?#]|$)/i.test(trimmed)) return true;
  }
  return false;
}
function pathLooksLikePdf(rawPath) {
  const trimmed = (rawPath || "").trim();
  if (!trimmed) return false;
  const withoutPrefix = trimmed.replace(/^(?:storage|attachments):/i, "");
  return /\.pdf(?:[?#]|$)/i.test(withoutPrefix);
}
function isPdfAttachment(attachment) {
  if (!attachment) return false;
  if (attachment.itemType && attachment.itemType !== "attachment") return false;
  const contentType = (attachment.contentType || "").trim().toLowerCase();
  if (contentType === "application/pdf" || contentType === "application/x-pdf") {
    return true;
  }
  if (pathLooksLikePdf(attachment.path || "") || pathLooksLikePdf(attachment.rawPath || "") || pathLooksLikePdf(attachment.filename || "")) {
    return true;
  }
  const url = (attachment.url || "").trim();
  if (url && urlLooksLikePdf(url)) {
    return true;
  }
  if (attachment.linkMode === "linked_url" && url && /^https?:\/\//i.test(url)) {
    const title = (attachment.title || "").toLowerCase();
    if (/\bpdf\b/.test(title) || title.endsWith(".pdf")) {
      return true;
    }
  }
  return false;
}
function getPdfAttachments(reference) {
  const list = Array.isArray(reference.attachments) ? reference.attachments : [];
  const seen = /* @__PURE__ */ new Set();
  const result = [];
  for (const att of list) {
    if (!isPdfAttachment(att)) continue;
    const key = att.key || extractAttachmentKeyFromAddress(att.select, att.uri);
    const dedupKey = key || `${att.path || ""}|${att.rawPath || ""}|${att.url || ""}|${att.title || ""}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);
    result.push(att);
  }
  return result;
}
function formatByteSize(bytes) {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) return "\u2014";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
function formatShortTimestamp(mtimeMs) {
  if (typeof mtimeMs !== "number" || !Number.isFinite(mtimeMs) || mtimeMs <= 0) return "\u2014";
  const date = new Date(mtimeMs);
  if (Number.isNaN(date.getTime())) return "\u2014";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
function shortHash(sha256) {
  return sha256 ? sha256.slice(0, 8) : "";
}
async function computeSha256Hex(bytes, isDesktop = import_obsidian3.Platform.isDesktop) {
  var _a;
  if (isDesktop) {
    try {
      const cryptoMod = await loadNodeCrypto();
      return cryptoMod.createHash("sha256").update(bytes).digest("hex");
    } catch (e) {
    }
  }
  const subtle = (_a = globalThis.crypto) == null ? void 0 : _a.subtle;
  if (!subtle) {
    throw new Error("SHA-256 hashing is unavailable in this environment.");
  }
  const copied = new Uint8Array(bytes.byteLength);
  copied.set(bytes);
  const digest = await subtle.digest("SHA-256", copied.buffer);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
function parseZoteroBaseAttachmentPathFromPrefs(prefsContent) {
  if (!prefsContent) return "";
  const matches = prefsContent.matchAll(
    /user_pref\(\s*["']extensions\.zotero\.baseAttachmentPath["']\s*,\s*("(?:\\.|[^"\\])*")\s*\)\s*;/g
  );
  let lastValue = "";
  for (const match of matches) {
    try {
      const parsed = JSON.parse(match[1]);
      if (typeof parsed === "string" && parsed.trim()) {
        lastValue = parsed.trim();
      }
    } catch (e) {
    }
  }
  return lastValue;
}
function parseProfilesIniPaths(iniContent, baseDir, joinPath) {
  const results = [];
  const installDefaults = [];
  const defaultProfiles = [];
  const otherProfiles = [];
  let section = "";
  let currentPath = "";
  let currentIsRelative = true;
  let currentIsDefault = false;
  const flushProfile = () => {
    if (!section.startsWith("Profile") || !currentPath) return;
    const resolved = currentIsRelative ? joinPath(baseDir, currentPath) : currentPath;
    if (currentIsDefault) defaultProfiles.push(resolved);
    else otherProfiles.push(resolved);
  };
  for (const rawLine of iniContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || line.startsWith(";")) continue;
    const sectionMatch = line.match(/^\[([^\]]+)\]$/);
    if (sectionMatch) {
      flushProfile();
      section = sectionMatch[1];
      currentPath = "";
      currentIsRelative = true;
      currentIsDefault = false;
      continue;
    }
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim();
    if (section.startsWith("Install") && key === "Default" && value) {
      installDefaults.push(joinPath(baseDir, value));
    } else if (section.startsWith("Profile")) {
      if (key === "Path") currentPath = value;
      else if (key === "IsRelative") currentIsRelative = value !== "0";
      else if (key === "Default") currentIsDefault = value === "1";
    }
  }
  flushProfile();
  for (const candidate of [...installDefaults, ...defaultProfiles, ...otherProfiles]) {
    if (!results.includes(candidate)) results.push(candidate);
  }
  return results;
}
async function detectZoteroBaseAttachmentPath(isDesktop = import_obsidian3.Platform.isDesktop) {
  if (!isDesktop) return "";
  try {
    const fs = await loadNodeFs();
    const os = await loadNodeOs();
    const path = await loadNodePath();
    const home = os.homedir();
    const appData = typeof process !== "undefined" ? process.env.APPDATA || "" : "";
    const profileRoots = [
      path.join(home, "Library", "Application Support", "Zotero"),
      ...appData ? [path.join(appData, "Zotero", "Zotero")] : [],
      path.join(home, ".zotero", "zotero")
    ];
    for (const root2 of profileRoots) {
      if (!fs.existsSync(root2)) continue;
      const candidateProfileDirs = [];
      const iniPath = path.join(root2, "profiles.ini");
      if (fs.existsSync(iniPath)) {
        try {
          const rawIni = await fs.promises.readFile(iniPath);
          const iniText = new TextDecoder().decode(Uint8Array.from(rawIni));
          candidateProfileDirs.push(...parseProfilesIniPaths(iniText, root2, (...s) => path.join(...s)));
        } catch (e) {
        }
      }
      const profilesSubDir = path.join(root2, "Profiles");
      if (fs.existsSync(profilesSubDir) && typeof fs.promises.readdir === "function") {
        try {
          const entries = await fs.promises.readdir(profilesSubDir);
          for (const entry of entries) {
            const full = path.join(profilesSubDir, entry);
            if (!candidateProfileDirs.includes(full)) candidateProfileDirs.push(full);
          }
        } catch (e) {
        }
      }
      for (const profileDir of candidateProfileDirs) {
        const prefsPath = path.join(profileDir, "prefs.js");
        if (!fs.existsSync(prefsPath)) continue;
        try {
          const rawPrefs = await fs.promises.readFile(prefsPath);
          const prefsText = new TextDecoder().decode(Uint8Array.from(rawPrefs));
          const detected = parseZoteroBaseAttachmentPathFromPrefs(prefsText);
          if (detected) return detected;
        } catch (e) {
        }
      }
    }
  } catch (e) {
  }
  return "";
}
function getVaultBasePath(app) {
  var _a;
  const adapter = (_a = app == null ? void 0 : app.vault) == null ? void 0 : _a.adapter;
  if (adapter !== null && typeof adapter === "object" && "getBasePath" in adapter) {
    const getBasePath = adapter.getBasePath;
    if (typeof getBasePath === "function") {
      const resolved = getBasePath.call(adapter);
      if (typeof resolved === "string") {
        return resolved.replace(/[\\/]+$/, "");
      }
    }
  }
  return "";
}
function sanitizePdfStem(raw) {
  return raw.replace(/[\u0000-\u001f\u007f]/g, "").replace(/[/\\?%*:|"<>]/g, "").replace(/\s+/g, " ").replace(/^[.\s]+|[.\s]+$/g, "").slice(0, 180);
}
function extractOriginalPdfStem(attachment) {
  const candidates = [];
  if (attachment.filename) candidates.push(attachment.filename);
  if (attachment.path) {
    const cleaned = attachment.path.replace(/^(?:storage|attachments):/i, "");
    if (!/^https?:\/\//i.test(cleaned)) {
      candidates.push(cleaned.split(/[\\/]/).pop() || "");
    }
  }
  if (attachment.rawPath) {
    const cleaned = attachment.rawPath.replace(/^(?:storage|attachments):/i, "");
    candidates.push(cleaned.split(/[\\/]/).pop() || "");
  }
  if (attachment.url) {
    try {
      const parsed = new URL(attachment.url);
      const segment = decodeURIComponent(parsed.pathname.split("/").pop() || "");
      if (segment) candidates.push(segment);
    } catch (e) {
    }
  }
  if (attachment.title) candidates.push(attachment.title);
  for (const candidate of candidates) {
    const stripped = candidate.trim().replace(/\.pdf$/i, "");
    const safe = sanitizePdfStem(stripped);
    if (safe && safe.toLowerCase() !== "pdf" && safe.toLowerCase() !== "full text pdf") {
      return safe;
    }
  }
  return "";
}
function buildPlannedPdfPath(reference, attachment, options) {
  const nameFields = noteNameFields(reference);
  const key = reference.citationKey || reference.citeKey || reference.itemKey || "";
  const originalStem = extractOriginalPdfStem(attachment);
  const format = (options.pdfFileNameFormat || "{{citeKey}}").trim() || "{{citeKey}}";
  const values = {
    citeKey: key,
    citekey: key,
    citationKey: key,
    citationkey: key,
    fileName: originalStem || key,
    filename: originalStem || key,
    originalName: originalStem || key,
    originalname: originalStem || key,
    title: reference.title || "",
    author: nameFields.authorKey,
    authors: nameFields.authorKey,
    authorInitials: nameFields.authorKeyInitials,
    authorsInitials: nameFields.authorKeyInitials,
    authorFullName: nameFields.authorKeyFullName,
    authorsFullName: nameFields.authorKeyFullName,
    year: nameFields.year,
    date: nameFields.year
  };
  const usesFileNameToken = /\{\{(?:fileName|filename|originalName|originalname)\}\}/.test(format);
  const rendered = format.replace(/\.pdf$/i, "").replace(
    /\{\{(\w+)\}\}/g,
    (token, field) => Object.prototype.hasOwnProperty.call(values, field) ? values[field] || "" : token
  );
  let stem = sanitizePdfStem(rendered);
  if (!stem) {
    const attKey = attachment.key || extractAttachmentKeyFromAddress(attachment.select, attachment.uri);
    stem = sanitizePdfStem(originalStem || key || attKey || "attachment") || "attachment";
  }
  if (options.totalInReference > 1 && options.indexInReference > 0 && !usesFileNameToken) {
    stem = sanitizePdfStem(`${stem}-${options.indexInReference + 1}`);
  }
  const folder = (options.pdfCopyFolder || "").trim().replace(/^\/+|\/+$/g, "");
  const rawTarget = folder ? `${folder}/${stem}.pdf` : `${stem}.pdf`;
  return vaultRelativePath(rawTarget);
}
function buildVaultPdfIndex(app) {
  var _a, _b;
  const allFiles = typeof ((_a = app == null ? void 0 : app.vault) == null ? void 0 : _a.getFiles) === "function" ? app.vault.getFiles() : [];
  const pdfFiles = allFiles.filter((file) => /\.pdf$/i.test(file.path));
  const byPath = /* @__PURE__ */ new Map();
  const byLowerPath = /* @__PURE__ */ new Map();
  const byLowerName = /* @__PURE__ */ new Map();
  const bySize = /* @__PURE__ */ new Map();
  for (const file of pdfFiles) {
    const normalized = (0, import_obsidian3.normalizePath)(file.path);
    byPath.set(normalized, file);
    byLowerPath.set(normalized.toLowerCase(), file);
    const lowerName = file.name.toLowerCase();
    const nameList = byLowerName.get(lowerName);
    if (nameList) nameList.push(file);
    else byLowerName.set(lowerName, [file]);
    const size = (_b = file.stat) == null ? void 0 : _b.size;
    if (typeof size === "number" && Number.isFinite(size) && size >= 0) {
      const sizeList = bySize.get(size);
      if (sizeList) sizeList.push(file);
      else bySize.set(size, [file]);
    }
  }
  return {
    files: pdfFiles,
    byPath,
    byLowerPath,
    byLowerName,
    bySize,
    hashCache: /* @__PURE__ */ new Map()
  };
}
function registerFileInVaultIndex(index, file, sha256, byteSize) {
  var _a;
  const normalized = (0, import_obsidian3.normalizePath)(file.path);
  const existing = index.byPath.get(normalized);
  if (!existing) {
    index.files.push(file);
    index.byPath.set(normalized, file);
    index.byLowerPath.set(normalized.toLowerCase(), file);
    const lowerName = file.name.toLowerCase();
    const nameList = index.byLowerName.get(lowerName);
    if (nameList) {
      if (!nameList.includes(file)) nameList.push(file);
    } else {
      index.byLowerName.set(lowerName, [file]);
    }
  }
  const size = typeof byteSize === "number" && Number.isFinite(byteSize) && byteSize >= 0 ? byteSize : (_a = file.stat) == null ? void 0 : _a.size;
  if (typeof size === "number" && Number.isFinite(size) && size >= 0) {
    const sizeList = index.bySize.get(size);
    if (sizeList) {
      if (!sizeList.includes(file)) sizeList.push(file);
    } else {
      index.bySize.set(size, [file]);
    }
  }
  if (sha256) {
    index.hashCache.set(normalized, sha256);
  } else {
    index.hashCache.delete(normalized);
  }
}
function findExistingVaultPdfForReference(app, reference, settings) {
  const pdfs = getPdfAttachments(reference);
  for (let i = 0; i < pdfs.length; i++) {
    const planned = buildPlannedPdfPath(reference, pdfs[i], {
      pdfCopyFolder: settings.pdfCopyFolder,
      pdfFileNameFormat: settings.pdfFileNameFormat,
      indexInReference: i,
      totalInReference: pdfs.length
    });
    const exact = app.vault.getAbstractFileByPath(planned);
    if (exact instanceof import_obsidian3.TFile && /\.pdf$/i.test(exact.path)) {
      return exact;
    }
  }
  return null;
}
async function readVaultFileBytes(app, file) {
  if (typeof app.vault.readBinary === "function") {
    const buf = await app.vault.readBinary(file);
    return new Uint8Array(buf);
  }
  const adapter = app.vault.adapter;
  if (typeof adapter.readBinary === "function") {
    const buf = await adapter.readBinary(file.path);
    return new Uint8Array(buf);
  }
  throw new Error(`Vault adapter cannot read binary file "${file.path}".`);
}
async function getVaultFileHash(app, file, index, isDesktop) {
  var _a, _b, _c, _d, _e, _f;
  const normalized = (0, import_obsidian3.normalizePath)(file.path);
  const cached = index.hashCache.get(normalized);
  if (cached) {
    return {
      sha256: cached,
      size: (_b = (_a = file.stat) == null ? void 0 : _a.size) != null ? _b : 0,
      mtimeMs: (_d = (_c = file.stat) == null ? void 0 : _c.mtime) != null ? _d : 0
    };
  }
  const bytes = await readVaultFileBytes(app, file);
  const sha256 = await computeSha256Hex(bytes, isDesktop);
  index.hashCache.set(normalized, sha256);
  return {
    sha256,
    size: bytes.byteLength,
    mtimeMs: (_f = (_e = file.stat) == null ? void 0 : _e.mtime) != null ? _f : 0
  };
}
function classifySourceKind(attachment) {
  if (attachment.linkMode === "linked_url") return "linked-url";
  if (attachment.linkMode === "linked_file") return "linked-file";
  if (attachment.linkMode === "imported_file" || attachment.linkMode === "imported_url") return "storage";
  const rawPath = (attachment.rawPath || attachment.path || "").trim();
  const url = (attachment.url || "").trim();
  if (rawPath.startsWith("attachments:")) return "linked-file";
  if (rawPath.startsWith("storage:") || /[\\/]storage[\\/][A-Za-z0-9]+[\\/]/i.test(rawPath)) {
    return "storage";
  }
  if (/^https?:\/\//i.test(rawPath)) {
    return /\/api\/users\/\d+\/items\/[A-Za-z0-9]+\/file/i.test(rawPath) ? "local-api" : "linked-url";
  }
  if (!rawPath && /^https?:\/\//i.test(url)) return "linked-url";
  if (rawPath) return "linked-file";
  return "storage";
}
async function expandHomePathDesktop(rawPath) {
  const os = await loadNodeOs();
  const path = await loadNodePath();
  const trimmed = (rawPath || "").trim();
  if (!trimmed) return "";
  if (trimmed === "~") return os.homedir();
  if (trimmed.startsWith("~/") || trimmed.startsWith("~\\")) {
    return path.join(os.homedir(), trimmed.slice(2));
  }
  return path.resolve(trimmed);
}
function normalizeForComparison(filePath) {
  return filePath.replace(/\\/g, "/").replace(/\/+$/, "");
}
function computeVaultRelativeIfInside(candidateRealPath, vaultRealPath) {
  if (!candidateRealPath || !vaultRealPath) return null;
  const normCandidate = normalizeForComparison(candidateRealPath);
  const normVault = normalizeForComparison(vaultRealPath);
  const isCaseInsensitive = typeof process !== "undefined" && (process.platform === "darwin" || process.platform === "win32");
  const cmpCandidate = isCaseInsensitive ? normCandidate.toLowerCase() : normCandidate;
  const cmpVault = isCaseInsensitive ? normVault.toLowerCase() : normVault;
  if (cmpCandidate === cmpVault) return null;
  if (!cmpCandidate.startsWith(cmpVault + "/")) return null;
  const relative = normCandidate.slice(normVault.length + 1);
  try {
    return vaultRelativePath(relative);
  } catch (e) {
    return null;
  }
}
async function resolveZoteroStorageDir(settings) {
  const path = await loadNodePath();
  const manual = (settings.zoteroStoragePathManual || "").trim();
  if (manual) {
    const expanded = await expandHomePathDesktop(manual);
    const lower = expanded.replace(/[\\/]+$/, "").toLowerCase();
    if (lower.endsWith("/zotero") || lower.endsWith("\\zotero")) {
      return path.join(expanded, "storage");
    }
    return expanded;
  }
  const { zoteroDataDir } = await resolveSqliteDatabasePaths(settings.zoteroDataDir);
  return path.join(zoteroDataDir, "storage");
}
async function resolveLocalPdfSource(attachment, attachmentKey, settings, vaultBasePath, detectedBaseAttachmentPath) {
  const fs = await loadNodeFs();
  const path = await loadNodePath();
  const candidates = [];
  const pushCandidate = (candidate) => {
    const trimmed = (candidate || "").trim();
    if (!trimmed) return;
    if (!candidates.includes(trimmed)) candidates.push(trimmed);
  };
  const rawPath = (attachment.rawPath || "").trim();
  const attPath = (attachment.path || "").trim();
  const attUrl = (attachment.url || "").trim();
  const filename = (attachment.filename || "").trim();
  const configuredLinkedBase = (settings.zoteroLinkedAttachmentBaseDir || "").trim() ? await expandHomePathDesktop(settings.zoteroLinkedAttachmentBaseDir) : "";
  const autoLinkedBase = detectedBaseAttachmentPath ? await expandHomePathDesktop(detectedBaseAttachmentPath) : "";
  const storageDir = await resolveZoteroStorageDir(settings);
  const zoteroDataDir = path.dirname(storageDir);
  const addPrefixedCandidates = (value) => {
    if (!value) return;
    if (/^file:\/\//i.test(value)) {
      pushCandidate(decodeFileUriToPath(value));
      return;
    }
    if (value.startsWith("storage:")) {
      const rel = value.slice("storage:".length).replace(/^[/\\]+/, "");
      if (rel && attachmentKey) {
        pushCandidate(path.join(storageDir, attachmentKey, rel));
      }
      return;
    }
    if (value.startsWith("attachments:")) {
      const relSegments = value.slice("attachments:".length).replace(/\\/g, "/").replace(/^\/+/, "").split("/").filter(Boolean);
      if (relSegments.length > 0) {
        if (configuredLinkedBase) pushCandidate(path.join(configuredLinkedBase, ...relSegments));
        if (autoLinkedBase) pushCandidate(path.join(autoLinkedBase, ...relSegments));
        if (vaultBasePath) pushCandidate(path.join(vaultBasePath, ...relSegments));
        pushCandidate(path.join(zoteroDataDir, ...relSegments));
      }
      return;
    }
    if (/^https?:\/\//i.test(value)) {
      return;
    }
    const isAbs = typeof path.isAbsolute === "function" ? path.isAbsolute(value) : /^(?:\/|[A-Za-z]:[\\/]|\\\\)/.test(value);
    if (isAbs) {
      pushCandidate(value);
    } else {
      if (vaultBasePath) pushCandidate(path.join(vaultBasePath, value));
      if (configuredLinkedBase) pushCandidate(path.join(configuredLinkedBase, value));
      if (autoLinkedBase) pushCandidate(path.join(autoLinkedBase, value));
      if (attachmentKey) pushCandidate(path.join(storageDir, attachmentKey, path.basename(value)));
    }
  };
  addPrefixedCandidates(attPath);
  if (rawPath && rawPath !== attPath) {
    addPrefixedCandidates(rawPath);
  }
  if (/^file:\/\//i.test(attUrl)) {
    pushCandidate(decodeFileUriToPath(attUrl));
  }
  if (attachmentKey && filename) {
    pushCandidate(path.join(storageDir, attachmentKey, filename));
  }
  if (attachmentKey && !filename) {
    const attDir = path.join(storageDir, attachmentKey);
    if (fs.existsSync(attDir) && typeof fs.promises.readdir === "function") {
      try {
        const entries = await fs.promises.readdir(attDir);
        const pdf = entries.find((name) => /\.pdf$/i.test(name));
        if (pdf) pushCandidate(path.join(attDir, pdf));
      } catch (e) {
      }
    }
  }
  let vaultRealPath = "";
  if (vaultBasePath) {
    try {
      vaultRealPath = typeof fs.promises.realpath === "function" ? await fs.promises.realpath(vaultBasePath) : path.resolve(vaultBasePath);
    } catch (e) {
      vaultRealPath = path.resolve(vaultBasePath);
    }
  }
  for (const candidate of candidates) {
    try {
      if (!fs.existsSync(candidate)) continue;
      const stat = typeof fs.promises.stat === "function" ? await fs.promises.stat(candidate) : fs.statSync(candidate);
      if (!stat.isFile()) continue;
      let realPath = path.resolve(candidate);
      if (typeof fs.promises.realpath === "function") {
        try {
          realPath = await fs.promises.realpath(candidate);
        } catch (e) {
        }
      }
      return {
        localPath: candidate,
        realPath,
        size: stat.size,
        mtimeMs: stat.mtimeMs,
        vaultRelativePath: computeVaultRelativeIfInside(realPath, vaultRealPath)
      };
    } catch (e) {
    }
  }
  return null;
}
async function fetchBinaryUrl(url, isDesktop, customFetcher) {
  if (customFetcher) {
    return customFetcher(url);
  }
  if (isDesktop) {
    return desktopNodeHttpGetBinary(url);
  }
  const response = await (0, import_obsidian3.requestUrl)({
    url,
    method: "GET",
    headers: {
      Accept: "application/pdf, application/octet-stream;q=0.9, */*;q=0.8"
    },
    throw: false
  });
  const headers = {};
  for (const [key, value] of Object.entries(response.headers || {})) {
    headers[key.toLowerCase()] = value;
  }
  return {
    status: response.status,
    data: new Uint8Array(response.arrayBuffer),
    headers,
    finalUrl: url
  };
}
function normalizeCandidatePdfUrl(rawUrl) {
  const trimmed = (rawUrl || "").trim();
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host === "arxiv.org" || host.endsWith(".arxiv.org")) {
      const absMatch = parsed.pathname.match(/^\/abs\/([^/]+?)(?:\.pdf)?$/i);
      if (absMatch) {
        return `https://arxiv.org/pdf/${absMatch[1]}.pdf`;
      }
    }
  } catch (e) {
  }
  return trimmed;
}
function determineNewerSide(sourceMtimeMs, vaultMtimeMs) {
  if (typeof sourceMtimeMs !== "number" || !Number.isFinite(sourceMtimeMs) || sourceMtimeMs <= 0 || typeof vaultMtimeMs !== "number" || !Number.isFinite(vaultMtimeMs) || vaultMtimeMs <= 0) {
    return "unknown";
  }
  const diff = sourceMtimeMs - vaultMtimeMs;
  if (Math.abs(diff) < 2e3) return "equal";
  return diff > 0 ? "zotero" : "vault";
}
function defaultActionForConflict(policy) {
  if (policy === "overwrite") return "overwrite";
  if (policy === "keep-both") return "keep-both";
  return "skip";
}
function findVaultFileAtPath(index, targetPath) {
  const normalized = (0, import_obsidian3.normalizePath)(targetPath);
  return index.byPath.get(normalized) || index.byLowerPath.get(normalized.toLowerCase()) || null;
}
function collectFilenameCandidatesInVault(index, targetPath, attachment, citeKey) {
  const names = /* @__PURE__ */ new Set();
  const targetName = targetPath.split("/").pop();
  if (targetName) names.add(targetName.toLowerCase());
  const originalStem = extractOriginalPdfStem(attachment);
  if (originalStem) names.add(`${originalStem}.pdf`.toLowerCase());
  if (attachment.filename) names.add(attachment.filename.toLowerCase());
  if (citeKey) names.add(`${citeKey}.pdf`.toLowerCase());
  const found = [];
  const seenPaths = /* @__PURE__ */ new Set();
  for (const name of names) {
    const matches = index.byLowerName.get(name);
    if (!matches) continue;
    for (const file of matches) {
      if (seenPaths.has(file.path)) continue;
      seenPaths.add(file.path);
      found.push(file);
    }
  }
  return found;
}
async function fetchPdfFromRemoteUrl(url, isDesktop, customFetcher) {
  const normalizedUrl = normalizeCandidatePdfUrl(url);
  try {
    const response = await fetchBinaryUrl(normalizedUrl, isDesktop, customFetcher);
    if (response.status < 200 || response.status >= 300) {
      return { ok: false, reason: `HTTP ${response.status} while downloading ${normalizedUrl}` };
    }
    if (!isValidPdfBuffer(response.data)) {
      const contentType = response.headers["content-type"] || "unknown content type";
      return {
        ok: false,
        reason: `Downloaded content is not a valid PDF (${contentType}; may require browser login or paywall access).`
      };
    }
    return { ok: true, bytes: response.data, finalUrl: response.finalUrl || normalizedUrl };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : String(error)
    };
  }
}
async function inspectSinglePdfAttachment(params) {
  const {
    app,
    reference,
    attachment,
    indexInReference,
    totalInReference,
    settings,
    vaultIndex,
    isDesktop,
    vaultBasePath,
    detectedBaseAttachmentPath,
    binaryHttpGet,
    preferImmediateUrlCheck,
    usedTargetPaths,
    localApiProbeState
  } = params;
  const citeKey = reference.citationKey || reference.citeKey || reference.itemKey || "";
  const attachmentKey = attachment.key || extractAttachmentKeyFromAddress(attachment.select, attachment.uri);
  const attachmentTitle = attachment.title || extractOriginalPdfStem(attachment) || `${citeKey || "attachment"}.pdf`;
  let targetPath = buildPlannedPdfPath(reference, attachment, {
    pdfCopyFolder: settings.pdfCopyFolder,
    pdfFileNameFormat: settings.pdfFileNameFormat,
    indexInReference,
    totalInReference
  });
  let suffix = 2;
  const baseTargetWithoutExt = targetPath.replace(/\.pdf$/i, "");
  while (usedTargetPaths.has(targetPath.toLowerCase())) {
    targetPath = `${baseTargetWithoutExt}-${suffix}.pdf`;
    suffix++;
  }
  usedTargetPaths.add(targetPath.toLowerCase());
  let sourceKind = classifySourceKind(attachment);
  const id = `${citeKey || reference.itemKey || "item"}::${attachmentKey || indexInReference}::${targetPath}`;
  const baseResult = () => ({
    id,
    citeKey,
    title: reference.title || citeKey,
    reference,
    attachment,
    attachmentKey,
    attachmentTitle,
    sourceKind,
    sourceDisplay: attachment.path || attachment.rawPath || attachment.url || attachmentTitle,
    targetPath
  });
  let sourceBytes;
  let sourceSize;
  let sourceMtimeMs;
  let sourceSha256;
  let sourceLocalPath;
  let sourceUrl;
  let sourceVaultRelativePath = null;
  let sourceDisplay = attachment.path || attachment.rawPath || attachment.url || attachmentTitle;
  const loadLocalBytes = async () => {
    if (sourceBytes) return sourceBytes;
    if (!sourceLocalPath) throw new Error("Local PDF path is unavailable.");
    const fs = await loadNodeFs();
    const raw = await fs.promises.readFile(sourceLocalPath);
    sourceBytes = Uint8Array.from(raw);
    sourceSize = sourceBytes.byteLength;
    return sourceBytes;
  };
  const ensureSourceHash = async () => {
    if (sourceSha256) return sourceSha256;
    const bytes = await loadLocalBytes();
    sourceSha256 = await computeSha256Hex(bytes, isDesktop);
    return sourceSha256;
  };
  if (isDesktop && sourceKind !== "linked-url") {
    const local = await resolveLocalPdfSource(
      attachment,
      attachmentKey,
      settings,
      vaultBasePath,
      detectedBaseAttachmentPath
    );
    if (local) {
      sourceLocalPath = local.localPath;
      sourceSize = local.size;
      sourceMtimeMs = local.mtimeMs;
      sourceVaultRelativePath = local.vaultRelativePath;
      sourceDisplay = local.localPath;
    }
  }
  const shouldTryLocalApi = Boolean(attachmentKey) && !localApiProbeState.unavailable && (settings.dataSource === "zotero-local-api" || /\/api\/users\/\d+\/items\/[A-Za-z0-9]+\/file/i.test(attachment.path || "") || isDesktop && (attachment.rawPath || attachment.path || "").trim().startsWith("attachments:"));
  const rawLocalApiFileUrl = shouldTryLocalApi ? `${normalizeLocalApiBaseUrl(settings.zoteroLocalApiUrl || DEFAULT_ZOTERO_LOCAL_API_URL)}/api/users/0/items/${attachmentKey}/file` : "";
  if (!sourceLocalPath && sourceKind !== "linked-url" && rawLocalApiFileUrl) {
    const fetched = await fetchPdfFromRemoteUrl(rawLocalApiFileUrl, isDesktop, binaryHttpGet);
    if (fetched.ok && fetched.bytes) {
      sourceKind = "local-api";
      sourceUrl = fetched.finalUrl || rawLocalApiFileUrl;
      sourceDisplay = sourceUrl;
      sourceBytes = fetched.bytes;
      sourceSize = fetched.bytes.byteLength;
      sourceSha256 = await computeSha256Hex(fetched.bytes, isDesktop);
    } else if (/ECONNREFUSED|ECONNRESET|ENOTFOUND|timed out/i.test(fetched.reason || "")) {
      localApiProbeState.unavailable = true;
    }
  }
  const linkedHttpUrl = (attachment.url && /^https?:\/\//i.test(attachment.url) ? attachment.url.trim() : "") || (attachment.path && /^https?:\/\//i.test(attachment.path) && !/\/api\/users\/\d+\/items\//i.test(attachment.path) ? attachment.path.trim() : "");
  if (!sourceLocalPath && !sourceBytes && linkedHttpUrl) {
    sourceKind = "linked-url";
    sourceUrl = normalizeCandidatePdfUrl(linkedHttpUrl);
    sourceDisplay = sourceUrl;
    if (!settings.pdfDownloadLinkedUrls) {
      return {
        ...baseResult(),
        sourceKind,
        sourceUrl,
        sourceDisplay,
        status: "unresolved",
        matchReason: "none",
        recommendedAction: "skip",
        selectedAction: "skip",
        detail: "Linked URL attachment cannot be downloaded while 'Download Linked URL PDFs' is disabled.",
        resolutionHint: "Enable 'Download Linked URL PDFs' in Settings \u2192 PDF Attachments to download and compare linked PDF URLs."
      };
    }
    const targetExisting = findVaultFileAtPath(vaultIndex, targetPath);
    const nameExisting = collectFilenameCandidatesInVault(vaultIndex, targetPath, attachment, citeKey);
    const needsImmediateFetch = preferImmediateUrlCheck || targetExisting !== null || nameExisting.length > 0;
    if (!needsImmediateFetch) {
      return {
        ...baseResult(),
        sourceKind,
        sourceUrl,
        sourceDisplay,
        deferredDownload: true,
        status: "missing",
        matchReason: "none",
        recommendedAction: "copy",
        selectedAction: "copy",
        detail: `Not found at ${targetPath}. Ready to download from linked URL and verify PDF header & hash before saving.`
      };
    }
    const fetched = await fetchPdfFromRemoteUrl(sourceUrl, isDesktop, binaryHttpGet);
    if (!fetched.ok || !fetched.bytes) {
      return {
        ...baseResult(),
        sourceKind,
        sourceUrl,
        sourceDisplay,
        status: "unresolved",
        matchReason: "none",
        recommendedAction: "skip",
        selectedAction: "skip",
        detail: `Failed to fetch linked PDF URL: ${fetched.reason || "Unknown error"}`,
        resolutionHint: "Open the URL in a browser to download the PDF manually, or save it in Zotero as a stored/linked local file."
      };
    }
    sourceBytes = fetched.bytes;
    sourceSize = fetched.bytes.byteLength;
    sourceSha256 = await computeSha256Hex(fetched.bytes, isDesktop);
  }
  if (!sourceLocalPath && !sourceBytes) {
    const isAttachmentsPrefix = (attachment.rawPath || attachment.path || "").trim().startsWith("attachments:");
    const hint = !isDesktop ? "Copying local Zotero files requires the desktop app. On mobile, only Linked URL PDFs or Zotero Local API attachments can be fetched." : isAttachmentsPrefix ? "This is a Zotero relative linked attachment ('attachments:...'). Set 'Zotero Linked Attachment Base Directory' in Settings \u2192 PDF Attachments (or ensure Zotero prefs.js has extensions.zotero.baseAttachmentPath)." : sourceKind === "linked-file" ? "Verify that the linked file still exists on disk or configure 'Zotero Linked Attachment Base Directory' in Settings." : "Verify your Zotero Data Directory / Zotero Storage Folder setting, or enable Zotero Local API.";
    return {
      ...baseResult(),
      sourceKind,
      sourceDisplay,
      status: "unresolved",
      matchReason: "none",
      recommendedAction: "skip",
      selectedAction: "skip",
      detail: `Source PDF could not be located (${sourceDisplay || "missing path"}).`,
      resolutionHint: hint
    };
  }
  if (sourceVaultRelativePath) {
    const targetFile = findVaultFileAtPath(vaultIndex, targetPath);
    const sameTarget = sourceVaultRelativePath.toLowerCase() === targetPath.toLowerCase();
    if (sameTarget || !targetFile) {
      return {
        ...baseResult(),
        sourceKind,
        sourceLocalPath,
        sourceDisplay,
        sourceSize,
        sourceMtimeMs,
        existingVaultPath: sourceVaultRelativePath,
        vaultSize: sourceSize,
        vaultMtimeMs: sourceMtimeMs,
        newerSide: "equal",
        status: "linked-in-vault",
        matchReason: "linked-inside-vault",
        recommendedAction: "skip",
        selectedAction: "skip",
        detail: sameTarget ? `Zotero already links directly to this Vault file (${sourceVaultRelativePath}). No copy needed.` : `Zotero already links directly to a PDF inside your Vault (${sourceVaultRelativePath}). Skipping to avoid creating a duplicate.`
      };
    }
    const srcHash = await ensureSourceHash();
    const targetHashInfo = await getVaultFileHash(app, targetFile, vaultIndex, isDesktop);
    if (srcHash === targetHashInfo.sha256) {
      return {
        ...baseResult(),
        sourceKind,
        sourceLocalPath,
        sourceDisplay,
        sourceSize,
        sourceMtimeMs,
        sourceSha256: srcHash,
        existingVaultPath: targetFile.path,
        vaultSize: targetHashInfo.size,
        vaultMtimeMs: targetHashInfo.mtimeMs,
        vaultSha256: targetHashInfo.sha256,
        newerSide: "equal",
        status: "identical",
        matchReason: "target-path",
        recommendedAction: "skip",
        selectedAction: "skip",
        detail: `Already in Vault at ${targetFile.path} and identical (SHA-256 ${shortHash(srcHash)}). Zotero links to ${sourceVaultRelativePath}.`
      };
    }
    const newerSide = determineNewerSide(sourceMtimeMs, targetHashInfo.mtimeMs);
    const conflictAction = defaultActionForConflict(settings.pdfConflictPolicy);
    return {
      ...baseResult(),
      sourceKind,
      sourceLocalPath,
      sourceDisplay,
      sourceSize,
      sourceMtimeMs,
      sourceSha256: srcHash,
      existingVaultPath: targetFile.path,
      vaultSize: targetHashInfo.size,
      vaultMtimeMs: targetHashInfo.mtimeMs,
      vaultSha256: targetHashInfo.sha256,
      newerSide,
      status: "different",
      matchReason: "target-path",
      recommendedAction: conflictAction,
      selectedAction: conflictAction,
      detail: `Differs from Vault file ${targetFile.path} (Zotero ${formatByteSize(sourceSize)}, SHA-256 ${shortHash(srcHash)} vs Vault ${formatByteSize(targetHashInfo.size)}, SHA-256 ${shortHash(targetHashInfo.sha256)}).`
    };
  }
  const existingAtTarget = findVaultFileAtPath(vaultIndex, targetPath);
  if (existingAtTarget) {
    const srcHash = await ensureSourceHash();
    const vaultInfo = await getVaultFileHash(app, existingAtTarget, vaultIndex, isDesktop);
    if (srcHash === vaultInfo.sha256) {
      return {
        ...baseResult(),
        sourceKind,
        sourceLocalPath,
        sourceUrl,
        sourceDisplay,
        sourceSize,
        sourceMtimeMs,
        sourceSha256: srcHash,
        existingVaultPath: existingAtTarget.path,
        vaultSize: vaultInfo.size,
        vaultMtimeMs: vaultInfo.mtimeMs,
        vaultSha256: vaultInfo.sha256,
        newerSide: "equal",
        status: "identical",
        matchReason: "target-path",
        recommendedAction: "skip",
        selectedAction: "skip",
        detail: `Already in Vault at ${existingAtTarget.path} and identical (SHA-256 ${shortHash(srcHash)}).`
      };
    }
    const newerSide = determineNewerSide(sourceMtimeMs, vaultInfo.mtimeMs);
    const conflictAction = defaultActionForConflict(settings.pdfConflictPolicy);
    return {
      ...baseResult(),
      sourceKind,
      sourceLocalPath,
      sourceUrl,
      sourceDisplay,
      sourceSize,
      sourceMtimeMs,
      sourceSha256: srcHash,
      sourceBytes,
      existingVaultPath: existingAtTarget.path,
      vaultSize: vaultInfo.size,
      vaultMtimeMs: vaultInfo.mtimeMs,
      vaultSha256: vaultInfo.sha256,
      newerSide,
      status: "different",
      matchReason: "target-path",
      recommendedAction: conflictAction,
      selectedAction: conflictAction,
      detail: `Inconsistent with ${existingAtTarget.path}: Zotero (${formatByteSize(sourceSize)}, ${shortHash(srcHash)}) vs Vault (${formatByteSize(vaultInfo.size)}, ${shortHash(vaultInfo.sha256)}).`
    };
  }
  const filenameMatches = collectFilenameCandidatesInVault(vaultIndex, targetPath, attachment, citeKey);
  let firstFilenameDiff = null;
  if (filenameMatches.length > 0) {
    const srcHash = await ensureSourceHash();
    for (const candidateFile of filenameMatches) {
      const vaultInfo = await getVaultFileHash(app, candidateFile, vaultIndex, isDesktop);
      if (vaultInfo.sha256 === srcHash) {
        return {
          ...baseResult(),
          sourceKind,
          sourceLocalPath,
          sourceUrl,
          sourceDisplay,
          sourceSize,
          sourceMtimeMs,
          sourceSha256: srcHash,
          existingVaultPath: candidateFile.path,
          vaultSize: vaultInfo.size,
          vaultMtimeMs: vaultInfo.mtimeMs,
          vaultSha256: vaultInfo.sha256,
          newerSide: "equal",
          status: "identical-elsewhere",
          matchReason: "filename-and-hash",
          recommendedAction: "skip",
          selectedAction: "skip",
          detail: `Identical PDF already exists in Vault at ${candidateFile.path} (SHA-256 ${shortHash(srcHash)}).`
        };
      }
      if (!firstFilenameDiff) {
        firstFilenameDiff = { file: candidateFile, ...vaultInfo };
      }
    }
  }
  if (typeof sourceSize === "number" && sourceSize > 0) {
    const sameSizeFiles = vaultIndex.bySize.get(sourceSize) || [];
    if (sameSizeFiles.length > 0) {
      const srcHash = await ensureSourceHash();
      for (const candidateFile of sameSizeFiles) {
        const vaultInfo = await getVaultFileHash(app, candidateFile, vaultIndex, isDesktop);
        if (vaultInfo.sha256 === srcHash) {
          return {
            ...baseResult(),
            sourceKind,
            sourceLocalPath,
            sourceUrl,
            sourceDisplay,
            sourceSize,
            sourceMtimeMs,
            sourceSha256: srcHash,
            existingVaultPath: candidateFile.path,
            vaultSize: vaultInfo.size,
            vaultMtimeMs: vaultInfo.mtimeMs,
            vaultSha256: vaultInfo.sha256,
            newerSide: "equal",
            status: "identical-elsewhere",
            matchReason: "content-hash",
            recommendedAction: "skip",
            selectedAction: "skip",
            detail: `Identical PDF already exists in Vault under another path/name: ${candidateFile.path} (SHA-256 ${shortHash(srcHash)}).`
          };
        }
      }
    }
  }
  if (firstFilenameDiff) {
    const srcHash = await ensureSourceHash();
    const newerSide = determineNewerSide(sourceMtimeMs, firstFilenameDiff.mtimeMs);
    const conflictAction = defaultActionForConflict(settings.pdfConflictPolicy);
    return {
      ...baseResult(),
      sourceKind,
      sourceLocalPath,
      sourceUrl,
      sourceDisplay,
      sourceSize,
      sourceMtimeMs,
      sourceSha256: srcHash,
      sourceBytes,
      existingVaultPath: firstFilenameDiff.file.path,
      vaultSize: firstFilenameDiff.size,
      vaultMtimeMs: firstFilenameDiff.mtimeMs,
      vaultSha256: firstFilenameDiff.sha256,
      newerSide,
      status: "different-elsewhere",
      matchReason: "filename-different",
      recommendedAction: conflictAction,
      selectedAction: conflictAction,
      detail: `A same-named PDF exists at ${firstFilenameDiff.file.path} with different content: Zotero (${formatByteSize(sourceSize)}, ${shortHash(srcHash)}) vs Vault (${formatByteSize(firstFilenameDiff.size)}, ${shortHash(firstFilenameDiff.sha256)}).`
    };
  }
  if (sourceLocalPath && !sourceBytes) {
    const bytes = await loadLocalBytes();
    if (!isValidPdfBuffer(bytes)) {
      return {
        ...baseResult(),
        sourceKind,
        sourceLocalPath,
        sourceDisplay,
        sourceSize,
        sourceMtimeMs,
        status: "unresolved",
        matchReason: "none",
        recommendedAction: "skip",
        selectedAction: "skip",
        detail: `File at ${sourceLocalPath} does not have a valid %PDF- header.`,
        resolutionHint: "Check whether the attachment file in Zotero is corrupted or actually an HTML/placeholder file."
      };
    }
  }
  return {
    ...baseResult(),
    sourceKind,
    sourceLocalPath,
    sourceUrl,
    sourceDisplay,
    sourceSize,
    sourceMtimeMs,
    sourceSha256,
    sourceBytes,
    status: "missing",
    matchReason: "none",
    recommendedAction: "copy",
    selectedAction: "copy",
    detail: `Not in Vault yet. Ready to copy to ${targetPath} (${formatByteSize(sourceSize)}).`
  };
}
async function inspectPdfAttachmentsForReferences(app, references, settings, env = {}) {
  var _a, _b, _c, _d, _e, _f, _g;
  const isDesktop = (_a = env.isDesktop) != null ? _a : import_obsidian3.Platform.isDesktop;
  const vaultBasePath = (_b = env.vaultBasePath) != null ? _b : isDesktop ? getVaultBasePath(app) : "";
  const detectedBaseAttachmentPath = (_c = env.detectedBaseAttachmentPath) != null ? _c : isDesktop && !(settings.zoteroLinkedAttachmentBaseDir || "").trim() ? await detectZoteroBaseAttachmentPath(isDesktop) : "";
  const vaultIndex = buildVaultPdfIndex(app);
  const preferImmediateUrlCheck = (_d = env.preferImmediateUrlCheck) != null ? _d : references.length <= 1;
  const workItems = [];
  for (const reference of references) {
    const pdfs = getPdfAttachments(reference);
    pdfs.forEach((attachment, indexInReference) => {
      workItems.push({ reference, attachment, indexInReference, totalInReference: pdfs.length });
    });
  }
  const usedTargetPaths = /* @__PURE__ */ new Set();
  const localApiProbeState = { unavailable: false };
  const results = [];
  for (let i = 0; i < workItems.length; i++) {
    if ((_e = env.signal) == null ? void 0 : _e.aborted) break;
    const item = workItems[i];
    const label = item.reference.citationKey || item.reference.title || item.attachment.title || `PDF ${i + 1}`;
    (_f = env.onProgress) == null ? void 0 : _f.call(env, i, workItems.length, label);
    const inspected = await inspectSinglePdfAttachment({
      app,
      reference: item.reference,
      attachment: item.attachment,
      indexInReference: item.indexInReference,
      totalInReference: item.totalInReference,
      settings,
      vaultIndex,
      isDesktop,
      vaultBasePath,
      detectedBaseAttachmentPath,
      binaryHttpGet: env.binaryHttpGet,
      preferImmediateUrlCheck,
      usedTargetPaths,
      localApiProbeState
    });
    results.push(inspected);
  }
  (_g = env.onProgress) == null ? void 0 : _g.call(env, results.length, workItems.length, "Done");
  return { results, vaultIndex };
}
async function ensureVaultFolderExists(app, folderPath) {
  const cleaned = folderPath.replace(/^\/+|\/+$/g, "");
  if (!cleaned) return;
  const segments = cleaned.split("/").filter(Boolean);
  let current = "";
  for (const segment of segments) {
    current = current ? `${current}/${segment}` : segment;
    if (!await app.vault.adapter.exists(current)) {
      await app.vault.adapter.mkdir(current);
    }
  }
}
async function writeBinaryToVault(app, targetPath, bytes) {
  const safePath = vaultRelativePath(targetPath);
  const folder = safePath.includes("/") ? safePath.slice(0, safePath.lastIndexOf("/")) : "";
  if (folder) {
    await ensureVaultFolderExists(app, folder);
  }
  const copyBuffer = new Uint8Array(bytes.byteLength);
  copyBuffer.set(bytes);
  const arrayBuffer = copyBuffer.buffer;
  const existing = app.vault.getAbstractFileByPath(safePath);
  if (existing instanceof import_obsidian3.TFile && typeof app.vault.modifyBinary === "function") {
    await app.vault.modifyBinary(existing, arrayBuffer);
    return existing;
  }
  if (!existing && typeof app.vault.createBinary === "function") {
    return await app.vault.createBinary(safePath, arrayBuffer);
  }
  await app.vault.adapter.writeBinary(safePath, arrayBuffer);
  const refreshed = app.vault.getAbstractFileByPath(safePath);
  return refreshed instanceof import_obsidian3.TFile ? refreshed : null;
}
async function allocateNonCollidingVaultPath(app, desiredPath, vaultIndex) {
  const base = desiredPath.replace(/\.pdf$/i, "");
  let candidate = `${base}-zotero.pdf`;
  let counter = 2;
  while (findVaultFileAtPath(vaultIndex, candidate) || await app.vault.adapter.exists(candidate)) {
    candidate = `${base}-zotero-${counter}.pdf`;
    counter++;
  }
  return vaultRelativePath(candidate);
}
async function executePdfSyncPlan(app, items, vaultIndex, env = {}) {
  var _a, _b, _c, _d;
  const isDesktop = (_a = env.isDesktop) != null ? _a : import_obsidian3.Platform.isDesktop;
  const summary = {
    copied: 0,
    overwritten: 0,
    keptBoth: 0,
    skipped: 0,
    alreadyIdentical: 0,
    linkedInVault: 0,
    failed: 0,
    errors: [],
    results: items
  };
  const actionable = items.filter((item) => item.selectedAction !== "skip");
  let completedActionable = 0;
  for (const item of items) {
    if ((_b = env.signal) == null ? void 0 : _b.aborted) break;
    if (item.selectedAction === "skip") {
      item.executionState = "skipped";
      if (item.status === "identical" || item.status === "identical-elsewhere") {
        summary.alreadyIdentical++;
      } else if (item.status === "linked-in-vault") {
        summary.linkedInVault++;
      } else {
        summary.skipped++;
      }
      continue;
    }
    (_c = env.onProgress) == null ? void 0 : _c.call(env, completedActionable, actionable.length, item.citeKey || item.attachmentTitle);
    try {
      let bytes = item.sourceBytes;
      if (!bytes) {
        if (item.sourceLocalPath) {
          const fs = await loadNodeFs();
          bytes = Uint8Array.from(await fs.promises.readFile(item.sourceLocalPath));
        } else if (item.sourceUrl) {
          const fetched = await fetchPdfFromRemoteUrl(item.sourceUrl, isDesktop, env.binaryHttpGet);
          if (!fetched.ok || !fetched.bytes) {
            throw new Error(fetched.reason || "Failed to download PDF.");
          }
          bytes = fetched.bytes;
        } else {
          throw new Error("No readable PDF source is available.");
        }
      }
      if (!isValidPdfBuffer(bytes)) {
        throw new Error("Source file does not contain a valid PDF header (%PDF-).");
      }
      const sha256 = item.sourceSha256 || await computeSha256Hex(bytes, isDesktop);
      item.sourceSha256 = sha256;
      item.sourceSize = bytes.byteLength;
      if (item.deferredDownload && item.selectedAction === "copy") {
        const sameSizeFiles = vaultIndex.bySize.get(bytes.byteLength) || [];
        let duplicateVaultPath = "";
        for (const candidateFile of sameSizeFiles) {
          const vaultInfo = await getVaultFileHash(app, candidateFile, vaultIndex, isDesktop);
          if (vaultInfo.sha256 === sha256) {
            duplicateVaultPath = candidateFile.path;
            break;
          }
        }
        if (duplicateVaultPath) {
          item.status = "identical-elsewhere";
          item.matchReason = "content-hash";
          item.existingVaultPath = duplicateVaultPath;
          item.executionState = "skipped";
          item.executionPath = duplicateVaultPath;
          item.detail = `Downloaded PDF matches existing Vault file ${duplicateVaultPath} (SHA-256 ${shortHash(sha256)}). Skipped duplicate copy.`;
          summary.alreadyIdentical++;
          completedActionable++;
          continue;
        }
      }
      let destinationPath = item.targetPath;
      let state = "copied";
      if (item.selectedAction === "overwrite") {
        destinationPath = item.status === "different-elsewhere" && item.existingVaultPath ? item.existingVaultPath : item.targetPath;
        state = "overwritten";
      } else if (item.selectedAction === "keep-both") {
        const baseDesired = item.status === "different-elsewhere" && !findVaultFileAtPath(vaultIndex, item.targetPath) ? item.targetPath : await allocateNonCollidingVaultPath(app, item.targetPath, vaultIndex);
        destinationPath = baseDesired;
        state = "kept-both";
      }
      const writtenFile = await writeBinaryToVault(app, destinationPath, bytes);
      if (writtenFile) {
        registerFileInVaultIndex(vaultIndex, writtenFile, sha256, bytes.byteLength);
      }
      item.executionState = state;
      item.executionPath = destinationPath;
      item.existingVaultPath = destinationPath;
      item.vaultSize = bytes.byteLength;
      item.vaultSha256 = sha256;
      item.status = "identical";
      item.selectedAction = "skip";
      item.executionMessage = state === "overwritten" ? `Overwrote ${destinationPath}` : state === "kept-both" ? `Saved copy to ${destinationPath}` : `Copied to ${destinationPath}`;
      item.detail = `${item.executionMessage} (${formatByteSize(bytes.byteLength)}, SHA-256 ${shortHash(sha256)}).`;
      if (state === "overwritten") summary.overwritten++;
      else if (state === "kept-both") summary.keptBoth++;
      else summary.copied++;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      item.executionState = "failed";
      item.executionMessage = message;
      summary.failed++;
      summary.errors.push({
        citeKey: item.citeKey,
        targetPath: item.targetPath,
        message
      });
    }
    completedActionable++;
  }
  (_d = env.onProgress) == null ? void 0 : _d.call(env, completedActionable, actionable.length, "Done");
  return summary;
}

// src/pdf-sync-modal.ts
var import_obsidian4 = require("obsidian");
function sourceKindLabel(kind) {
  switch (kind) {
    case "storage":
      return "Zotero Storage";
    case "linked-file":
      return "Linked File";
    case "linked-url":
      return "Linked URL";
    case "local-api":
      return "Local API";
  }
}
function statusMeta(status) {
  switch (status) {
    case "missing":
      return { label: "Ready to Copy", tone: "missing" };
    case "identical":
      return { label: "Consistent", tone: "consistent" };
    case "identical-elsewhere":
      return { label: "In Vault (Other Path)", tone: "consistent" };
    case "linked-in-vault":
      return { label: "Linked in Vault", tone: "linked" };
    case "different":
      return { label: "Inconsistent", tone: "conflict" };
    case "different-elsewhere":
      return { label: "Name Conflict (Differs)", tone: "conflict" };
    case "unresolved":
      return { label: "Unresolved", tone: "error" };
  }
}
function matchesTab(item, tab) {
  if (tab === "all") return true;
  if (tab === "missing") return item.status === "missing";
  if (tab === "inconsistent") return item.status === "different" || item.status === "different-elsewhere";
  if (tab === "consistent") {
    return item.status === "identical" || item.status === "identical-elsewhere" || item.status === "linked-in-vault";
  }
  return item.status === "unresolved";
}
function availableActionsForItem(item) {
  if (item.status === "missing") {
    return [
      { value: "copy", label: item.deferredDownload ? "Download & Copy" : "Copy to Vault" },
      { value: "skip", label: "Skip" }
    ];
  }
  if (item.status === "different") {
    return [
      { value: "skip", label: "Skip (Keep Vault)" },
      { value: "overwrite", label: "Overwrite Vault" },
      { value: "keep-both", label: "Keep Both" }
    ];
  }
  if (item.status === "different-elsewhere") {
    return [
      { value: "skip", label: "Skip" },
      { value: "keep-both", label: "Copy to Target Path" },
      { value: "overwrite", label: "Overwrite Existing Path" }
    ];
  }
  if (item.status === "identical-elsewhere") {
    return [
      { value: "skip", label: "Skip (Already in Vault)" },
      { value: "copy", label: "Also Copy to Target" }
    ];
  }
  if (item.status === "linked-in-vault" && item.existingVaultPath && item.existingVaultPath.toLowerCase() !== item.targetPath.toLowerCase()) {
    return [
      { value: "skip", label: "Skip (Linked in Vault)" },
      { value: "copy", label: "Copy to Target Path" }
    ];
  }
  return null;
}
function defaultCheckedActionForItem(item, rememberedAction) {
  const options = availableActionsForItem(item);
  if (!options) return "skip";
  if (rememberedAction && rememberedAction !== "skip" && options.some((o) => o.value === rememberedAction)) {
    return rememberedAction;
  }
  if (item.recommendedAction !== "skip" && options.some((o) => o.value === item.recommendedAction)) {
    return item.recommendedAction;
  }
  const firstActive = options.find((o) => o.value !== "skip");
  return firstActive ? firstActive.value : "skip";
}
var PdfSyncModal = class extends import_obsidian4.Modal {
  constructor(app, plugin, options = {}) {
    super(app);
    this.results = [];
    this.vaultIndex = null;
    this.activeTab = "all";
    this.searchQuery = "";
    this.busy = false;
    this.cancelSignal = { aborted: false };
    this.isClosed = false;
    this.rememberedActions = /* @__PURE__ */ new Map();
    this.lastToggledVisibleIndex = null;
    this.progressEl = null;
    this.progressTextEl = null;
    this.summaryEl = null;
    this.controlsEl = null;
    this.selectionBarEl = null;
    this.listEl = null;
    this.applyBtnEl = null;
    this.recheckBtnEl = null;
    this.plugin = plugin;
    this.options = options;
  }
  onOpen() {
    this.isClosed = false;
    this.modalEl.addClass("zotero-pdf-sync-modal");
    this.renderShell();
    this.plugin.runTask(this.runInspection());
  }
  onClose() {
    this.isClosed = true;
    this.cancelSignal.aborted = true;
    this.contentEl.empty();
  }
  renderShell() {
    const { contentEl } = this;
    contentEl.empty();
    const header = contentEl.createDiv({ cls: "zotero-pdf-sync-header" });
    const titleRow = header.createDiv({ cls: "zotero-pdf-sync-title-row" });
    (0, import_obsidian4.setIcon)(titleRow.createSpan({ cls: "zotero-pdf-sync-icon" }), "file-text");
    titleRow.createEl("h2", { text: "Zotero PDF Sync & Consistency Check" });
    const folderLabel = (this.plugin.settings.pdfCopyFolder || "").trim() || "(Vault root)";
    const formatLabel = (this.plugin.settings.pdfFileNameFormat || "{{citeKey}}").trim() || "{{citeKey}}";
    const scopeLabel = this.options.scopeLabel || (this.options.references ? `${this.options.references.length} ${this.options.references.length === 1 ? "reference" : "references"}` : "Entire Zotero Library");
    header.createDiv({
      cls: "zotero-pdf-sync-subtitle",
      text: `Scope: ${scopeLabel} \xB7 Target folder: ${folderLabel} \xB7 Filename: ${formatLabel}.pdf`
    });
    this.progressEl = contentEl.createDiv({ cls: "zotero-pdf-sync-progress" });
    this.progressTextEl = this.progressEl.createSpan({ text: "Preparing PDF check\u2026" });
    const cancelBtn = this.progressEl.createEl("button", { text: "Cancel", attr: { type: "button" } });
    cancelBtn.addEventListener("click", () => {
      this.cancelSignal.aborted = true;
    });
    this.summaryEl = contentEl.createDiv({ cls: "zotero-pdf-sync-summary" });
    this.controlsEl = contentEl.createDiv({ cls: "zotero-pdf-sync-controls" });
    this.selectionBarEl = contentEl.createDiv({ cls: "zotero-pdf-sync-selection-bar" });
    this.listEl = contentEl.createDiv({ cls: "zotero-pdf-sync-list" });
    const footer = contentEl.createDiv({ cls: "zotero-pdf-sync-footer" });
    const leftFooter = footer.createDiv({ cls: "zotero-pdf-sync-footer-left" });
    this.recheckBtnEl = leftFooter.createEl("button", { text: "Re-check", attr: { type: "button" } });
    this.recheckBtnEl.addEventListener("click", () => {
      if (!this.busy) {
        this.plugin.runTask(this.runInspection());
      }
    });
    const rightFooter = footer.createDiv({ cls: "zotero-pdf-sync-footer-right" });
    const closeBtn = rightFooter.createEl("button", { text: "Close", attr: { type: "button" } });
    closeBtn.addEventListener("click", () => this.close());
    this.applyBtnEl = rightFooter.createEl("button", {
      text: "Copy / Sync Selected (0)",
      cls: "mod-cta",
      attr: { type: "button" }
    });
    this.applyBtnEl.disabled = true;
    this.applyBtnEl.addEventListener("click", () => {
      if (!this.busy) {
        this.plugin.runTask(this.runExecution());
      }
    });
  }
  setBusy(busy, message = "") {
    this.busy = busy;
    if (this.progressEl) {
      this.progressEl.hidden = !busy;
    }
    if (this.progressTextEl && message) {
      this.progressTextEl.setText(message);
    }
    if (this.recheckBtnEl) {
      this.recheckBtnEl.disabled = busy;
    }
    this.updateApplyButton();
  }
  getVisibleItems() {
    const q = this.searchQuery.trim().toLowerCase();
    return this.results.filter((item) => {
      if (!matchesTab(item, this.activeTab)) return false;
      if (!q) return true;
      const haystack = `${item.citeKey} ${item.title} ${item.attachmentTitle} ${item.targetPath} ${item.existingVaultPath || ""} ${item.sourceDisplay}`.toLowerCase();
      return haystack.includes(q);
    });
  }
  isItemActionable(item) {
    return availableActionsForItem(item) !== null;
  }
  isItemSelected(item) {
    return item.selectedAction !== "skip";
  }
  setItemSelected(item, selected) {
    if (!this.isItemActionable(item)) return;
    if (selected) {
      const nextAction = defaultCheckedActionForItem(item, this.rememberedActions.get(item.id));
      item.selectedAction = nextAction;
      if (nextAction !== "skip") {
        this.rememberedActions.set(item.id, nextAction);
      }
    } else {
      if (item.selectedAction !== "skip") {
        this.rememberedActions.set(item.id, item.selectedAction);
      }
      item.selectedAction = "skip";
    }
  }
  countPendingActions() {
    return this.results.filter((item) => item.selectedAction !== "skip").length;
  }
  updateApplyButton() {
    if (!this.applyBtnEl) return;
    const count = this.countPendingActions();
    this.applyBtnEl.setText(count > 0 ? `Copy / Sync Selected (${count})` : "Select PDFs to Copy");
    this.applyBtnEl.disabled = this.busy || count === 0;
  }
  async runInspection() {
    this.cancelSignal = { aborted: false };
    this.lastToggledVisibleIndex = null;
    this.rememberedActions.clear();
    this.setBusy(true, "Loading Zotero library\u2026");
    try {
      let references = this.options.references;
      if (!references) {
        const data = await this.plugin.loadBibData(false);
        if (!data) {
          if (!this.isClosed) {
            this.results = [];
            this.setBusy(false);
            this.renderResults();
          }
          return;
        }
        references = data.items;
      }
      const { results, vaultIndex } = await inspectPdfAttachmentsForReferences(
        this.app,
        references,
        this.plugin.settings,
        {
          signal: this.cancelSignal,
          onProgress: (completed, total, label) => {
            if (this.isClosed) return;
            this.setBusy(true, `Checking PDF attachments (${completed}/${total}): ${label}`);
          }
        }
      );
      if (this.isClosed) return;
      this.results = results;
      this.vaultIndex = vaultIndex;
      this.setBusy(false);
      this.renderResults();
    } catch (error) {
      if (!this.isClosed) {
        this.setBusy(false);
        const detail = error instanceof Error ? error.message : String(error);
        new import_obsidian4.Notice(`PDF check failed: ${detail}`);
      }
    }
  }
  async runExecution() {
    if (!this.vaultIndex) return;
    const pendingCount = this.countPendingActions();
    if (pendingCount === 0) return;
    this.cancelSignal = { aborted: false };
    this.setBusy(true, `Copying PDF attachments (0/${pendingCount})\u2026`);
    try {
      const summary = await executePdfSyncPlan(
        this.app,
        this.results,
        this.vaultIndex,
        {
          signal: this.cancelSignal,
          onProgress: (completed, total, label) => {
            if (this.isClosed) return;
            this.setBusy(true, `Copying PDF attachments (${completed}/${total}): ${label}`);
          }
        }
      );
      if (this.isClosed) return;
      this.setBusy(false);
      this.renderResults();
      const parts = [];
      if (summary.copied > 0) parts.push(`${summary.copied} copied`);
      if (summary.overwritten > 0) parts.push(`${summary.overwritten} overwritten`);
      if (summary.keptBoth > 0) parts.push(`${summary.keptBoth} saved as new copy`);
      if (summary.alreadyIdentical > 0) parts.push(`${summary.alreadyIdentical} already consistent`);
      if (summary.linkedInVault > 0) parts.push(`${summary.linkedInVault} linked in vault`);
      if (summary.failed > 0) parts.push(`${summary.failed} failed`);
      new import_obsidian4.Notice(`PDF Sync complete: ${parts.join(", ") || "no changes"}.`);
      await this.plugin.refreshLibraryViews();
    } catch (error) {
      if (!this.isClosed) {
        this.setBusy(false);
        const detail = error instanceof Error ? error.message : String(error);
        new import_obsidian4.Notice(`PDF copy failed: ${detail}`);
      }
    }
  }
  setAllConflictsAction(action) {
    for (const item of this.results) {
      if (item.status === "different" || item.status === "different-elsewhere") {
        item.selectedAction = action;
        if (action !== "skip") {
          this.rememberedActions.set(item.id, action);
        }
      }
    }
    this.renderSelectionAndList();
  }
  renderResults() {
    this.renderSummary();
    this.renderControls();
    this.renderSelectionAndList();
  }
  renderSelectionAndList() {
    this.renderSelectionBar();
    this.renderList();
    this.updateApplyButton();
  }
  renderSummary() {
    if (!this.summaryEl) return;
    this.summaryEl.empty();
    const counts = {
      missing: this.results.filter((r) => r.status === "missing").length,
      inconsistent: this.results.filter((r) => r.status === "different" || r.status === "different-elsewhere").length,
      consistent: this.results.filter(
        (r) => r.status === "identical" || r.status === "identical-elsewhere" || r.status === "linked-in-vault"
      ).length,
      unresolved: this.results.filter((r) => r.status === "unresolved").length
    };
    const cards = [
      { tab: "missing", label: "Ready to Copy", count: counts.missing, tone: "missing" },
      { tab: "inconsistent", label: "Inconsistent", count: counts.inconsistent, tone: "conflict" },
      { tab: "consistent", label: "In Vault & Consistent", count: counts.consistent, tone: "consistent" },
      { tab: "unresolved", label: "Unresolved", count: counts.unresolved, tone: "error" }
    ];
    for (const card of cards) {
      const el = this.summaryEl.createEl("button", {
        cls: `zotero-pdf-sync-stat is-${card.tone}${this.activeTab === card.tab ? " is-active" : ""}`,
        attr: { type: "button" }
      });
      el.createDiv({ cls: "zotero-pdf-sync-stat-value", text: String(card.count) });
      el.createDiv({ cls: "zotero-pdf-sync-stat-label", text: card.label });
      el.addEventListener("click", () => {
        this.activeTab = this.activeTab === card.tab ? "all" : card.tab;
        this.lastToggledVisibleIndex = null;
        this.renderResults();
      });
    }
  }
  renderControls() {
    if (!this.controlsEl) return;
    this.controlsEl.empty();
    const tabsWrap = this.controlsEl.createDiv({ cls: "zotero-pdf-sync-tabs" });
    const tabs = [
      { id: "all", label: `All (${this.results.length})` },
      { id: "missing", label: "Missing" },
      { id: "inconsistent", label: "Inconsistent" },
      { id: "consistent", label: "Consistent" },
      { id: "unresolved", label: "Unresolved" }
    ];
    for (const tab of tabs) {
      const btn = tabsWrap.createEl("button", {
        cls: `zotero-pdf-sync-tab${this.activeTab === tab.id ? " is-active" : ""}`,
        text: tab.label,
        attr: { type: "button" }
      });
      btn.addEventListener("click", () => {
        this.activeTab = tab.id;
        this.lastToggledVisibleIndex = null;
        this.renderResults();
      });
    }
    const searchInput = this.controlsEl.createEl("input", {
      cls: "zotero-pdf-sync-search",
      type: "search",
      placeholder: "Filter by cite key, title, path\u2026",
      attr: { "aria-label": "Filter PDF check results" }
    });
    searchInput.value = this.searchQuery;
    searchInput.addEventListener("input", () => {
      this.searchQuery = searchInput.value;
      this.lastToggledVisibleIndex = null;
      this.renderSelectionAndList();
    });
    const hasConflicts = this.results.some((r) => r.status === "different" || r.status === "different-elsewhere");
    if (hasConflicts) {
      const bulkWrap = this.controlsEl.createDiv({ cls: "zotero-pdf-sync-bulk" });
      bulkWrap.createSpan({ cls: "zotero-pdf-sync-bulk-label", text: "Inconsistent PDFs:" });
      const bulkActions = [
        { label: "Skip All", action: "skip" },
        { label: "Overwrite All", action: "overwrite" },
        { label: "Keep Both", action: "keep-both" }
      ];
      for (const entry of bulkActions) {
        const btn = bulkWrap.createEl("button", { text: entry.label, attr: { type: "button" } });
        btn.addEventListener("click", () => this.setAllConflictsAction(entry.action));
      }
    }
  }
  renderSelectionBar() {
    if (!this.selectionBarEl) return;
    this.selectionBarEl.empty();
    const totalActionable = this.results.filter((item) => this.isItemActionable(item));
    if (this.results.length === 0 || totalActionable.length === 0) {
      this.selectionBarEl.hidden = true;
      return;
    }
    this.selectionBarEl.hidden = false;
    const visibleItems = this.getVisibleItems();
    const visibleActionable = visibleItems.filter((item) => this.isItemActionable(item));
    const visibleSelectedCount = visibleActionable.filter((item) => this.isItemSelected(item)).length;
    const totalSelectedCount = this.countPendingActions();
    const leftWrap = this.selectionBarEl.createEl("label", { cls: "zotero-pdf-sync-select-all" });
    const masterCheckbox = leftWrap.createEl("input", {
      type: "checkbox",
      attr: { "aria-label": "Select all visible PDF attachments" }
    });
    masterCheckbox.disabled = visibleActionable.length === 0;
    masterCheckbox.checked = visibleActionable.length > 0 && visibleSelectedCount === visibleActionable.length;
    masterCheckbox.indeterminate = visibleSelectedCount > 0 && visibleSelectedCount < visibleActionable.length;
    masterCheckbox.addEventListener("change", () => {
      const shouldSelect = masterCheckbox.checked;
      for (const item of visibleActionable) {
        this.setItemSelected(item, shouldSelect);
      }
      this.renderSelectionAndList();
    });
    const countText = visibleItems.length === this.results.length ? `Selected ${totalSelectedCount} of ${totalActionable.length} (Shift+click for range)` : `Selected ${totalSelectedCount} total \xB7 ${visibleSelectedCount}/${visibleActionable.length} shown`;
    leftWrap.createSpan({ cls: "zotero-pdf-sync-select-count", text: countText });
    const actionsWrap = this.selectionBarEl.createDiv({ cls: "zotero-pdf-sync-selection-actions" });
    const selectVisibleBtn = actionsWrap.createEl("button", {
      text: visibleItems.length === this.results.length ? "Select All" : "Select Visible",
      attr: { type: "button" }
    });
    selectVisibleBtn.disabled = visibleActionable.length === 0 || visibleSelectedCount === visibleActionable.length;
    selectVisibleBtn.addEventListener("click", () => {
      for (const item of visibleActionable) {
        this.setItemSelected(item, true);
      }
      this.renderSelectionAndList();
    });
    const missingCount = this.results.filter((item) => item.status === "missing").length;
    if (missingCount > 0) {
      const selectMissingBtn = actionsWrap.createEl("button", {
        text: "Missing Only",
        attr: { type: "button" }
      });
      selectMissingBtn.addEventListener("click", () => {
        for (const item of this.results) {
          this.setItemSelected(item, item.status === "missing");
        }
        this.renderSelectionAndList();
      });
    }
    const clearBtn = actionsWrap.createEl("button", {
      text: "Clear Selection",
      attr: { type: "button" }
    });
    clearBtn.disabled = totalSelectedCount === 0;
    clearBtn.addEventListener("click", () => {
      for (const item of this.results) {
        this.setItemSelected(item, false);
      }
      this.renderSelectionAndList();
    });
  }
  renderList() {
    const listEl = this.listEl;
    if (!listEl) return;
    listEl.empty();
    if (this.results.length === 0) {
      listEl.createDiv({
        cls: "zotero-pdf-sync-empty",
        text: "No PDF attachments were found for the selected Zotero reference(s)."
      });
      return;
    }
    const visible = this.getVisibleItems();
    if (visible.length === 0) {
      listEl.createDiv({
        cls: "zotero-pdf-sync-empty",
        text: "No PDF attachments match the current filter."
      });
      return;
    }
    visible.forEach((item, visibleIndex) => {
      const options = availableActionsForItem(item);
      const actionable = options !== null;
      const selected = actionable && this.isItemSelected(item);
      const row = listEl.createDiv({
        cls: `zotero-pdf-sync-item is-${statusMeta(item.status).tone}${selected ? " is-selected" : ""}`
      });
      const checkboxWrap = row.createDiv({ cls: "zotero-pdf-sync-checkbox-wrap" });
      const checkbox = checkboxWrap.createEl("input", {
        type: "checkbox",
        attr: {
          "aria-label": `Select ${item.citeKey || item.attachmentTitle}`
        }
      });
      checkbox.checked = selected;
      checkbox.disabled = !actionable;
      if (actionable) {
        checkbox.addEventListener("click", (event) => {
          const nextChecked = checkbox.checked;
          if (event.shiftKey && this.lastToggledVisibleIndex !== null) {
            const start = Math.min(this.lastToggledVisibleIndex, visibleIndex);
            const end = Math.max(this.lastToggledVisibleIndex, visibleIndex);
            for (let idx = start; idx <= end; idx++) {
              this.setItemSelected(visible[idx], nextChecked);
            }
          } else {
            this.setItemSelected(item, nextChecked);
          }
          this.lastToggledVisibleIndex = visibleIndex;
          this.renderSelectionAndList();
        });
      }
      const mainCol = row.createDiv({ cls: "zotero-pdf-sync-item-main" });
      const topLine = mainCol.createDiv({ cls: "zotero-pdf-sync-item-top" });
      topLine.createSpan({ cls: "zotero-pdf-sync-citekey", text: item.citeKey || "(No CiteKey)" });
      topLine.createSpan({ cls: "zotero-pdf-sync-title", text: item.title });
      const badges = topLine.createDiv({ cls: "zotero-pdf-sync-badges" });
      badges.createSpan({ cls: "zotero-pdf-sync-source-badge", text: sourceKindLabel(item.sourceKind) });
      const meta = statusMeta(item.status);
      badges.createSpan({ cls: `zotero-pdf-sync-status-badge is-${meta.tone}`, text: meta.label });
      const pathsBlock = mainCol.createDiv({ cls: "zotero-pdf-sync-paths" });
      const zoteroMetaParts = [
        item.sourceSize !== void 0 ? formatByteSize(item.sourceSize) : "",
        item.sourceMtimeMs ? formatShortTimestamp(item.sourceMtimeMs) : "",
        item.sourceSha256 ? `sha256:${shortHash(item.sourceSha256)}` : ""
      ].filter(Boolean);
      const zoteroLine = pathsBlock.createDiv({ cls: "zotero-pdf-sync-path-line" });
      zoteroLine.createSpan({ cls: "zotero-pdf-sync-path-label", text: "Zotero:" });
      zoteroLine.createSpan({ cls: "zotero-pdf-sync-path-value", text: item.sourceDisplay || "\u2014" });
      if (zoteroMetaParts.length > 0) {
        zoteroLine.createSpan({ cls: "zotero-pdf-sync-path-meta", text: `(${zoteroMetaParts.join(" \xB7 ")})` });
      }
      const vaultPathDisplay = item.existingVaultPath || item.targetPath;
      const vaultMetaParts = [
        item.vaultSize !== void 0 ? formatByteSize(item.vaultSize) : "",
        item.vaultMtimeMs ? formatShortTimestamp(item.vaultMtimeMs) : "",
        item.vaultSha256 ? `sha256:${shortHash(item.vaultSha256)}` : ""
      ].filter(Boolean);
      if (item.status === "different" || item.status === "different-elsewhere") {
        if (item.newerSide === "zotero") vaultMetaParts.push("Zotero is newer");
        else if (item.newerSide === "vault") vaultMetaParts.push("Vault is newer");
      }
      const vaultLine = pathsBlock.createDiv({ cls: "zotero-pdf-sync-path-line" });
      vaultLine.createSpan({
        cls: "zotero-pdf-sync-path-label",
        text: item.existingVaultPath ? "Vault:" : "Target:"
      });
      vaultLine.createSpan({ cls: "zotero-pdf-sync-path-value", text: vaultPathDisplay });
      if (vaultMetaParts.length > 0) {
        vaultLine.createSpan({ cls: "zotero-pdf-sync-path-meta", text: `(${vaultMetaParts.join(" \xB7 ")})` });
      }
      mainCol.createDiv({ cls: "zotero-pdf-sync-detail", text: item.detail });
      if (item.resolutionHint) {
        mainCol.createDiv({ cls: "zotero-pdf-sync-hint", text: `Tip: ${item.resolutionHint}` });
      }
      if (item.executionState === "failed" && item.executionMessage) {
        mainCol.createDiv({ cls: "zotero-pdf-sync-error", text: `Error: ${item.executionMessage}` });
      }
      const actionCol = row.createDiv({ cls: "zotero-pdf-sync-item-action" });
      if (options) {
        const select = actionCol.createEl("select", {
          attr: { "aria-label": `Action for ${item.citeKey || item.attachmentTitle}` }
        });
        for (const opt of options) {
          select.createEl("option", { text: opt.label, attr: { value: opt.value } });
        }
        select.value = item.selectedAction;
        select.addEventListener("change", () => {
          const nextAction = select.value;
          item.selectedAction = nextAction;
          if (nextAction !== "skip") {
            this.rememberedActions.set(item.id, nextAction);
          }
          this.renderSelectionAndList();
        });
      } else {
        const readonlyText = item.executionState === "copied" ? "Copied" : item.executionState === "overwritten" ? "Overwritten" : item.executionState === "kept-both" ? "Saved Copy" : item.status === "unresolved" ? "Unavailable" : "Up to date";
        actionCol.createSpan({ cls: "zotero-pdf-sync-readonly-action", text: readonlyText });
      }
    });
  }
};

// src/main.ts
var import_color_classifier = __toESM(require_color_classifier());
var import_obsidian7 = require("obsidian");

// node_modules/turndown/lib/turndown.browser.es.js
function extend(destination) {
  for (var i = 1; i < arguments.length; i++) {
    var source = arguments[i];
    for (var key in source) {
      if (source.hasOwnProperty(key)) destination[key] = source[key];
    }
  }
  return destination;
}
function repeat(character, count) {
  return Array(count + 1).join(character);
}
function trimLeadingNewlines(string) {
  return string.replace(/^\n*/, "");
}
function trimTrailingNewlines(string) {
  var indexEnd = string.length;
  while (indexEnd > 0 && string[indexEnd - 1] === "\n") indexEnd--;
  return string.substring(0, indexEnd);
}
function trimNewlines(string) {
  return trimTrailingNewlines(trimLeadingNewlines(string));
}
var blockElements = [
  "ADDRESS",
  "ARTICLE",
  "ASIDE",
  "AUDIO",
  "BLOCKQUOTE",
  "BODY",
  "CANVAS",
  "CENTER",
  "DD",
  "DIR",
  "DIV",
  "DL",
  "DT",
  "FIELDSET",
  "FIGCAPTION",
  "FIGURE",
  "FOOTER",
  "FORM",
  "FRAMESET",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "HEADER",
  "HGROUP",
  "HR",
  "HTML",
  "ISINDEX",
  "LI",
  "MAIN",
  "MENU",
  "NAV",
  "NOFRAMES",
  "NOSCRIPT",
  "OL",
  "OUTPUT",
  "P",
  "PRE",
  "SECTION",
  "TABLE",
  "TBODY",
  "TD",
  "TFOOT",
  "TH",
  "THEAD",
  "TR",
  "UL"
];
function isBlock(node) {
  return is(node, blockElements);
}
var voidElements = [
  "AREA",
  "BASE",
  "BR",
  "COL",
  "COMMAND",
  "EMBED",
  "HR",
  "IMG",
  "INPUT",
  "KEYGEN",
  "LINK",
  "META",
  "PARAM",
  "SOURCE",
  "TRACK",
  "WBR"
];
function isVoid(node) {
  return is(node, voidElements);
}
function hasVoid(node) {
  return has(node, voidElements);
}
var meaningfulWhenBlankElements = [
  "A",
  "TABLE",
  "THEAD",
  "TBODY",
  "TFOOT",
  "TH",
  "TD",
  "IFRAME",
  "SCRIPT",
  "AUDIO",
  "VIDEO"
];
function isMeaningfulWhenBlank(node) {
  return is(node, meaningfulWhenBlankElements);
}
function hasMeaningfulWhenBlank(node) {
  return has(node, meaningfulWhenBlankElements);
}
function is(node, tagNames) {
  return tagNames.indexOf(node.nodeName) >= 0;
}
function has(node, tagNames) {
  return node.getElementsByTagName && tagNames.some(function(tagName) {
    return node.getElementsByTagName(tagName).length;
  });
}
var rules = {};
rules.paragraph = {
  filter: "p",
  replacement: function(content) {
    return "\n\n" + content + "\n\n";
  }
};
rules.lineBreak = {
  filter: "br",
  replacement: function(content, node, options) {
    return options.br + "\n";
  }
};
rules.heading = {
  filter: ["h1", "h2", "h3", "h4", "h5", "h6"],
  replacement: function(content, node, options) {
    var hLevel = Number(node.nodeName.charAt(1));
    if (options.headingStyle === "setext" && hLevel < 3) {
      var underline = repeat(hLevel === 1 ? "=" : "-", content.length);
      return "\n\n" + content + "\n" + underline + "\n\n";
    } else {
      return "\n\n" + repeat("#", hLevel) + " " + content + "\n\n";
    }
  }
};
rules.blockquote = {
  filter: "blockquote",
  replacement: function(content) {
    content = trimNewlines(content).replace(/^/gm, "> ");
    return "\n\n" + content + "\n\n";
  }
};
rules.list = {
  filter: ["ul", "ol"],
  replacement: function(content, node) {
    var parent = node.parentNode;
    if (parent.nodeName === "LI" && parent.lastElementChild === node) {
      return "\n" + content;
    } else {
      return "\n\n" + content + "\n\n";
    }
  }
};
rules.listItem = {
  filter: "li",
  replacement: function(content, node, options) {
    var prefix = options.bulletListMarker + "   ";
    var parent = node.parentNode;
    if (parent.nodeName === "OL") {
      var start = parent.getAttribute("start");
      var index = Array.prototype.indexOf.call(parent.children, node);
      prefix = (start ? Number(start) + index : index + 1) + ".  ";
    }
    var isParagraph = /\n$/.test(content);
    content = trimNewlines(content) + (isParagraph ? "\n" : "");
    content = content.replace(/\n/gm, "\n" + " ".repeat(prefix.length));
    return prefix + content + (node.nextSibling ? "\n" : "");
  }
};
rules.indentedCodeBlock = {
  filter: function(node, options) {
    return options.codeBlockStyle === "indented" && node.nodeName === "PRE" && node.firstChild && node.firstChild.nodeName === "CODE";
  },
  replacement: function(content, node, options) {
    return "\n\n    " + node.firstChild.textContent.replace(/\n/g, "\n    ") + "\n\n";
  }
};
rules.fencedCodeBlock = {
  filter: function(node, options) {
    return options.codeBlockStyle === "fenced" && node.nodeName === "PRE" && node.firstChild && node.firstChild.nodeName === "CODE";
  },
  replacement: function(content, node, options) {
    var className = node.firstChild.getAttribute("class") || "";
    var language = (className.match(/language-(\S+)/) || [null, ""])[1];
    var code = node.firstChild.textContent;
    var fenceChar = options.fence.charAt(0);
    var fenceSize = 3;
    var fenceInCodeRegex = new RegExp("^" + fenceChar + "{3,}", "gm");
    var match;
    while (match = fenceInCodeRegex.exec(code)) {
      if (match[0].length >= fenceSize) {
        fenceSize = match[0].length + 1;
      }
    }
    var fence = repeat(fenceChar, fenceSize);
    return "\n\n" + fence + language + "\n" + code.replace(/\n$/, "") + "\n" + fence + "\n\n";
  }
};
rules.horizontalRule = {
  filter: "hr",
  replacement: function(content, node, options) {
    return "\n\n" + options.hr + "\n\n";
  }
};
rules.inlineLink = {
  filter: function(node, options) {
    return options.linkStyle === "inlined" && node.nodeName === "A" && node.getAttribute("href");
  },
  replacement: function(content, node) {
    var href = node.getAttribute("href");
    if (href) href = href.replace(/([()])/g, "\\$1");
    var title = cleanAttribute(node.getAttribute("title"));
    if (title) title = ' "' + title.replace(/"/g, '\\"') + '"';
    return "[" + content + "](" + href + title + ")";
  }
};
rules.referenceLink = {
  filter: function(node, options) {
    return options.linkStyle === "referenced" && node.nodeName === "A" && node.getAttribute("href");
  },
  replacement: function(content, node, options) {
    var href = node.getAttribute("href");
    var title = cleanAttribute(node.getAttribute("title"));
    if (title) title = ' "' + title + '"';
    var replacement;
    var reference;
    switch (options.linkReferenceStyle) {
      case "collapsed":
        replacement = "[" + content + "][]";
        reference = "[" + content + "]: " + href + title;
        break;
      case "shortcut":
        replacement = "[" + content + "]";
        reference = "[" + content + "]: " + href + title;
        break;
      default:
        var id = this.references.length + 1;
        replacement = "[" + content + "][" + id + "]";
        reference = "[" + id + "]: " + href + title;
    }
    this.references.push(reference);
    return replacement;
  },
  references: [],
  append: function(options) {
    var references = "";
    if (this.references.length) {
      references = "\n\n" + this.references.join("\n") + "\n\n";
      this.references = [];
    }
    return references;
  }
};
rules.emphasis = {
  filter: ["em", "i"],
  replacement: function(content, node, options) {
    if (!content.trim()) return "";
    return options.emDelimiter + content + options.emDelimiter;
  }
};
rules.strong = {
  filter: ["strong", "b"],
  replacement: function(content, node, options) {
    if (!content.trim()) return "";
    return options.strongDelimiter + content + options.strongDelimiter;
  }
};
rules.code = {
  filter: function(node) {
    var hasSiblings = node.previousSibling || node.nextSibling;
    var isCodeBlock = node.parentNode.nodeName === "PRE" && !hasSiblings;
    return node.nodeName === "CODE" && !isCodeBlock;
  },
  replacement: function(content) {
    if (!content) return "";
    content = content.replace(/\r?\n|\r/g, " ");
    var extraSpace = /^`|^ .*?[^ ].* $|`$/.test(content) ? " " : "";
    var delimiter = "`";
    var matches = content.match(/`+/gm) || [];
    while (matches.indexOf(delimiter) !== -1) delimiter = delimiter + "`";
    return delimiter + extraSpace + content + extraSpace + delimiter;
  }
};
rules.image = {
  filter: "img",
  replacement: function(content, node) {
    var alt = cleanAttribute(node.getAttribute("alt"));
    var src = node.getAttribute("src") || "";
    var title = cleanAttribute(node.getAttribute("title"));
    var titlePart = title ? ' "' + title + '"' : "";
    return src ? "![" + alt + "](" + src + titlePart + ")" : "";
  }
};
function cleanAttribute(attribute) {
  return attribute ? attribute.replace(/(\n+\s*)+/g, "\n") : "";
}
function Rules(options) {
  this.options = options;
  this._keep = [];
  this._remove = [];
  this.blankRule = {
    replacement: options.blankReplacement
  };
  this.keepReplacement = options.keepReplacement;
  this.defaultRule = {
    replacement: options.defaultReplacement
  };
  this.array = [];
  for (var key in options.rules) this.array.push(options.rules[key]);
}
Rules.prototype = {
  add: function(key, rule) {
    this.array.unshift(rule);
  },
  keep: function(filter) {
    this._keep.unshift({
      filter,
      replacement: this.keepReplacement
    });
  },
  remove: function(filter) {
    this._remove.unshift({
      filter,
      replacement: function() {
        return "";
      }
    });
  },
  forNode: function(node) {
    if (node.isBlank) return this.blankRule;
    var rule;
    if (rule = findRule(this.array, node, this.options)) return rule;
    if (rule = findRule(this._keep, node, this.options)) return rule;
    if (rule = findRule(this._remove, node, this.options)) return rule;
    return this.defaultRule;
  },
  forEach: function(fn) {
    for (var i = 0; i < this.array.length; i++) fn(this.array[i], i);
  }
};
function findRule(rules2, node, options) {
  for (var i = 0; i < rules2.length; i++) {
    var rule = rules2[i];
    if (filterValue(rule, node, options)) return rule;
  }
  return void 0;
}
function filterValue(rule, node, options) {
  var filter = rule.filter;
  if (typeof filter === "string") {
    if (filter === node.nodeName.toLowerCase()) return true;
  } else if (Array.isArray(filter)) {
    if (filter.indexOf(node.nodeName.toLowerCase()) > -1) return true;
  } else if (typeof filter === "function") {
    if (filter.call(rule, node, options)) return true;
  } else {
    throw new TypeError("`filter` needs to be a string, array, or function");
  }
}
function collapseWhitespace(options) {
  var element = options.element;
  var isBlock2 = options.isBlock;
  var isVoid2 = options.isVoid;
  var isPre = options.isPre || function(node2) {
    return node2.nodeName === "PRE";
  };
  if (!element.firstChild || isPre(element)) return;
  var prevText = null;
  var keepLeadingWs = false;
  var prev = null;
  var node = next(prev, element, isPre);
  while (node !== element) {
    if (node.nodeType === 3 || node.nodeType === 4) {
      var text2 = node.data.replace(/[ \r\n\t]+/g, " ");
      if ((!prevText || / $/.test(prevText.data)) && !keepLeadingWs && text2[0] === " ") {
        text2 = text2.substr(1);
      }
      if (!text2) {
        node = remove(node);
        continue;
      }
      node.data = text2;
      prevText = node;
    } else if (node.nodeType === 1) {
      if (isBlock2(node) || node.nodeName === "BR") {
        if (prevText) {
          prevText.data = prevText.data.replace(/ $/, "");
        }
        prevText = null;
        keepLeadingWs = false;
      } else if (isVoid2(node) || isPre(node)) {
        prevText = null;
        keepLeadingWs = true;
      } else if (prevText) {
        keepLeadingWs = false;
      }
    } else {
      node = remove(node);
      continue;
    }
    var nextNode = next(prev, node, isPre);
    prev = node;
    node = nextNode;
  }
  if (prevText) {
    prevText.data = prevText.data.replace(/ $/, "");
    if (!prevText.data) {
      remove(prevText);
    }
  }
}
function remove(node) {
  var next2 = node.nextSibling || node.parentNode;
  node.parentNode.removeChild(node);
  return next2;
}
function next(prev, current, isPre) {
  if (prev && prev.parentNode === current || isPre(current)) {
    return current.nextSibling || current.parentNode;
  }
  return current.firstChild || current.nextSibling || current.parentNode;
}
var root = typeof window !== "undefined" ? window : {};
function canParseHTMLNatively() {
  var Parser = root.DOMParser;
  var canParse = false;
  try {
    if (new Parser().parseFromString("", "text/html")) {
      canParse = true;
    }
  } catch (e) {
  }
  return canParse;
}
function createHTMLParser() {
  var Parser = function() {
  };
  {
    if (shouldUseActiveX()) {
      Parser.prototype.parseFromString = function(string) {
        var doc = new window.ActiveXObject("htmlfile");
        doc.designMode = "on";
        doc.open();
        doc.write(string);
        doc.close();
        return doc;
      };
    } else {
      Parser.prototype.parseFromString = function(string) {
        var doc = document.implementation.createHTMLDocument("");
        doc.open();
        doc.write(string);
        doc.close();
        return doc;
      };
    }
  }
  return Parser;
}
function shouldUseActiveX() {
  var useActiveX = false;
  try {
    document.implementation.createHTMLDocument("").open();
  } catch (e) {
    if (root.ActiveXObject) useActiveX = true;
  }
  return useActiveX;
}
var HTMLParser = canParseHTMLNatively() ? root.DOMParser : createHTMLParser();
function RootNode(input, options) {
  var root2;
  if (typeof input === "string") {
    var doc = htmlParser().parseFromString(
      // DOM parsers arrange elements in the <head> and <body>.
      // Wrapping in a custom element ensures elements are reliably arranged in
      // a single element.
      '<x-turndown id="turndown-root">' + input + "</x-turndown>",
      "text/html"
    );
    root2 = doc.getElementById("turndown-root");
  } else {
    root2 = input.cloneNode(true);
  }
  collapseWhitespace({
    element: root2,
    isBlock,
    isVoid,
    isPre: options.preformattedCode ? isPreOrCode : null
  });
  return root2;
}
var _htmlParser;
function htmlParser() {
  _htmlParser = _htmlParser || new HTMLParser();
  return _htmlParser;
}
function isPreOrCode(node) {
  return node.nodeName === "PRE" || node.nodeName === "CODE";
}
function Node(node, options) {
  node.isBlock = isBlock(node);
  node.isCode = node.nodeName === "CODE" || node.parentNode.isCode;
  node.isBlank = isBlank(node);
  node.flankingWhitespace = flankingWhitespace(node, options);
  return node;
}
function isBlank(node) {
  return !isVoid(node) && !isMeaningfulWhenBlank(node) && /^\s*$/i.test(node.textContent) && !hasVoid(node) && !hasMeaningfulWhenBlank(node);
}
function flankingWhitespace(node, options) {
  if (node.isBlock || options.preformattedCode && node.isCode) {
    return { leading: "", trailing: "" };
  }
  var edges = edgeWhitespace(node.textContent);
  if (edges.leadingAscii && isFlankedByWhitespace("left", node, options)) {
    edges.leading = edges.leadingNonAscii;
  }
  if (edges.trailingAscii && isFlankedByWhitespace("right", node, options)) {
    edges.trailing = edges.trailingNonAscii;
  }
  return { leading: edges.leading, trailing: edges.trailing };
}
function edgeWhitespace(string) {
  var m = string.match(/^(([ \t\r\n]*)(\s*))(?:(?=\S)[\s\S]*\S)?((\s*?)([ \t\r\n]*))$/);
  return {
    leading: m[1],
    // whole string for whitespace-only strings
    leadingAscii: m[2],
    leadingNonAscii: m[3],
    trailing: m[4],
    // empty for whitespace-only strings
    trailingNonAscii: m[5],
    trailingAscii: m[6]
  };
}
function isFlankedByWhitespace(side, node, options) {
  var sibling;
  var regExp;
  var isFlanked;
  if (side === "left") {
    sibling = node.previousSibling;
    regExp = / $/;
  } else {
    sibling = node.nextSibling;
    regExp = /^ /;
  }
  if (sibling) {
    if (sibling.nodeType === 3) {
      isFlanked = regExp.test(sibling.nodeValue);
    } else if (options.preformattedCode && sibling.nodeName === "CODE") {
      isFlanked = false;
    } else if (sibling.nodeType === 1 && !isBlock(sibling)) {
      isFlanked = regExp.test(sibling.textContent);
    }
  }
  return isFlanked;
}
var reduce = Array.prototype.reduce;
var escapes = [
  [/\\/g, "\\\\"],
  [/\*/g, "\\*"],
  [/^-/g, "\\-"],
  [/^\+ /g, "\\+ "],
  [/^(=+)/g, "\\$1"],
  [/^(#{1,6}) /g, "\\$1 "],
  [/`/g, "\\`"],
  [/^~~~/g, "\\~~~"],
  [/\[/g, "\\["],
  [/\]/g, "\\]"],
  [/^>/g, "\\>"],
  [/_/g, "\\_"],
  [/^(\d+)\. /g, "$1\\. "]
];
function TurndownService(options) {
  if (!(this instanceof TurndownService)) return new TurndownService(options);
  var defaults = {
    rules,
    headingStyle: "setext",
    hr: "* * *",
    bulletListMarker: "*",
    codeBlockStyle: "indented",
    fence: "```",
    emDelimiter: "_",
    strongDelimiter: "**",
    linkStyle: "inlined",
    linkReferenceStyle: "full",
    br: "  ",
    preformattedCode: false,
    blankReplacement: function(content, node) {
      return node.isBlock ? "\n\n" : "";
    },
    keepReplacement: function(content, node) {
      return node.isBlock ? "\n\n" + node.outerHTML + "\n\n" : node.outerHTML;
    },
    defaultReplacement: function(content, node) {
      return node.isBlock ? "\n\n" + content + "\n\n" : content;
    }
  };
  this.options = extend({}, defaults, options);
  this.rules = new Rules(this.options);
}
TurndownService.prototype = {
  /**
   * The entry point for converting a string or DOM node to Markdown
   * @public
   * @param {String|HTMLElement} input The string or DOM node to convert
   * @returns A Markdown representation of the input
   * @type String
   */
  turndown: function(input) {
    if (!canConvert(input)) {
      throw new TypeError(
        input + " is not a string, or an element/document/fragment node."
      );
    }
    if (input === "") return "";
    var output = process2.call(this, new RootNode(input, this.options));
    return postProcess.call(this, output);
  },
  /**
   * Add one or more plugins
   * @public
   * @param {Function|Array} plugin The plugin or array of plugins to add
   * @returns The Turndown instance for chaining
   * @type Object
   */
  use: function(plugin) {
    if (Array.isArray(plugin)) {
      for (var i = 0; i < plugin.length; i++) this.use(plugin[i]);
    } else if (typeof plugin === "function") {
      plugin(this);
    } else {
      throw new TypeError("plugin must be a Function or an Array of Functions");
    }
    return this;
  },
  /**
   * Adds a rule
   * @public
   * @param {String} key The unique key of the rule
   * @param {Object} rule The rule
   * @returns The Turndown instance for chaining
   * @type Object
   */
  addRule: function(key, rule) {
    this.rules.add(key, rule);
    return this;
  },
  /**
   * Keep a node (as HTML) that matches the filter
   * @public
   * @param {String|Array|Function} filter The unique key of the rule
   * @returns The Turndown instance for chaining
   * @type Object
   */
  keep: function(filter) {
    this.rules.keep(filter);
    return this;
  },
  /**
   * Remove a node that matches the filter
   * @public
   * @param {String|Array|Function} filter The unique key of the rule
   * @returns The Turndown instance for chaining
   * @type Object
   */
  remove: function(filter) {
    this.rules.remove(filter);
    return this;
  },
  /**
   * Escapes Markdown syntax
   * @public
   * @param {String} string The string to escape
   * @returns A string with Markdown syntax escaped
   * @type String
   */
  escape: function(string) {
    return escapes.reduce(function(accumulator, escape) {
      return accumulator.replace(escape[0], escape[1]);
    }, string);
  }
};
function process2(parentNode) {
  var self = this;
  return reduce.call(parentNode.childNodes, function(output, node) {
    node = new Node(node, self.options);
    var replacement = "";
    if (node.nodeType === 3) {
      replacement = node.isCode ? node.nodeValue : self.escape(node.nodeValue);
    } else if (node.nodeType === 1) {
      replacement = replacementForNode.call(self, node);
    }
    return join(output, replacement);
  }, "");
}
function postProcess(output) {
  var self = this;
  this.rules.forEach(function(rule) {
    if (typeof rule.append === "function") {
      output = join(output, rule.append(self.options));
    }
  });
  return output.replace(/^[\t\r\n]+/, "").replace(/[\t\r\n\s]+$/, "");
}
function replacementForNode(node) {
  var rule = this.rules.forNode(node);
  var content = process2.call(this, node);
  var whitespace = node.flankingWhitespace;
  if (whitespace.leading || whitespace.trailing) content = content.trim();
  return whitespace.leading + rule.replacement(content, node, this.options) + whitespace.trailing;
}
function join(output, replacement) {
  var s1 = trimTrailingNewlines(output);
  var s2 = trimLeadingNewlines(replacement);
  var nls = Math.max(output.length - s1.length, replacement.length - s2.length);
  var separator = "\n\n".substring(0, nls);
  return s1 + separator + s2;
}
function canConvert(input) {
  return input != null && (typeof input === "string" || input.nodeType && (input.nodeType === 1 || input.nodeType === 9 || input.nodeType === 11));
}
var turndown_browser_es_default = TurndownService;

// src/modal.ts
var import_obsidian5 = require("obsidian");
var ReferenceSuggestModal = class extends import_obsidian5.FuzzySuggestModal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
    this.entries = [];
  }
  onOpen() {
    this.plugin.runTask(this.loadEntries());
  }
  async loadEntries() {
    const data = await this.plugin.loadBibData();
    if (!data) {
      this.close();
      return;
    }
    this.data = data;
    this.entries = data.items.map((entry) => {
      var _a;
      const year = ((_a = entry.date.match(/\d{4}/)) == null ? void 0 : _a[0]) || "";
      return { ...entry, inlineReference: `${createAuthorKey(entry.creators)}, (${year}), '${entry.title}'
${entry.citationKey}` };
    }).sort(orderByDateModified);
    this.entries.unshift(createReference({ citationKey: "Entire Library", inlineReference: "Entire Library: " + this.plugin.settings.bibPath }));
    this.inputEl.dispatchEvent(new Event("input"));
  }
  getItems() {
    return this.entries;
  }
  getItemText(entry) {
    return entry.inlineReference;
  }
  onChooseItem(entry) {
    this.plugin.runTask(this.importEntries(entry));
  }
  async importEntries(selected) {
    const entries = selected.citationKey === "Entire Library" ? this.data.items : this.data.items.filter((entry) => entry.citationKey === selected.citationKey);
    const paths = this.plugin.planNoteWrites(this.data, entries);
    for (const entry of entries) await this.plugin.createNote(entry, this.data, paths);
    const last = entries[entries.length - 1];
    if (last) await openSelectedNote(this.app, last, this.plugin.settings.exportTitle, this.plugin.settings.exportPath);
  }
};
var UpdateLibraryModal = class extends import_obsidian5.Modal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
  }
  onOpen() {
    this.plugin.runTask(this.updateLibrary());
  }
  async updateLibrary() {
    try {
      const data = await this.plugin.loadBibData();
      if (!data) return;
      const entries = await this.plugin.updateLibraryEntries(data);
      new import_obsidian5.Notice(`Updated ${entries.length} literature note(s)`);
    } finally {
      this.close();
    }
  }
};

// src/settings.ts
var import_obsidian6 = require("obsidian");
var TRANSFORMATION_KEYS = [
  "keyH1",
  "keyH2",
  "keyH3",
  "keyH4",
  "keyH5",
  "keyH6",
  "keyMergeAbove",
  "keyCommentPrepend",
  "keyTask",
  "keyKeyword"
];
var COLOR_RULE_KEYS = [
  "colourYellowText",
  "colourRedText",
  "colourGreenText",
  "colourBlueText",
  "colourPurpleText",
  "colourOrangeText",
  "colourCyanText",
  "colourMagentaText",
  "colourGrayText",
  "colourBlackText",
  "colourWhiteText",
  "colourCustomHexText"
];
var HIGHLIGHT_STYLE_KEYS = [
  "isHighlightQuote",
  "isHighlightBold",
  "isHighlightItalic",
  "isHighlightHighlighted",
  "isHighlightColoured",
  "isHighlightBullet",
  "isHighlightBlockquote"
];
var COMMENT_STYLE_KEYS = [
  "isCommentQuote",
  "isCommentBold",
  "isCommentItalic",
  "isCommentHighlighted",
  "isCommentColoured",
  "isCommentBullet",
  "isCommentBlockquote"
];
var TAG_STYLE_KEYS = [
  "isTagHash",
  "isTagQuote",
  "isTagBold",
  "isTagItalic",
  "isTagHighlighted",
  "isTagColoured",
  "isTagBullet",
  "isTagBlockquote"
];
var MCP_TOOL_NAMES = [
  "get_library_overview",
  "list_collections_and_tags",
  "search_references",
  "get_reference_detail",
  "get_literature_note",
  "search_literature_notes"
];
var SettingTab = class extends import_obsidian6.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  getControlValue(key) {
    if (key === "templateContent") {
      const builtIn = getBuiltInTemplateContent(this.plugin.settings.templateType);
      if (builtIn !== null) return builtIn;
    }
    return super.getControlValue(key);
  }
  // Native controls persist existing keys; changing the source also refreshes field discovery and watchers.
  async setControlValue(key, value) {
    if (key === "templateType" && typeof value === "string") {
      const builtIn = getBuiltInTemplateContent(value);
      if (builtIn !== null) {
        this.plugin.settings.templateContent = builtIn;
      }
      await super.setControlValue(key, value);
      this.update();
      return;
    }
    if (key === "templateContent" && typeof value === "string") {
      const builtIn = getBuiltInTemplateContent(this.plugin.settings.templateType);
      if (builtIn !== null && value !== builtIn) {
        this.plugin.settings.templateType = "Custom";
      }
      await super.setControlValue(key, value);
      return;
    }
    await super.setControlValue(key, value);
    if (key === "bibPath" || key === "dataSource" || key === "zoteroDataDir" || key === "zoteroLocalApiUrl" || key === "zoteroLinkedAttachmentBaseDir") {
      if (typeof this.plugin.syncExternalSourceWatcher === "function") {
        await this.plugin.syncExternalSourceWatcher();
      }
      await this.plugin.refreshDiscoveredLibraryFields(true);
      await this.plugin.refreshLibraryViews();
    }
  }
  validateTransformation(key, value) {
    if (value && TRANSFORMATION_KEYS.some((other) => other !== key && this.plugin.settings[other] === value)) {
      return "This value is already assigned to another transformation. Choose a different value.";
    }
  }
  resolveMcpServerScriptPath() {
    var _a, _b, _c, _d, _e, _f;
    const adapter = (_b = (_a = this.app) == null ? void 0 : _a.vault) == null ? void 0 : _b.adapter;
    let basePath = "";
    if (adapter !== null && typeof adapter === "object" && "getBasePath" in adapter) {
      const getBasePath = adapter.getBasePath;
      if (typeof getBasePath === "function") {
        const resolved = getBasePath.call(adapter);
        if (typeof resolved === "string") {
          basePath = resolved.replace(/[\\/]+$/, "");
        }
      }
    }
    const configDir = ((_d = (_c = this.app) == null ? void 0 : _c.vault) == null ? void 0 : _d.configDir) || "";
    const pluginId = ((_f = (_e = this.plugin) == null ? void 0 : _e.manifest) == null ? void 0 : _f.id) || "zotero-lib-view";
    const relativePath = configDir ? `${configDir}/plugins/${pluginId}/mcp-server.cjs` : `<ConfigDir>/plugins/${pluginId}/mcp-server.cjs`;
    return basePath ? `${basePath}/${relativePath}` : `<Vault>/${relativePath}`;
  }
  async copyTextToClipboard(text2, successMessage) {
    try {
      await navigator.clipboard.writeText(text2);
      new import_obsidian6.Notice(successMessage);
    } catch (e) {
      new import_obsidian6.Notice("Failed to copy to clipboard. You can copy the snippet directly from the settings box.");
    }
  }
  countActiveFlags(keys) {
    return keys.reduce((count, key) => count + (this.plugin.settings[key] ? 1 : 0), 0);
  }
  getSettingDefinitions() {
    return [
      {
        type: "group",
        heading: "Data Source & Sync",
        cls: "zotero-settings-section",
        items: [
          {
            name: "Data Source",
            desc: "Choose how Zotero Lib View reads your library: Better BibTeX JSON file (desktop & mobile), direct Zotero SQLite database (desktop, offline), or Zotero 7+ Local API (desktop, live HTTP).",
            aliases: ["import library", "sqlite", "local api", "better bibtex", "json"],
            control: {
              type: "dropdown",
              key: "dataSource",
              options: {
                "bib-json": "Better BibTeX JSON (vault file)",
                "zotero-sqlite": "Zotero SQLite database (direct, desktop)",
                "zotero-local-api": "Zotero Local API (Zotero 7+, desktop)"
              }
            }
          },
          {
            name: "Better BibTeX JSON File",
            desc: "Relative path from your vault root to the Better BibTeX JSON file (for example, library.json or zotero/library.json).",
            visible: () => (this.plugin.settings.dataSource || "bib-json") === "bib-json",
            control: {
              type: "file",
              key: "bibPath",
              placeholder: "zotero/library.json",
              filter: (file) => file.extension.toLowerCase() === "json"
            }
          },
          {
            name: "Zotero Data Directory or SQLite Path",
            desc: "Desktop only. Path to your Zotero data directory (e.g. ~/Zotero) or directly to zotero.sqlite. Leave blank to auto-detect ~/Zotero. Reads from a temporary snapshot so Zotero is never locked.",
            visible: () => this.plugin.settings.dataSource === "zotero-sqlite",
            control: {
              type: "text",
              key: "zoteroDataDir",
              placeholder: "~/Zotero (leave blank to auto-detect)"
            }
          },
          {
            name: "Zotero Local API URL",
            desc: "Desktop only. Base URL for Zotero 7+ Local API (default: http://127.0.0.1:23119). Requires Zotero running with Settings \u2192 Advanced \u2192 'Allow other applications on this computer to communicate with Zotero'.",
            visible: () => this.plugin.settings.dataSource === "zotero-local-api",
            control: {
              type: "text",
              key: "zoteroLocalApiUrl",
              placeholder: "http://127.0.0.1:23119"
            }
          },
          {
            name: "Auto Import on Library Change",
            desc: "Automatically update related notes when the Better BibTeX JSON file or Zotero SQLite database changes.",
            control: {
              type: "toggle",
              key: "autoImportOnBibChange"
            }
          },
          {
            name: "Update Existing/All Notes",
            desc: "Choose whether 'Sync / Update All Literature Notes' only updates existing Obsidian notes or also creates new notes for references missing from the vault.",
            aliases: ["update library", "sync notes", "sync all literature notes"],
            control: {
              type: "dropdown",
              key: "updateLibrary",
              options: {
                "Only update existing notes": "Only existing notes",
                "Create new notes when missing": "Create new notes when missing"
              }
            }
          },
          {
            name: "Verify Data Source",
            desc: "Test reading your library from the currently selected data source and refresh the Library View.",
            render: (setting) => {
              setting.addButton((button) => button.setButtonText("Test Connection").setCta().onClick(() => {
                this.plugin.runTask(this.plugin.testCurrentDataSource());
              }));
            }
          }
        ]
      },
      {
        type: "group",
        heading: "Attachments",
        cls: "zotero-settings-section",
        items: [
          this.pdfAttachmentsPage(),
          this.extractedImagesPage()
        ]
      },
      {
        type: "group",
        heading: "Literature Notes & Templates",
        cls: "zotero-settings-section zotero-settings-export",
        items: [
          {
            name: "Export Path",
            desc: "Relative path to the folder inside your vault where literature notes will be exported.",
            control: {
              type: "folder",
              key: "exportPath",
              placeholder: "Example: References",
              includeRoot: true
            }
          },
          {
            name: "Note Title",
            desc: "Filename format for exported notes. Supported placeholders: {{citeKey}}, {{title}}, {{author}}, {{authorInitials}}, {{authorFullName}}, {{year}}.",
            control: {
              type: "text",
              key: "exportTitle",
              placeholder: "{{citeKey}}"
            }
          },
          {
            name: "Select Template",
            desc: "Choose a built-in template preset to load into the editor below, or customize it directly.",
            control: {
              type: "dropdown",
              key: "templateType",
              options: {
                "Plain": "Plain",
                "Admonition": "Admonition",
                "Properties": "Properties (YAML Frontmatter)",
                "Custom": "Custom Template"
              }
            }
          },
          {
            name: "Template Content",
            desc: "Editable Markdown template used when creating or updating literature notes. Editing a built-in preset automatically saves it as a Custom Template.",
            aliases: ["custom template", "note template"],
            control: {
              type: "textarea",
              key: "templateContent",
              rows: 10
            }
          },
          this.noteFormattingPage()
        ]
      },
      {
        type: "group",
        heading: "PDF Annotations & Formatting",
        cls: "zotero-settings-section",
        items: [
          this.citationsLayoutPage(),
          this.annotationStylesPage(),
          this.commentTransformationsPage(),
          this.highlightColorsPage()
        ]
      },
      {
        type: "group",
        heading: "Library View & AI Integration",
        cls: "zotero-settings-section",
        items: [
          this.libraryColumnsPage(),
          this.aiIntegrationPage()
        ]
      },
      {
        type: "group",
        heading: "Advanced",
        cls: "zotero-settings-section",
        items: [
          {
            name: "Activate Debug Mode",
            desc: "Write detailed export logs for each reference to a downloadable text file to help diagnose template or annotation issues.",
            aliases: ["debugging", "logs"],
            control: {
              type: "toggle",
              key: "debugMode"
            }
          }
        ]
      }
    ];
  }
  noteFormattingPage() {
    return {
      type: "page",
      name: "Field Formatting & Manual Edits",
      desc: "Configure missing-field fallbacks, author name formatting, field dividers, and how manual edits are preserved on update.",
      displayValue: () => this.plugin.settings.saveManualEdits || "Save Entire Note",
      items: [
        {
          type: "group",
          heading: "Metadata & Field Formatting",
          cls: "zotero-settings-section",
          items: [
            {
              name: "Missing Fields",
              desc: "Choose how template placeholders are handled when a field is missing from an entry.",
              control: {
                type: "dropdown",
                key: "missingfield",
                options: {
                  "Leave placeholder": "Leave placeholder",
                  "Remove (entire row)": "Remove (entire row)",
                  "Replace with custom text": "Replace with custom text"
                }
              }
            },
            {
              name: "Missing Field Replacement",
              visible: () => this.plugin.settings.missingfield === "Replace with custom text",
              control: {
                type: "text",
                key: "missingfieldreplacement",
                placeholder: "NA"
              }
            },
            {
              name: "Multiple Entries Divider",
              desc: "Character or expression separating multiple values in the same field (e.g. authors, editors, tags, collections).",
              control: {
                type: "text",
                key: "multipleFieldsDivider",
                placeholder: ";"
              }
            },
            {
              name: "Format Names",
              desc: "Format for exported author and editor names. Supported placeholders: {{firstName}}, {{lastName}}, {{firstNameInitials}}.",
              control: {
                type: "text",
                key: "nameFormat",
                placeholder: "{{lastName}}, {{firstName}}"
              }
            }
          ]
        },
        {
          type: "group",
          heading: "Preserve Manual Edits",
          cls: "zotero-settings-section",
          items: [
            {
              name: "Save Manual Edits",
              desc: "Choose whether updating an existing note preserves the entire note, preserves only a marked section, or overwrites the entire note.",
              control: {
                type: "dropdown",
                key: "saveManualEdits",
                options: {
                  "Save Entire Note": "Save Entire Note",
                  "Select Section": "Select Section",
                  "Overwrite Entire Note": "Overwrite Entire Note"
                }
              }
            },
            {
              name: "Start - Save Manual Edits",
              desc: "Marker string (e.g. '## Notes') where the preserved section starts. Leave blank to start at the beginning of the note.",
              visible: () => this.plugin.settings.saveManualEdits == "Select Section",
              control: {
                type: "text",
                key: "saveManualEditsStart"
              }
            },
            {
              name: "End - Save Manual Edits",
              desc: "Marker string (e.g. '## Notes') where the preserved section ends. Leave blank to continue until the end of the note.",
              visible: () => this.plugin.settings.saveManualEdits == "Select Section",
              control: {
                type: "text",
                key: "saveManualEditsEnd"
              }
            }
          ]
        }
      ]
    };
  }
  pdfAttachmentsPage() {
    return {
      type: "page",
      name: "PDF Attachments",
      desc: "Copy Zotero PDFs into your vault with existence checks, SHA-256 consistency verification, and linked file/URL resolution.",
      displayValue: () => {
        const folder = (this.plugin.settings.pdfCopyFolder || "").trim() || "Vault root";
        return this.plugin.settings.pdfCopyOnNoteCreate ? `${folder} \xB7 Auto` : folder;
      },
      items: [
        {
          type: "group",
          heading: "Consistency Check & Batch Copy",
          cls: "zotero-settings-section",
          items: [
            {
              name: "Check & Sync PDF Attachments",
              desc: "Scan Zotero PDF attachments, check whether each PDF already exists in your vault and matches (SHA-256), and multi-select PDFs to copy or update.",
              render: (setting) => {
                setting.addButton((button) => button.setButtonText("Check & Sync PDFs").setCta().onClick(() => {
                  this.plugin.openPdfSyncModal();
                }));
              }
            }
          ]
        },
        {
          type: "group",
          heading: "Vault Destination & Sync",
          cls: "zotero-settings-section",
          items: [
            {
              name: "PDF Copy Folder",
              desc: "Relative folder inside your vault where Zotero PDF attachments will be copied. Leave blank to save at the vault root.",
              control: {
                type: "folder",
                key: "pdfCopyFolder",
                placeholder: "Example: References/PDFs",
                includeRoot: true
              }
            },
            {
              name: "PDF Filename Format",
              desc: "Filename format for copied PDFs (without .pdf). Supported placeholders: {{citeKey}}, {{fileName}}, {{title}}, {{author}}, {{year}}.",
              control: {
                type: "text",
                key: "pdfFileNameFormat",
                placeholder: "{{citeKey}}"
              }
            },
            {
              name: "Copy PDF When Creating/Updating Notes",
              desc: "Automatically check vault existence & SHA-256 consistency and copy missing PDF attachments when creating or updating a literature note.",
              control: {
                type: "toggle",
                key: "pdfCopyOnNoteCreate"
              }
            },
            {
              name: "Inconsistent PDF Conflict Policy",
              desc: "Default action when a PDF already exists in your vault but differs (SHA-256 mismatch) from the Zotero attachment.",
              control: {
                type: "dropdown",
                key: "pdfConflictPolicy",
                options: {
                  "ask": "Ask in preview (skip during auto-copy)",
                  "skip": "Skip (keep existing vault PDF)",
                  "overwrite": "Overwrite vault PDF with Zotero",
                  "keep-both": "Keep both (save with suffix)"
                }
              }
            }
          ]
        },
        {
          type: "group",
          heading: "Linked Attachments (File & URL)",
          cls: "zotero-settings-section",
          items: [
            {
              name: "Download Linked URL PDFs",
              desc: "Allow downloading PDFs attached in Zotero via 'Attach Link to URI' (linked_url, e.g. arXiv or direct PDF links). Non-PDF responses (such as login pages) are rejected automatically.",
              control: {
                type: "toggle",
                key: "pdfDownloadLinkedUrls"
              }
            },
            {
              name: "Zotero Linked Attachment Base Directory",
              desc: "Desktop only. Base folder for resolving Zotero relative linked attachments ('attachments:...'). Leave blank to auto-detect from Zotero prefs.js (extensions.zotero.baseAttachmentPath).",
              control: {
                type: "text",
                key: "zoteroLinkedAttachmentBaseDir",
                placeholder: "Auto-detect from Zotero prefs.js"
              }
            }
          ]
        }
      ]
    };
  }
  extractedImagesPage() {
    return {
      type: "page",
      name: "Extracted Images",
      desc: "Control how area/figure screenshots from the native Zotero PDF reader are linked or copied into your vault.",
      displayValue: () => {
        if (!this.plugin.settings.imagesImport) return "Disabled";
        return this.plugin.settings.imagesCopy ? "Copy to vault" : "Link from Zotero";
      },
      items: [
        {
          type: "group",
          heading: "Import Images",
          cls: "zotero-settings-section",
          items: [
            {
              name: "Import Images",
              desc: "Available only for notes extracted using the native Zotero PDF reader.",
              control: {
                type: "toggle",
                key: "imagesImport"
              }
            },
            {
              name: "Copy Images into Vault",
              desc: "When enabled, images extracted through the Zotero reader are copied into the vault; otherwise notes link directly to files in Zotero/storage.",
              visible: () => this.plugin.settings.imagesImport,
              control: {
                type: "toggle",
                key: "imagesCopy"
              }
            },
            {
              name: "Image Import Path",
              desc: "Relative path to the folder inside your vault where images will be copied.",
              visible: () => this.plugin.settings.imagesImport && this.plugin.settings.imagesCopy,
              control: {
                type: "folder",
                key: "imagesPath",
                placeholder: "Example: References/Images",
                includeRoot: true
              }
            },
            {
              name: "Image Comment Position",
              visible: () => this.plugin.settings.imagesImport,
              control: {
                type: "dropdown",
                key: "imagesCommentPosition",
                options: {
                  "Above the image": "Above the image",
                  "Below the image": "Below the image"
                }
              }
            }
          ]
        },
        {
          type: "group",
          heading: "Zotero Storage Path Override",
          cls: "zotero-settings-section",
          items: [
            {
              name: "Zotero Local Folder",
              desc: `Path to Zotero's storage folder (e.g. "/Users/yourusername/Zotero/storage"). Required only when it differs from your PDF folder. Find it under Zotero \u2192 Preferences \u2192 Advanced \u2192 Files and Folders and append "/storage".`,
              control: {
                type: "text",
                key: "zoteroStoragePathManual",
                placeholder: "~/Zotero/storage"
              }
            }
          ]
        }
      ]
    };
  }
  citationsLayoutPage() {
    return {
      type: "page",
      name: "Citations & Layout",
      desc: "Configure in-text citation format, PDF page backlinks, annotation assembly template, and line spacing.",
      displayValue: () => this.plugin.settings.highlightCitationsFormat || "Default",
      items: [
        {
          type: "group",
          heading: "In-text Citations & Spacing",
          cls: "zotero-settings-section zotero-settings-compact-textareas",
          items: [
            {
              name: "End of Highlight Citation Format",
              desc: "Style of the reference added next to highlights and figures extracted from the PDF (Zotero sources only).",
              control: {
                type: "dropdown",
                key: "highlightCitationsFormat",
                options: {
                  "Author, year, page number": "Author, year, page number",
                  "Only page number": "Only page number",
                  "Pandoc": "Pandoc",
                  "Empty": "Empty"
                }
              }
            },
            {
              name: "Create Link to the Highlight Page in the PDF",
              desc: "Add a link at the end of extracted highlights or figures pointing back to the PDF page in the Zotero reader.",
              control: {
                type: "toggle",
                key: "highlightCitationsLink"
              }
            },
            {
              name: "Highlight, Comment, and Tag Format",
              desc: "Assembly template for each annotation entry. Placeholders: {{highlight}}, {{comment}}, {{tag}}.",
              control: {
                type: "textarea",
                key: "highlightExportTemplate",
                rows: 2,
                placeholder: "{{highlight}} {{comment}} {{tag}}"
              }
            },
            {
              name: "Double Spaced",
              desc: "Add an empty line between extracted highlights.",
              control: {
                type: "toggle",
                key: "isDoubleSpaced"
              }
            }
          ]
        }
      ]
    };
  }
  annotationStylesPage() {
    return {
      type: "page",
      name: "Highlights, Comments & Tags Style",
      desc: "Customize Markdown formatting (quotes, bold, italic, colors, bullets, blockquotes, and prefix/suffix text) for extracted annotations.",
      displayValue: () => {
        const h = this.countActiveFlags(HIGHLIGHT_STYLE_KEYS);
        const c = this.countActiveFlags(COMMENT_STYLE_KEYS);
        const t = this.countActiveFlags(TAG_STYLE_KEYS);
        return `${h} highlight \xB7 ${c} comment \xB7 ${t} tag`;
      },
      items: [
        {
          type: "group",
          heading: "Highlights",
          cls: "zotero-settings-section zotero-settings-toggle-grid zotero-settings-compact-textareas",
          items: [
            { name: "Quotation Marks", control: { type: "toggle", key: "isHighlightQuote" } },
            { name: "Bold", control: { type: "toggle", key: "isHighlightBold" } },
            { name: "Italic", control: { type: "toggle", key: "isHighlightItalic" } },
            { name: "Highlighted (Markdown)", control: { type: "toggle", key: "isHighlightHighlighted" } },
            { name: "Highlighted (Original Color)", control: { type: "toggle", key: "isHighlightColoured" } },
            { name: "Bullet Points", control: { type: "toggle", key: "isHighlightBullet" } },
            { name: "Blockquote", control: { type: "toggle", key: "isHighlightBlockquote" } },
            {
              name: "Custom Text Before Highlights",
              control: {
                type: "textarea",
                key: "highlightCustomTextBefore",
                rows: 2,
                placeholder: "Optional prefix"
              }
            },
            {
              name: "Custom Text After Highlights",
              control: {
                type: "textarea",
                key: "highlightCustomTextAfter",
                rows: 2,
                placeholder: "Optional suffix"
              }
            }
          ]
        },
        {
          type: "group",
          heading: "Comments",
          cls: "zotero-settings-section zotero-settings-toggle-grid zotero-settings-compact-textareas",
          items: [
            { name: "Quotation Marks", control: { type: "toggle", key: "isCommentQuote" } },
            { name: "Bold", control: { type: "toggle", key: "isCommentBold" } },
            { name: "Italic", control: { type: "toggle", key: "isCommentItalic" } },
            { name: "Highlighted (Markdown)", control: { type: "toggle", key: "isCommentHighlighted" } },
            { name: "Highlighted (Original Color)", control: { type: "toggle", key: "isCommentColoured" } },
            { name: "Bullet Points", control: { type: "toggle", key: "isCommentBullet" } },
            { name: "Blockquote", control: { type: "toggle", key: "isCommentBlockquote" } },
            {
              name: "Custom Text Before Comments",
              control: {
                type: "textarea",
                key: "commentCustomTextBefore",
                rows: 2,
                placeholder: "Optional prefix"
              }
            },
            {
              name: "Custom Text After Comments",
              control: {
                type: "textarea",
                key: "commentCustomTextAfter",
                rows: 2,
                placeholder: "Optional suffix"
              }
            }
          ]
        },
        {
          type: "group",
          heading: "Tags",
          cls: "zotero-settings-section zotero-settings-toggle-grid zotero-settings-compact-textareas",
          items: [
            { name: "Hash Sign (#)", control: { type: "toggle", key: "isTagHash" } },
            { name: "Quotation Marks", control: { type: "toggle", key: "isTagQuote" } },
            { name: "Bold", control: { type: "toggle", key: "isTagBold" } },
            { name: "Italic", control: { type: "toggle", key: "isTagItalic" } },
            { name: "Highlighted (Markdown)", control: { type: "toggle", key: "isTagHighlighted" } },
            { name: "Highlighted (Original Color)", control: { type: "toggle", key: "isTagColoured" } },
            { name: "Bullet Points", control: { type: "toggle", key: "isTagBullet" } },
            { name: "Blockquote", control: { type: "toggle", key: "isTagBlockquote" } },
            {
              name: "Custom Text Before Each Tag",
              control: {
                type: "textarea",
                key: "tagCustomTextBefore",
                rows: 2,
                placeholder: "#"
              }
            },
            {
              name: "Custom Text After Each Tag",
              control: {
                type: "textarea",
                key: "tagCustomTextAfter",
                rows: 2,
                placeholder: "Optional suffix"
              }
            }
          ]
        }
      ]
    };
  }
  commentTransformationsPage() {
    return {
      type: "page",
      name: "Comment Transformations",
      desc: "Define comment prefix triggers that turn annotations into headings (H1\u2013H6), merged highlights, prepended comments, or tasks.",
      displayValue: () => {
        const merge = this.plugin.settings.keyMergeAbove || "+";
        const prepend = this.plugin.settings.keyCommentPrepend || "%";
        const task = this.plugin.settings.keyTask || "todo";
        return `H1\u2013H6 \xB7 ${merge} \xB7 ${prepend} \xB7 ${task}`;
      },
      items: [
        {
          type: "group",
          heading: "Heading Triggers",
          cls: "zotero-settings-section zotero-settings-group-intro zotero-settings-compact-inputs",
          items: [
            {
              name: "Transformation triggers",
              desc: "Enter a unique character or word at the beginning of a PDF comment to convert that highlight or comment into a Markdown heading or structural element."
            },
            {
              name: "Heading Level 1",
              control: {
                type: "text",
                key: "keyH1",
                placeholder: "#",
                validate: (value) => this.validateTransformation("keyH1", value)
              }
            },
            {
              name: "Heading Level 2",
              control: {
                type: "text",
                key: "keyH2",
                placeholder: "##",
                validate: (value) => this.validateTransformation("keyH2", value)
              }
            },
            {
              name: "Heading Level 3",
              control: {
                type: "text",
                key: "keyH3",
                placeholder: "###",
                validate: (value) => this.validateTransformation("keyH3", value)
              }
            },
            {
              name: "Heading Level 4",
              control: {
                type: "text",
                key: "keyH4",
                placeholder: "####",
                validate: (value) => this.validateTransformation("keyH4", value)
              }
            },
            {
              name: "Heading Level 5",
              control: {
                type: "text",
                key: "keyH5",
                placeholder: "#####",
                validate: (value) => this.validateTransformation("keyH5", value)
              }
            },
            {
              name: "Heading Level 6",
              control: {
                type: "text",
                key: "keyH6",
                placeholder: "######",
                validate: (value) => this.validateTransformation("keyH6", value)
              }
            }
          ]
        },
        {
          type: "group",
          heading: "Structural & Task Triggers",
          cls: "zotero-settings-section zotero-settings-compact-inputs",
          items: [
            {
              name: "Append to Previous Highlight",
              control: {
                type: "text",
                key: "keyMergeAbove",
                placeholder: "+",
                validate: (value) => this.validateTransformation("keyMergeAbove", value)
              }
            },
            {
              name: "Place Comment Before Highlight",
              control: {
                type: "text",
                key: "keyCommentPrepend",
                placeholder: "%",
                validate: (value) => this.validateTransformation("keyCommentPrepend", value)
              }
            },
            {
              name: "Always Place Comments Before Highlights",
              desc: "Always place the comment for a highlight before the highlighted text.",
              control: {
                type: "toggle",
                key: "commentPrependDefault"
              }
            },
            {
              name: "Convert to Task",
              control: {
                type: "text",
                key: "keyTask",
                placeholder: "todo",
                validate: (value) => this.validateTransformation("keyTask", value)
              }
            }
          ]
        }
      ]
    };
  }
  highlightColorsPage() {
    return {
      type: "page",
      name: "Highlight Colors",
      desc: "Map each Zotero highlight color to custom text templates, headings (H1\u2013H6), keywords, or tasks.",
      displayValue: () => {
        const customized = COLOR_RULE_KEYS.filter((key) => {
          const value = (this.plugin.settings[key] || "").trim();
          return value !== "" && value !== "{{highlight}}";
        }).length;
        return customized > 0 ? `${customized} custom ${customized === 1 ? "rule" : "rules"}` : "Default";
      },
      items: [
        {
          type: "group",
          heading: "Standard Colors",
          cls: "zotero-settings-section zotero-settings-group-intro zotero-settings-colors zotero-settings-compact-inputs",
          items: [
            {
              name: "Color transformations",
              desc: "Use {{highlight}} with custom text, H1\u2013H6 for headings, AddToAbove to append, Keyword to collect keywords, or Todo to create a task."
            },
            { name: "Yellow", control: { type: "text", key: "colourYellowText", placeholder: "{{highlight}}" } },
            { name: "Red", control: { type: "text", key: "colourRedText", placeholder: "{{highlight}}" } },
            { name: "Green", control: { type: "text", key: "colourGreenText", placeholder: "{{highlight}}" } },
            { name: "Blue", control: { type: "text", key: "colourBlueText", placeholder: "{{highlight}}" } },
            { name: "Purple", control: { type: "text", key: "colourPurpleText", placeholder: "{{highlight}}" } },
            { name: "Orange", control: { type: "text", key: "colourOrangeText", placeholder: "{{highlight}}" } },
            { name: "Cyan", control: { type: "text", key: "colourCyanText", placeholder: "{{highlight}}" } },
            { name: "Magenta", control: { type: "text", key: "colourMagentaText", placeholder: "{{highlight}}" } },
            { name: "Gray", control: { type: "text", key: "colourGrayText", placeholder: "{{highlight}}" } },
            { name: "Black", control: { type: "text", key: "colourBlackText", placeholder: "{{highlight}}" } },
            { name: "White", control: { type: "text", key: "colourWhiteText", placeholder: "{{highlight}}" } }
          ]
        },
        {
          type: "group",
          heading: "Custom Hex Color",
          cls: "zotero-settings-section zotero-settings-compact-inputs",
          items: [
            {
              name: "Custom Hex Value",
              desc: "Hex color code to match (for example, #999999).",
              control: {
                type: "text",
                key: "colourCustomHexValue",
                placeholder: "#999999"
              }
            },
            {
              name: "Custom Hex Transformation",
              control: {
                type: "text",
                key: "colourCustomHexText",
                placeholder: "{{highlight}}"
              }
            }
          ]
        }
      ]
    };
  }
  libraryColumnsPage() {
    return {
      type: "page",
      name: "Library View Columns",
      desc: "Add, rename, reorder, remove, or map Zotero fields and sub-properties displayed in the Library View table.",
      displayValue: () => {
        const count = this.plugin.getLibraryViewColumns().length;
        return `${count} ${count === 1 ? "column" : "columns"}`;
      },
      items: [
        this.libraryColumnsDefinition()
      ]
    };
  }
  aiIntegrationPage() {
    return {
      type: "page",
      name: "AI Agent Integration & MCP",
      desc: "Export a Markdown library table for AI agents and copy ready-to-use MCP Server configuration for Claude, Cursor, or Antigravity.",
      displayValue: () => this.plugin.settings.autoExportLibraryTable ? "Auto-export \xB7 MCP" : "MCP ready",
      items: [
        {
          type: "group",
          heading: "Markdown Library Table",
          cls: "zotero-settings-section",
          items: [
            {
              name: "Library Table File",
              desc: "Relative path inside your vault for the exported Markdown library table (matches Library View columns and sort order). Leave blank to save as 'Zotero Library Table.md' inside your Export Path.",
              control: {
                type: "text",
                key: "libraryTablePath",
                placeholder: "Zotero Library Table.md"
              }
            },
            {
              name: "Auto Export Library Table",
              desc: "Automatically regenerate the Markdown library table whenever your library, literature notes, or Library View sort order changes.",
              control: {
                type: "toggle",
                key: "autoExportLibraryTable"
              }
            }
          ]
        },
        {
          type: "group",
          heading: "MCP Server (stdio / Node CLI)",
          cls: "zotero-settings-section",
          items: [
            {
              name: "MCP Server Configuration",
              desc: "Connect external AI agents (Claude Desktop, Cursor, Antigravity, Claude Code) directly to your Zotero library and Obsidian literature notes using your configured Data Source.",
              aliases: ["mcp server", "claude", "cursor", "antigravity"],
              render: (setting) => {
                const serverPath = this.resolveMcpServerScriptPath();
                const mcpConfigJson = JSON.stringify(
                  {
                    mcpServers: {
                      "zotero-lib-view": {
                        command: "node",
                        args: [serverPath]
                      }
                    }
                  },
                  null,
                  2
                );
                const claudeCliCommand = `claude mcp add zotero-lib-view -- node "${serverPath}"`;
                setting.settingEl.addClass("zotero-mcp-setting-item");
                setting.addButton((button) => button.setButtonText("Copy MCP JSON").setCta().onClick(() => {
                  void this.copyTextToClipboard(mcpConfigJson, "Copied MCP server JSON configuration to clipboard.");
                }));
                setting.addButton((button) => button.setButtonText("Copy Claude Code CLI").onClick(() => {
                  void this.copyTextToClipboard(claudeCliCommand, "Copied Claude Code CLI command to clipboard.");
                }));
                const previewEl = setting.settingEl.createEl("pre", { cls: "zotero-mcp-config-preview" });
                previewEl.createEl("code", { text: mcpConfigJson });
                const metaEl = setting.settingEl.createDiv({ cls: "zotero-mcp-meta" });
                const toolsRow = metaEl.createDiv({ cls: "zotero-mcp-meta-row" });
                toolsRow.createSpan({ cls: "zotero-mcp-meta-label", text: "Tools" });
                const pillsWrap = toolsRow.createDiv({ cls: "zotero-mcp-tool-pills" });
                for (const toolName of MCP_TOOL_NAMES) {
                  pillsWrap.createSpan({ cls: "zotero-mcp-tool-pill", text: toolName });
                }
                const flagsRow = metaEl.createDiv({ cls: "zotero-mcp-meta-row" });
                flagsRow.createSpan({ cls: "zotero-mcp-meta-label", text: "CLI Flags" });
                flagsRow.createEl("code", {
                  cls: "zotero-mcp-flags",
                  text: "--vault  --source  --bib  --zotero-dir  --local-api-url  --export-path  --export-title"
                });
              }
            }
          ]
        }
      ]
    };
  }
  async saveColumns(columns, rebuild = true) {
    this.plugin.settings.libraryViewColumns = this.plugin.parseLibraryViewColumns(columns.join(","));
    await this.plugin.saveSettings();
    await this.plugin.refreshLibraryViews();
    if (rebuild) this.update();
  }
  libraryColumnsDefinition() {
    const plugin = this.plugin;
    const normalizeColumnKey = (column) => typeof plugin.normalizeLibraryColumn === "function" ? plugin.normalizeLibraryColumn(column) : column;
    return {
      type: "list",
      heading: "Library View Columns",
      cls: "zotero-library-columns-list",
      items: plugin.getLibraryViewColumns().map((column, index) => ({
        name: `Column ${index + 1}`,
        render: (setting) => {
          setting.settingEl.addClass("zotero-library-column-row");
          const parts = column.split("|");
          const field = plugin.resolveLibraryColumnField(column);
          const savePart = async (part, value, rebuild) => {
            const columns = plugin.getLibraryViewColumns().slice();
            const previousKey = normalizeColumnKey(columns[index]);
            const current = columns[index].split("|");
            current[1] = current[1] || plugin.resolveLibraryColumnField(columns[index]);
            current[part] = value;
            if (part === 1) current[2] = "";
            const nextColumn = [current[0], current[1], current[2] || ""].join("|");
            const nextKey = normalizeColumnKey(nextColumn);
            columns[index] = nextColumn;
            const widths = plugin.settings.libraryViewColumnWidths;
            if (widths && previousKey !== nextKey && Object.prototype.hasOwnProperty.call(widths, previousKey)) {
              if (!Object.prototype.hasOwnProperty.call(widths, nextKey)) {
                widths[nextKey] = widths[previousKey];
              }
              if (!columns.some((col) => normalizeColumnKey(col) === previousKey)) {
                delete widths[previousKey];
              }
            }
            await this.saveColumns(columns, rebuild);
          };
          setting.addText((text2) => {
            text2.inputEl.addClass("zotero-library-column-label");
            text2.inputEl.setAttribute("aria-label", `Column ${index + 1} header label`);
            text2.inputEl.setAttribute("title", "Column header label");
            text2.setPlaceholder("Header label").setValue(parts[0]).onChange((value) => {
              void savePart(0, value, false).catch((error) => new import_obsidian6.Notice(error instanceof Error ? error.message : "Failed to save settings"));
            });
          });
          setting.addDropdown((dropdown) => {
            dropdown.selectEl.addClass("zotero-library-column-field");
            dropdown.selectEl.setAttribute("aria-label", `Column ${index + 1} source field`);
            dropdown.selectEl.setAttribute("title", "Source field");
            const populate = () => {
              const selected = dropdown.getValue() || field;
              dropdown.selectEl.empty();
              const fields = /* @__PURE__ */ new Set([...plugin.getAvailableLibrarySourceFields(), selected]);
              fields.forEach((value) => {
                dropdown.addOption(value, value);
              });
              dropdown.setValue(selected);
            };
            populate();
            dropdown.selectEl.addEventListener("focus", populate);
            dropdown.setValue(field).onChange((value) => {
              void savePart(1, value, true).catch((error) => new import_obsidian6.Notice(error instanceof Error ? error.message : "Failed to save settings"));
            });
          });
          setting.addDropdown((dropdown) => {
            dropdown.selectEl.addClass("zotero-library-column-subfield");
            dropdown.selectEl.setAttribute("aria-label", `Column ${index + 1} sub-property`);
            dropdown.selectEl.setAttribute("title", "Sub-property");
            const populate = () => {
              const selected = dropdown.getValue();
              dropdown.selectEl.empty();
              dropdown.addOption("", "- none -");
              const fields = /* @__PURE__ */ new Set([...plugin.discoveredSubFields[field] || [], selected]);
              fields.forEach((value) => {
                if (value) dropdown.addOption(value, value);
              });
              dropdown.setValue(selected);
            };
            populate();
            dropdown.selectEl.addEventListener("focus", populate);
            dropdown.setValue(parts[2] || "").onChange((value) => {
              void savePart(2, value, false).catch((error) => new import_obsidian6.Notice(error instanceof Error ? error.message : "Failed to save settings"));
            });
          });
        }
      })),
      addItem: {
        name: "Add column",
        action: () => {
          void this.saveColumns([...plugin.getLibraryViewColumns(), "New Column"]).catch((error) => new import_obsidian6.Notice(error instanceof Error ? error.message : "Failed to save settings"));
        }
      },
      onDelete: (index) => {
        const columns = plugin.getLibraryViewColumns().slice();
        if (columns.length <= 1) return;
        const [removed] = columns.splice(index, 1);
        const removedKey = normalizeColumnKey(removed);
        const widths = plugin.settings.libraryViewColumnWidths;
        if (widths && !columns.some((col) => normalizeColumnKey(col) === removedKey)) {
          delete widths[removedKey];
        }
        void this.saveColumns(columns).catch((error) => new import_obsidian6.Notice(error instanceof Error ? error.message : "Failed to save settings"));
      },
      onReorder: (from, to) => {
        const columns = plugin.getLibraryViewColumns().slice();
        const [column] = columns.splice(from, 1);
        columns.splice(to, 0, column);
        void this.saveColumns(columns).catch((error) => new import_obsidian6.Notice(error instanceof Error ? error.message : "Failed to save settings"));
      },
      extraButtons: [(button) => button.setIcon("reset").setTooltip("Reset default columns").onClick(() => {
        plugin.settings.libraryViewColumnWidths = {};
        void this.saveColumns(DEFAULT_SETTINGS.libraryViewColumns.slice()).catch((error) => new import_obsidian6.Notice(error instanceof Error ? error.message : "Failed to save settings"));
      })]
    };
  }
};

// src/main.ts
var BUILT_IN_LIBRARY_FIELD_MAP = {
  "Obsidian Notes": "Obsidian Notes",
  "citationKey": "citationKey",
  "Year": "date",
  "Type": "itemType",
  "Title": "title",
  "Authors": "creators",
  "Publication": "publicationTitle",
  "Tags": "tags",
  "Collections": "collections",
  "Parent Collections": "parentCollections",
  "Added": "dateAdded",
  "Action": "Actions",
  "Actions": "Actions"
};
var LEGACY_LIBRARY_COLUMN_MAP = {
  "citationKey|Obsidian Notes": "Obsidian Notes",
  "date|Year": "Year",
  "itemType|Type": "Type",
  "title|Title": "Title",
  "creators|Authors": "Authors",
  "publicationTitle|Publication": "Publication",
  "tags|Tags": "Tags",
  "dateAdded|Added": "Added"
};
function hasSelectedTextIn(element) {
  var _a, _b, _c;
  const win = (_b = (_a = element.ownerDocument) == null ? void 0 : _a.defaultView) != null ? _b : typeof window !== "undefined" ? window : null;
  const selection = (_c = win == null ? void 0 : win.getSelection) == null ? void 0 : _c.call(win);
  if (!selection || selection.isCollapsed || selection.toString().length === 0) {
    return false;
  }
  return typeof selection.containsNode === "function" ? selection.containsNode(element, true) : true;
}
var nextLibraryFilterPopoverId = 0;
var ZoteroLibraryView = class extends import_obsidian7.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.searchQuery = "";
    this.filterState = createDefaultLibraryFilterState();
    this.plugin = plugin;
    this.sortColumn = this.plugin.normalizeLibraryColumn(this.plugin.settings.libraryViewSortColumn || "Added");
    this.sortDirection = this.plugin.settings.libraryViewSortDirection || "desc";
    this.activeResizeCleanup = null;
    this.activeFilterPopoverCleanup = null;
    this.resizeObserver = null;
    this.syncColumnWidthsFn = null;
  }
  getViewType() {
    return ZOTERO_LIBRARY_VIEW_TYPE;
  }
  getDisplayText() {
    return "Zotero Library";
  }
  getIcon() {
    return "library";
  }
  async onOpen() {
    await this.renderLibrary();
  }
  async onClose() {
    this.cleanupActiveResize();
    this.cleanupFilterPopover();
    this.cleanupResizeObserver();
    this.syncColumnWidthsFn = null;
  }
  cleanupActiveResize() {
    if (this.activeResizeCleanup != null) {
      const cleanup = this.activeResizeCleanup;
      this.activeResizeCleanup = null;
      cleanup();
    }
  }
  cleanupFilterPopover() {
    if (this.activeFilterPopoverCleanup != null) {
      const cleanup = this.activeFilterPopoverCleanup;
      this.activeFilterPopoverCleanup = null;
      cleanup();
    }
  }
  cleanupResizeObserver() {
    if (this.resizeObserver != null) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  }
  syncColumnWidths() {
    if (this.syncColumnWidthsFn != null) {
      this.syncColumnWidthsFn();
    }
  }
  async renderLibrary() {
    this.cleanupActiveResize();
    this.cleanupFilterPopover();
    this.cleanupResizeObserver();
    this.syncColumnWidthsFn = null;
    const container = this.contentEl;
    container.empty();
    container.addClass("zotero-lib-view");
    const header = container.createDiv({ cls: "zotero-library-header" });
    const identity = header.createDiv({ cls: "zotero-library-identity" });
    (0, import_obsidian7.setIcon)(identity.createSpan({ cls: "zotero-library-logo" }), "library");
    const titleWrap = identity.createDiv({ cls: "zotero-library-title-wrap" });
    titleWrap.createEl("h2", { text: "Zotero Library" });
    const source = this.plugin.getDataSourceLabel();
    titleWrap.createEl("p", { text: source, attr: { title: source } });
    const status = container.createDiv({ cls: "zotero-library-empty", text: "Loading library\u2026", attr: { role: "status" } });
    const data = await this.plugin.loadBibData(true);
    if (!container.contains(status)) return;
    if (data == null) {
      status.setText(this.plugin.getDataSourceMissingMessage());
      return;
    }
    status.remove();
    const entries = this.plugin.buildLibraryEntries(data);
    const filterOptions = buildLibraryFilterOptions(entries);
    const toolbar = header.createDiv({ cls: "zotero-library-toolbar" });
    const searchGroup = toolbar.createDiv({ cls: "zotero-library-search-group" });
    const search = searchGroup.createDiv({ cls: "zotero-library-search" });
    (0, import_obsidian7.setIcon)(search.createSpan(), "search");
    const searchInput = search.createEl("input", {
      type: "search",
      placeholder: "Search cite key, title, authors, tags\u2026",
      attr: { "aria-label": "Search library" }
    });
    searchInput.value = this.searchQuery;
    const filterPopoverId = `zlv-filter-popover-${++nextLibraryFilterPopoverId}`;
    const filterButton = searchGroup.createEl("button", {
      cls: "zotero-library-filter-button",
      attr: {
        type: "button",
        "aria-label": "Filter library",
        "aria-expanded": "false",
        "aria-controls": filterPopoverId
      }
    });
    (0, import_obsidian7.setIcon)(filterButton.createSpan({ cls: "zotero-library-filter-icon", attr: { "aria-hidden": "true" } }), "filter");
    filterButton.createSpan({ cls: "zotero-library-filter-label", text: "Filter" });
    const filterBadge = filterButton.createSpan({ cls: "zotero-library-filter-badge" });
    filterBadge.hidden = true;
    const resultCount = searchGroup.createSpan({ cls: "zotero-library-count", attr: { role: "status" } });
    const controls = toolbar.createDiv({ cls: "zotero-library-controls" });
    const resetWidthsButton = controls.createEl("button", {
      text: "Reset Widths",
      attr: { type: "button" }
    });
    (0, import_obsidian7.setIcon)(resetWidthsButton.createSpan({ attr: { "aria-hidden": "true" } }), "columns-3");
    resetWidthsButton.setAttr("aria-label", "Reset all Library View column widths to default");
    resetWidthsButton.hidden = true;
    const refreshButton = controls.createEl("button", {
      text: "Refresh",
      attr: { type: "button" }
    });
    (0, import_obsidian7.setIcon)(refreshButton.createSpan({ attr: { "aria-hidden": "true" } }), "refresh-cw");
    refreshButton.setAttr("aria-label", "Reload library from the configured Zotero data source");
    refreshButton.addEventListener("click", () => {
      this.plugin.runTask(this.renderLibrary());
    });
    let currentFilteredEntries = entries.slice();
    const syncPdfsButton = controls.createEl("button", {
      text: "Sync PDFs",
      attr: { type: "button" }
    });
    (0, import_obsidian7.setIcon)(syncPdfsButton.createSpan({ attr: { "aria-hidden": "true" } }), "file-down");
    syncPdfsButton.setAttr("aria-label", "Check consistency and copy Zotero PDF attachments to Vault");
    syncPdfsButton.addEventListener("click", () => {
      const isFiltered = currentFilteredEntries.length !== entries.length;
      this.plugin.openPdfSyncModal({
        references: currentFilteredEntries.map((entry) => entry.rawEntry),
        scopeLabel: isFiltered ? `${currentFilteredEntries.length} filtered references` : `${entries.length} library references`
      });
    });
    const exportTableButton = controls.createEl("button", {
      text: "Export Table",
      cls: "mod-cta",
      attr: { type: "button" }
    });
    (0, import_obsidian7.setIcon)(exportTableButton.createSpan({ attr: { "aria-hidden": "true" } }), "download");
    exportTableButton.setAttr("aria-label", "Export Library View as a Markdown table");
    exportTableButton.addEventListener("click", () => {
      this.plugin.runTask(this.plugin.exportLibraryTable(false));
    });
    const filterPopover = container.createDiv({
      cls: "zotero-library-filter-popover",
      attr: {
        id: filterPopoverId,
        role: "region",
        "aria-label": "Library filters"
      }
    });
    const supportsNativePopover = typeof HTMLElement !== "undefined" && Object.prototype.hasOwnProperty.call(HTMLElement.prototype, "popover") && typeof filterPopover.showPopover === "function";
    const positionFilterPopoverFallback = () => {
      var _a, _b;
      const ownerWin = (_b = (_a = filterPopover.ownerDocument) == null ? void 0 : _a.defaultView) != null ? _b : typeof window !== "undefined" ? window : null;
      if (!ownerWin || typeof filterButton.getBoundingClientRect !== "function" || typeof filterPopover.getBoundingClientRect !== "function") {
        return;
      }
      const triggerRect = filterButton.getBoundingClientRect();
      const popoverRect = filterPopover.getBoundingClientRect();
      const viewportWidth = ownerWin.innerWidth || 0;
      const viewportHeight = ownerWin.innerHeight || 0;
      if (viewportWidth <= 0 || viewportHeight <= 0) return;
      const gap = 6;
      const fitsBelow = triggerRect.bottom + gap + popoverRect.height <= viewportHeight - 8;
      const top = fitsBelow ? triggerRect.bottom + gap : Math.max(8, triggerRect.top - gap - popoverRect.height);
      const left = Math.max(8, Math.min(triggerRect.right - popoverRect.width, viewportWidth - popoverRect.width - 8));
      filterPopover.style.top = `${Math.round(top)}px`;
      filterPopover.style.left = `${Math.round(left)}px`;
    };
    const filterHeader = filterPopover.createDiv({ cls: "zotero-library-filter-header" });
    filterHeader.createSpan({ cls: "zotero-library-filter-title", text: "Filters" });
    const filterHeaderActions = filterHeader.createDiv({ cls: "zotero-library-filter-header-actions" });
    const resetFiltersButton = filterHeaderActions.createEl("button", {
      cls: "zotero-library-filter-reset",
      text: "Reset",
      attr: { type: "button" }
    });
    const closeFilterButton = filterHeaderActions.createEl("button", {
      cls: "zotero-library-filter-close",
      attr: {
        type: "button",
        "aria-label": "Close filters"
      }
    });
    (0, import_obsidian7.setIcon)(closeFilterButton.createSpan({ attr: { "aria-hidden": "true" } }), "x");
    if (supportsNativePopover) {
      filterPopover.setAttr("popover", "auto");
      filterButton.setAttr("popovertarget", filterPopoverId);
      closeFilterButton.setAttr("popovertarget", filterPopoverId);
      closeFilterButton.setAttr("popovertargetaction", "hide");
      const supportsAnchorPosition = typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("position-area", "block-end");
      const onToggle = (event) => {
        const newState = event.newState;
        const isOpen = newState === "open";
        filterButton.setAttr("aria-expanded", isOpen ? "true" : "false");
        if (isOpen && !supportsAnchorPosition) {
          positionFilterPopoverFallback();
        }
      };
      filterPopover.addEventListener("toggle", onToggle);
      this.activeFilterPopoverCleanup = () => {
        filterPopover.removeEventListener("toggle", onToggle);
      };
    } else {
      filterPopover.hidden = true;
      const setFallbackOpen = (open) => {
        filterPopover.hidden = !open;
        filterButton.setAttr("aria-expanded", open ? "true" : "false");
        if (open) {
          positionFilterPopoverFallback();
        }
      };
      filterButton.addEventListener("click", (event) => {
        var _a;
        (_a = event.stopPropagation) == null ? void 0 : _a.call(event);
        setFallbackOpen(filterPopover.hidden);
      });
      closeFilterButton.addEventListener("click", () => {
        setFallbackOpen(false);
      });
      const ownerDoc = filterPopover.ownerDocument;
      if (ownerDoc && typeof ownerDoc.addEventListener === "function") {
        const onDocumentClick = (event) => {
          if (filterPopover.hidden) return;
          const target = event.target;
          if (target && (filterPopover.contains(target) || filterButton.contains(target))) return;
          setFallbackOpen(false);
        };
        const onDocumentKeyDown = (event) => {
          var _a;
          if (!filterPopover.hidden && event.key === "Escape") {
            setFallbackOpen(false);
            (_a = filterButton.focus) == null ? void 0 : _a.call(filterButton);
          }
        };
        ownerDoc.addEventListener("click", onDocumentClick);
        ownerDoc.addEventListener("keydown", onDocumentKeyDown);
        this.activeFilterPopoverCleanup = () => {
          ownerDoc.removeEventListener("click", onDocumentClick);
          ownerDoc.removeEventListener("keydown", onDocumentKeyDown);
        };
      }
    }
    const populateSelect = (selectEl, allLabel, optionsList, currentValue, noneOption) => {
      selectEl.empty();
      selectEl.createEl("option", { text: allLabel, attr: { value: "" } });
      if (noneOption && (noneOption.count > 0 || currentValue === FILTER_NONE_VALUE)) {
        selectEl.createEl("option", {
          text: `${noneOption.label} (${noneOption.count})`,
          attr: { value: FILTER_NONE_VALUE }
        });
      }
      const seen = /* @__PURE__ */ new Set(["", FILTER_NONE_VALUE]);
      optionsList.forEach((opt) => {
        seen.add(opt.value);
        selectEl.createEl("option", {
          text: `${opt.label} (${opt.count})`,
          attr: { value: opt.value }
        });
      });
      if (currentValue !== "" && !seen.has(currentValue)) {
        selectEl.createEl("option", {
          text: `${currentValue} (0)`,
          attr: { value: currentValue }
        });
      }
      selectEl.value = currentValue;
    };
    const filterGrid = filterPopover.createDiv({ cls: "zotero-library-filter-grid" });
    const createSelectField = (labelText, fieldName) => {
      const fieldEl = filterGrid.createDiv({ cls: "zotero-library-filter-field" });
      const inputId = `${filterPopoverId}-${fieldName}`;
      fieldEl.createEl("label", { text: labelText, attr: { for: inputId } });
      const selectEl = fieldEl.createEl("select", { attr: { id: inputId, "data-filter-field": fieldName } });
      return selectEl;
    };
    const collectionSelect = createSelectField("Collection", "collection");
    populateSelect(
      collectionSelect,
      "All collections",
      filterOptions.collections,
      this.filterState.collection,
      { label: "Uncollected", count: filterOptions.uncollectedCount }
    );
    const tagSelect = createSelectField("Tag", "tag");
    populateSelect(
      tagSelect,
      "All tags",
      filterOptions.tags,
      this.filterState.tag,
      { label: "Untagged", count: filterOptions.untaggedCount }
    );
    const typeSelect = createSelectField("Type", "itemType");
    populateSelect(typeSelect, "All types", filterOptions.itemTypes, this.filterState.itemType);
    const publicationSelect = createSelectField("Publication", "publication");
    populateSelect(
      publicationSelect,
      "All publications",
      filterOptions.publications,
      this.filterState.publication,
      { label: "No publication", count: filterOptions.noPublicationCount }
    );
    const yearField = filterGrid.createDiv({ cls: "zotero-library-filter-field zotero-library-filter-field-year" });
    yearField.createEl("label", { text: "Year", attr: { for: `${filterPopoverId}-yearFrom` } });
    const yearRow = yearField.createDiv({ cls: "zotero-library-filter-year-row" });
    const yearFromSelect = yearRow.createEl("select", {
      attr: { id: `${filterPopoverId}-yearFrom`, "aria-label": "Year from", "data-filter-field": "yearFrom" }
    });
    yearRow.createSpan({ cls: "zotero-library-filter-year-sep", text: "\u2013", attr: { "aria-hidden": "true" } });
    const yearToSelect = yearRow.createEl("select", {
      attr: { id: `${filterPopoverId}-yearTo`, "aria-label": "Year to", "data-filter-field": "yearTo" }
    });
    const populateYearSelect = (selectEl, placeholder, currentValue) => {
      selectEl.empty();
      selectEl.createEl("option", { text: placeholder, attr: { value: "" } });
      const seen = /* @__PURE__ */ new Set([""]);
      filterOptions.years.forEach((year) => {
        seen.add(year);
        selectEl.createEl("option", { text: year, attr: { value: year } });
      });
      if (currentValue !== "" && !seen.has(currentValue)) {
        selectEl.createEl("option", { text: currentValue, attr: { value: currentValue } });
      }
      selectEl.value = currentValue;
    };
    populateYearSelect(yearFromSelect, "From", this.filterState.yearFrom);
    populateYearSelect(yearToSelect, "To", this.filterState.yearTo);
    const addedSelect = createSelectField("Added", "addedRange");
    [
      ["", "Anytime"],
      ["7d", "Last 7 days"],
      ["30d", "Last 30 days"],
      ["90d", "Last 90 days"],
      ["365d", "Last year"]
    ].forEach(([value, label]) => {
      addedSelect.createEl("option", { text: label, attr: { value } });
    });
    addedSelect.value = this.filterState.addedRange;
    const authorField = filterGrid.createDiv({ cls: "zotero-library-filter-field zotero-library-filter-field-wide" });
    const authorInputId = `${filterPopoverId}-author`;
    authorField.createEl("label", { text: "Author", attr: { for: authorInputId } });
    const authorInput = authorField.createEl("input", {
      type: "search",
      placeholder: "Filter by author name\u2026",
      attr: { id: authorInputId, "data-filter-field": "author" }
    });
    authorInput.value = this.filterState.author;
    const paramsSection = filterPopover.createDiv({ cls: "zotero-library-filter-params" });
    const triStateControls = [];
    const triStateDefs = [
      { key: "hasNote", label: "Obsidian Note" },
      { key: "hasPdf", label: "PDF" },
      { key: "hasZoteroNotes", label: "Zotero Notes" },
      { key: "hasDoi", label: "DOI" }
    ];
    triStateDefs.forEach(({ key, label }) => {
      const rowEl = paramsSection.createDiv({ cls: "zotero-library-filter-param" });
      rowEl.createSpan({ cls: "zotero-library-filter-param-label", text: label });
      const groupEl = rowEl.createDiv({
        cls: "zotero-library-filter-segmented",
        attr: { role: "group", "aria-label": `${label} filter` }
      });
      const buttons = [];
      [
        ["any", "Any"],
        ["yes", "Has"],
        ["no", "None"]
      ].forEach(([value, text2]) => {
        const btn = groupEl.createEl("button", {
          text: text2,
          attr: {
            type: "button",
            "aria-pressed": this.filterState[key] === value ? "true" : "false",
            "data-filter-param": key,
            "data-filter-value": value
          }
        });
        buttons.push({ value, el: btn });
      });
      triStateControls.push({ key, buttons });
    });
    const activeFiltersBar = container.createDiv({
      cls: "zotero-library-active-filters",
      attr: { role: "region", "aria-label": "Active filters" }
    });
    activeFiltersBar.hidden = true;
    const stats = container.createDiv({ cls: "zotero-library-stats" });
    const years = entries.map((entry) => Number(entry.year)).filter((year) => Number.isFinite(year) && year > 0);
    const tags = [...new Set(entries.flatMap((entry) => entry.tagsArray))];
    const publications = [...new Set(entries.map((entry) => entry.publication).filter((value) => value !== ""))];
    const yearSummary = years.length > 0 ? `${Math.min(...years)}\u2013${Math.max(...years)}` : "N/A";
    [
      ["References", "book-open", String(entries.length)],
      ["Years", "calendar-days", yearSummary],
      ["Tags", "tags", String(tags.length)],
      ["Publications", "newspaper", String(publications.length)]
    ].forEach(([label, icon, value]) => {
      const statCard = stats.createDiv({ cls: "zotero-library-stat" });
      (0, import_obsidian7.setIcon)(statCard.createSpan({ cls: "zotero-library-stat-icon" }), icon);
      statCard.createDiv({ cls: "zotero-library-stat-label", text: label });
      statCard.createDiv({ cls: "zotero-library-stat-value", text: value });
    });
    const empty = container.createDiv({ cls: "zotero-library-empty" });
    const tableWrap = container.createDiv({ cls: "zotero-library-table-wrap" });
    tableWrap.setAttr("role", "region");
    tableWrap.setAttr("aria-label", "Zotero Library table");
    tableWrap.setAttr("tabindex", "0");
    const table = tableWrap.createEl("table", { cls: "zotero-library-table" });
    const colgroup = table.createEl("colgroup");
    const thead = table.createTHead();
    const headRow = thead.insertRow();
    const visibleColumns = this.plugin.getLibraryViewColumns();
    const normalizedColumns = visibleColumns.map((columnString) => this.plugin.normalizeLibraryColumn(columnString));
    const sortIndicators = {};
    const sortHeaders = {};
    const colEls = [];
    const headerCells = [];
    const resizerEls = [];
    let naturalWidths = estimateLibraryColumnWidths(
      entries,
      visibleColumns,
      (column) => this.plugin.normalizeLibraryColumn(column),
      (column) => this.plugin.resolveLibraryColumnField(column)
    );
    let hasDomMeasurement = false;
    let currentWidths = [];
    const applyWidthState = (widths) => {
      currentWidths = widths.map((width) => Math.max(MIN_LIBRARY_COLUMN_WIDTH, Math.round(width)));
      table.addClass("zotero-library-table-resized");
      let totalWidth = 0;
      currentWidths.forEach((width, index) => {
        var _a;
        colEls[index].style.width = `${width}px`;
        (_a = resizerEls[index]) == null ? void 0 : _a.setAttr("aria-valuenow", String(width));
        totalWidth += width;
      });
      const containerWidth = tableWrap.clientWidth;
      table.style.width = containerWidth > 0 && totalWidth <= containerWidth ? "100%" : `${totalWidth}px`;
    };
    const measureNaturalWidthsFromDom = () => {
      if (tableWrap.clientWidth <= 0 || headerCells.length === 0) return false;
      table.removeClass("zotero-library-table-resized");
      table.style.width = "";
      colEls.forEach((colEl) => {
        colEl.style.width = "";
      });
      table.addClass("zotero-library-table-measuring");
      const measured = headerCells.map((cell) => Math.ceil(cell.getBoundingClientRect().width) + 2);
      table.removeClass("zotero-library-table-measuring");
      if (!measured.some((width) => width > 2)) {
        return false;
      }
      naturalWidths = measured.map((width, index) => width > 2 ? width : naturalWidths[index]);
      hasDomMeasurement = true;
      return true;
    };
    const applySavedColumnWidths = () => {
      const containerWidth = tableWrap.clientWidth > 0 ? tableWrap.clientWidth : void 0;
      const resolved = resolveLibraryColumnWidths(
        visibleColumns,
        this.plugin.settings.libraryViewColumnWidths,
        (column) => this.plugin.normalizeLibraryColumn(column),
        naturalWidths,
        containerWidth
      );
      applyWidthState(resolved.widths);
      resetWidthsButton.hidden = !resolved.hasCustomWidths;
    };
    this.syncColumnWidthsFn = applySavedColumnWidths;
    const applyColumnResizeLive = (baseWidths, index, targetWidth) => {
      const containerWidth = tableWrap.clientWidth > 0 ? tableWrap.clientWidth : void 0;
      const nextWidths = resizeLibraryColumnWidths(baseWidths, index, targetWidth, containerWidth);
      applyWidthState(nextWidths);
      return nextWidths[index];
    };
    const persistColumnWidths = () => {
      const nextWidths = sanitizeLibraryColumnWidths(
        this.plugin.settings.libraryViewColumnWidths,
        (column) => this.plugin.normalizeLibraryColumn(column)
      );
      currentWidths.slice(0, -1).forEach((currentWidth, columnIndex) => {
        nextWidths[normalizedColumns[columnIndex]] = clampLibraryColumnWidth(currentWidth);
      });
      this.plugin.settings.libraryViewColumnWidths = nextWidths;
      resetWidthsButton.hidden = false;
      this.plugin.runTask(this.plugin.saveSettings());
      this.plugin.syncLibraryViewColumnWidths(this);
    };
    const resetSingleColumnWidth = (index) => {
      const nextWidths = sanitizeLibraryColumnWidths(
        this.plugin.settings.libraryViewColumnWidths,
        (column) => this.plugin.normalizeLibraryColumn(column)
      );
      delete nextWidths[normalizedColumns[index]];
      this.plugin.settings.libraryViewColumnWidths = nextWidths;
      this.plugin.runTask(this.plugin.saveSettings());
      applySavedColumnWidths();
      this.plugin.syncLibraryViewColumnWidths(this);
    };
    resetWidthsButton.addEventListener("click", () => {
      this.cleanupActiveResize();
      this.plugin.settings.libraryViewColumnWidths = {};
      this.plugin.runTask(this.plugin.saveSettings());
      applySavedColumnWidths();
      this.plugin.syncLibraryViewColumnWidths(this);
    });
    const updateSortIndicators = () => {
      Object.entries(sortIndicators).forEach(([column, indicator]) => {
        const isSorted = this.sortColumn === column;
        indicator.setText(isSorted ? this.sortDirection === "asc" ? "\u2191" : "\u2193" : "");
        const headerCell = sortHeaders[column];
        if (headerCell) {
          if (isSorted) {
            headerCell.setAttr("aria-sort", this.sortDirection === "asc" ? "ascending" : "descending");
          } else {
            headerCell.removeAttribute("aria-sort");
          }
        }
      });
    };
    visibleColumns.forEach((columnString, index) => {
      const normalizedColumn = normalizedColumns[index];
      const parts = normalizedColumn.split("|");
      const label = parts[0];
      const colEl = colgroup.createEl("col");
      colEls.push(colEl);
      const th = headRow.createEl("th", { cls: "zotero-library-sortable" });
      th.setAttr("scope", "col");
      headerCells.push(th);
      sortHeaders[normalizedColumn] = th;
      const sortButton = th.createEl("button", {
        cls: "zotero-library-sort-button",
        attr: {
          type: "button",
          "aria-description": "Sortable"
        }
      });
      sortButton.createSpan({ cls: "zotero-library-sort-text", text: label });
      const indicator = sortButton.createSpan({
        cls: "zotero-library-sort-indicator",
        text: this.sortColumn === normalizedColumn ? this.sortDirection === "asc" ? "\u2191" : "\u2193" : "",
        attr: { "aria-hidden": "true" }
      });
      sortIndicators[normalizedColumn] = indicator;
      const sortHandler = () => {
        if (this.sortColumn === normalizedColumn) {
          this.sortDirection = this.sortDirection === "asc" ? "desc" : "asc";
        } else {
          this.sortColumn = normalizedColumn;
          this.sortDirection = this.plugin.resolveLibraryColumnField(normalizedColumn) === "dateAdded" ? "desc" : "asc";
        }
        this.plugin.settings.libraryViewSortColumn = this.sortColumn;
        this.plugin.settings.libraryViewSortDirection = this.sortDirection;
        this.plugin.runTask(this.plugin.saveSettings());
        if (this.plugin.settings.autoExportLibraryTable === true) {
          this.plugin.scheduleLibraryTableExport();
        }
        updateSortIndicators();
        renderRows(searchInput.value);
      };
      sortButton.addEventListener("click", sortHandler);
      if (index === visibleColumns.length - 1) return;
      const resizer = th.createDiv({
        cls: "zotero-library-col-resizer",
        attr: {
          role: "separator",
          "aria-orientation": "vertical",
          tabindex: "0",
          "aria-label": `Resize ${label} column`,
          "aria-valuemin": String(MIN_LIBRARY_COLUMN_WIDTH),
          "aria-valuemax": String(MAX_LIBRARY_COLUMN_WIDTH),
          title: "Drag to resize column. Double-click to reset width."
        }
      });
      resizerEls.push(resizer);
      resizer.addEventListener("click", (event) => {
        event.stopPropagation();
      });
      resizer.addEventListener("dblclick", (event) => {
        event.preventDefault();
        event.stopPropagation();
        resetSingleColumnWidth(index);
      });
      resizer.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          event.stopPropagation();
          const step = event.shiftKey ? 48 : 16;
          const delta = event.key === "ArrowLeft" ? -step : step;
          applyColumnResizeLive(currentWidths.slice(), index, currentWidths[index] + delta);
          persistColumnWidths();
        } else if (event.key === "Home" || event.key === "Backspace" || event.key === "Delete") {
          event.preventDefault();
          event.stopPropagation();
          resetSingleColumnWidth(index);
        }
      });
      resizer.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        this.cleanupActiveResize();
        const startX = event.clientX;
        const startWidths = currentWidths.slice();
        const startWidth = startWidths[index];
        let pendingWidth = startWidth;
        let rafId = null;
        let didMove = false;
        const pointerId = event.pointerId;
        const ownerDoc = th.ownerDocument;
        const ownerWin = ownerDoc.defaultView || window;
        resizer.addClass("is-resizing");
        th.addClass("is-resizing");
        tableWrap.addClass("is-resizing");
        ownerDoc.body.addClass("zotero-library-col-resizing");
        try {
          resizer.setPointerCapture(pointerId);
        } catch (e) {
        }
        const onPointerMove = (moveEvent) => {
          const delta = moveEvent.clientX - startX;
          if (Math.abs(delta) >= 1) {
            didMove = true;
          }
          pendingWidth = clampLibraryColumnWidth(startWidth + delta);
          if (rafId === null) {
            rafId = ownerWin.requestAnimationFrame(() => {
              rafId = null;
              applyColumnResizeLive(startWidths, index, pendingWidth);
            });
          }
        };
        const finishCleanup = () => {
          if (rafId !== null) {
            ownerWin.cancelAnimationFrame(rafId);
            rafId = null;
          }
          ownerWin.removeEventListener("pointermove", onPointerMove);
          ownerWin.removeEventListener("pointerup", onPointerUp);
          ownerWin.removeEventListener("pointercancel", onPointerCancel);
          resizer.removeClass("is-resizing");
          th.removeClass("is-resizing");
          tableWrap.removeClass("is-resizing");
          ownerDoc.body.removeClass("zotero-library-col-resizing");
          try {
            if (resizer.hasPointerCapture(pointerId)) {
              resizer.releasePointerCapture(pointerId);
            }
          } catch (e) {
          }
          this.activeResizeCleanup = null;
        };
        const onPointerUp = () => {
          finishCleanup();
          const finalWidth = applyColumnResizeLive(startWidths, index, pendingWidth);
          if (didMove || finalWidth !== startWidth) {
            persistColumnWidths();
          }
        };
        const onPointerCancel = () => {
          finishCleanup();
          applyWidthState(startWidths);
        };
        this.activeResizeCleanup = finishCleanup;
        ownerWin.addEventListener("pointermove", onPointerMove);
        ownerWin.addEventListener("pointerup", onPointerUp);
        ownerWin.addEventListener("pointercancel", onPointerCancel);
      });
    });
    const tbody = table.createTBody();
    const openEntryPdf = (entry) => {
      this.plugin.runTask(this.plugin.openLibraryPdf(entry));
    };
    const syncFilterUi = () => {
      collectionSelect.value = this.filterState.collection;
      tagSelect.value = this.filterState.tag;
      typeSelect.value = this.filterState.itemType;
      publicationSelect.value = this.filterState.publication;
      yearFromSelect.value = this.filterState.yearFrom;
      yearToSelect.value = this.filterState.yearTo;
      addedSelect.value = this.filterState.addedRange;
      if (authorInput.value !== this.filterState.author) {
        authorInput.value = this.filterState.author;
      }
      triStateControls.forEach(({ key, buttons }) => {
        buttons.forEach(({ value, el }) => {
          el.setAttr("aria-pressed", this.filterState[key] === value ? "true" : "false");
        });
      });
      const chips = getActiveLibraryFilterChips(this.filterState);
      const activeCount = chips.length;
      filterBadge.setText(String(activeCount));
      filterBadge.hidden = activeCount === 0;
      filterButton.setAttr("data-active", activeCount > 0 ? "true" : "false");
      filterButton.setAttr(
        "aria-label",
        activeCount > 0 ? `Filter library (${activeCount} active)` : "Filter library"
      );
      resetFiltersButton.disabled = activeCount === 0;
      activeFiltersBar.empty();
      activeFiltersBar.hidden = activeCount === 0;
      if (activeCount > 0) {
        chips.forEach((chip) => {
          const chipButton = activeFiltersBar.createEl("button", {
            cls: "zotero-library-filter-chip",
            attr: {
              type: "button",
              "aria-label": chip.ariaLabel
            }
          });
          chipButton.createSpan({ cls: "zotero-library-filter-chip-label", text: `${chip.label}:` });
          chipButton.createSpan({ cls: "zotero-library-filter-chip-value", text: chip.value });
          chipButton.createSpan({ cls: "zotero-library-filter-chip-remove", text: "\xD7", attr: { "aria-hidden": "true" } });
          chipButton.addEventListener("click", () => {
            this.filterState = clearLibraryFilterChip(this.filterState, chip.key);
            applyFilterChange();
          });
        });
        const clearAllButton = activeFiltersBar.createEl("button", {
          cls: "zotero-library-filter-clear",
          text: "Clear filters",
          attr: { type: "button" }
        });
        clearAllButton.addEventListener("click", () => {
          this.filterState = createDefaultLibraryFilterState();
          applyFilterChange();
        });
      }
    };
    const applyFilterChange = () => {
      syncFilterUi();
      renderRows(searchInput.value);
    };
    collectionSelect.addEventListener("change", () => {
      this.filterState.collection = collectionSelect.value;
      applyFilterChange();
    });
    tagSelect.addEventListener("change", () => {
      this.filterState.tag = tagSelect.value;
      applyFilterChange();
    });
    typeSelect.addEventListener("change", () => {
      this.filterState.itemType = typeSelect.value;
      applyFilterChange();
    });
    publicationSelect.addEventListener("change", () => {
      this.filterState.publication = publicationSelect.value;
      applyFilterChange();
    });
    yearFromSelect.addEventListener("change", () => {
      this.filterState.yearFrom = yearFromSelect.value;
      applyFilterChange();
    });
    yearToSelect.addEventListener("change", () => {
      this.filterState.yearTo = yearToSelect.value;
      applyFilterChange();
    });
    addedSelect.addEventListener("change", () => {
      this.filterState.addedRange = addedSelect.value;
      applyFilterChange();
    });
    authorInput.addEventListener("input", () => {
      this.filterState.author = authorInput.value;
      applyFilterChange();
    });
    triStateControls.forEach(({ key, buttons }) => {
      buttons.forEach(({ value, el }) => {
        el.addEventListener("click", () => {
          if (this.filterState[key] === value) return;
          this.filterState[key] = value;
          applyFilterChange();
        });
      });
    });
    resetFiltersButton.addEventListener("click", () => {
      this.filterState = createDefaultLibraryFilterState();
      applyFilterChange();
    });
    const renderRows = (query, ignoreFilters = false) => {
      tbody.empty();
      const normalizedQuery = query.trim().toLowerCase();
      const activeFilterCount = ignoreFilters ? 0 : getActiveLibraryFilterChips(this.filterState).length;
      const filteredEntries = ignoreFilters ? entries.slice() : filterLibraryEntries(entries, query, this.filterState);
      currentFilteredEntries = filteredEntries;
      const count = filteredEntries.length;
      const isFiltered = normalizedQuery !== "" || activeFilterCount > 0;
      resultCount.setText(isFiltered ? `${count} of ${entries.length}` : `${count} ${count === 1 ? "result" : "results"}`);
      empty.hidden = count > 0;
      tableWrap.hidden = count === 0;
      if (!count) {
        empty.setText(
          entries.length ? activeFilterCount > 0 ? "No matching references. Try adjusting your search or filters." : "No matching references. Try another search." : "No references in this library."
        );
        return;
      }
      filteredEntries.sort((firstEntry, secondEntry) => this.plugin.compareLibraryEntries(firstEntry, secondEntry, this.sortColumn, this.sortDirection));
      filteredEntries.forEach((entry) => {
        const row = tbody.insertRow();
        visibleColumns.forEach((columnString) => {
          var _a, _b;
          const normalizedColumn = this.plugin.normalizeLibraryColumn(columnString);
          const field = this.plugin.resolveLibraryColumnField(normalizedColumn);
          const noteTitle = ((_a = entry.noteFile) == null ? void 0 : _a.basename) || ((_b = entry.notePathShort.split("/").pop()) == null ? void 0 : _b.replace(/\.md$/i, "")) || entry.citeKey;
          if (field === "Obsidian Notes") {
            const citeCell = row.insertCell();
            const noteLink = citeCell.createEl("a", {
              text: noteTitle,
              href: "#",
              attr: { draggable: "false" }
            });
            noteLink.addEventListener("click", (event) => {
              event.preventDefault();
              if (hasSelectedTextIn(noteLink)) return;
              this.plugin.runTask(this.plugin.openOrCreateLibraryEntryNote(entry));
            });
            return;
          }
          if (field === "citationKey") {
            row.insertCell().setText(entry.citeKey);
            return;
          }
          if (field === "date" || field === "Year") {
            row.insertCell().setText(entry.year);
            return;
          }
          if (field === "itemType" || field === "Type") {
            row.insertCell().setText(entry.itemType);
            return;
          }
          if (field === "title" || field === "Title") {
            const titleCell = row.insertCell();
            titleCell.addClass("zotero-library-title");
            if (entry.pdfLink || entry.pdfPath) {
              const titleLink = titleCell.createEl("a", {
                text: entry.title,
                href: "#",
                attr: { draggable: "false" }
              });
              titleLink.addEventListener("click", (event) => {
                event.preventDefault();
                if (hasSelectedTextIn(titleLink)) return;
                openEntryPdf(entry);
              });
            } else {
              titleCell.setText(entry.title);
            }
            return;
          }
          if (field === "creators" || field === "Authors") {
            row.insertCell().setText(entry.authors);
            return;
          }
          if (field === "publicationTitle" || field === "Publication") {
            row.insertCell().setText(entry.publication);
            return;
          }
          if (field === "tags" || field === "Tags") {
            const cell = row.insertCell();
            entry.tagsArray.forEach((tag) => cell.createSpan({ cls: "zotero-library-tag", text: tag }));
            return;
          }
          if (field === "collections" || field === "Collections") {
            row.insertCell().setText(entry.collections);
            return;
          }
          if (field === "parentCollections" || field === "Parent Collections") {
            row.insertCell().setText(entry.parentCollections);
            return;
          }
          if (field === "dateAdded" || field === "Added") {
            row.insertCell().setText(entry.dateAddedShort);
            return;
          }
          if (field === "Actions") {
            const actionsCell = row.insertCell();
            const actionsWrap = actionsCell.createDiv({ cls: "zotero-library-actions" });
            if (entry.pdfLink || entry.pdfPath) {
              const pdfButton = actionsWrap.createEl("button", { text: "PDF" });
              pdfButton.addEventListener("click", () => {
                openEntryPdf(entry);
              });
              const copyPdfButton = actionsWrap.createEl("button", {
                text: "Sync PDF",
                attr: {
                  type: "button",
                  title: "Check if PDF is in Vault & consistent, then sync from Zotero",
                  "aria-label": `Check and sync PDF for ${entry.citeKey}`
                }
              });
              copyPdfButton.addEventListener("click", () => {
                this.plugin.openPdfSyncModal({
                  references: [entry.rawEntry],
                  scopeLabel: entry.citeKey || entry.title
                });
              });
            }
            if (entry.url !== "") {
              const webButton = actionsWrap.createEl("button", { text: "Web" });
              webButton.addEventListener("click", () => {
                window.open(entry.url, "_blank");
              });
            }
            if (entry.zoteroLink !== "") {
              const zoteroButton = actionsWrap.createEl("button", { text: "Zotero" });
              zoteroButton.addEventListener("click", () => {
                window.open(entry.zoteroLink, "_blank");
              });
            }
            const noteButton = actionsWrap.createEl("button", { text: entry.noteFile != void 0 ? "Note" : "Create" });
            noteButton.addEventListener("click", () => {
              this.plugin.runTask(this.plugin.openOrCreateLibraryEntryNote(entry));
            });
            return;
          }
          row.insertCell().setText((entry.customFieldValues || {})[field] || "");
        });
      });
    };
    searchInput.oninput = () => {
      this.searchQuery = searchInput.value;
      renderRows(this.searchQuery);
    };
    updateSortIndicators();
    syncFilterUi();
    renderRows("", true);
    measureNaturalWidthsFromDom();
    if (this.searchQuery || getActiveLibraryFilterChips(this.filterState).length > 0) {
      renderRows(this.searchQuery);
    }
    applySavedColumnWidths();
    let lastContainerWidth = tableWrap.clientWidth;
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver((changes) => {
        for (const change of changes) {
          if (change.target === thead && change.contentRect.height > 0) {
            tableWrap.style.setProperty("--zlv-header-height", `${change.contentRect.height}px`);
          }
        }
        if (this.activeResizeCleanup != null) return;
        const nextContainerWidth = tableWrap.clientWidth;
        if (nextContainerWidth <= 0) return;
        if (!hasDomMeasurement) {
          measureNaturalWidthsFromDom();
          lastContainerWidth = nextContainerWidth;
          applySavedColumnWidths();
          return;
        }
        if (nextContainerWidth !== lastContainerWidth) {
          lastContainerWidth = nextContainerWidth;
          applySavedColumnWidths();
        }
      });
      this.resizeObserver.observe(tableWrap);
      this.resizeObserver.observe(thead);
    }
  }
};
var ZoteroLibraryPlugin = class extends import_obsidian7.Plugin {
  async onload() {
    await this.loadSettings();
    this.bbtCitationKeys = /* @__PURE__ */ new Map();
    this.externalSqliteWatcher = null;
    await this.refreshDiscoveredLibraryFields(true);
    this.autoImportDebounce = void 0;
    this.libraryViewRefreshDebounce = void 0;
    this.libraryTableExportDebounce = void 0;
    this.isAutoImportRunning = false;
    this.registerView(ZOTERO_LIBRARY_VIEW_TYPE, (leaf) => new ZoteroLibraryView(leaf, this));
    this.addSettingTab(new SettingTab(this.app, this));
    this.addCommand({
      id: "importSelectedJson-modal",
      name: "Create/Update Literature Note",
      callback: () => {
        new ReferenceSuggestModal(this.app, this).open();
      }
    });
    this.addCommand({
      id: "updateLibrary-modal",
      name: "Sync / Update All Literature Notes",
      callback: () => {
        new UpdateLibraryModal(this.app, this).open();
      }
    });
    this.addCommand({
      id: "refresh-library-view",
      name: "Refresh Library View",
      callback: () => {
        this.runTask(this.refreshLibraryViewCommand());
      }
    });
    this.addCommand({
      id: "update-current-note",
      name: "Update Current Literature Note",
      callback: () => {
        this.runTask(this.updateCurrentNote());
      }
    });
    this.addCommand({
      id: "open-library-view",
      name: "Open Library in Sidebar",
      callback: () => {
        this.runTask(this.activateLibraryViewInSidebar());
      }
    });
    this.addCommand({
      id: "open-library-view-tab",
      name: "Open Library in Tab",
      callback: () => {
        this.runTask(this.activateLibraryViewInTab());
      }
    });
    this.addCommand({
      id: "export-library-table",
      name: "Export Library Table",
      callback: () => {
        this.runTask(this.exportLibraryTable(false));
      }
    });
    this.addCommand({
      id: "sync-library-pdfs",
      name: "Check & Copy PDF Attachments to Vault",
      callback: () => {
        this.openPdfSyncModal();
      }
    });
    this.addCommand({
      id: "copy-current-note-pdf",
      name: "Check & Copy PDF for Current Literature Note",
      callback: () => {
        this.runTask(this.checkAndCopyCurrentNotePdf());
      }
    });
    this.addRibbonIcon("library", "Open Zotero Library", () => {
      this.runTask(this.activateLibraryViewInTab());
    });
    this.registerObsidianProtocolHandler("zotero-library", async (params) => {
      const view = typeof params.view === "string" ? params.view.toLowerCase() : "tab";
      if (view === "sidebar") {
        await this.activateLibraryViewInSidebar();
        return;
      }
      await this.activateLibraryViewInTab();
    });
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => {
      this.initHeaderLibraryButton();
    }));
    this.registerEvent(this.app.workspace.on("layout-change", () => {
      this.initHeaderLibraryButton();
    }));
    this.registerEvent(this.app.workspace.on("file-open", () => {
      this.initHeaderLibraryButton();
    }));
    this.registerBibFileWatcher();
    await this.syncExternalSourceWatcher();
    this.initHeaderLibraryButton();
  }
  onunload() {
    this.closeExternalSourceWatcher();
    if (this.autoImportDebounce != void 0) {
      window.clearTimeout(this.autoImportDebounce);
      this.autoImportDebounce = void 0;
    }
    if (this.libraryViewRefreshDebounce != void 0) {
      window.clearTimeout(this.libraryViewRefreshDebounce);
      this.libraryViewRefreshDebounce = void 0;
    }
    if (this.libraryTableExportDebounce != void 0) {
      window.clearTimeout(this.libraryTableExportDebounce);
      this.libraryTableExportDebounce = void 0;
    }
    this.removeHeaderLibraryButtons();
  }
  async loadSettings() {
    const saved = await this.loadData();
    this.settings = {
      ...DEFAULT_SETTINGS,
      libraryViewColumns: [...DEFAULT_SETTINGS.libraryViewColumns],
      libraryViewColumnWidths: {}
    };
    if (isRecord(saved)) {
      for (const key of Object.keys(DEFAULT_SETTINGS)) {
        const defaultValue = DEFAULT_SETTINGS[key];
        const value = saved[key];
        if (key === "lastUpdateDate" && typeof value === "string") {
          const date = new Date(value);
          if (!Number.isNaN(date.getTime())) this.settings.lastUpdateDate = date;
        } else if (key === "libraryViewColumnWidths") {
          this.settings.libraryViewColumnWidths = sanitizeLibraryColumnWidths(
            value,
            (column) => this.normalizeLibraryColumn(column)
          );
        } else if (Array.isArray(defaultValue)) {
          if (Array.isArray(value) && value.every((item) => typeof item === "string"))
            Object.defineProperty(this.settings, key, { value: [...value], writable: true, enumerable: true, configurable: true });
        } else if (value !== void 0 && typeof value === typeof defaultValue) {
          Object.defineProperty(this.settings, key, { value, writable: true, enumerable: true, configurable: true });
        }
      }
      if (this.settings.dataSource !== "bib-json" && this.settings.dataSource !== "zotero-sqlite" && this.settings.dataSource !== "zotero-local-api") {
        this.settings.dataSource = "bib-json";
      }
      if (this.settings.pdfConflictPolicy !== "ask" && this.settings.pdfConflictPolicy !== "skip" && this.settings.pdfConflictPolicy !== "overwrite" && this.settings.pdfConflictPolicy !== "keep-both") {
        this.settings.pdfConflictPolicy = "ask";
      }
      if (isRecord(saved.fieldPropertyMapping)) {
        this.settings.fieldPropertyMapping = Object.fromEntries(Object.entries(saved.fieldPropertyMapping).filter((entry) => typeof entry[1] === "string"));
      }
    }
    this.discoveredLibraryFields = [];
    this.discoveredSubFields = {};
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  removeHeaderLibraryButtons() {
    const markdownLeaves = this.app.workspace.getLeavesOfType("markdown");
    markdownLeaves.forEach((leaf) => {
      const actionsEl = leaf.view.containerEl.querySelector(".view-actions");
      if (!actionsEl) return;
      actionsEl.querySelectorAll(`#${ZOTERO_LIBRARY_HEADER_BUTTON_ID}`).forEach((element) => {
        element.remove();
      });
    });
  }
  initHeaderLibraryButton() {
    const activeView = this.app.workspace.getActiveViewOfType(import_obsidian7.MarkdownView);
    this.removeHeaderLibraryButtons();
    if (!activeView || !activeView.file) return;
    const fileCache = this.app.metadataCache.getFileCache(activeView.file);
    const frontmatter = fileCache == null ? void 0 : fileCache.frontmatter;
    if (!frontmatter || !Object.prototype.hasOwnProperty.call(frontmatter, "Zotero Library")) return;
    const actionsEl = activeView.containerEl.querySelector(".view-actions");
    if (!actionsEl) return;
    const buttonContainer = actionsEl.createDiv();
    buttonContainer.id = ZOTERO_LIBRARY_HEADER_BUTTON_ID;
    buttonContainer.addClass("clickable-icon");
    buttonContainer.addClass("view-action");
    buttonContainer.setAttribute("aria-label", "Open Zotero Library");
    (0, import_obsidian7.setIcon)(buttonContainer, "library");
    buttonContainer.addEventListener("click", () => {
      this.runTask(this.activateLibraryViewInTab());
    });
    if (actionsEl.firstChild) {
      actionsEl.insertBefore(buttonContainer, actionsEl.firstChild);
    } else {
      actionsEl.appendChild(buttonContainer);
    }
  }
  async activateLibraryViewInSidebar() {
    const existingLeaf = this.app.workspace.getLeavesOfType(ZOTERO_LIBRARY_VIEW_TYPE).find((leaf2) => leaf2.getRoot() === this.app.workspace.rightSplit);
    if (existingLeaf) {
      await this.app.workspace.revealLeaf(existingLeaf);
      return;
    }
    const leaf = this.app.workspace.getRightLeaf(false);
    await leaf.setViewState({
      type: ZOTERO_LIBRARY_VIEW_TYPE,
      active: true
    });
    await this.app.workspace.revealLeaf(leaf);
  }
  async activateLibraryViewInTab() {
    const existingLeaf = this.app.workspace.getLeavesOfType(ZOTERO_LIBRARY_VIEW_TYPE).find((leaf2) => leaf2.getRoot() !== this.app.workspace.rightSplit && leaf2.getRoot() !== this.app.workspace.leftSplit);
    if (existingLeaf) {
      await this.app.workspace.revealLeaf(existingLeaf);
      return;
    }
    const leaf = this.app.workspace.getLeaf(true);
    await leaf.setViewState({
      type: ZOTERO_LIBRARY_VIEW_TYPE,
      active: true
    });
    await this.app.workspace.revealLeaf(leaf);
  }
  findOpenLeafForFile(file) {
    var _a, _b;
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const view = leaf.view;
      if (((_a = view.file) == null ? void 0 : _a.path) === file.path) {
        return leaf;
      }
    }
    for (const leaf of this.app.workspace.getLeavesOfType("pdf")) {
      const state = leaf.getViewState();
      if (((_b = state.state) == null ? void 0 : _b.file) === file.path) {
        return leaf;
      }
    }
    return null;
  }
  async openFileReusingLeaf(file) {
    const existingLeaf = this.findOpenLeafForFile(file);
    if (existingLeaf) {
      await this.app.workspace.revealLeaf(existingLeaf);
      this.app.workspace.setActiveLeaf(existingLeaf, { focus: true });
      return;
    }
    await this.app.workspace.getLeaf(true).openFile(file);
  }
  async openLibraryPdf(entry) {
    const plannedVaultPdf = findExistingVaultPdfForReference(this.app, entry.rawEntry, this.settings);
    if (plannedVaultPdf) {
      await this.openFileReusingLeaf(plannedVaultPdf);
      return;
    }
    const path = (entry.pdfPath || "").replace(/\\/g, "/");
    const absolute = /^(?:\/|[a-z]:\/|file:\/\/)/i.test(path);
    const exact = !absolute && path && this.app.vault.getAbstractFileByPath((0, import_obsidian7.normalizePath)(path));
    if (exact instanceof import_obsidian7.TFile && /\.pdf$/i.test(exact.path)) {
      await this.openFileReusingLeaf(exact);
      return;
    }
    if (absolute && !entry.pdfLink && import_obsidian7.Platform.isDesktop && await openExternalPdf(path)) return;
    const file = entry.pdfName && this.app.metadataCache.getFirstLinkpathDest(entry.pdfName, "") || this.app.metadataCache.getFirstLinkpathDest(entry.citeKey + ".pdf", "");
    if (file instanceof import_obsidian7.TFile && /\.pdf$/i.test(file.path)) {
      await this.openFileReusingLeaf(file);
    } else if (entry.pdfLink) {
      window.open(entry.pdfLink, "_blank");
    } else if (/^https?:\/\//i.test(path)) {
      window.open(path, "_blank");
    } else {
      new import_obsidian7.Notice("PDF not found. Check the attachment path or Zotero link.");
    }
  }
  openPdfSyncModal(options) {
    new PdfSyncModal(this.app, this, options).open();
  }
  async checkAndCopyCurrentNotePdf() {
    const currentFile = this.app.workspace.getActiveFile();
    if (!currentFile) {
      new import_obsidian7.Notice("Open a literature note first");
      return;
    }
    const data = await this.loadBibData();
    if (!data) return;
    const citeKey = parseCiteKeyFromNoteName(currentFile.name, this.settings.exportTitle + ".md");
    const exactEntry = this.buildLibraryEntries(data).find((entry2) => entry2.notePathShort === currentFile.path);
    const entry = (exactEntry == null ? void 0 : exactEntry.rawEntry) || data.items.find((item) => item.citationKey === citeKey);
    if (!entry) {
      new import_obsidian7.Notice("Cannot find this note in the library");
      return;
    }
    this.openPdfSyncModal({
      references: [entry],
      scopeLabel: entry.citationKey || entry.title || currentFile.basename
    });
  }
  async syncReferencePdfsOnNoteCreate(selectedEntry) {
    var _a;
    const pdfs = getPdfAttachments(selectedEntry);
    if (pdfs.length === 0) return;
    const { results, vaultIndex } = await inspectPdfAttachmentsForReferences(
      this.app,
      [selectedEntry],
      this.settings,
      { preferImmediateUrlCheck: true }
    );
    const conflicts = results.filter(
      (item) => (item.status === "different" || item.status === "different-elsewhere") && item.selectedAction === "skip"
    );
    const summary = await executePdfSyncPlan(this.app, results, vaultIndex);
    if (summary.copied > 0 || summary.overwritten > 0 || summary.keptBoth > 0) {
      const parts = [];
      if (summary.copied > 0) parts.push(`copied ${summary.copied}`);
      if (summary.overwritten > 0) parts.push(`overwrote ${summary.overwritten}`);
      if (summary.keptBoth > 0) parts.push(`saved ${summary.keptBoth} copy`);
      new import_obsidian7.Notice(`PDF sync (${selectedEntry.citationKey}): ${parts.join(", ")}.`);
    }
    if (conflicts.length > 0) {
      new import_obsidian7.Notice(
        `PDF conflict for ${selectedEntry.citationKey}: existing Vault PDF differs from Zotero. Run "Check & Copy PDF for Current Literature Note" to inspect.`
      );
    }
    if (summary.failed > 0) {
      new import_obsidian7.Notice(`Failed to copy PDF for ${selectedEntry.citationKey}: ${((_a = summary.errors[0]) == null ? void 0 : _a.message) || "unknown error"}`);
    }
  }
  async openOrCreateLibraryEntryNote(entry) {
    if (entry.noteFile) {
      await this.openFileReusingLeaf(entry.noteFile);
    } else {
      await this.createNote(entry.rawEntry, entry.rawData);
      await this.refreshLibraryViews();
    }
  }
  async refreshLibraryViews() {
    const leaves = this.app.workspace.getLeavesOfType(ZOTERO_LIBRARY_VIEW_TYPE);
    for (const leaf of leaves) {
      if (leaf.view instanceof ZoteroLibraryView) {
        await leaf.view.renderLibrary();
      }
    }
  }
  async refreshLibraryViewCommand() {
    const data = await this.loadBibData(false);
    if (data == null) return;
    await this.refreshLibraryViews();
    new import_obsidian7.Notice(`Refreshed Zotero Library (${data.items.length} references)`);
  }
  syncLibraryViewColumnWidths(sourceView) {
    const leaves = this.app.workspace.getLeavesOfType(ZOTERO_LIBRARY_VIEW_TYPE);
    for (const leaf of leaves) {
      if (leaf.view instanceof ZoteroLibraryView && leaf.view !== sourceView) {
        leaf.view.syncColumnWidths();
      }
    }
  }
  parseLibraryViewColumns(value) {
    const parsed = String(value || "").split(",").map((column) => this.normalizeLibraryColumn(column.trim())).filter((column) => column !== "");
    if (parsed.length > 0) {
      return parsed;
    }
    return BUILT_IN_LIBRARY_COLUMNS.slice();
  }
  normalizeLibraryColumn(column) {
    return LEGACY_LIBRARY_COLUMN_MAP[column] || column;
  }
  resolveLibraryColumnField(column) {
    const normalizedColumn = this.normalizeLibraryColumn(column);
    const parts = normalizedColumn.split("|");
    if (parts.length >= 2) {
      return parts[1] || parts[0];
    }
    return BUILT_IN_LIBRARY_FIELD_MAP[normalizedColumn] || normalizedColumn;
  }
  getAvailableLibraryViewColumns() {
    return Array.from(new Set(BUILT_IN_LIBRARY_COLUMNS.concat(this.discoveredLibraryFields || [])));
  }
  getAvailableLibrarySourceFields() {
    return Array.from(new Set(Object.values(BUILT_IN_LIBRARY_FIELD_MAP).concat(this.discoveredLibraryFields || [])));
  }
  getLibraryViewColumns() {
    const configuredColumns = this.settings.libraryViewColumns;
    if (Array.isArray(configuredColumns) && configuredColumns.length > 0) {
      return this.parseLibraryViewColumns(configuredColumns.join(","));
    }
    if (typeof configuredColumns === "string" && configuredColumns.trim() !== "") {
      return this.parseLibraryViewColumns(configuredColumns);
    }
    return this.getAvailableLibraryViewColumns();
  }
  compareLibraryEntries(firstEntry, secondEntry, column, direction) {
    const normalizedColumn = this.normalizeLibraryColumn(column);
    const field = this.resolveLibraryColumnField(normalizedColumn);
    const directionFactor = direction === "desc" ? -1 : 1;
    const getLibraryEntryNoteTitle = (entry) => {
      var _a, _b;
      return ((_a = entry.noteFile) == null ? void 0 : _a.basename) || ((_b = entry.notePathShort.split("/").pop()) == null ? void 0 : _b.replace(/\.md$/i, "")) || entry.citeKey;
    };
    let firstValue = "";
    let secondValue = "";
    if (field === "Obsidian Notes") {
      firstValue = getLibraryEntryNoteTitle(firstEntry);
      secondValue = getLibraryEntryNoteTitle(secondEntry);
    } else if (field === "citationKey") {
      firstValue = firstEntry.citeKey;
      secondValue = secondEntry.citeKey;
    } else if (field === "date" || field === "Year") {
      firstValue = firstEntry.year;
      secondValue = secondEntry.year;
    } else if (field === "itemType" || field === "Type") {
      firstValue = firstEntry.itemType;
      secondValue = secondEntry.itemType;
    } else if (field === "title" || field === "Title") {
      firstValue = firstEntry.title;
      secondValue = secondEntry.title;
    } else if (field === "creators" || field === "Authors") {
      firstValue = firstEntry.authors;
      secondValue = secondEntry.authors;
    } else if (field === "publicationTitle" || field === "Publication") {
      firstValue = firstEntry.publication;
      secondValue = secondEntry.publication;
    } else if (field === "tags" || field === "Tags") {
      firstValue = firstEntry.tags;
      secondValue = secondEntry.tags;
    } else if (field === "collections" || field === "Collections") {
      firstValue = firstEntry.collections;
      secondValue = secondEntry.collections;
    } else if (field === "parentCollections" || field === "Parent Collections") {
      firstValue = firstEntry.parentCollections;
      secondValue = secondEntry.parentCollections;
    } else if (field === "dateAdded" || field === "Added") {
      firstValue = firstEntry.dateAdded;
      secondValue = secondEntry.dateAdded;
    } else if (field === "Actions") {
      firstValue = firstEntry.noteFile != null ? "0" : "1";
      secondValue = secondEntry.noteFile != null ? "0" : "1";
    } else {
      firstValue = (firstEntry.customFieldValues || {})[field] || "";
      secondValue = (secondEntry.customFieldValues || {})[field] || "";
    }
    const normalizedFirst = String(firstValue || "").toLowerCase();
    const normalizedSecond = String(secondValue || "").toLowerCase();
    if (normalizedFirst < normalizedSecond) return -1 * directionFactor;
    if (normalizedFirst > normalizedSecond) return 1 * directionFactor;
    return firstEntry.citeKey.localeCompare(secondEntry.citeKey) * directionFactor;
  }
  getLibraryTableOutputPath() {
    return (0, import_obsidian7.normalizePath)(
      resolveLibraryTableOutputPath(
        this.settings.libraryTablePath,
        this.settings.exportPath
      )
    );
  }
  async exportLibraryTable(silent = false) {
    const data = await this.loadBibData(silent);
    if (data == null) {
      if (!silent) {
        new import_obsidian7.Notice(this.getDataSourceMissingMessage());
      }
      return null;
    }
    const entries = this.buildLibraryEntries(data);
    const markdown = renderLibraryTableMarkdown({
      entries,
      columns: this.getLibraryViewColumns(),
      normalizeColumn: (column) => this.normalizeLibraryColumn(column),
      resolveColumnField: (column) => this.resolveLibraryColumnField(column),
      compareEntries: (first, second, column, direction) => this.compareLibraryEntries(first, second, column, direction),
      sortColumn: this.settings.libraryViewSortColumn || "Added",
      sortDirection: this.settings.libraryViewSortDirection || "desc",
      bibPath: this.getDataSourceLabel()
    });
    const outputPath = this.getLibraryTableOutputPath();
    const parentDir = outputPath.includes("/") ? outputPath.slice(0, outputPath.lastIndexOf("/")) : "";
    if (parentDir !== "" && !await this.app.vault.adapter.exists(parentDir)) {
      await this.app.vault.createFolder(parentDir);
    }
    const existing = this.app.vault.getAbstractFileByPath(outputPath);
    let targetFile;
    if (existing instanceof import_obsidian7.TFile) {
      await this.app.vault.modify(existing, markdown);
      targetFile = existing;
    } else {
      targetFile = await this.app.vault.create(outputPath, markdown);
    }
    if (!silent) {
      new import_obsidian7.Notice(`Exported ${entries.length} references to ${outputPath}`);
    }
    return targetFile;
  }
  scheduleLibraryTableExport() {
    if (this.libraryTableExportDebounce != void 0) {
      window.clearTimeout(this.libraryTableExportDebounce);
    }
    this.libraryTableExportDebounce = window.setTimeout(() => {
      this.libraryTableExportDebounce = void 0;
      this.runTask(this.exportLibraryTable(true));
    }, 1500);
  }
  registerBibFileWatcher() {
    const scheduleImport = (file) => {
      if ((this.settings.dataSource || "bib-json") !== "bib-json") return;
      const bibPath = (0, import_obsidian7.normalizePath)(this.settings.bibPath || "");
      if (bibPath === "" || file.path !== bibPath) return;
      this.scheduleLibraryViewRefresh();
      if (this.settings.autoImportOnBibChange === true) {
        this.scheduleAutoImport();
      }
      if (this.settings.autoExportLibraryTable === true) {
        this.scheduleLibraryTableExport();
      }
    };
    const scheduleRefreshForReferenceNote = (file, oldPath) => {
      const tablePath = this.getLibraryTableOutputPath();
      const exportPath = this.settings.exportPath ? (0, import_obsidian7.normalizePath)(this.settings.exportPath).replace(/^\/+|\/+$/g, "") : "";
      const matches = [file.path, oldPath].some((path) => path && path !== tablePath && /\.md$/i.test(path) && (exportPath ? path.startsWith(exportPath + "/") : !path.includes("/")));
      if (!matches) return;
      this.scheduleLibraryViewRefresh();
      if (this.settings.autoExportLibraryTable === true) this.scheduleLibraryTableExport();
    };
    this.registerEvent(this.app.vault.on("modify", (file) => {
      scheduleImport(file);
      scheduleRefreshForReferenceNote(file);
    }));
    this.registerEvent(this.app.vault.on("create", (file) => {
      scheduleImport(file);
      scheduleRefreshForReferenceNote(file);
    }));
    this.registerEvent(this.app.vault.on("delete", (file) => {
      scheduleRefreshForReferenceNote(file);
    }));
    this.registerEvent(this.app.vault.on("rename", (file, oldPath) => {
      scheduleRefreshForReferenceNote(file, oldPath);
    }));
  }
  scheduleAutoImport() {
    if (this.autoImportDebounce != void 0) {
      window.clearTimeout(this.autoImportDebounce);
    }
    this.autoImportDebounce = window.setTimeout(() => {
      this.autoImportDebounce = void 0;
      this.runTask(this.runAutoImport());
    }, 1500);
  }
  scheduleLibraryViewRefresh() {
    if (this.libraryViewRefreshDebounce != void 0) {
      window.clearTimeout(this.libraryViewRefreshDebounce);
    }
    this.libraryViewRefreshDebounce = window.setTimeout(() => {
      this.libraryViewRefreshDebounce = void 0;
      this.runTask(this.refreshLibraryViews());
    }, 1500);
  }
  async runAutoImport() {
    if (this.isAutoImportRunning) return;
    this.isAutoImportRunning = true;
    try {
      const data = await this.loadBibData();
      if (data == null) return;
      const updatedEntries = await this.updateLibraryEntries(data);
      if (updatedEntries.length > 0) {
        new import_obsidian7.Notice(`Zotero Lib View auto-imported ${updatedEntries.length} updated reference(s)`);
      }
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      new import_obsidian7.Notice(`Zotero Lib View auto-import failed: ${detail}`);
    } finally {
      this.isAutoImportRunning = false;
    }
  }
  closeExternalSourceWatcher() {
    if (this.externalSqliteWatcher) {
      try {
        this.externalSqliteWatcher.close();
      } catch (e) {
      }
      this.externalSqliteWatcher = null;
    }
  }
  async syncExternalSourceWatcher() {
    this.closeExternalSourceWatcher();
    if (this.settings.dataSource !== "zotero-sqlite" || !import_obsidian7.Platform.isDesktop) {
      return;
    }
    try {
      const fs = await loadNodeFs();
      const path = await loadNodePath();
      const { zoteroDataDir, dbPath } = await resolveSqliteDatabasePaths(this.settings.zoteroDataDir);
      if (!fs.existsSync(zoteroDataDir)) return;
      const dbBase = path.basename(dbPath);
      const walBase = `${dbBase}-wal`;
      const watcher = fs.watch(zoteroDataDir, (_eventType, fileName) => {
        if (typeof fileName !== "string") return;
        if (fileName !== dbBase && fileName !== walBase) return;
        this.scheduleLibraryViewRefresh();
        if (this.settings.autoImportOnBibChange === true) {
          this.scheduleAutoImport();
        }
        if (this.settings.autoExportLibraryTable === true) {
          this.scheduleLibraryTableExport();
        }
      });
      watcher.on("error", () => {
        this.closeExternalSourceWatcher();
      });
      this.externalSqliteWatcher = watcher;
    } catch (e) {
    }
  }
  getDataSourceLabel() {
    const source = this.settings.dataSource || "bib-json";
    if (source === "zotero-sqlite") {
      const target = (this.settings.zoteroDataDir || "").trim() || "~/Zotero/zotero.sqlite";
      return `Zotero SQLite (${target})`;
    }
    if (source === "zotero-local-api") {
      return `Zotero Local API (${normalizeLocalApiBaseUrl(this.settings.zoteroLocalApiUrl || DEFAULT_ZOTERO_LOCAL_API_URL)})`;
    }
    return this.settings.bibPath || "My Library.json";
  }
  getDataSourceMissingMessage() {
    const source = this.settings.dataSource || "bib-json";
    if (source === "zotero-sqlite") {
      if (!import_obsidian7.Platform.isDesktop) {
        return "Direct Zotero SQLite reading requires the desktop app. Switch Data Source to Better BibTeX JSON on mobile.";
      }
      return "Could not read Zotero SQLite database. Please check the Zotero Data Directory setting in Zotero Lib View.";
    }
    if (source === "zotero-local-api") {
      return "Could not connect to Zotero Local API. Ensure Zotero 7+ is running and 'Allow other applications on this computer to communicate with Zotero' is enabled in Settings -> Advanced.";
    }
    return "No BetterBibTex JSON file found. Please check the Zotero Lib View settings.";
  }
  async testCurrentDataSource() {
    const data = await this.loadBibData(false);
    if (data != null) {
      new import_obsidian7.Notice(`Connected to ${this.getDataSourceLabel()}: loaded ${data.items.length} reference(s).`);
      await this.refreshLibraryViews();
    }
  }
  async loadBibData(silent = false) {
    const source = this.settings.dataSource || "bib-json";
    if (source === "zotero-sqlite") {
      if (!import_obsidian7.Platform.isDesktop) {
        if (!silent) new import_obsidian7.Notice(this.getDataSourceMissingMessage());
        this.discoveredLibraryFields = [];
        this.discoveredSubFields = {};
        return void 0;
      }
      try {
        const linkedBaseDir = (this.settings.zoteroLinkedAttachmentBaseDir || "").trim() || await detectZoteroBaseAttachmentPath(import_obsidian7.Platform.isDesktop);
        const result = await readZoteroSqliteBibData(
          this.settings.zoteroDataDir,
          linkedBaseDir ? { linkedAttachmentBaseDir: linkedBaseDir } : void 0
        );
        this.bbtCitationKeys = result.bbtCitationKeys;
        this.discoveredLibraryFields = discoverLibraryFieldNames(result.data);
        this.discoveredSubFields = discoverLibrarySubFields(result.data);
        return result.data;
      } catch (error) {
        if (!silent) {
          const detail = error instanceof Error ? error.message : String(error);
          new import_obsidian7.Notice(`Failed to read Zotero SQLite database: ${detail}`);
        }
        this.bbtCitationKeys = /* @__PURE__ */ new Map();
        this.discoveredLibraryFields = [];
        this.discoveredSubFields = {};
        return void 0;
      }
    }
    if (source === "zotero-local-api") {
      try {
        const apiUrl = this.settings.zoteroLocalApiUrl || DEFAULT_ZOTERO_LOCAL_API_URL;
        const httpGet = import_obsidian7.Platform.isDesktop ? desktopNodeHttpGet : async (url) => {
          const response = await (0, import_obsidian7.requestUrl)({
            url,
            method: "GET",
            headers: {
              Accept: "application/json",
              "Zotero-API-Version": "3"
            },
            throw: false
          });
          return {
            status: response.status,
            text: response.text,
            headers: response.headers || {}
          };
        };
        const bbtCitationKeys = import_obsidian7.Platform.isDesktop ? await loadOptionalBbtCitationKeys(this.settings.zoteroDataDir) : /* @__PURE__ */ new Map();
        this.bbtCitationKeys = bbtCitationKeys;
        const result = await fetchZoteroLocalApiBibData(apiUrl, httpGet, bbtCitationKeys);
        this.discoveredLibraryFields = discoverLibraryFieldNames(result.data);
        this.discoveredSubFields = discoverLibrarySubFields(result.data);
        return result.data;
      } catch (error) {
        if (!silent) {
          const detail = error instanceof Error ? error.message : String(error);
          new import_obsidian7.Notice(`Failed to load from Zotero Local API: ${detail}`);
        }
        this.bbtCitationKeys = /* @__PURE__ */ new Map();
        this.discoveredLibraryFields = [];
        this.discoveredSubFields = {};
        return void 0;
      }
    }
    try {
      const bibPath = vaultRelativePath(this.settings.bibPath);
      const exists = await this.app.vault.adapter.exists(bibPath);
      if (!exists) {
        if (!silent) new import_obsidian7.Notice("No BetterBibTex Json file found at " + bibPath);
        this.bbtCitationKeys = /* @__PURE__ */ new Map();
        this.discoveredLibraryFields = [];
        this.discoveredSubFields = {};
        return void 0;
      }
      const bbtCitationKeys = import_obsidian7.Platform.isDesktop ? await loadOptionalBbtCitationKeys(this.settings.zoteroDataDir) : /* @__PURE__ */ new Map();
      this.bbtCitationKeys = bbtCitationKeys;
      const rawdata = await this.app.vault.adapter.read(bibPath);
      const data = parseBibData(rawdata, bbtCitationKeys);
      this.discoveredLibraryFields = discoverLibraryFieldNames(data);
      this.discoveredSubFields = discoverLibrarySubFields(data);
      return data;
    } catch (e) {
      if (!silent) new import_obsidian7.Notice("Failed to read BetterBibTex Json file");
      this.bbtCitationKeys = /* @__PURE__ */ new Map();
      this.discoveredLibraryFields = [];
      this.discoveredSubFields = {};
      return void 0;
    }
  }
  async refreshDiscoveredLibraryFields(silent = false) {
    await this.loadBibData(silent);
  }
  resolveLibraryEntryNoteFile(selectedEntry, notePathShort) {
    const normalizedPath = (0, import_obsidian7.normalizePath)(notePathShort).replace(/^\/+/, "");
    const directMatch = this.app.vault.getAbstractFileByPath(normalizedPath);
    if (directMatch instanceof import_obsidian7.TFile) return directMatch;
    return null;
  }
  buildLibraryEntries(data) {
    var _a;
    const divider = normalizeDivider(this.settings.multipleFieldsDivider);
    const entries = [];
    for (let index = 0; index < data.items.length; index++) {
      const selectedEntry = data.items[index];
      const resolvedCiteKey = resolveCitationKey({
        nativeCitationKey: selectedEntry.citationKey,
        extra: typeof selectedEntry.extra === "string" ? selectedEntry.extra : "",
        bbtCitationKey: selectedEntry.itemKey ? (_a = this.bbtCitationKeys) == null ? void 0 : _a.get(selectedEntry.itemKey) : void 0,
        itemKey: selectedEntry.itemKey || ""
      });
      if (!resolvedCiteKey) continue;
      selectedEntry.citationKey = resolvedCiteKey;
      selectedEntry.citeKey = resolvedCiteKey;
      const notePathShort = this.prepareNotePath(selectedEntry);
      const noteFile = this.resolveLibraryEntryNoteFile(selectedEntry, notePathShort);
      const tagsArray = getTagsForLibraryEntry(selectedEntry);
      const authors = formatPrimaryCreatorListForLibrary(selectedEntry.creators || [], divider, this.settings.nameFormat);
      const year = normalizeYearForLibrary(selectedEntry.date);
      const publication = selectedEntry.publicationTitle || "";
      const title = selectedEntry.title || "";
      const collectionsArray = getCollectionNameListForLibraryEntry(selectedEntry, data, divider, false);
      const collections = collectionsArray.join(divider);
      const parentCollections = getParentCollectionsForLibraryEntry(selectedEntry, data, divider);
      const customFieldValues = {};
      const searchValues = [];
      collectLibrarySearchValues(selectedEntry, searchValues);
      if (collections !== "") searchValues.push(collections);
      if (parentCollections !== "") searchValues.push(parentCollections);
      const fieldMappings = {};
      this.getLibraryViewColumns().forEach((col) => {
        const parts = col.split("|");
        if (parts.length >= 3 && parts[2]) {
          fieldMappings[parts[1] || parts[0]] = parts[2];
        }
      });
      (this.discoveredLibraryFields || []).forEach((field) => {
        const mappingProperty = fieldMappings[field] || (this.settings.fieldPropertyMapping || {})[field];
        customFieldValues[field] = formatLibraryFieldValue(selectedEntry[field], divider, mappingProperty);
      });
      const pdfAttachment = getPdfAttachments(selectedEntry)[0];
      const pdfPath = (pdfAttachment == null ? void 0 : pdfAttachment.path) || (pdfAttachment == null ? void 0 : pdfAttachment.url) || "";
      const pdfName = ((pdfAttachment == null ? void 0 : pdfAttachment.filename) || (pdfAttachment == null ? void 0 : pdfAttachment.path) || "").replace(/^(?:storage|attachments):/i, "").split(/[\\/]/).pop() || "";
      entries.push({
        citeKey: selectedEntry.citationKey,
        year,
        itemType: normalizeItemTypeForLibrary(selectedEntry.itemType),
        title,
        authors,
        publication,
        tags: tagsArray.join(divider),
        tagsArray,
        collections,
        collectionsArray,
        parentCollections,
        dateAdded: selectedEntry.dateAdded || "",
        dateAddedShort: selectedEntry.dateAdded ? String(selectedEntry.dateAdded).slice(0, 10) : "",
        url: selectedEntry.url || "",
        zoteroLink: selectedEntry.select || selectedEntry.uri || "",
        pdfLink: ((pdfAttachment == null ? void 0 : pdfAttachment.select) || "").replace("select", "open-pdf"),
        pdfPath,
        pdfName,
        rawEntry: selectedEntry,
        rawData: data,
        notePathShort,
        noteFile,
        customFieldValues,
        searchText: searchValues.join(" ").toLowerCase()
      });
    }
    entries.sort((firstEntry, secondEntry) => secondEntry.dateAdded.localeCompare(firstEntry.dateAdded) || firstEntry.citeKey.localeCompare(secondEntry.citeKey));
    return entries;
  }
  prepareNotePath(entry) {
    Object.assign(entry, noteNameFields(entry));
    return createNoteTitle(entry, this.settings.exportTitle, this.settings.exportPath);
  }
  // Check the entire source, including unchanged items, before starting a batch.
  planNoteWrites(data, selected) {
    const targets = new Set(selected);
    const paths = /* @__PURE__ */ new Map();
    if (!targets.size) return paths;
    const owners = /* @__PURE__ */ new Map();
    for (const entry of /* @__PURE__ */ new Set([...data.items, ...selected])) {
      const path = this.prepareNotePath(entry);
      const key = path.normalize("NFC").toLowerCase();
      const owner = owners.get(key);
      if (owner && (targets.has(owner) || targets.has(entry))) {
        throw new Error(`Note path conflict: ${path} (${owner.citationKey}, ${entry.citationKey}). Include a unique {{citeKey}} in the note title.`);
      }
      owners.set(key, entry);
      if (targets.has(entry)) paths.set(entry, path);
    }
    return paths;
  }
  async updateLibraryEntries(data) {
    var _a;
    const bibtexArray = [];
    const lastUpdate = new Date(this.settings.lastUpdateDate);
    const startedAt = /* @__PURE__ */ new Date();
    const pending = [];
    for (let index = 0; index < data.items.length; index++) {
      const selectedEntry = data.items[index];
      const resolvedCiteKey = resolveCitationKey({
        nativeCitationKey: selectedEntry.citationKey,
        extra: typeof selectedEntry.extra === "string" ? selectedEntry.extra : "",
        bbtCitationKey: selectedEntry.itemKey ? (_a = this.bbtCitationKeys) == null ? void 0 : _a.get(selectedEntry.itemKey) : void 0,
        itemKey: selectedEntry.itemKey || ""
      });
      if (!resolvedCiteKey) continue;
      selectedEntry.citationKey = resolvedCiteKey;
      selectedEntry.citeKey = resolvedCiteKey;
      const noteDateModifiedArray = [];
      noteDateModifiedArray.push(selectedEntry.dateModified);
      if (selectedEntry.notes) {
        for (let index2 = 0; index2 < selectedEntry.notes.length; index2++) {
          noteDateModifiedArray.push(selectedEntry.notes[index2].dateModified);
        }
      }
      noteDateModifiedArray.sort((firstElement, secondElement) => {
        if (firstElement > secondElement) return -1;
        if (firstElement < secondElement) return 1;
        return 0;
      });
      const datemodified = new Date(noteDateModifiedArray[0]);
      if (datemodified < lastUpdate) continue;
      pending.push(selectedEntry);
    }
    const paths = this.planNoteWrites(data, pending);
    for (const [entry, path] of paths) {
      if (this.settings.updateLibrary === "Only update existing notes" && !await this.app.vault.adapter.exists(path)) continue;
      await this.createNote(entry, data, paths);
      bibtexArray.push(entry.citationKey);
    }
    this.settings.lastUpdateDate = startedAt;
    await this.saveSettings();
    await this.refreshLibraryViews();
    if (this.settings.autoExportLibraryTable === true) {
      await this.exportLibraryTable(true);
    }
    return bibtexArray;
  }
  createFormatting() {
    const {
      highlightCustomTextAfter,
      highlightCustomTextBefore,
      isCommentItalic,
      isCommentBold,
      isCommentHighlighted,
      isCommentColoured,
      isCommentBullet,
      isCommentBlockquote,
      isCommentQuote,
      commentCustomTextAfter,
      commentCustomTextBefore,
      isHighlightItalic,
      isHighlightBold,
      isHighlightHighlighted,
      isHighlightColoured,
      isHighlightBullet,
      isHighlightBlockquote,
      isHighlightQuote,
      tagCustomTextAfter,
      tagCustomTextBefore,
      isTagItalic,
      isTagBold,
      isTagHighlighted,
      isTagColoured,
      isTagBullet,
      isTagBlockquote,
      isTagQuote,
      isTagHash
    } = this.settings;
    const [
      highlightItalic,
      highlightBold,
      highlightHighlighted,
      highlightBullet,
      highlightBlockquote,
      highlightQuoteOpen,
      highlightQuoteClose
    ] = [
      isHighlightItalic ? "*" : "",
      isHighlightBold ? "**" : "",
      isHighlightHighlighted == true && isHighlightColoured == false ? "==" : "",
      isHighlightBullet ? "- " : "",
      isHighlightBlockquote ? "> " : "",
      isHighlightQuote ? "\u201C" : "",
      isHighlightQuote ? "\u201D" : ""
    ];
    let highlightColouredBefore = "";
    let highlightColouredAfter = "";
    if (isHighlightColoured == true) {
      highlightColouredBefore = '<mark style="background: SELECTED_COLOUR">';
      highlightColouredAfter = "</mark>";
    }
    const highlightFormatBefore = highlightHighlighted + highlightColouredBefore + highlightBold + highlightItalic + highlightQuoteOpen;
    const highlightFormatAfter = highlightQuoteClose + highlightItalic + highlightBold + highlightColouredAfter + highlightHighlighted + highlightCustomTextAfter;
    let highlightPrepend = "";
    if (highlightBullet != "" || highlightBlockquote != "") {
      highlightPrepend = "\n" + highlightBullet + highlightBlockquote + highlightCustomTextBefore;
    }
    const commentItalic = isCommentItalic ? "*" : "";
    const commentBold = isCommentBold ? "**" : "";
    const commentHighlighted = isCommentHighlighted == true && isCommentColoured == false ? "==" : "";
    const commentBullet = isCommentBullet ? "- " : "";
    const commentBlockquote = isCommentBlockquote ? "> " : "";
    const commentQuoteOpen = isCommentQuote ? "\u201C" : "";
    const commentQuoteClose = isCommentQuote ? "\u201D" : "";
    let commentColouredBefore = "";
    let commentColouredAfter = "";
    if (isCommentColoured == true) {
      commentColouredBefore = '<mark style="background: SELECTED_COLOUR">';
      commentColouredAfter = "</mark>";
    }
    const commentFormatBefore = commentHighlighted + commentColouredBefore + commentBold + commentItalic + commentQuoteOpen;
    const commentFormatAfter = commentQuoteClose + commentItalic + commentBold + commentColouredAfter + commentHighlighted + commentCustomTextAfter;
    let commentPrepend = "";
    if (commentBullet != "" || commentBlockquote != "") {
      commentPrepend = "\n" + commentBullet + commentBlockquote + commentCustomTextBefore;
    }
    const [
      tagHash,
      tagItalic,
      tagBold,
      tagHighlighted,
      tagBullet,
      tagBlockquote,
      tagQuoteOpen,
      tagQuoteClose
    ] = [
      isTagHash ? "#" : "",
      isTagItalic ? "*" : "",
      isTagBold ? "**" : "",
      isTagHighlighted == true && isTagColoured == false ? "==" : "",
      isTagBullet ? "- " : "",
      isTagBlockquote ? "> " : "",
      isTagQuote ? "\u201C" : "",
      isTagQuote ? "\u201D" : ""
    ];
    let tagColouredBefore = "";
    let tagColouredAfter = "";
    if (isTagColoured == true) {
      tagColouredBefore = '<mark style="background: SELECTED_COLOUR">';
      tagColouredAfter = "</mark>";
    }
    const tagFormatBefore = tagHash + tagHighlighted + tagColouredBefore + tagBold + tagItalic + tagQuoteOpen;
    const tagFormatAfter = tagQuoteClose + tagItalic + tagBold + tagColouredAfter + tagHighlighted + tagCustomTextAfter;
    let tagPrepend = "";
    if (tagBullet != "" || tagBlockquote != "") {
      tagPrepend = "\n" + tagBullet + tagBlockquote + tagCustomTextBefore;
    } else {
      tagPrepend = tagBullet + tagBlockquote + tagCustomTextBefore;
    }
    return {
      highlightFormatBefore,
      highlightFormatAfter,
      highlightPrepend,
      commentFormatBefore,
      commentFormatAfter,
      commentPrepend,
      tagFormatBefore,
      tagFormatAfter,
      tagPrepend
    };
  }
  parseMetadata(selectedEntry, templateOriginal) {
    const template = templateOriginal;
    let note = template;
    note = createCreatorList(
      selectedEntry.creators,
      "author",
      note,
      this.settings.multipleFieldsDivider,
      this.settings.nameFormat
    );
    note = createCreatorList(
      selectedEntry.creators,
      "editor",
      note,
      this.settings.multipleFieldsDivider,
      this.settings.nameFormat
    );
    note = createCreatorAllList(
      selectedEntry.creators,
      note,
      this.settings.multipleFieldsDivider,
      this.settings.nameFormat
    );
    if (Object.prototype.hasOwnProperty.call(selectedEntry, "select")) {
      selectedEntry.localLibrary = "[Zotero](" + selectedEntry.select + ")";
      selectedEntry.localLibraryLink = selectedEntry.select;
    }
    selectedEntry.citeKey = selectedEntry.citationKey;
    if (selectedEntry.itemType == "journalArticle") {
      selectedEntry.itemType = "Journal Article";
    }
    if (selectedEntry.itemType == "report") {
      selectedEntry.itemType = "Report";
    }
    if (selectedEntry.itemType == "bookSection") {
      selectedEntry.itemType = "Book Section";
    }
    if (selectedEntry.itemType == "newspaperArticle") {
      selectedEntry.itemType = "Newspaper Article";
    }
    if (selectedEntry.itemType == "book") {
      selectedEntry.itemType = "Book";
    }
    selectedEntry.itemType = selectedEntry.itemType.charAt(0).toUpperCase() + selectedEntry.itemType.slice(1);
    selectedEntry.citationInLine = createAuthorKey(selectedEntry.creators) + " (" + selectedEntry.year + ")";
    selectedEntry.citationInLine = selectedEntry.citationInLine.replace("()", "");
    selectedEntry.citationInLineInitials = createAuthorKeyInitials(selectedEntry.creators) + " (" + selectedEntry.year + ")";
    selectedEntry.citationInLineInitials = selectedEntry.citationInLineInitials.replace("()", "");
    selectedEntry.citationInLineFullName = createAuthorKeyFullName(selectedEntry.creators) + " (" + selectedEntry.year + ")";
    selectedEntry.citationInLineFullName = selectedEntry.citationInLineFullName.replace("()", "");
    if (selectedEntry.itemType == "Journal Article") {
      selectedEntry.citationShort = selectedEntry.citationInLine + " '" + selectedEntry.title + "'";
      selectedEntry.citationFull = selectedEntry.citationShort + ", *" + selectedEntry.publicationTitle + "*, " + selectedEntry.volume + "(" + selectedEntry.issue + "), pp. " + selectedEntry.pages + ".";
      selectedEntry.citationFull = selectedEntry.citationFull.replace("() ", "");
      selectedEntry.citationShort = selectedEntry.citationShort.replace("** ", "");
      selectedEntry.citationFull = selectedEntry.citationFull.replace("** ", "");
      selectedEntry.citationFull = selectedEntry.citationFull.replace("pp. ", "");
    }
    const templateEntry = {
      ...attachmentTemplateFields(selectedEntry),
      citekey: selectedEntry.citationKey,
      citationkey: selectedEntry.citationKey
    };
    note = replaceAllTemplates(Object.keys(templateEntry), note, templateEntry);
    note = note.replace(/```/g, "HEREISAPLACEHOLDERFORBACKTICK");
    note = note.replace(/`/g, "'");
    note = note.replace(/HEREISAPLACEHOLDERFORBACKTICK/g, "```");
    note = note.replace(
      "```ad-quote\ntitle: Abstract\n```\n",
      ""
    );
    note = note.replace(
      "```ad-abstract\ntitle: Files and Links\n```\n",
      ""
    );
    note = note.replace(
      "```ad-note\ntitle: Tags and Collections\n```",
      ""
    );
    return note;
  }
  // FUNCTION TO PARSE ANNOTATION
  parseAnnotationLinesintoElementsZotfile(note) {
    const lines = note.split(/<p>/gm);
    const noteElements = [];
    for (let indexLines = 0; indexLines < lines.length; indexLines++) {
      const selectedLineOriginal = lines[indexLines];
      const selectedLine = selectedLineOriginal.replace(
        /<\/?[^>]+(>|$)/g,
        ""
      );
      if (selectedLine === "") {
        continue;
      }
      const lineElements = createAnnotationElements({
        highlightText: "",
        highlightColour: "",
        annotationType: "",
        citeKey: "",
        commentText: "",
        rowOriginal: selectedLine,
        rowEdited: selectedLine,
        indexNote: void 0,
        foundOld: void 0,
        positionOld: void 0,
        extractionSource: "zotfile",
        colourTextAfter: "",
        colourTextBefore: "",
        // added missing properties
        imagePath: "",
        pagePDF: 0,
        pageLabel: 0,
        attachmentURI: "",
        zoteroBackLink: "",
        annotationKey: ""
      });
      lineElements.citeKey = String(selectedLine.match(/\(([^)]+)\)+$/g));
      if (lineElements.citeKey == `null`) {
        lineElements.citeKey = String(selectedLine.match(/\(([^D+]+) \d+\S+\)/g));
      }
      const posCiteKeyBegins = selectedLine.indexOf(lineElements.citeKey);
      let extractedText = "";
      if (posCiteKeyBegins !== -1) {
        extractedText = selectedLine.substring(0, posCiteKeyBegins - 1).trim();
        ["\u201C", '"', "`", "'"].forEach(
          (quote) => extractedText = removeQuoteFromStart(
            quote,
            extractedText
          )
        );
        ["\u201D", '"', "`", "'"].forEach(
          (quote) => extractedText = removeQuoteFromEnd(
            quote,
            extractedText
          )
        );
      }
      if (extractedText.startsWith("(Yellow) - ")) {
        lineElements.highlightColour = "yellow";
        extractedText = extractedText.replace("(Yellow) - ", "");
      }
      if (extractedText.startsWith("(Black) - ")) {
        lineElements.highlightColour = "black";
        extractedText = extractedText.replace("(Black) - ", "");
      }
      if (extractedText.startsWith("(White) - ")) {
        lineElements.highlightColour = "white";
        extractedText = extractedText.replace("(White) - ", "");
      }
      if (extractedText.startsWith("(Gray) - ")) {
        lineElements.highlightColour = "gray";
        extractedText = extractedText.replace("(Gray) - ", "");
      }
      if (extractedText.startsWith("(Red) - ")) {
        lineElements.highlightColour = "red";
        extractedText = extractedText.replace("(Red) - ", "");
      }
      if (extractedText.startsWith("(Orange) - ")) {
        lineElements.highlightColour = "orange";
        extractedText = extractedText.replace("(Orange) - ", "");
      }
      if (extractedText.startsWith("(Green) - ")) {
        lineElements.highlightColour = "green";
        extractedText = extractedText.replace("(Green) - ", "");
      }
      if (extractedText.startsWith("(Cyan) - ")) {
        lineElements.highlightColour = "cyan";
        extractedText = extractedText.replace("(Cyan) - ", "");
      }
      if (extractedText.startsWith("(Blue) - ")) {
        lineElements.highlightColour = "blue";
        extractedText = extractedText.replace("(Blue) - ", "");
      }
      if (extractedText.startsWith("(Magenta) - ")) {
        lineElements.highlightColour = "magenta";
        extractedText = extractedText.replace("(Magenta) - ", "");
      }
      lineElements.zoteroBackLink = "";
      if (/zotero:\/\/open-pdf\/library\/items\/\S+page=\d+/g.test(
        selectedLineOriginal
      )) {
        const zoteroBackLink = String(
          selectedLineOriginal.match(
            /zotero:\/\/open-pdf\/library\/items\/\S+page=\d+/g
          )
        );
        lineElements.zoteroBackLink = zoteroBackLink;
      }
      if (/(\d+)(?!.*\d)/g.test(selectedLineOriginal)) {
        const pageLabel = String(
          selectedLineOriginal.match(/(\d+)(?!.*\d)/g)
        );
        if (pageLabel == null) {
          lineElements.pageLabel = null;
        } else {
          lineElements.pageLabel = Number(pageLabel);
        }
      }
      const annotationCommentAll = "";
      if (lineElements.citeKey.includes("(note on p.")) {
        lineElements.commentText = extractedText;
        lineElements.citeKey = "";
      } else {
        lineElements.highlightText = extractedText;
      }
      let firstBlank = -1;
      let annotationCommentFirstWord = "";
      if (lineElements.commentText.length > 0) {
        firstBlank = lineElements.commentText.indexOf(" ");
        if (firstBlank === -1) {
          firstBlank = lineElements.commentText.length;
        }
        annotationCommentFirstWord = lineElements.commentText.substring(
          0,
          firstBlank
        );
      }
      lineElements.annotationType = this.getAnnotationType(
        annotationCommentFirstWord,
        lineElements.commentText
      );
      if (firstBlank == -1) {
        firstBlank = annotationCommentAll.length;
      }
      lineElements.commentText = lineElements.annotationType === "noKey" ? lineElements.commentText : lineElements.commentText.substring(
        firstBlank,
        lineElements.commentText.length
      ).trim();
      if (noteElements.length > 1) {
        if (lineElements.annotationType != "noKey" && noteElements[noteElements.length - 1].annotationType === "noKey" && noteElements[noteElements.length - 1].commentText === "") {
          noteElements[noteElements.length - 1].annotationType = lineElements.annotationType;
          noteElements[noteElements.length - 1].commentText = lineElements.commentText;
          continue;
        }
      }
      noteElements.push(lineElements);
    }
    return noteElements;
  }
  parseAnnotationLinesintoElementsUserNote(note) {
    const turndownService = new turndown_browser_es_default();
    note = turndownService.turndown(note);
    note = note.replace(/`/g, "'").replace(/, p. p. /g, ", p. ").trim();
    const lines = note.split(/<\/h1>|\n\n|<\/p>/gm);
    const noteElements = [];
    const lengthLines = Object.keys(lines).length;
    for (let indexLines = 0; indexLines < lengthLines; indexLines++) {
      const selectedLineOriginal = decodeLegacyEscapes(lines[indexLines]);
      let selectedLine = replaceTemplate(selectedLineOriginal, "`", "'");
      selectedLine = replaceTemplate(selectedLine, "&amp;", "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
      const lineElements = createAnnotationElements({
        highlightText: "",
        highlightColour: "",
        annotationType: "",
        citeKey: "",
        commentText: "",
        rowOriginal: selectedLine,
        rowEdited: selectedLine,
        indexNote: void 0,
        foundOld: void 0,
        positionOld: void 0,
        extractionSource: "UserNote",
        colourTextBefore: "",
        colourTextAfter: "",
        imagePath: "",
        pagePDF: 0,
        pageLabel: 0,
        attachmentURI: "",
        zoteroBackLink: "",
        annotationKey: ""
      });
      lineElements.rowEdited = selectedLine;
      noteElements.push(lineElements);
    }
    return noteElements;
  }
  parseAnnotationLinesintoElementsZotero(note) {
    note = note.replace(/`/g, "'").replace(/, p. p. /g, ", p. ").trim();
    const lines = note.split(/<\/h1>|<\/p>|<h1>/gm);
    const noteElements = [];
    const lengthLines = Object.keys(lines).length;
    for (let indexLines = 1; indexLines < lengthLines; indexLines++) {
      const selectedLineOriginal = decodeLegacyEscapes(lines[indexLines]);
      let selectedLine = String(
        selectedLineOriginal.replace(/<\/?[^>]+(>|$)/g, "")
      );
      selectedLine = replaceTemplate(selectedLine, "`", "'");
      selectedLine = replaceTemplate(selectedLine, "&amp;", "&");
      const lineElements = createAnnotationElements({
        highlightText: "",
        highlightColour: "",
        annotationType: "",
        citeKey: "",
        commentText: "",
        inlineTagsText: "",
        inlineTagsArray: [],
        rowOriginal: selectedLine,
        rowEdited: selectedLine,
        indexNote: void 0,
        foundOld: void 0,
        positionOld: void 0,
        extractionSource: "zotero",
        colourTextBefore: "",
        colourTextAfter: "",
        imagePath: "",
        pagePDF: void 0,
        pageLabel: void 0,
        zoteroBackLink: "",
        attachmentURI: "",
        annotationKey: ""
      });
      lineElements.extractionSource = "zotero";
      if (/data-attachment-key=/gm.test(selectedLineOriginal)) {
        lineElements.annotationType = "typeImage";
        lineElements.imagePath = String(
          selectedLineOriginal.match(/key="([^"]*)"/g)[0]
        ).replaceAll('"', "").replace("key=", "");
      }
      if (/"color":"#......"/gm.test(selectedLineOriginal)) {
        let highlightColour = String(
          selectedLineOriginal.match(/"color":"#......"/gm)
        );
        if (highlightColour == null) {
          highlightColour = "";
        }
        highlightColour = highlightColour.replace('color":', "");
        highlightColour = highlightColour.replace('"', "");
        lineElements.highlightColour = highlightColour;
      }
      if (/"pageIndex":\d+/gm.test(selectedLineOriginal)) {
        let pagePDF = String(
          selectedLineOriginal.match(/"pageIndex":\d+/gm)
        );
        if (pagePDF == null) {
          lineElements.pagePDF = null;
        } else {
          pagePDF = pagePDF.replace('"pageIndex":', "");
          lineElements.pagePDF = Number(pagePDF) + 1;
        }
      }
      if (/"pageLabel":"\d+/g.test(selectedLineOriginal)) {
        let pageLabel = String(
          selectedLineOriginal.match(/"pageLabel":"\d+/g)
        );
        if (pageLabel == null) {
          lineElements.pageLabel = null;
        } else {
          pageLabel = pageLabel.replace('"pageLabel":"', "");
          lineElements.pageLabel = Number(pageLabel);
        }
      }
      if (/attachmentURI":"http:\/\/zotero\.org\/users\/\d+\/items\/\w+/gm.test(
        selectedLineOriginal
      )) {
        let attachmentURI = String(
          selectedLineOriginal.match(
            /attachmentURI":"http:\/\/zotero\.org\/users\/\d+\/items\/\w+/gm
          )
        );
        if (attachmentURI === null) {
          lineElements.attachmentURI = null;
        } else {
          attachmentURI = attachmentURI.replace(
            /attachmentURI":"http:\/\/zotero\.org\/users\/\d+\/items\//gm,
            ""
          );
          lineElements.attachmentURI = attachmentURI;
        }
      }
      if (/"attachmentURI":"http:\/\/zotero.org\/users\/local\/[a-zA-Z0-9]*\/items\/[a-zA-Z0-9]*/gm.test(
        selectedLineOriginal
      )) {
        let attachmentURI = String(
          selectedLineOriginal.match(
            /"attachmentURI":"http:\/\/zotero.org\/users\/local\/[a-zA-Z0-9]*\/items\/[a-zA-Z0-9]*/gm
          )
        );
        if (attachmentURI === null) {
          lineElements.attachmentURI = null;
        } else {
          attachmentURI = attachmentURI.replace(
            /"attachmentURI":"http:\/\/zotero.org\/users\/local\/[a-zA-Z0-9]*\/items\//gm,
            ""
          );
          lineElements.attachmentURI = attachmentURI;
        }
      }
      if (/"uris":\["http:\/\/zotero\.org\/users\/\d+\/items\/\w+/gm.test(
        selectedLineOriginal
      ) && lineElements.attachmentURI == "") {
        let attachmentURI = String(
          selectedLineOriginal.match(
            /"uris":\["http:\/\/zotero\.org\/users\/\d+\/items\/\w+/g
          )
        );
        if (attachmentURI === null) {
          lineElements.attachmentURI = null;
        } else {
          attachmentURI = attachmentURI.replace(
            /"uris":\["http:\/\/zotero\.org\/users\/\d+\/items\//g,
            ""
          );
          lineElements.attachmentURI = attachmentURI;
        }
      }
      if (/"annotationKey":"[a-zA-Z0-9]+/gm.test(selectedLineOriginal)) {
        let annotationKey = String(selectedLineOriginal.match(/"annotationKey":"[a-zA-Z0-9]+/gm));
        if (annotationKey === null) {
          lineElements.annotationKey = null;
        } else {
          annotationKey = annotationKey.replace(/"annotationKey":"/gm, "");
          lineElements.annotationKey = annotationKey;
        }
      }
      if (lineElements.attachmentURI !== null && lineElements.pagePDF !== null && lineElements.annotationKey !== null) {
        lineElements.zoteroBackLink = "zotero://open-pdf/library/items/" + lineElements.attachmentURI + "?page=" + lineElements.pagePDF + "&annotation=" + lineElements.annotationKey;
      }
      if (/\(<span class="citation-item">.*<\/span>\)<\/span>/gm.test(
        selectedLineOriginal
      )) {
        lineElements.citeKey = String(
          selectedLineOriginal.match(
            /\(<span class="citation-item">.*<\/span>\)<\/span>/gm
          )
        );
        lineElements.citeKey = lineElements.citeKey.replace(
          '(<span class="citation-item">',
          ""
        );
        lineElements.citeKey = lineElements.citeKey.replace(
          "</span>)</span>",
          ""
        );
        lineElements.citeKey = "(" + lineElements.citeKey + ")";
      }
      const beginningCiteKey = selectedLine.indexOf(lineElements.citeKey);
      const endCiteKey = selectedLine.indexOf(lineElements.citeKey) + lineElements.citeKey.length;
      if (endCiteKey !== 0) {
        lineElements.highlightText = selectedLine.substring(0, beginningCiteKey - 1).trim();
        lineElements.highlightText = lineElements.highlightText.replace(/(\p{Unified_Ideograph})\s+(?=\p{Unified_Ideograph})/ug, "$1");
        ["\u201C", '"', "`", "'"].forEach(
          (quote) => lineElements.highlightText = removeQuoteFromStart(
            quote,
            lineElements.highlightText
          )
        );
        ["\u201D", '"', "`", "'"].forEach(
          (quote) => lineElements.highlightText = removeQuoteFromEnd(
            quote,
            lineElements.highlightText
          )
        );
      }
      if (endCiteKey > 0) {
        const annotationCommentAll = selectedLine.substring(endCiteKey + 1).trim();
        let firstBlank = annotationCommentAll.indexOf(" ");
        const annotationCommentFirstWord = annotationCommentAll.substring(0, firstBlank);
        if (lineElements.annotationType !== "typeImage") {
          lineElements.annotationType = this.getAnnotationType(
            annotationCommentFirstWord,
            annotationCommentAll
          );
        }
        lineElements.commentText = "";
        if (firstBlank == -1) {
          firstBlank = annotationCommentAll.length;
        }
        lineElements.commentText = lineElements.annotationType === "noKey" || lineElements.annotationType === "typeImage" ? annotationCommentAll : annotationCommentAll.substring(
          firstBlank,
          annotationCommentAll.length
        ).trim();
        if (lineElements.commentText.includes(this.settings.TagBeginningConfig)) {
          if (this.settings.TagEndConfig.length == 0) {
            lineElements.inlineTagsText = lineElements.commentText.slice(
              lineElements.commentText.indexOf(this.settings.TagBeginningConfig),
              lineElements.commentText.length
            );
          } else {
            lineElements.inlineTagsText = lineElements.commentText.slice(
              lineElements.commentText.indexOf(this.settings.TagBeginningConfig),
              lineElements.commentText.lastIndexOf(this.settings.TagEndConfig)
            );
          }
          lineElements.commentText = lineElements.commentText.replace(lineElements.inlineTagsText, "").trim();
        }
        if (typeof lineElements.inlineTagsText !== `undefined`) {
          lineElements.inlineTagsText = lineElements.inlineTagsText.replace(this.settings.TagBeginningConfig, "");
          if (this.settings.TagEndConfig.length != 0) {
            lineElements.inlineTagsText = lineElements.inlineTagsText.replace(this.settings.TagEndConfig, "");
          }
          lineElements.inlineTagsArray = lineElements.inlineTagsText.split(this.settings.TagDividerConfig);
          if (lineElements.annotationType !== "typeImage") {
            for (let indexTag = 0; indexTag < lineElements.inlineTagsArray.length; indexTag++) {
              const tempAnnotationType = this.getAnnotationType(
                lineElements.inlineTagsArray[indexTag],
                annotationCommentAll
              );
              if (tempAnnotationType != "noKey") {
                lineElements.annotationType = tempAnnotationType;
                lineElements.inlineTagsArray.splice(indexTag, 1);
                break;
              }
            }
          }
        }
      } else {
        lineElements.rowEdited = selectedLine;
      }
      noteElements.push(lineElements);
    }
    return noteElements;
  }
  formatColourHighlight(lineElements) {
    if (lineElements.annotationType === "typeImage") {
      return lineElements;
    }
    if (lineElements.highlightColour.includes("#ffd400")) {
      lineElements.highlightColour = "yellow";
    } else if (lineElements.highlightColour.includes("#ff6666")) {
      lineElements.highlightColour = "red";
    } else if (lineElements.highlightColour.includes("#5fb236")) {
      lineElements.highlightColour = "green";
    } else if (lineElements.highlightColour.includes("#2ea8e5")) {
      lineElements.highlightColour = "blue";
    } else if (lineElements.highlightColour.includes("#a28ae5")) {
      lineElements.highlightColour = "purple";
    } else if (lineElements.highlightColour.includes(this.settings.colourCustomHexValue)) {
      lineElements.highlightColour = "customHex";
    } else {
      const HexRegex = new RegExp(/#([a-fA-F0-9]{6})/g);
      if (HexRegex.test(lineElements.highlightColour)) {
        const colorClassifier = new import_color_classifier.default(import_color_classifier.Palette.RAINBOW, import_color_classifier.AlgorithmTypes.HSV);
        lineElements.highlightColour = colorClassifier.classify(String(lineElements.highlightColour.match(HexRegex)), "hex");
      }
      if (["##000000", "#000000"].some((colorStr) => lineElements.highlightColour.includes(colorStr))) {
        lineElements.highlightColour = "black";
      } else if (["##FFFFFF", "#ffffff"].some((colorStr) => lineElements.highlightColour.includes(colorStr))) {
        lineElements.highlightColour = "white";
      } else if (["##808080", "#808080"].some((colorStr) => lineElements.highlightColour.includes(colorStr))) {
        lineElements.highlightColour = "gray";
      } else if (["##FF0000", "#ff0000"].some((colorStr) => lineElements.highlightColour.includes(colorStr))) {
        lineElements.highlightColour = "red";
      } else if (["##FFA500", "#ffa500"].some((colorStr) => lineElements.highlightColour.includes(colorStr))) {
        lineElements.highlightColour = "orange";
      } else if (["##FFFF00", "#ffff00"].some((colorStr) => lineElements.highlightColour.includes(colorStr))) {
        lineElements.highlightColour = "yellow";
      } else if (["##00FF00", "#008000", "#00ff00"].some((colorStr) => lineElements.highlightColour.includes(colorStr))) {
        lineElements.highlightColour = "green";
      } else if (["##00FFFF", "#00ffff"].some((colorStr) => lineElements.highlightColour.includes(colorStr))) {
        lineElements.highlightColour = "cyan";
      } else if (["##0000FF", "#0000ff"].some((colorStr) => lineElements.highlightColour.includes(colorStr))) {
        lineElements.highlightColour = "blue";
      } else if (["##FF00FF", "#800080", "#ff00ff"].some((colorStr) => lineElements.highlightColour.includes(colorStr))) {
        lineElements.highlightColour = "magenta";
      }
    }
    let colourTransformation = "";
    if (lineElements.highlightColour == "yellow") {
      colourTransformation = this.settings.colourYellowText;
    } else if (lineElements.highlightColour == "red") {
      colourTransformation = this.settings.colourRedText;
    } else if (lineElements.highlightColour == "green") {
      colourTransformation = this.settings.colourGreenText;
    } else if (lineElements.highlightColour == "blue") {
      colourTransformation = this.settings.colourBlueText;
    } else if (lineElements.highlightColour == "purple") {
      colourTransformation = this.settings.colourPurpleText;
    } else if (lineElements.highlightColour == "black") {
      colourTransformation = this.settings.colourBlackText;
    } else if (lineElements.highlightColour == "white") {
      colourTransformation = this.settings.colourWhiteText;
    } else if (lineElements.highlightColour == "gray") {
      colourTransformation = this.settings.colourGrayText;
    } else if (lineElements.highlightColour == "orange") {
      colourTransformation = this.settings.colourOrangeText;
    } else if (lineElements.highlightColour == "cyan") {
      colourTransformation = this.settings.colourCyanText;
    } else if (lineElements.highlightColour == "magenta") {
      colourTransformation = this.settings.colourMagentaText;
    } else if (lineElements.highlightColour == "customHex") {
      colourTransformation = this.settings.colourCustomHexText;
    }
    if (lineElements.annotationType == "noKey") {
      if (colourTransformation.toLowerCase() === "h1") {
        lineElements.annotationType = "typeH1";
      } else if (colourTransformation.toLowerCase() === "h2") {
        lineElements.annotationType = "typeH2";
      } else if (colourTransformation.toLowerCase() === "h3") {
        lineElements.annotationType = "typeH3";
      } else if (colourTransformation.toLowerCase() === "h4") {
        lineElements.annotationType = "typeH4";
      } else if (colourTransformation.toLowerCase() === "h5") {
        lineElements.annotationType = "typeH5";
      } else if (colourTransformation.toLowerCase() === "h6") {
        lineElements.annotationType = "typeH6";
      } else if (colourTransformation.toLowerCase() === "addtoabove") {
        lineElements.annotationType = "typeMergeAbove";
      } else if (colourTransformation.toLowerCase() === "keyword") {
        lineElements.annotationType = "typeKeyword";
      } else if (colourTransformation.toLowerCase() === "todo") {
        lineElements.annotationType = "typeTask";
      } else if (colourTransformation.toLowerCase() === "task") {
        lineElements.annotationType = "typeTask";
      }
    }
    const arr = ["{{highlight}}", "{{comment}}", "{{tag}}"];
    const containsHighlightCommentTag = arr.some((element) => {
      if (colourTransformation.includes(element)) {
        return true;
      }
      return false;
    });
    if (containsHighlightCommentTag == true) {
      lineElements.colourTemplate = colourTransformation;
    } else {
      lineElements.colourTemplate = this.settings.highlightExportTemplate;
    }
    if (colourTransformation.includes("{{highlight}}")) {
      lineElements.colourTextBefore = String(
        colourTransformation.match(/.+?(?={{highlight}})/)
      );
      if (lineElements.colourTextBefore == "null") {
        lineElements.colourTextBefore = "";
      }
      lineElements.colourTextAfter = String(
        colourTransformation.slice(colourTransformation.indexOf("{{highlight}}") + "{{highlight}}".length)
      );
      if (lineElements.colourTextAfter == "null") {
        lineElements.colourTextAfter = "";
      }
    }
    return lineElements;
  }
  async formatNoteElements(noteElements, citeKey) {
    const { isDoubleSpaced } = this.settings;
    const {
      commentFormatAfter,
      commentFormatBefore,
      commentPrepend,
      highlightFormatAfter,
      highlightFormatBefore,
      highlightPrepend,
      tagFormatBefore,
      tagFormatAfter,
      tagPrepend
    } = this.createFormatting();
    const indexRowsToBeRemoved = [];
    const noteElementsArray = [];
    const keywordArray = [];
    const rowEditedArray = [];
    const highlightsYellow = [];
    const highlightsRed = [];
    const highlightsGreen = [];
    const highlightsPurple = [];
    const highlightsBlack = [];
    const highlightsWhite = [];
    const highlightsGray = [];
    const highlightsCyan = [];
    const highlightsOrange = [];
    const highlightsBlue = [];
    const highlightsMagenta = [];
    const highlightsCustomHex = [];
    const imagesArray = [];
    noteElements = noteElements.filter((x) => x !== void 0);
    for (let i = 0; i < noteElements.length; i++) {
      let lineElements = noteElements[i];
      lineElements = this.formatColourHighlight(lineElements);
      if (lineElements.extractionSource === "zotero" || lineElements.extractionSource === "zotfile") {
        if (this.settings.highlightCitationsFormat === "Only page number" && lineElements.pageLabel !== void 0) {
          lineElements.citeKey = "(p. " + lineElements.pageLabel + ")";
        } else if (this.settings.highlightCitationsFormat === "Pandoc" && lineElements.pageLabel !== void 0) {
          lineElements.citeKey = "[@" + citeKey + ", p. " + lineElements.pageLabel + "]";
        } else if (this.settings.highlightCitationsFormat === "Pandoc" && lineElements.pageLabel === void 0) {
          lineElements.citeKey = "[@" + citeKey + "]";
        } else if (this.settings.highlightCitationsFormat === "Empty" && lineElements.pageLabel !== void 0) {
          lineElements.citeKey = " ";
        }
      }
      if (this.settings.highlightCitationsLink === true && lineElements.zoteroBackLink.length > 0) {
        if (this.settings.highlightCitationsFormat !== "Pandoc") {
          lineElements.citeKey = "[" + lineElements.citeKey + "](" + lineElements.zoteroBackLink + ")";
          lineElements.zoteroBackLink = "[ ](" + lineElements.zoteroBackLink + ")";
        } else {
          lineElements.citeKey = lineElements.citeKey + " [](" + lineElements.zoteroBackLink + ")";
          lineElements.zoteroBackLink = "[ ](" + lineElements.zoteroBackLink + ")";
        }
      } else {
        lineElements.zoteroBackLink = "";
      }
      let colourTextBefore = lineElements.colourTextBefore;
      if (colourTextBefore == void 0) {
        colourTextBefore = "";
      }
      let colourTextAfter = lineElements.colourTextAfter;
      if (colourTextAfter == void 0) {
        colourTextAfter = "";
      }
      if (lineElements.highlightText === "Extracted Annotations") {
        lineElements.annotationType = "typeExtractedHeading";
      }
      const highlightFormatBeforeColoured = highlightFormatBefore.replace("SELECTED_COLOUR", lineElements.highlightColour + ";");
      const commentFormatBeforeColoured = commentFormatBefore.replace("SELECTED_COLOUR", lineElements.highlightColour + ";");
      const tagFormatBeforeColoured = tagFormatBefore.replace("SELECTED_COLOUR", lineElements.highlightColour + ";");
      if (lineElements.annotationType === "typeExtractedHeading") {
        lineElements.rowEdited = "**" + lineElements.rowOriginal.toUpperCase() + "**";
      }
      if (lineElements.highlightText != "") {
        lineElements.highlightFormatted = highlightPrepend + highlightFormatBeforeColoured + lineElements.highlightText + highlightFormatAfter + " " + lineElements.citeKey + " ";
        lineElements.highlightFormattedNoPrepend = highlightFormatBeforeColoured + lineElements.highlightText + highlightFormatAfter + " " + lineElements.citeKey + " ";
      } else {
        lineElements.highlightFormatted = "";
        lineElements.highlightFormattedNoPrepend = "";
      }
      if (lineElements.commentText != "" && lineElements.highlightText != "") {
        lineElements.commentFormatted = commentPrepend + commentFormatBeforeColoured + lineElements.commentText + commentFormatAfter + " ";
        lineElements.commentFormattedNoPrepend = commentFormatBeforeColoured + lineElements.commentText + commentFormatAfter + " ";
      } else if (lineElements.commentText != "" && lineElements.highlightText == "") {
        lineElements.commentFormatted = commentPrepend + commentFormatBeforeColoured + lineElements.commentText + commentFormatAfter + " " + lineElements.zoteroBackLink + " ";
        lineElements.commentFormattedNoPrepend = commentFormatBeforeColoured + lineElements.commentText + commentFormatAfter + " " + lineElements.zoteroBackLink + " ";
      } else {
        lineElements.commentFormatted = "";
        lineElements.commentFormattedNoPrepend = "";
      }
      if (typeof lineElements.inlineTagsArray == "undefined") {
        lineElements.inlineTagsArray = [];
      }
      if (this.settings.isTagHash == true) {
        for (let index = 0; index < lineElements.inlineTagsArray.length; index++) {
          lineElements.inlineTagsArray[index] = lineElements.inlineTagsArray[index].replace(/ /g, "");
        }
      }
      const TempTag = lineElements.inlineTagsArray.map((i2) => tagPrepend + tagFormatBeforeColoured + i2 + tagFormatAfter);
      for (let index = 0; index < TempTag.length; index++) {
        TempTag[index] = TempTag[index].replace("##", "#");
      }
      const TempTagNoPrepend = lineElements.inlineTagsArray.map((i2) => tagFormatBeforeColoured + i2 + tagFormatAfter);
      for (let index = 0; index < TempTagNoPrepend.length; index++) {
        TempTagNoPrepend[index] = TempTagNoPrepend[index].replace("##", "#");
      }
      const allAreEmpty = (arr) => arr.every((element) => element === "");
      if (allAreEmpty(lineElements.inlineTagsArray) == false) {
        lineElements.inlineTagsFormatted = TempTag.join(" ");
        lineElements.inlineTagsFormattedNoPrepend = TempTagNoPrepend.join(" ");
      } else {
        lineElements.inlineTagsFormatted = "";
        lineElements.inlineTagsFormattedNoPrepend = "";
      }
      if (typeof lineElements.colourTemplate == "undefined") {
        lineElements.colourTemplate = this.settings.highlightExportTemplate;
      }
      if (lineElements.colourTemplate.length == 0) {
        lineElements.colourTemplate = "";
      }
      lineElements.colourTemplateFormatted = lineElements.colourTemplate.replace("{{highlight}}", lineElements.highlightFormatted);
      lineElements.colourTemplateFormatted = lineElements.colourTemplateFormatted.replace("{{comment}}", lineElements.commentFormatted);
      lineElements.colourTemplateFormatted = lineElements.colourTemplateFormatted.replace("{{tag}}", lineElements.inlineTagsFormatted);
      lineElements.colourTemplateFormatted = lineElements.colourTemplateFormatted.replace(/^\s+/g, "");
      lineElements.colourTemplateNoPrepend = lineElements.colourTemplate.replace("{{highlight}}", lineElements.highlightFormattedNoPrepend);
      lineElements.colourTemplateNoPrepend = lineElements.colourTemplateNoPrepend.replace("{{comment}}", lineElements.commentFormattedNoPrepend);
      lineElements.colourTemplateNoPrepend = lineElements.colourTemplateNoPrepend.replace("{{tag}}", lineElements.inlineTagsFormattedNoPrepend);
      lineElements.colourTemplateNoPrepend = lineElements.colourTemplateNoPrepend.replace(/^\s+/g, "");
      if (lineElements.annotationType === "noKey") {
        lineElements.rowEdited = lineElements.colourTemplateFormatted;
      }
      if (lineElements.annotationType === "typeImage") {
        lineElements.rowEdited = "";
        let pathImageOld = "";
        let pathImageNew = "";
        if (this.settings.imagesImport) {
          const sourceFolder = this.settings.zoteroStoragePathManual || this.pathZoteroStorage;
          if (!/^[A-Za-z0-9]+$/.test(lineElements.imagePath)) throw new Error("Invalid Zotero image key");
          pathImageOld = sourceFolder.replace(/[\\/]$/, "") + "/" + lineElements.imagePath + "/image.png";
          pathImageNew = vaultRelativePath(`${this.settings.imagesPath}/${citeKey}_${lineElements.imagePath}.png`);
          if (this.settings.imagesCopy) {
            if (await copyExternalImage(this.app, pathImageOld, pathImageNew))
              lineElements.rowEdited = `![[${citeKey}_${lineElements.imagePath}.png]] ${lineElements.citeKey}`;
          } else {
            lineElements.rowEdited = "![](file://" + encodeURI(pathImageOld) + ")" + lineElements.zoteroBackLink;
          }
        }
        if (lineElements.commentText.length > 0) {
          if (this.settings.imagesCommentPosition == "Below the image") {
            lineElements.rowEdited = lineElements.rowEdited + "\n\n" + lineElements.commentFormatted + lineElements.inlineTagsFormatted;
          } else {
            lineElements.rowEdited = lineElements.commentFormatted + lineElements.inlineTagsFormatted + "\n\n" + lineElements.rowEdited;
          }
        }
      }
      if (lineElements.annotationType === "typeMergeAbove") {
        noteElements[i].rowEdited = noteElements[i - 1].rowEdited.replace(/\[.*\)/, "").replace(/\s+$/g, "") + " " + lineElements.highlightFormattedNoPrepend.replace(/^\s+/g, "") + lineElements.commentFormatted + lineElements.inlineTagsFormatted;
        indexRowsToBeRemoved.push(i - 1);
      }
      if (this.settings.commentPrependDefault === true && lineElements.highlightText !== "" && lineElements.commentText !== "") {
        lineElements.annotationType = "typeCommentPrepend";
      }
      if (lineElements.annotationType === "typeCommentPrepend") {
        lineElements.rowEdited = highlightPrepend + lineElements.commentFormattedNoPrepend + lineElements.highlightFormattedNoPrepend + lineElements.inlineTagsFormatted;
      }
      if (/typeH\d/.test(lineElements.annotationType)) {
        const lastChar = lineElements.annotationType[lineElements.annotationType.length - 1];
        const level = parseInt(lastChar);
        const hashes = "#".repeat(level);
        lineElements.rowEdited = `${hashes} ` + lineElements.highlightText + lineElements.commentText + lineElements.zoteroBackLink + lineElements.inlineTagsFormatted;
      }
      if (lineElements.annotationType == "typeTask") {
        lineElements.rowEdited = `- [ ] ` + lineElements.colourTemplateNoPrepend;
      }
      if (lineElements.annotationType === "typeKeyword") {
        keywordArray.push(lineElements.highlightText);
        lineElements.rowEdited = "";
        indexRowsToBeRemoved.push(i);
      }
      noteElementsArray.push(lineElements);
    }
    if (indexRowsToBeRemoved.length) {
      for (let index = indexRowsToBeRemoved.length - 1; index >= 0; index--) {
        noteElementsArray.splice(indexRowsToBeRemoved[index], 1);
      }
    }
    for (let index = 0; index < noteElementsArray.length; index++) {
      const selectedLine = noteElementsArray[index];
      rowEditedArray.push(selectedLine.rowEdited);
      if (selectedLine.highlightColour === "yellow") {
        highlightsYellow.push(selectedLine.rowEdited);
      } else if (selectedLine.highlightColour === "red") {
        highlightsRed.push(selectedLine.rowEdited);
      } else if (selectedLine.highlightColour === "green") {
        highlightsGreen.push(selectedLine.rowEdited);
      } else if (selectedLine.highlightColour === "purple") {
        highlightsPurple.push(selectedLine.rowEdited);
      } else if (selectedLine.highlightColour === "black") {
        highlightsBlack.push(selectedLine.rowEdited);
      } else if (selectedLine.highlightColour === "white") {
        highlightsWhite.push(selectedLine.rowEdited);
      } else if (selectedLine.highlightColour === "gray") {
        highlightsGray.push(selectedLine.rowEdited);
      } else if (selectedLine.highlightColour === "cyan") {
        highlightsCyan.push(selectedLine.rowEdited);
      } else if (selectedLine.highlightColour === "orange") {
        highlightsOrange.push(selectedLine.rowEdited);
      } else if (selectedLine.highlightColour === "blue") {
        highlightsBlue.push(selectedLine.rowEdited);
      } else if (selectedLine.highlightColour === "magenta") {
        highlightsMagenta.push(selectedLine.rowEdited);
      } else if (selectedLine.highlightColour === "customHex") {
        highlightsCustomHex.push(selectedLine.rowEdited);
      }
      if (selectedLine.annotationType === "typeImage") {
        imagesArray.push(selectedLine.rowEdited);
      }
    }
    if (isDoubleSpaced) {
      for (let index = rowEditedArray.length - 1; index >= 0; index--) {
        rowEditedArray.splice(index, 0, "");
      }
    }
    const resultsLineElements = {
      rowEditedArray,
      keywordArray,
      highlightsYellow,
      highlightsRed,
      highlightsGreen,
      highlightsPurple,
      highlightsBlack,
      highlightsWhite,
      highlightsGray,
      highlightsCyan,
      highlightsOrange,
      highlightsBlue,
      highlightsMagenta,
      highlightsCustomHex,
      imagesArray,
      noteElements
    };
    return resultsLineElements;
  }
  getAnnotationType(annotationCommentFirstWord, annotationCommentAll) {
    const {
      keyMergeAbove,
      keyCommentPrepend,
      keyH1,
      keyH2,
      keyH3,
      keyH4,
      keyH5,
      keyH6,
      keyKeyword,
      keyTask
    } = this.settings;
    annotationCommentFirstWord = annotationCommentFirstWord.toLowerCase();
    let annotationType = "noKey";
    if (annotationCommentFirstWord === keyMergeAbove.toLowerCase() || annotationCommentAll === keyMergeAbove) {
      annotationType = "typeMergeAbove";
    } else if (annotationCommentFirstWord === keyCommentPrepend.toLowerCase()) {
      annotationType = "typeCommentPrepend";
    } else if (annotationCommentFirstWord === keyH1.toLowerCase()) {
      annotationType = "typeH1";
    } else if (annotationCommentFirstWord === keyH2.toLowerCase()) {
      annotationType = "typeH2";
    } else if (annotationCommentFirstWord === keyH3.toLowerCase()) {
      annotationType = "typeH3";
    } else if (annotationCommentFirstWord === keyH4.toLowerCase()) {
      annotationType = "typeH4";
    } else if (annotationCommentFirstWord === keyH5.toLowerCase()) {
      annotationType = "typeH5";
    } else if (annotationCommentFirstWord === keyH6.toLowerCase()) {
      annotationType = "typeH6";
    }
    if (annotationCommentAll === keyH1.toLowerCase()) {
      annotationType = "typeH1";
    } else if (annotationCommentAll === keyH2.toLowerCase()) {
      annotationType = "typeH2";
    } else if (annotationCommentAll === keyH3.toLowerCase()) {
      annotationType = "typeH3";
    } else if (annotationCommentAll === keyH4.toLowerCase()) {
      annotationType = "typeH4";
    } else if (annotationCommentAll === keyH5.toLowerCase()) {
      annotationType = "typeH5";
    } else if (annotationCommentAll === keyH6.toLowerCase()) {
      annotationType = "typeH6";
    } else if (annotationCommentAll === keyKeyword.toLowerCase() || annotationCommentFirstWord === keyKeyword.toLowerCase()) {
      annotationType = "typeKeyword";
    } else if (annotationCommentAll === keyTask.toLowerCase() || annotationCommentFirstWord === keyTask.toLowerCase()) {
      annotationType = "typeTask";
    }
    return annotationType;
  }
  async extractAnnotation(selectedEntry, noteTitleFull) {
    this.noteElements = [];
    this.userNoteElements = [];
    this.keyWordArray = [];
    let extractedAnnotations = "";
    let extractedAnnotationsYellow = "";
    let extractedAnnotationsRed = "";
    let extractedAnnotationsGreen = "";
    let extractedAnnotationsBlue = "";
    let extractedAnnotationsPurple = "";
    let extractedAnnotationsBlack = "";
    let extractedAnnotationsWhite = "";
    let extractedAnnotationsGray = "";
    let extractedAnnotationsCyan = "";
    let extractedAnnotationsOrange = "";
    let extractedAnnotationsMagenta = "";
    let extractedAnnotationsCustomHex = "";
    let extractedImages = "";
    let extractedUserNote = "";
    if (selectedEntry.attachments[0] !== void 0) {
      let pathZoteroStorage = "";
      let zoteroBuildWindows = void 0;
      const zoteroStorageMac = new RegExp(
        /.+?(?=Zotero\/storage)Zotero\/storage\//gm
      );
      if (zoteroStorageMac.test(selectedEntry.attachments[0].path)) {
        pathZoteroStorage = String(
          selectedEntry.attachments[0].path.match(zoteroStorageMac)
        );
        zoteroBuildWindows = false;
      }
      const zoteroStorageWindows = new RegExp(
        /.+?(?=Zotero\\storage\\)Zotero\\storage\\/gm
      );
      if (zoteroStorageWindows.test(selectedEntry.attachments[0].path)) {
        pathZoteroStorage = String(
          selectedEntry.attachments[0].path.match(
            zoteroStorageWindows
          )
        );
        zoteroBuildWindows = true;
      }
      if (pathZoteroStorage.length == 0 && this.settings.zoteroStoragePathManual.length > 0) {
        pathZoteroStorage = this.settings.zoteroStoragePathManual;
        if (pathZoteroStorage.toLowerCase().endsWith("\\zotero")) {
          pathZoteroStorage = pathZoteroStorage + "\\storage\\";
        }
        if (pathZoteroStorage.toLowerCase().endsWith("\\zotero\\")) {
          pathZoteroStorage = pathZoteroStorage + "storage\\";
        }
        if (pathZoteroStorage.toLowerCase().endsWith("/zotero")) {
          pathZoteroStorage = pathZoteroStorage + "/storage/";
        }
        if (pathZoteroStorage.toLowerCase().endsWith("/zotero/")) {
          pathZoteroStorage = pathZoteroStorage + "storage/";
        }
      }
      this.pathZoteroStorage = pathZoteroStorage;
      this.zoteroBuildWindows = zoteroBuildWindows;
    }
    let noteElements = [];
    let userNoteElements = [];
    if (selectedEntry.notes.length > 0) {
      for (let indexNote = 0; indexNote < selectedEntry.notes.length; indexNote++) {
        let note = selectedEntry.notes[indexNote].note;
        note = note.replaceAll("$&", "$ &");
        let extractionType = void 0;
        if (decodeLegacyEscapes(note).includes("<span class=")) {
          extractionType = "Zotero";
        } else if (decodeLegacyEscapes(note).includes(
          '<a href="zotero://open-pdf/library/'
        )) {
          extractionType = "Zotfile";
        } else if (decodeLegacyEscapes(note).includes("div data-schema-version")) {
          extractionType = "UserNote";
        } else {
          extractionType = "Other";
        }
        let noteElementsSingle = [];
        if (extractionType === "Zotero") {
          noteElementsSingle = this.parseAnnotationLinesintoElementsZotero(note);
          noteElements = noteElements.concat(noteElementsSingle);
        }
        if (extractionType === "Zotfile") {
          noteElementsSingle = this.parseAnnotationLinesintoElementsZotfile(note);
          noteElements = noteElements.concat(noteElementsSingle);
        }
        if (extractionType === "UserNote" || extractionType === "Other") {
          noteElementsSingle = this.parseAnnotationLinesintoElementsUserNote(note);
          userNoteElements = userNoteElements.concat(noteElementsSingle);
        }
        this.noteElements = noteElements;
        this.userNoteElements = userNoteElements;
      }
      const resultsLineElements = await this.formatNoteElements(
        this.noteElements,
        selectedEntry.citationKey
      );
      this.keyWordArray = resultsLineElements.keywordArray;
      extractedAnnotations = resultsLineElements.rowEditedArray.join("\n");
      extractedAnnotationsYellow = resultsLineElements.highlightsYellow.join("\n");
      extractedAnnotationsRed = resultsLineElements.highlightsRed.join("\n");
      extractedAnnotationsGreen = resultsLineElements.highlightsGreen.join("\n");
      extractedAnnotationsBlue = resultsLineElements.highlightsBlue.join("\n");
      extractedAnnotationsPurple = resultsLineElements.highlightsPurple.join("\n");
      extractedAnnotationsBlack = resultsLineElements.highlightsBlack.join("\n");
      extractedAnnotationsWhite = resultsLineElements.highlightsWhite.join("\n");
      extractedAnnotationsGray = resultsLineElements.highlightsGray.join("\n");
      extractedAnnotationsCyan = resultsLineElements.highlightsCyan.join("\n");
      extractedAnnotationsOrange = resultsLineElements.highlightsOrange.join("\n");
      extractedAnnotationsMagenta = resultsLineElements.highlightsMagenta.join("\n");
      extractedAnnotationsCustomHex = resultsLineElements.highlightsCustomHex.join("\n");
      extractedImages = resultsLineElements.imagesArray.join("\n");
      const extractedUserNoteArray = Array.from(
        Object.values(this.userNoteElements),
        (note) => note.rowEdited
      );
      extractedUserNote = extractedUserNoteArray.join("\n");
    }
    const extractedNote = {
      extractedAnnotations,
      extractedUserNote,
      extractedKeywords: this.keyWordArray,
      extractedAnnotationsYellow,
      extractedAnnotationsRed,
      extractedAnnotationsGreen,
      extractedAnnotationsBlue,
      extractedAnnotationsPurple,
      extractedAnnotationsBlack,
      extractedAnnotationsWhite,
      extractedAnnotationsGray,
      extractedAnnotationsCyan,
      extractedAnnotationsOrange,
      extractedAnnotationsMagenta,
      extractedAnnotationsCustomHex,
      extractedImages,
      noteElements: this.noteElements
    };
    return extractedNote;
  }
  parseCollection(selectedEntry, data, metadata) {
    const exportedCollections = data.collections;
    const selectedID = selectedEntry.itemID == null ? "" : String(selectedEntry.itemID);
    const selectedKey = selectedEntry.itemKey == null ? "" : String(selectedEntry.itemKey);
    let collectionArray = [];
    const collectionParentCode = [];
    let collectionParentArray = [];
    const collectionParentParent = [];
    const collectionKeys = Object.keys(exportedCollections);
    for (let indexCollection = 0; indexCollection < collectionKeys.length; indexCollection++) {
      const collectionName = exportedCollections[collectionKeys[indexCollection]].name;
      const collectionItem = exportedCollections[collectionKeys[indexCollection]].items;
      const collectionParent = exportedCollections[collectionKeys[indexCollection]].parent;
      if (selectedID !== "" && collectionItem.includes(selectedID) || selectedKey !== "" && collectionItem.includes(selectedKey)) {
        collectionArray.push(collectionName);
        collectionParentCode.push(collectionParent);
      }
    }
    if (collectionParentCode.length > 0) {
      for (let indexCollection = 0; indexCollection < collectionKeys.length; indexCollection++) {
        if (collectionParentCode.includes(
          exportedCollections[collectionKeys[indexCollection]].key
        )) {
          collectionParentArray.push(
            exportedCollections[collectionKeys[indexCollection]].name
          );
        }
      }
    }
    if (collectionParentParent.length > 0) {
      for (let indexCollection = 0; indexCollection < collectionKeys.length; indexCollection++) {
        if (collectionParentParent.includes(
          exportedCollections[collectionKeys[indexCollection]].key
        )) {
          collectionParentArray.push(
            exportedCollections[collectionKeys[indexCollection]].name
          );
        }
      }
    }
    collectionParentArray = collectionParentArray.concat(collectionArray);
    collectionArray = collectionArray.sort();
    collectionParentArray = collectionParentArray.sort();
    let divider = this.settings.multipleFieldsDivider;
    if (divider.slice(-1) !== " ") {
      divider = divider + " ";
    }
    if (collectionArray.length > 0) {
      const collectionArrayBraket = collectionArray.map(makeWiki);
      metadata = replaceTemplate(
        metadata,
        `[[{{collections}}]]`,
        String(collectionArrayBraket.join(divider))
      );
      const collectionArrayQuotes = collectionArray.map(makeQuotes);
      metadata = replaceTemplate(
        metadata,
        `"{{collections}}"`,
        String(collectionArrayQuotes.join(divider))
      );
      const collectionArrayTags = collectionArray.map(makeTags);
      metadata = replaceTemplate(
        metadata,
        `#{{collections}}`,
        String(collectionArrayTags.join(divider))
      );
      metadata = replaceTemplate(
        metadata,
        `{{collections}}`,
        String(collectionArray.join(divider))
      );
      metadata = replaceTemplate(
        metadata,
        `{{collectionsYamlWikiList}}`,
        String(
          collectionArray.map((collection) => `- "${makeWiki(collection)}"`).join("\n")
        )
      );
    }
    if (collectionParentArray.length > 0) {
      const collectionParentArrayBraket = collectionParentArray.map(makeWiki);
      metadata = replaceTemplate(
        metadata,
        `[[{{collectionsParent}}]]`,
        String(collectionParentArrayBraket.join(divider))
      );
      const collectionParentArrayQuotes = collectionParentArray.map(makeQuotes);
      metadata = replaceTemplate(
        metadata,
        `"{{collectionsParent}}"`,
        String(collectionParentArrayQuotes.join(divider))
      );
      const collectionParentArrayTags = collectionParentArray.map(makeTags);
      metadata = replaceTemplate(
        metadata,
        `#{{collectionsParent}}`,
        String(collectionParentArrayTags.join(divider))
      );
      metadata = replaceTemplate(
        metadata,
        `{{collectionsParent}}`,
        String(collectionParentArray.join(divider))
      );
    }
    return metadata;
  }
  // Function to extract the notes added manually
  // Function to import the right template
  importTemplate() {
    let template = templatePlain;
    if (this.settings.templateType === "Plain") {
      template = templatePlain;
    } else if (this.settings.templateType === "Admonition") {
      template = templateAdmonition;
    } else if (this.settings.templateType === "Properties") {
      template = templateProperties;
    } else if (this.settings.templateType === "Custom") {
      template = this.settings.templateContent;
    }
    return template;
  }
  compareOldNewNote(existingNote, newNote, authorKey) {
    var _a;
    if (this.settings.saveManualEdits === "Select Section") {
      const start = this.settings.saveManualEditsStart;
      const end = this.settings.saveManualEditsEnd;
      const bounds = (text2) => {
        const from = start ? text2.indexOf(start) : 0;
        const to = end ? text2.indexOf(end, from + start.length) : text2.length;
        if (from < 0 || to < 0) {
          throw new Error("Cannot preserve the selected section. Check the start and end markers in the note and template.");
        }
        return [from, to + end.length];
      };
      const [oldStart, oldEnd] = bounds(existingNote);
      const [newStart, newEnd] = bounds(newNote);
      return newNote.slice(0, newStart) + existingNote.slice(oldStart, oldEnd) + newNote.slice(newEnd);
    }
    authorKey = escapeRegExp(authorKey);
    const newLineRegex = RegExp(/\n/gm);
    const positionNewLine = [];
    let match = void 0;
    while (match = newLineRegex.exec(existingNote)) {
      positionNewLine.push(match.index);
    }
    const positionOldNote = [0];
    const newNoteInsertText = [];
    const newNoteInsertPosition = [];
    const newNoteArray = newNote.split("\n");
    for (let indexLines = 0; indexLines < newNoteArray.length; indexLines++) {
      let segmentWhole = "";
      let segmentFirstHalf = "";
      let segmentSecondHalf = "";
      let segmentFirstQuarter = "";
      let segmentSecondQuarter = "";
      let segmentThirdQuarter = "";
      let segmentFourthQuarter = "";
      const positionArray = [-1];
      let selectedNewLine = newNoteArray[indexLines];
      selectedNewLine = selectedNewLine.trim();
      selectedNewLine = selectedNewLine.replace(/^- /gm, "");
      selectedNewLine = selectedNewLine.replace(/^> /gm, "");
      selectedNewLine = selectedNewLine.replace(/^=/gm, "");
      selectedNewLine = selectedNewLine.replace(/^\**/gm, "");
      selectedNewLine = selectedNewLine.replace(/^\*/gm, "");
      selectedNewLine = selectedNewLine.replace(/^"/gm, "");
      const authorKey_Zotero = new RegExp(
        "\\(" + authorKey + ", \\d+, p. \\d+\\)$"
      );
      const authorKey_Zotfile = new RegExp(
        "\\(" + authorKey + " \\d+:\\d+\\)$"
      );
      selectedNewLine = selectedNewLine.replace(authorKey_Zotero, "");
      selectedNewLine = selectedNewLine.replace(authorKey_Zotfile, "");
      selectedNewLine = selectedNewLine.replace(/=$/gm, "");
      selectedNewLine = selectedNewLine.replace(/\**$/gm, "");
      selectedNewLine = selectedNewLine.replace(/\*$/gm, "");
      selectedNewLine = selectedNewLine.replace(/"$/gm, "");
      if (selectedNewLine == void 0) {
        continue;
      }
      const lengthExistingLine = selectedNewLine.length;
      if (lengthExistingLine === 0) {
        continue;
      }
      if (lengthExistingLine > 1 && lengthExistingLine < 30) {
        segmentWhole = selectedNewLine;
        positionArray.push(existingNote.indexOf(segmentWhole));
      } else if (lengthExistingLine >= 30 && lengthExistingLine < 150) {
        segmentFirstHalf = selectedNewLine.substring(
          0,
          lengthExistingLine / 2
        );
        positionArray.push(existingNote.indexOf(segmentFirstHalf));
        segmentSecondHalf = selectedNewLine.substring(
          lengthExistingLine / 2 + 1,
          lengthExistingLine
        );
        positionArray.push(existingNote.indexOf(segmentSecondHalf));
      } else if (lengthExistingLine >= 150) {
        segmentFirstQuarter = selectedNewLine.substring(
          0,
          lengthExistingLine / 4
        );
        positionArray.push(existingNote.indexOf(segmentFirstQuarter));
        segmentSecondQuarter = selectedNewLine.substring(
          lengthExistingLine / 4 + 1,
          lengthExistingLine / 2
        );
        positionArray.push(existingNote.indexOf(segmentSecondQuarter));
        segmentThirdQuarter = selectedNewLine.substring(
          lengthExistingLine / 2 + 1,
          3 * lengthExistingLine / 4
        );
        positionArray.push(existingNote.indexOf(segmentThirdQuarter));
        segmentFourthQuarter = selectedNewLine.substring(
          3 * lengthExistingLine / 4 + 1,
          lengthExistingLine
        );
        positionArray.push(existingNote.indexOf(segmentFourthQuarter));
      }
      if (Math.max(...positionArray) > -1) {
        const positionOldNoteMax = Math.max(...positionArray);
        positionOldNote.push(positionOldNoteMax);
      }
      if (Math.max(...positionArray) === -1) {
        const positionOldNoteMax = Math.max(...positionOldNote);
        newNoteInsertText.push(newNoteArray[indexLines]);
        newNoteInsertPosition.push(
          (_a = positionNewLine.find((pos) => pos > positionOldNoteMax)) != null ? _a : existingNote.length
        );
      }
    }
    let doubleSpaceAdd = "";
    if (this.settings.isDoubleSpaced) {
      doubleSpaceAdd = "\n";
    }
    for (let indexNoteElements = newNoteInsertText.length - 1; indexNoteElements >= 0; indexNoteElements--) {
      const insertText = newNoteInsertText[indexNoteElements];
      const insertPosition = newNoteInsertPosition[indexNoteElements];
      existingNote = existingNote.slice(0, insertPosition) + doubleSpaceAdd + "\n" + insertText + existingNote.slice(insertPosition);
    }
    return existingNote;
  }
  async createNote(selectedEntry, data, paths = this.planNoteWrites(data, [selectedEntry])) {
    var _a, _b, _c;
    const noteTitleFull = paths.get(selectedEntry);
    if (!noteTitleFull || noteTitleFull !== this.prepareNotePath(selectedEntry)) {
      throw new Error("Note path changed during import. Please retry.");
    }
    const authorKey = selectedEntry.authorKey;
    const existing = await this.app.vault.adapter.exists(noteTitleFull) ? await this.app.vault.adapter.read(noteTitleFull) : null;
    if (existing !== null) {
      const storedKey = ((_a = existing.match(/^[ \t]*-\s*\*\*CiteKey\*\*:[ \t]*(\S+)/im)) == null ? void 0 : _a[1]) || ((_c = (_b = existing.match(/^---\r?\n([\s\S]*?)\r?\n---/)) == null ? void 0 : _b[1].match(/^cit(?:e|ation)\s*key:[ \t]*["']?([^"'\s]+)/im)) == null ? void 0 : _c[1]);
      if (storedKey && !/^\{\{cit(?:e|ation)key\}\}$/i.test(storedKey) && storedKey !== selectedEntry.citationKey) {
        throw new Error("Note belongs to " + storedKey + ": " + noteTitleFull);
      }
    }
    const bugout = new DebugLog(this.settings.debugMode);
    const templateNote = this.importTemplate();
    bugout.log("Template: \n" + templateNote);
    let litnote = this.parseMetadata(selectedEntry, templateNote);
    bugout.log(selectedEntry);
    litnote = this.parseCollection(selectedEntry, data, litnote);
    const resultAnnotations = await this.extractAnnotation(
      selectedEntry,
      noteTitleFull
    );
    bugout.log(resultAnnotations.noteElements);
    litnote = litnote.replace(
      "{{PDFNotes}}",
      resultAnnotations.extractedAnnotations
    );
    litnote = litnote.replace(
      "{{UserNotes}}",
      resultAnnotations.extractedUserNote
    );
    litnote = litnote.replace(
      "{{Yellow}}",
      resultAnnotations.extractedAnnotationsYellow
    );
    litnote = litnote.replace(
      "{{Red}}",
      resultAnnotations.extractedAnnotationsRed
    );
    litnote = litnote.replace(
      "{{Green}}",
      resultAnnotations.extractedAnnotationsGreen
    );
    litnote = litnote.replace(
      "{{Blue}}",
      resultAnnotations.extractedAnnotationsBlue
    );
    litnote = litnote.replace(
      "{{Purple}}",
      resultAnnotations.extractedAnnotationsPurple
    );
    litnote = litnote.replace(
      "{{Black}}",
      resultAnnotations.extractedAnnotationsBlack
    );
    litnote = litnote.replace(
      "{{White}}",
      resultAnnotations.extractedAnnotationsWhite
    );
    litnote = litnote.replace(
      "{{Gray}}",
      resultAnnotations.extractedAnnotationsGray
    );
    litnote = litnote.replace(
      "{{Cyan}}",
      resultAnnotations.extractedAnnotationsCyan
    );
    litnote = litnote.replace(
      "{{Orange}}",
      resultAnnotations.extractedAnnotationsOrange
    );
    litnote = litnote.replace(
      "{{Magenta}}",
      resultAnnotations.extractedAnnotationsMagenta
    );
    litnote = litnote.replace(
      "{{CustomHex}}",
      resultAnnotations.extractedAnnotationsCustomHex
    );
    litnote = litnote.replace(
      "{{Images}}",
      resultAnnotations.extractedImages
    );
    let extractedKeywords = resultAnnotations.extractedKeywords;
    if (extractedKeywords == void 0) {
      extractedKeywords = [];
    }
    litnote = replaceTagList(
      selectedEntry,
      extractedKeywords,
      litnote,
      this.settings.multipleFieldsDivider
    );
    const missingFieldSetting = this.settings.missingfield;
    litnote = replaceMissingFields(
      litnote,
      missingFieldSetting,
      this.settings.missingfieldreplacement
    );
    if (existing !== null && this.settings.saveManualEdits !== "Overwrite Entire Note") {
      try {
        litnote = this.compareOldNewNote(existing, litnote, authorKey);
      } catch (error) {
        throw new Error(noteTitleFull + ": " + (error instanceof Error ? error.message : String(error)));
      }
    }
    bugout.log("NoteTitleFull: " + noteTitleFull);
    bugout.log("Final Note: " + litnote);
    bugout.log(this.settings);
    if (this.settings.debugMode === true) {
      bugout.downloadLog();
    }
    await this.writeNote(noteTitleFull, litnote, existing);
    if (this.settings.pdfCopyOnNoteCreate === true) {
      await this.syncReferencePdfsOnNoteCreate(selectedEntry);
    }
    new import_obsidian7.Notice(`Imported ${selectedEntry.citationKey}!`);
  }
  async writeNote(path, content, original) {
    const notePath = vaultRelativePath(path);
    const folder = notePath.split("/").slice(0, -1).join("/");
    if (folder && !await this.app.vault.adapter.exists(folder)) await this.app.vault.adapter.mkdir(folder);
    const existing = this.app.vault.getAbstractFileByPath(notePath);
    const conflict = () => new Error("Note changed during import. Please retry: " + notePath);
    if (existing instanceof import_obsidian7.TFile) {
      await this.app.vault.process(existing, (current) => {
        if (original !== void 0 && original !== current) throw conflict();
        return content;
      });
    } else {
      if (typeof original === "string") throw conflict();
      await this.app.vault.create(notePath, content);
    }
  }
  async updateCurrentNote() {
    const currentFile = this.app.workspace.getActiveFile();
    if (!currentFile) {
      new import_obsidian7.Notice("Open a literature note first");
      return;
    }
    const data = await this.loadBibData();
    if (!data) return;
    const citeKey = parseCiteKeyFromNoteName(currentFile.name, this.settings.exportTitle + ".md");
    const exactEntry = this.buildLibraryEntries(data).find((entry2) => entry2.notePathShort === currentFile.path);
    const entry = (exactEntry == null ? void 0 : exactEntry.rawEntry) || data.items.find((item) => item.citationKey === citeKey);
    if (!entry) {
      new import_obsidian7.Notice("Cannot find this note in the library");
      return;
    }
    await this.createNote(entry, data);
  }
  runTask(task) {
    void task.catch((error) => new import_obsidian7.Notice(error instanceof Error ? error.message : "Operation failed"));
  }
};
function discoverLibraryFieldNames(data) {
  if (data == null || !Array.isArray(data.items)) return [];
  const fields = /* @__PURE__ */ new Set();
  for (const item of data.items) {
    if (item == null || typeof item !== "object") continue;
    for (const key of Object.keys(item)) {
      if (EXCLUDED_DYNAMIC_LIBRARY_FIELDS.has(key)) continue;
      fields.add(key);
    }
  }
  return Array.from(fields).sort((a, b) => a.localeCompare(b));
}
function discoverLibrarySubFields(data) {
  const result = /* @__PURE__ */ new Map();
  for (const item of data.items) {
    for (const [key, value] of Object.entries(item)) {
      const candidate = Array.isArray(value) ? value[0] : value;
      if (!isRecord(candidate)) continue;
      const fields = result.get(key) || /* @__PURE__ */ new Set();
      Object.keys(candidate).forEach((field) => fields.add(field));
      result.set(key, fields);
    }
  }
  return Object.fromEntries(Array.from(result, ([key, fields]) => [key, Array.from(fields).sort()]));
}
function collectLibrarySearchValues(value, results) {
  if (value == null) return;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    results.push(String(value));
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectLibrarySearchValues(item, results));
    return;
  }
  if (isRecord(value)) {
    Object.values(value).forEach((item) => collectLibrarySearchValues(item, results));
  }
}
function normalizeDivider(divider) {
  if (divider && divider.slice(-1) !== " ") return divider + " ";
  return divider || "; ";
}
function normalizeItemTypeForLibrary(itemType) {
  switch (itemType) {
    case "journalArticle":
      return "Article";
    case "book":
      return "Book";
    case "bookSection":
      return "Chapter";
    case "conferencePaper":
      return "Conference";
    case "thesis":
      return "Thesis";
    case "webpage":
      return "Web";
    case "report":
      return "Report";
    default:
      return itemType ? itemType.charAt(0).toUpperCase() + itemType.slice(1) : "";
  }
}
function normalizeYearForLibrary(date) {
  if (!date) return "";
  const match = date.match(/\d{4}/);
  return match ? match[0] : "";
}
function getTagsForLibraryEntry(entry) {
  if (!entry.tags || !Array.isArray(entry.tags)) return [];
  return entry.tags.map((t) => t.tag).filter((t) => !!t);
}
function getParentCollectionsForLibraryEntry(entry, data, divider) {
  return getCollectionNameListForLibraryEntry(entry, data, divider, true).join(divider);
}
function getCollectionNameListForLibraryEntry(entry, data, divider, parentsOnly) {
  const selectedID = entry.itemID == null ? "" : String(entry.itemID);
  const selectedKey = entry.itemKey == null ? "" : String(entry.itemKey);
  const exportedCollections = data == null ? void 0 : data.collections;
  const directCollections = Array.isArray(entry.collections) ? entry.collections.map((item) => formatLibraryFieldValue(item, divider)).filter(Boolean) : formatLibraryFieldValue(entry.collections, divider).split(divider.trim() || ";").map((item) => item.trim()).filter(Boolean);
  if (selectedID === "" && selectedKey === "" || exportedCollections == null) {
    return parentsOnly ? [] : directCollections;
  }
  const collections = Object.values(exportedCollections);
  const collectionsByKey = /* @__PURE__ */ new Map();
  collections.forEach((collection) => {
    if ((collection == null ? void 0 : collection.key) != null) collectionsByKey.set(String(collection.key), collection);
  });
  const matchedCollections = collections.filter((collection) => {
    if (!Array.isArray(collection == null ? void 0 : collection.items)) return false;
    const normalizedItems = collection.items.map((item) => String(item));
    return selectedID !== "" && normalizedItems.includes(selectedID) || selectedKey !== "" && normalizedItems.includes(selectedKey);
  });
  const selectedCollections = /* @__PURE__ */ new Map();
  const addCollection = (collection) => {
    if (collection == null) return;
    const key = collection.key != null ? String(collection.key) : String(collection.name || "");
    if (key !== "") selectedCollections.set(key, collection);
  };
  matchedCollections.forEach((collection) => {
    if (!parentsOnly) addCollection(collection);
    let parentKey = (collection == null ? void 0 : collection.parent) == null ? "" : String(collection.parent);
    const seenParentKeys = /* @__PURE__ */ new Set();
    while (parentKey !== "") {
      if (seenParentKeys.has(parentKey)) break;
      seenParentKeys.add(parentKey);
      const parentCollection = collectionsByKey.get(parentKey);
      if (parentCollection == null) break;
      addCollection(parentCollection);
      parentKey = parentCollection.parent == null ? "" : String(parentCollection.parent);
    }
  });
  const collectionNames = Array.from(selectedCollections.values()).map((collection) => collection == null ? void 0 : collection.name).filter((name) => typeof name === "string" && name.trim() !== "").sort((first, second) => first.localeCompare(second));
  return collectionNames.length > 0 ? collectionNames : parentsOnly ? [] : directCollections;
}
function formatPrimaryCreatorListForLibrary(creators, divider, nameFormat) {
  if (!creators || creators.length === 0) return "";
  const list = creators.filter((c) => c.creatorType === "author" || c.creatorType === "editor").map((c) => {
    if (c.name) return c.name;
    let name = nameFormat;
    name = name.replace("{{lastName}}", c.lastName || "");
    name = name.replace("{{firstName}}", c.firstName || "");
    return name.trim();
  });
  if (list.length === 0) return "";
  if (list.length === 1) return list[0];
  if (list.length === 2) return list[0] + divider + list[1];
  return list[0] + " et al.";
}
function formatLibraryFieldValue(value, divider, mappingProperty) {
  if (value == null) return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    let str = String(value);
    if (typeof value === "string") {
      str = str.replace(/<\/?[^>]+(>|$)/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
    }
    return str.trim();
  }
  if (Array.isArray(value)) {
    return value.map((item) => formatLibraryFieldValue(item, divider, mappingProperty)).filter((item) => item !== "").join(divider);
  }
  if (isRecord(value)) {
    if (typeof value.firstName === "string" || typeof value.lastName === "string") {
      return [value.firstName || "", value.lastName || ""].join(" ").trim();
    }
    if (mappingProperty && (typeof value[mappingProperty] === "string" || typeof value[mappingProperty] === "number")) {
      return formatLibraryFieldValue(value[mappingProperty], divider, mappingProperty);
    }
    const candidateKeys = ["note", "path", "tag", "name", "title", "label", "key", "citationKey", "itemKey", "uri", "url"];
    for (const key of candidateKeys) {
      if (typeof value[key] === "string" || typeof value[key] === "number") {
        return formatLibraryFieldValue(value[key], divider, mappingProperty);
      }
    }
    try {
      return JSON.stringify(value);
    } catch (e) {
      return "";
    }
  }
  return "";
}
/*! Bundled license information:

color-classifier/color-classifier.js:
  (*!
   * color-classifier
   * Classify the color along the reference color.
   *
   * @author tsuyoshiwada
   * @license MIT
   * @version 0.0.1
   *)
*/
