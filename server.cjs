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
globalThis.__TS_LUNA = { "store.json": '{"name":"TidalSync","description":"\xC9coute Tidal synchronis\xE9e entre amis","type":"module","scripts":{"build":"rimraf ./dist && tsx esbuild.config.ts"},"devDependencies":{"@inrixia/helpers":"^3.21.2","@types/node":"^25.0.10","@types/react":"^19.2.9","@types/react-dom":"^19.2.3","luna":"github:Inrixia/TidaLuna","oby":"^15.1.2","rimraf":"^6.1.2","tsx":"^4.21.0","typescript":"^5.9.3"},"plugins":["TidalSync.mjs"]}', "TidalSync.json": `{"name":"TidalSync","description":"\xC9coute Tidal synchronis\xE9e avec tes amis : salles, file d'attente commune, chat, mode DJ. Ouvre la page avec Ctrl+Shift+Y ou via le menu de ton profil.","author":{"name":"TidalSync"},"exports":"./src/index.tsx","hash":"i77QFQb+EWc"}`, "TidalSync.mjs": 'var At=Object.create;var dt=Object.defineProperty;var Pt=Object.getOwnPropertyDescriptor;var $t=Object.getOwnPropertyNames;var Bt=Object.getPrototypeOf,jt=Object.prototype.hasOwnProperty;var _=(t,e)=>()=>{try{return e||t((e={exports:{}}).exports,e),e.exports}catch(o){throw e=0,o}};var _t=(t,e,o,r)=>{if(e&&typeof e=="object"||typeof e=="function")for(let a of $t(e))!jt.call(t,a)&&a!==o&&dt(t,a,{get:()=>e[a],enumerable:!(r=Pt(e,a))||r.enumerable});return t};var w=(t,e,o)=>(o=t!=null?At(Bt(t)):{},_t(e||!t||!t.__esModule?dt(o,"default",{value:t,enumerable:!0}):o,t));var A=_((ae,q)=>{q.exports=luna?.core?.modules?.["@luna/lib"];if(q.exports===void 0)throw new Error("Cannot find module @luna/lib in luna.core.modules");luna.core.LunaPlugin.getByName("@luna/lib")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var ut=_((ie,Y)=>{Y.exports=luna?.core?.modules?.["@luna/ui"];if(Y.exports===void 0)throw new Error("Cannot find module @luna/ui in luna.core.modules");luna.core.LunaPlugin.getByName("@luna/ui")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var F=_((le,X)=>{X.exports=luna?.core?.modules?.react;if(X.exports===void 0)throw new Error("Cannot find module react in luna.core.modules");luna.core.LunaPlugin.getByName("react")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var Z=_((de,G)=>{G.exports=luna?.core?.modules?.["@luna/core"];if(G.exports===void 0)throw new Error("Cannot find module @luna/core in luna.core.modules");luna.core.LunaPlugin.getByName("@luna/core")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var Me=w(A()),y=w(A()),x=w(ut()),k=w(F());var pt=".ts-root{--ts-panel:#151519;--ts-panel2:#1f1f26;--ts-line:#2c2c36;--ts-text:#f2f2f5;--ts-muted:#9a9aa8;--ts-accent:#33ffee;--ts-accent2:#00c2b2;color:var(--ts-text);font-size:14px;line-height:1.45;padding:0 24px 24px;box-sizing:border-box;height:100%;display:flex;flex-direction:column}.ts-root *{box-sizing:border-box}.ts-root button{font:inherit;color:var(--ts-text);background:var(--ts-panel2);border:1px solid var(--ts-line);border-radius:8px;padding:6px 12px;cursor:pointer}.ts-root button:hover:not(:disabled){border-color:var(--ts-accent2)}.ts-root button:disabled{opacity:.4;cursor:not-allowed}.ts-root .ts-primary{background:var(--ts-accent);color:#000;border-color:var(--ts-accent);font-weight:600}.ts-root .ts-icon{padding:4px 8px;background:0 0;border-color:transparent;color:var(--ts-muted)}.ts-root .ts-icon:hover:not(:disabled){color:var(--ts-text);background:var(--ts-panel2)}.ts-root input:not([type=checkbox]){font:inherit;color:var(--ts-text);background:var(--ts-panel2);border:1px solid var(--ts-line);border-radius:8px;padding:8px 10px;width:100%;outline:0}.ts-root input:focus{border-color:var(--ts-accent2)}.ts-root h1{margin:0 0 4px;font-size:24px}.ts-root h2{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--ts-muted);margin:0 0 10px;font-weight:600}.ts-root label{display:block;margin:14px 0 6px;color:var(--ts-muted);font-size:12px}.ts-muted{color:var(--ts-muted)}.ts-small{font-size:12px}.ts-ellipsis{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ts-err{color:#ff5c6c;margin-top:10px}.ts-header{display:flex;align-items:center;gap:12px;padding:18px 0}.ts-logo{font-weight:700;font-size:22px}.ts-logo span{color:var(--ts-accent)}.ts-pill{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:99px;background:var(--ts-panel2);font-size:12px}.ts-dot{width:8px;height:8px;border-radius:50%;background:var(--ts-muted);display:inline-block;flex:none}.ts-online,.ts-synced{background:#4ade80}.ts-connecting,.ts-reconnecting,.ts-syncing{background:#ffb347}.ts-error,.ts-noTidal{background:#ff5c6c}.ts-card{background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:14px;padding:16px}.ts-join{max-width:420px;margin:6vh auto}.ts-grid{display:grid;grid-template-columns:300px 1fr 300px;gap:16px;flex:1;min-height:0}.ts-col{display:flex;flex-direction:column;gap:16px;min-height:0}.ts-fill{flex:1;display:flex;flex-direction:column;min-height:260px}.ts-scroll{overflow:auto;flex:1;min-height:0}.ts-cover{width:100%;aspect-ratio:1;border-radius:10px;background:var(--ts-panel2) center/cover;display:flex;align-items:center;justify-content:center;font-size:48px;color:var(--ts-line)}.ts-np-title{font-size:18px;font-weight:600;margin-top:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ts-bar{height:6px;background:var(--ts-panel2);border-radius:3px;margin:14px 0 4px;cursor:pointer}.ts-bar.ts-locked{cursor:default}.ts-barfill{height:100%;background:var(--ts-accent);border-radius:3px}.ts-times{display:flex;justify-content:space-between;font-size:12px;color:var(--ts-muted);font-variant-numeric:tabular-nums}.ts-controls{display:flex;justify-content:center;align-items:center;gap:10px;margin-top:10px}.ts-root .ts-big{width:48px;height:48px;border-radius:50%;font-size:18px;background:var(--ts-text);color:#000;border:none}.ts-row{display:flex;gap:8px;align-items:center}.ts-track{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:8px}.ts-track:hover{background:var(--ts-panel2)}.ts-current{background:rgba(51,255,238,.08)}.ts-current .ts-t1{color:var(--ts-accent)}.ts-played{opacity:.45}.ts-th{border-radius:5px;background:var(--ts-panel2) center/cover;flex:none}.ts-meta{flex:1;min-width:0}.ts-t1,.ts-t2{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ts-t2{color:var(--ts-muted);font-size:12px}.ts-acts{display:flex;opacity:0}.ts-track:hover .ts-acts{opacity:1}.ts-member{display:flex;align-items:center;gap:8px;padding:4px 2px}.ts-nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ts-msg{margin-bottom:6px}.ts-msg b{color:var(--ts-accent);font-weight:600}.ts-sys{color:var(--ts-muted);font-style:italic;font-size:12px}.ts-root .ts-switch{display:flex;align-items:center;gap:10px;cursor:pointer;color:var(--ts-text);font-size:14px;margin:10px 0 0}.ts-switch input{accent-color:var(--ts-accent);transform:scale(1.15)}.ts-results{margin-top:8px;max-height:240px;overflow:auto}.ts-root details summary{cursor:pointer;color:var(--ts-muted);margin:6px 0}.ts-toast{position:fixed;bottom:110px;left:50%;transform:translateX(-50%);background:#ff5c6c;color:#fff;padding:10px 18px;border-radius:10px;z-index:9999;max-width:70vw}@media (max-width:1200px){.ts-grid{grid-template-columns:1fr}}#ts-float{position:fixed;right:18px;bottom:110px;z-index:9998;display:flex;align-items:center;gap:7px;padding:7px 12px;border-radius:99px;background:#1f1f26;color:#f2f2f5;border:1px solid #2c2c36;font-size:12px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.4);user-select:none}#ts-float:hover{border-color:#00c2b2}#ts-float .ts-dot{width:8px;height:8px}";var O=w(A());var mt=w(Z()),f=new Set,{trace:S,errSignal:Ft}=(0,mt.Tracer)("[TidalSync]");var ft=w(Z()),d=await ft.ReactiveStore.getPluginStorage("TidalSync",{serverUrl:"",name:"",room:"",password:"",autoJoin:!0,seekLatencyMs:250,showFloatingButton:!0,autoFollow:!0});var gt=w(F()),l={conn:"off",connMsg:"",room:null,you:null,offset:0,chat:[],local:null,sync:"idle",syncMsg:"",follow:!1,results:null,toast:null,version:0},R=new Set,m=t=>{Object.assign(l,t),l.version++;for(let e of R)e()},Ot=t=>(R.add(t),()=>R.delete(t)),C=()=>(gt.default.useSyncExternalStore(Ot,()=>l.version),l),b=t=>m({toast:{msg:t,t:Date.now()}}),Ut=()=>Date.now()+l.offset,T=()=>!!l.room&&(l.room.hostId===l.you||l.room.allowAll),yt=()=>!!l.room&&l.room.hostId===l.you,P=()=>l.room&&!l.room.ended?l.room.queue[l.room.current]:void 0,D=()=>{let t=l.room;return t?t.playing?Ut()-t.startedAt:t.pausedPos:0};var g=null,L=null,tt=0,I=0,$=1/0,zt=t=>{let e=t.trim().replace(/\\/+$/,"");return/^wss?:\\/\\//i.test(e)||(e=e.replace(/^https?:\\/\\//i,""),e=(/^(localhost|127\\.|192\\.168\\.|10\\.|172\\.(1[6-9]|2\\d|3[01])\\.)/.test(e)||/:\\d+$/.test(e)?"ws://":"wss://")+e),e},Kt=t=>/^ws:\\/\\/(localhost|127\\.0\\.0\\.1|\\[::1\\])(:|\\/|$)/i.test(t),vt=()=>!!g;function c(t){let e=JSON.stringify(t);L?.readyState===1&&L.send(e)}function Vt(t){if(t.type==="__open")return bt();if(t.type==="__close")return xt(t.error);switch(t.type){case"pong":{let e=Date.now(),o=e-t.t;o<=$*1.5+5&&($=Math.min($,o),m({offset:t.s-(t.t+e)/2}));return}case"welcome":return tt=0,m({you:t.you,conn:"online",connMsg:"",chat:t.chat||[]});case"state":return $===1/0&&(l.offset=t.serverNow-Date.now()),m({room:t.room});case"chat":return m({chat:[...l.chat.slice(-199),t.entry]});case"searchResults":return m({results:t});case"error":t.fatal?(g=null,m({conn:"error",connMsg:t.msg,room:null}),U()):b(t.msg);return}}function bt(){g&&(c({type:"hello",room:g.room,name:g.name,password:g.password}),c({type:"ping",t:Date.now()}))}function xt(t){if(L=null,m({room:null}),!g){l.conn!=="error"&&m({conn:"off"});return}let e=Math.min(15e3,1e3*2**tt++);m({conn:"reconnecting",connMsg:`${t?t+" \\u2014 ":""}reconnexion dans ${Math.round(e/1e3)} s`});let o=I;(0,O.safeTimeout)(f,()=>o===I&&g&&ht(),e)}function U(){I++;try{L?.close()}catch{}L=null}function ht(){if(!g)return;U();let t=++I;if($=1/0,m({conn:"connecting",connMsg:""}),g.url.startsWith("ws://")&&!Kt(g.url))return g=null,m({conn:"error",connMsg:"Le plugin a besoin d\'un serveur s\\xE9curis\\xE9 (wss://), par exemple h\\xE9berg\\xE9 en ligne. Les adresses ws://IP:port ne marchent qu\'avec la version .exe."});try{L=new WebSocket(g.url)}catch{return g=null,m({conn:"error",connMsg:"Adresse du serveur invalide"})}let e=L;e.onopen=()=>t===I&&bt(),e.onmessage=o=>{if(t===I)try{Vt(JSON.parse(String(o.data)))}catch{}},e.onclose=()=>t===I&&xt()}function z(t){let e=zt(t.serverUrl);Object.assign(d,{serverUrl:t.serverUrl.trim(),name:t.name.trim(),room:t.room.trim(),password:t.password}),g={url:e,name:t.name.trim()||"Anonyme",room:t.room.trim(),password:t.password},tt=0,ht()}function wt(){g=null,U(),m({conn:"off",connMsg:"",room:null,follow:!1})}(0,O.safeInterval)(f,()=>c({type:"ping",t:Date.now()}),4e3);f.add(()=>{g=null,U()});var n=w(F());var u=w(A());function Jt(){let t=u.PlayState.currentTime;if(typeof t=="number"&&!isNaN(t)&&t>0)return t;let e=u.PlayState.playbackControls,o=e?.latestCurrentTime??0;return e?.playbackState==="PLAYING"&&e.latestCurrentTimeSyncTimestamp&&(o+=(Date.now()-e.latestCurrentTimeSyncTimestamp)/1e3),o}function Ct(){let t=u.PlayState.playbackContext,e=t?.actualProductId!=null?String(t.actualProductId):null,o=e?u.redux.store.getState().content?.mediaItems?.[e]?.item:void 0,r=t?.actualDuration??o?.duration??0;return{trackId:e,playing:u.PlayState.playing,position:Jt()*1e3,duration:r*1e3,title:o?o.title+(o.version?` (${o.version})`:""):void 0,artist:o?.artists?.map(a=>a.name).join(", ")||o?.artist?.name}}async function j(t){let e=t.tidalItem,o;try{o=await t.coverUrl({res:"320"})}catch{}return{id:String(t.id),title:e.title+(e.version?` (${e.version})`:""),artist:e.artists?.map(r=>r.name).join(", ")||e.artist?.name,duration:(t.duration??0)*1e3,cover:o}}async function Q(t,e=500){let o=[];for await(let r of await t.mediaItems())if(r.contentType==="track"&&(o.push(await j(r)),o.length>=e))break;return o}async function St(t,e=!1){let o=t.trim().match(/(track|album|playlist|mix)\\/([A-Za-z0-9-]+)/i)??(/^\\d+$/.test(t.trim())?[,"track",t.trim()]:null);if(!o)return b("Lien Tidal non reconnu. Exemple : https://tidal.com/browse/track/12345678");let[,r,a]=o;try{let s=[];if(r.toLowerCase()==="track"){let i=await u.MediaItem.fromId(a);if(!i)return b("Morceau introuvable.");s=[await j(i)]}else if(r.toLowerCase()==="album"){let i=await u.Album.fromId(a);if(!i)return b("Album introuvable.");s=await Q(i)}else{let i=await u.Playlist.fromId(a);if(!i)return b("Playlist introuvable.");s=await Q(i)}if(!s.length)return b("Aucun morceau trouv\\xE9.");c({type:e?"addNext":"add",tracks:s})}catch(s){S.err.withContext("addFromLink")(s),b("Impossible de lire ce lien.")}}async function st(t=!1){let e=await u.MediaItem.fromPlaybackContext();if(!e)return b("Aucun morceau en cours dans Tidal.");c({type:t?"addNext":"add",tracks:[await j(e)]})}var nt=!1,rt=0,M=0,kt=0;function K(t){nt=!0,rt=Date.now();try{return t()}finally{nt=!1}}var Qt=["playQueue/ADD_NOW","playQueue/ADD_NOW_REST_OF_TRACK_LIST","playQueue/ADD_TRACK_LIST_TO_PLAY_QUEUE","playQueue/MOVE_NEXT","playQueue/MOVE_PREVIOUS","playQueue/MOVE_TO","playbackControls/PLAY","playbackControls/PAUSE","playbackControls/TOGGLE_PLAYBACK","playbackControls/SEEK","playbackControls/SEEK_BACKWARDS","playbackControls/SEEK_FORWARDS","playbackControls/SKIP_NEXT","playbackControls/SKIP_PREVIOUS","playbackControls/START_AT"];function Ht(){if(nt||Date.now()-rt<900)return;let t=Ct();t.duration>0&&t.position>t.duration-3e3||(M=Date.now())}for(let t of Qt)try{u.redux.intercept(t,f,Ht)}catch(e){S.err.withContext("intercept "+t)(e)}var B={},J=t=>Date.now()-(B[t]??0),Nt=new Set,ot="",et=!1;function E(t,e=""){m({sync:t,syncMsg:e});let o=t+e+l.follow;o!==ot&&(ot=o,c({type:"status",status:t,msg:e,follow:l.follow}))}async function V(t,e,o){if(!(J(t)<e)){B[t]=Date.now();try{await o()}catch(r){S.err.withContext(t)(r)}}}async function Wt(){if(!et){et=!0;try{let t=Ct();m({local:t});let e=l.room;if(!e)return void(ot="");let o=P();if(o&&t.trackId===o.id&&(!o.title||!o.duration)&&!Nt.has(o.id)){Nt.add(o.id);let v=await u.MediaItem.fromId(o.id);v&&c({type:"trackInfo",...await j(v)})}M&&Date.now()-M>1200&&o&&t.trackId===o.id&&t.playing===e.playing&&Math.abs(t.position-D())<2e3&&(M=0);let r=M>rt&&Date.now()-M<6e3,a=T()&&(l.follow||d.autoFollow&&r);if(r&&!T()&&Date.now()-kt>8e3&&Date.now()-M<1500&&(kt=Date.now(),b("L\'h\\xF4te contr\\xF4le la lecture : ton changement est annul\\xE9.")),a){if(t.trackId&&t.trackId!==o?.id){if(J("fTrack")>3e3){B.fTrack=Date.now();let v=e.queue[e.current+1],Dt=e.queue[e.current-1];if(v?.id===t.trackId)c({type:"next"});else if(Dt?.id===t.trackId)c({type:"prev"});else{let ct=await u.MediaItem.fromId(t.trackId),Et=ct?await j(ct):{id:t.trackId};c({type:"playNow",track:Et,pos:t.position,playing:t.playing})}}}else o&&(t.playing!==e.playing&&J("fPlay")>1e3?(B.fPlay=Date.now(),c({type:"seek",pos:t.position}),c({type:t.playing?"play":"pause"})):Math.abs(t.position-D())>1500&&J("fSeek")>2e3&&(B.fSeek=Date.now(),c({type:"seek",pos:t.position})));return E("synced",l.follow?"Ton Tidal pilote la salle":"Ton changement est envoy\\xE9 \\xE0 la salle")}if(!o)return t.playing&&e.queue.length&&await V("idlePause",5e3,()=>K(()=>u.PlayState.pause())),E("synced",e.queue.length?"File termin\\xE9e":"File vide");let s=D(),i=o.duration||t.duration;if(t.trackId!==o.id)return E("syncing","Changement de morceau\\u2026"),V("play",4e3,async()=>{let v=await u.MediaItem.fromId(o.id);if(!v)return b("Ce morceau n\'est pas disponible dans ton Tidal.");K(()=>v.play())});let p=e.playing&&i>0&&s>i-1500;if(e.playing!==t.playing&&!p)return E("syncing",e.playing?"Reprise\\u2026":"Pause\\u2026"),V(e.playing?"resume":"pause",1200,()=>K(()=>e.playing?u.PlayState.play():u.PlayState.pause()));let h=t.position-s;if(Math.abs(h)>800&&(!i||s<i-2500))return E("syncing",`Recalage (${(h/1e3).toFixed(1)} s)`),V("seek",2e3,()=>K(()=>u.PlayState.seek((s+(e.playing?d.seekLatencyMs:0))/1e3)));E("synced",`\\xC9cart ${(h/1e3).toFixed(1)} s`)}finally{et=!1}}}(0,u.safeInterval)(f,()=>{Wt()},500);var at=t=>{let e=Math.max(0,(t||0)/1e3);return`${Math.floor(e/60)}:${String(Math.floor(e%60)).padStart(2,"0")}`},it={synced:"Synchro",syncing:"Synchronisation\\u2026",noTidal:"Tidal non d\\xE9tect\\xE9",connecting:"Connexion\\u2026",idle:"En attente"},Tt={online:"Connect\\xE9",connecting:"Connexion\\u2026",reconnecting:"Reconnexion\\u2026",error:"Erreur",off:"Hors ligne"},H=({s:t})=>n.default.createElement("span",{className:`ts-dot ts-${t}`});function qt(){let t=C(),[e,o]=n.default.useState({serverUrl:d.serverUrl,name:d.name,room:d.room,password:d.password}),[r,a]=n.default.useState(""),s=p=>h=>o({...e,[p]:h.target.value}),i=()=>{if(!e.serverUrl.trim()||!e.name.trim()||!e.room.trim())return a("Remplis le serveur, le pseudo et la salle.");a(""),z(e)};return n.default.createElement("div",{className:"ts-join ts-card"},n.default.createElement("h1",null,"\\xC9couter ensemble"),n.default.createElement("div",{className:"ts-muted"},"Chacun garde son Tidal, TidalSync le garde synchro avec les autres."),n.default.createElement("label",null,"Adresse du serveur"),n.default.createElement("input",{value:e.serverUrl,onChange:s("serverUrl"),placeholder:"ex : mon-serveur.onrender.com"}),n.default.createElement("label",null,"Ton pseudo"),n.default.createElement("input",{value:e.name,onChange:s("name"),maxLength:24}),n.default.createElement("label",null,"Nom de la salle"),n.default.createElement("input",{value:e.room,onChange:s("room"),maxLength:32,placeholder:"ex : SOIREE",onKeyDown:p=>p.key==="Enter"&&i()}),n.default.createElement("label",null,"Mot de passe (facultatif)"),n.default.createElement("input",{type:"password",value:e.password,onChange:s("password"),maxLength:64,onKeyDown:p=>p.key==="Enter"&&i()}),n.default.createElement("button",{className:"ts-primary",style:{width:"100%",marginTop:18},onClick:i,disabled:t.conn==="connecting"},t.conn==="connecting"?"Connexion\\u2026":"Rejoindre / cr\\xE9er la salle"),(r||t.conn==="error"&&t.connMsg)&&n.default.createElement("div",{className:"ts-err"},r||t.connMsg))}function Yt(){let t=C(),[,e]=n.default.useReducer(i=>i+1,0);n.default.useEffect(()=>{let i=setInterval(e,250);return()=>clearInterval(i)},[]);let o=P(),r=o?.duration||(t.local?.trackId===o?.id?t.local?.duration:0)||0,a=Math.min(D(),r||1/0),s=T();return n.default.createElement(n.default.Fragment,null,n.default.createElement("div",{className:`ts-bar ${s?"":"ts-locked"}`,onClick:i=>{if(!s||!r)return;let p=i.currentTarget.getBoundingClientRect();c({type:"seek",pos:(i.clientX-p.left)/p.width*r})}},n.default.createElement("div",{className:"ts-barfill",style:{width:r?`${a/r*100}%`:0}})),n.default.createElement("div",{className:"ts-times"},n.default.createElement("span",null,at(a)),n.default.createElement("span",null,at(r))))}var lt=({src:t,size:e=40})=>n.default.createElement("div",{className:"ts-th",style:{width:e,height:e,backgroundImage:t?`url("${t}")`:void 0}});function Xt({q:t,i:e}){let r=C().room,a=T(),s=e===r.current&&!r.ended,i=e<r.current||r.ended&&e<=r.current;return n.default.createElement("div",{className:`ts-track ${s?"ts-current":""} ${i?"ts-played":""}`,draggable:a,onDragStart:p=>p.dataTransfer.setData("text/ts-uid",t.uid),onDragOver:p=>a&&p.preventDefault(),onDrop:p=>{let h=p.dataTransfer.getData("text/ts-uid");h&&c({type:"move",uid:h,to:e})},onDoubleClick:()=>a&&c({type:"playIndex",uid:t.uid})},n.default.createElement(lt,{src:t.cover}),n.default.createElement("div",{className:"ts-meta"},n.default.createElement("div",{className:"ts-t1"},t.title||`Morceau ${t.id}`),n.default.createElement("div",{className:"ts-t2"},t.artist||"\\u2026"," \\xB7 ",t.addedBy)),n.default.createElement("span",{className:"ts-muted ts-small"},t.duration?at(t.duration):""),a&&n.default.createElement("div",{className:"ts-acts"},n.default.createElement("button",{className:"ts-icon",title:"Lire",onClick:()=>c({type:"playIndex",uid:t.uid})},"\\u25B6"),n.default.createElement("button",{className:"ts-icon",title:"Monter",onClick:()=>c({type:"move",uid:t.uid,to:e-1})},"\\u2191"),n.default.createElement("button",{className:"ts-icon",title:"Descendre",onClick:()=>c({type:"move",uid:t.uid,to:e+1})},"\\u2193"),n.default.createElement("button",{className:"ts-icon",title:"Retirer",onClick:()=>c({type:"remove",uid:t.uid})},"\\u2715")))}function Gt(){let t=C(),[e,o]=n.default.useState(""),r=()=>{let s=e.trim();s&&(/tidal\\.com|^(track|album|playlist|mix)\\/|^\\d+$/i.test(s)?(St(s),o("")):c({type:"search",q:s}))},a=t.results;return n.default.createElement("div",{className:"ts-card"},n.default.createElement("h2",null,"Ajouter"),n.default.createElement("div",{className:"ts-row"},n.default.createElement("input",{value:e,onChange:s=>o(s.target.value),onKeyDown:s=>s.key==="Enter"&&r(),placeholder:"Lien Tidal (morceau, album, playlist)\\u2026"}),n.default.createElement("button",{className:"ts-primary",onClick:r},"Ajouter")),n.default.createElement("div",{className:"ts-row",style:{marginTop:8,flexWrap:"wrap"}},n.default.createElement("button",{onClick:()=>st(),disabled:!t.local?.trackId},"+ Ce que j\'\\xE9coute"),n.default.createElement("button",{onClick:()=>st(!0),disabled:!t.local?.trackId},"\\u2934 L\'\\xE9couter juste apr\\xE8s")),n.default.createElement("div",{className:"ts-muted ts-small",style:{marginTop:8}},"Astuce : clic droit sur n\'importe quel morceau, album ou playlist dans Tidal \\u2192 \\xAB TidalSync : ajouter \\xBB."),a&&n.default.createElement("div",{className:"ts-results"},a.error&&n.default.createElement("div",{className:"ts-small",style:{color:"#ffb347"}},a.error),a.results?.map(s=>n.default.createElement("div",{className:"ts-track",key:s.id},n.default.createElement(lt,{src:s.cover}),n.default.createElement("div",{className:"ts-meta"},n.default.createElement("div",{className:"ts-t1"},s.title),n.default.createElement("div",{className:"ts-t2"},s.artist)),n.default.createElement("button",{className:"ts-icon",title:"Ajouter",onClick:()=>c({type:"add",tracks:[s]})},"+"),n.default.createElement("button",{className:"ts-icon",title:"Lire juste apr\\xE8s",onClick:()=>c({type:"addNext",tracks:[s]})},"\\u2934")))))}function Zt(){let t=C(),[e,o]=n.default.useState(""),r=n.default.useRef(null);n.default.useEffect(()=>{r.current&&(r.current.scrollTop=1e9)},[t.chat.length]);let a=()=>{e.trim()&&c({type:"chat",text:e.trim()}),o("")};return n.default.createElement("div",{className:"ts-card ts-fill"},n.default.createElement("h2",null,"Chat"),n.default.createElement("div",{className:"ts-scroll",ref:r},t.chat.map((s,i)=>s.system?n.default.createElement("div",{key:i,className:"ts-msg ts-sys"},s.text):n.default.createElement("div",{key:i,className:"ts-msg"},n.default.createElement("b",null,s.from)," ",s.text))),n.default.createElement("div",{className:"ts-row",style:{marginTop:10}},n.default.createElement("input",{value:e,onChange:s=>o(s.target.value),onKeyDown:s=>s.key==="Enter"&&a(),maxLength:500,placeholder:"Message\\u2026"}),n.default.createElement("button",{onClick:a},"Envoyer")))}function Rt({disabled:t}){let[e,o]=n.default.useState(d.autoFollow);return n.default.createElement("label",{className:"ts-switch",title:"Quand tu changes de morceau, mets pause ou avances dans Tidal, toute la salle suit"},n.default.createElement("input",{type:"checkbox",checked:e,disabled:t,onChange:r=>o(d.autoFollow=r.target.checked)}),"Mes changements dans Tidal sont suivis par la salle")}function te(){let t=C(),e=t.room,o=P(),r=T(),a=yt();return n.default.createElement("div",{className:"ts-grid"},n.default.createElement("div",{className:"ts-col"},n.default.createElement("div",{className:"ts-card"},n.default.createElement("div",{className:"ts-cover",style:{backgroundImage:o?.cover?`url("${o.cover}")`:void 0}},o?.cover?"":"\\u266A"),n.default.createElement("div",{className:"ts-np-title"},o?o.title||`Morceau ${o.id}`:e.ended?"File termin\\xE9e":"Rien en cours"),n.default.createElement("div",{className:"ts-muted ts-ellipsis"},o?`${o.artist||""}${o.addedBy?" \\xB7 ajout\\xE9 par "+o.addedBy:""}`:"Ajoute un morceau pour commencer"),n.default.createElement(Yt,null),n.default.createElement("div",{className:"ts-controls"},n.default.createElement("button",{className:"ts-icon",disabled:!r,onClick:()=>c({type:"prev"})},"\\u23EE"),n.default.createElement("button",{className:"ts-big",disabled:!r,onClick:()=>c({type:e.playing?"pause":"play"})},e.playing?"\\u275A\\u275A":"\\u25B6"),n.default.createElement("button",{className:"ts-icon",disabled:!r,onClick:()=>c({type:"next"})},"\\u23ED")),n.default.createElement("div",{className:"ts-controls"},n.default.createElement("button",{disabled:!o,onClick:()=>c({type:"voteSkip"})},"Voter pour passer (",e.skipVotes,"/",e.skipNeeded,")"))),n.default.createElement("div",{className:"ts-card"},n.default.createElement("h2",null,"Mon Tidal"),n.default.createElement("div",{className:"ts-row ts-small"},n.default.createElement(H,{s:t.sync}),n.default.createElement("span",{className:"ts-muted"},(it[t.sync]||t.sync)+(t.syncMsg?" \\u2014 "+t.syncMsg:""))),n.default.createElement("label",{className:"ts-switch",title:"Ce que tu fais dans Tidal est envoy\\xE9 \\xE0 toute la salle"},n.default.createElement("input",{type:"checkbox",checked:t.follow,disabled:!r,onChange:s=>m({follow:s.target.checked})}),"Mode DJ : mon Tidal pilote la salle en permanence"),n.default.createElement(Rt,{disabled:!r}))),n.default.createElement("div",{className:"ts-col"},n.default.createElement(Gt,null),n.default.createElement("div",{className:"ts-card ts-fill"},n.default.createElement("div",{className:"ts-row",style:{marginBottom:8}},n.default.createElement("h2",{style:{margin:0,flex:1}},"File d\'attente ",e.queue.length?`(${e.queue.length})`:""),n.default.createElement("button",{disabled:!r,onClick:()=>c({type:"shuffle"})},"M\\xE9langer"),n.default.createElement("button",{disabled:!r,onClick:()=>confirm("Vider la file (sauf le morceau en cours) ?")&&c({type:"clear"})},"Vider")),n.default.createElement("div",{className:"ts-scroll"},e.queue.length?e.queue.map((s,i)=>n.default.createElement(Xt,{key:s.uid,q:s,i})):n.default.createElement("div",{className:"ts-muted ts-small"},"La file est vide.")),n.default.createElement("details",null,n.default.createElement("summary",null,"Historique"),e.history.slice().reverse().map((s,i)=>n.default.createElement("div",{className:"ts-track ts-played",key:i},n.default.createElement(lt,{src:s.cover}),n.default.createElement("div",{className:"ts-meta"},n.default.createElement("div",{className:"ts-t1"},s.title||`Morceau ${s.id}`),n.default.createElement("div",{className:"ts-t2"},s.artist)),n.default.createElement("button",{className:"ts-icon",title:"Remettre dans la file",onClick:()=>c({type:"add",tracks:[s]})},"+")))))),n.default.createElement("div",{className:"ts-col"},n.default.createElement("div",{className:"ts-card"},n.default.createElement("h2",null,"Dans la salle \\xAB ",e.code," \\xBB"),e.members.map(s=>n.default.createElement("div",{className:"ts-member",key:s.id},n.default.createElement("span",{title:s.statusMsg},n.default.createElement(H,{s:s.status})),n.default.createElement("span",{className:"ts-nm"},s.name,s.id===t.you&&n.default.createElement("span",{className:"ts-muted"}," (toi)")," ",s.id===e.hostId?"\\u{1F451}":""," ",s.follow?"\\u{1F3A7}":""),n.default.createElement("span",{className:"ts-small ts-muted",title:s.statusMsg},it[s.status]||""),a&&s.id!==t.you&&n.default.createElement(n.default.Fragment,null,n.default.createElement("button",{className:"ts-icon",title:"Donner le r\\xF4le d\'h\\xF4te",onClick:()=>confirm("Donner le r\\xF4le d\'h\\xF4te ?")&&c({type:"giveHost",id:s.id})},"\\u{1F451}"),n.default.createElement("button",{className:"ts-icon",title:"Retirer de la salle",onClick:()=>confirm("Retirer cette personne ?")&&c({type:"kick",id:s.id})},"\\u2715")))),a&&n.default.createElement("label",{className:"ts-switch",style:{borderTop:"1px solid var(--ts-line)",paddingTop:8}},n.default.createElement("input",{type:"checkbox",checked:e.allowAll,onChange:s=>c({type:"setAllowAll",value:s.target.checked})}),"Tout le monde contr\\xF4le la lecture")),n.default.createElement(Zt,null)))}function ee(){let t=C(),[e,o]=n.default.useState(!1);return n.default.useEffect(()=>{if(!t.toast)return;o(!0);let r=setTimeout(()=>o(!1),4500);return()=>clearTimeout(r)},[t.toast?.t]),e&&t.toast?n.default.createElement("div",{className:"ts-toast"},t.toast.msg):null}function It(){let t=C(),e=!!t.room;return n.default.createElement("div",{className:"ts-root"},n.default.createElement("div",{className:"ts-header"},n.default.createElement("div",{className:"ts-logo"},"Tidal",n.default.createElement("span",null,"Sync")),n.default.createElement("span",{className:"ts-pill"},n.default.createElement(H,{s:t.conn}),t.conn==="reconnecting"?t.connMsg:Tt[t.conn]),e&&n.default.createElement("span",{className:"ts-pill"},n.default.createElement(H,{s:t.sync}),it[t.sync]||t.sync),n.default.createElement("div",{style:{flex:1}}),t.conn!=="off"&&t.conn!=="error"&&n.default.createElement("button",{onClick:wt},"Quitter la salle")),e?n.default.createElement(te,null):t.conn==="off"||t.conn==="error"?n.default.createElement(qt,null):n.default.createElement("div",{className:"ts-muted",style:{padding:40}},Tt[t.conn]," ",t.connMsg),n.default.createElement(ee,null))}new y.StyleTag("TidalSync",f,pt);var ne=x.Page.register("TidalSync",f,k.default.createElement(It,null)),W=()=>ne.open(),Mt=t=>{t.ctrlKey&&t.shiftKey&&!t.altKey&&t.key.toLowerCase()==="y"&&(t.preventDefault(),t.stopPropagation(),W())};window.addEventListener("keydown",Mt,!0);f.add(()=>window.removeEventListener("keydown",Mt,!0));try{let t=y.ContextMenu.addButton(f);t.text="TidalSync",t.onClick(W),y.ContextMenu.onOpen(f,async({event:e,contextMenu:o})=>{if(e.type!=="USER_PROFILE")return;let r=await t.show(o);r&&(r.style.color="#33ffee")})}catch(t){S.err.withContext("profileMenu")(t)}try{let t=y.ContextMenu.addButton(f),e=y.ContextMenu.addButton(f);y.ContextMenu.onMediaItem(f,async({mediaCollection:o,contextMenu:r})=>{if(!l.room)return;let a=await o.count();if(!a||!r.isConnected)return;let s=a>1?`${a} morceaux`:"\\xE0 la file",i=(p,h)=>async()=>{h.text="TidalSync : envoi\\u2026";try{let v=await Q(o);v.length&&c({type:p,tracks:v})}catch(v){S.err.withContext("contextMenu")(v)}y.redux.actions["contextMenu/CLOSE"]()};t.text=`TidalSync : ajouter ${s}`,t.onClick(i("add",t)),e.text=a>1?`TidalSync : lire ces ${a} morceaux juste apr\\xE8s`:"TidalSync : lire juste apr\\xE8s",e.onClick(i("addNext",e)),await t.show(r),(!(o instanceof y.Playlist)||a<=50)&&await e.show(r)})}catch(t){S.err.withContext("contextMenu")(t)}var N=document.createElement("div");N.id="ts-float";N.title="Ouvrir TidalSync (Ctrl+Shift+Y)";N.onclick=W;f.add(()=>N.remove());var oe=()=>{if(!d.showFloatingButton)return N.remove();N.isConnected||(document.body??document.documentElement).appendChild(N);let t=l.room?l.sync:l.conn,e=l.room?`TidalSync \\xB7 ${l.room.code} \\xB7 ${l.room.members.length} \\u{1F465}`:l.conn==="reconnecting"?"TidalSync : reconnexion\\u2026":"TidalSync";N.innerHTML=`<span class="ts-dot ts-${t}"></span><span></span>`,N.lastChild.textContent=e},Lt="",se=setInterval(()=>{let t=`${d.showFloatingButton}${l.conn}${l.sync}${l.room?.code}${l.room?.members.length}`;(t!==Lt||!N.isConnected)&&(Lt=t,oe())},500);f.add(()=>clearInterval(se));d.autoJoin&&d.serverUrl&&d.name&&d.room&&(0,y.safeTimeout)(f,()=>!vt()&&z(d),1500);var _e=()=>{let[t,e]=k.default.useState(d.autoJoin),[o,r]=k.default.useState(d.showFloatingButton),[a,s]=k.default.useState(d.seekLatencyMs);return k.default.createElement(x.LunaSettings,null,k.default.createElement(x.LunaButtonSetting,{title:"Ouvrir TidalSync",desc:"Raccourci : Ctrl+Shift+Y, ou menu de ton profil \\u2192 TidalSync",onClick:W},"Ouvrir"),k.default.createElement(x.LunaSwitchSetting,{title:"Rejoindre automatiquement la derni\\xE8re salle",desc:"Au d\\xE9marrage de Tidal",checked:t,onChange:(i,p)=>e(d.autoJoin=p)}),k.default.createElement(x.LunaSwitchSetting,{title:"Bouton flottant",desc:"Affiche l\'\\xE9tat de la synchro en bas \\xE0 droite",checked:o,onChange:(i,p)=>r(d.showFloatingButton=p)}),k.default.createElement(x.LunaNumberSetting,{title:"Compensation de latence (ms)",desc:"Augmente si tu es toujours un peu en retard sur les autres, baisse si tu es en avance (d\\xE9faut 250)",value:a,min:0,max:2e3,onNumber:i=>s(d.seekLatencyMs=i)}))};export{_e as Settings,Ft as errSignal,ne as page,f as unloads};\n//# sourceMappingURL=TidalSync.mjs.map\n' };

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
var rooms = /* @__PURE__ */ new Map();
var now = () => Date.now();
var clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, max);
function parseTrackRef(input) {
  const s = String(input ?? "").trim();
  let m = s.match(/(track|album|playlist|mix)\/([A-Za-z0-9-]+)/i);
  if (m) return { type: m[1].toLowerCase(), id: m[2] };
  if (/^\d+$/.test(s)) return { type: "track", id: s };
  return null;
}
function newRoom(code, password) {
  return {
    code,
    password,
    hostId: null,
    members: /* @__PURE__ */ new Map(),
    queue: [],
    current: -1,
    playing: false,
    startedAt: 0,
    pausedPos: 0,
    allowAll: true,
    chat: [],
    history: [],
    skipVotes: /* @__PURE__ */ new Set(),
    emptySince: 0
  };
}
var position = (r) => r.playing ? now() - r.startedAt : r.pausedPos;
var currentItem = (r) => r.queue[r.current] || null;
var canControl = (r, m) => m && (m.id === r.hostId || r.allowAll);
function publicState(r) {
  return {
    code: r.code,
    hostId: r.hostId,
    allowAll: r.allowAll,
    members: [...r.members.values()].map((m) => ({ id: m.id, name: m.name, status: m.status, statusMsg: m.statusMsg, follow: m.follow })),
    queue: r.queue,
    current: r.current,
    ended: !!r.ended,
    playing: r.playing,
    startedAt: r.startedAt,
    pausedPos: r.pausedPos,
    skipVotes: r.skipVotes.size,
    skipNeeded: Math.max(1, Math.ceil(r.members.size / 2)),
    history: r.history.slice(-30),
    searchAvailable: tidalApi.enabled
  };
}
function send(ws, msg) {
  if (ws.readyState === 1) ws.send(JSON.stringify(msg));
}
function broadcast(r, msg) {
  for (const m of r.members.values()) send(m.ws, msg);
}
function pushState(r) {
  broadcast(r, { type: "state", room: publicState(r), serverNow: now() });
}
function sysChat(r, text) {
  addChat(r, { system: true, text });
}
function addChat(r, entry) {
  const e = { ...entry, t: now() };
  r.chat.push(e);
  if (r.chat.length > 200) r.chat.shift();
  broadcast(r, { type: "chat", entry: e });
}
function startItem(r, index, pos = 0, playing = true) {
  const prev = currentItem(r);
  if (prev && index !== r.current) {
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
    r.playing = false;
    r.pausedPos = 0;
    r.ended = true;
  }
}
function makeItem(t, by) {
  return {
    uid: (0, import_node_crypto.randomUUID)().slice(0, 8),
    id: String(t.id),
    title: clean(t.title, 200) || null,
    artist: clean(t.artist, 200) || null,
    cover: typeof t.cover === "string" && /^https:\/\//.test(t.cover) ? t.cover : null,
    duration: Number(t.duration) > 0 ? Number(t.duration) : 0,
    addedBy: by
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
async function handle(ws, member, roomRef, msg) {
  const r = roomRef.room;
  if (msg.type === "ping") return send(ws, { type: "pong", t: msg.t, s: now() });
  if (msg.type === "hello") {
    if (r) return;
    const code = clean(msg.room, 32).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    const name = clean(msg.name, 24) || "Anonyme";
    if (!code) return send(ws, { type: "error", fatal: true, msg: "Nom de salle invalide." });
    let room = rooms.get(code);
    if (!room) {
      room = newRoom(code, clean(msg.password, 64));
      rooms.set(code, room);
    } else if (room.password && room.password !== clean(msg.password, 64)) return send(ws, { type: "error", fatal: true, msg: "Mot de passe incorrect." });
    if (room.members.size >= 50) return send(ws, { type: "error", fatal: true, msg: "Salle pleine." });
    member.name = name;
    member.ws = ws;
    member.status = "connecting";
    room.members.set(member.id, member);
    room.emptySince = 0;
    if (!room.hostId || !room.members.has(room.hostId)) room.hostId = member.id;
    roomRef.room = room;
    send(ws, { type: "welcome", you: member.id, chat: room.chat.slice(-50) });
    sysChat(room, `${name} a rejoint la salle`);
    return pushState(room);
  }
  if (!r) return;
  const ctrl = canControl(r, member);
  const deny = () => send(ws, { type: "error", msg: "L'h\xF4te n'autorise pas encore tout le monde \xE0 contr\xF4ler la lecture." });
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
      let tracks;
      try {
        tracks = await resolveTracks(parseTrackRef(msg.url), msg.track, msg.tracks);
      } catch (e) {
        return send(ws, { type: "error", msg: e.message });
      }
      if (!tracks.length) return send(ws, { type: "error", msg: "Lien Tidal non reconnu. Exemple : https://tidal.com/browse/track/12345678" });
      const items = tracks.slice(0, 500).map((t) => makeItem(t, member.name));
      if (r.queue.length + items.length > 2e3) return send(ws, { type: "error", msg: "La file est pleine." });
      if (msg.type === "add") {
        r.queue.push(...items);
        if (r.current === -1 || r.ended) startItem(r, r.queue.length - items.length);
      } else {
        const at = r.current + 1;
        r.queue.splice(at, 0, ...items);
        if (msg.type === "playNow") startItem(r, at, Number(msg.pos) > 0 ? Number(msg.pos) : 0, msg.playing !== false);
        else if (r.current === -1 || r.ended) startItem(r, at);
      }
      sysChat(r, `${member.name} a ajout\xE9 ${items.length > 1 ? items.length + " morceaux" : items[0].title || "un morceau"}`);
      return pushState(r);
    }
    case "remove": {
      if (!ctrl) return deny();
      const i = r.queue.findIndex((x) => x.uid === msg.uid);
      if (i < 0) return;
      r.queue.splice(i, 1);
      if (i < r.current) r.current--;
      else if (i === r.current) {
        if (r.current < r.queue.length) startItem(r, r.current, 0, r.playing);
        else {
          r.current = r.queue.length - 1;
          r.playing = false;
          r.pausedPos = 0;
          if (r.current < 0) r.current = -1;
        }
      }
      return pushState(r);
    }
    case "move": {
      if (!ctrl) return deny();
      const i = r.queue.findIndex((x) => x.uid === msg.uid);
      if (i < 0) return;
      const to = Math.max(0, Math.min(r.queue.length - 1, Number(msg.to) | 0));
      const cur = currentItem(r);
      const [it] = r.queue.splice(i, 1);
      r.queue.splice(to, 0, it);
      r.current = cur ? r.queue.indexOf(cur) : -1;
      return pushState(r);
    }
    case "clear": {
      if (!ctrl) return deny();
      const cur = currentItem(r);
      r.queue = cur ? [cur] : [];
      r.current = cur ? 0 : -1;
      return pushState(r);
    }
    case "shuffle": {
      if (!ctrl) return deny();
      const head = r.queue.slice(0, r.current + 1), tail = r.queue.slice(r.current + 1);
      for (let i = tail.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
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
      if ((r.current < 0 || r.ended) && r.queue.length) startItem(r, r.current < 0 ? 0 : r.current);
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
      if (r.current < 0) return;
      r.skipVotes.add(member.id);
      const needed = Math.max(1, Math.ceil(r.members.size / 2));
      if (r.skipVotes.size >= needed) {
        sysChat(r, "Vote valid\xE9 : morceau pass\xE9");
        next(r);
      }
      return pushState(r);
    }
    case "chat": {
      const text = clean(msg.text, 500);
      if (!text) return;
      if (now() - (member.lastChat || 0) < 400) return;
      member.lastChat = now();
      return addChat(r, { from: member.name, text });
    }
    case "setAllowAll":
      if (member.id !== r.hostId) return;
      r.allowAll = !!msg.value;
      sysChat(r, r.allowAll ? "Tout le monde peut contr\xF4ler la lecture" : "Seul l'h\xF4te contr\xF4le la lecture");
      return pushState(r);
    case "giveHost": {
      if (member.id !== r.hostId || !r.members.has(msg.id)) return;
      r.hostId = msg.id;
      sysChat(r, `${r.members.get(msg.id).name} est maintenant l'h\xF4te`);
      return pushState(r);
    }
    case "kick": {
      if (member.id !== r.hostId || msg.id === member.id) return;
      const k = r.members.get(msg.id);
      if (!k) return;
      send(k.ws, { type: "error", fatal: true, msg: "Tu as \xE9t\xE9 retir\xE9 de la salle par l'h\xF4te." });
      k.ws.close();
      return;
    }
  }
}
function leave(member, roomRef) {
  const r = roomRef.room;
  if (!r) return;
  if (r.members.get(member.id) !== member) return;
  r.members.delete(member.id);
  if (r.hostId === member.id) r.hostId = r.members.keys().next().value || null;
  if (!r.members.size) r.emptySince = now();
  sysChat(r, `${member.name} est parti`);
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
  const dir = import_node_path2.default.join(import_node_path2.default.dirname((0, import_node_url.fileURLToPath)(import_meta.url)), "luna", "dist");
  const out = {};
  for (const f of ["store.json", "TidalSync.json", "TidalSync.mjs"]) {
    try {
      out[f] = import_node_fs2.default.readFileSync(import_node_path2.default.join(dir, f), "utf8");
    } catch {
    }
  }
  return out;
}
var server = import_node_http.default.createServer((req, res) => {
  const p = new URL(req.url, "http://x").pathname.replace(/\/+$/, "");
  if (p.startsWith("/luna")) {
    const f = p.slice(6) || "store.json";
    const body = LUNA_FILES[f];
    const cors = { "access-control-allow-origin": "*", "cache-control": "no-cache" };
    if (!body) {
      res.writeHead(404, cors);
      return res.end("Introuvable");
    }
    res.writeHead(200, { ...cors, "content-type": f.endsWith(".mjs") ? "text/javascript; charset=utf-8" : "application/json; charset=utf-8" });
    return res.end(body);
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
