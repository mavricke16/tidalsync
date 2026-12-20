var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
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

// node_modules/ws/lib/constants.js
var require_constants = __commonJS({
  "node_modules/ws/lib/constants.js"(exports2, module2) {
    "use strict";
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"];
    var hasBlob = typeof Blob !== "undefined";
    if (hasBlob) BINARY_TYPES.push("blob");
    module2.exports = {
      BINARY_TYPES,
      CLOSE_TIMEOUT: 3e4,
      EMPTY_BUFFER: Buffer.alloc(0),
      GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
      hasBlob,
      kForOnEventAttribute: /* @__PURE__ */ Symbol("kIsForOnEventAttribute"),
      kListener: /* @__PURE__ */ Symbol("kListener"),
      kStatusCode: /* @__PURE__ */ Symbol("status-code"),
      kWebSocket: /* @__PURE__ */ Symbol("websocket"),
      NOOP: () => {
      }
    };
  }
});

// node_modules/ws/lib/buffer-util.js
var require_buffer_util = __commonJS({
  "node_modules/ws/lib/buffer-util.js"(exports2, module2) {
    "use strict";
    var { websocketMask, websocketUnmask } = require("http");
    var {
      types: { isAnyArrayBuffer }
    } = require("util");
    var { EMPTY_BUFFER } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    function concat(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) return list[0];
      const target = Buffer.allocUnsafe(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function concatSlow(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) {
        const buf = list[0];
        if (buf.length === buf.buffer.byteLength) return buf;
        const target2 = Buffer.allocUnsafeSlow(buf.length);
        target2.set(buf);
        return target2;
      }
      const target = Buffer.allocUnsafeSlow(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function _mask(source, mask, output, offset, length) {
      for (let i = 0; i < length; i++) {
        output[offset + i] = source[i] ^ mask[i & 3];
      }
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++) {
        buffer[i] ^= mask[i & 3];
      }
    }
    function toArrayBuffer(buf) {
      if (buf.length === buf.buffer.byteLength) {
        return buf.buffer;
      }
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      toBuffer.readOnly = true;
      if (Buffer.isBuffer(data)) return data;
      let buf;
      if (isAnyArrayBuffer(data)) {
        buf = new FastBuffer(data);
      } else if (ArrayBuffer.isView(data)) {
        buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
      } else {
        buf = Buffer.from(data);
        toBuffer.readOnly = false;
      }
      return buf;
    }
    module2.exports = {
      concat,
      concatSlow,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (websocketMask) {
      module2.exports.mask = function(source, mask, output, offset, length) {
        if (length < 24) _mask(source, mask, output, offset, length);
        else websocketMask(source, mask, output, offset, length);
      };
      module2.exports.unmask = function(buffer, mask) {
        if (buffer.length < 24) _unmask(buffer, mask);
        else websocketUnmask(buffer, mask);
      };
    } else if (!process.env.WS_NO_BUFFER_UTIL) {
      try {
        const bufferUtil = require("bufferutil");
        module2.exports.mask = function(source, mask, output, offset, length) {
          if (length < 48) _mask(source, mask, output, offset, length);
          else bufferUtil.mask(source, mask, output, offset, length);
        };
        module2.exports.unmask = function(buffer, mask) {
          if (buffer.length < 32) _unmask(buffer, mask);
          else bufferUtil.unmask(buffer, mask);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "node_modules/ws/lib/limiter.js"(exports2, module2) {
    "use strict";
    var kDone = /* @__PURE__ */ Symbol("kDone");
    var kRun = /* @__PURE__ */ Symbol("kRun");
    var Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--;
          this[kRun]();
        };
        this.concurrency = concurrency || Infinity;
        this.jobs = [];
        this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job);
        this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending === this.concurrency) return;
        if (this.jobs.length) {
          const job = this.jobs.shift();
          this.pending++;
          job(this[kDone]);
        }
      }
    };
    module2.exports = Limiter;
  }
});

// node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = __commonJS({
  "node_modules/ws/lib/permessage-deflate.js"(exports2, module2) {
    "use strict";
    var zlib = require("zlib");
    var bufferUtil = require_buffer_util();
    var Limiter = require_limiter();
    var { kStatusCode, NOOP } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    var TRAILER = Buffer.from([0, 0, 255, 255]);
    var kPerMessageDeflate = /* @__PURE__ */ Symbol("permessage-deflate");
    var kTotalLength = /* @__PURE__ */ Symbol("total-length");
    var kCallback = /* @__PURE__ */ Symbol("callback");
    var kBuffers = /* @__PURE__ */ Symbol("buffers");
    var windowBitsRegex = /^(?:[89]|1[0-5])$/;
    var zlibLimiter;
    var PerMessageDeflate2 = class {
      /**
       * Creates a PerMessageDeflate instance.
       *
       * @param {Object} [options] Configuration options
       * @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
       *     for, or request, a custom client window size
       * @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
       *     acknowledge disabling of client context takeover
       * @param {Number} [options.concurrencyLimit=10] The number of concurrent
       *     calls to zlib
       * @param {Boolean} [options.isServer=false] Create the instance in either
       *     server or client mode
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
       *     use of a custom server window size
       * @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
       *     disabling of server context takeover
       * @param {Number} [options.threshold=1024] Size (in bytes) below which
       *     messages should not be compressed if context takeover is disabled
       * @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
       *     deflate
       * @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
       *     inflate
       */
      constructor(options) {
        this._options = options || {};
        this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
        this._maxPayload = this._options.maxPayload | 0;
        this._isServer = !!this._options.isServer;
        this._deflate = null;
        this._inflate = null;
        this.params = null;
        if (!zlibLimiter) {
          const concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
          zlibLimiter = new Limiter(concurrency);
        }
      }
      /**
       * @type {String}
       */
      static get extensionName() {
        return "permessage-deflate";
      }
      /**
       * Create an extension negotiation offer.
       *
       * @return {Object} Extension parameters
       * @public
       */
      offer() {
        const params = {};
        if (this._options.serverNoContextTakeover) {
          params.server_no_context_takeover = true;
        }
        if (this._options.clientNoContextTakeover) {
          params.client_no_context_takeover = true;
        }
        if (this._options.serverMaxWindowBits) {
          params.server_max_window_bits = this._options.serverMaxWindowBits;
        }
        if (this._options.clientMaxWindowBits) {
          params.client_max_window_bits = this._options.clientMaxWindowBits;
        } else if (this._options.clientMaxWindowBits == null) {
          params.client_max_window_bits = true;
        }
        return params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        configurations = this.normalizeParams(configurations);
        this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
        return this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate) {
          this._inflate.close();
          this._inflate = null;
        }
        if (this._deflate) {
          const callback = this._deflate[kCallback];
          this._deflate.close();
          this._deflate = null;
          if (callback) {
            callback(
              new Error(
                "The deflate stream was closed while data was being processed"
              )
            );
          }
        }
      }
      /**
       *  Accept an extension negotiation offer.
       *
       * @param {Array} offers The extension negotiation offers
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsServer(offers) {
        const opts = this._options;
        const accepted = offers.find((params) => {
          if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && (typeof params.client_max_window_bits === "number" ? opts.clientMaxWindowBits > params.client_max_window_bits : !params.client_max_window_bits)) {
            return false;
          }
          return true;
        });
        if (!accepted) {
          throw new Error("None of the extension offers can be accepted");
        }
        if (opts.serverNoContextTakeover) {
          accepted.server_no_context_takeover = true;
        }
        if (opts.clientNoContextTakeover) {
          accepted.client_no_context_takeover = true;
        }
        if (typeof opts.serverMaxWindowBits === "number") {
          accepted.server_max_window_bits = opts.serverMaxWindowBits;
        }
        if (typeof opts.clientMaxWindowBits === "number") {
          accepted.client_max_window_bits = opts.clientMaxWindowBits;
        } else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) {
          delete accepted.client_max_window_bits;
        }
        return accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        if (response.length > 1) {
          throw new Error("Multiple extension negotiation responses");
        }
        const params = response[0];
        if (!params.client_no_context_takeover) {
          if (this._options.clientNoContextTakeover) {
            params.client_no_context_takeover = true;
          }
        } else if (this._options.clientNoContextTakeover === false) {
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        }
        if (this._options.serverNoContextTakeover && !params.server_no_context_takeover) {
          throw new Error('Missing parameter "server_no_context_takeover"');
        }
        if (!params.client_max_window_bits) {
          if (typeof this._options.clientMaxWindowBits === "number") {
            params.client_max_window_bits = this._options.clientMaxWindowBits;
          }
        } else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) {
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        }
        if (typeof this._options.serverMaxWindowBits === "number" && (!params.server_max_window_bits || params.server_max_window_bits > this._options.serverMaxWindowBits)) {
          throw new Error('Missing or invalid parameter "server_max_window_bits"');
        }
        return params;
      }
      /**
       * Normalize parameters.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Array} The offers/response with normalized parameters
       * @private
       */
      normalizeParams(configurations) {
        configurations.forEach((params) => {
          Object.keys(params).forEach((key) => {
            let value = params[key];
            if (value.length > 1) {
              throw new Error(`Parameter "${key}" must have only a single value`);
            }
            value = value[0];
            if (key === "client_max_window_bits") {
              if (value !== true) {
                if (!windowBitsRegex.test(value)) {
                  throw new TypeError(
                    `Invalid value for parameter "${key}": ${value}`
                  );
                }
                value = +value;
              } else if (!this._isServer) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else if (key === "server_max_window_bits") {
              if (!windowBitsRegex.test(value)) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
              value = +value;
            } else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
              if (value !== true) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else {
              throw new Error(`Unknown parameter "${key}"`);
            }
            params[key] = value;
          });
        });
        return configurations;
      }
      /**
       * Decompress data. Concurrency limited.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      decompress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._decompress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Compress data. Concurrency limited.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      compress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._compress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Decompress data.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _decompress(data, fin, callback) {
        const endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._inflate = zlib.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          });
          this._inflate[kPerMessageDeflate] = this;
          this._inflate[kTotalLength] = 0;
          this._inflate[kBuffers] = [];
          this._inflate.on("error", inflateOnError);
          this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback;
        this._inflate.write(data);
        if (fin) this._inflate.write(TRAILER);
        this._inflate.flush(() => {
          if (!this._inflate) {
            return;
          }
          const concat = fin ? bufferUtil.concat : bufferUtil.concatSlow;
          const data2 = concat(this._inflate[kBuffers], this._inflate[kTotalLength]);
          if (this._inflate._readableState.endEmitted) {
            this._inflate.close();
            this._inflate = null;
          } else {
            this._inflate[kTotalLength] = 0;
            this._inflate[kBuffers] = [];
            if (fin && this.params[`${endpoint}_no_context_takeover`]) {
              this._inflate.reset();
            }
          }
          callback(null, data2);
        });
      }
      /**
       * Compress data.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _compress(data, fin, callback) {
        const endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._deflate = zlib.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          });
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback;
        this._deflate.write(data);
        this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
          if (!this._deflate) {
            return;
          }
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          if (fin) {
            data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4);
          }
          this._deflate[kCallback] = null;
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          if (fin && this.params[`${endpoint}_no_context_takeover`]) {
            this._deflate.reset();
          }
          callback(null, data2);
        });
      }
    };
    module2.exports = PerMessageDeflate2;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk);
      this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      this[kTotalLength] += chunk.length;
      if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this.removeListener("data", inflateOnData);
      this.removeListener("error", inflateOnError);
      this.on("error", NOOP);
      this.close();
      this[kPerMessageDeflate]._inflate = null;
      const err = new RangeError("Max payload size exceeded");
      err.code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
      err[kStatusCode] = 1009;
      this[kCallback](err);
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null;
      err[kStatusCode] = 1007;
      this[kCallback](err);
    }
  }
});

// node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "node_modules/ws/lib/validation.js"(exports2, module2) {
    "use strict";
    var { isUtf8 } = require("buffer");
    var { hasBlob } = require_constants();
    var tokenChars = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 0 - 15
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 16 - 31
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      // 32 - 47
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      // 48 - 63
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 64 - 79
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      // 80 - 95
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 96 - 111
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0
      // 112 - 127
    ];
    function isValidStatusCode(code) {
      return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
    }
    function _isValidUTF8(buf) {
      const len = buf.length;
      let i = 0;
      while (i < len) {
        if ((buf[i] & 128) === 0) {
          i++;
        } else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) {
            return false;
          }
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160) {
            return false;
          }
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) {
            return false;
          }
          i += 4;
        } else {
          return false;
        }
      }
      return true;
    }
    function isBlob(value) {
      return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module2.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8) {
      module2.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    } else if (!process.env.WS_NO_UTF_8_VALIDATE) {
      try {
        const isValidUTF8 = require("utf-8-validate");
        module2.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "node_modules/ws/lib/receiver.js"(exports2, module2) {
    "use strict";
    var { Writable } = require("stream");
    var PerMessageDeflate2 = require_permessage_deflate();
    var {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants();
    var { concat, toArrayBuffer, unmask } = require_buffer_util();
    var { isValidStatusCode, isValidUTF8 } = require_validation();
    var FastBuffer = Buffer[Symbol.species];
    var GET_INFO = 0;
    var GET_PAYLOAD_LENGTH_16 = 1;
    var GET_PAYLOAD_LENGTH_64 = 2;
    var GET_MASK = 3;
    var GET_DATA = 4;
    var INFLATING = 5;
    var DEFER_EVENT = 6;
    var Receiver2 = class extends Writable {
      /**
       * Creates a Receiver instance.
       *
       * @param {Object} [options] Options object
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {String} [options.binaryType=nodebuffer] The type for binary data
       * @param {Object} [options.extensions] An object containing the negotiated
       *     extensions
       * @param {Boolean} [options.isServer=false] Specifies whether to operate in
       *     client or server mode
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       */
      constructor(options = {}) {
        super();
        this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
        this._binaryType = options.binaryType || BINARY_TYPES[0];
        this._extensions = options.extensions || {};
        this._isServer = !!options.isServer;
        this._maxBufferedChunks = options.maxBufferedChunks | 0;
        this._maxFragments = options.maxFragments | 0;
        this._maxPayload = options.maxPayload | 0;
        this._skipUTF8Validation = !!options.skipUTF8Validation;
        this[kWebSocket] = void 0;
        this._bufferedBytes = 0;
        this._buffers = [];
        this._headIndex = 0;
        this._compressed = false;
        this._payloadLength = 0;
        this._mask = void 0;
        this._fragmented = 0;
        this._masked = false;
        this._fin = false;
        this._opcode = 0;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._numFragments = 0;
        this._fragments = [];
        this._errored = false;
        this._loop = false;
        this._state = GET_INFO;
      }
      /**
       * Implements `Writable.prototype._write()`.
       *
       * @param {Buffer} chunk The chunk of data to write
       * @param {String} encoding The character encoding of `chunk`
       * @param {Function} cb Callback
       * @private
       */
      _write(chunk, encoding, cb) {
        if (this._errored || this._opcode === 8 && this._state === GET_INFO) {
          cb();
          return;
        }
        if (this._maxBufferedChunks > 0 && this._buffers.length >= this._maxBufferedChunks) {
          cb(
            this.createError(
              RangeError,
              "Too many buffered chunks",
              false,
              1008,
              "WS_ERR_TOO_MANY_BUFFERED_PARTS"
            )
          );
          return;
        }
        this._bufferedBytes += chunk.length;
        this._buffers.push(chunk);
        this.startLoop(cb);
      }
      /**
       * Consumes `n` bytes from the buffered data.
       *
       * @param {Number} n The number of bytes to consume
       * @return {Buffer} The consumed bytes
       * @private
       */
      consume(n) {
        this._bufferedBytes -= n;
        const head = this._buffers[this._headIndex];
        if (n === head.length) {
          this._headIndex++;
          if (!this._fin && !this._compressed && this._state === GET_DATA && head.length !== head.buffer.byteLength) {
            const dst2 = Buffer.allocUnsafeSlow(n);
            dst2.set(head);
            return dst2;
          }
          return head;
        }
        if (n < head.length) {
          this._buffers[this._headIndex] = new FastBuffer(
            head.buffer,
            head.byteOffset + n,
            head.length - n
          );
          if (!this._fin && !this._compressed && this._state === GET_DATA) {
            const dst2 = Buffer.allocUnsafeSlow(n);
            dst2.set(new Uint8Array(head.buffer, head.byteOffset, n));
            return dst2;
          }
          return new FastBuffer(head.buffer, head.byteOffset, n);
        }
        let dst;
        if (!this._fin && !this._compressed && this._state === GET_DATA) {
          dst = Buffer.allocUnsafeSlow(n);
        } else {
          dst = Buffer.allocUnsafe(n);
        }
        do {
          const buf = this._buffers[this._headIndex];
          const offset = dst.length - n;
          if (n >= buf.length) {
            dst.set(buf, offset);
            this._headIndex++;
          } else {
            dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset);
            this._buffers[this._headIndex] = new FastBuffer(
              buf.buffer,
              buf.byteOffset + n,
              buf.length - n
            );
          }
          n -= buf.length;
        } while (n > 0);
        return dst;
      }
      /**
       * Flushes already consumed buffers.
       *
       * @private
       */
      flushConsumedBuffers() {
        if (this._headIndex === 0) return;
        this._buffers.splice(0, this._headIndex);
        this._headIndex = 0;
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = true;
        do {
          switch (this._state) {
            case GET_INFO:
              this.getInfo(cb);
              break;
            case GET_PAYLOAD_LENGTH_16:
              this.getPayloadLength16(cb);
              break;
            case GET_PAYLOAD_LENGTH_64:
              this.getPayloadLength64(cb);
              break;
            case GET_MASK:
              this.getMask();
              break;
            case GET_DATA:
              this.getData(cb);
              break;
            case INFLATING:
            case DEFER_EVENT:
              this.flushConsumedBuffers();
              this._loop = false;
              return;
          }
        } while (this._loop);
        this.flushConsumedBuffers();
        if (!this._errored) cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        let buf = this._buffers[this._headIndex];
        if (buf.length > 2) {
          this._bufferedBytes -= 2;
          this._buffers[this._headIndex] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + 2,
            buf.length - 2
          );
        } else {
          buf = this.consume(2);
        }
        if ((buf[0] & 48) !== 0) {
          const error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        const compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate2.extensionName]) {
          const error = this.createError(
            RangeError,
            "RSV1 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        this._fin = (buf[0] & 128) === 128;
        this._opcode = buf[0] & 15;
        this._payloadLength = buf[1] & 127;
        if (this._opcode === 0) {
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            const error = this.createError(
              RangeError,
              "invalid opcode 0",
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            const error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            const error = this.createError(
              RangeError,
              "FIN must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            const error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              true,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          const error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            true,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
        this._masked = (buf[1] & 128) === 128;
        if (this._isServer) {
          if (!this._masked) {
            const error = this.createError(
              RangeError,
              "MASK must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          const error = this.createError(
            RangeError,
            "MASK must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
        else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
        else this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0);
        this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = false;
          return;
        }
        const buf = this.consume(8);
        const num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 53 - 32) - 1) {
          const error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            false,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
        this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8) {
          this._totalPayloadLength += this._payloadLength;
          if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
            const error = this.createError(
              RangeError,
              "Max payload size exceeded",
              false,
              1009,
              "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
            );
            cb(error);
            return;
          }
        }
        if (this._masked) this._state = GET_MASK;
        else this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = false;
          return;
        }
        this._mask = this.consume(4);
        this._state = GET_DATA;
      }
      /**
       * Reads data bytes.
       *
       * @param {Function} cb Callback
       * @private
       */
      getData(cb) {
        let data = EMPTY_BUFFER;
        if (this._payloadLength) {
          if (this._bufferedBytes < this._payloadLength) {
            this._loop = false;
            return;
          }
          data = this.consume(this._payloadLength);
          if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) {
            unmask(data, this._mask);
          }
        }
        this._mask = void 0;
        if (this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._maxFragments > 0 && ++this._numFragments > this._maxFragments) {
          const error = this.createError(
            RangeError,
            "Too many message fragments",
            false,
            1008,
            "WS_ERR_TOO_MANY_BUFFERED_PARTS"
          );
          cb(error);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING;
          this.decompress(data, cb);
          return;
        }
        if (data.length) {
          this._messageLength = this._totalPayloadLength;
          this._fragments.push(data);
        }
        this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        perMessageDeflate.decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            this._messageLength += buf.length;
            if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
              const error = this.createError(
                RangeError,
                "Max payload size exceeded",
                false,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb);
          if (this._state === GET_INFO) this.startLoop(cb);
        });
      }
      /**
       * Handles a data message.
       *
       * @param {Function} cb Callback
       * @private
       */
      dataMessage(cb) {
        if (!this._fin) {
          this._state = GET_INFO;
          return;
        }
        const messageLength = this._messageLength;
        const fragments = this._fragments;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragmented = 0;
        this._numFragments = 0;
        this._fragments = [];
        if (this._opcode === 2) {
          let data;
          if (this._binaryType === "nodebuffer") {
            data = concat(fragments, messageLength);
          } else if (this._binaryType === "arraybuffer") {
            data = toArrayBuffer(concat(fragments, messageLength));
          } else if (this._binaryType === "blob") {
            data = new Blob(fragments);
          } else {
            data = fragments;
          }
          if (this._allowSynchronousEvents) {
            this.emit("message", data, true);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", data, true);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        } else {
          const buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            const error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              true,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          if (this._state === INFLATING || this._allowSynchronousEvents) {
            this.emit("message", buf, false);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", buf, false);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        }
      }
      /**
       * Handles a control message.
       *
       * @param {Buffer} data Data to handle
       * @return {(Error|RangeError|undefined)} A possible error
       * @private
       */
      controlMessage(data, cb) {
        if (this._opcode === 8) {
          if (data.length === 0) {
            this._loop = false;
            this.emit("conclude", 1005, EMPTY_BUFFER);
            this.end();
          } else {
            const code = data.readUInt16BE(0);
            if (!isValidStatusCode(code)) {
              const error = this.createError(
                RangeError,
                `invalid status code ${code}`,
                true,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            const buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              const error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                true,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = false;
            this.emit("conclude", code, buf);
            this.end();
          }
          this._state = GET_INFO;
          return;
        }
        if (this._allowSynchronousEvents) {
          this.emit(this._opcode === 9 ? "ping" : "pong", data);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit(this._opcode === 9 ? "ping" : "pong", data);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      }
      /**
       * Builds an error object.
       *
       * @param {function(new:Error|RangeError)} ErrorCtor The error constructor
       * @param {String} message The error message
       * @param {Boolean} prefix Specifies whether or not to add a default prefix to
       *     `message`
       * @param {Number} statusCode The status code
       * @param {String} errorCode The exposed error code
       * @return {(Error|RangeError)} The error
       * @private
       */
      createError(ErrorCtor, message, prefix, statusCode, errorCode) {
        this._loop = false;
        this._errored = true;
        const err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message}` : message
        );
        Error.captureStackTrace(err, this.createError);
        err.code = errorCode;
        err[kStatusCode] = statusCode;
        return err;
      }
    };
    module2.exports = Receiver2;
  }
});

// node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "node_modules/ws/lib/sender.js"(exports2, module2) {
    "use strict";
    var { Duplex } = require("stream");
    var { randomFillSync } = require("crypto");
    var {
      types: { isUint8Array }
    } = require("util");
    var PerMessageDeflate2 = require_permessage_deflate();
    var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
    var { isBlob, isValidStatusCode } = require_validation();
    var { mask: applyMask, toBuffer } = require_buffer_util();
    var kByteLength = /* @__PURE__ */ Symbol("kByteLength");
    var maskBuffer = Buffer.alloc(4);
    var RANDOM_POOL_SIZE = 8 * 1024;
    var randomPool;
    var randomPoolPointer = RANDOM_POOL_SIZE;
    var DEFAULT = 0;
    var DEFLATING = 1;
    var GET_BLOB_DATA = 2;
    var Sender2 = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {};
        if (generateMask) {
          this._generateMask = generateMask;
          this._maskBuffer = Buffer.alloc(4);
        }
        this._socket = socket;
        this._firstFragment = true;
        this._compress = false;
        this._bufferedBytes = 0;
        this._queue = [];
        this._state = DEFAULT;
        this.onerror = NOOP;
        this[kWebSocket] = void 0;
      }
      /**
       * Frames a piece of data according to the HyBi WebSocket protocol.
       *
       * @param {(Buffer|String)} data The data to frame
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @return {(Buffer|String)[]} The framed data
       * @public
       */
      static frame(data, options) {
        let mask;
        let merge = false;
        let offset = 2;
        let skipMasking = false;
        if (options.mask) {
          mask = options.maskBuffer || maskBuffer;
          if (options.generateMask) {
            options.generateMask(mask);
          } else {
            if (randomPoolPointer === RANDOM_POOL_SIZE) {
              if (randomPool === void 0) {
                randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
              }
              randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
              randomPoolPointer = 0;
            }
            mask[0] = randomPool[randomPoolPointer++];
            mask[1] = randomPool[randomPoolPointer++];
            mask[2] = randomPool[randomPoolPointer++];
            mask[3] = randomPool[randomPoolPointer++];
          }
          skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
          offset = 6;
        }
        let dataLength;
        if (typeof data === "string") {
          if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) {
            dataLength = options[kByteLength];
          } else {
            data = Buffer.from(data);
            dataLength = data.length;
          }
        } else {
          dataLength = data.length;
          merge = options.mask && options.readOnly && !skipMasking;
        }
        let payloadLength = dataLength;
        if (dataLength >= 65536) {
          offset += 8;
          payloadLength = 127;
        } else if (dataLength > 125) {
          offset += 2;
          payloadLength = 126;
        }
        const target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
        target[0] = options.fin ? options.opcode | 128 : options.opcode;
        if (options.rsv1) target[0] |= 64;
        target[1] = payloadLength;
        if (payloadLength === 126) {
          target.writeUInt16BE(dataLength, 2);
        } else if (payloadLength === 127) {
          target[2] = target[3] = 0;
          target.writeUIntBE(dataLength, 4, 6);
        }
        if (!options.mask) {
          return dataLength ? [target, data] : [target];
        }
        target[1] |= 128;
        target[offset - 4] = mask[0];
        target[offset - 3] = mask[1];
        target[offset - 2] = mask[2];
        target[offset - 1] = mask[3];
        if (!dataLength) return [target];
        if (skipMasking) return [target, data];
        if (merge) {
          applyMask(data, mask, target, offset, dataLength);
          return [target];
        }
        applyMask(data, mask, data, 0, dataLength);
        return [target, data];
      }
      /**
       * Sends a close message to the other peer.
       *
       * @param {Number} [code] The status code component of the body
       * @param {(String|Buffer)} [data] The message component of the body
       * @param {Boolean} [mask=false] Specifies whether or not to mask the message
       * @param {Function} [cb] Callback
       * @public
       */
      close(code, data, mask, cb) {
        let buf;
        if (code === void 0) {
          buf = EMPTY_BUFFER;
        } else if (typeof code !== "number" || !isValidStatusCode(code)) {
          throw new TypeError("First argument must be a valid error code number");
        } else if (data === void 0 || !data.length) {
          buf = Buffer.allocUnsafe(2);
          buf.writeUInt16BE(code, 0);
        } else {
          const length = Buffer.byteLength(data);
          if (length > 123) {
            throw new RangeError("The message must not be greater than 123 bytes");
          }
          buf = Buffer.allocUnsafe(2 + length);
          buf.writeUInt16BE(code, 0);
          if (typeof data === "string") {
            buf.write(data, 2);
          } else if (isUint8Array(data)) {
            buf.set(data, 2);
          } else {
            throw new TypeError("Second argument must be a string or a Uint8Array");
          }
        }
        const options = {
          [kByteLength]: buf.length,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: false,
          rsv1: false
        };
        if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, buf, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(buf, options), cb);
        }
      }
      /**
       * Sends a ping message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      ping(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a pong message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      pong(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a data message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Object} options Options object
       * @param {Boolean} [options.binary=false] Specifies whether `data` is binary
       *     or text
       * @param {Boolean} [options.compress=false] Specifies whether or not to
       *     compress `data`
       * @param {Boolean} [options.fin=false] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Function} [cb] Callback
       * @public
       */
      send(data, options, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        let opcode = options.binary ? 2 : 1;
        let rsv1 = options.compress;
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (this._firstFragment) {
          this._firstFragment = false;
          if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) {
            rsv1 = byteLength >= perMessageDeflate._threshold;
          }
          this._compress = rsv1;
        } else {
          rsv1 = false;
          opcode = 0;
        }
        if (options.fin) this._firstFragment = true;
        const opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, this._compress, opts, cb]);
          } else {
            this.getBlobData(data, this._compress, opts, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, this._compress, opts, cb]);
        } else {
          this.dispatch(data, this._compress, opts, cb);
        }
      }
      /**
       * Gets the contents of a blob as binary data.
       *
       * @param {Blob} blob The blob
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     the data
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      getBlobData(blob, compress, options, cb) {
        this._bufferedBytes += options[kByteLength];
        this._state = GET_BLOB_DATA;
        blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          const data = toBuffer(arrayBuffer);
          if (!compress) {
            this._state = DEFAULT;
            this.sendFrame(_Sender.frame(data, options), cb);
            this.dequeue();
          } else {
            this.dispatch(data, compress, options, cb);
          }
        }).catch((err) => {
          process.nextTick(onError, this, err, cb);
        });
      }
      /**
       * Dispatches a message.
       *
       * @param {(Buffer|String)} data The message to send
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     `data`
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      dispatch(data, compress, options, cb) {
        if (!compress) {
          this.sendFrame(_Sender.frame(data, options), cb);
          return;
        }
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        this._bufferedBytes += options[kByteLength];
        this._state = DEFLATING;
        perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          this._state = DEFAULT;
          options.readOnly = false;
          this.sendFrame(_Sender.frame(buf, options), cb);
          this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        while (this._state === DEFAULT && this._queue.length) {
          const params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength];
          Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength];
        this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {(Buffer | String)[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list, cb) {
        if (list.length === 2) {
          this._socket.cork();
          this._socket.write(list[0]);
          this._socket.write(list[1], cb);
          this._socket.uncork();
        } else {
          this._socket.write(list[0], cb);
        }
      }
    };
    module2.exports = Sender2;
    function callCallbacks(sender, err, cb) {
      if (typeof cb === "function") cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        const params = sender._queue[i];
        const callback = params[params.length - 1];
        if (typeof callback === "function") callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb);
      sender.onerror(err);
    }
  }
});

// node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "node_modules/ws/lib/event-target.js"(exports2, module2) {
    "use strict";
    var { kForOnEventAttribute, kListener } = require_constants();
    var kCode = /* @__PURE__ */ Symbol("kCode");
    var kData = /* @__PURE__ */ Symbol("kData");
    var kError = /* @__PURE__ */ Symbol("kError");
    var kMessage = /* @__PURE__ */ Symbol("kMessage");
    var kReason = /* @__PURE__ */ Symbol("kReason");
    var kTarget = /* @__PURE__ */ Symbol("kTarget");
    var kType = /* @__PURE__ */ Symbol("kType");
    var kWasClean = /* @__PURE__ */ Symbol("kWasClean");
    var Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null;
        this[kType] = type;
      }
      /**
       * @type {*}
       */
      get target() {
        return this[kTarget];
      }
      /**
       * @type {String}
       */
      get type() {
        return this[kType];
      }
    };
    Object.defineProperty(Event.prototype, "target", { enumerable: true });
    Object.defineProperty(Event.prototype, "type", { enumerable: true });
    var CloseEvent = class extends Event {
      /**
       * Create a new `CloseEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {Number} [options.code=0] The status code explaining why the
       *     connection was closed
       * @param {String} [options.reason=''] A human-readable string explaining why
       *     the connection was closed
       * @param {Boolean} [options.wasClean=false] Indicates whether or not the
       *     connection was cleanly closed
       */
      constructor(type, options = {}) {
        super(type);
        this[kCode] = options.code === void 0 ? 0 : options.code;
        this[kReason] = options.reason === void 0 ? "" : options.reason;
        this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
      }
      /**
       * @type {Number}
       */
      get code() {
        return this[kCode];
      }
      /**
       * @type {String}
       */
      get reason() {
        return this[kReason];
      }
      /**
       * @type {Boolean}
       */
      get wasClean() {
        return this[kWasClean];
      }
    };
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
    var ErrorEvent = class extends Event {
      /**
       * Create a new `ErrorEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.error=null] The error that generated this event
       * @param {String} [options.message=''] The error message
       */
      constructor(type, options = {}) {
        super(type);
        this[kError] = options.error === void 0 ? null : options.error;
        this[kMessage] = options.message === void 0 ? "" : options.message;
      }
      /**
       * @type {*}
       */
      get error() {
        return this[kError];
      }
      /**
       * @type {String}
       */
      get message() {
        return this[kMessage];
      }
    };
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
    var MessageEvent = class extends Event {
      /**
       * Create a new `MessageEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.data=null] The message content
       */
      constructor(type, options = {}) {
        super(type);
        this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
    var EventTarget = {
      /**
       * Register an event listener.
       *
       * @param {String} type A string representing the event type to listen for
       * @param {(Function|Object)} handler The listener to add
       * @param {Object} [options] An options object specifies characteristics about
       *     the event listener
       * @param {Boolean} [options.once=false] A `Boolean` indicating that the
       *     listener should be invoked at most once after being added. If `true`,
       *     the listener would be automatically removed when invoked.
       * @public
       */
      addEventListener(type, handler, options = {}) {
        for (const listener of this.listeners(type)) {
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            return;
          }
        }
        let wrapper;
        if (type === "message") {
          wrapper = function onMessage(data, isBinary) {
            const event = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "close") {
          wrapper = function onClose(code, message) {
            const event = new CloseEvent("close", {
              code,
              reason: message.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "error") {
          wrapper = function onError(error) {
            const event = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "open") {
          wrapper = function onOpen() {
            const event = new Event("open");
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else {
          return;
        }
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
        wrapper[kListener] = handler;
        if (options.once) {
          this.once(type, wrapper);
        } else {
          this.on(type, wrapper);
        }
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (const listener of this.listeners(type)) {
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
          }
        }
      }
    };
    module2.exports = {
      CloseEvent,
      ErrorEvent,
      Event,
      EventTarget,
      MessageEvent
    };
    function callListener(listener, thisArg, event) {
      if (typeof listener === "object" && listener.handleEvent) {
        listener.handleEvent.call(listener, event);
      } else {
        listener.call(thisArg, event);
      }
    }
  }
});

// node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "node_modules/ws/lib/extension.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function push(dest, name, elem) {
      if (dest[name] === void 0) dest[name] = [elem];
      else dest[name].push(elem);
    }
    function parse(header) {
      const offers = /* @__PURE__ */ Object.create(null);
      let params = /* @__PURE__ */ Object.create(null);
      let mustUnescape = false;
      let isEscaping = false;
      let inQuotes = false;
      let extensionName;
      let paramName;
      let start = -1;
      let code = -1;
      let end = -1;
      let i = 0;
      for (; i < header.length; i++) {
        code = header.charCodeAt(i);
        if (extensionName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (i !== 0 && (code === 32 || code === 9)) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            const name = header.slice(start, end);
            if (code === 44) {
              push(offers, name, params);
              params = /* @__PURE__ */ Object.create(null);
            } else {
              extensionName = name;
            }
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else if (paramName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (code === 32 || code === 9) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            push(params, header.slice(start, end), true);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            start = end = -1;
          } else if (code === 61 && start !== -1 && end === -1) {
            paramName = header.slice(start, i);
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else {
          if (isEscaping) {
            if (tokenChars[code] !== 1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (start === -1) start = i;
            else if (!mustUnescape) mustUnescape = true;
            isEscaping = false;
          } else if (inQuotes) {
            if (tokenChars[code] === 1) {
              if (start === -1) start = i;
            } else if (code === 34 && start !== -1) {
              inQuotes = false;
              end = i;
            } else if (code === 92) {
              isEscaping = true;
            } else {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
          } else if (code === 34 && header.charCodeAt(i - 1) === 61) {
            inQuotes = true;
          } else if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (start !== -1 && (code === 32 || code === 9)) {
            if (end === -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            let value = header.slice(start, end);
            if (mustUnescape) {
              value = value.replace(/\\/g, "");
              mustUnescape = false;
            }
            push(params, paramName, value);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            paramName = void 0;
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        }
      }
      if (start === -1 || inQuotes || code === 32 || code === 9) {
        throw new SyntaxError("Unexpected end of input");
      }
      if (end === -1) end = i;
      const token2 = header.slice(start, end);
      if (extensionName === void 0) {
        push(offers, token2, params);
      } else {
        if (paramName === void 0) {
          push(params, token2, true);
        } else if (mustUnescape) {
          push(params, paramName, token2.replace(/\\/g, ""));
        } else {
          push(params, paramName, token2);
        }
        push(offers, extensionName, params);
      }
      return offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension2) => {
        let configurations = extensions[extension2];
        if (!Array.isArray(configurations)) configurations = [configurations];
        return configurations.map((params) => {
          return [extension2].concat(
            Object.keys(params).map((k) => {
              let values = params[k];
              if (!Array.isArray(values)) values = [values];
              return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
            })
          ).join("; ");
        }).join(", ");
      }).join(", ");
    }
    module2.exports = { format, parse };
  }
});

// node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "node_modules/ws/lib/websocket.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events");
    var https = require("https");
    var http2 = require("http");
    var net = require("net");
    var querystring = require("querystring");
    var tls = require("tls");
    var { randomBytes, createHash } = require("crypto");
    var { Duplex, Readable } = require("stream");
    var { URL: URL2 } = require("url");
    var PerMessageDeflate2 = require_permessage_deflate();
    var Receiver2 = require_receiver();
    var Sender2 = require_sender();
    var { isBlob } = require_validation();
    var {
      BINARY_TYPES,
      CLOSE_TIMEOUT,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants();
    var {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target();
    var { format, parse } = require_extension();
    var { toBuffer } = require_buffer_util();
    var kAborted = /* @__PURE__ */ Symbol("kAborted");
    var protocolVersions = [8, 13];
    var readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
    var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
    var WebSocket2 = class _WebSocket extends EventEmitter {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address, protocols, options) {
        super();
        this._binaryType = BINARY_TYPES[0];
        this._closeCode = 1006;
        this._closeFrameReceived = false;
        this._closeFrameSent = false;
        this._closeMessage = EMPTY_BUFFER;
        this._closeTimer = null;
        this._errorEmitted = false;
        this._extensions = {};
        this._paused = false;
        this._protocol = "";
        this._readyState = _WebSocket.CONNECTING;
        this._receiver = null;
        this._sender = null;
        this._socket = null;
        if (address !== null) {
          this._bufferedAmount = 0;
          this._isServer = false;
          this._redirects = 0;
          if (protocols === void 0) {
            if (!options || options.protocols === void 0) {
              protocols = [];
            } else if (Array.isArray(options.protocols)) {
              protocols = options.protocols;
            } else {
              protocols = [options.protocols];
            }
          } else if (!Array.isArray(protocols)) {
            if (typeof protocols === "object" && protocols !== null) {
              options = protocols;
              if (options.protocols === void 0) {
                protocols = [];
              } else if (Array.isArray(options.protocols)) {
                protocols = options.protocols;
              } else {
                protocols = [options.protocols];
              }
            } else {
              protocols = [protocols];
            }
          }
          options = initAsClient(this, address, protocols, options);
        } else {
          this._isServer = true;
        }
        if (options.autoPong) {
          this._autoPong = true;
          this._autoPongComplete = () => autoPongComplete(this);
          this._pendingAutoPongs = 0;
          this._maxPendingAutoPongs = options.maxPendingAutoPongs | 0;
        }
        this._closeTimeout = options.closeTimeout;
      }
      /**
       * For historical reasons, the custom "nodebuffer" type is used by the default
       * instead of "blob".
       *
       * @type {String}
       */
      get binaryType() {
        return this._binaryType;
      }
      set binaryType(type) {
        if (!BINARY_TYPES.includes(type)) return;
        this._binaryType = type;
        if (this._receiver) this._receiver._binaryType = type;
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        if (!this._socket) return this._bufferedAmount;
        return this._socket._writableState.length + this._sender._bufferedBytes;
      }
      /**
       * @type {String}
       */
      get extensions() {
        return Object.keys(this._extensions).join();
      }
      /**
       * @type {Boolean}
       */
      get isPaused() {
        return this._paused;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onclose() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onerror() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onopen() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onmessage() {
        return null;
      }
      /**
       * @type {String}
       */
      get protocol() {
        return this._protocol;
      }
      /**
       * @type {Number}
       */
      get readyState() {
        return this._readyState;
      }
      /**
       * @type {String}
       */
      get url() {
        return this._url;
      }
      /**
       * Set up the socket and the internal resources.
       *
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Object} options Options object
       * @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message size
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @private
       */
      setSocket(socket, head, options) {
        const receiver = new Receiver2({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxBufferedChunks: options.maxBufferedChunks,
          maxFragments: options.maxFragments,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        });
        const sender = new Sender2(socket, this._extensions, options.generateMask);
        this._receiver = receiver;
        this._sender = sender;
        this._socket = socket;
        receiver[kWebSocket] = this;
        sender[kWebSocket] = this;
        socket[kWebSocket] = this;
        receiver.on("conclude", receiverOnConclude);
        receiver.on("drain", receiverOnDrain);
        receiver.on("error", receiverOnError);
        receiver.on("message", receiverOnMessage);
        receiver.on("ping", receiverOnPing);
        receiver.on("pong", receiverOnPong);
        sender.onerror = senderOnError;
        if (socket.setTimeout) socket.setTimeout(0);
        if (socket.setNoDelay) socket.setNoDelay();
        if (head.length > 0) socket.unshift(head);
        socket.on("close", socketOnClose);
        socket.on("data", socketOnData);
        socket.on("end", socketOnEnd);
        socket.on("error", socketOnError);
        this._readyState = _WebSocket.OPEN;
        this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED;
          this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        if (this._extensions[PerMessageDeflate2.extensionName]) {
          this._extensions[PerMessageDeflate2.extensionName].cleanup();
        }
        this._receiver.removeAllListeners();
        this._readyState = _WebSocket.CLOSED;
        this.emit("close", this._closeCode, this._closeMessage);
      }
      /**
       * Start a closing handshake.
       *
       *          +----------+   +-----------+   +----------+
       *     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
       *    |     +----------+   +-----------+   +----------+     |
       *          +----------+   +-----------+         |
       * CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
       *          +----------+   +-----------+   |
       *    |           |                        |   +---+        |
       *                +------------------------+-->|fin| - - - -
       *    |         +---+                      |   +---+
       *     - - - - -|fin|<---------------------+
       *              +---+
       *
       * @param {Number} [code] Status code explaining why the connection is closing
       * @param {(String|Buffer)} [data] The reason why the connection is
       *     closing
       * @public
       */
      close(code, data) {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this.readyState === _WebSocket.CLOSING) {
          if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) {
            this._socket.end();
          }
          return;
        }
        this._sender.close(code, data, !this._isServer, (err) => {
          if (err) return;
          this._closeFrameSent = true;
          if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) {
            this._socket.end();
          }
        });
        this._readyState = _WebSocket.CLOSING;
        setCloseTimer(this);
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = true;
        this._socket.pause();
      }
      /**
       * Send a ping.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the ping is sent
       * @public
       */
      ping(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.ping(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Send a pong.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the pong is sent
       * @public
       */
      pong(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = false;
        if (!this._receiver._writableState.needDrain) this._socket.resume();
      }
      /**
       * Send a data message.
       *
       * @param {*} data The message to send
       * @param {Object} [options] Options object
       * @param {Boolean} [options.binary] Specifies whether `data` is binary or
       *     text
       * @param {Boolean} [options.compress] Specifies whether or not to compress
       *     `data`
       * @param {Boolean} [options.fin=true] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when data is written out
       * @public
       */
      send(data, options, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof options === "function") {
          cb = options;
          options = {};
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        const opts = {
          binary: typeof data !== "string",
          mask: !this._isServer,
          compress: true,
          fin: true,
          ...options
        };
        if (!this._extensions[PerMessageDeflate2.extensionName]) {
          opts.compress = false;
        }
        this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this._socket) {
          this._readyState = _WebSocket.CLOSING;
          this._socket.destroy();
        }
      }
    };
    Object.defineProperty(WebSocket2, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2.prototype, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2.prototype, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    [
      "binaryType",
      "bufferedAmount",
      "extensions",
      "isPaused",
      "protocol",
      "readyState",
      "url"
    ].forEach((property) => {
      Object.defineProperty(WebSocket2.prototype, property, { enumerable: true });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket2.prototype, `on${method}`, {
        enumerable: true,
        get() {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) return listener[kListener];
          }
          return null;
        },
        set(handler) {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          }
          if (typeof handler !== "function") return;
          this.addEventListener(method, handler, {
            [kForOnEventAttribute]: true
          });
        }
      });
    });
    WebSocket2.prototype.addEventListener = addEventListener;
    WebSocket2.prototype.removeEventListener = removeEventListener;
    module2.exports = WebSocket2;
    function initAsClient(websocket, address, protocols, options) {
      const opts = {
        allowSynchronousEvents: true,
        autoPong: true,
        closeTimeout: CLOSE_TIMEOUT,
        protocolVersion: protocolVersions[1],
        maxBufferedChunks: 256 * 1024,
        maxFragments: 16 * 1024,
        maxPayload: 100 * 1024 * 1024,
        maxPendingAutoPongs: 60,
        skipUTF8Validation: false,
        perMessageDeflate: true,
        followRedirects: false,
        maxRedirects: 10,
        ...options,
        socketPath: void 0,
        hostname: void 0,
        protocol: void 0,
        protocols: void 0,
        timeout: void 0,
        method: "GET",
        host: void 0,
        path: void 0,
        port: void 0
      };
      if (!protocolVersions.includes(opts.protocolVersion)) {
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      }
      let parsedUrl;
      if (address instanceof URL2) {
        parsedUrl = address;
      } else {
        try {
          parsedUrl = new URL2(address);
        } catch {
          throw new SyntaxError(`Invalid URL: ${address}`);
        }
      }
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        parsedUrl = new URL2(parsedUrl);
        parsedUrl.protocol = parsedUrl.protocol === "http:" ? "ws:" : "wss:";
      }
      websocket._url = parsedUrl.href;
      const isSecure = parsedUrl.protocol === "wss:";
      const isIpcUrl = parsedUrl.protocol === "ws+unix:";
      let invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) {
        invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`;
      } else if (isIpcUrl && !parsedUrl.pathname) {
        invalidUrlMessage = "The URL's pathname is empty";
      } else if (parsedUrl.hash) {
        invalidUrlMessage = "The URL contains a fragment identifier";
      }
      if (invalidUrlMessage) {
        const err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0) {
          throw err;
        } else {
          emitErrorAndClose(websocket, err);
          return;
        }
      }
      const defaultPort = isSecure ? 443 : 80;
      const key = randomBytes(16).toString("base64");
      const request = isSecure ? https.request : http2.request;
      const protocolSet = /* @__PURE__ */ new Set();
      let perMessageDeflate;
      opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
      opts.defaultPort = opts.defaultPort || defaultPort;
      opts.port = parsedUrl.port || defaultPort;
      opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
      opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key,
        Connection: "Upgrade",
        Upgrade: "websocket"
      };
      opts.path = parsedUrl.pathname + parsedUrl.search;
      opts.timeout = opts.handshakeTimeout;
      if (opts.perMessageDeflate) {
        perMessageDeflate = new PerMessageDeflate2({
          ...opts.perMessageDeflate,
          isServer: false,
          maxPayload: opts.maxPayload
        });
        opts.headers["Sec-WebSocket-Extensions"] = format({
          [PerMessageDeflate2.extensionName]: perMessageDeflate.offer()
        });
      }
      if (protocols.length) {
        for (const protocol of protocols) {
          if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) {
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          }
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin) {
        if (opts.protocolVersion < 13) {
          opts.headers["Sec-WebSocket-Origin"] = opts.origin;
        } else {
          opts.headers.Origin = opts.origin;
        }
      }
      if (parsedUrl.username || parsedUrl.password) {
        const username = querystring.unescape(parsedUrl.username);
        const password = querystring.unescape(parsedUrl.password);
        opts.auth = `${username}:${password}`;
      }
      if (isIpcUrl) {
        const i = opts.path.indexOf(":");
        if (i === -1) {
          opts.socketPath = opts.path;
          opts.path = "";
        } else {
          opts.socketPath = opts.path.slice(0, i);
          opts.path = opts.path.slice(i + 1);
        }
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl;
          websocket._originalSecure = isSecure;
          websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          const headers = options && options.headers;
          options = { ...options, headers: {} };
          if (headers) {
            for (const [key2, value] of Object.entries(headers)) {
              options.headers[key2.toLowerCase()] = value;
            }
          }
        } else if (websocket.listenerCount("redirect") === 0) {
          const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
          if (!isSameHost || websocket._originalSecure && !isSecure) {
            delete opts.headers.authorization;
            delete opts.headers.cookie;
            if (!isSameHost) delete opts.headers.host;
            opts.auth = void 0;
          }
        }
        if (opts.auth && !options.headers.authorization) {
          options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
        }
        try {
          req = websocket._req = request(opts);
        } catch (err) {
          if (websocket._redirects === 0) throw err;
          emitErrorAndClose(websocket, err);
          return;
        }
        if (websocket._redirects) {
          websocket.emit("redirect", websocket.url, req);
        }
      } else {
        req = websocket._req = request(opts);
      }
      if (opts.timeout) {
        req.on("timeout", () => {
          abortHandshake(websocket, req, "Opening handshake has timed out");
        });
      }
      req.on("error", (err) => {
        if (req === null || req[kAborted]) return;
        req = websocket._req = null;
        emitErrorAndClose(websocket, err);
      });
      req.on("information", (info) => {
        if (req[kAborted]) return;
        abortHandshake(
          websocket,
          req,
          `Unexpected server response: ${info.statusCode}`
        );
      });
      req.on("response", (res) => {
        if (req[kAborted]) return;
        const location = res.headers.location;
        const statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL2(location, address);
          } catch (e) {
            const err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else if (!websocket.emit("unexpected-response", req, res)) {
          abortHandshake(
            websocket,
            req,
            `Unexpected server response: ${res.statusCode}`
          );
        }
      });
      req.on("upgrade", (res, socket, head) => {
        if (req[kAborted]) return;
        websocket.emit("upgrade", res);
        if (websocket.readyState !== WebSocket2.CONNECTING) return;
        req = websocket._req = null;
        const upgrade = res.headers.upgrade;
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        const serverProt = res.headers["sec-websocket-protocol"];
        let protError;
        if (serverProt !== void 0) {
          if (!protocolSet.size) {
            protError = "Server sent a subprotocol but none was requested";
          } else if (!protocolSet.has(serverProt)) {
            protError = "Server sent an invalid subprotocol";
          }
        } else if (protocolSet.size) {
          protError = "Server sent no subprotocol";
        }
        if (protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        if (serverProt) websocket._protocol = serverProt;
        const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            const message = "Server sent a Sec-WebSocket-Extensions header but no extension was requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          let extensions;
          try {
            extensions = parse(secWebSocketExtensions);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          const extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate2.extensionName) {
            const message = "Server indicated an extension that was not requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate2.extensionName]);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          websocket._extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
        }
        websocket.setSocket(socket, head, {
          allowSynchronousEvents: opts.allowSynchronousEvents,
          generateMask: opts.generateMask,
          maxBufferedChunks: opts.maxBufferedChunks,
          maxFragments: opts.maxFragments,
          maxPayload: opts.maxPayload,
          skipUTF8Validation: opts.skipUTF8Validation
        });
      });
      if (opts.finishRequest) {
        opts.finishRequest(req, websocket);
      } else {
        req.end();
      }
      return opts;
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket2.CLOSING;
      websocket._errorEmitted = true;
      websocket.emit("error", err);
      websocket.emitClose();
    }
    function netConnect(options) {
      options.path = options.socketPath;
      return net.connect(options);
    }
    function tlsConnect(options) {
      options.path = void 0;
      if (!options.servername && options.servername !== "") {
        options.servername = net.isIP(options.host) ? "" : options.host;
      }
      return tls.connect(options);
    }
    function abortHandshake(websocket, stream, message) {
      websocket._readyState = WebSocket2.CLOSING;
      const err = new Error(message);
      Error.captureStackTrace(err, abortHandshake);
      if (stream.setHeader) {
        stream[kAborted] = true;
        stream.abort();
        if (stream.socket && !stream.socket.destroyed) {
          stream.socket.destroy();
        }
        process.nextTick(emitErrorAndClose, websocket, err);
      } else {
        stream.destroy(err);
        stream.once("error", websocket.emit.bind(websocket, "error"));
        stream.once("close", websocket.emitClose.bind(websocket));
      }
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        const length = isBlob(data) ? data.size : toBuffer(data).length;
        if (websocket._socket) websocket._sender._bufferedBytes += length;
        else websocket._bufferedAmount += length;
      }
      if (cb) {
        const err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code, reason) {
      const websocket = this[kWebSocket];
      websocket._closeFrameReceived = true;
      websocket._closeCode = code;
      if (reason.length === 0) {
        websocket._closeMessage = EMPTY_BUFFER;
      } else {
        websocket._closeMessage = Buffer.allocUnsafeSlow(reason.length);
        websocket._closeMessage.set(reason);
      }
      if (websocket._socket[kWebSocket] === void 0) return;
      websocket._socket.removeListener("data", socketOnData);
      process.nextTick(resume, websocket._socket);
      if (code === 1005) websocket.close();
      else websocket.close(code, reason);
    }
    function receiverOnDrain() {
      const websocket = this[kWebSocket];
      if (!websocket.isPaused) websocket._socket.resume();
    }
    function receiverOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket._socket[kWebSocket] !== void 0) {
        websocket._socket.removeListener("data", socketOnData);
        process.nextTick(resume, websocket._socket);
        websocket.close(err[kStatusCode]);
      }
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      const websocket = this[kWebSocket];
      if (websocket._autoPong && websocket.readyState === WebSocket2.OPEN) {
        if (websocket._maxPendingAutoPongs > 0 && websocket._pendingAutoPongs >= websocket._maxPendingAutoPongs) {
          websocket.terminate();
        } else {
          websocket._pendingAutoPongs++;
          websocket.pong(data, !this._isServer, websocket._autoPongComplete);
        }
      }
      websocket.emit("ping", data);
    }
    function autoPongComplete(websocket) {
      websocket._pendingAutoPongs--;
    }
    function receiverOnPong(data) {
      this[kWebSocket].emit("pong", data);
    }
    function resume(stream) {
      stream.resume();
    }
    function senderOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket.readyState === WebSocket2.CLOSED) return;
      if (websocket.readyState === WebSocket2.OPEN) {
        websocket._readyState = WebSocket2.CLOSING;
        setCloseTimer(websocket);
      }
      this._socket.end();
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        websocket._closeTimeout
      );
    }
    function socketOnClose() {
      const websocket = this[kWebSocket];
      this.removeListener("close", socketOnClose);
      this.removeListener("data", socketOnData);
      this.removeListener("end", socketOnEnd);
      websocket._readyState = WebSocket2.CLOSING;
      if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
        const chunk = this.read(this._readableState.length);
        websocket._receiver.write(chunk);
      }
      websocket._receiver.end();
      this[kWebSocket] = void 0;
      clearTimeout(websocket._closeTimer);
      if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) {
        websocket.emitClose();
      } else {
        websocket._receiver.on("error", receiverOnFinish);
        websocket._receiver.on("finish", receiverOnFinish);
      }
    }
    function socketOnData(chunk) {
      if (!this[kWebSocket]._receiver.write(chunk)) {
        this.pause();
      }
    }
    function socketOnEnd() {
      const websocket = this[kWebSocket];
      websocket._readyState = WebSocket2.CLOSING;
      websocket._receiver.end();
      this.end();
    }
    function socketOnError() {
      const websocket = this[kWebSocket];
      this.removeListener("error", socketOnError);
      this.on("error", NOOP);
      if (websocket) {
        websocket._readyState = WebSocket2.CLOSING;
        this.destroy();
      }
    }
  }
});

// node_modules/ws/lib/stream.js
var require_stream = __commonJS({
  "node_modules/ws/lib/stream.js"(exports2, module2) {
    "use strict";
    var WebSocket2 = require_websocket();
    var { Duplex } = require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      if (!this.destroyed && this._writableState.finished) {
        this.destroy();
      }
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError);
      this.destroy();
      if (this.listenerCount("error") === 0) {
        this.emit("error", err);
      }
    }
    function createWebSocketStream2(ws, options) {
      let terminateOnDestroy = true;
      const duplex = new Duplex({
        ...options,
        autoDestroy: false,
        emitClose: false,
        objectMode: false,
        writableObjectMode: false
      });
      ws.on("message", function message(msg, isBinary) {
        const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        if (!duplex.push(data)) ws.pause();
      });
      ws.once("error", function error(err) {
        if (duplex.destroyed) return;
        terminateOnDestroy = false;
        duplex.destroy(err);
      });
      ws.once("close", function close() {
        if (duplex.destroyed) return;
        duplex.push(null);
      });
      duplex._destroy = function(err, callback) {
        if (ws.readyState === ws.CLOSED) {
          callback(err);
          process.nextTick(emitClose, duplex);
          return;
        }
        let called = false;
        ws.once("error", function error(err2) {
          called = true;
          callback(err2);
        });
        ws.once("close", function close() {
          if (!called) callback(err);
          process.nextTick(emitClose, duplex);
        });
        if (terminateOnDestroy) ws.terminate();
      };
      duplex._final = function(callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._final(callback);
          });
          return;
        }
        if (ws._socket === null) return;
        if (ws._socket._writableState.finished) {
          callback();
          if (duplex._readableState.endEmitted) duplex.destroy();
        } else {
          ws._socket.once("finish", function finish() {
            callback();
          });
          ws.close();
        }
      };
      duplex._read = function() {
        if (ws.isPaused) ws.resume();
      };
      duplex._write = function(chunk, encoding, callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws.send(chunk, callback);
      };
      duplex.on("end", duplexOnEnd);
      duplex.on("error", duplexOnError);
      return duplex;
    }
    module2.exports = createWebSocketStream2;
  }
});

// node_modules/ws/lib/subprotocol.js
var require_subprotocol = __commonJS({
  "node_modules/ws/lib/subprotocol.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function parse(header) {
      const protocols = /* @__PURE__ */ new Set();
      let start = -1;
      let end = -1;
      let i = 0;
      for (i; i < header.length; i++) {
        const code = header.charCodeAt(i);
        if (end === -1 && tokenChars[code] === 1) {
          if (start === -1) start = i;
        } else if (i !== 0 && (code === 32 || code === 9)) {
          if (end === -1 && start !== -1) end = i;
        } else if (code === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          const protocol2 = header.slice(start, end);
          if (protocols.has(protocol2)) {
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          }
          protocols.add(protocol2);
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      }
      if (start === -1 || end !== -1) {
        throw new SyntaxError("Unexpected end of input");
      }
      const protocol = header.slice(start, i);
      if (protocols.has(protocol)) {
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      }
      protocols.add(protocol);
      return protocols;
    }
    module2.exports = { parse };
  }
});

// node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "node_modules/ws/lib/websocket-server.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events");
    var http2 = require("http");
    var { Duplex } = require("stream");
    var { createHash } = require("crypto");
    var extension2 = require_extension();
    var PerMessageDeflate2 = require_permessage_deflate();
    var subprotocol2 = require_subprotocol();
    var WebSocket2 = require_websocket();
    var { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants();
    var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
    var RUNNING = 0;
    var CLOSING = 1;
    var CLOSED = 2;
    var WebSocketServer2 = class extends EventEmitter {
      /**
       * Create a `WebSocketServer` instance.
       *
       * @param {Object} options Configuration options
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Boolean} [options.autoPong=true] Specifies whether or not to
       *     automatically send a pong in response to a ping
       * @param {Number} [options.backlog=511] The maximum length of the queue of
       *     pending connections
       * @param {Boolean} [options.clientTracking=true] Specifies whether or not to
       *     track clients
       * @param {Number} [options.closeTimeout=30000] Duration in milliseconds to
       *     wait for the closing handshake to finish after `websocket.close()` is
       *     called
       * @param {Function} [options.handleProtocols] A hook to handle protocols
       * @param {String} [options.host] The hostname where to bind the server
       * @param {Number} [options.maxBufferedChunks=262144] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=16384] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=104857600] The maximum allowed message
       *     size
       * @param {Number} [options.maxPendingAutoPongs=60] The maximum number of
       *     pending automatic pongs
       * @param {Boolean} [options.noServer=false] Enable no server mode
       * @param {String} [options.path] Accept only connections matching this path
       * @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
       *     permessage-deflate
       * @param {Number} [options.port] The port where to bind the server
       * @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
       *     server to use
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @param {Function} [options.verifyClient] A hook to reject connections
       * @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
       *     class to use. It must be the `WebSocket` class or class that extends it
       * @param {Function} [callback] A listener for the `listening` event
       */
      constructor(options, callback) {
        super();
        options = {
          allowSynchronousEvents: true,
          autoPong: true,
          maxBufferedChunks: 256 * 1024,
          maxFragments: 16 * 1024,
          maxPayload: 100 * 1024 * 1024,
          maxPendingAutoPongs: 60,
          skipUTF8Validation: false,
          perMessageDeflate: false,
          handleProtocols: null,
          clientTracking: true,
          closeTimeout: CLOSE_TIMEOUT,
          verifyClient: null,
          noServer: false,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket: WebSocket2,
          ...options
        };
        if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) {
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        }
        if (options.port != null) {
          this._server = http2.createServer((req, res) => {
            const body = http2.STATUS_CODES[426];
            res.writeHead(426, {
              Connection: "Upgrade",
              "Content-Length": body.length,
              "Content-Type": "text/plain",
              Upgrade: "websocket"
            });
            res.end(body);
          });
          this._server.listen(
            options.port,
            options.host,
            options.backlog,
            callback
          );
        } else if (options.server) {
          this._server = options.server;
        }
        if (this._server) {
          const emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        if (options.perMessageDeflate === true) options.perMessageDeflate = {};
        if (options.clientTracking) {
          this.clients = /* @__PURE__ */ new Set();
          this._shouldEmitClose = false;
        }
        this.options = options;
        this._state = RUNNING;
      }
      /**
       * Returns the bound address, the address family name, and port of the server
       * as reported by the operating system if listening on an IP socket.
       * If the server is listening on a pipe or UNIX domain socket, the name is
       * returned as a string.
       *
       * @return {(Object|String|null)} The address of the server
       * @public
       */
      address() {
        if (this.options.noServer) {
          throw new Error('The server is operating in "noServer" mode');
        }
        if (!this._server) return null;
        return this._server.address();
      }
      /**
       * Stop the server from accepting new connections and emit the `'close'` event
       * when all existing connections are closed.
       *
       * @param {Function} [cb] A one-time listener for the `'close'` event
       * @public
       */
      close(cb) {
        if (this._state === CLOSED) {
          if (cb) {
            this.once("close", () => {
              cb(new Error("The server is not running"));
            });
          }
          process.nextTick(emitClose, this);
          return;
        }
        if (cb) this.once("close", cb);
        if (this._state === CLOSING) return;
        this._state = CLOSING;
        if (this.options.noServer || this.options.server) {
          if (this._server) {
            this._removeListeners();
            this._removeListeners = this._server = null;
          }
          if (this.clients) {
            if (!this.clients.size) {
              process.nextTick(emitClose, this);
            } else {
              this._shouldEmitClose = true;
            }
          } else {
            process.nextTick(emitClose, this);
          }
        } else {
          const server2 = this._server;
          this._removeListeners();
          this._removeListeners = this._server = null;
          server2.close(() => {
            emitClose(this);
          });
        }
      }
      /**
       * See if a given request should be handled by this server instance.
       *
       * @param {http.IncomingMessage} req Request object to inspect
       * @return {Boolean} `true` if the request is valid, else `false`
       * @public
       */
      shouldHandle(req) {
        if (this.options.path) {
          const index = req.url.indexOf("?");
          const pathname = index !== -1 ? req.url.slice(0, index) : req.url;
          if (pathname !== this.options.path) return false;
        }
        return true;
      }
      /**
       * Handle a HTTP Upgrade request.
       *
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @public
       */
      handleUpgrade(req, socket, head, cb) {
        socket.on("error", socketOnError);
        const key = req.headers["sec-websocket-key"];
        const upgrade = req.headers.upgrade;
        const version = req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          const message = "Invalid HTTP method";
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, message, {
            Allow: "GET"
          });
          return;
        }
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          const message = "Invalid Upgrade header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (key === void 0 || !keyRegex.test(key)) {
          const message = "Missing or invalid Sec-WebSocket-Key header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (version !== "13" && version !== "8") {
          const message = "Missing or invalid Sec-WebSocket-Version header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message, {
            "Sec-WebSocket-Version": "13, 8"
          });
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
        let protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0) {
          try {
            protocols = subprotocol2.parse(secWebSocketProtocol);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Protocol header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
        const extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          const perMessageDeflate = new PerMessageDeflate2({
            ...this.options.perMessageDeflate,
            isServer: true,
            maxPayload: this.options.maxPayload
          });
          try {
            const offers = extension2.parse(secWebSocketExtensions);
            if (offers[PerMessageDeflate2.extensionName]) {
              perMessageDeflate.accept(offers[PerMessageDeflate2.extensionName]);
              extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
            }
          } catch (err) {
            const message = "Invalid or unacceptable Sec-WebSocket-Extensions header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        if (this.options.verifyClient) {
          const info = {
            origin: req.headers[`${version === "8" ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info, (verified, code, message, headers) => {
              if (!verified) {
                return abortHandshake(socket, code || 401, message, headers);
              }
              this.completeUpgrade(
                extensions,
                key,
                protocols,
                req,
                socket,
                head,
                cb
              );
            });
            return;
          }
          if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
        }
        this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
      }
      /**
       * Upgrade the connection to WebSocket.
       *
       * @param {Object} extensions The accepted extensions
       * @param {String} key The value of the `Sec-WebSocket-Key` header
       * @param {Set} protocols The subprotocols
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @throws {Error} If called more than once with the same socket
       * @private
       */
      completeUpgrade(extensions, key, protocols, req, socket, head, cb) {
        if (!socket.readable || !socket.writable) return socket.destroy();
        if (socket[kWebSocket]) {
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        }
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        const headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${digest}`
        ];
        const ws = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          if (protocol) {
            headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
            ws._protocol = protocol;
          }
        }
        if (extensions[PerMessageDeflate2.extensionName]) {
          const params = extensions[PerMessageDeflate2.extensionName].params;
          const value = extension2.format({
            [PerMessageDeflate2.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`);
          ws._extensions = extensions;
        }
        this.emit("headers", headers, req);
        socket.write(headers.concat("\r\n").join("\r\n"));
        socket.removeListener("error", socketOnError);
        ws.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxBufferedChunks: this.options.maxBufferedChunks,
          maxFragments: this.options.maxFragments,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        });
        if (this.clients) {
          this.clients.add(ws);
          ws.on("close", () => {
            this.clients.delete(ws);
            if (this._shouldEmitClose && !this.clients.size) {
              process.nextTick(emitClose, this);
            }
          });
        }
        cb(ws, req);
      }
    };
    module2.exports = WebSocketServer2;
    function addListeners(server2, map) {
      for (const event of Object.keys(map)) server2.on(event, map[event]);
      return function removeListeners() {
        for (const event of Object.keys(map)) {
          server2.removeListener(event, map[event]);
        }
      };
    }
    function emitClose(server2) {
      server2._state = CLOSED;
      server2.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code, message, headers) {
      message = message || http2.STATUS_CODES[code];
      headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message),
        ...headers
      };
      socket.once("finish", socket.destroy);
      socket.end(
        `HTTP/1.1 ${code} ${http2.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message
      );
    }
    function abortHandshakeOrEmitwsClientError(server2, req, socket, code, message, headers) {
      if (server2.listenerCount("wsClientError")) {
        const err = new Error(message);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
        server2.emit("wsClientError", err, socket, req);
      } else {
        abortHandshake(socket, code, message, headers);
      }
    }
  }
});

// build/luna-embed.js
globalThis.__TS_LUNA = { "store.json": '{"name":"TidalSync","description":"\xC9coute Tidal synchronis\xE9e entre amis","type":"module","scripts":{"build":"rimraf ./dist && tsx esbuild.config.ts"},"devDependencies":{"@inrixia/helpers":"^3.21.2","@types/node":"^25.0.10","@types/react":"^19.2.9","@types/react-dom":"^19.2.3","luna":"github:Inrixia/TidaLuna","oby":"^15.1.2","rimraf":"^6.1.2","tsx":"^4.21.0","typescript":"^5.9.3"},"plugins":["TidalSync.mjs"]}', "TidalSync.json": `{"name":"TidalSync","description":"\xC9coute Tidal synchronis\xE9e avec tes amis : salles, file d'attente commune, chat, mode DJ. Ouvre la page avec Ctrl+Shift+Y ou via le menu de ton profil.","author":{"name":"TidalSync"},"exports":"./src/index.tsx","hash":"HZMD0JuhUQ4"}`, "TidalSync.mjs": 'var be=Object.create;var Kt=Object.defineProperty;var xe=Object.getOwnPropertyDescriptor;var ve=Object.getOwnPropertyNames;var ye=Object.getPrototypeOf,he=Object.prototype.hasOwnProperty;var lt=(t,n)=>()=>{try{return n||t((n={exports:{}}).exports,n),n.exports}catch(s){throw n=0,s}};var we=(t,n,s,o)=>{if(n&&typeof n=="object"||typeof n=="function")for(let a of ve(n))!he.call(t,a)&&a!==s&&Kt(t,a,{get:()=>n[a],enumerable:!(o=xe(n,a))||o.enumerable});return t};var E=(t,n,s)=>(s=t!=null?be(ye(t)):{},we(n||!t||!t.__esModule?Kt(s,"default",{value:t,enumerable:!0}):s,t));var tt=lt((en,vt)=>{vt.exports=luna?.core?.modules?.["@luna/lib"];if(vt.exports===void 0)throw new Error("Cannot find module @luna/lib in luna.core.modules");luna.core.LunaPlugin.getByName("@luna/lib")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var Vt=lt((nn,yt)=>{yt.exports=luna?.core?.modules?.["@luna/ui"];if(yt.exports===void 0)throw new Error("Cannot find module @luna/ui in luna.core.modules");luna.core.LunaPlugin.getByName("@luna/ui")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var dt=lt((sn,ht)=>{ht.exports=luna?.core?.modules?.react;if(ht.exports===void 0)throw new Error("Cannot find module react in luna.core.modules");luna.core.LunaPlugin.getByName("react")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var kt=lt((an,wt)=>{wt.exports=luna?.core?.modules?.["@luna/core"];if(wt.exports===void 0)throw new Error("Cannot find module @luna/core in luna.core.modules");luna.core.LunaPlugin.getByName("@luna/core")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var Cn=E(tt()),C=E(tt()),I=E(Vt()),z=E(dt());var Qt=\'.ts-root{--ts-bg:#0d0d10;--ts-panel:rgba(24, 24, 30, 0.72);--ts-panel-solid:#18181e;--ts-panel2:rgba(255, 255, 255, 0.06);--ts-panel3:rgba(255, 255, 255, 0.1);--ts-line:rgba(255, 255, 255, 0.08);--ts-text:#f4f4f6;--ts-muted:#9b9ba8;--ts-accent:#33ffee;--ts-good:#4ade80;--ts-warn:#ffb347;--ts-bad:#ff5c6c;--ts-radius:14px;color:var(--ts-text);font-size:14px;line-height:1.45;height:100%;min-height:calc(100vh - 160px);position:relative;box-sizing:border-box}.ts-root *,.ts-root ::after,.ts-root ::before{box-sizing:border-box}#ts-float .ts-dot,.ts-root .ts-dot{width:8px;height:8px;border-radius:50%;background:#6b6b78;display:inline-block;flex:none}.ts-online,.ts-synced{background:var(--ts-good,#4ade80)!important}.ts-connecting,.ts-reconnecting,.ts-syncing{background:var(--ts-warn,#ffb347)!important}.ts-error,.ts-noTidal{background:var(--ts-bad,#ff5c6c)!important}.ts-root button{font:inherit;color:var(--ts-text);background:var(--ts-panel2);border:1px solid var(--ts-line);border-radius:999px;padding:7px 14px;cursor:pointer;transition:background .15s,border-color .15s,transform .1s,opacity .15s;white-space:nowrap}.ts-root button:hover:not(:disabled){background:var(--ts-panel3)}.ts-root button:active:not(:disabled){transform:scale(.97)}.ts-root button:disabled{opacity:.35;cursor:not-allowed}.ts-root .ts-primary{background:var(--ts-accent);color:#050505;border-color:transparent;font-weight:650}.ts-root .ts-primary:hover:not(:disabled){background:var(--ts-accent);filter:brightness(1.1)}.ts-root .ts-ghost{background:0 0;border-color:var(--ts-line)}.ts-root .ts-icon{background:0 0;border-color:transparent;color:var(--ts-muted);padding:5px 9px}.ts-root .ts-icon:hover:not(:disabled){color:var(--ts-text);background:var(--ts-panel2)}.ts-root .ts-block{width:100%;padding:10px 14px}.ts-root input:not([type=checkbox]){font:inherit;color:var(--ts-text);background:rgba(255,255,255,.05);border:1px solid var(--ts-line);border-radius:10px;padding:10px 12px;width:100%;outline:0;transition:border-color .15s,background .15s}.ts-root input:not([type=checkbox]):focus{border-color:var(--ts-accent);background:rgba(255,255,255,.08)}.ts-root input::placeholder{color:#6e6e7a}.ts-root label{display:block;margin:14px 0 6px;color:var(--ts-muted);font-size:12px;font-weight:500}.ts-root h2{font-size:12px;text-transform:uppercase;letter-spacing:.09em;color:var(--ts-muted);margin:0 0 12px;font-weight:650}.ts-root details summary{cursor:pointer;list-style:none}.ts-root details summary::-webkit-details-marker{display:none}.ts-row{display:flex;gap:8px;align-items:center}.ts-hint{color:var(--ts-muted);font-size:12px;margin-top:6px}.ts-muted{color:var(--ts-muted)}.ts-warn-text{color:var(--ts-warn)}.ts-bad-text{color:var(--ts-bad)}.ts-empty{color:var(--ts-muted);font-size:13px;padding:14px 4px}.ts-card{background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);padding:18px;backdrop-filter:blur(18px)}.ts-avatar{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;color:#0b0b0e;font-weight:750;flex:none;letter-spacing:-.02em;user-select:none}.ts-th{border-radius:8px;background:var(--ts-panel3) center/cover;flex:none;display:flex;align-items:center;justify-content:center;color:var(--ts-muted);position:relative;overflow:hidden}.ts-eq{position:absolute;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;gap:2px;padding-bottom:28%}.ts-eq i{width:3px;background:var(--ts-accent);border-radius:2px;animation:ts-eq .9s ease-in-out infinite}.ts-eq i:nth-child(2){animation-delay:-.3s}.ts-eq i:nth-child(3){animation-delay:-.6s}@keyframes ts-eq{0%,100%{height:20%}50%{height:55%}}.ts-seg{display:flex;background:rgba(255,255,255,.05);border:1px solid var(--ts-line);border-radius:999px;padding:3px;gap:3px;margin-top:10px}.ts-root .ts-seg button{flex:1;border:none;background:0 0;padding:6px 10px;color:var(--ts-muted)}.ts-root .ts-seg button.ts-on{background:var(--ts-panel3);color:var(--ts-text)}.ts-chip{font-size:12px!important;padding:4px 10px!important}.ts-chip-wrap{display:inline-flex;align-items:center;background:var(--ts-panel2);border:1px solid var(--ts-line);border-radius:999px;transition:border-color .15s}.ts-chip-wrap:hover{border-color:rgba(255,255,255,.18)}.ts-root .ts-chip-wrap .ts-chip{background:0 0;border:none;padding-right:4px!important}.ts-root .ts-chip-x{background:0 0;border:none;color:var(--ts-muted);font-size:10px;padding:4px 9px 4px 5px;border-radius:0 999px 999px 0;opacity:.55}.ts-root .ts-chip-x:hover:not(:disabled){background:rgba(255,92,108,.15);color:var(--ts-bad);opacity:1}.ts-root .ts-link{background:0 0;border:none;color:var(--ts-muted);font-size:12px;padding:4px 6px;text-decoration:underline;text-underline-offset:2px}.ts-root .ts-link:hover:not(:disabled){background:0 0;color:var(--ts-text)}.ts-chip b{color:var(--ts-accent);font-family:ui-monospace,monospace;margin-left:4px}.ts-banner{border-radius:12px;padding:10px 14px;font-size:13px}.ts-banner.ts-bad{background:rgba(255,92,108,.12);color:#ffb3bb;border:1px solid rgba(255,92,108,.25)}.ts-banner.ts-warn{background:rgba(255,179,71,.1);color:#ffd59c;border:1px solid rgba(255,179,71,.25)}.ts-spin{display:inline-block;animation:ts-spin 1s linear infinite}@keyframes ts-spin{to{transform:rotate(360deg)}}.ts-center{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:60vh}.ts-spinner{width:36px;height:36px;border-radius:50%;border:3px solid var(--ts-panel3);border-top-color:var(--ts-accent);animation:ts-spin .9s linear infinite}.ts-lobby{max-width:880px;margin:0 auto;padding:28px 24px 60px;display:flex;flex-direction:column;gap:18px}.ts-hero-title{text-align:center;padding:10px 0 4px}.ts-logo-big{font-size:40px;font-weight:800;letter-spacing:-.03em}.ts-logo span,.ts-logo-big span{color:#3fe}.ts-hero-title p{color:var(--ts-muted);margin:6px 0 0;font-size:15px}.ts-namebar{display:flex;align-items:center;gap:14px;background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);padding:12px 16px}.ts-namebar label{margin:0 0 4px!important}.ts-lobby-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}.ts-action{display:flex;flex-direction:column;gap:10px;position:relative;overflow:hidden}.ts-action h2{margin-bottom:2px;color:var(--ts-text);font-size:16px;letter-spacing:-.01em;text-transform:none}.ts-action-icon{width:40px;height:40px;border-radius:12px;background:rgba(51,255,238,.12);color:#3fe;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800}.ts-action .ts-block{margin-top:auto}.ts-action .ts-hint{margin-top:-4px}.ts-root .ts-code-input{font-family:ui-monospace,"SF Mono",Menlo,monospace!important;font-size:30px!important;letter-spacing:.35em;text-align:center;padding:14px!important;font-weight:700;text-transform:uppercase}.ts-recent{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.ts-recent .ts-hint{margin:0 4px 0 0}.ts-roomlist{display:flex;flex-direction:column;gap:4px}.ts-roomrow{display:flex;align-items:center;gap:14px;padding:10px;border-radius:12px;cursor:pointer;transition:background .15s}.ts-roomrow:hover{background:var(--ts-panel2)}.ts-roomrow .ts-ghost{opacity:0}.ts-roomrow:hover .ts-ghost{opacity:1}.ts-stack{display:flex;align-items:center}.ts-stack .ts-avatar{margin-left:-6px;border:2px solid var(--ts-panel-solid)}.ts-count{margin-left:8px;color:var(--ts-muted);font-size:12px}.ts-advanced{color:var(--ts-muted);font-size:13px;padding:0 4px}.ts-advanced summary{color:var(--ts-muted)}.ts-meta{flex:1;min-width:0}.ts-t1,.ts-t2{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ts-t1{font-weight:550}.ts-t2{color:var(--ts-muted);font-size:12px}.ts-track{display:flex;align-items:center;gap:12px;padding:7px 8px;border-radius:10px;transition:background .12s}.ts-track:hover{background:var(--ts-panel2)}.ts-track.ts-current{background:color-mix(in srgb,var(--ts-accent) 12%,transparent)}.ts-track.ts-current .ts-t1{color:var(--ts-accent)}.ts-track.ts-played{opacity:.5}.ts-track.ts-dragover{box-shadow:inset 0 2px 0 var(--ts-accent)}.ts-dur{color:var(--ts-muted);font-size:12px;font-variant-numeric:tabular-nums;min-width:34px;text-align:right}.ts-acts{display:flex;opacity:0;transition:opacity .12s}.ts-acts-visible,.ts-track:hover .ts-acts{opacity:1}.ts-tag{font-size:10px;text-transform:uppercase;letter-spacing:.06em;background:var(--ts-panel3);color:var(--ts-muted);padding:1px 6px;border-radius:6px;margin-left:4px;vertical-align:1px}.ts-section{font-size:11px;text-transform:uppercase;letter-spacing:.09em;color:var(--ts-muted);font-weight:650;margin:14px 8px 6px}.ts-room{position:relative;display:flex;flex-direction:column;height:calc(100vh - 150px);min-height:560px;padding:6px 24px 18px;isolation:isolate}.ts-backdrop{position:absolute;inset:-40px -24px 0;z-index:-1;background-image:var(--ts-cover);background-size:cover;background-position:center;filter:blur(80px) saturate(1.5) brightness(.45);opacity:.7;transition:background-image .6s;pointer-events:none;mask-image:linear-gradient(to bottom,#000 30%,transparent 100%)}.ts-roomhead{display:flex;align-items:center;gap:10px;padding:14px 0 18px;flex-wrap:wrap}.ts-roomtitle{display:flex;align-items:center;gap:12px;min-width:0}.ts-roomname{font-size:24px;font-weight:750;letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40vw}.ts-vis{font-size:12px;font-weight:500;color:var(--ts-muted);margin-left:6px;letter-spacing:0}.ts-root .ts-codechip{background:rgba(255,255,255,.07);border-color:var(--ts-line);font-size:12px;color:var(--ts-muted);padding:5px 12px}.ts-codechip b{color:var(--ts-text);font-family:ui-monospace,monospace;font-size:15px;letter-spacing:.12em;margin:0 4px}.ts-pill{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.06);font-size:12px;color:var(--ts-muted)}.ts-roomgrid{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:18px;flex:1;min-height:0}.ts-main{display:flex;flex-direction:column;gap:14px;min-height:0}.ts-side{display:flex;flex-direction:column;min-height:0;background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);backdrop-filter:blur(18px);overflow:hidden}.ts-np{flex:1;display:flex;gap:32px;align-items:center;background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);padding:28px;backdrop-filter:blur(18px);min-height:0}.ts-np-cover-wrap{position:relative;flex:none;width:min(36vh,340px);aspect-ratio:1}.ts-np-cover{width:100%;height:100%;border-radius:12px;background:var(--ts-panel3) center/cover;box-shadow:0 24px 60px rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font-size:64px;color:var(--ts-line);transition:background-image .4s}.ts-np-right{flex:1;min-width:0;display:flex;flex-direction:column}.ts-np-label{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:var(--ts-accent);font-weight:700;min-height:16px}.ts-np-title{font-size:32px;font-weight:800;letter-spacing:-.02em;line-height:1.15;margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.ts-np-artist{font-size:17px;color:#d6d6de;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ts-np-by{display:flex;align-items:center;gap:8px;color:var(--ts-muted);font-size:12px;margin-top:10px}.ts-np-by b{color:var(--ts-text);font-weight:600}.ts-progress{display:flex;align-items:center;gap:10px;margin-top:22px;font-size:12px;color:var(--ts-muted);font-variant-numeric:tabular-nums}.ts-bar{flex:1;height:5px;background:rgba(255,255,255,.14);border-radius:3px;cursor:pointer;position:relative;transition:height .12s}.ts-bar:hover:not(.ts-locked){height:7px}.ts-bar.ts-locked{cursor:default}.ts-barfill{height:100%;background:var(--ts-accent);border-radius:3px;transition:width .25s linear}.ts-controls{display:flex;align-items:center;gap:16px;margin-top:16px}.ts-root .ts-ctl{font-size:20px;color:var(--ts-text);padding:8px 10px}.ts-root .ts-big{width:56px;height:56px;border-radius:50%;font-size:20px;background:#fff;color:#000;border:none;padding:0;box-shadow:0 8px 24px rgba(0,0,0,.35)}.ts-root .ts-big:hover:not(:disabled){background:#fff;transform:scale(1.05)}.ts-reactbar{display:flex;flex-wrap:wrap;gap:4px;margin-top:18px}.ts-root .ts-react-btn{font-size:20px;padding:4px 8px;background:rgba(255,255,255,.05);border-color:transparent;border-radius:12px;line-height:1.2}.ts-root .ts-react-btn:hover{background:rgba(255,255,255,.12);transform:translateY(-2px) scale(1.12)}.ts-np-actions{margin-top:14px;flex-wrap:wrap}.ts-react-layer{position:absolute;inset:0;pointer-events:none;overflow:visible}.ts-float{position:absolute;bottom:8%;display:flex;flex-direction:column;align-items:center;animation:ts-float 2.6s ease-out forwards}.ts-float-emoji{font-size:40px;filter:drop-shadow(0 4px 10px rgba(0,0,0,.5))}.ts-float-name{font-size:11px;background:rgba(0,0,0,.6);padding:1px 7px;border-radius:8px;margin-top:2px;white-space:nowrap}@keyframes ts-float{0%{transform:translateY(0) scale(.6);opacity:0}12%{transform:translateY(-20px) scale(1.15);opacity:1}70%{opacity:1}100%{transform:translateY(-220px) scale(1);opacity:0}}.ts-addbar{display:flex;gap:8px;align-items:center;background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);padding:10px;backdrop-filter:blur(18px)}.ts-addbar.ts-hint{margin:0;padding:14px 16px}.ts-tabs{display:flex;padding:6px;gap:4px;border-bottom:1px solid var(--ts-line)}.ts-root .ts-tabs button{flex:1;background:0 0;border:none;border-radius:10px;color:var(--ts-muted);padding:9px 6px;font-weight:600}.ts-root .ts-tabs button.ts-on{background:var(--ts-panel3);color:var(--ts-text)}.ts-num{display:inline-block;min-width:18px;padding:0 5px;border-radius:9px;background:rgba(255,255,255,.12);font-size:11px;margin-left:4px;line-height:18px}.ts-num-hot{background:var(--ts-accent);color:#000}.ts-tabbody{flex:1;display:flex;flex-direction:column;min-height:0}.ts-scroll{flex:1;overflow:auto;min-height:0;padding:4px 8px 12px}.ts-scroll::-webkit-scrollbar{width:8px}.ts-scroll::-webkit-scrollbar-thumb{background:rgba(255,255,255,.12);border-radius:4px}.ts-qhead{padding:8px 10px 0}.ts-badge{font-size:11px;padding:3px 9px;border-radius:999px;background:var(--ts-panel2);color:var(--ts-muted);font-weight:600}.ts-badge-on{background:color-mix(in srgb,var(--ts-accent) 18%,transparent);color:var(--ts-accent)}.ts-results{border-bottom:1px solid var(--ts-line);max-height:40%;overflow:auto;padding:0 8px 8px}.ts-played-block summary{margin-top:18px}.ts-chat{display:flex;flex-direction:column;gap:10px;padding-top:12px}.ts-msg{display:flex;gap:8px;align-items:flex-start}.ts-msg.ts-mine{flex-direction:row-reverse}.ts-bubble{background:var(--ts-panel2);border-radius:12px;padding:7px 11px;max-width:80%}.ts-mine .ts-bubble{background:color-mix(in srgb,var(--ts-accent) 16%,transparent)}.ts-msg-head{display:flex;gap:8px;align-items:baseline;font-size:12px}.ts-msg-head span{color:var(--ts-muted);font-size:11px}.ts-msg-text{word-wrap:break-word;overflow-wrap:anywhere}.ts-sys{text-align:center;color:var(--ts-muted);font-size:12px;padding:2px 0}.ts-chat-input{padding:10px;border-top:1px solid var(--ts-line)}.ts-member{display:flex;align-items:center;gap:12px;padding:8px;border-radius:10px}.ts-member:hover{background:var(--ts-panel2)}.ts-avatar-wrap{position:relative;flex:none}.ts-root .ts-avatar-wrap .ts-dot{position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border:2px solid var(--ts-panel-solid)}.ts-latency{font-size:11px;font-variant-numeric:tabular-nums;padding:2px 7px;border-radius:8px;background:var(--ts-panel2);color:var(--ts-muted)}.ts-latency.ts-good{color:var(--ts-good)}.ts-latency.ts-mid{color:var(--ts-warn)}.ts-latency.ts-badl{color:var(--ts-bad)}.ts-mysync{display:flex;align-items:center;gap:8px;color:var(--ts-muted);font-size:13px;padding:0 8px}.ts-root .ts-switch{display:flex;align-items:flex-start;gap:10px;cursor:pointer;color:var(--ts-text);font-size:13px;margin:12px 8px 0;font-weight:400}.ts-switch input{accent-color:var(--ts-accent);margin-top:2px;transform:scale(1.15);flex:none}.ts-modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.55);backdrop-filter:blur(4px);z-index:10000;display:flex;align-items:center;justify-content:center;animation:ts-fade .15s}.ts-modal{width:min(460px,92vw);max-height:88vh;overflow:auto;background:#17171c;border:1px solid var(--ts-line);border-radius:18px;padding:20px 22px 22px;box-shadow:0 30px 80px rgba(0,0,0,.6);animation:ts-pop .18s ease-out}.ts-modal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}.ts-modal-head h3{margin:0;font-size:18px}@keyframes ts-fade{from{opacity:0}}@keyframes ts-pop{from{transform:scale(.96);opacity:0}}.ts-toast{position:fixed;bottom:112px;left:50%;transform:translateX(-50%);background:var(--ts-bad);color:#fff;padding:10px 18px;border-radius:12px;z-index:10001;max-width:70vw;box-shadow:0 10px 30px rgba(0,0,0,.45);animation:ts-pop .18s ease-out;font-size:13px}.ts-toast.ts-toast-info{background:#24242c;border:1px solid var(--ts-line)}@media (max-width:1180px){.ts-roomgrid{grid-template-columns:1fr}.ts-room{height:auto}.ts-side{min-height:420px}.ts-np{flex-direction:column;align-items:stretch;text-align:left}.ts-np-cover-wrap{width:min(60vw,280px);margin:0 auto}}@media (max-width:760px){.ts-lobby-grid{grid-template-columns:1fr}}.ts-confirm{width:min(380px,92vw);text-align:center;padding:26px 24px 20px}.ts-confirm h3{margin:4px 0 6px;font-size:18px;letter-spacing:-.01em}.ts-confirm p{margin:0;color:var(--ts-muted);font-size:13px;line-height:1.5}.ts-confirm-icon{width:52px;height:52px;margin:0 auto 12px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:24px;background:color-mix(in srgb,var(--ts-accent) 16%,transparent)}.ts-confirm-icon.ts-danger-icon{background:rgba(255,92,108,.14)}.ts-confirm-actions{display:flex;gap:10px;margin-top:20px}.ts-root .ts-confirm-actions button{flex:1;padding:10px 14px}.ts-root .ts-danger{background:var(--ts-bad);color:#fff;border-color:transparent;font-weight:650}.ts-root .ts-danger:hover:not(:disabled){background:var(--ts-bad);filter:brightness(1.1)}#ts-float{position:fixed;right:18px;bottom:110px;z-index:9998;display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(24,24,30,.92);color:#f4f4f6;border:1px solid rgba(255,255,255,.1);font-size:12px;font-weight:600;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.45);user-select:none;backdrop-filter:blur(10px);transition:transform .12s,border-color .12s}#ts-float:hover{border-color:#3fe;transform:translateY(-1px)}#ts-float .ts-float-logo{color:#3fe}\';var X=E(tt());var Jt=E(kt()),v=new Set,{trace:D,errSignal:ke}=(0,Jt.Tracer)("[TidalSync]");var Yt=E(kt()),B="tidalsync.onrender.com",c=await Yt.ReactiveStore.getPluginStorage("TidalSync",{serverUrl:B,name:"",room:"",password:"",lastCode:"",lastPassword:"",recent:[],autoJoin:!0,seekLatencyMs:250,showFloatingButton:!0,autoFollow:!0});c.serverUrl||(c.serverUrl=B);var Wt=E(dt()),d={conn:"off",connMsg:"",room:null,you:null,offset:0,rtt:null,chat:[],unread:0,local:null,sync:"idle",syncMsg:"",follow:!1,results:null,toast:null,reactions:[],reactionList:["\\u{1F525}","\\u2764\\uFE0F","\\u{1F602}","\\u{1F62E}","\\u{1F44F}","\\u{1F389}","\\u{1F480}","\\u{1F976}","\\u{1F57A}","\\u{1F62D}"],confirm:null,lobby:{rooms:[],loading:!1,error:"",passwordFor:"",pending:""},version:0},Nt=new Set,m=t=>{Object.assign(d,t),d.version++;for(let n of Nt)n()},N=t=>m({lobby:{...d.lobby,...t}}),Ne=t=>(Nt.add(t),()=>Nt.delete(t)),k=()=>(Wt.default.useSyncExternalStore(Ne,()=>d.version),d),w=(t,n="error")=>m({toast:{msg:t,t:Date.now(),kind:n}}),Ce=()=>Date.now()+d.offset,Y=()=>!!d.room&&d.room.hostId===d.you,A=()=>!!d.room&&(Y()||d.room.settings?.control!=="host"),Ct=()=>!!d.room&&(Y()||d.room.settings?.add!=="host"),et=()=>d.room&&!d.room.ended?d.room.queue[d.room.current]:void 0,H=()=>{let t=d.room;return t?t.playing?Ce()-t.startedAt:t.pausedPos:0},Ht=["#33ffee","#ff6b9d","#ffb347","#7c9cff","#5ee08a","#c084fc","#ff7a59","#4dd0e1","#f4d35e","#a3e635"],St=(t="")=>{let n=0;for(let s of t)n=n*31+s.charCodeAt(0)>>>0;return Ht[n%Ht.length]},Xt=(t="?")=>t.trim().split(/\\s+/).slice(0,2).map(n=>n[0]?.toUpperCase()??"").join("")||"?",nt=t=>new Promise(n=>{d.confirm?.resolve(!1),m({confirm:{ok:"Confirmer",...t,resolve:n}})}),W=t=>{let n=d.confirm;m({confirm:null}),n?.resolve(t)};var b=null,_=null,Tt=0,U=0,st=1/0,Se=0,Gt=0,Zt=t=>{let n=(t||B).trim().replace(/\\/+$/,"");return/^wss?:\\/\\//i.test(n)||(n=n.replace(/^https?:\\/\\//i,""),n=(/^(localhost|127\\.|192\\.168\\.|10\\.|172\\.(1[6-9]|2\\d|3[01])\\.)/.test(n)?"ws://":"wss://")+n),n},Te=t=>t.replace(/^ws/i,"http"),Me=t=>/^ws:\\/\\/(localhost|127\\.0\\.0\\.1|\\[::1\\])(:|\\/|$)/i.test(t),Rt=()=>!!b;function Mt(){try{let t=X.redux.store.getState().user?.meta;return(t?.profileName||t?.firstName||"").slice(0,24)}catch{return""}}function p(t){_?.readyState===1&&_.send(JSON.stringify(t))}async function G(){N({loading:!0});try{let n=await(await fetch(Te(Zt(c.serverUrl))+"/rooms",{cache:"no-store"})).json();N({rooms:n.rooms||[],loading:!1,error:""})}catch{N({loading:!1,error:"Serveur injoignable pour l\'instant (il se r\\xE9veille peut-\\xEAtre, r\\xE9essaie dans quelques secondes)."})}}function Ie(t,n,s){c.lastCode===t&&c.recent?.[0]?.name===n||(c.lastCode=t,c.lastPassword=s,c.recent=[{code:t,name:n},...(c.recent||[]).filter(o=>o.code!==t)].slice(0,6))}function Pe(t){switch(t.type){case"pong":{let n=Date.now(),s=n-t.t;d.rtt=s,s<=st*1.5+5&&(st=Math.min(st,s),m({offset:t.s-(t.t+n)/2}));return}case"welcome":{Tt=0,Gt=Date.now(),b&&(b.action={type:"join",code:t.code,password:b.action.password}),Array.isArray(t.reactions)&&(d.reactionList=t.reactions),m({you:t.you,conn:"online",connMsg:"",chat:t.chat||[],unread:0}),N({pending:"",passwordFor:"",error:""});return}case"state":return st===1/0&&(d.offset=t.serverNow-Date.now()),t.room?.code&&b&&Ie(t.room.code,t.room.name,b.action.password),m({room:t.room});case"chat":{let n=t.entry;m({chat:[...d.chat.slice(-199),n],unread:d.unread+(n.system?0:1)}),n.system&&(n.kind==="join"||n.kind==="leave"||n.kind==="host")&&Date.now()-Gt>1500&&w(n.text,"info");return}case"reaction":{let n={id:++Se,emoji:t.emoji,from:t.from,x:10+Math.random()*80,t:Date.now()};m({reactions:[...d.reactions.filter(s=>Date.now()-s.t<3e3),n]});return}case"rooms":return N({rooms:t.rooms||[]});case"searchResults":return m({results:t});case"error":if(t.fatal){let n=b?.action.type==="join"?b.action.code:"";b=null,ct(),t.code==="needPassword"||t.code==="badPassword"?(m({conn:"off",room:null,connMsg:""}),N({pending:"",passwordFor:n,error:t.code==="badPassword"?t.msg:""})):(t.code==="notFound"&&c.lastCode===n&&(c.lastCode=""),m({conn:"error",connMsg:t.msg,room:null}),N({pending:""}))}else w(t.msg);return}}function Le(){b&&(p({...b.action,name:b.name}),p({type:"ping",t:Date.now()}))}function Ee(){if(_=null,m({room:null}),!b){d.conn!=="error"&&m({conn:"off"});return}let t=Math.min(15e3,1e3*2**Tt++);m({conn:"reconnecting",connMsg:`reconnexion dans ${Math.round(t/1e3)} s`});let n=U;(0,X.safeTimeout)(v,()=>n===U&&b&&te(),t)}function ct(){U++;try{_?.close()}catch{}_=null}function te(){if(!b)return;ct();let t=++U;if(st=1/0,m({conn:"connecting",connMsg:""}),b.url.startsWith("ws://")&&!Me(b.url))return b=null,N({pending:""}),m({conn:"error",connMsg:"Le plugin a besoin d\'un serveur s\\xE9curis\\xE9 (wss://), par exemple h\\xE9berg\\xE9 en ligne."});try{_=new WebSocket(b.url)}catch{return b=null,N({pending:""}),m({conn:"error",connMsg:"Adresse du serveur invalide"})}let n=_;n.onopen=()=>t===U&&Le(),n.onmessage=s=>{if(t===U)try{Pe(JSON.parse(String(s.data)))}catch(o){D.err.withContext("onMessage")(o)}},n.onclose=()=>t===U&&Ee()}function ee(t,n){c.name=t.trim().slice(0,24),b={url:Zt(c.serverUrl),name:c.name||Mt()||"Anonyme",action:n},Tt=0,m({chat:[],unread:0,conn:"connecting",connMsg:""}),N({pending:n.type,error:""}),te()}var ne=(t,n,s,o)=>ee(t,{type:"create",roomName:n.trim(),isPublic:s,password:o}),pt=(t,n,s="")=>ee(t,{type:"join",code:n.trim().toUpperCase(),password:s});function It(){p({type:"leave"}),b=null,c.lastCode="",ct(),m({conn:"off",connMsg:"",room:null,follow:!1,chat:[]}),N({pending:""}),G()}function Pt(){let t=d.room;if(!t)return;let n=`\\u{1F3A7} Rejoins-moi sur TidalSync ! Salle \\xAB ${t.name} \\xBB \\u2014 code ${t.code}${t.locked?" (demande-moi le mot de passe)":""}.\nDans Tidal : bouton TidalSync en bas \\xE0 droite (ou Ctrl+Shift+Y) \\u2192 \\xAB Rejoindre avec un code \\xBB.`;navigator.clipboard.writeText(n).then(()=>w("Invitation copi\\xE9e : colle-la sur Discord !","info"),()=>w("Code de la salle : "+t.code,"info"))}(0,X.safeInterval)(v,()=>p({type:"ping",t:Date.now(),rtt:d.rtt??void 0}),4e3);v.add(()=>{b=null,ct()});var e=E(dt());var f=E(tt());function De(){let t=f.PlayState.currentTime;if(typeof t=="number"&&!isNaN(t)&&t>0)return t;let n=f.PlayState.playbackControls,s=n?.latestCurrentTime??0;return n?.playbackState==="PLAYING"&&n.latestCurrentTimeSyncTimestamp&&(s+=(Date.now()-n.latestCurrentTimeSyncTimestamp)/1e3),s}function oe(){let t=f.PlayState.playbackContext,n=t?.actualProductId!=null?String(t.actualProductId):null,s=n?f.redux.store.getState().content?.mediaItems?.[n]?.item:void 0,o=t?.actualDuration??s?.duration??0;return{trackId:n,playing:f.PlayState.playing,position:De()*1e3,duration:o*1e3,title:s?s.title+(s.version?` (${s.version})`:""):void 0,artist:s?.artists?.map(a=>a.name).join(", ")||s?.artist?.name}}async function rt(t){let n=t.tidalItem,s;try{s=await t.coverUrl({res:"320"})}catch{}return{id:String(t.id),title:n.title+(n.version?` (${n.version})`:""),artist:n.artists?.map(o=>o.name).join(", ")||n.artist?.name,duration:(t.duration??0)*1e3,cover:s}}async function mt(t,n=500){let s=[];for await(let o of await t.mediaItems())if(o.contentType==="track"&&(s.push(await rt(o)),s.length>=n))break;return s}async function ae(t,n=!1){let s=t.trim().match(/(track|album|playlist|mix)\\/([A-Za-z0-9-]+)/i)??(/^\\d+$/.test(t.trim())?[,"track",t.trim()]:null);if(!s)return w("Lien Tidal non reconnu. Exemple : https://tidal.com/browse/track/12345678");let[,o,a]=s;try{let r=[];if(o.toLowerCase()==="track"){let i=await f.MediaItem.fromId(a);if(!i)return w("Morceau introuvable.");r=[await rt(i)]}else if(o.toLowerCase()==="album"){let i=await f.Album.fromId(a);if(!i)return w("Album introuvable.");r=await mt(i)}else{let i=await f.Playlist.fromId(a);if(!i)return w("Playlist introuvable.");r=await mt(i)}if(!r.length)return w("Aucun morceau trouv\\xE9.");p({type:n?"addNext":"add",tracks:r})}catch(r){D.err.withContext("addFromLink")(r),w("Impossible de lire ce lien.")}}async function re(t=!1){let n=await f.MediaItem.fromPlaybackContext();if(!n)return w("Aucun morceau en cours dans Tidal.");p({type:t?"addNext":"add",tracks:[await rt(n)]})}var Et=!1,At=0,q=0,se=0;function ot(t){Et=!0,At=Date.now();try{return t()}finally{Et=!1}}var ze=["playQueue/ADD_NOW","playQueue/ADD_NOW_REST_OF_TRACK_LIST","playQueue/ADD_TRACK_LIST_TO_PLAY_QUEUE","playQueue/MOVE_NEXT","playQueue/MOVE_PREVIOUS","playQueue/MOVE_TO","playbackControls/PLAY","playbackControls/PAUSE","playbackControls/TOGGLE_PLAYBACK","playbackControls/SEEK","playbackControls/SEEK_BACKWARDS","playbackControls/SEEK_FORWARDS","playbackControls/SKIP_NEXT","playbackControls/SKIP_PREVIOUS","playbackControls/START_AT"];function je(){if(Et||Date.now()-At<900)return;let t=oe();t.duration>0&&t.position>t.duration-3e3||(q=Date.now())}for(let t of ze)try{f.redux.intercept(t,v,je)}catch(n){D.err.withContext("intercept "+t)(n)}var V={},ut=t=>Date.now()-(V[t]??0),Dt=new Set,zt="",Lt=!1,jt=!1;function $t(){for(let t of Object.keys(V))delete V[t];Dt.clear(),q=0,jt=!0,w("Resynchronisation\\u2026","info")}function K(t,n=""){m({sync:t,syncMsg:n});let s=t+n+d.follow;s!==zt&&(zt=s,p({type:"status",status:t,msg:n,follow:d.follow}))}async function at(t,n,s){if(!(ut(t)<n)){V[t]=Date.now();try{await s()}catch(o){D.err.withContext(t)(o)}}}async function Ae(){if(!Lt){Lt=!0;try{let t=oe();m({local:t});let n=d.room;if(!n)return void(zt="");let s=et();if(s&&t.trackId===s.id&&(!s.title||!s.duration)&&!Dt.has(s.id)){Dt.add(s.id);let g=await f.MediaItem.fromId(s.id);g&&p({type:"trackInfo",...await rt(g)})}q&&Date.now()-q>1200&&s&&t.trackId===s.id&&t.playing===n.playing&&Math.abs(t.position-H())<2e3&&(q=0);let o=q>At&&Date.now()-q<6e3,a=A()&&(d.follow||c.autoFollow&&o);if(o&&!A()&&Date.now()-se>8e3&&Date.now()-q<1500&&(se=Date.now(),w("L\'h\\xF4te contr\\xF4le la lecture : ton changement est annul\\xE9.")),a){if(t.trackId&&t.trackId!==s?.id){if(ut("fTrack")>3e3){V.fTrack=Date.now();let g=n.queue[n.current+1],h=n.queue[n.current-1];if(g?.id===t.trackId)p({type:"next"});else if(h?.id===t.trackId)p({type:"prev"});else{let T=await f.MediaItem.fromId(t.trackId),M=T?await rt(T):{id:t.trackId};p({type:"playNow",track:M,pos:t.position,playing:t.playing})}}}else s&&(t.playing!==n.playing&&ut("fPlay")>1e3?(V.fPlay=Date.now(),p({type:"seek",pos:t.position}),p({type:t.playing?"play":"pause"})):Math.abs(t.position-H())>1500&&ut("fSeek")>2e3&&(V.fSeek=Date.now(),p({type:"seek",pos:t.position})));return K("synced",d.follow?"Ton Tidal pilote la salle":"Ton changement est envoy\\xE9 \\xE0 la salle")}if(!s)return t.playing&&n.queue.length&&await at("idlePause",5e3,()=>ot(()=>f.PlayState.pause())),K("synced",n.queue.length?"File termin\\xE9e":"File vide");let r=H(),i=s.duration||t.duration;if(t.trackId!==s.id)return K("syncing","Changement de morceau\\u2026"),at("play",4e3,async()=>{let g=await f.MediaItem.fromId(s.id);if(!g)return w("Ce morceau n\'est pas disponible dans ton Tidal.");ot(()=>g.play())});let u=n.playing&&i>0&&r>i-1500;if(n.playing!==t.playing&&!u)return K("syncing",n.playing?"Reprise\\u2026":"Pause\\u2026"),at(n.playing?"resume":"pause",1200,()=>ot(()=>n.playing?f.PlayState.play():f.PlayState.pause()));let x=t.position-r;if(jt)return jt=!1,K("syncing","Resynchronisation\\u2026"),at("seek",0,()=>ot(()=>f.PlayState.seek((r+(n.playing?c.seekLatencyMs:0))/1e3)));if(Math.abs(x)>800&&(!i||r<i-2500))return K("syncing",`Recalage (${(x/1e3).toFixed(1)} s)`),at("seek",2e3,()=>ot(()=>f.PlayState.seek((r+(n.playing?c.seekLatencyMs:0))/1e3)));K("synced",`\\xC9cart ${(x/1e3).toFixed(1)} s`)}finally{Lt=!1}}}(0,f.safeInterval)(v,()=>{Ae()},500);var Ft=t=>{let n=Math.max(0,(t||0)/1e3);return`${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,"0")}`},Bt={synced:"Synchro",syncing:"Synchronisation\\u2026",noTidal:"Tidal non d\\xE9tect\\xE9",connecting:"Connexion\\u2026",idle:"En attente"},S=(...t)=>t.filter(Boolean).join(" "),le=t=>{let[,n]=e.default.useReducer(s=>s+1,0);e.default.useEffect(()=>{let s=setInterval(n,t);return()=>clearInterval(s)},[t])},gt=new Map;function $e(t){let[n,s]=e.default.useState(t?gt.get(t)??null:null);return e.default.useEffect(()=>{if(!t)return s(null);if(gt.has(t))return s(gt.get(t));let o=new Image;o.crossOrigin="anonymous",o.onload=()=>{try{let a=document.createElement("canvas");a.width=a.height=24;let r=a.getContext("2d");r.drawImage(o,0,0,24,24);let i=r.getImageData(0,0,24,24).data,u={s:-1,r:51,g:255,b:238};for(let h=0;h<i.length;h+=4){let T=i[h],M=i[h+1],$=i[h+2],P=Math.max(T,M,$),Q=Math.min(T,M,$),O=(P?(P-Q)/P:0)*(P/255)*(P>60?1:.2);O>u.s&&(u={s:O,r:T,g:M,b:$})}let x=Math.max(1,170/Math.max(1,u.r,u.g,u.b)),g=`rgb(${Math.min(255,u.r*x)|0}, ${Math.min(255,u.g*x)|0}, ${Math.min(255,u.b*x)|0})`;gt.set(t,g),s(g)}catch{s(null)}},o.onerror=()=>s(null),o.src=t},[t]),n}var Z=({id:t,name:n,size:s=30})=>e.default.createElement("span",{className:"ts-avatar",style:{width:s,height:s,fontSize:Math.round(s*.4),background:St(t||n)},title:n},Xt(n)),qt=({s:t})=>e.default.createElement("span",{className:`ts-dot ts-${t}`}),ft=({src:t,size:n=44,playing:s})=>e.default.createElement("div",{className:"ts-th",style:{width:n,height:n,backgroundImage:t?`url("${t}")`:void 0}},!t&&"\\u266A",s&&e.default.createElement("span",{className:"ts-eq"},e.default.createElement("i",null),e.default.createElement("i",null),e.default.createElement("i",null))),y={plus:"\\uFF0B",lock:"\\u{1F512}",globe:"\\u{1F310}",gear:"\\u2699",copy:"\\u29C9",prev:"\\u23EE",next:"\\u23ED",sync:"\\u27F3",shuffle:"\\u2928",crown:"\\u{1F451}"};function de({title:t,onClose:n,children:s}){return e.default.useEffect(()=>{let o=a=>a.key==="Escape"&&n();return window.addEventListener("keydown",o),()=>window.removeEventListener("keydown",o)},[n]),e.default.createElement("div",{className:"ts-modal-bg",onMouseDown:o=>o.target===o.currentTarget&&n()},e.default.createElement("div",{className:"ts-modal"},e.default.createElement("div",{className:"ts-modal-head"},e.default.createElement("h3",null,t),e.default.createElement("button",{className:"ts-icon",onClick:n},"\\u2715")),s))}function it({value:t,options:n,onChange:s}){return e.default.createElement("div",{className:"ts-seg"},n.map(([o,a])=>e.default.createElement("button",{key:o,className:S(o===t&&"ts-on"),onClick:()=>s(o)},a)))}function Fe(){let t=k(),n=t.lobby,[s,o]=e.default.useState(c.name||Mt()),[a,r]=e.default.useState(""),[i,u]=e.default.useState(!0),[x,g]=e.default.useState(""),[h,T]=e.default.useState(""),[M,$]=e.default.useState(""),[P,Q]=e.default.useState(c.serverUrl||B),[R,O]=e.default.useState(""),[L,me]=e.default.useState(c.recent||[]),Ot=l=>{let F=l?L.filter(xt=>xt.code!==l):[];c.recent=F,(!l||c.lastCode===l)&&(c.lastCode="",c.lastPassword=""),me(F)};e.default.useEffect(()=>{G();let l=setInterval(G,6e3);return()=>clearInterval(l)},[]);let Ut=!!n.pending||t.conn==="connecting",_t=()=>s.trim()?(O(""),!1):(O("Choisis un pseudo."),!0),ge=()=>!_t()&&ne(s,a||`Salle de ${s.trim()}`,i,x),J=(l,F="")=>!_t()&&l.trim()&&pt(s,l,F),fe=()=>{c.serverUrl=P.trim()||B,G()};return e.default.createElement("div",{className:"ts-lobby"},e.default.createElement("div",{className:"ts-hero-title"},e.default.createElement("div",{className:"ts-logo-big"},"Tidal",e.default.createElement("span",null,"Sync")),e.default.createElement("p",null,"\\xC9coutez la m\\xEAme musique, au m\\xEAme moment. Chacun avec son Tidal.")),e.default.createElement("div",{className:"ts-namebar"},e.default.createElement(Z,{id:s,name:s||"?",size:40}),e.default.createElement("div",{style:{flex:1}},e.default.createElement("label",null,"Ton pseudo"),e.default.createElement("input",{value:s,onChange:l=>o(l.target.value),maxLength:24,placeholder:"Comment les autres te voient"}))),e.default.createElement("div",{className:"ts-lobby-grid"},e.default.createElement("div",{className:"ts-card ts-action"},e.default.createElement("div",{className:"ts-action-icon"},y.plus),e.default.createElement("h2",null,"Cr\\xE9er une salle"),e.default.createElement("input",{value:a,onChange:l=>r(l.target.value),maxLength:40,placeholder:`Salle de ${s.trim()||"\\u2026"}`}),e.default.createElement(it,{value:i?"pub":"priv",options:[["pub",`${y.globe} Publique`],["priv",`${y.lock} Priv\\xE9e`]],onChange:l=>u(l==="pub")}),e.default.createElement("div",{className:"ts-hint"},i?"Visible dans la liste ci-dessous.":"Invisible : on la rejoint seulement avec le code."),e.default.createElement("input",{type:"password",value:x,onChange:l=>g(l.target.value),maxLength:64,placeholder:"Mot de passe (facultatif)"}),e.default.createElement("button",{className:"ts-primary ts-block",onClick:ge,disabled:Ut},n.pending==="create"?"Cr\\xE9ation\\u2026":"Cr\\xE9er et obtenir le code")),e.default.createElement("div",{className:"ts-card ts-action"},e.default.createElement("div",{className:"ts-action-icon"},"#"),e.default.createElement("h2",null,"Rejoindre avec un code"),e.default.createElement("input",{className:"ts-code-input",value:h,onChange:l=>T(l.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,8)),onKeyDown:l=>l.key==="Enter"&&J(h),placeholder:"K7P2",spellCheck:!1}),e.default.createElement("div",{className:"ts-hint"},"Le code \\xE0 4 caract\\xE8res que ton ami t\'a envoy\\xE9."),e.default.createElement("button",{className:"ts-primary ts-block",onClick:()=>J(h),disabled:Ut||h.length<3},n.pending==="join"?"Connexion\\u2026":"Rejoindre"),!!L.length&&e.default.createElement("div",{className:"ts-recent"},e.default.createElement("span",{className:"ts-hint"},"R\\xE9centes :"),L.map(l=>e.default.createElement("span",{key:l.code,className:"ts-chip-wrap"},e.default.createElement("button",{className:"ts-chip",onClick:()=>J(l.code,l.code===c.lastCode?c.lastPassword:""),title:`Rejoindre ${l.name} (${l.code})`},l.name," ",e.default.createElement("b",null,l.code)),e.default.createElement("button",{className:"ts-chip-x",onClick:()=>Ot(l.code),title:"Retirer de la liste"},"\\u2715"))),L.length>1&&e.default.createElement("button",{className:"ts-link",onClick:()=>Ot()},"Tout effacer")))),(R||t.conn==="error")&&e.default.createElement("div",{className:"ts-banner ts-bad"},R||t.connMsg),t.conn==="connecting"&&e.default.createElement("div",{className:"ts-banner ts-warn"},"Connexion au serveur\\u2026 (jusqu\'\\xE0 une minute s\'il se r\\xE9veille)"),e.default.createElement("div",{className:"ts-card"},e.default.createElement("div",{className:"ts-row",style:{marginBottom:10}},e.default.createElement("h2",{style:{margin:0,flex:1}},"Salles ouvertes"),e.default.createElement("button",{className:"ts-icon",onClick:G,title:"Actualiser"},e.default.createElement("span",{className:S(n.loading&&"ts-spin")},y.sync))),n.error&&e.default.createElement("div",{className:"ts-hint ts-warn-text"},n.error),!n.error&&!n.rooms.length&&e.default.createElement("div",{className:"ts-empty"},"Aucune salle publique pour l\'instant. Cr\\xE9e la premi\\xE8re !"),e.default.createElement("div",{className:"ts-roomlist"},n.rooms.map(l=>e.default.createElement("div",{className:"ts-roomrow",key:l.code,onClick:()=>J(l.code)},e.default.createElement(ft,{src:l.nowPlaying?.cover,size:48,playing:l.playing}),e.default.createElement("div",{className:"ts-meta"},e.default.createElement("div",{className:"ts-t1"},l.name," ",l.locked&&e.default.createElement("span",{title:"Mot de passe"},y.lock)),e.default.createElement("div",{className:"ts-t2"},l.nowPlaying?.title?`${l.playing?"\\u25B6":"\\u275A\\u275A"} ${l.nowPlaying.title}${l.nowPlaying.artist?" \\u2014 "+l.nowPlaying.artist:""}`:"En attente de musique")),e.default.createElement("div",{className:"ts-stack",title:l.names.join(", ")},l.names.slice(0,4).map((F,xt)=>e.default.createElement(Z,{key:F+xt,id:F,name:F,size:24})),e.default.createElement("span",{className:"ts-count"},l.members)),e.default.createElement("button",{className:"ts-ghost"},"Rejoindre"))))),e.default.createElement("details",{className:"ts-advanced"},e.default.createElement("summary",null,"Avanc\\xE9"),e.default.createElement("label",null,"Serveur"),e.default.createElement("div",{className:"ts-row"},e.default.createElement("input",{value:P,onChange:l=>Q(l.target.value),placeholder:B}),e.default.createElement("button",{onClick:fe},"Utiliser"))),n.passwordFor&&e.default.createElement(de,{title:`Salle ${n.passwordFor} : mot de passe`,onClose:()=>N({passwordFor:"",error:""})},e.default.createElement("input",{type:"password",autoFocus:!0,value:M,onChange:l=>$(l.target.value),onKeyDown:l=>l.key==="Enter"&&J(n.passwordFor,M),placeholder:"Mot de passe"}),n.error&&e.default.createElement("div",{className:"ts-hint ts-bad-text"},n.error),e.default.createElement("button",{className:"ts-primary ts-block",style:{marginTop:12},onClick:()=>J(n.passwordFor,M)},"Entrer")))}function Be({dur:t}){le(250);let n=Math.min(H(),t||1/0),s=A();return e.default.createElement("div",{className:"ts-progress"},e.default.createElement("span",null,Ft(n)),e.default.createElement("div",{className:S("ts-bar",!s&&"ts-locked"),onClick:o=>{if(!s||!t)return;let a=o.currentTarget.getBoundingClientRect();p({type:"seek",pos:(o.clientX-a.left)/a.width*t})}},e.default.createElement("div",{className:"ts-barfill",style:{width:t?`${n/t*100}%`:0}})),e.default.createElement("span",null,Ft(t)))}function qe(){let t=k();le(500);let n=t.reactions.filter(s=>Date.now()-s.t<2600);return e.default.createElement("div",{className:"ts-react-layer"},n.map(s=>e.default.createElement("span",{key:s.id,className:"ts-float",style:{left:`${s.x}%`}},e.default.createElement("span",{className:"ts-float-emoji"},s.emoji),e.default.createElement("span",{className:"ts-float-name"},s.from))))}function Oe(){let t=k(),n=t.room,s=et(),o=A(),a=s?.duration||(t.local?.trackId===s?.id?t.local?.duration:0)||0;return e.default.createElement("div",{className:"ts-np"},e.default.createElement("div",{className:"ts-np-cover-wrap"},e.default.createElement("div",{className:"ts-np-cover",style:{backgroundImage:s?.cover?`url("${s.cover}")`:void 0}},!s?.cover&&e.default.createElement("span",null,"\\u266A")),e.default.createElement(qe,null)),e.default.createElement("div",{className:"ts-np-right"},e.default.createElement("div",{className:"ts-np-label"},n.playing?"En lecture":s?"En pause":""),e.default.createElement("div",{className:"ts-np-title"},s?s.title||`Morceau ${s.id}`:n.ended?"File termin\\xE9e":"Rien en cours"),e.default.createElement("div",{className:"ts-np-artist"},s?s.artist||"":"Clic droit sur un titre dans Tidal \\u2192 \\xAB TidalSync : ajouter \\xBB"),s?.addedBy&&e.default.createElement("div",{className:"ts-np-by"},e.default.createElement(Z,{id:s.addedById,name:s.addedBy,size:20})," ajout\\xE9 par ",e.default.createElement("b",null,s.addedBy)),e.default.createElement(Be,{dur:a}),e.default.createElement("div",{className:"ts-controls"},e.default.createElement("button",{className:"ts-icon ts-ctl",disabled:!o,onClick:()=>p({type:"prev"}),title:"Pr\\xE9c\\xE9dent"},y.prev),e.default.createElement("button",{className:"ts-big",disabled:!o,onClick:()=>p({type:n.playing?"pause":"play"}),title:"Lecture / pause"},n.playing?"\\u275A\\u275A":"\\u25B6"),e.default.createElement("button",{className:"ts-icon ts-ctl",disabled:!o,onClick:()=>p({type:"next"}),title:"Suivant"},y.next)),e.default.createElement("div",{className:"ts-reactbar"},t.reactionList.map(r=>e.default.createElement("button",{key:r,className:"ts-react-btn",onClick:()=>p({type:"react",emoji:r})},r))),e.default.createElement("div",{className:"ts-row ts-np-actions"},e.default.createElement("button",{className:"ts-ghost",disabled:!s,onClick:()=>p({type:"voteSkip"})},"Voter pour passer \\xB7 ",n.skipVotes,"/",n.skipNeeded),e.default.createElement("button",{className:"ts-ghost",onClick:$t,title:"Relance le morceau de la salle et se recale"},y.sync," Me resynchroniser"))))}function Ue(){let t=k(),[n,s]=e.default.useState(""),o=()=>{let a=n.trim();a&&(/tidal\\.com|^(track|album|playlist|mix)\\/|^\\d+$/i.test(a)?(ae(a),s("")):p({type:"search",q:a}))};return Ct()?e.default.createElement("div",{className:"ts-addbar"},e.default.createElement("input",{value:n,onChange:a=>s(a.target.value),onKeyDown:a=>a.key==="Enter"&&o(),placeholder:"Coller un lien Tidal (morceau, album, playlist)\\u2026"}),e.default.createElement("button",{className:"ts-primary",onClick:o},"Ajouter"),e.default.createElement("button",{onClick:()=>re(),disabled:!t.local?.trackId,title:"Ajouter le morceau que tu \\xE9coutes dans Tidal"},"+ Ce que j\'\\xE9coute")):e.default.createElement("div",{className:"ts-addbar ts-hint"},"Seul l\'h\\xF4te ajoute des morceaux dans cette salle.")}function ie({q:t,i:n}){let s=k(),o=s.room,a=A(),r=n===o.current&&!o.ended,i=t.addedById===s.you,[u,x]=e.default.useState(!1);return e.default.createElement("div",{className:S("ts-track",r&&"ts-current",u&&"ts-dragover"),draggable:a&&!r,onDragStart:g=>g.dataTransfer.setData("text/ts-uid",t.uid),onDragOver:g=>{a&&(g.preventDefault(),x(!0))},onDragLeave:()=>x(!1),onDrop:g=>{x(!1);let h=g.dataTransfer.getData("text/ts-uid");h&&h!==t.uid&&p({type:"move",uid:h,to:n})},onDoubleClick:()=>a&&p({type:"playIndex",uid:t.uid})},e.default.createElement(ft,{src:t.cover,size:40,playing:r&&o.playing}),e.default.createElement("div",{className:"ts-meta"},e.default.createElement("div",{className:"ts-t1"},t.title||`Morceau ${t.id}`," ",t.pinned&&o.settings.queueMode==="fair"&&e.default.createElement("span",{className:"ts-tag"},"juste apr\\xE8s")),e.default.createElement("div",{className:"ts-t2"},t.artist||"\\u2026")),e.default.createElement(Z,{id:t.addedById,name:t.addedBy,size:20}),e.default.createElement("span",{className:"ts-dur"},t.duration?Ft(t.duration):""),e.default.createElement("div",{className:"ts-acts"},a&&!r&&e.default.createElement("button",{className:"ts-icon",title:"Lire maintenant",onClick:()=>p({type:"playIndex",uid:t.uid})},"\\u25B6"),(a||i&&n>o.current)&&!r&&e.default.createElement("button",{className:"ts-icon",title:"Retirer",onClick:()=>p({type:"remove",uid:t.uid})},"\\u2715")))}function _e(){let t=k(),n=t.room,s=A(),o=n.queue.map((i,u)=>({q:i,i:u})).filter(({i})=>n.ended?i<=n.current:i<n.current),a=!n.ended&&n.current>=0&&n.queue[n.current]?[{q:n.queue[n.current],i:n.current}]:[],r=n.queue.map((i,u)=>({q:i,i:u})).filter(({i})=>i>n.current);return e.default.createElement("div",{className:"ts-tabbody"},e.default.createElement("div",{className:"ts-row ts-qhead"},e.default.createElement("span",{className:S("ts-badge",n.settings.queueMode==="fair"&&"ts-badge-on"),title:"R\\xE9glable par l\'h\\xF4te"},n.settings.queueMode==="fair"?"Chacun son tour":"File normale"),e.default.createElement("div",{style:{flex:1}}),e.default.createElement("button",{className:"ts-icon",disabled:!s||r.length<2,onClick:()=>p({type:"shuffle"}),title:"M\\xE9langer la suite"},y.shuffle),e.default.createElement("button",{className:"ts-icon",disabled:!s||!r.length,onClick:async()=>await nt({title:"Vider la file ?",message:`Les ${r.length} morceaux \\xE0 suivre seront retir\\xE9s. Le morceau en cours continue.`,ok:"Vider",danger:!0,icon:"\\u{1F5D1}"})&&p({type:"clear"}),title:"Vider la suite"},"\\u{1F5D1}")),t.results&&e.default.createElement("div",{className:"ts-results"},e.default.createElement("div",{className:"ts-row"},e.default.createElement("span",{className:"ts-section",style:{flex:1}},"R\\xE9sultats"),e.default.createElement("button",{className:"ts-icon",onClick:()=>m({results:null})},"\\u2715")),t.results.error&&e.default.createElement("div",{className:"ts-hint ts-warn-text"},t.results.error),t.results.results?.map(i=>e.default.createElement("div",{className:"ts-track",key:i.id},e.default.createElement(ft,{src:i.cover,size:34}),e.default.createElement("div",{className:"ts-meta"},e.default.createElement("div",{className:"ts-t1"},i.title),e.default.createElement("div",{className:"ts-t2"},i.artist)),e.default.createElement("button",{className:"ts-icon",onClick:()=>p({type:"add",tracks:[i]})},y.plus)))),e.default.createElement("div",{className:"ts-scroll"},a.length>0&&e.default.createElement("div",{className:"ts-section"},"En cours"),a.map(({q:i,i:u})=>e.default.createElement(ie,{key:i.uid,q:i,i:u})),e.default.createElement("div",{className:"ts-section"},"\\xC0 suivre",r.length?` \\xB7 ${r.length}`:""),r.length?r.map(({q:i,i:u})=>e.default.createElement(ie,{key:i.uid,q:i,i:u})):e.default.createElement("div",{className:"ts-empty"},"Rien \\xE0 suivre. Clic droit sur un morceau dans Tidal \\u2192 \\xAB TidalSync : ajouter \\xBB."),o.length>0&&e.default.createElement("details",{className:"ts-played-block"},e.default.createElement("summary",{className:"ts-section"},"D\\xE9j\\xE0 jou\\xE9s \\xB7 ",o.length),o.slice().reverse().map(({q:i})=>e.default.createElement("div",{key:i.uid,className:"ts-track ts-played"},e.default.createElement(ft,{src:i.cover,size:34}),e.default.createElement("div",{className:"ts-meta"},e.default.createElement("div",{className:"ts-t1"},i.title||`Morceau ${i.id}`),e.default.createElement("div",{className:"ts-t2"},i.artist)),Ct()&&e.default.createElement("button",{className:"ts-icon",title:"Remettre dans la file",onClick:()=>p({type:"add",tracks:[i]})},y.plus),s&&e.default.createElement("button",{className:"ts-icon",title:"Rejouer maintenant",onClick:()=>p({type:"playIndex",uid:i.uid})},"\\u25B6"))))))}function Ke(){let t=k(),[n,s]=e.default.useState(""),o=e.default.useRef(null);e.default.useEffect(()=>{o.current&&(o.current.scrollTop=1e9)},[t.chat.length]);let a=()=>{n.trim()&&p({type:"chat",text:n.trim()}),s("")};return e.default.createElement("div",{className:"ts-tabbody"},e.default.createElement("div",{className:"ts-scroll ts-chat",ref:o},!t.chat.length&&e.default.createElement("div",{className:"ts-empty"},"Dites bonjour \\u{1F44B}"),t.chat.map((r,i)=>r.system?e.default.createElement("div",{key:i,className:"ts-sys"},r.text):e.default.createElement("div",{key:i,className:S("ts-msg",r.fromId===t.you&&"ts-mine")},e.default.createElement(Z,{id:r.fromId,name:r.from,size:26}),e.default.createElement("div",{className:"ts-bubble"},e.default.createElement("div",{className:"ts-msg-head"},e.default.createElement("b",{style:{color:St(r.fromId||r.from)}},r.from),e.default.createElement("span",null,new Date(r.t).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}))),e.default.createElement("div",{className:"ts-msg-text"},r.text))))),e.default.createElement("div",{className:"ts-row ts-chat-input"},e.default.createElement("input",{value:n,onChange:r=>s(r.target.value),onKeyDown:r=>r.key==="Enter"&&a(),maxLength:500,placeholder:"Message\\u2026"}),e.default.createElement("button",{className:"ts-primary",onClick:a},"Envoyer")))}var Ve=t=>t==null?"":t<120?"ts-good":t<300?"ts-mid":"ts-badl";function Qe({m:t}){let n=k(),s=n.room,o=Y(),a=t.id===n.you,r=a?n.rtt:t.rtt;return e.default.createElement("div",{className:"ts-member"},e.default.createElement("div",{className:"ts-avatar-wrap"},e.default.createElement(Z,{id:t.id,name:t.name,size:34}),e.default.createElement(qt,{s:t.status})),e.default.createElement("div",{className:"ts-meta"},e.default.createElement("div",{className:"ts-t1"},t.name,a&&e.default.createElement("span",{className:"ts-muted"}," (toi)")," ",t.id===s.hostId&&e.default.createElement("span",{title:"H\\xF4te"},y.crown)," ",t.follow&&e.default.createElement("span",{title:"Mode DJ"},"\\u{1F3A7}")),e.default.createElement("div",{className:"ts-t2",title:t.statusMsg},Bt[t.status]||"\\u2026",t.statusMsg?` \\xB7 ${t.statusMsg}`:"")),r!=null&&e.default.createElement("span",{className:S("ts-latency",Ve(r)),title:"Latence avec le serveur"},r," ms"),o&&!a&&e.default.createElement("div",{className:"ts-acts ts-acts-visible"},e.default.createElement("button",{className:"ts-icon",title:"Donner le r\\xF4le d\'h\\xF4te",onClick:async()=>await nt({title:`Donner le r\\xF4le d\'h\\xF4te \\xE0 ${t.name} ?`,message:"Il pourra changer les r\\xE9glages de la salle et retirer des membres. Tu ne seras plus l\'h\\xF4te.",ok:"Donner",icon:"\\u{1F451}"})&&p({type:"giveHost",id:t.id})},y.crown),e.default.createElement("button",{className:"ts-icon",title:"Retirer de la salle",onClick:async()=>await nt({title:`Retirer ${t.name} ?`,message:"Il sera d\\xE9connect\\xE9 de la salle. Il pourra revenir s\'il a le code.",ok:"Retirer",danger:!0,icon:"\\u{1F6AA}"})&&p({type:"kick",id:t.id})},"\\u2715")))}function Je(){let t=k(),n=t.room,s=A(),[o,a]=e.default.useState(c.autoFollow);return e.default.createElement("div",{className:"ts-tabbody"},e.default.createElement("div",{className:"ts-scroll"},n.members.map(r=>e.default.createElement(Qe,{key:r.id,m:r})),e.default.createElement("div",{className:"ts-section",style:{marginTop:18}},"Mon Tidal"),e.default.createElement("div",{className:"ts-mysync"},e.default.createElement(qt,{s:t.sync}),e.default.createElement("span",null,(Bt[t.sync]||t.sync)+(t.syncMsg?" \\u2014 "+t.syncMsg:""))),e.default.createElement("label",{className:"ts-switch",title:"Quand tu changes de morceau, mets pause ou avances dans Tidal, toute la salle suit"},e.default.createElement("input",{type:"checkbox",checked:o,disabled:!s,onChange:r=>a(c.autoFollow=r.target.checked)}),e.default.createElement("span",null,"Mes changements dans Tidal sont suivis par la salle")),e.default.createElement("label",{className:"ts-switch",title:"Tout ce que tu fais dans Tidal est envoy\\xE9 \\xE0 la salle, en permanence"},e.default.createElement("input",{type:"checkbox",checked:t.follow,disabled:!s,onChange:r=>m({follow:r.target.checked})}),e.default.createElement("span",null,"Mode DJ : mon Tidal m\\xE8ne la salle en permanence")),e.default.createElement("button",{className:"ts-ghost",style:{marginTop:10},onClick:$t},y.sync," Me resynchroniser")))}function Ye({onClose:t}){let s=k().room,[o,a]=e.default.useState(s.name),[r,i]=e.default.useState(s.isPublic),[u,x]=e.default.useState(""),[g,h]=e.default.useState(!1),[T,M]=e.default.useState(s.settings.control),[$,P]=e.default.useState(s.settings.add),[Q,R]=e.default.useState(s.settings.queueMode),O=()=>{p({type:"settings",name:o,isPublic:r,control:T,add:$,queueMode:Q,...g?{password:u}:{}}),t()};return e.default.createElement(de,{title:"R\\xE9glages de la salle",onClose:t},e.default.createElement("label",null,"Nom"),e.default.createElement("input",{value:o,onChange:L=>a(L.target.value),maxLength:40}),e.default.createElement("label",null,"Visibilit\\xE9"),e.default.createElement(it,{value:r?"pub":"priv",options:[["pub",`${y.globe} Publique`],["priv",`${y.lock} Priv\\xE9e`]],onChange:L=>i(L==="pub")}),e.default.createElement("label",null,"Mot de passe ",s.locked?"(actif)":"(aucun)"),g?e.default.createElement("input",{type:"password",value:u,onChange:L=>x(L.target.value),placeholder:"Laisser vide pour retirer le mot de passe",autoFocus:!0}):e.default.createElement("button",{className:"ts-ghost",onClick:()=>h(!0)},s.locked?"Changer ou retirer":"Ajouter un mot de passe"),e.default.createElement("label",null,"Qui contr\\xF4le la lecture (pause, suivant, avancer)"),e.default.createElement(it,{value:T,options:[["all","Tout le monde"],["host","Seulement moi"]],onChange:M}),e.default.createElement("label",null,"Qui peut ajouter des morceaux"),e.default.createElement(it,{value:$,options:[["all","Tout le monde"],["host","Seulement moi"]],onChange:P}),e.default.createElement("label",null,"Ordre de la file"),e.default.createElement(it,{value:Q,options:[["normal","Dans l\'ordre d\'ajout"],["fair","Chacun son tour"]],onChange:R}),e.default.createElement("div",{className:"ts-hint"},"\\xAB Chacun son tour \\xBB alterne les morceaux de chaque personne, pour que personne ne monopolise la file."),e.default.createElement("button",{className:"ts-primary ts-block",style:{marginTop:16},onClick:O},"Enregistrer"))}function He(){let t=k(),n=t.room,s=et(),o=$e(s?.cover),[a,r]=e.default.useState("queue"),[i,u]=e.default.useState(!1);e.default.useEffect(()=>{a==="chat"&&t.unread&&m({unread:0})},[a,t.unread]);let x=Math.max(0,n.queue.length-n.current-1),g={"--ts-accent":o||"#33ffee","--ts-cover":s?.cover?`url("${s.cover}")`:"none"};return e.default.createElement("div",{className:"ts-room",style:g},e.default.createElement("div",{className:"ts-backdrop"}),e.default.createElement("div",{className:"ts-roomhead"},e.default.createElement("div",{className:"ts-roomtitle"},e.default.createElement("div",{className:"ts-roomname"},n.name," ",e.default.createElement("span",{className:"ts-vis"},n.isPublic?`${y.globe} publique`:`${y.lock} priv\\xE9e`)),e.default.createElement("button",{className:"ts-codechip",onClick:Pt,title:"Copier l\'invitation"},"code ",e.default.createElement("b",null,n.code)," ",e.default.createElement("span",null,y.copy))),e.default.createElement("div",{style:{flex:1}}),e.default.createElement("span",{className:"ts-pill"},e.default.createElement(qt,{s:t.conn==="online"?t.sync:t.conn}),t.conn==="online"?Bt[t.sync]||t.sync:t.connMsg||t.conn),e.default.createElement("button",{className:"ts-primary",onClick:Pt},"Inviter"),Y()&&e.default.createElement("button",{className:"ts-ghost",onClick:()=>u(!0),title:"R\\xE9glages de la salle"},y.gear," R\\xE9glages"),e.default.createElement("button",{className:"ts-ghost",onClick:async()=>await nt({title:"Quitter la salle ?",message:n.members.length>1?Y()?"Le r\\xF4le d\'h\\xF4te passera automatiquement \\xE0 quelqu\'un d\'autre.":"Tu pourras revenir avec le m\\xEAme code.":"Tu es seul : la salle dispara\\xEEtra apr\\xE8s un moment.",ok:"Quitter",danger:!0,icon:"\\u{1F44B}"})&&It()},"Quitter")),e.default.createElement("div",{className:"ts-roomgrid"},e.default.createElement("div",{className:"ts-main"},e.default.createElement(Oe,null),e.default.createElement(Ue,null)),e.default.createElement("div",{className:"ts-side"},e.default.createElement("div",{className:"ts-tabs"},e.default.createElement("button",{className:S(a==="queue"&&"ts-on"),onClick:()=>r("queue")},"File ",x?e.default.createElement("span",{className:"ts-num"},x):null),e.default.createElement("button",{className:S(a==="chat"&&"ts-on"),onClick:()=>r("chat")},"Chat ",t.unread&&a!=="chat"?e.default.createElement("span",{className:"ts-num ts-num-hot"},t.unread):null),e.default.createElement("button",{className:S(a==="members"&&"ts-on"),onClick:()=>r("members")},"Membres ",e.default.createElement("span",{className:"ts-num"},n.members.length))),a==="queue"&&e.default.createElement(_e,null),a==="chat"&&e.default.createElement(Ke,null),a==="members"&&e.default.createElement(Je,null))),i&&e.default.createElement(Ye,{onClose:()=>u(!1)}))}function We(){let n=k().confirm;return e.default.useEffect(()=>{if(!n)return;let s=o=>{o.key==="Escape"&&W(!1),o.key==="Enter"&&W(!0)};return window.addEventListener("keydown",s),()=>window.removeEventListener("keydown",s)},[n]),n?e.default.createElement("div",{className:"ts-modal-bg",onMouseDown:s=>s.target===s.currentTarget&&W(!1)},e.default.createElement("div",{className:"ts-modal ts-confirm"},n.icon&&e.default.createElement("div",{className:S("ts-confirm-icon",n.danger&&"ts-danger-icon")},n.icon),e.default.createElement("h3",null,n.title),n.message&&e.default.createElement("p",null,n.message),e.default.createElement("div",{className:"ts-confirm-actions"},e.default.createElement("button",{className:"ts-ghost",onClick:()=>W(!1)},"Annuler"),e.default.createElement("button",{className:n.danger?"ts-danger":"ts-primary",onClick:()=>W(!0),autoFocus:!0},n.ok)))):null}function Xe(){let t=k(),[n,s]=e.default.useState(!1);return e.default.useEffect(()=>{if(!t.toast)return;s(!0);let o=setTimeout(()=>s(!1),t.toast.kind==="info"?2800:4500);return()=>clearTimeout(o)},[t.toast?.t]),n&&t.toast?e.default.createElement("div",{className:S("ts-toast",t.toast.kind==="info"&&"ts-toast-info")},t.toast.msg):null}function ce(){let t=k();return e.default.createElement("div",{className:"ts-root"},t.room?e.default.createElement(He,null):t.conn==="reconnecting"?e.default.createElement("div",{className:"ts-center"},e.default.createElement("div",{className:"ts-spinner"}),e.default.createElement("div",null,"Reconnexion \\xE0 la salle ",c.lastCode,"\\u2026"),e.default.createElement("div",{className:"ts-hint"},t.connMsg),e.default.createElement("button",{className:"ts-ghost",onClick:It},"Annuler")):e.default.createElement(Fe,null),e.default.createElement(We,null),e.default.createElement(Xe,null))}new C.StyleTag("TidalSync",v,Qt);var Ge=I.Page.register("TidalSync",v,z.default.createElement(ce,null)),bt=()=>Ge.open(),ue=t=>{t.ctrlKey&&t.shiftKey&&!t.altKey&&t.key.toLowerCase()==="y"&&(t.preventDefault(),t.stopPropagation(),bt())};window.addEventListener("keydown",ue,!0);v.add(()=>window.removeEventListener("keydown",ue,!0));try{let t=C.ContextMenu.addButton(v);t.text="TidalSync",t.onClick(bt),C.ContextMenu.onOpen(v,async({event:n,contextMenu:s})=>{if(n.type!=="USER_PROFILE")return;let o=await t.show(s);o&&(o.style.color="#33ffee")})}catch(t){D.err.withContext("profileMenu")(t)}try{let t=C.ContextMenu.addButton(v),n=C.ContextMenu.addButton(v);C.ContextMenu.onMediaItem(v,async({mediaCollection:s,contextMenu:o})=>{if(!d.room)return;let a=await s.count();if(!a||!o.isConnected)return;let r=a>1?`${a} morceaux`:"\\xE0 la file",i=(u,x)=>async()=>{x.text="TidalSync : envoi\\u2026";try{let g=await mt(s);g.length&&p({type:u,tracks:g})}catch(g){D.err.withContext("contextMenu")(g)}C.redux.actions["contextMenu/CLOSE"]()};t.text=`TidalSync : ajouter ${r}`,t.onClick(i("add",t)),n.text=a>1?`TidalSync : lire ces ${a} morceaux juste apr\\xE8s`:"TidalSync : lire juste apr\\xE8s",n.onClick(i("addNext",n)),await t.show(o),(!(s instanceof C.Playlist)||a<=50)&&await n.show(o)})}catch(t){D.err.withContext("contextMenu")(t)}var j=document.createElement("div");j.id="ts-float";j.title="Ouvrir TidalSync (Ctrl+Shift+Y)";j.onclick=bt;v.add(()=>j.remove());var Ze=()=>{if(!c.showFloatingButton)return j.remove();j.isConnected||(document.body??document.documentElement).appendChild(j);let t=d.room?d.sync:d.conn,n=d.room?`${d.room.name} \\xB7 ${d.room.members.length} \\u{1F465}`:d.conn==="reconnecting"?"reconnexion\\u2026":"";j.innerHTML=`<span class="ts-dot ts-${t}"></span><span><span class="ts-float-logo">TidalSync</span></span><span></span>`,j.lastChild.textContent=n?"\\xB7 "+n:""},pe="",Re=setInterval(()=>{let t=`${c.showFloatingButton}${d.conn}${d.sync}${d.room?.name}${d.room?.members.length}`;(t!==pe||!j.isConnected)&&(pe=t,Ze())},500);v.add(()=>clearInterval(Re));c.autoJoin&&c.lastCode&&(0,C.safeTimeout)(v,()=>!Rt()&&pt(c.name,c.lastCode,c.lastPassword),1500);var Dn=()=>{let[t,n]=z.default.useState(c.autoJoin),[s,o]=z.default.useState(c.showFloatingButton),[a,r]=z.default.useState(c.seekLatencyMs);return z.default.createElement(I.LunaSettings,null,z.default.createElement(I.LunaButtonSetting,{title:"Ouvrir TidalSync",desc:"Raccourci : Ctrl+Shift+Y, ou menu de ton profil \\u2192 TidalSync",onClick:bt},"Ouvrir"),z.default.createElement(I.LunaSwitchSetting,{title:"Rejoindre automatiquement la derni\\xE8re salle",desc:"Au d\\xE9marrage de Tidal",checked:t,onChange:(i,u)=>n(c.autoJoin=u)}),z.default.createElement(I.LunaSwitchSetting,{title:"Bouton flottant",desc:"Affiche l\'\\xE9tat de la synchro en bas \\xE0 droite",checked:s,onChange:(i,u)=>o(c.showFloatingButton=u)}),z.default.createElement(I.LunaNumberSetting,{title:"Compensation de latence (ms)",desc:"Augmente si tu es toujours un peu en retard sur les autres, baisse si tu es en avance (d\\xE9faut 250)",value:a,min:0,max:2e3,onNumber:i=>r(c.seekLatencyMs=i)}))};export{Dn as Settings,ke as errSignal,Ge as page,v as unloads};\n//# sourceMappingURL=TidalSync.mjs.map\n' };

// server.js
var import_node_http = __toESM(require("node:http"), 1);
var import_node_fs2 = __toESM(require("node:fs"), 1);
var import_node_path2 = __toESM(require("node:path"), 1);
var import_node_url = require("node:url");

// node_modules/ws/wrapper.mjs
var import_stream = __toESM(require_stream(), 1);
var import_extension = __toESM(require_extension(), 1);
var import_permessage_deflate = __toESM(require_permessage_deflate(), 1);
var import_receiver = __toESM(require_receiver(), 1);
var import_sender = __toESM(require_sender(), 1);
var import_subprotocol = __toESM(require_subprotocol(), 1);
var import_websocket = __toESM(require_websocket(), 1);
var import_websocket_server = __toESM(require_websocket_server(), 1);

// server.js
var import_node_crypto = require("node:crypto");

// lib/tidalApi.js
var ID = process.env.TIDAL_CLIENT_ID;
var SECRET = process.env.TIDAL_CLIENT_SECRET;
var COUNTRY = process.env.COUNTRY || "FR";
var BASE = "https://openapi.tidal.com/v2";
var token = null;
var tokenExp = 0;
async function getToken() {
  if (token && Date.now() < tokenExp - 6e4) return token;
  const res = await fetch("https://auth.tidal.com/v1/oauth2/token", {
    method: "POST",
    headers: { authorization: "Basic " + Buffer.from(`${ID}:${SECRET}`).toString("base64"), "content-type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials"
  });
  if (!res.ok) throw new Error("auth " + res.status);
  const j = await res.json();
  token = j.access_token;
  tokenExp = Date.now() + (j.expires_in || 3600) * 1e3;
  return token;
}
async function get(path3) {
  const url = path3.startsWith("http") ? path3 : BASE + path3;
  const res = await fetch(url, { headers: { authorization: "Bearer " + await getToken(), accept: "application/vnd.api+json" } });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}
function isoDurationMs(d) {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:([\d.]+)S)?/.exec(d || "");
  return m ? ((+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0)) * 1e3 : 0;
}
function toTracks(doc) {
  const inc = new Map((doc.included || []).map((x) => [x.type + ":" + x.id, x]));
  const data = Array.isArray(doc.data) ? doc.data : [doc.data];
  return data.filter((t) => t && t.type === "tracks").map((t) => {
    const rel = t.relationships || {};
    const artists = (rel.artists?.data || []).map((a) => inc.get("artists:" + a.id)?.attributes?.name).filter(Boolean);
    const album = inc.get("albums:" + rel.albums?.data?.[0]?.id);
    const art = inc.get("artworks:" + album?.relationships?.coverArt?.data?.[0]?.id);
    const files = art?.attributes?.files || [];
    const cover = (files.find((f) => f.meta?.width >= 300 && f.meta?.width <= 700) || files[0])?.href || null;
    return { id: String(t.id), title: t.attributes?.title + (t.attributes?.version ? ` (${t.attributes.version})` : ""), artist: artists.join(", ") || null, duration: isoDurationMs(t.attributes?.duration), cover };
  });
}
async function tracksByIds(ids) {
  const out = [];
  for (let i = 0; i < ids.length; i += 20) {
    const chunk = ids.slice(i, i + 20);
    const doc = await get(`/tracks?countryCode=${COUNTRY}&filter[id]=${chunk.join(",")}&include=artists,albums.coverArt`);
    const got = new Map(toTracks(doc).map((t) => [t.id, t]));
    for (const id of chunk) out.push(got.get(String(id)) || { id: String(id) });
  }
  return out;
}
var tidalApi = {
  enabled: !!(ID && SECRET),
  async track(id) {
    return (await tracksByIds([id]))[0];
  },
  async search(q) {
    if (!q) return [];
    const doc = await get(`/searchResults/${encodeURIComponent(q)}/relationships/tracks?countryCode=${COUNTRY}`);
    const ids = (doc.data || []).filter((x) => x.type === "tracks").map((x) => x.id).slice(0, 15);
    return ids.length ? tracksByIds(ids) : [];
  },
  async collection(type, id) {
    const kind = { album: "albums", playlist: "playlists", mix: "playlists" }[type];
    if (!kind) return [];
    const ids = [];
    let next2 = `/${kind}/${id}/relationships/items?countryCode=${COUNTRY}`;
    while (next2 && ids.length < 500) {
      const doc = await get(next2);
      for (const x of doc.data || []) if (x.type === "tracks") ids.push(x.id);
      next2 = doc.links?.next ? doc.links.next.startsWith("http") ? doc.links.next : BASE + doc.links.next : null;
    }
    return tracksByIds(ids);
  }
};

// lib/guard.js
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var import_node_os = __toESM(require("node:os"), 1);
function installGuard(name) {
  const exeDir = process.pkg ? import_node_path.default.dirname(process.execPath) : process.cwd();
  const inZip = process.pkg && /\\Temp\d*_[^\\]*\.zip\\/i.test(process.execPath);
  if (inZip) fatal(`${name} est lanc\xE9 depuis l'int\xE9rieur du fichier .zip.
Fais clic droit sur le .zip \u2192 \xAB Extraire tout\u2026 \xBB, puis lance le .exe depuis le dossier extrait.`);
  const onErr = (e) => fatal(`${e?.stack || e}`);
  process.on("uncaughtException", onErr);
  process.on("unhandledRejection", onErr);
  function fatal(msg) {
    const text = `[${(/* @__PURE__ */ new Date()).toISOString()}] ${name} \u2014 erreur :
${msg}

Version de Windows : ${import_node_os.default.release()} | Dossier : ${exeDir}
`;
    console.error("\n==========================================\n" + text + "==========================================");
    for (const dir of [exeDir, import_node_os.default.tmpdir()]) {
      try {
        import_node_fs.default.writeFileSync(import_node_path.default.join(dir, `${name}-erreur.txt`), text);
        console.error(`D\xE9tail enregistr\xE9 dans : ${import_node_path.default.join(dir, name + "-erreur.txt")}`);
        break;
      } catch {
      }
    }
    if (process.pkg || process.platform === "win32") {
      console.error("\nAppuie sur Entr\xE9e pour fermer cette fen\xEAtre.");
      try {
        process.stdin.resume();
        process.stdin.once("data", () => process.exit(1));
      } catch {
        setTimeout(() => process.exit(1), 6e5);
      }
    } else process.exit(1);
  }
  return { exeDir, fatal };
}

// server.js
var import_meta = {};
var guard = installGuard("TidalSync-Serveur");
var PORT = Number(process.env.PORT || 8787);
var VERSION = 2;
var rooms = /* @__PURE__ */ new Map();
var REACTIONS = ["\u{1F525}", "\u2764\uFE0F", "\u{1F602}", "\u{1F62E}", "\u{1F44F}", "\u{1F389}", "\u{1F480}", "\u{1F976}", "\u{1F57A}", "\u{1F62D}"];
var CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var now = () => Date.now();
var clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, max);
var normCode = (s) => clean(s, 32).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
function parseTrackRef(input) {
  const s = String(input ?? "").trim();
  const m = s.match(/(track|album|playlist|mix)\/([A-Za-z0-9-]+)/i);
  if (m) return { type: m[1].toLowerCase(), id: m[2] };
  if (/^\d+$/.test(s)) return { type: "track", id: s };
  return null;
}
function newCode() {
  for (let n = 0; n < 1e3; n++) {
    let c = "";
    for (let i = 0; i < 4; i++) c += CODE_CHARS[(0, import_node_crypto.randomInt)(CODE_CHARS.length)];
    if (!rooms.has(c)) return c;
  }
  return (0, import_node_crypto.randomUUID)().slice(0, 6).toUpperCase();
}
function newRoom({ code, name, isPublic = false, password = "" }) {
  return {
    code,
    name: name || `Salle ${code}`,
    isPublic,
    password,
    hostId: null,
    members: /* @__PURE__ */ new Map(),
    queue: [],
    current: -1,
    ended: false,
    playing: false,
    startedAt: 0,
    pausedPos: 0,
    settings: { control: "all", add: "all", queueMode: "normal" },
    chat: [],
    history: [],
    skipVotes: /* @__PURE__ */ new Set(),
    createdAt: now(),
    emptySince: 0
  };
}
var position = (r) => r.playing ? now() - r.startedAt : r.pausedPos;
var currentItem = (r) => r.ended ? null : r.queue[r.current] || null;
var isHost = (r, m) => m && m.id === r.hostId;
var canControl = (r, m) => m && (isHost(r, m) || r.settings.control === "all");
var canAdd = (r, m) => m && (isHost(r, m) || r.settings.add === "all");
function roomSummary(r) {
  const it = currentItem(r);
  return {
    code: r.code,
    name: r.name,
    locked: !!r.password,
    members: r.members.size,
    names: [...r.members.values()].slice(0, 5).map((m) => m.name),
    playing: r.playing,
    nowPlaying: it ? { title: it.title, artist: it.artist, cover: it.cover } : null
  };
}
var publicRooms = () => [...rooms.values()].filter((r) => r.isPublic && r.members.size > 0).map(roomSummary).sort((a, b) => b.members - a.members).slice(0, 50);
function publicState(r) {
  return {
    code: r.code,
    name: r.name,
    isPublic: r.isPublic,
    locked: !!r.password,
    hostId: r.hostId,
    settings: r.settings,
    allowAll: r.settings.control === "all",
    members: [...r.members.values()].map((m) => ({ id: m.id, name: m.name, status: m.status, statusMsg: m.statusMsg, follow: m.follow, rtt: m.rtt ?? null, joinedAt: m.joinedAt })),
    queue: r.queue,
    current: r.current,
    ended: r.ended,
    playing: r.playing,
    startedAt: r.startedAt,
    pausedPos: r.pausedPos,
    skipVotes: r.skipVotes.size,
    skipNeeded: Math.max(1, Math.ceil(r.members.size / 2)),
    history: r.history.slice(-40),
    searchAvailable: tidalApi.enabled,
    version: VERSION
  };
}
function send(ws, msg) {
  if (ws.readyState === 1) ws.send(JSON.stringify(msg));
}
function broadcast(r, msg) {
  for (const m of r.members.values()) send(m.ws, msg);
}
function pushState(r) {
  if (r.pushTimer) return;
  r.pushTimer = setTimeout(() => {
    r.pushTimer = null;
    broadcast(r, { type: "state", room: publicState(r), serverNow: now() });
  }, 30);
}
function sysChat(r, text, kind = "info") {
  addChat(r, { system: true, kind, text });
}
function addChat(r, entry) {
  const e = { ...entry, t: now() };
  r.chat.push(e);
  if (r.chat.length > 200) r.chat.shift();
  broadcast(r, { type: "chat", entry: e });
}
function startItem(r, index, pos = 0, playing = true) {
  const prev = r.queue[r.current];
  if (prev && !r.ended && index !== r.current) {
    r.history.push({ ...prev, t: now() });
    if (r.history.length > 100) r.history.shift();
  }
  r.current = index;
  r.skipVotes.clear();
  r.ended = false;
  r.playing = playing && index >= 0;
  r.startedAt = now() - pos;
  r.pausedPos = pos;
}
function next(r) {
  if (r.current + 1 < r.queue.length) startItem(r, r.current + 1);
  else {
    const prev = r.queue[r.current];
    if (prev && !r.ended) r.history.push({ ...prev, t: now() });
    r.playing = false;
    r.pausedPos = 0;
    r.ended = true;
  }
}
function reorderFair(r) {
  if (r.settings.queueMode !== "fair") return;
  const start = r.ended ? r.current + 1 : r.current + 1;
  const head = r.queue.slice(0, Math.max(0, start));
  const upcoming = r.queue.slice(Math.max(0, start));
  const pinned = [];
  while (upcoming.length && upcoming[0].pinned) pinned.push(upcoming.shift());
  const byUser = /* @__PURE__ */ new Map();
  for (const it of upcoming) {
    const k = it.addedById || it.addedBy;
    if (!byUser.has(k)) byUser.set(k, []);
    byUser.get(k).push(it);
  }
  const curBy = r.queue[r.current]?.addedById || null;
  const order = [...byUser.keys()];
  if (curBy && order.includes(curBy) && order.length > 1) {
    order.splice(order.indexOf(curBy), 1);
    order.push(curBy);
  }
  const fair = [];
  for (let round = 0; fair.length < upcoming.length; round++) for (const k of order) {
    const it = byUser.get(k)[round];
    if (it) fair.push(it);
  }
  r.queue = head.concat(pinned, fair);
}
function makeItem(t, member, pinned = false) {
  return {
    uid: (0, import_node_crypto.randomUUID)().slice(0, 8),
    id: String(t.id),
    title: clean(t.title, 200) || null,
    artist: clean(t.artist, 200) || null,
    cover: typeof t.cover === "string" && /^https:\/\//.test(t.cover) ? t.cover : null,
    duration: Number(t.duration) > 0 ? Number(t.duration) : 0,
    addedBy: member.name,
    addedById: member.id,
    pinned
  };
}
async function resolveTracks(ref, explicit, given) {
  if (Array.isArray(given)) return given.filter((t) => t && /^\d+$/.test(String(t.id))).slice(0, 500);
  if (explicit?.id && /^\d+$/.test(String(explicit.id))) return [explicit];
  if (!ref) return [];
  if (ref.type === "track") {
    const meta = tidalApi.enabled ? await tidalApi.track(ref.id).catch(() => null) : null;
    return [meta || { id: ref.id }];
  }
  if (!tidalApi.enabled) throw new Error("Les liens d'album/playlist demandent une cl\xE9 API Tidal sur le serveur. Colle un lien de morceau.");
  const list = await tidalApi.collection(ref.type, ref.id);
  if (!list.length) throw new Error("Aucun morceau trouv\xE9 dans ce lien.");
  return list;
}
function enter(ws, member, roomRef, room, name) {
  if (room.members.size >= 50) return send(ws, { type: "error", fatal: true, code: "full", msg: "Salle pleine." });
  member.name = name;
  member.ws = ws;
  member.status = "connecting";
  member.joinedAt = now();
  room.members.set(member.id, member);
  room.emptySince = 0;
  if (!room.hostId || !room.members.has(room.hostId)) room.hostId = member.id;
  roomRef.room = room;
  send(ws, { type: "welcome", you: member.id, code: room.code, chat: room.chat.slice(-60), reactions: REACTIONS, version: VERSION });
  sysChat(room, `${name} a rejoint la salle`, "join");
  pushState(room);
}
async function handle(ws, member, roomRef, msg) {
  const r = roomRef.room;
  if (msg.type === "ping") {
    if (Number(msg.rtt) >= 0) member.rtt = Math.min(9999, Math.round(Number(msg.rtt)));
    return send(ws, { type: "pong", t: msg.t, s: now() });
  }
  if (msg.type === "listRooms") return send(ws, { type: "rooms", rooms: publicRooms() });
  if (!r) {
    const name = clean(msg.name, 24) || "Anonyme";
    if (msg.type === "create") {
      const code = newCode();
      const room = newRoom({ code, name: clean(msg.roomName, 40) || `Salle de ${name}`, isPublic: msg.isPublic !== false, password: clean(msg.password, 64) });
      rooms.set(code, room);
      return enter(ws, member, roomRef, room, name);
    }
    if (msg.type === "join") {
      const room = rooms.get(normCode(msg.code));
      if (!room) return send(ws, { type: "error", fatal: true, code: "notFound", msg: "Aucune salle avec ce code. V\xE9rifie le code, ou cr\xE9e une salle." });
      if (room.password && room.password !== clean(msg.password, 64)) return send(ws, { type: "error", fatal: true, code: msg.password ? "badPassword" : "needPassword", msg: msg.password ? "Mot de passe incorrect." : "Cette salle demande un mot de passe." });
      return enter(ws, member, roomRef, room, name);
    }
    if (msg.type === "hello") {
      const code = normCode(msg.room);
      if (!code) return send(ws, { type: "error", fatal: true, msg: "Nom de salle invalide." });
      let room = rooms.get(code);
      if (!room) {
        room = newRoom({ code, name: code, isPublic: false, password: clean(msg.password, 64) });
        rooms.set(code, room);
      } else if (room.password && room.password !== clean(msg.password, 64)) return send(ws, { type: "error", fatal: true, msg: "Mot de passe incorrect." });
      return enter(ws, member, roomRef, room, name);
    }
    return;
  }
  const ctrl = canControl(r, member);
  const deny = (what = "contr\xF4ler la lecture") => send(ws, { type: "error", msg: `Seul l'h\xF4te peut ${what} dans cette salle.` });
  switch (msg.type) {
    case "status":
      member.status = clean(msg.status, 16);
      member.statusMsg = clean(msg.msg, 160);
      member.follow = !!msg.follow;
      return pushState(r);
    case "trackInfo": {
      for (const it of r.queue) if (it.id === String(msg.id)) {
        if (!it.title && msg.title) it.title = clean(msg.title, 200);
        if (!it.artist && msg.artist) it.artist = clean(msg.artist, 200);
        if (!it.cover && typeof msg.cover === "string" && /^https:\/\//.test(msg.cover)) it.cover = msg.cover;
        if (Number(msg.duration) > 0 && Math.abs(it.duration - msg.duration) > 1500) it.duration = Number(msg.duration);
      }
      return pushState(r);
    }
    case "search": {
      if (!tidalApi.enabled) return send(ws, { type: "searchResults", q: msg.q, error: "Recherche indisponible : pas de cl\xE9 API Tidal sur le serveur." });
      try {
        send(ws, { type: "searchResults", q: msg.q, results: await tidalApi.search(clean(msg.q, 120)) });
      } catch (e) {
        send(ws, { type: "searchResults", q: msg.q, error: "Recherche impossible : " + e.message });
      }
      return;
    }
    case "add":
    case "addNext":
    case "playNow": {
      if (msg.type === "playNow" && !ctrl) return deny();
      if (!canAdd(r, member)) return deny("ajouter des morceaux");
      let type = msg.type;
      if (type === "addNext" && r.settings.queueMode === "fair" && !ctrl) type = "add";
      let tracks;
      try {
        tracks = await resolveTracks(parseTrackRef(msg.url), msg.track, msg.tracks);
      } catch (e) {
        return send(ws, { type: "error", msg: e.message });
      }
      if (!tracks.length) return send(ws, { type: "error", msg: "Lien Tidal non reconnu. Exemple : https://tidal.com/browse/track/12345678" });
      const items = tracks.slice(0, 500).map((t) => makeItem(t, member, type !== "add"));
      if (r.queue.length + items.length > 2e3) return send(ws, { type: "error", msg: "La file est pleine." });
      if (type === "add") {
        const wasIdle = r.current === -1 || r.ended;
        r.queue.push(...items);
        if (wasIdle) startItem(r, r.queue.length - items.length);
        reorderFair(r);
      } else {
        const at = r.ended ? r.queue.length : r.current + 1;
        r.queue.splice(at, 0, ...items);
        if (type === "playNow") startItem(r, at, Number(msg.pos) > 0 ? Number(msg.pos) : 0, msg.playing !== false);
        else if (r.current === -1 || r.ended) startItem(r, at);
      }
      sysChat(r, `${member.name} a ajout\xE9 ${items.length > 1 ? items.length + " morceaux" : items[0].title || "un morceau"}`, "add");
      return pushState(r);
    }
    case "remove": {
      const i = r.queue.findIndex((x) => x.uid === msg.uid);
      if (i < 0) return;
      if (!ctrl && !(r.queue[i].addedById === member.id && i > r.current)) return deny("retirer ce morceau");
      r.queue.splice(i, 1);
      if (i < r.current) r.current--;
      else if (i === r.current && !r.ended) {
        if (r.current < r.queue.length) startItem(r, r.current, 0, r.playing);
        else {
          r.current = r.queue.length - 1;
          r.playing = false;
          r.pausedPos = 0;
          r.ended = r.current >= 0;
        }
      }
      return pushState(r);
    }
    case "move": {
      if (!ctrl) return deny("r\xE9organiser la file");
      const i = r.queue.findIndex((x) => x.uid === msg.uid);
      if (i < 0) return;
      const to = Math.max(0, Math.min(r.queue.length - 1, Number(msg.to) | 0));
      const cur = r.queue[r.current];
      const [it] = r.queue.splice(i, 1);
      r.queue.splice(to, 0, it);
      it.pinned = r.settings.queueMode === "fair";
      r.current = cur ? r.queue.indexOf(cur) : -1;
      return pushState(r);
    }
    case "clear": {
      if (!ctrl) return deny("vider la file");
      const cur = currentItem(r);
      r.queue = r.queue.slice(0, r.current + (cur ? 1 : 0));
      if (r.ended) r.queue = r.queue.slice(0, r.current + 1);
      return pushState(r);
    }
    case "shuffle": {
      if (!ctrl) return deny("m\xE9langer la file");
      const head = r.queue.slice(0, r.current + 1), tail = r.queue.slice(r.current + 1);
      for (let i = tail.length - 1; i > 0; i--) {
        const j = (0, import_node_crypto.randomInt)(i + 1);
        [tail[i], tail[j]] = [tail[j], tail[i]];
      }
      r.queue = head.concat(tail);
      return pushState(r);
    }
    case "playIndex": {
      if (!ctrl) return deny();
      const i = r.queue.findIndex((x) => x.uid === msg.uid);
      if (i < 0) return;
      startItem(r, i);
      return pushState(r);
    }
    case "play":
      if (!ctrl) return deny();
      if ((r.current < 0 || r.ended) && r.queue.length) startItem(r, r.current < 0 ? 0 : Math.min(r.current + (r.ended ? 1 : 0), r.queue.length - 1));
      else if (!r.playing && r.current >= 0) {
        r.playing = true;
        r.startedAt = now() - r.pausedPos;
      }
      return pushState(r);
    case "pause":
      if (!ctrl) return deny();
      if (r.playing) {
        r.pausedPos = position(r);
        r.playing = false;
      }
      return pushState(r);
    case "seek": {
      if (!ctrl) return deny();
      const it = currentItem(r);
      if (!it) return;
      const pos = Math.max(0, Math.min(Number(msg.pos) || 0, it.duration || Infinity));
      r.pausedPos = pos;
      r.startedAt = now() - pos;
      return pushState(r);
    }
    case "next":
      if (!ctrl) return deny();
      next(r);
      return pushState(r);
    case "prev":
      if (!ctrl) return deny();
      if (position(r) > 4e3 || r.current <= 0) startItem(r, Math.max(r.current, 0), 0, true);
      else startItem(r, r.current - 1);
      return pushState(r);
    case "voteSkip": {
      if (!currentItem(r)) return;
      r.skipVotes.add(member.id);
      const needed = Math.max(1, Math.ceil(r.members.size / 2));
      if (r.skipVotes.size >= needed) {
        sysChat(r, "Vote valid\xE9 : morceau pass\xE9", "skip");
        next(r);
      }
      return pushState(r);
    }
    case "react": {
      if (!REACTIONS.includes(msg.emoji)) return;
      if (now() - (member.lastReact || 0) < 250) return;
      member.lastReact = now();
      return broadcast(r, { type: "reaction", emoji: msg.emoji, from: member.name, fromId: member.id, t: now() });
    }
    case "chat": {
      const text = clean(msg.text, 500);
      if (!text) return;
      if (now() - (member.lastChat || 0) < 400) return;
      member.lastChat = now();
      return addChat(r, { from: member.name, fromId: member.id, text });
    }
    case "settings": {
      if (!isHost(r, member)) return deny("changer les r\xE9glages");
      const changes = [];
      if (typeof msg.name === "string" && clean(msg.name, 40) && clean(msg.name, 40) !== r.name) {
        r.name = clean(msg.name, 40);
        changes.push(`nom : ${r.name}`);
      }
      if (typeof msg.isPublic === "boolean" && msg.isPublic !== r.isPublic) {
        r.isPublic = msg.isPublic;
        changes.push(r.isPublic ? "salle publique" : "salle priv\xE9e");
      }
      if (typeof msg.password === "string" && clean(msg.password, 64) !== r.password) {
        r.password = clean(msg.password, 64);
        changes.push(r.password ? "mot de passe chang\xE9" : "mot de passe retir\xE9");
      }
      if (msg.control === "all" || msg.control === "host") {
        if (msg.control !== r.settings.control) {
          r.settings.control = msg.control;
          changes.push(msg.control === "all" ? "tout le monde contr\xF4le la lecture" : "seul l'h\xF4te contr\xF4le la lecture");
        }
      }
      if (msg.add === "all" || msg.add === "host") {
        if (msg.add !== r.settings.add) {
          r.settings.add = msg.add;
          changes.push(msg.add === "all" ? "tout le monde peut ajouter" : "seul l'h\xF4te peut ajouter");
        }
      }
      if (msg.queueMode === "normal" || msg.queueMode === "fair") {
        if (msg.queueMode !== r.settings.queueMode) {
          r.settings.queueMode = msg.queueMode;
          for (const it of r.queue) it.pinned = false;
          reorderFair(r);
          changes.push(msg.queueMode === "fair" ? "file \xAB chacun son tour \xBB" : "file normale");
        }
      }
      if (changes.length) sysChat(r, `R\xE9glages : ${changes.join(", ")}`, "settings");
      return pushState(r);
    }
    case "setAllowAll":
      if (!isHost(r, member)) return;
      r.settings.control = msg.value ? "all" : "host";
      sysChat(r, msg.value ? "Tout le monde contr\xF4le la lecture" : "Seul l'h\xF4te contr\xF4le la lecture", "settings");
      return pushState(r);
    case "giveHost": {
      if (!isHost(r, member) || !r.members.has(msg.id)) return;
      r.hostId = msg.id;
      sysChat(r, `${r.members.get(msg.id).name} est maintenant l'h\xF4te`, "host");
      return pushState(r);
    }
    case "kick": {
      if (!isHost(r, member) || msg.id === member.id) return;
      const k = r.members.get(msg.id);
      if (!k) return;
      send(k.ws, { type: "error", fatal: true, code: "kicked", msg: "Tu as \xE9t\xE9 retir\xE9 de la salle par l'h\xF4te." });
      k.ws.close();
      return;
    }
    case "leave":
      leave(member, roomRef);
      roomRef.room = null;
      return;
  }
}
function leave(member, roomRef) {
  const r = roomRef.room;
  if (!r) return;
  if (r.members.get(member.id) !== member) return;
  r.members.delete(member.id);
  if (r.hostId === member.id) {
    r.hostId = r.members.keys().next().value || null;
    if (r.hostId) sysChat(r, `${r.members.get(r.hostId).name} est maintenant l'h\xF4te`, "host");
  }
  if (!r.members.size) r.emptySince = now();
  sysChat(r, `${member.name} est parti`, "leave");
  pushState(r);
}
setInterval(() => {
  for (const [code, r] of rooms) {
    if (!r.members.size && r.emptySince && now() - r.emptySince > 30 * 60 * 1e3) {
      rooms.delete(code);
      continue;
    }
    const it = currentItem(r);
    if (r.playing && it?.duration > 0 && position(r) >= it.duration + 1200) {
      next(r);
      pushState(r);
    }
  }
}, 500);
var LUNA_FILES = globalThis.__TS_LUNA || loadLunaFiles();
function loadLunaFiles() {
  const out = {};
  try {
    const dir = import_node_path2.default.join(import_node_path2.default.dirname((0, import_node_url.fileURLToPath)(import_meta.url)), "luna", "dist");
    for (const f of ["store.json", "TidalSync.json", "TidalSync.mjs"]) {
      try {
        out[f] = import_node_fs2.default.readFileSync(import_node_path2.default.join(dir, f), "utf8");
      } catch {
      }
    }
  } catch {
  }
  return out;
}
var CORS = { "access-control-allow-origin": "*", "cache-control": "no-cache" };
var server = import_node_http.default.createServer((req, res) => {
  const p = new URL(req.url, "http://x").pathname.replace(/\/+$/, "");
  if (p.startsWith("/luna")) {
    const f = p.slice(6) || "store.json";
    const body = LUNA_FILES[f];
    if (!body) {
      res.writeHead(404, CORS);
      return res.end("Introuvable");
    }
    res.writeHead(200, { ...CORS, "content-type": f.endsWith(".mjs") ? "text/javascript; charset=utf-8" : "application/json; charset=utf-8" });
    return res.end(body);
  }
  if (p === "/rooms") {
    res.writeHead(200, { ...CORS, "content-type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({ rooms: publicRooms(), version: VERSION }));
  }
  res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
  res.end(`TidalSync serveur OK \u2014 ${rooms.size} salle(s)
Plugin TidaLuna : ajoute l'adresse de ce serveur suivie de /luna/store.json dans Luna Settings \u2192 Plugin Store.
`);
});
var wss = new import_websocket_server.default({ server, maxPayload: 64 * 1024 });
wss.on("error", () => {
});
wss.on("connection", (ws) => {
  const member = { id: (0, import_node_crypto.randomUUID)().slice(0, 8), name: "?", status: "connecting", ws };
  const roomRef = { room: null };
  let alive = true;
  ws.on("pong", () => alive = true);
  const hb = setInterval(() => {
    if (!alive) return ws.terminate();
    alive = false;
    ws.ping();
  }, 2e4);
  ws.on("message", async (data) => {
    let msg;
    try {
      msg = JSON.parse(data);
    } catch {
      return;
    }
    if (!msg || typeof msg.type !== "string") return;
    try {
      await handle(ws, member, roomRef, msg);
    } catch (e) {
      console.error(e);
    }
  });
  ws.on("close", () => {
    clearInterval(hb);
    leave(member, roomRef);
  });
});
server.on("error", (e) => guard.fatal(e.code === "EADDRINUSE" ? `Le port ${PORT} est d\xE9j\xE0 utilis\xE9 : le serveur est sans doute d\xE9j\xE0 lanc\xE9.` : e.stack || String(e)));
server.listen(PORT, () => {
  console.log(`TidalSync serveur en \xE9coute sur le port ${PORT}`);
  console.log("Laisse cette fen\xEAtre ouverte. Adresse pour toi : localhost:" + PORT);
  console.log(tidalApi.enabled ? "API Tidal : activ\xE9e (recherche + infos des morceaux)" : "API Tidal : d\xE9sactiv\xE9e (facultatif, voir LISEZMOI)");
});
