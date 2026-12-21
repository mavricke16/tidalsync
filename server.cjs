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
globalThis.__TS_LUNA = { "store.json": '{"name":"TidalSync","description":"\xC9coute Tidal synchronis\xE9e entre amis","type":"module","scripts":{"build":"rimraf ./dist && tsx esbuild.config.ts"},"devDependencies":{"@inrixia/helpers":"^3.21.2","@types/node":"^25.0.10","@types/react":"^19.2.9","@types/react-dom":"^19.2.3","luna":"github:Inrixia/TidaLuna","oby":"^15.1.2","rimraf":"^6.1.2","tsx":"^4.21.0","typescript":"^5.9.3"},"plugins":["TidalSync.mjs"]}', "TidalSync.json": `{"name":"TidalSync","description":"\xC9coute Tidal synchronis\xE9e avec tes amis : salles, file d'attente commune, chat, d\xE9part synchronis\xE9. Ouvre la page avec Ctrl+Shift+Y ou via le menu de ton profil.","author":{"name":"TidalSync"},"exports":"./src/index.tsx","hash":"XcssOVyhRSc"}`, "TidalSync.mjs": 'var so=Object.create;var Ue=Object.defineProperty;var ro=Object.getOwnPropertyDescriptor;var ao=Object.getOwnPropertyNames;var io=Object.getPrototypeOf,lo=Object.prototype.hasOwnProperty;var Vt=(t,n)=>()=>{try{return n||t((n={exports:{}}).exports,n),n.exports}catch(o){throw n=0,o}};var co=(t,n,o,s)=>{if(n&&typeof n=="object"||typeof n=="function")for(let r of ao(n))!lo.call(t,r)&&r!==o&&Ue(t,r,{get:()=>n[r],enumerable:!(s=ro(n,r))||s.enumerable});return t};var K=(t,n,o)=>(o=t!=null?so(io(t)):{},co(n||!t||!t.__esModule?Ue(o,"default",{value:t,enumerable:!0}):o,t));var vt=Vt((ks,ue)=>{ue.exports=luna?.core?.modules?.["@luna/lib"];if(ue.exports===void 0)throw new Error("Cannot find module @luna/lib in luna.core.modules");luna.core.LunaPlugin.getByName("@luna/lib")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var qe=Vt((Ns,pe)=>{pe.exports=luna?.core?.modules?.["@luna/ui"];if(pe.exports===void 0)throw new Error("Cannot find module @luna/ui in luna.core.modules");luna.core.LunaPlugin.getByName("@luna/ui")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var Wt=Vt((Ss,me)=>{me.exports=luna?.core?.modules?.react;if(me.exports===void 0)throw new Error("Cannot find module react in luna.core.modules");luna.core.LunaPlugin.getByName("react")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var Ht=Vt((Ts,ge)=>{ge.exports=luna?.core?.modules?.["@luna/core"];if(ge.exports===void 0)throw new Error("Cannot find module @luna/core in luna.core.modules");luna.core.LunaPlugin.getByName("@luna/core")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var nr=K(vt()),F=K(vt()),W=K(qe()),V=K(Wt());var Oe=\'.ts-root{--ts-bg:#0d0d10;--ts-panel:rgba(24, 24, 30, 0.72);--ts-panel-solid:#18181e;--ts-panel2:rgba(255, 255, 255, 0.06);--ts-panel3:rgba(255, 255, 255, 0.1);--ts-line:rgba(255, 255, 255, 0.08);--ts-text:#f4f4f6;--ts-muted:#9b9ba8;--ts-accent:#33ffee;--ts-good:#4ade80;--ts-warn:#ffb347;--ts-bad:#ff5c6c;--ts-radius:14px;color:var(--ts-text);font-size:14px;line-height:1.45;height:100%;padding-bottom:40px;position:relative;box-sizing:border-box}.ts-root *,.ts-root ::after,.ts-root ::before{box-sizing:border-box}#ts-float .ts-dot,.ts-root .ts-dot{width:8px;height:8px;border-radius:50%;background:#6b6b78;display:inline-block;flex:none}.ts-online,.ts-synced{background:var(--ts-good,#4ade80)!important}.ts-connecting,.ts-reconnecting,.ts-syncing{background:var(--ts-warn,#ffb347)!important}.ts-error,.ts-noTidal{background:var(--ts-bad,#ff5c6c)!important}.ts-root button{font:inherit;color:var(--ts-text);background:var(--ts-panel2);border:1px solid var(--ts-line);border-radius:999px;padding:7px 14px;cursor:pointer;transition:background .15s,border-color .15s,transform .1s,opacity .15s;white-space:nowrap}.ts-root button:hover:not(:disabled){background:var(--ts-panel3)}.ts-root button:active:not(:disabled){transform:scale(.97)}.ts-root button:disabled{opacity:.35;cursor:not-allowed}.ts-root .ts-primary{background:var(--ts-accent);color:#050505;border-color:transparent;font-weight:650}.ts-root .ts-primary:hover:not(:disabled){background:var(--ts-accent);filter:brightness(1.1)}.ts-root .ts-ghost{background:0 0;border-color:var(--ts-line)}.ts-root .ts-icon{background:0 0;border-color:transparent;color:var(--ts-muted);padding:5px 9px}.ts-root .ts-icon:hover:not(:disabled){color:var(--ts-text);background:var(--ts-panel2)}.ts-root .ts-block{width:100%;padding:10px 14px}.ts-root input:not([type=checkbox]){font:inherit;color:var(--ts-text);background:rgba(255,255,255,.05);border:1px solid var(--ts-line);border-radius:10px;padding:10px 12px;width:100%;outline:0;transition:border-color .15s,background .15s}.ts-root input:not([type=checkbox]):focus{border-color:var(--ts-accent);background:rgba(255,255,255,.08)}.ts-root input::placeholder{color:#6e6e7a}.ts-root label{display:block;margin:14px 0 6px;color:var(--ts-muted);font-size:12px;font-weight:500}.ts-root h2{font-size:12px;text-transform:uppercase;letter-spacing:.09em;color:var(--ts-muted);margin:0 0 12px;font-weight:650}.ts-root details summary{cursor:pointer;list-style:none}.ts-root details summary::-webkit-details-marker{display:none}.ts-row{display:flex;gap:8px;align-items:center}.ts-hint{color:var(--ts-muted);font-size:12px;margin-top:6px}.ts-muted{color:var(--ts-muted)}.ts-warn-text{color:var(--ts-warn)}.ts-bad-text{color:var(--ts-bad)}.ts-empty{color:var(--ts-muted);font-size:13px;padding:14px 4px}.ts-card{background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);padding:18px;backdrop-filter:blur(18px)}.ts-avatar{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;color:#0b0b0e;font-weight:750;flex:none;letter-spacing:-.02em;user-select:none}.ts-th{border-radius:8px;background:var(--ts-panel3) center/cover;flex:none;display:flex;align-items:center;justify-content:center;color:var(--ts-muted);position:relative;overflow:hidden}.ts-eq{position:absolute;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;gap:2px;padding-bottom:28%}.ts-eq i{width:3px;background:var(--ts-accent);border-radius:2px;animation:ts-eq .9s ease-in-out infinite}.ts-eq i:nth-child(2){animation-delay:-.3s}.ts-eq i:nth-child(3){animation-delay:-.6s}@keyframes ts-eq{0%,100%{height:20%}50%{height:55%}}.ts-seg{display:flex;background:rgba(255,255,255,.05);border:1px solid var(--ts-line);border-radius:999px;padding:3px;gap:3px;margin-top:10px}.ts-root .ts-seg button{flex:1;border:none;background:0 0;padding:6px 10px;color:var(--ts-muted)}.ts-root .ts-seg button.ts-on{background:var(--ts-panel3);color:var(--ts-text)}.ts-chip{font-size:12px!important;padding:4px 10px!important}.ts-chip-wrap{display:inline-flex;align-items:center;background:var(--ts-panel2);border:1px solid var(--ts-line);border-radius:999px;transition:border-color .15s}.ts-chip-wrap:hover{border-color:rgba(255,255,255,.18)}.ts-root .ts-chip-wrap .ts-chip{background:0 0;border:none;padding-right:4px!important}.ts-root .ts-chip-x{background:0 0;border:none;color:var(--ts-muted);font-size:10px;padding:4px 9px 4px 5px;border-radius:0 999px 999px 0;opacity:.55}.ts-root .ts-chip-x:hover:not(:disabled){background:rgba(255,92,108,.15);color:var(--ts-bad);opacity:1}.ts-root .ts-link{background:0 0;border:none;color:var(--ts-muted);font-size:12px;padding:4px 6px;text-decoration:underline;text-underline-offset:2px}.ts-root .ts-link:hover:not(:disabled){background:0 0;color:var(--ts-text)}.ts-chip b{color:var(--ts-accent);font-family:ui-monospace,monospace;margin-left:4px}.ts-banner{border-radius:12px;padding:10px 14px;font-size:13px}.ts-banner.ts-bad{background:rgba(255,92,108,.12);color:#ffb3bb;border:1px solid rgba(255,92,108,.25)}.ts-banner.ts-warn{background:rgba(255,179,71,.1);color:#ffd59c;border:1px solid rgba(255,179,71,.25)}.ts-spin{display:inline-block;animation:ts-spin 1s linear infinite}@keyframes ts-spin{to{transform:rotate(360deg)}}.ts-center{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:60vh}.ts-spinner{width:36px;height:36px;border-radius:50%;border:3px solid var(--ts-panel3);border-top-color:var(--ts-accent);animation:ts-spin .9s linear infinite}.ts-lobby{max-width:880px;margin:0 auto;padding:28px 24px 60px;display:flex;flex-direction:column;gap:18px}.ts-hero-title{text-align:center;padding:10px 0 4px}.ts-logo-big{font-size:40px;font-weight:800;letter-spacing:-.03em}.ts-logo span,.ts-logo-big span{color:#3fe}.ts-hero-title p{color:var(--ts-muted);margin:6px 0 0;font-size:15px}.ts-namebar{display:flex;align-items:center;gap:14px;background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);padding:12px 16px}.ts-namebar label{margin:0 0 4px!important}.ts-lobby-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}.ts-action{display:flex;flex-direction:column;gap:10px;position:relative;overflow:hidden}.ts-action h2{margin-bottom:2px;color:var(--ts-text);font-size:16px;letter-spacing:-.01em;text-transform:none}.ts-action-icon{width:40px;height:40px;border-radius:12px;background:rgba(51,255,238,.12);color:#3fe;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800}.ts-action .ts-block{margin-top:auto}.ts-action .ts-hint{margin-top:-4px}.ts-root .ts-code-input{font-family:ui-monospace,"SF Mono",Menlo,monospace!important;font-size:30px!important;letter-spacing:.35em;text-align:center;padding:14px!important;font-weight:700;text-transform:uppercase}.ts-recent{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.ts-recent .ts-hint{margin:0 4px 0 0}.ts-roomlist{display:flex;flex-direction:column;gap:4px}.ts-roomrow{display:flex;align-items:center;gap:14px;padding:10px;border-radius:12px;cursor:pointer;transition:background .15s}.ts-roomrow:hover{background:var(--ts-panel2)}.ts-roomrow .ts-ghost{opacity:0}.ts-roomrow:hover .ts-ghost{opacity:1}.ts-stack{display:flex;align-items:center}.ts-stack .ts-avatar{margin-left:-6px;border:2px solid var(--ts-panel-solid)}.ts-count{margin-left:8px;color:var(--ts-muted);font-size:12px}.ts-advanced{color:var(--ts-muted);font-size:13px;padding:0 4px}.ts-advanced summary{color:var(--ts-muted)}.ts-meta{flex:1;min-width:0}.ts-t1,.ts-t2{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ts-t1{font-weight:550}.ts-t2{color:var(--ts-muted);font-size:12px}.ts-track{display:flex;align-items:center;gap:12px;padding:7px 8px;border-radius:10px;transition:background .12s}.ts-track:hover{background:var(--ts-panel2)}.ts-track.ts-current{background:color-mix(in srgb,var(--ts-accent) 12%,transparent)}.ts-track.ts-current .ts-t1{color:var(--ts-accent)}.ts-track.ts-played{opacity:.5}.ts-track.ts-dragover{box-shadow:inset 0 2px 0 var(--ts-accent)}.ts-dur{color:var(--ts-muted);font-size:12px;font-variant-numeric:tabular-nums;min-width:34px;text-align:right}.ts-acts{display:flex;opacity:0;transition:opacity .12s}.ts-acts-visible,.ts-track:hover .ts-acts{opacity:1}.ts-tag{font-size:10px;text-transform:uppercase;letter-spacing:.06em;background:var(--ts-panel3);color:var(--ts-muted);padding:1px 6px;border-radius:6px;margin-left:4px;vertical-align:1px}.ts-tag-upload{background:rgba(124,156,255,.18);color:#a9bcff}.ts-section{font-size:11px;text-transform:uppercase;letter-spacing:.09em;color:var(--ts-muted);font-weight:650;margin:14px 8px 6px}.ts-room{position:relative;display:flex;flex-direction:column;padding:6px 24px 24px;isolation:isolate}.ts-backdrop{position:absolute;inset:-40px -24px 0;z-index:-1;background-image:var(--ts-cover);background-size:cover;background-position:center;filter:blur(80px) saturate(1.5) brightness(.45);opacity:.7;transition:background-image .6s;pointer-events:none;mask-image:linear-gradient(to bottom,#000 30%,transparent 100%)}.ts-roomhead{display:flex;align-items:center;gap:10px;padding:14px 0 18px;flex-wrap:wrap}.ts-roomtitle{display:flex;align-items:center;gap:12px;min-width:0}.ts-roomname{font-size:24px;font-weight:750;letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40vw}.ts-vis{font-size:12px;font-weight:500;color:var(--ts-muted);margin-left:6px;letter-spacing:0}.ts-root .ts-codechip{background:rgba(255,255,255,.07);border-color:var(--ts-line);font-size:12px;color:var(--ts-muted);padding:5px 12px}.ts-codechip b{color:var(--ts-text);font-family:ui-monospace,monospace;font-size:15px;letter-spacing:.12em;margin:0 4px}.ts-pill{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.06);font-size:12px;color:var(--ts-muted)}.ts-roomgrid{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:18px;align-items:start}.ts-main{display:flex;flex-direction:column;gap:14px}.ts-side{display:flex;flex-direction:column;height:clamp(420px,calc(100vh - 300px),760px);position:sticky;top:12px;background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);backdrop-filter:blur(18px);overflow:hidden}.ts-np{display:flex;gap:32px;align-items:center;background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);padding:28px;backdrop-filter:blur(18px);min-height:0}.ts-np-cover-wrap{position:relative;flex:none;width:clamp(180px,30vh,320px);aspect-ratio:1}.ts-np-cover{width:100%;height:100%;border-radius:12px;background:var(--ts-panel3) center/cover;box-shadow:0 24px 60px rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font-size:64px;color:var(--ts-line);transition:background-image .4s}.ts-np-right{flex:1;min-width:0;display:flex;flex-direction:column}.ts-np-label{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:var(--ts-accent);font-weight:700;min-height:16px}.ts-np-title{font-size:32px;font-weight:800;letter-spacing:-.02em;line-height:1.15;margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.ts-np-artist{font-size:17px;color:#d6d6de;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ts-np-by{display:flex;align-items:center;gap:8px;color:var(--ts-muted);font-size:12px;margin-top:10px}.ts-np-by b{color:var(--ts-text);font-weight:600}.ts-progress{display:flex;align-items:center;gap:10px;margin-top:22px;font-size:12px;color:var(--ts-muted);font-variant-numeric:tabular-nums}.ts-bar{flex:1;height:5px;background:rgba(255,255,255,.14);border-radius:3px;cursor:pointer;position:relative;transition:height .12s}.ts-bar:hover:not(.ts-locked){height:7px}.ts-bar.ts-locked{cursor:default}.ts-barfill{height:100%;background:var(--ts-accent);border-radius:3px;transition:width .25s linear}.ts-controls{display:flex;align-items:center;gap:16px;margin-top:16px}.ts-root .ts-ctl{font-size:20px;color:var(--ts-text);padding:8px 10px}.ts-root .ts-big{width:56px;height:56px;border-radius:50%;font-size:20px;background:#fff;color:#000;border:none;padding:0;box-shadow:0 8px 24px rgba(0,0,0,.35)}.ts-root .ts-big:hover:not(:disabled){background:#fff;transform:scale(1.05)}.ts-reactbar{display:flex;flex-wrap:wrap;gap:4px;margin-top:18px}.ts-root .ts-react-btn{font-size:20px;padding:4px 8px;background:rgba(255,255,255,.05);border-color:transparent;border-radius:12px;line-height:1.2}.ts-root .ts-react-btn:hover{background:rgba(255,255,255,.12);transform:translateY(-2px) scale(1.12)}.ts-np-actions{margin-top:14px;flex-wrap:wrap}.ts-react-layer{position:absolute;inset:0;pointer-events:none;overflow:visible}.ts-float{position:absolute;bottom:8%;display:flex;flex-direction:column;align-items:center;animation:ts-float 2.6s ease-out forwards}.ts-float-emoji{font-size:40px;filter:drop-shadow(0 4px 10px rgba(0,0,0,.5))}.ts-float-name{font-size:11px;background:rgba(0,0,0,.6);padding:1px 7px;border-radius:8px;margin-top:2px;white-space:nowrap}@keyframes ts-float{0%{transform:translateY(0) scale(.6);opacity:0}12%{transform:translateY(-20px) scale(1.15);opacity:1}70%{opacity:1}100%{transform:translateY(-220px) scale(1);opacity:0}}.ts-addbar{display:flex;gap:8px;align-items:center;background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);padding:10px;backdrop-filter:blur(18px)}.ts-addbar.ts-hint{margin:0;padding:14px 16px}.ts-tabs{display:flex;padding:6px;gap:4px;border-bottom:1px solid var(--ts-line)}.ts-root .ts-tabs button{flex:1;background:0 0;border:none;border-radius:10px;color:var(--ts-muted);padding:9px 6px;font-weight:600}.ts-root .ts-tabs button.ts-on{background:var(--ts-panel3);color:var(--ts-text)}.ts-num{display:inline-block;min-width:18px;padding:0 5px;border-radius:9px;background:rgba(255,255,255,.12);font-size:11px;margin-left:4px;line-height:18px}.ts-num-hot{background:var(--ts-accent);color:#000}.ts-tabbody{flex:1;display:flex;flex-direction:column;min-height:0}.ts-scroll{flex:1;overflow:auto;min-height:0;padding:4px 8px 12px}.ts-scroll::-webkit-scrollbar{width:8px}.ts-scroll::-webkit-scrollbar-thumb{background:rgba(255,255,255,.12);border-radius:4px}.ts-qhead{padding:8px 10px 0}.ts-badge{font-size:11px;padding:3px 9px;border-radius:999px;background:var(--ts-panel2);color:var(--ts-muted);font-weight:600}.ts-badge-on{background:color-mix(in srgb,var(--ts-accent) 18%,transparent);color:var(--ts-accent)}.ts-results{border-bottom:1px solid var(--ts-line);max-height:40%;overflow:auto;padding:0 8px 8px}.ts-played-block summary{margin-top:18px}.ts-chat{display:flex;flex-direction:column;gap:10px;padding-top:12px}.ts-msg{display:flex;gap:8px;align-items:flex-start}.ts-msg.ts-mine{flex-direction:row-reverse}.ts-bubble{background:var(--ts-panel2);border-radius:12px;padding:7px 11px;max-width:80%}.ts-mine .ts-bubble{background:color-mix(in srgb,var(--ts-accent) 16%,transparent)}.ts-msg-head{display:flex;gap:8px;align-items:baseline;font-size:12px}.ts-msg-head span{color:var(--ts-muted);font-size:11px}.ts-msg-text{word-wrap:break-word;overflow-wrap:anywhere}.ts-sys{text-align:center;color:var(--ts-muted);font-size:12px;padding:2px 0}.ts-chat-input{padding:10px;border-top:1px solid var(--ts-line);position:relative}.ts-member{display:flex;align-items:center;gap:12px;padding:8px;border-radius:10px}.ts-member:hover{background:var(--ts-panel2)}.ts-avatar-wrap{position:relative;flex:none}.ts-root .ts-avatar-wrap .ts-dot{position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border:2px solid var(--ts-panel-solid)}.ts-latency{font-size:11px;font-variant-numeric:tabular-nums;padding:2px 7px;border-radius:8px;background:var(--ts-panel2);color:var(--ts-muted)}.ts-latency.ts-good{color:var(--ts-good)}.ts-latency.ts-mid{color:var(--ts-warn)}.ts-latency.ts-badl{color:var(--ts-bad)}.ts-mysync{display:flex;align-items:center;gap:8px;color:var(--ts-muted);font-size:13px;padding:0 8px}.ts-root .ts-switch{display:flex;align-items:flex-start;gap:10px;cursor:pointer;color:var(--ts-text);font-size:13px;margin:12px 8px 0;font-weight:400}.ts-switch input{accent-color:var(--ts-accent);margin-top:2px;transform:scale(1.15);flex:none}.ts-modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.55);backdrop-filter:blur(4px);z-index:10000;display:flex;align-items:center;justify-content:center;animation:ts-fade .15s}.ts-modal{width:min(460px,92vw);max-height:88vh;overflow:auto;background:#17171c;border:1px solid var(--ts-line);border-radius:18px;padding:20px 22px 22px;box-shadow:0 30px 80px rgba(0,0,0,.6);animation:ts-pop .18s ease-out}.ts-modal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}.ts-modal-head h3{margin:0;font-size:18px}@keyframes ts-fade{from{opacity:0}}@keyframes ts-pop{from{transform:scale(.96);opacity:0}}.ts-toast{position:fixed;bottom:112px;left:50%;transform:translateX(-50%);background:var(--ts-bad);color:#fff;padding:10px 18px;border-radius:12px;z-index:10001;max-width:70vw;box-shadow:0 10px 30px rgba(0,0,0,.45);animation:ts-pop .18s ease-out;font-size:13px}.ts-toast.ts-toast-info{background:#24242c;border:1px solid var(--ts-line)}@media (max-width:1180px){.ts-roomgrid{grid-template-columns:1fr}.ts-side{position:static;height:520px}.ts-np{flex-direction:column;align-items:stretch;text-align:left}.ts-np-cover-wrap{width:min(60vw,280px);margin:0 auto}}@media (max-width:760px){.ts-lobby-grid{grid-template-columns:1fr}}.ts-root .ts-vote{font-size:12px;padding:2px 8px;background:0 0;border-color:transparent;color:var(--ts-muted);opacity:.5;display:inline-flex;gap:4px;align-items:center}.ts-root .ts-vote.ts-voted,.ts-root .ts-vote:has(span),.ts-track:hover .ts-vote{opacity:1}.ts-root .ts-vote span{font-weight:700;color:var(--ts-text);font-size:11px}.ts-root .ts-vote.ts-voted{background:color-mix(in srgb,var(--ts-accent) 18%,transparent);color:var(--ts-accent)}.ts-radio-dot{font-size:14px;width:20px;text-align:center}.ts-np-titlerow{display:flex;align-items:flex-start;gap:10px}.ts-root .ts-like{flex:none;margin-top:10px;font-size:22px;line-height:1;padding:6px 10px;background:0 0;border-color:var(--ts-line);color:var(--ts-muted)}.ts-root .ts-like:hover:not(:disabled){color:#ff6b9d;border-color:#ff6b9d;background:rgba(255,107,157,.08)}.ts-root .ts-like.ts-liked,.ts-root .ts-like.ts-liked:disabled{color:#ff6b9d;border-color:transparent;opacity:1;cursor:default}.ts-msg{position:relative}.ts-root .ts-reply-btn{opacity:0;align-self:center;padding:2px 7px}.ts-msg:hover .ts-reply-btn{opacity:1}.ts-quote{font-size:12px;color:var(--ts-muted);border-left:2px solid var(--ts-accent);padding:1px 0 1px 8px;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:260px}.ts-quote b{color:var(--ts-text);font-weight:600}.ts-mention{color:var(--ts-accent);font-weight:650;background:color-mix(in srgb,var(--ts-accent) 14%,transparent);border-radius:4px;padding:0 3px}.ts-msg-mention .ts-bubble{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ts-accent) 55%,transparent)}.ts-replybar{display:flex;align-items:center;gap:8px;padding:6px 12px;font-size:12px;color:var(--ts-muted);border-top:1px solid var(--ts-line);background:rgba(255,255,255,.03)}.ts-replybar span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ts-replybar b{color:var(--ts-text)}.ts-chat-input{position:relative}.ts-suggest{position:absolute;bottom:100%;left:10px;right:10px;background:#1d1d24;border:1px solid var(--ts-line);border-radius:12px;padding:4px;display:flex;flex-direction:column;box-shadow:0 -10px 30px rgba(0,0,0,.4)}.ts-root .ts-suggest button{display:flex;align-items:center;gap:8px;justify-content:flex-start;background:0 0;border:none;border-radius:8px;padding:6px 8px}.ts-root .ts-suggest button.ts-on{background:var(--ts-panel3)}.ts-root .ts-discord{border-color:rgba(88,101,242,.5)}.ts-root .ts-discord:hover:not(:disabled){background:rgba(88,101,242,.18)}#ts-notify{position:fixed;right:18px;bottom:156px;z-index:9999;display:flex;flex-direction:column;gap:8px;align-items:flex-end;pointer-events:none}#ts-notify .ts-notif{pointer-events:auto;cursor:pointer;max-width:320px;background:rgba(24,24,30,.96);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:9px 13px;color:#f4f4f6;font-size:13px;box-shadow:0 10px 30px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:2px;animation:ts-pop .2s ease-out;transition:opacity .35s,transform .35s;backdrop-filter:blur(10px)}#ts-notify .ts-notif b{font-size:12px}#ts-notify .ts-notif span{overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}#ts-notify .ts-notif-out{opacity:0;transform:translateX(20px)}.ts-confirm{width:min(380px,92vw);text-align:center;padding:26px 24px 20px}.ts-confirm h3{margin:4px 0 6px;font-size:18px;letter-spacing:-.01em}.ts-confirm p{margin:0;color:var(--ts-muted);font-size:13px;line-height:1.5}.ts-confirm-icon{width:52px;height:52px;margin:0 auto 12px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:24px;background:color-mix(in srgb,var(--ts-accent) 16%,transparent)}.ts-confirm-icon.ts-danger-icon{background:rgba(255,92,108,.14)}.ts-confirm-actions{display:flex;gap:10px;margin-top:20px}.ts-root .ts-confirm-actions button{flex:1;padding:10px 14px}.ts-root .ts-danger{background:var(--ts-bad);color:#fff;border-color:transparent;font-weight:650}.ts-root .ts-danger:hover:not(:disabled){background:var(--ts-bad);filter:brightness(1.1)}#ts-float{position:fixed;right:18px;bottom:110px;z-index:9998;display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(24,24,30,.92);color:#f4f4f6;border:1px solid rgba(255,255,255,.1);font-size:12px;font-weight:600;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.45);user-select:none;backdrop-filter:blur(10px);transition:transform .12s,border-color .12s}#ts-float:hover{border-color:#3fe;transform:translateY(-1px)}#ts-float .ts-float-logo{color:#3fe}.ts-report{margin-top:10px;display:flex;align-items:center;gap:8px;font-size:13px;color:var(--ts-dim,#aaa);background:var(--ts-panel2);border:1px solid var(--ts-line);border-radius:10px;padding:8px 10px}.ts-report b{color:var(--ts-text,#fff);letter-spacing:2px;font-family:ui-monospace,monospace}.ts-root{font-family:Inter,Nationale,system-ui,sans-serif}.ts-backdrop{inset:-60px -40px -40px;filter:blur(90px) saturate(1.6) brightness(.55);opacity:.85;mask-image:linear-gradient(to bottom,#000 35%,transparent 95%)}.ts-room::before{content:"";position:absolute;inset:-60px -40px 0;z-index:-1;pointer-events:none;background:radial-gradient(55% 60% at 18% 22%,var(--ts-glow),transparent 65%),radial-gradient(45% 50% at 75% 5%,color-mix(in srgb,var(--ts-accent) 30%,transparent),transparent 70%);transition:background .8s}.ts-roomhead{gap:12px;padding:16px 0 22px}.ts-roomkind{font-size:11px;font-weight:650;letter-spacing:.13em;text-transform:uppercase;color:#a9a9b4}.ts-roomname{font-size:26px;font-weight:800;letter-spacing:-.025em}.ts-root .ts-codechip{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;color:var(--ts-text);background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.14)}.ts-codechip span{color:#a9a9b4}.ts-codechip b{font-size:14px;letter-spacing:.18em;margin:0}.ts-root .ts-invite{height:40px;padding:0 20px;font-weight:700}.ts-root .ts-roundbtn{width:40px;height:40px;padding:0;display:inline-grid;place-items:center;border-radius:50%;background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.14)}.ts-root .ts-roomhead .ts-ghost{height:40px;padding:0 16px;font-weight:600}.ts-syncpill{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px 0 11px;border-radius:999px;font-size:13px;font-weight:650;border:1px solid;white-space:nowrap;transition:background .3s,color .3s,border-color .3s}.ts-sp-icon{display:inline-flex}.ts-sp-ok{color:#a7f3d0;background:rgba(52,211,153,.12);border-color:rgba(52,211,153,.35)}.ts-sp-load{color:#fed7aa;background:rgba(251,146,60,.12);border-color:rgba(251,146,60,.35)}.ts-sp-start{color:#ddd6fe;background:rgba(167,139,250,.14);border-color:rgba(167,139,250,.4)}.ts-sp-wait{color:#bae6fd;background:rgba(56,189,248,.12);border-color:rgba(56,189,248,.35)}.ts-sp-err{color:#fecaca;background:rgba(248,113,113,.12);border-color:rgba(248,113,113,.38)}.ts-roomgrid{grid-template-columns:minmax(0,1fr) 400px;gap:28px}.ts-main{gap:18px}.ts-np{display:flex;flex-direction:column;align-items:stretch;gap:18px;background:0 0;border:0;padding:4px 0 0;backdrop-filter:none}.ts-np-top{display:flex;gap:40px;align-items:flex-end}.ts-np-cover-wrap{width:clamp(220px,34vh,420px)}.ts-np-cover{border-radius:20px;box-shadow:0 30px 80px -10px var(--ts-glow),0 0 0 1px rgba(255,255,255,.08);font-size:80px}.ts-np-right{gap:12px;padding-bottom:6px}.ts-np-label{display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.14em}.ts-np-eq{display:inline-flex;align-items:flex-end;gap:2px;height:14px}.ts-np-eq i{width:3px;border-radius:2px;background:var(--ts-accent);animation:ts-eq2 1s ease-in-out infinite;height:8px}.ts-np-eq i:nth-child(2){animation-delay:.2s}.ts-np-eq i:nth-child(3){animation-delay:.4s}@keyframes ts-eq2{0%,100%{height:4px}50%{height:14px}}.ts-np-title{font-size:clamp(36px, 5.2vw, 76px);line-height:1.02;letter-spacing:-.035em;margin-top:0}.ts-np-artist{font-size:22px;font-weight:500;margin-top:0}.ts-np-by{margin-top:2px;font-size:13px;gap:10px}.ts-root .ts-np-by .ts-like{margin:0 0 0 6px;width:36px;height:36px;padding:0;border-radius:50%;font-size:17px;display:inline-grid;place-items:center}.ts-progress{display:flex;flex-direction:column;align-items:stretch;gap:8px;margin-top:10px;font-size:13px}.ts-bar{flex:none;height:8px;border-radius:999px;background:rgba(255,255,255,.12)}.ts-bar:hover:not(.ts-locked){height:10px}.ts-barfill{border-radius:999px}.ts-barknob{position:absolute;top:50%;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.5);transition:left .25s linear}.ts-times{display:flex;justify-content:space-between;color:#a9a9b4;font-variant-numeric:tabular-nums}.ts-controls{gap:16px;margin-top:0;flex-wrap:wrap}.ts-root .ts-ctl{width:52px;height:52px;padding:0;border-radius:50%;display:inline-grid;place-items:center;background:rgba(255,255,255,.08);border-color:transparent;color:var(--ts-text)}.ts-root .ts-big{width:72px;height:72px;display:inline-grid;place-items:center;box-shadow:0 10px 30px rgba(0,0,0,.4)}.ts-ctl-sep{width:1px;height:36px;background:rgba(255,255,255,.12);margin:0 4px}.ts-root .ts-pillbtn{height:44px;padding:0 18px;display:inline-flex;align-items:center;gap:8px;font-weight:600;background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.16)}.ts-reactbar{gap:8px;margin-top:0}.ts-root .ts-react-btn{height:44px;min-width:52px;font-size:18px;border-radius:14px;border:1px solid rgba(255,255,255,.1)}.ts-addbar{border-radius:18px;background:rgba(18,18,24,.75);padding:10px}.ts-root .ts-addbar button{height:44px;border-radius:12px;padding:0 18px;font-weight:650}.ts-root .ts-addbar input:not([type=checkbox]){height:44px;border-radius:12px}.ts-side{border-radius:22px;background:rgba(14,14,19,.78)}.ts-root .ts-tabs{padding:8px}.ts-root .ts-tabs button{height:40px;border-radius:12px;font-size:14px}.ts-root .ts-tabs button.ts-on{background:rgba(255,255,255,.1);font-weight:700}.ts-num{background:var(--ts-accent);color:#0b0b0e;font-weight:700}.ts-section{font-size:12px;letter-spacing:.1em;margin:16px 8px 8px}.ts-section-row{display:flex;justify-content:space-between;align-items:center}.ts-section-hint{text-transform:none;letter-spacing:0;font-weight:500}.ts-nowcard{margin:12px 4px 4px;padding:12px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;gap:10px}.ts-nowcard-title{color:var(--ts-accent);font-weight:700;font-size:15px}.ts-minibar{height:3px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}.ts-minibar div{height:100%;background:var(--ts-accent);border-radius:999px;transition:width .5s linear}.ts-track{border-radius:14px;padding:8px}.ts-th{border-radius:9px}.ts-grip{color:#6b6b76;display:inline-flex;cursor:grab;margin-right:-4px}.ts-root .ts-vote{height:30px;border:1px solid rgba(255,255,255,.12);border-radius:999px;opacity:.8;font-weight:700}.ts-memberlist{display:flex;flex-direction:column;gap:10px;padding:0 4px}.ts-member{gap:14px;padding:12px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.06)}.ts-member:hover{background:rgba(255,255,255,.06)}.ts-ring{position:relative;width:52px;height:52px;flex:none;border-radius:50%;display:grid;place-items:center}.ts-ring::before{content:"";position:absolute;inset:0;border-radius:50%;padding:3px;background:var(--ring,#6b6b78);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}.ts-ring-ok{--ring:#34d399}.ts-ring-load{--ring:conic-gradient(#fb923c 0 70%, rgba(255,255,255,.08) 70% 100%)}.ts-ring-load::before{animation:ts-spin 1.2s linear infinite}.ts-ring-err{--ring:#f87171}.ts-ring-idle{--ring:#6b6b78}.ts-member-name{display:flex;align-items:center;gap:6px;font-weight:700;font-size:15px}.ts-hostbadge{font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(250,204,21,.16);color:#fde68a}.ts-member-state{font-size:13px;font-weight:600}.ts-member-state.ts-ring-ok{color:#6ee7b7}.ts-member-state.ts-ring-load{color:#fdba74}.ts-member-state.ts-ring-err{color:#fca5a5}.ts-member-state.ts-ring-idle{color:var(--ts-muted)}.ts-member-side{display:flex;flex-direction:column;align-items:flex-end;gap:6px}.ts-latency{border-radius:999px;font-weight:700;padding:3px 8px}.ts-latency.ts-good{background:rgba(52,211,153,.12)}.ts-invitecard{margin:14px 4px 0;padding:14px;border-radius:16px;border:1px dashed rgba(255,255,255,.16);display:flex;align-items:center;gap:12px}.ts-mono{font-family:ui-monospace,monospace;letter-spacing:.15em;color:var(--ts-text)}.ts-root .ts-sidefoot{display:flex;align-items:center;gap:10px;width:100%;padding:14px 16px;border:0;border-top:1px solid var(--ts-line);border-radius:0;background:0 0;color:var(--ts-muted);font-size:13px;white-space:normal;text-align:left}.ts-root .ts-sidefoot:hover:not(:disabled){background:rgba(255,255,255,.04);color:var(--ts-text)}.ts-root .ts-modal input[type=range]{width:100%;accent-color:var(--ts-accent);padding:0;border:0;background:0 0}.ts-mysync{padding:12px 0 0}@media (max-width:1180px){.ts-np-top{flex-direction:column;align-items:flex-start}.ts-np-cover-wrap{margin:0}}@media (prefers-reduced-motion:reduce){.ts-eq i,.ts-np-eq i,.ts-ring-load::before,.ts-spin{animation:none}}.ts-center,.ts-lobby,.ts-roomgrid,.ts-roomhead{zoom:var(--ts-z,1)}.ts-room{padding-left:calc(24px * var(--ts-z,1));padding-right:calc(24px * var(--ts-z,1))}.ts-side{height:max(380px,calc(var(--ts-avail,900px)/ var(--ts-z,1) - 150px));max-height:none}.ts-np-cover-wrap{width:clamp(200px,32vh,400px)}@media (max-width:1180px){.ts-side{height:520px}}.ts-np-cover-wrap{width:clamp(180px,calc(var(--ts-avail,900px)/ var(--ts-z,1) - 560px),420px)}.ts-np-title{font-size:clamp(34px, 4.2vw, 72px)}.ts-np-cover-wrap{width:clamp(180px,calc(var(--ts-avail,900px)/ var(--ts-z,1) - 560px),600px)}.ts-main{min-height:max(380px,calc(var(--ts-avail,900px)/ var(--ts-z,1) - 150px))}.ts-main>.ts-addbar{margin-top:auto}@media (max-width:1180px){.ts-main{min-height:0}}.ts-root .ts-grip{display:inline-grid;place-items:center;width:22px;height:36px;margin:0 -2px 0 -4px;padding:0;border:0;border-radius:6px;background:0 0;color:#6b6b76;cursor:grab;touch-action:none}.ts-root .ts-grip:hover:not(:disabled){background:rgba(255,255,255,.08);color:var(--ts-text)}body.ts-dragging,body.ts-dragging *{cursor:grabbing!important;user-select:none!important}.ts-track.ts-dragsrc{opacity:.4}.ts-track.ts-drop-before{box-shadow:inset 0 3px 0 var(--ts-accent)}.ts-track.ts-drop-after{box-shadow:inset 0 -3px 0 var(--ts-accent)}.ts-scalectl{margin-top:12px}.ts-root .ts-scalectl input[type=range]{flex:1}.ts-root .ts-scalectl .ts-icon{width:36px;height:32px;font-weight:700}\';var gt=K(vt());var Fe=K(Ht()),S=new Set,{trace:B,errSignal:uo}=(0,Fe.Tracer)("[TidalSync]");var Ke=K(Ht()),ot="tidalsync.onrender.com",fe={serverUrl:ot,name:"",room:"",password:"",lastCode:"",lastPassword:"",recent:[],autoJoin:!0,seekLatencyMs:250,showFloatingButton:!0,autoFollow:!0,discordWebhook:"",discordAutoPost:!1,uiScale:100,lastSnapshot:null},c=await Ke.ReactiveStore.getPluginStorage("TidalSync",{...fe,recent:[]});c.serverUrl||(c.serverUrl=ot);var Qe="TidalSync.settings.backup.v1",Ve=["serverUrl","name","lastCode","lastPassword","recent","autoJoin","seekLatencyMs","showFloatingButton","autoFollow","discordWebhook","discordAutoPost","uiScale"],Be=(t,n)=>JSON.stringify(t)===JSON.stringify(n),po=()=>JSON.stringify(Object.fromEntries(Ve.map(t=>[t,c[t]])));try{let t=localStorage.getItem(Qe);if(t){let n=JSON.parse(t);for(let o of Ve){if(!(o in n))continue;let s=c[o];Be(s,fe[o])&&!Be(n[o],fe[o])&&(c[o]=n[o])}}}catch{}var _e="",Dt=()=>{try{let t=po();t!==_e&&(localStorage.setItem(Qe,t),_e=t)}catch{}};Dt();var mo=setInterval(Dt,1500);window.addEventListener("beforeunload",Dt);var We=()=>{Dt(),clearInterval(mo),window.removeEventListener("beforeunload",Dt)},Jt="tidalsync:uiscale";function Pt(t){c.uiScale=Math.max(60,Math.min(160,Math.round(t/5)*5)),window.dispatchEvent(new Event(Jt))}var Je=K(Wt()),p={conn:"off",connMsg:"",room:null,you:null,offset:0,rtt:null,chat:[],unread:0,replyTo:null,local:null,sync:"idle",syncMsg:"",follow:!1,reportId:"",results:null,toast:null,reactions:[],reactionList:["\\u{1F525}","\\u2764\\uFE0F","\\u{1F602}","\\u{1F62E}","\\u{1F44F}","\\u{1F389}","\\u{1F480}","\\u{1F976}","\\u{1F57A}","\\u{1F62D}"],confirm:null,lobby:{rooms:[],loading:!1,error:"",passwordFor:"",pending:""},version:0},be=new Set,w=t=>{Object.assign(p,t),p.version++;for(let n of be)n()},j=t=>w({lobby:{...p.lobby,...t}}),go=t=>(be.add(t),()=>be.delete(t)),T=()=>(Je.default.useSyncExternalStore(go,()=>p.version),p),h=(t,n="error")=>w({toast:{msg:t,t:Date.now(),kind:n}}),xe=()=>Date.now()+p.offset,ht=()=>!!p.room&&p.room.hostId===p.you,st=()=>!!p.room&&(ht()||p.room.settings?.control!=="host"),$t=()=>!!p.room&&(ht()||p.room.settings?.add!=="host"),U=()=>p.room&&!p.room.ended?p.room.queue[p.room.current]:void 0,rt=()=>{let t=p.room;return t?t.playing?xe()-t.startedAt:t.pausedPos:0},He=["#33ffee","#ff6b9d","#ffb347","#7c9cff","#5ee08a","#c084fc","#ff7a59","#4dd0e1","#f4d35e","#a3e635"],Lt=(t="")=>{let n=0;for(let o of t)n=n*31+o.charCodeAt(0)>>>0;return He[n%He.length]},Yt=t=>{let n=p.room?.members.find(s=>s.id===p.you)?.name;if(!n)return!1;let o=n.replace(/[.*+?^${}()|[\\]\\\\]/g,"\\\\$&");return new RegExp(`@${o}(?![\\\\w-])`,"i").test(t)},Ye=(t="?")=>t.trim().split(/\\s+/).slice(0,2).map(n=>n[0]?.toUpperCase()??"").join("")||"?",At=t=>new Promise(n=>{p.confirm?.resolve(!1),w({confirm:{ok:"Confirmer",...t,resolve:n}})}),wt=t=>{let n=p.confirm;w({confirm:null}),n?.resolve(t)};var he=t=>/^https:\\/\\/(?:ptb\\.|canary\\.)?discord(?:app)?\\.com\\/api\\/webhooks\\/\\d+\\/[\\w-]+$/.test(t.trim()),Xe="";function Ze(t){let n=t?.match(/(\\d+)\\D+(\\d+)\\D+(\\d+)/);Xe=n?"#"+[n[1],n[2],n[3]].map(o=>Math.min(255,Number(o)).toString(16).padStart(2,"0")).join(""):""}var Gt=new Map,fo=0;function Re(t){let n=t.id?Gt.get(t.id):void 0;n&&(Gt.delete(t.id),n(t))}function tn(t){let n=c.discordWebhook?.trim();if(!n||!he(n))return Promise.resolve({ok:!1,error:"Lien de webhook manquant ou invalide"});if(p.conn!=="online")return bo(t,n);let o=`d${Date.now()}-${++fo}`;return new Promise(s=>{let r=setTimeout(()=>{Gt.delete(o),s({ok:!1,error:"Le serveur n\'a pas r\\xE9pondu"})},45e3);Gt.set(o,a=>{clearTimeout(r),s(a)}),b({type:"discord",id:o,kind:t,webhook:n,accent:Xe})})}async function bo(t,n){let o=p.room,s=U();if(!o)return{ok:!1,error:"Pas de salle"};let r=t==="invite"?{title:`\\u{1F3A7} ${o.name}`,description:`Viens \\xE9couter avec nous sur **TidalSync** !\n**Code : \\`${o.code}\\`**`,color:3407854}:{author:{name:`${o.name} \\xB7 code ${o.code}`},title:s?.title??"Morceau",description:`${s?.artist??""}${s?.addedBy?`\nAjout\\xE9 par ${s.addedBy}`:""}`,color:3407854};s?.cover&&(r.thumbnail={url:s.cover});try{let a=new FormData;return a.append("payload_json",JSON.stringify({username:"TidalSync",embeds:[r],allowed_mentions:{parse:[]}})),await fetch(n,{method:"POST",body:a,mode:"no-cors"}),{ok:!0}}catch{return{ok:!1,error:"Discord injoignable"}}}async function en(){let t=await tn("invite");return t.ok?h("Invitation publi\\xE9e sur Discord","info"):h(`Discord : ${t.error??"\\xE9chec de l\'envoi"}`),t}var ye="",ve=null,Ge=0;function nn(){let t=U();if(!p.room||!t||ye===t.uid||ve)return;let n=t.uid;ve=setTimeout(async()=>{ve=null;let o=U();if(!p.room||o?.uid!==n||!p.room.playing)return;ye=n;let s=await tn("now");s.ok||(ye="",Date.now()-Ge>6e4&&(Ge=Date.now(),h(`Discord : ${s.error??"\\xE9chec de l\'envoi"}`)))},4e3)}var on=()=>{},sn=t=>on=t,rn=()=>!!document.querySelector(".ts-root"),tt=null;function an(t,n,o="#33ffee"){(!tt||!tt.isConnected)&&(tt=document.createElement("div"),tt.id="ts-notify",(document.body??document.documentElement).appendChild(tt));let s=document.createElement("div");s.className="ts-notif";let r=document.createElement("b");r.textContent=t,r.style.color=o;let a=document.createElement("span");for(a.textContent=n,s.append(r,a),s.onclick=()=>{on(),s.remove()},tt.appendChild(s);tt.children.length>3;)tt.firstElementChild?.remove();setTimeout(()=>s.classList.add("ts-notif-out"),5200),setTimeout(()=>s.remove(),5600)}var ln=()=>tt?.remove();var kt=K(vt()),xo="https://desktop.tidal.com/v1",yo=()=>{try{return kt.TidalApi.queryArgs()}catch{return`countryCode=${kt.redux.store.getState().session?.countryCode??"FR"}&deviceType=DESKTOP`}},dn=()=>String(kt.redux.store.getState().session?.userId??"");async function zt(t,n,o,s={}){let r={...await kt.TidalApi.getAuthHeaders(),...s},a;o&&(r["content-type"]="application/x-www-form-urlencoded",a=new URLSearchParams(o).toString());let d=await fetch(`${xo}${n}${n.includes("?")?"&":"?"}${yo()}`,{method:t,headers:r,body:a});if(!d.ok)throw new Error(`Tidal ${d.status}`);return d}var vo=t=>t?.cover?`https://resources.tidal.com/images/${String(t.cover).replace(/-/g,"/")}/320x320.jpg`:void 0,ho=t=>({id:String(t.id),title:t.title+(t.version?` (${t.version})`:""),artist:t.artists?.map(n=>n.name).join(", ")||t.artist?.name,duration:(t.duration??0)*1e3,cover:vo(t.album)});async function cn(t,n=[],o=8){let r=await(await zt("GET",`/tracks/${t}/radio?limit=50`)).json(),a=new Set(n.map(String));a.add(String(t));let d=[];for(let i of r.items??[]){let u=i.item??i;if(!(!u?.id||a.has(String(u.id))||u.streamReady===!1||u.allowStreaming===!1)&&(a.add(String(u.id)),d.push(ho(u)),d.length>=o))break}return d}async function un(t){let n=dn();if(!n)throw new Error("compte introuvable");await zt("POST",`/users/${n}/favorites/tracks`,{trackIds:String(t),onArtifactNotFound:"FAIL"})}async function pn(t,n,o=""){let s=dn();if(!s)throw new Error("compte introuvable");let a=(await(await zt("POST",`/users/${s}/playlists`,{title:t,description:o})).json()).uuid;if(!a)throw new Error("cr\\xE9ation refus\\xE9e");let d=[...new Set(n.map(String))];for(let i=0;i<d.length;i+=50){let l=(await zt("GET",`/playlists/${a}`)).headers.get("etag")??"*";await zt("POST",`/playlists/${a}/items`,{trackIds:d.slice(i,i+50).join(","),onDupes:"SKIP",onArtifactNotFound:"SKIP"},{"If-None-Match":l})}return a}var x=K(vt()),Cn=K(Ht());var Tn=t=>/^\\d+$/.test(t)?Number(t):t;function wo(){let t=x.PlayState.currentTime;if(typeof t=="number"&&!isNaN(t)&&t>0)return t;let n=x.PlayState.playbackControls,o=n?.latestCurrentTime??0;return n?.playbackState==="PLAYING"&&n.latestCurrentTimeSyncTimestamp&&(o+=(Date.now()-n.latestCurrentTimeSyncTimestamp)/1e3),o}function ct(){let t=x.PlayState.playbackContext,n=t?.actualProductId!=null?String(t.actualProductId):null,o=n?x.redux.store.getState().content?.mediaItems?.[n]?.item:void 0,s=t?.actualDuration??o?.duration??0;return{trackId:n,playing:x.PlayState.playing,position:wo()*1e3,duration:s*1e3,title:o?o.title+(o.version?` (${o.version})`:""):void 0,artist:o?.artists?.map(r=>r.name).join(", ")||o?.artist?.name}}async function St(t){let n=t.tidalItem,o;try{o=await t.coverUrl({res:"320"})}catch{}return{id:String(t.id),title:n.title+(n.version?` (${n.version})`:""),artist:n.artists?.map(s=>s.name).join(", ")||n.artist?.name,duration:(t.duration??0)*1e3,cover:o,...n.upload?{upload:!0}:{}}}async function Rt(t,n=500){let o=[];for await(let s of await t.mediaItems())if(s.contentType==="track"&&(o.push(await St(s)),o.length>=n))break;return o}async function In(t,n=!1){let o=t.trim().match(/(track|album|playlist|mix)\\/([A-Za-z0-9-]+)/i)??(/^\\d+$/.test(t.trim())?[,"track",t.trim()]:null);if(!o)return h("Lien Tidal non reconnu. Exemple : https://tidal.com/browse/track/12345678");let[,s,r]=o;try{let a=[];if(s.toLowerCase()==="track"){let d=await x.MediaItem.fromId(r);if(!d)return h("Morceau introuvable.");a=[await St(d)]}else if(s.toLowerCase()==="album"){let d=await x.Album.fromId(r);if(!d)return h("Album introuvable.");a=await Rt(d)}else{let d=await x.Playlist.fromId(r);if(!d)return h("Playlist introuvable.");a=await Rt(d)}if(!a.length)return h("Aucun morceau trouv\\xE9.");b({type:n?"addNext":"add",tracks:a})}catch(a){B.err.withContext("addFromLink")(a),h("Impossible de lire ce lien.")}}async function Mn(t=!1){let n=await x.MediaItem.fromPlaybackContext();if(!n)return h("Aucun morceau en cours dans Tidal.");b({type:t?"addNext":"add",tracks:[await St(n)]})}function ko(t){try{let n=x.redux.store.getState().playQueue,o=n?.elements??[],s=n?.currentIndex??-1;if(s<0||String(o[s]?.mediaItemId)!==t)return{ids:[],source:""};if(o[s]?.context?.type==="UNKNOWN")return{ids:[],source:""};let r=[];for(let a of o.slice(s+1))if(a?.context?.type==="UNKNOWN"||(r.push(String(a.mediaItemId)),r.length>=60))break;return{ids:r,source:String(n.sourceName||n.sourceTrackListName||"")}}catch{return{ids:[],source:""}}}async function En(t){let n=new Array(t.length),o=0,s=async()=>{for(;o<t.length;){let r=o++;try{let a=await x.MediaItem.fromId(t[r]);n[r]=a&&a.contentType==="track"?await St(a):null}catch{n[r]={id:t[r]}}}};return await Promise.all([s(),s(),s(),s()]),n.filter(Boolean)}var qt=[];function N(t){let n=new Date;qt.push(`${n.toTimeString().slice(0,8)}.${String(n.getMilliseconds()).padStart(3,"0")} ${t}`),qt.length>500&&qt.splice(0,qt.length-500)}var Dn=()=>qt.slice(),ut=()=>x.redux.actions,G=()=>x.redux.store.getState().playQueue??{},Ce=()=>{let t=G();return t.elements?.[t.currentIndex??-1]},mn=()=>{let t=G();return t.elements?.[(t.currentIndex??-1)+1]};function gn(t,n,o=()=>!0){return new Promise(s=>{let r=new Set,a=!1,d=u=>{if(!a){a=!0,clearTimeout(i);for(let l of r)try{l()}catch{}s(u)}},i=setTimeout(()=>d(void 0),n);x.redux.intercept(t,r,u=>{try{o(u)&&d(u)}catch{}})})}var Ee=t=>new Promise(n=>setTimeout(n,t)),Bt=!1,ne=0;function q(t,n=!0){Bt=!0,n&&(ne=Date.now());try{return t()}finally{Bt=!1}}var lt=!1,oe=0,Ct=()=>lt||Date.now()<oe,X=new Map,Q=null,dt=null,It=new Map,jt=t=>(t??"").toLowerCase().replace(/\\(.*?\\)|\\[.*?\\]/g,"").replace(/[^a-z0-9\\u00c0-\\u024f]+/g,"");function fn(t,n){if(!t)return!1;let o=Ce();if(Q&&Q.roomUid===t.uid&&Q.elementUid&&o?.uid===Q.elementUid)return!0;let s=n.trackId;if(!s)return!1;let r=s===t.id||It.get(s)===t.id;return r&&(Q={roomUid:t.uid,roomId:t.id,elementUid:o?.uid}),r}function Xt(t,n){return!!t&&!!n&&(t===n.id||It.get(t)===n.id)}var at=0,H=null,Zt=0,No=["playbackControls/PLAY","playbackControls/PAUSE","playbackControls/TOGGLE_PLAYBACK","playbackControls/SEEK","playbackControls/SEEK_BACKWARDS","playbackControls/SEEK_FORWARDS"],Tt=null,Pn=0;function So(t,n){if(Bt||Ct()||t!=="playbackControls/SEEK"&&Date.now()-ne<900)return;let o=ct();o.duration>0&&o.position>o.duration-2500||(Tt={type:t,at:Date.now(),payload:n})}function Co(t,n,o){let s=Tt;if(!s||Date.now()-s.at<700)return;Tt=null;let r=s.type.split("/")[1];if(Pn>s.at-1500)return N(`ignor\\xE9: ${r} (changement de morceau en m\\xEAme temps)`);if(Ct())return N(`ignor\\xE9: ${r} (chargement en cours)`);if(!(r.startsWith("SEEK")?Math.abs(t.position-o)>2e3:t.playing!==n))return N(`ignor\\xE9: ${r} (rien n\'a chang\\xE9)`);at=Date.now(),N(`geste: ${r}${s.payload!==void 0?" "+JSON.stringify(s.payload):""}`)}for(let t of No)try{x.redux.intercept(t,S,n=>{So(t,n)})}catch(n){B.err.withContext("intercept "+t)(n)}var $n=0;for(let t of["playQueue/ADD_NOW","playQueue/MOVE_NEXT","playQueue/MOVE_PREVIOUS","playQueue/MOVE_TO","playQueue/ADD_TRACK_LIST_TO_PLAY_QUEUE"])try{x.redux.intercept(t,S,()=>{!Bt&&!lt&&($n=Date.now())})}catch{}try{x.redux.intercept("playbackControls/MEDIA_PRODUCT_TRANSITION",S,t=>{To(t)})}catch(t){B.err.withContext("intercept transition")(t)}function To(t){let n=t?.mediaProduct?.referenceId,o=t?.mediaProduct?.productId!=null?String(t.mediaProduct.productId):"",s=n?X.get(n):void 0;if(Pn=Date.now(),N(`transition ${o} ${s?"(\\xE0 nous: "+s.roomId+")":"(Tidal)"}${lt?" pendant chargement":""}`),!lt){if(s){Te=Date.now(),o&&o!==s.roomId&&It.set(o,s.roomId);let r=p.room?U():void 0;if(r&&s.roomUid!==r.uid&&p.room?.playing){let a=r.duration||0;(!a||rt()<a-4e3)&&(N(`geste: passage manuel sur ${s.roomId}`),H={at:Date.now(),productId:s.roomId})}Q={roomUid:s.roomUid,roomId:s.roomId,elementUid:n},dt?.elementUid===n&&(dt=null),oe=Date.now()+1500;return}if(!(!p.room||!o)){if(n&&Date.now()-Te<25e3&&Date.now()-$n>4e3){et={ref:n,productId:o,at:Date.now()};return}H={at:Date.now(),productId:o}}}}var Ln={"playQueue/ADD_NEXT":()=>"next","playQueue/ADD_LAST":()=>"last","playQueue/ADD_MEDIA_ITEMS_TO_QUEUE":t=>t?.options?.overwritePlayQueue||t?.options?.fromRemote?null:t?.position==="next"?"next":t?.position==="last"?"last":null},we={key:"",t:0};function Io(t,n){if(Bt||Ct()||!p.room||!c.autoFollow)return;let o=Ln[t]?.(n),s=(n?.mediaItemIds??[]).map(String).slice(0,100);if(!o||!s.length)return;let r=s.join(",");if(!(r===we.key&&Date.now()-we.t<3e3)){if(we={key:r,t:Date.now()},N(`ajout dans Tidal: ${o} ${s.join(",")}`),!$t()){h("Seul l\'h\\xF4te peut ajouter des morceaux dans cette salle.");return}En(s).then(a=>{a.length&&(b({type:o==="next"?"addNext":"add",tracks:a}),h(`${a.length>1?a.length+" morceaux ajout\\xE9s":"Ajout\\xE9"} \\xE0 la salle${o==="next"?", juste apr\\xE8s":""}`,"info"))})}}for(let t of Object.keys(Ln))try{x.redux.intercept(t,S,n=>{Io(t,n)})}catch(n){B.err.withContext("intercept "+t)(n)}var bn=1e4,Ft=new Map,xn="";async function yn(t,n){if(lt)return;lt=!0,xn=t.uid;let o=Date.now();N(`chargement ${t.id} \\xAB ${t.title??"?"} \\xBB (${n})`);try{await An(t.id)||N(`infos du morceau ${t.id} introuvables`);let r=await jn(t.id),a=Tn(r),i=G().repeatMode,u=new Set((G().elements??[]).map(v=>v?.uid)),l=gn("playbackControls/MEDIA_PRODUCT_TRANSITION",bn,v=>{let $=v?.mediaProduct?.referenceId;return!!$&&(X.get($)?.roomUid===t.uid||$===Ce()?.uid)});q(()=>{ut()["playQueue/CLEAR_QUEUE"]();let v=x.redux.RepeatMode?.One;i!==void 0&&i!==v&&ut()["playQueue/SET_REPEAT_MODE"](i),ut()["playQueue/ADD_NEXT"]({context:{type:"UNKNOWN"},mediaItemIds:[a]})});let g=G().elements??[],y=g.findIndex(v=>v&&!u.has(v.uid)&&(String(v.mediaItemId)===String(t.id)||String(v.mediaItemId)===r)),m=g[y]?.uid;m&&X.set(m,{roomUid:t.uid,roomId:t.id}),y>=0&&y!==(G().currentIndex??-1)&&(N(`file pas vid\\xE9e par Tidal, passage sur l\'\\xE9l\\xE9ment ${y}`),q(()=>ut()["playQueue/MOVE_TO"](y))),dt=null;let P=()=>(G().elements??[]).findIndex(v=>v&&X.get(v.uid)?.roomUid===t.uid),k=v=>Promise.race([l,Ee(v).then(()=>{})]),I=await k(1500);if(I||(N("Tidal n\'a pas charg\\xE9 le morceau, relance : lecture"),q(()=>{let v=P();v>=0&&v!==(G().currentIndex??-1)&&ut()["playQueue/MOVE_TO"](v),x.PlayState.play()}),I=await k(2e3)),!I){N("toujours rien, relance : lire maintenant");let v=new Set((G().elements??[]).map($=>$?.uid));q(()=>ut()["playQueue/ADD_NOW"]({context:{type:"UNKNOWN"},mediaItemIds:[a],fromIndex:0,overwritePlayQueue:!0}));for(let $ of G().elements??[])$&&!v.has($.uid)&&(String($.mediaItemId)===String(t.id)||String($.mediaItemId)===r)&&X.set($.uid,{roomUid:t.uid,roomId:t.id});I=await k(bn-3500)}let E=Ce(),z=I?.mediaProduct?.referenceId??E?.uid??m;if(!I){let v=ct();if(!(v.trackId&&(v.trackId===t.id||v.trackId===r||E&&(String(E.mediaItemId)===t.id||String(E.mediaItemId)===r)&&v.trackId)))throw new Error("Tidal n\'a pas charg\\xE9 le morceau (pas de transition)")}z&&X.set(z,{roomUid:t.uid,roomId:t.id});let L=I?.mediaProduct?.productId!=null?String(I.mediaProduct.productId):ct().trackId;L&&L!==t.id&&(It.set(L,t.id),N(`Tidal joue ${L} \\xE0 la place de ${t.id} (m\\xEAme titre)`)),Q={roomUid:t.uid,roomId:t.id,elementUid:z},Te=Date.now(),N(`charg\\xE9 en ${Date.now()-o} ms`);let Y=p.room;if(Y&&U()?.uid===t.uid)if(Y.playing){let v=gn("playbackControls/SET_PLAYBACK_STATE",8e3,xt=>xt==="PLAYING");q(()=>x.PlayState.play()),!await v&&!x.PlayState.playing&&N("lecture pas confirm\\xE9e"),await Mo(!0)}else q(()=>x.PlayState.pause());Ft.delete(t.uid)}catch(s){let r=(Ft.get(t.uid)??0)+1;if(Ft.set(t.uid,r),N(`\\xE9chec du chargement (${r}) : ${s?.message??s}`),r===2){let a=await x.MediaItem.fromId(t.id).catch(()=>{});h(t.upload?`\\xAB ${t.title??"Ce morceau"} \\xBB est un morceau import\\xE9 (Upload) qui n\'est pas accessible avec ton compte. Demande \\xE0 ${t.addedBy??"la personne qui l\'a ajout\\xE9"} de le partager avec toi.`:a?`Tidal n\'arrive pas \\xE0 lancer \\xAB ${t.title??"ce morceau"} \\xBB chez toi.`:`\\xAB ${t.title??"Ce morceau"} \\xBB n\'est pas disponible avec ton compte Tidal.`)}}finally{lt=!1,xn="",oe=Date.now()+1200,ne=Date.now()}}async function Mo(t){for(let n=0;n<3;n++){let o=rt()+(t?c.seekLatencyMs:0);if(o<1200&&n===0)return;q(()=>x.PlayState.seek(Math.max(0,o)/1e3)),await Ee(700);let s=ct().position-rt();if(Math.abs(s)<1500)return;N(`saut ignor\\xE9 par Tidal (\\xE9cart ${(s/1e3).toFixed(1)} s), nouvel essai`)}}var te=new Set;async function An(t){if(te.has(t))return!0;let n=await x.MediaItem.fromId(t).catch(()=>{});return n&&te.add(t),!!n}function zn(){try{return Object.values(Cn.LunaPlugin?.plugins??{}).some(n=>/realmax/i.test(String(n?.name??""))&&(n?.enabled??n?.store?.enabled??n?.store?.installed))}catch{return!1}}var ee=new Map;async function jn(t){if(!zn())return t;let n=ee.get(t);if(n)return n;let o=t;try{let s=await x.MediaItem.fromId(t),r=s?await Promise.race([s.max?.(),Ee(2500).then(()=>{})]):void 0;r?.id!=null&&String(r.id)!==t&&(o=String(r.id),It.set(o,t),te.add(o),N(`meilleure version (RealMax) : ${t} -> ${o}`))}catch{}return ee.set(t,o),o}var Te=0,et=null;async function Eo(t){let n=et;if(n){et=null;try{let s=(await x.MediaItem.fromId(n.productId))?.tidalItem,r=!!s?.title&&!!t.title&&jt(s.title)===jt(t.title),a=jt(s?.artist?.name??s?.artists?.[0]?.name??""),d=!a||!t.artist||jt(t.artist).includes(a)||a.includes(jt(t.artist)),i=(s?.duration??0)*1e3,u=!i||!t.duration||Math.abs(i-t.duration)<3e3;if(r&&d&&u){It.set(n.productId,t.id),X.set(n.ref,{roomUid:t.uid,roomId:t.id}),Q={roomUid:t.uid,roomId:t.id,elementUid:n.ref},oe=Date.now()+1500,N(`RealMax a remplac\\xE9 ${t.id} par sa meilleure version ${n.productId} : on garde la synchro`);return}}catch{}H={at:n.at,productId:n.productId}}}function vn(t){if(!t||Ct()||dt?.roomUid===t.uid)return;if(!te.has(t.id)){An(t.id);return}if(zn()&&!ee.has(t.id)){jn(t.id);return}let n=ee.get(t.id)??t.id,o=mn(),s=o?.uid?X.get(o.uid):void 0;if(s?.roomUid===t.uid||!s&&o&&(String(o.mediaItemId)===t.id||String(o.mediaItemId)===n)){o.uid&&X.set(o.uid,{roomUid:t.uid,roomId:t.id}),dt={roomUid:t.uid,roomId:t.id,elementUid:o.uid};return}q(()=>ut()["playQueue/ADD_NEXT"]({context:{type:"UNKNOWN"},mediaItemIds:[Tn(n)]}),!1);let r=mn();r?.uid&&X.set(r.uid,{roomUid:t.uid,roomId:t.id}),dt={roomUid:t.uid,roomId:t.id,elementUid:r?.uid},N(`prochain pr\\xE9par\\xE9 : ${t.id}`)}var it={},Ot=t=>Date.now()-(it[t]??0),Ie=new Set,Me="",ke=!1,Nt=!1,hn=null,wn="",kn="",Nn=0;function De(){for(let t of Object.keys(it))delete it[t];Ie.clear(),Ft.clear(),at=0,Tt=null,H=null,et=null,Q=null,dt=null,Nt=!0,N("resynchronisation demand\\xE9e"),h("Resynchronisation\\u2026","info")}var Ne=0,Sn="",Se=null;function D(t,n=""){(p.sync!==t||p.syncMsg!==n)&&w({sync:t,syncMsg:n});let o=t+n.replace(/-?[\\d.,]+/g,"#"),s=o!==Me;if(s&&!n.startsWith("\\xC9cart")&&!n.startsWith("Recalage")&&N(`\\xE9tat: ${t} ${n}`),s&&n.startsWith("Recalage")&&N(`\\xE9tat: ${t} ${n}`),Me=o,t+"|"+n===Sn)return;let a=()=>{Se=null,Ne=Date.now(),Sn=p.sync+"|"+p.syncMsg,b({type:"status",status:p.sync,msg:p.syncMsg,follow:!1})};s&&Date.now()-Ne>300?a():Se||(Se=setTimeout(a,Math.max(0,1e3-(Date.now()-Ne))))}async function Ut(t,n,o){if(!(Ot(t)<n)){it[t]=Date.now();try{await o()}catch(s){B.err.withContext(t)(s)}}}async function Un(){if(!ke){ke=!0;try{let t=ct();w({local:t}),t.trackId!==hn&&(hn=t.trackId,Nn=Date.now());let n=p.room;if(!n){Me="",Q=dt=null;return}let o=U();if(lt)return D("syncing","Chargement du morceau\\u2026");if(o&&fn(o,t)&&(!o.title||!o.duration)&&!Ie.has(o.id)){Ie.add(o.id);let k=await x.MediaItem.fromId(o.id);k&&b({type:"trackInfo",...await St(k)})}et&&o?await Eo(o):et&&!o&&(H={at:et.at,productId:et.productId},et=null);let s=st(),r=H&&Date.now()-H.at<8e3?H:null;if(r)if(o&&Xt(r.productId,o))H=null;else if(!s)H=null,Date.now()-Zt>8e3&&(Zt=Date.now(),h("L\'h\\xF4te contr\\xF4le la lecture : ton changement est annul\\xE9."));else if(c.autoFollow){if(Ot("fTrack")>2500){it.fTrack=Date.now();let k=n.queue[n.current+1],I=n.queue[n.current-1];if(Xt(r.productId,k))b({type:"next"});else if(Xt(r.productId,I))b({type:"prev"});else{let E=await x.MediaItem.fromId(r.productId),z=E?await St(E):{id:r.productId},L=ko(r.productId),Y=L.ids.length?await En(L.ids):void 0;b({type:"playNow",track:z,pos:ct().position,playing:x.PlayState.playing,...Y?{rest:Y,source:L.source}:{}})}N(`changement envoy\\xE9 \\xE0 la salle : ${r.productId}`)}return D("synced","Ton changement est envoy\\xE9 \\xE0 la salle")}else H=null;if(!o)return t.playing&&n.queue.length&&!Ct()&&await Ut("idlePause",5e3,()=>q(()=>x.PlayState.pause())),D("synced",n.queue.length?"File termin\\xE9e":"File vide");let a=rt(),d=o.duration||t.duration,i=fn(o,t);if(i?Co(t,n.playing,a):Tt=null,Tt)return;let u=at>ne&&Date.now()-at<6e3,l=s&&i&&c.autoFollow&&u;if(u&&!s&&Date.now()-Zt>8e3&&Date.now()-at<1500&&(Zt=Date.now(),h("L\'h\\xF4te contr\\xF4le la lecture : ton changement est annul\\xE9.")),l)return t.playing!==n.playing&&Ot("fPlay")>1e3?(it.fPlay=Date.now(),b({type:"seek",pos:t.position}),b({type:t.playing?"play":"pause"})):Math.abs(t.position-a)>1500&&Ot("fSeek")>2e3&&(it.fSeek=Date.now(),b({type:"seek",pos:t.position})),at&&Date.now()-at>1500&&t.playing===n.playing&&Math.abs(t.position-a)<2e3&&(at=0),vn(n.queue[n.current+1]),D("synced","Ton changement est envoy\\xE9 \\xE0 la salle");if(!i){let k=n.queue[n.current+1],I=Q&&k&&Q.roomUid===k.uid||Xt(t.trackId,k);if(n.playing&&d>0&&a>d-6e3&&a<d+5e3&&(I||a>d-2500))return D("syncing","Morceau suivant\\u2026");let E=Ft.get(o.uid)??0;return E>=3&&!Nt?D("error","Impossible de lire ce morceau ici \\xB7 \\xAB Me resynchroniser \\xBB pour r\\xE9essayer"):Ot("load")<(E?4e3:1e3)&&!Nt?D("syncing","Changement de morceau\\u2026"):(it.load=Date.now(),Nt=!1,yn(o,E?`nouvel essai ${E+1}`:"la salle a chang\\xE9 de morceau"),D("syncing","Chargement du morceau\\u2026"))}let g=n.waiting;if(g&&g.uid===o.uid)return t.playing?(await Ut("waitPause",800,()=>q(()=>x.PlayState.pause())),D("syncing","D\\xE9part synchronis\\xE9\\u2026")):Math.abs(t.position-a)>350&&t.position>300?(await Ut("waitSeek",1200,()=>q(()=>x.PlayState.seek(Math.max(0,a)/1e3))),D("syncing","D\\xE9part synchronis\\xE9\\u2026")):(wn!==g.uid&&(wn=g.uid,N(`pr\\xEAt pour ${o.id}`),b({type:"ready",uid:g.uid})),D("syncing",`En attente des autres (${g.ready}/${g.total})\\u2026`));if(n.playing&&a<0){if(kn!==o.uid){kn=o.uid;let k=o.uid;N(`d\\xE9part programm\\xE9 dans ${Math.round(-a)} ms`),setTimeout(()=>{U()?.uid===k&&p.room?.playing&&q(()=>x.PlayState.play())},Math.max(0,-a))}return D("syncing","D\\xE9part\\u2026")}if(Nt){Nt=!1,D("syncing","Resynchronisation\\u2026"),yn(o,"resynchronisation");return}if(Ct())return D("syncing","Calage\\u2026");let y=n.playing&&d>0&&a>d-1500;if(n.playing!==t.playing&&!y)return D("syncing",n.playing?"Reprise\\u2026":"Pause\\u2026"),Ut(n.playing?"resume":"pause",1500,()=>q(()=>n.playing?x.PlayState.play():x.PlayState.pause()));vn(n.queue[n.current+1]);let m=t.position-a;if(!n.playing&&t.position<500)return D("synced","En pause");let P=a<8e3?450:Date.now()-Nn<4e3?2e3:900;if(Math.abs(m)>P&&(!d||a<d-2500))return D("syncing",`Recalage (${(m/1e3).toFixed(1)} s)`),Ut("seek",2500,()=>{N(`recalage de ${(m/1e3).toFixed(1)} s`),q(()=>x.PlayState.seek((a+(n.playing?c.seekLatencyMs:0))/1e3))});D("synced",`\\xC9cart ${(m/1e3).toFixed(1)} s`)}finally{ke=!1}}}(0,x.safeInterval)(S,()=>{Un()},400);var qn=()=>{Un()};var On="",C=null,mt=null,Pe=0,pt=0,_t=1/0,Do=0,Fn=0,_=c.lastSnapshot??null,Bn=0;function Po(){let t=p.room;t&&(_={code:t.code,name:t.name,isPublic:t.isPublic,settings:t.settings,queue:t.queue.slice(-300),current:t.current-Math.max(0,t.queue.length-300),ended:t.ended,playing:t.playing,startedAt:t.startedAt,pausedPos:t.pausedPos,history:t.history.slice(-20),savedAt:Date.now()},Date.now()-Bn>5e3&&(Bn=Date.now(),c.lastSnapshot=_))}function $o(t){if(!_||_.code!==t)return;let n=_.playing?xe()-_.startedAt:_.pausedPos,o=_.playing,s=_.queue?.[_.current];return(Date.now()-(_.savedAt??0)>6*36e5||s?.duration&&n>s.duration-1e3)&&(n=0,o=!1),{..._,playing:o,pos:Math.max(0,n)}}var _n=t=>{let n=(t||ot).trim().replace(/\\/+$/,"");return/^wss?:\\/\\//i.test(n)||(n=n.replace(/^https?:\\/\\//i,""),n=(/^(localhost|127\\.|192\\.168\\.|10\\.|172\\.(1[6-9]|2\\d|3[01])\\.)/.test(n)?"ws://":"wss://")+n),n},Lo=t=>t.replace(/^ws/i,"http"),Ao=t=>/^ws:\\/\\/(localhost|127\\.0\\.0\\.1|\\[::1\\])(:|\\/|$)/i.test(t),Kn=()=>!!C;function $e(){try{let t=gt.redux.store.getState().user?.meta;return(t?.profileName||t?.firstName||"").slice(0,24)}catch{return""}}function b(t){mt?.readyState===1&&mt.send(JSON.stringify(t))}async function Mt(){j({loading:!0});try{let n=await(await fetch(Lo(_n(c.serverUrl))+"/rooms",{cache:"no-store"})).json();j({rooms:n.rooms||[],loading:!1,error:""})}catch{j({loading:!1,error:"Serveur injoignable pour l\'instant (il se r\\xE9veille peut-\\xEAtre, r\\xE9essaie dans quelques secondes)."})}}function zo(t,n,o){c.lastCode===t&&c.recent?.[0]?.name===n||(c.lastCode=t,c.lastPassword=o,c.recent=[{code:t,name:n},...(c.recent||[]).filter(s=>s.code!==t)].slice(0,6))}function jo(t){switch(t.type){case"pong":{let n=Date.now(),o=n-t.t;p.rtt=o,o<=_t*1.5+5&&(_t=Math.min(_t,o),w({offset:t.s-(t.t+n)/2}));return}case"welcome":{Pe=0,Fn=Date.now(),C&&(C.action={type:"join",code:t.code,password:C.action.password}),Array.isArray(t.reactions)&&(p.reactionList=t.reactions),w({you:t.you,conn:"online",connMsg:"",chat:t.chat||[],unread:0}),j({pending:"",passwordFor:"",error:""});return}case"state":{_t===1/0&&(p.offset=t.serverNow-Date.now()),t.room?.code&&C&&zo(t.room.code,t.room.name,C.action.password);{let n=t.room,o=n?[n.current,n.queue?.[n.current]?.uid,n.playing,n.startedAt,n.pausedPos,n.waiting?.uid,n.waiting?.ready].join("|"):"";w({room:t.room}),o!==On&&(On=o,qn())}Po(),t.room?.hostId===p.you&&c.discordAutoPost&&c.discordWebhook&&U()&&nn();return}case"radioNeeded":{if(p.room?.hostId!==p.you)return;cn(String(t.seed),t.exclude||[]).then(n=>n.length&&b({type:"add",radio:!0,tracks:n})).catch(n=>{B.err.withContext("radio")(n),h("Mode radio : impossible de trouver des morceaux similaires pour l\'instant.")});return}case"chat":{let n=t.entry;if(w({chat:[...p.chat.slice(-199),n],unread:p.unread+(n.system?0:1)}),n.system&&(n.kind==="join"||n.kind==="leave"||n.kind==="host")&&Date.now()-Fn>1500&&h(n.text,"info"),!n.system&&n.fromId!==p.you){let o=Yt(n.text);rn()?o&&h(`${n.from} t\'a mentionn\\xE9 : ${n.text}`,"info"):an(o?`${n.from} t\'a mentionn\\xE9`:n.from,n.text,Lt(n.fromId||n.from))}return}case"reaction":{let n={id:++Do,emoji:t.emoji,from:t.from,x:10+Math.random()*80,t:Date.now()};w({reactions:[...p.reactions.filter(o=>Date.now()-o.t<3e3),n]});return}case"discordResult":Re(t);return;case"reportSaved":w({reportId:String(t.id||"")}),h(`Rapport envoy\\xE9 \\xB7 code ${t.id}`,"info");return;case"rooms":return j({rooms:t.rooms||[]});case"searchResults":return w({results:t});case"error":if(t.fatal){let n=C?.action.type==="join"?C.action.code:"";C=null,se(),t.code==="needPassword"||t.code==="badPassword"?(w({conn:"off",room:null,connMsg:""}),j({pending:"",passwordFor:n,error:t.code==="badPassword"?t.msg:""})):(t.code==="notFound"&&c.lastCode===n&&(c.lastCode=""),w({conn:"error",connMsg:t.msg,room:null}),j({pending:""}))}else h(t.msg);return}}function Uo(){if(!C)return;let t=C.action.type==="join"?$o(C.action.code):void 0;b({...C.action,name:C.name,...t?{restore:t}:{}}),b({type:"ping",t:Date.now()})}function qo(){if(mt=null,w({room:null}),!C){p.conn!=="error"&&w({conn:"off"});return}let t=Math.min(15e3,1e3*2**Pe++);w({conn:"reconnecting",connMsg:`reconnexion dans ${Math.round(t/1e3)} s`});let n=pt;(0,gt.safeTimeout)(S,()=>n===pt&&C&&Qn(),t)}function se(){pt++;try{mt?.close()}catch{}mt=null}function Qn(){if(!C)return;se();let t=++pt;if(_t=1/0,w({conn:"connecting",connMsg:""}),C.url.startsWith("ws://")&&!Ao(C.url))return C=null,j({pending:""}),w({conn:"error",connMsg:"Le plugin a besoin d\'un serveur s\\xE9curis\\xE9 (wss://), par exemple h\\xE9berg\\xE9 en ligne."});try{mt=new WebSocket(C.url)}catch{return C=null,j({pending:""}),w({conn:"error",connMsg:"Adresse du serveur invalide"})}let n=mt;n.onopen=()=>t===pt&&Uo(),n.onmessage=o=>{if(t===pt)try{jo(JSON.parse(String(o.data)))}catch(s){B.err.withContext("onMessage")(s)}},n.onclose=()=>t===pt&&qo()}function Vn(t,n){c.name=t.trim().slice(0,24),C={url:_n(c.serverUrl),name:c.name||$e()||"Anonyme",action:n},Pe=0,w({chat:[],unread:0,conn:"connecting",connMsg:""}),j({pending:n.type,error:""}),Qn()}var Wn=(t,n,o,s)=>Vn(t,{type:"create",roomName:n.trim(),isPublic:o,password:s}),re=(t,n,o="")=>Vn(t,{type:"join",code:n.trim().toUpperCase(),password:o});function Le(){b({type:"leave"}),_=null,c.lastSnapshot=null,C=null,c.lastCode="",se(),w({conn:"off",connMsg:"",room:null,follow:!1,chat:[]}),j({pending:""}),Mt()}async function Ae(t){let n=!1;try{let o=document.createElement("textarea");o.value=t,o.setAttribute("readonly",""),o.style.cssText="position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;",document.body.appendChild(o),o.focus(),o.select(),n=document.execCommand("copy"),o.remove()}catch{}if(!n)try{await navigator.clipboard.writeText(t),n=!0}catch{}return n}var Oo=()=>{let t=p.room;return t?`\\u{1F3A7} Rejoins-moi sur TidalSync ! Salle \\xAB ${t.name} \\xBB \\u2014 code ${t.code}${t.locked?" (demande-moi le mot de passe)":""}.\nDans Tidal : bouton TidalSync en bas \\xE0 droite (ou Ctrl+Shift+Y) \\u2192 \\xAB Rejoindre avec un code \\xBB.`:""};async function ae(){let t=p.room;t&&(await Ae(Oo())?h("Invitation copi\\xE9e : colle-la sur Discord !","info"):h(`Copie impossible. Code de la salle : ${t.code}`))}(0,gt.safeInterval)(S,()=>b({type:"ping",t:Date.now(),rtt:p.rtt??void 0}),4e3);S.add(()=>{C=null,se()});function Hn(){let t=ct(),n=gt.redux.store.getState().playQueue??{},o=(n.elements??[]).slice(0,12).map((r,a)=>`${a===n.currentIndex?">":""}${r.mediaItemId}${r.context?.type==="UNKNOWN"?"":"/"+r.context?.type}`),s=`v4 \\xB7 Tidal joue ${t.trackId??"rien"} (${t.playing?"lecture":"pause"} ${Math.round(t.position)} ms) \\xB7 file Tidal ${o.join(" ")} \\xB7 suivi auto ${c.autoFollow?"oui":"non"} \\xB7 DJ ${p.follow?"oui":"non"} \\xB7 latence ${c.seekLatencyMs} ms`;b({type:"report",info:s,log:Dn().join(`\n`)}),h("Envoi du rapport\\u2026","info")}var e=K(Wt());var le=t=>{let n=Math.max(0,(t||0)/1e3);return`${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,"0")}`},Fo={synced:"Synchro",syncing:"Synchronisation\\u2026",noTidal:"Tidal non d\\xE9tect\\xE9",connecting:"Connexion\\u2026",idle:"En attente"},M=(...t)=>t.filter(Boolean).join(" "),je=t=>{let[,n]=e.default.useReducer(o=>o+1,0);e.default.useEffect(()=>{let o=setInterval(n,t);return()=>clearInterval(o)},[t])},ie=new Map;function Bo(t){let[n,o]=e.default.useState(t?ie.get(t)??null:null);return e.default.useEffect(()=>{if(!t)return o(null);if(ie.has(t))return o(ie.get(t));let s=new Image;s.crossOrigin="anonymous",s.onload=()=>{try{let r=document.createElement("canvas");r.width=r.height=24;let a=r.getContext("2d");a.drawImage(s,0,0,24,24);let d=a.getImageData(0,0,24,24).data,i={s:-1,r:51,g:255,b:238};for(let g=0;g<d.length;g+=4){let y=d[g],m=d[g+1],P=d[g+2],k=Math.max(y,m,P),I=Math.min(y,m,P),z=(k?(k-I)/k:0)*(k/255)*(k>60?1:.2);z>i.s&&(i={s:z,r:y,g:m,b:P})}let u=Math.max(1,170/Math.max(1,i.r,i.g,i.b)),l=`rgb(${Math.min(255,i.r*u)|0}, ${Math.min(255,i.g*u)|0}, ${Math.min(255,i.b*u)|0})`;ie.set(t,l),o(l)}catch{o(null)}},s.onerror=()=>o(null),s.src=t},[t]),n}var bt=({id:t,name:n,size:o=30})=>e.default.createElement("span",{className:"ts-avatar",style:{width:o,height:o,fontSize:Math.round(o*.4),background:Lt(t||n)},title:n},Ye(n));var Kt=({src:t,size:n=44,playing:o})=>e.default.createElement("div",{className:"ts-th",style:{width:n,height:n,backgroundImage:t?`url("${t}")`:void 0}},!t&&"\\u266A",o&&e.default.createElement("span",{className:"ts-eq"},e.default.createElement("i",null),e.default.createElement("i",null),e.default.createElement("i",null))),O=(t,n=18,o=!1)=>e.default.createElement("svg",{"aria-hidden":"true",width:n,height:n,viewBox:"0 0 24 24",fill:o?"currentColor":"none",stroke:o?"none":"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"},t),A={prev:(t=22)=>O(e.default.createElement("path",{d:"M6 5h2v14H6zM20 5v14L9 12z"}),t,!0),next:(t=22)=>O(e.default.createElement("path",{d:"M16 5h2v14h-2zM4 5v14l11-7z"}),t,!0),play:(t=26)=>O(e.default.createElement("path",{d:"M7 4.5v15l13-7.5z"}),t,!0),pause:(t=26)=>O(e.default.createElement("path",{d:"M6 4h4v16H6zM14 4h4v16h-4z"}),t,!0),gear:(t=18)=>O(e.default.createElement(e.default.Fragment,null,e.default.createElement("circle",{cx:"12",cy:"12",r:"3"}),e.default.createElement("path",{d:"M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"})),t),copy:(t=14)=>O(e.default.createElement(e.default.Fragment,null,e.default.createElement("rect",{x:"9",y:"9",width:"12",height:"12",rx:"2"}),e.default.createElement("path",{d:"M5 15V5a2 2 0 0 1 2-2h10"})),t),grip:(t=14)=>O(e.default.createElement(e.default.Fragment,null,e.default.createElement("circle",{cx:"9",cy:"6",r:"1.6"}),e.default.createElement("circle",{cx:"15",cy:"6",r:"1.6"}),e.default.createElement("circle",{cx:"9",cy:"12",r:"1.6"}),e.default.createElement("circle",{cx:"15",cy:"12",r:"1.6"}),e.default.createElement("circle",{cx:"9",cy:"18",r:"1.6"}),e.default.createElement("circle",{cx:"15",cy:"18",r:"1.6"})),t,!0),check:(t=16)=>O(e.default.createElement("path",{d:"M20 6 9 17l-5-5"}),t),load:(t=16)=>O(e.default.createElement("path",{d:"M21 12a9 9 0 1 1-6.2-8.6"}),t),start:(t=16)=>O(e.default.createElement("path",{d:"M5 3l14 9-14 9V3z"}),t),wait:(t=16)=>O(e.default.createElement(e.default.Fragment,null,e.default.createElement("circle",{cx:"12",cy:"12",r:"10"}),e.default.createElement("path",{d:"M12 6v6l4 2"})),t),warn:(t=16)=>O(e.default.createElement(e.default.Fragment,null,e.default.createElement("path",{d:"M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"}),e.default.createElement("path",{d:"M12 9v4M12 17h.01"})),t),sync:(t=16)=>O(e.default.createElement(e.default.Fragment,null,e.default.createElement("path",{d:"M21 12a9 9 0 0 1-15.5 6.3L3 16"}),e.default.createElement("path",{d:"M3 12a9 9 0 0 1 15.5-6.3L21 8"}),e.default.createElement("path",{d:"M21 3v5h-5M3 21v-5h5"})),t),more:(t=14)=>O(e.default.createElement(e.default.Fragment,null,e.default.createElement("circle",{cx:"5",cy:"12",r:"2"}),e.default.createElement("circle",{cx:"12",cy:"12",r:"2"}),e.default.createElement("circle",{cx:"19",cy:"12",r:"2"})),t,!0)};function _o(t){if(t.conn!=="online")return{kind:t.conn==="connecting"||t.conn==="reconnecting"?"load":"err",label:t.connMsg||(t.conn==="connecting"?"Connexion\\u2026":"Hors ligne")};let n=t.syncMsg||"";if(t.sync==="error"||t.sync==="noTidal")return{kind:"err",label:t.sync==="noTidal"?"Tidal non d\\xE9tect\\xE9":"Lecture impossible"};if(/^En attente des autres/.test(n))return{kind:"wait",label:n.replace("En attente des autres","En attente").replace(/\\((\\d+)\\/(\\d+)\\)\u2026/,"\\xB7 $1/$2 pr\\xEAts")};if(/^D\xE9part/.test(n))return{kind:"start",label:"D\\xE9part\\u2026"};if(t.sync==="synced"){let o=n.match(/^\xC9cart (-?[\\d.]+) s/);return o?{kind:"ok",label:`Synchronis\\xE9 \\xB7 ${Math.abs(Number(o[1])).toFixed(1).replace(".",",")} s`}:{kind:"ok",label:n||"Synchronis\\xE9"}}return{kind:"load",label:n||"Synchronisation\\u2026"}}function Jn(){let t=T(),n=_o(t),o={ok:A.check(15),load:A.load(15),start:A.start(15),wait:A.wait(15),err:A.warn(15)}[n.kind];return e.default.createElement("span",{className:M("ts-syncpill",`ts-sp-${n.kind}`),role:"status",title:t.syncMsg||""},e.default.createElement("span",{className:M("ts-sp-icon",n.kind==="load"&&"ts-spin")},o),n.label)}var J={plus:"\\uFF0B",lock:"\\u{1F512}",globe:"\\u{1F310}",gear:"\\u2699",copy:"\\u29C9",prev:"\\u23EE",next:"\\u23ED",sync:"\\u27F3",shuffle:"\\u2928",crown:"\\u{1F451}"};function de({title:t,onClose:n,children:o}){return e.default.useEffect(()=>{let s=r=>r.key==="Escape"&&n();return window.addEventListener("keydown",s),()=>window.removeEventListener("keydown",s)},[n]),e.default.createElement("div",{className:"ts-modal-bg",onMouseDown:s=>s.target===s.currentTarget&&n()},e.default.createElement("div",{className:"ts-modal"},e.default.createElement("div",{className:"ts-modal-head"},e.default.createElement("h3",null,t),e.default.createElement("button",{className:"ts-icon",onClick:n},"\\u2715")),o))}function ft({value:t,options:n,onChange:o}){return e.default.createElement("div",{className:"ts-seg"},n.map(([s,r])=>e.default.createElement("button",{key:s,className:M(s===t&&"ts-on"),onClick:()=>o(s)},r)))}function Ko(){let t=T(),n=t.lobby,[o,s]=e.default.useState(c.name||$e()),[r,a]=e.default.useState(""),[d,i]=e.default.useState(!0),[u,l]=e.default.useState(""),[g,y]=e.default.useState(""),[m,P]=e.default.useState(""),[k,I]=e.default.useState(c.serverUrl||ot),[E,z]=e.default.useState(""),[L,Y]=e.default.useState(c.recent||[]),v=f=>{let nt=f?L.filter(ce=>ce.code!==f):[];c.recent=nt,(!f||c.lastCode===f)&&(c.lastCode="",c.lastPassword=""),Y(nt)};e.default.useEffect(()=>{Mt();let f=setInterval(Mt,6e3);return()=>clearInterval(f)},[]);let $=!!n.pending||t.conn==="connecting",xt=()=>o.trim()?(z(""),!1):(z("Choisis un pseudo."),!0),R=()=>!xt()&&Wn(o,r||`Salle de ${o.trim()}`,d,u),yt=(f,nt="")=>!xt()&&f.trim()&&re(o,f,nt),oo=()=>{c.serverUrl=k.trim()||ot,Mt()};return e.default.createElement("div",{className:"ts-lobby"},e.default.createElement("div",{className:"ts-hero-title"},e.default.createElement("div",{className:"ts-logo-big"},"Tidal",e.default.createElement("span",null,"Sync")),e.default.createElement("p",null,"\\xC9coutez la m\\xEAme musique, au m\\xEAme moment. Chacun avec son Tidal.")),e.default.createElement("div",{className:"ts-namebar"},e.default.createElement(bt,{id:o,name:o||"?",size:40}),e.default.createElement("div",{style:{flex:1}},e.default.createElement("label",null,"Ton pseudo"),e.default.createElement("input",{value:o,onChange:f=>s(f.target.value),maxLength:24,placeholder:"Comment les autres te voient"}))),e.default.createElement("div",{className:"ts-lobby-grid"},e.default.createElement("div",{className:"ts-card ts-action"},e.default.createElement("div",{className:"ts-action-icon"},J.plus),e.default.createElement("h2",null,"Cr\\xE9er une salle"),e.default.createElement("input",{value:r,onChange:f=>a(f.target.value),maxLength:40,placeholder:`Salle de ${o.trim()||"\\u2026"}`}),e.default.createElement(ft,{value:d?"pub":"priv",options:[["pub",`${J.globe} Publique`],["priv",`${J.lock} Priv\\xE9e`]],onChange:f=>i(f==="pub")}),e.default.createElement("div",{className:"ts-hint"},d?"Visible dans la liste ci-dessous.":"Invisible : on la rejoint seulement avec le code."),e.default.createElement("input",{type:"password",value:u,onChange:f=>l(f.target.value),maxLength:64,placeholder:"Mot de passe (facultatif)"}),e.default.createElement("button",{className:"ts-primary ts-block",onClick:R,disabled:$},n.pending==="create"?"Cr\\xE9ation\\u2026":"Cr\\xE9er et obtenir le code")),e.default.createElement("div",{className:"ts-card ts-action"},e.default.createElement("div",{className:"ts-action-icon"},"#"),e.default.createElement("h2",null,"Rejoindre avec un code"),e.default.createElement("input",{className:"ts-code-input",value:g,onChange:f=>y(f.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,8)),onKeyDown:f=>f.key==="Enter"&&yt(g),placeholder:"K7P2",spellCheck:!1}),e.default.createElement("div",{className:"ts-hint"},"Le code \\xE0 4 caract\\xE8res que ton ami t\'a envoy\\xE9."),e.default.createElement("button",{className:"ts-primary ts-block",onClick:()=>yt(g),disabled:$||g.length<3},n.pending==="join"?"Connexion\\u2026":"Rejoindre"),!!L.length&&e.default.createElement("div",{className:"ts-recent"},e.default.createElement("span",{className:"ts-hint"},"R\\xE9centes :"),L.map(f=>e.default.createElement("span",{key:f.code,className:"ts-chip-wrap"},e.default.createElement("button",{className:"ts-chip",onClick:()=>yt(f.code,f.code===c.lastCode?c.lastPassword:""),title:`Rejoindre ${f.name} (${f.code})`},f.name," ",e.default.createElement("b",null,f.code)),e.default.createElement("button",{className:"ts-chip-x",onClick:()=>v(f.code),title:"Retirer de la liste"},"\\u2715"))),L.length>1&&e.default.createElement("button",{className:"ts-link",onClick:()=>v()},"Tout effacer")))),(E||t.conn==="error")&&e.default.createElement("div",{className:"ts-banner ts-bad"},E||t.connMsg),t.conn==="connecting"&&e.default.createElement("div",{className:"ts-banner ts-warn"},"Connexion au serveur\\u2026 (jusqu\'\\xE0 une minute s\'il se r\\xE9veille)"),e.default.createElement("div",{className:"ts-card"},e.default.createElement("div",{className:"ts-row",style:{marginBottom:10}},e.default.createElement("h2",{style:{margin:0,flex:1}},"Salles ouvertes"),e.default.createElement("button",{className:"ts-icon",onClick:Mt,title:"Actualiser"},e.default.createElement("span",{className:M(n.loading&&"ts-spin")},J.sync))),n.error&&e.default.createElement("div",{className:"ts-hint ts-warn-text"},n.error),!n.error&&!n.rooms.length&&e.default.createElement("div",{className:"ts-empty"},"Aucune salle publique pour l\'instant. Cr\\xE9e la premi\\xE8re !"),e.default.createElement("div",{className:"ts-roomlist"},n.rooms.map(f=>e.default.createElement("div",{className:"ts-roomrow",key:f.code,onClick:()=>yt(f.code)},e.default.createElement(Kt,{src:f.nowPlaying?.cover,size:48,playing:f.playing}),e.default.createElement("div",{className:"ts-meta"},e.default.createElement("div",{className:"ts-t1"},f.name," ",f.locked&&e.default.createElement("span",{title:"Mot de passe"},J.lock)),e.default.createElement("div",{className:"ts-t2"},f.nowPlaying?.title?`${f.playing?"\\u25B6":"\\u275A\\u275A"} ${f.nowPlaying.title}${f.nowPlaying.artist?" \\u2014 "+f.nowPlaying.artist:""}`:"En attente de musique")),e.default.createElement("div",{className:"ts-stack",title:f.names.join(", ")},f.names.slice(0,4).map((nt,ce)=>e.default.createElement(bt,{key:nt+ce,id:nt,name:nt,size:24})),e.default.createElement("span",{className:"ts-count"},f.members)),e.default.createElement("button",{className:"ts-ghost"},"Rejoindre"))))),e.default.createElement("details",{className:"ts-advanced"},e.default.createElement("summary",null,"Avanc\\xE9"),e.default.createElement("label",null,"Serveur"),e.default.createElement("div",{className:"ts-row"},e.default.createElement("input",{value:k,onChange:f=>I(f.target.value),placeholder:ot}),e.default.createElement("button",{onClick:oo},"Utiliser"))),n.passwordFor&&e.default.createElement(de,{title:`Salle ${n.passwordFor} : mot de passe`,onClose:()=>j({passwordFor:"",error:""})},e.default.createElement("input",{type:"password",autoFocus:!0,value:m,onChange:f=>P(f.target.value),onKeyDown:f=>f.key==="Enter"&&yt(n.passwordFor,m),placeholder:"Mot de passe"}),n.error&&e.default.createElement("div",{className:"ts-hint ts-bad-text"},n.error),e.default.createElement("button",{className:"ts-primary ts-block",style:{marginTop:12},onClick:()=>yt(n.passwordFor,m)},"Entrer")))}function Qo({dur:t}){je(250);let n=Math.max(0,Math.min(rt(),t||1/0)),o=st(),s=t?n/t*100:0;return e.default.createElement("div",{className:"ts-progress"},e.default.createElement("div",{className:M("ts-bar",!o&&"ts-locked"),role:"slider","aria-label":"Position dans le morceau","aria-valuemin":0,"aria-valuemax":Math.round(t/1e3),"aria-valuenow":Math.round(n/1e3),onClick:r=>{if(!o||!t)return;let a=r.currentTarget.getBoundingClientRect();b({type:"seek",pos:(r.clientX-a.left)/a.width*t})}},e.default.createElement("div",{className:"ts-barfill",style:{width:`${s}%`}}),t>0&&e.default.createElement("div",{className:"ts-barknob",style:{left:`${s}%`}})),e.default.createElement("div",{className:"ts-times"},e.default.createElement("span",null,le(n)),e.default.createElement("span",null,t?`-${le(t-n)}`:"")))}function Vo(){let t=T();je(500);let n=t.reactions.filter(o=>Date.now()-o.t<2600);return e.default.createElement("div",{className:"ts-react-layer"},n.map(o=>e.default.createElement("span",{key:o.id,className:"ts-float",style:{left:`${o.x}%`}},e.default.createElement("span",{className:"ts-float-emoji"},o.emoji),e.default.createElement("span",{className:"ts-float-name"},o.from))))}var ze=new Set;function Wo({trackId:t}){let[n,o]=e.default.useState(ze.has(t)),[s,r]=e.default.useState(!1);return e.default.useEffect(()=>o(ze.has(t)),[t]),e.default.createElement("button",{className:M("ts-like",n&&"ts-liked"),disabled:s||n,title:n?"Dans tes favoris Tidal":"Coup de c\\u0153ur : ajouter \\xE0 tes favoris Tidal",onClick:async()=>{r(!0);try{await un(t),ze.add(t),o(!0),h("Ajout\\xE9 \\xE0 tes favoris Tidal \\u2764","info")}catch{h("Impossible d\'ajouter aux favoris pour l\'instant.")}r(!1)}},n?"\\u2665":"\\u2661")}function Ho(){let t=T(),n=t.room,o=U(),s=st(),r=o?.duration||(t.local?.trackId===o?.id?t.local?.duration:0)||0;return e.default.createElement("div",{className:"ts-np"},e.default.createElement("div",{className:"ts-np-top"},e.default.createElement("div",{className:"ts-np-cover-wrap"},e.default.createElement("div",{className:"ts-np-cover",role:"img","aria-label":o?.title?`Pochette de ${o.title}`:"Pochette",style:{backgroundImage:o?.cover?`url("${o.cover}")`:void 0}},!o?.cover&&e.default.createElement("span",null,"\\u266A")),e.default.createElement(Vo,null)),e.default.createElement("div",{className:"ts-np-right"},e.default.createElement("div",{className:"ts-np-label"},n.playing&&o&&e.default.createElement("span",{className:"ts-np-eq","aria-hidden":"true"},e.default.createElement("i",null),e.default.createElement("i",null),e.default.createElement("i",null)),n.playing?"En lecture":o?"En pause":"",o?.upload&&e.default.createElement("span",{className:"ts-tag ts-tag-upload"},"upload")),e.default.createElement("div",{className:"ts-np-title"},o?o.title||`Morceau ${o.id}`:n.ended?"File termin\\xE9e":"Rien en cours"),e.default.createElement("div",{className:"ts-np-artist"},o?o.artist||"":"Clic droit sur un titre dans Tidal \\u2192 \\xAB TidalSync : ajouter \\xBB"),o&&e.default.createElement("div",{className:"ts-np-by"},o.addedBy&&e.default.createElement(e.default.Fragment,null,e.default.createElement(bt,{id:o.addedById,name:o.addedBy,size:24})," ajout\\xE9 par ",e.default.createElement("b",null,o.addedBy)),e.default.createElement(Wo,{trackId:o.id})))),e.default.createElement(Qo,{dur:r}),e.default.createElement("div",{className:"ts-controls"},e.default.createElement("button",{className:"ts-ctl",disabled:!s,onClick:()=>b({type:"prev"}),"aria-label":"Pr\\xE9c\\xE9dent",title:"Pr\\xE9c\\xE9dent"},A.prev()),e.default.createElement("button",{className:"ts-big",disabled:!s,onClick:()=>b({type:n.playing?"pause":"play"}),"aria-label":n.playing?"Pause":"Lecture",title:"Lecture / pause"},n.playing?A.pause():A.play()),e.default.createElement("button",{className:"ts-ctl",disabled:!s,onClick:()=>b({type:"next"}),"aria-label":"Suivant",title:"Suivant"},A.next()),e.default.createElement("span",{className:"ts-ctl-sep"}),e.default.createElement("button",{className:"ts-ghost ts-pillbtn",disabled:!o,onClick:()=>b({type:"voteSkip"})},"Voter pour passer \\xB7 ",n.skipVotes,"/",n.skipNeeded),e.default.createElement("button",{className:"ts-ghost ts-pillbtn",onClick:De,title:"Relance le morceau de la salle et se recale"},A.sync(15)," Me resynchroniser")),e.default.createElement("div",{className:"ts-reactbar","aria-label":"R\\xE9actions"},t.reactionList.map(a=>e.default.createElement("button",{key:a,className:"ts-react-btn","aria-label":`R\\xE9agir ${a}`,onClick:()=>b({type:"react",emoji:a})},a))))}function Jo(){let t=T(),[n,o]=e.default.useState(""),s=()=>{let r=n.trim();r&&(/tidal\\.com|^(track|album|playlist|mix)\\/|^\\d+$/i.test(r)?(In(r),o("")):b({type:"search",q:r}))};return $t()?e.default.createElement("div",{className:"ts-addbar"},e.default.createElement("input",{value:n,onChange:r=>o(r.target.value),onKeyDown:r=>r.key==="Enter"&&s(),placeholder:"Coller un lien Tidal (morceau, album, playlist)\\u2026"}),e.default.createElement("button",{className:"ts-primary",onClick:s},"Ajouter"),e.default.createElement("button",{onClick:()=>Mn(),disabled:!t.local?.trackId,title:"Ajouter le morceau que tu \\xE9coutes dans Tidal"},"+ Ce que j\'\\xE9coute")):e.default.createElement("div",{className:"ts-addbar ts-hint"},"Seul l\'h\\xF4te ajoute des morceaux dans cette salle.")}var Yn=e.default.createContext({drag:null,start:()=>{}});function Yo(){let[t,n]=e.default.useState(null),o=e.default.useRef(null);o.current=t;let s=e.default.useCallback((r,a,d)=>{if(r.button!==0)return;r.preventDefault(),r.stopPropagation(),n({uid:a,from:d,target:d,after:!1,y:r.clientY}),document.body.classList.add("ts-dragging");let i=l=>{let g=document.elementFromPoint(l.clientX,l.clientY)?.closest("[data-qi]"),y=o.current;if(!y)return;if(!g)return n({...y,y:l.clientY});let m=g.getBoundingClientRect();n({...y,target:Number(g.dataset.qi),after:l.clientY>m.top+m.height/2,y:l.clientY})},u=()=>{window.removeEventListener("pointermove",i,!0),window.removeEventListener("pointerup",u,!0),window.removeEventListener("pointercancel",u,!0),document.body.classList.remove("ts-dragging");let l=o.current;if(n(null),!l||l.target===l.from)return;let g=p.room;if(!g)return;let y=l.after?l.from<l.target?l.target:l.target+1:l.from<l.target?l.target-1:l.target;y=Math.max(g.current+1,Math.min(g.queue.length-1,y)),y!==l.from&&b({type:"move",uid:l.uid,to:y})};window.addEventListener("pointermove",i,!0),window.addEventListener("pointerup",u,!0),window.addEventListener("pointercancel",u,!0)},[]);return{drag:t,start:s}}function Go({q:t,i:n}){let o=T(),s=o.room,r=st(),a=n===s.current&&!s.ended,d=t.addedById===o.you,{drag:i,start:u}=e.default.useContext(Yn),l=i?.uid===t.uid,g=i&&!l&&i.target===n&&n>s.current?i.after?"ts-drop-after":"ts-drop-before":"";return e.default.createElement("div",{className:M("ts-track",a&&"ts-current",l&&"ts-dragsrc",g),"data-qi":n>s.current?n:void 0,onDoubleClick:()=>r&&b({type:"playIndex",uid:t.uid})},r&&!a&&e.default.createElement("button",{className:"ts-grip","aria-label":`D\\xE9placer ${t.title||"ce morceau"}`,title:"Glisser pour d\\xE9placer",onPointerDown:y=>u(y,t.uid,n),onClick:y=>y.preventDefault()},A.grip()),e.default.createElement(Kt,{src:t.cover,size:44,playing:a&&s.playing}),e.default.createElement("div",{className:"ts-meta"},e.default.createElement("div",{className:"ts-t1"},t.title||`Morceau ${t.id}`," ",t.upload&&e.default.createElement("span",{className:"ts-tag ts-tag-upload",title:"Morceau import\\xE9 avec Tidal Upload"},"upload")," ",t.pinned&&s.settings.queueMode==="fair"&&e.default.createElement("span",{className:"ts-tag"},"juste apr\\xE8s")),e.default.createElement("div",{className:"ts-t2"},t.artist||"\\u2026")),!a&&e.default.createElement("button",{className:M("ts-vote",t.votes?.includes(o.you??"")&&"ts-voted"),onClick:()=>b({type:"vote",uid:t.uid}),title:"Voter pour faire remonter ce morceau"},"\\u25B2",t.votes?.length?e.default.createElement("span",null,t.votes.length):null),t.addedById==="radio"?e.default.createElement("span",{className:"ts-radio-dot",title:"Ajout\\xE9 par la radio"},"\\u{1F4FB}"):e.default.createElement(bt,{id:t.addedById,name:t.addedBy,size:20}),e.default.createElement("span",{className:"ts-dur"},t.duration?le(t.duration):""),e.default.createElement("div",{className:"ts-acts"},r&&!a&&e.default.createElement("button",{className:"ts-icon",title:"Lire maintenant",onClick:()=>b({type:"playIndex",uid:t.uid})},"\\u25B6"),(r||d&&n>s.current)&&!a&&e.default.createElement("button",{className:"ts-icon",title:"Retirer",onClick:()=>b({type:"remove",uid:t.uid})},"\\u2715")))}function Xo({onClose:t}){let o=T().room,s=[...new Set([...o.history.map(g=>g.id),...o.queue.map(g=>g.id)])],r=new Date().toLocaleDateString("fr-FR",{day:"numeric",month:"long"}),[a,d]=e.default.useState(`${o.name} \\xB7 ${r}`),[i,u]=e.default.useState(!1),l=async()=>{u(!0);try{await pn(a.trim()||o.name,s,`Session TidalSync \\xAB ${o.name} \\xBB avec ${o.members.map(g=>g.name).join(", ")}`),h(`Playlist \\xAB ${a} \\xBB cr\\xE9\\xE9e dans ta collection Tidal (${s.length} morceaux)`,"info"),t()}catch{h("Impossible de cr\\xE9er la playlist pour l\'instant."),u(!1)}};return e.default.createElement(de,{title:"Sauvegarder en playlist",onClose:t},e.default.createElement("div",{className:"ts-hint",style:{marginTop:0}},"Cr\\xE9e une playlist dans ta collection Tidal avec les ",s.length," morceaux de la session (d\\xE9j\\xE0 jou\\xE9s, en cours et \\xE0 suivre)."),e.default.createElement("label",null,"Nom de la playlist"),e.default.createElement("input",{value:a,onChange:g=>d(g.target.value),maxLength:80,autoFocus:!0}),e.default.createElement("button",{className:"ts-primary ts-block",style:{marginTop:16},disabled:i||!s.length,onClick:l},i?"Cr\\xE9ation\\u2026":"Cr\\xE9er la playlist"))}function Zo({q:t}){let n=T();je(500);let o=t.duration||0,s=Math.max(0,Math.min(rt(),o||1/0));return e.default.createElement("div",{className:"ts-nowcard"},e.default.createElement("div",{className:"ts-row",style:{gap:12}},e.default.createElement(Kt,{src:t.cover,size:52,playing:n.room.playing}),e.default.createElement("div",{className:"ts-meta"},e.default.createElement("div",{className:"ts-t1 ts-nowcard-title"},t.title||`Morceau ${t.id}`),e.default.createElement("div",{className:"ts-t2"},t.artist||"\\u2026")),e.default.createElement("span",{className:"ts-dur"},o?le(o):"")),e.default.createElement("div",{className:"ts-minibar"},e.default.createElement("div",{style:{width:o?`${s/o*100}%`:0}})))}function Ro(){let t=T(),n=t.room,o=st(),[s,r]=e.default.useState(!1),a=n.queue.map((l,g)=>({q:l,i:g})).filter(({i:l})=>n.ended?l<=n.current:l<n.current),d=!n.ended&&n.current>=0&&n.queue[n.current]?[{q:n.queue[n.current],i:n.current}]:[],i=n.queue.map((l,g)=>({q:l,i:g})).filter(({i:l})=>l>n.current),u=Yo();return e.default.createElement(Yn.Provider,{value:u},e.default.createElement("div",{className:"ts-tabbody"},e.default.createElement("div",{className:"ts-row ts-qhead"},e.default.createElement("span",{className:M("ts-badge",n.settings.queueMode==="fair"&&"ts-badge-on"),title:"R\\xE9glable par l\'h\\xF4te"},n.settings.queueMode==="fair"?"Chacun son tour":"File normale"),n.settings.radio&&e.default.createElement("span",{className:"ts-badge ts-badge-on",title:"Quand la file est vide, des morceaux similaires sont ajout\\xE9s"},"\\u{1F4FB} Radio"),e.default.createElement("div",{style:{flex:1}}),e.default.createElement("button",{className:"ts-icon",disabled:!n.queue.length&&!n.history.length,onClick:()=>r(!0),title:"Sauvegarder la session en playlist Tidal"},"\\u{1F4BE}"),e.default.createElement("button",{className:"ts-icon",disabled:!o||i.length<2,onClick:()=>b({type:"shuffle"}),title:"M\\xE9langer la suite"},J.shuffle),e.default.createElement("button",{className:"ts-icon",disabled:!o||!i.length,onClick:async()=>await At({title:"Vider la file ?",message:`Les ${i.length} morceaux \\xE0 suivre seront retir\\xE9s. Le morceau en cours continue.`,ok:"Vider",danger:!0,icon:"\\u{1F5D1}"})&&b({type:"clear"}),title:"Vider la suite"},"\\u{1F5D1}")),t.results&&e.default.createElement("div",{className:"ts-results"},e.default.createElement("div",{className:"ts-row"},e.default.createElement("span",{className:"ts-section",style:{flex:1}},"R\\xE9sultats"),e.default.createElement("button",{className:"ts-icon",onClick:()=>w({results:null})},"\\u2715")),t.results.error&&e.default.createElement("div",{className:"ts-hint ts-warn-text"},t.results.error),t.results.results?.map(l=>e.default.createElement("div",{className:"ts-track",key:l.id},e.default.createElement(Kt,{src:l.cover,size:34}),e.default.createElement("div",{className:"ts-meta"},e.default.createElement("div",{className:"ts-t1"},l.title),e.default.createElement("div",{className:"ts-t2"},l.artist)),e.default.createElement("button",{className:"ts-icon",onClick:()=>b({type:"add",tracks:[l]})},J.plus)))),e.default.createElement("div",{className:"ts-scroll"},d.map(({q:l})=>e.default.createElement(Zo,{key:l.uid,q:l})),e.default.createElement("div",{className:"ts-section ts-section-row"},e.default.createElement("span",null,"\\xC0 suivre",i.length?` \\xB7 ${i.length}`:""),o&&i.length>1&&e.default.createElement("span",{className:"ts-section-hint"},"glisse pour r\\xE9ordonner")),i.length?i.map(({q:l,i:g})=>e.default.createElement(Go,{key:l.uid,q:l,i:g})):e.default.createElement("div",{className:"ts-empty"},"Rien \\xE0 suivre. Clic droit sur un morceau dans Tidal \\u2192 \\xAB TidalSync : ajouter \\xBB."),a.length>0&&e.default.createElement("details",{className:"ts-played-block"},e.default.createElement("summary",{className:"ts-section"},"D\\xE9j\\xE0 jou\\xE9s \\xB7 ",a.length),a.slice().reverse().map(({q:l})=>e.default.createElement("div",{key:l.uid,className:"ts-track ts-played"},e.default.createElement(Kt,{src:l.cover,size:34}),e.default.createElement("div",{className:"ts-meta"},e.default.createElement("div",{className:"ts-t1"},l.title||`Morceau ${l.id}`),e.default.createElement("div",{className:"ts-t2"},l.artist)),$t()&&e.default.createElement("button",{className:"ts-icon",title:"Remettre dans la file",onClick:()=>b({type:"add",tracks:[l]})},J.plus),o&&e.default.createElement("button",{className:"ts-icon",title:"Rejouer maintenant",onClick:()=>b({type:"playIndex",uid:l.uid})},"\\u25B6"))))),s&&e.default.createElement(Xo,{onClose:()=>r(!1)})))}function ts({text:t}){let o=(T().room?.members??[]).map(a=>a.name).sort((a,d)=>d.length-a.length);if(!o.length)return e.default.createElement(e.default.Fragment,null,t);let s=o.map(a=>a.replace(/[.*+?^${}()|[\\]\\\\]/g,"\\\\$&")).join("|"),r=t.split(new RegExp(`(@(?:${s}))(?![\\\\w-])`,"gi"));return e.default.createElement(e.default.Fragment,null,r.map((a,d)=>d%2?e.default.createElement("span",{key:d,className:"ts-mention"},a):e.default.createElement(e.default.Fragment,{key:d},a)))}function es(){let t=T(),[n,o]=e.default.useState(""),[s,r]=e.default.useState(0),a=e.default.useRef(null),d=e.default.useRef(null);e.default.useEffect(()=>{a.current&&(a.current.scrollTop=1e9)},[t.chat.length]);let i=/(^|\\s)@([^\\s@]*)$/.exec(n),u=i?(t.room?.members??[]).filter(m=>m.id!==t.you&&m.name.toLowerCase().startsWith(i[2].toLowerCase())).slice(0,5):[],l=m=>{o(n.replace(/@([^\\s@]*)$/,`@${m} `)),r(0),d.current?.focus()},g=()=>{n.trim()&&b({type:"chat",text:n.trim(),...t.replyTo?{replyTo:{cid:t.replyTo.cid}}:{}}),o(""),w({replyTo:null})},y=m=>{if(u.length&&(m.key==="Tab"||m.key==="Enter"&&i&&i[2]!==u[s]?.name))return m.preventDefault(),l(u[Math.min(s,u.length-1)].name);if(u.length&&m.key==="ArrowDown")return r((s+1)%u.length);if(u.length&&m.key==="ArrowUp")return r((s-1+u.length)%u.length);if(m.key==="Escape"&&t.replyTo)return w({replyTo:null});m.key==="Enter"&&g()};return e.default.createElement("div",{className:"ts-tabbody"},e.default.createElement("div",{className:"ts-scroll ts-chat",ref:a},!t.chat.length&&e.default.createElement("div",{className:"ts-empty"},"Dites bonjour \\u{1F44B} \\xB7 Tape @ pour mentionner quelqu\'un"),t.chat.map((m,P)=>m.system?e.default.createElement("div",{key:P,className:"ts-sys"},m.text):e.default.createElement("div",{key:P,className:M("ts-msg",m.fromId===t.you&&"ts-mine",m.fromId!==t.you&&Yt(m.text)&&"ts-msg-mention")},e.default.createElement(bt,{id:m.fromId,name:m.from,size:26}),e.default.createElement("div",{className:"ts-bubble"},m.replyTo&&e.default.createElement("div",{className:"ts-quote"},e.default.createElement("b",null,m.replyTo.from)," ",m.replyTo.text),e.default.createElement("div",{className:"ts-msg-head"},e.default.createElement("b",{style:{color:Lt(m.fromId||m.from)}},m.from),e.default.createElement("span",null,new Date(m.t).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}))),e.default.createElement("div",{className:"ts-msg-text"},e.default.createElement(ts,{text:m.text}))),m.cid!=null&&e.default.createElement("button",{className:"ts-icon ts-reply-btn",title:"R\\xE9pondre",onClick:()=>{w({replyTo:{cid:m.cid,from:m.from??"",text:m.text}}),d.current?.focus()}},"\\u21A9")))),t.replyTo&&e.default.createElement("div",{className:"ts-replybar"},e.default.createElement("span",null,"\\u21A9 R\\xE9ponse \\xE0 ",e.default.createElement("b",null,t.replyTo.from)," : ",t.replyTo.text.slice(0,80)),e.default.createElement("button",{className:"ts-icon",onClick:()=>w({replyTo:null})},"\\u2715")),e.default.createElement("div",{className:"ts-chat-input"},u.length>0&&e.default.createElement("div",{className:"ts-suggest"},u.map((m,P)=>e.default.createElement("button",{key:m.id,className:M(P===s&&"ts-on"),onMouseDown:k=>(k.preventDefault(),l(m.name))},e.default.createElement(bt,{id:m.id,name:m.name,size:20})," ",m.name))),e.default.createElement("div",{className:"ts-row"},e.default.createElement("input",{ref:d,value:n,onChange:m=>(o(m.target.value),r(0)),onKeyDown:y,maxLength:500,placeholder:"Message\\u2026 (@ pour mentionner)"}),e.default.createElement("button",{className:"ts-primary",onClick:g},"Envoyer"))))}var ns=t=>t==null?"":t<120?"ts-good":t<300?"ts-mid":"ts-badl",os=t=>t==="synced"?"ts-ring-ok":t==="error"||t==="noTidal"?"ts-ring-err":t==="idle"?"ts-ring-idle":"ts-ring-load",ss=t=>{if(t.status==="synced"){let n=(t.statusMsg||"").match(/^\xC9cart (-?[\\d.]+) s/);return n?`Cal\\xE9 \\xB7 ${Math.abs(Number(n[1])).toFixed(1).replace(".",",")} s`:t.statusMsg||"Cal\\xE9"}return t.statusMsg||Fo[t.status]||"\\u2026"};function rs({m:t}){let n=T(),o=n.room,s=ht(),r=t.id===n.you,a=r?n.rtt:t.rtt,d=os(t.status);return e.default.createElement("div",{className:"ts-member"},e.default.createElement("div",{className:M("ts-ring",d)},e.default.createElement(bt,{id:t.id,name:t.name,size:40})),e.default.createElement("div",{className:"ts-meta"},e.default.createElement("div",{className:"ts-t1 ts-member-name"},t.name,t.id===o.hostId&&e.default.createElement("span",{className:"ts-hostbadge"},"H\\xF4te"),r&&e.default.createElement("span",{className:"ts-muted"}," (toi)")),e.default.createElement("div",{className:M("ts-t2","ts-member-state",d),title:t.statusMsg},ss(t))),e.default.createElement("div",{className:"ts-member-side"},a!=null&&e.default.createElement("span",{className:M("ts-latency",ns(a)),title:"Latence avec le serveur"},a," ms"),s&&!r&&e.default.createElement("div",{className:"ts-row",style:{gap:2}},e.default.createElement("button",{className:"ts-icon","aria-label":`Donner le r\\xF4le d\'h\\xF4te \\xE0 ${t.name}`,title:"Donner le r\\xF4le d\'h\\xF4te",onClick:async()=>await At({title:`Donner le r\\xF4le d\'h\\xF4te \\xE0 ${t.name} ?`,message:"Il pourra changer les r\\xE9glages de la salle et retirer des membres. Tu ne seras plus l\'h\\xF4te.",ok:"Donner",icon:"\\u{1F451}"})&&b({type:"giveHost",id:t.id})},J.crown),e.default.createElement("button",{className:"ts-icon","aria-label":`Retirer ${t.name}`,title:"Retirer de la salle",onClick:async()=>await At({title:`Retirer ${t.name} ?`,message:"Il sera d\\xE9connect\\xE9 de la salle. Il pourra revenir s\'il a le code.",ok:"Retirer",danger:!0,icon:"\\u{1F6AA}"})&&b({type:"kick",id:t.id})},"\\u2715"))))}function as({openSettings:t}){let o=T().room;return e.default.createElement("div",{className:"ts-tabbody"},e.default.createElement("div",{className:"ts-scroll"},e.default.createElement("div",{className:"ts-section"},"En train d\'\\xE9couter"),e.default.createElement("div",{className:"ts-memberlist"},o.members.map(s=>e.default.createElement(rs,{key:s.id,m:s}))),e.default.createElement("div",{className:"ts-invitecard"},e.default.createElement("div",{className:"ts-meta"},e.default.createElement("div",{className:"ts-t1"},"Invite tes amis"),e.default.createElement("div",{className:"ts-t2"},"Code ",e.default.createElement("b",{className:"ts-mono"},o.code)," ou lien direct")),e.default.createElement("button",{className:"ts-primary",onClick:ae},"Copier le lien"))),e.default.createElement("button",{className:"ts-sidefoot",onClick:t},A.gear(15)," Suivi auto, latence et rapport de bug : menu \\u2699"))}function is(){let[t,n]=e.default.useState(c.uiScale||100),o=s=>{Pt(s),n(c.uiScale)};return e.default.createElement("div",{className:"ts-scalectl"},e.default.createElement("label",{htmlFor:"ts-uiscale"},"Taille de l\'interface : ",t," %"),e.default.createElement("div",{className:"ts-row",style:{gap:8}},e.default.createElement("button",{className:"ts-icon","aria-label":"Plus petit",onClick:()=>o(t-10)},"A\\u2212"),e.default.createElement("input",{id:"ts-uiscale",type:"range",min:60,max:160,step:5,value:t,onChange:s=>o(Number(s.target.value))}),e.default.createElement("button",{className:"ts-icon","aria-label":"Plus grand",onClick:()=>o(t+10)},"A+"),e.default.createElement("button",{className:"ts-chip",disabled:t===100,onClick:()=>o(100)},"Auto")),e.default.createElement("div",{className:"ts-hint"},"S\'ajoute \\xE0 l\'adaptation automatique \\xE0 ton \\xE9cran. Raccourcis : Ctrl+Alt+= / Ctrl+Alt+\\u2212."))}function ls(){let t=T(),n=st(),[o,s]=e.default.useState(c.autoFollow),[r,a]=e.default.useState(c.seekLatencyMs);return e.default.createElement(e.default.Fragment,null,e.default.createElement("div",{className:"ts-mysync"},e.default.createElement(Jn,null)),e.default.createElement(is,null),e.default.createElement("label",{className:"ts-switch",title:"Quand tu changes de morceau, mets pause ou avances dans Tidal, toute la salle suit"},e.default.createElement("input",{type:"checkbox",checked:o,disabled:!n,onChange:d=>s(c.autoFollow=d.target.checked)}),e.default.createElement("span",null,"Mes changements dans Tidal sont suivis par la salle")),e.default.createElement("label",{htmlFor:"ts-lat"},"Compensation de latence : ",r," ms"),e.default.createElement("input",{id:"ts-lat",type:"range",min:0,max:1e3,step:50,value:r,onChange:d=>a(c.seekLatencyMs=Number(d.target.value))}),e.default.createElement("div",{className:"ts-hint"},"\\xC0 augmenter si tu entends toujours le morceau un peu en retard sur les autres."),e.default.createElement("div",{className:"ts-row",style:{flexWrap:"wrap",marginTop:14}},e.default.createElement("button",{className:"ts-ghost",onClick:De},A.sync(15)," Me resynchroniser"),e.default.createElement("button",{className:"ts-ghost",title:"Envoie le journal de synchro pour qu\'on puisse corriger un bug",onClick:Hn},"\\u{1F41E} Envoyer un rapport")),t.reportId&&e.default.createElement("div",{className:"ts-report"},"Rapport envoy\\xE9 \\xB7 code ",e.default.createElement("b",null,t.reportId),e.default.createElement("button",{className:"ts-chip",onClick:()=>Ae(t.reportId).then(d=>d&&h("Code copi\\xE9","info"))},"Copier")))}function ds({onClose:t}){let o=T().room,[s,r]=e.default.useState(o.name),[a,d]=e.default.useState(o.isPublic),[i,u]=e.default.useState(""),[l,g]=e.default.useState(!1),[y,m]=e.default.useState(o.settings.control),[P,k]=e.default.useState(o.settings.add),[I,E]=e.default.useState(o.settings.queueMode),[z,L]=e.default.useState(!!o.settings.radio),Y=ht(),[v,$]=e.default.useState("me"),xt=()=>{b({type:"settings",name:s,isPublic:a,control:y,add:P,queueMode:I,radio:z,...l?{password:i}:{}}),t()};return e.default.createElement(de,{title:"R\\xE9glages",onClose:t},Y&&e.default.createElement(ft,{value:v,options:[["me","Moi"],["room","La salle"]],onChange:$}),v==="me"||!Y?e.default.createElement(ls,null):e.default.createElement(e.default.Fragment,null,e.default.createElement("label",null,"Nom"),e.default.createElement("input",{value:s,onChange:R=>r(R.target.value),maxLength:40}),e.default.createElement("label",null,"Visibilit\\xE9"),e.default.createElement(ft,{value:a?"pub":"priv",options:[["pub",`${J.globe} Publique`],["priv",`${J.lock} Priv\\xE9e`]],onChange:R=>d(R==="pub")}),e.default.createElement("label",null,"Mot de passe ",o.locked?"(actif)":"(aucun)"),l?e.default.createElement("input",{type:"password",value:i,onChange:R=>u(R.target.value),placeholder:"Laisser vide pour retirer le mot de passe",autoFocus:!0}):e.default.createElement("button",{className:"ts-ghost",onClick:()=>g(!0)},o.locked?"Changer ou retirer":"Ajouter un mot de passe"),e.default.createElement("label",null,"Qui contr\\xF4le la lecture (pause, suivant, avancer)"),e.default.createElement(ft,{value:y,options:[["all","Tout le monde"],["host","Seulement moi"]],onChange:m}),e.default.createElement("label",null,"Qui peut ajouter des morceaux"),e.default.createElement(ft,{value:P,options:[["all","Tout le monde"],["host","Seulement moi"]],onChange:k}),e.default.createElement("label",null,"Ordre de la file"),e.default.createElement(ft,{value:I,options:[["normal","Dans l\'ordre d\'ajout"],["fair","Chacun son tour"]],onChange:E}),e.default.createElement("div",{className:"ts-hint"},"\\xAB Chacun son tour \\xBB alterne les morceaux de chaque personne, pour que personne ne monopolise la file."),e.default.createElement("label",null,"Mode radio"),e.default.createElement(ft,{value:z?"on":"off",options:[["off","D\\xE9sactiv\\xE9"],["on","\\u{1F4FB} Activ\\xE9"]],onChange:R=>L(R==="on")}),e.default.createElement("div",{className:"ts-hint"},"Quand la file arrive au bout, des morceaux similaires au dernier jou\\xE9 sont ajout\\xE9s automatiquement."),e.default.createElement("button",{className:"ts-primary ts-block",style:{marginTop:16},onClick:xt},"Enregistrer")))}function cs({onClose:t}){let[n,o]=e.default.useState(c.discordWebhook||""),[s,r]=e.default.useState(!!c.discordAutoPost),[a,d]=e.default.useState(!c.discordWebhook),[i,u]=e.default.useState(!1),l=he(n);return e.default.createElement(de,{title:"Partager sur Discord",onClose:t},a?e.default.createElement(e.default.Fragment,null,e.default.createElement("div",{className:"ts-hint",style:{marginTop:0,lineHeight:1.6}},"Une seule fois : dans Discord, ouvre les ",e.default.createElement("b",null,"param\\xE8tres du salon")," o\\xF9 poster \\u2192 ",e.default.createElement("b",null,"Int\\xE9grations")," \\u2192 ",e.default.createElement("b",null,"Webhooks")," \\u2192 ",e.default.createElement("b",null,"Nouveau webhook")," \\u2192 ",e.default.createElement("b",null,"Copier l\'URL du webhook"),", puis colle-la ici. Elle reste sur ton PC."),e.default.createElement("label",null,"URL du webhook"),e.default.createElement("input",{value:n,onChange:y=>o(y.target.value),placeholder:"https://discord.com/api/webhooks/\\u2026",autoFocus:!0}),n&&!l&&e.default.createElement("div",{className:"ts-hint ts-bad-text"},"Ce n\'est pas une adresse de webhook Discord."),e.default.createElement("button",{className:"ts-primary ts-block",style:{marginTop:14},disabled:!l,onClick:()=>{c.discordWebhook=n.trim(),d(!1)}},"Enregistrer")):e.default.createElement(e.default.Fragment,null,e.default.createElement("div",{className:"ts-hint",style:{marginTop:0}},"Salon Discord reli\\xE9."," ",e.default.createElement("button",{className:"ts-link",onClick:()=>d(!0)},"Changer")),e.default.createElement("button",{className:"ts-primary ts-block",style:{marginTop:12},disabled:i,onClick:async()=>{u(!0);try{(await en()).ok&&t()}catch{h("Impossible de poster sur Discord. V\\xE9rifie l\'URL du webhook.")}u(!1)}},i?"Envoi\\u2026":"Poster l\'invitation dans le salon"),e.default.createElement("label",{className:"ts-switch",style:{margin:"16px 0 0"}},e.default.createElement("input",{type:"checkbox",checked:s,onChange:y=>r(c.discordAutoPost=y.target.checked)}),e.default.createElement("span",null,"Poster chaque nouveau morceau dans le salon (quand je suis l\'h\\xF4te)"))))}function us(){let t=T(),n=t.room,o=U(),s=Bo(o?.cover);e.default.useEffect(()=>Ze(s??void 0),[s]);let[r,a]=e.default.useState("queue"),[d,i]=e.default.useState(!1),[u,l]=e.default.useState(!1);e.default.useEffect(()=>{r==="chat"&&t.unread&&w({unread:0})},[r,t.unread]);let g=Math.max(0,n.queue.length-n.current-1),y={"--ts-accent":s||"#33ffee","--ts-cover":o?.cover?`url("${o.cover}")`:"none","--ts-glow":s?s.replace("rgb(","rgba(").replace(")",", .45)"):"rgba(51,255,238,.18)"};return e.default.createElement("div",{className:"ts-room",style:y},e.default.createElement("div",{className:"ts-backdrop"}),e.default.createElement("div",{className:"ts-roomhead"},e.default.createElement("div",{className:"ts-roomtitle"},e.default.createElement("div",null,e.default.createElement("div",{className:"ts-roomkind"},n.isPublic?"Salle publique":"Salle priv\\xE9e"),e.default.createElement("div",{className:"ts-roomname"},n.name)),e.default.createElement("button",{className:"ts-codechip",onClick:ae,title:"Copier l\'invitation"},e.default.createElement("span",null,"Code")," ",e.default.createElement("b",null,n.code)," ",A.copy())),e.default.createElement("div",{style:{flex:1}}),e.default.createElement(Jn,null),e.default.createElement("button",{className:"ts-primary ts-invite",onClick:ae},"Inviter"),e.default.createElement("button",{className:"ts-ghost ts-discord",onClick:()=>l(!0),title:"Partager sur Discord"},"Discord"),e.default.createElement("button",{className:"ts-roundbtn",onClick:()=>i(!0),"aria-label":"R\\xE9glages",title:"R\\xE9glages"},A.gear()),e.default.createElement("button",{className:"ts-ghost",onClick:async()=>await At({title:"Quitter la salle ?",message:n.members.length>1?ht()?"Le r\\xF4le d\'h\\xF4te passera automatiquement \\xE0 quelqu\'un d\'autre.":"Tu pourras revenir avec le m\\xEAme code.":"Tu es seul : la salle dispara\\xEEtra apr\\xE8s un moment.",ok:"Quitter",danger:!0,icon:"\\u{1F44B}"})&&Le()},"Quitter")),e.default.createElement("div",{className:"ts-roomgrid"},e.default.createElement("div",{className:"ts-main"},e.default.createElement(Ho,null),e.default.createElement(Jo,null)),e.default.createElement("div",{className:"ts-side"},e.default.createElement("div",{className:"ts-tabs"},e.default.createElement("button",{className:M(r==="queue"&&"ts-on"),onClick:()=>a("queue")},"File ",g?e.default.createElement("span",{className:"ts-num"},g):null),e.default.createElement("button",{className:M(r==="chat"&&"ts-on"),onClick:()=>a("chat")},"Chat ",t.unread&&r!=="chat"?e.default.createElement("span",{className:"ts-num ts-num-hot"},t.unread):null),e.default.createElement("button",{className:M(r==="members"&&"ts-on"),onClick:()=>a("members")},"Membres ",e.default.createElement("span",{className:"ts-num"},n.members.length))),r==="queue"&&e.default.createElement(Ro,null),r==="chat"&&e.default.createElement(es,null),r==="members"&&e.default.createElement(as,{openSettings:()=>i(!0)}))),d&&e.default.createElement(ds,{onClose:()=>i(!1)}),u&&e.default.createElement(cs,{onClose:()=>l(!1)}))}function ps(){let n=T().confirm;return e.default.useEffect(()=>{if(!n)return;let o=s=>{s.key==="Escape"&&wt(!1),s.key==="Enter"&&wt(!0)};return window.addEventListener("keydown",o),()=>window.removeEventListener("keydown",o)},[n]),n?e.default.createElement("div",{className:"ts-modal-bg",onMouseDown:o=>o.target===o.currentTarget&&wt(!1)},e.default.createElement("div",{className:"ts-modal ts-confirm"},n.icon&&e.default.createElement("div",{className:M("ts-confirm-icon",n.danger&&"ts-danger-icon")},n.icon),e.default.createElement("h3",null,n.title),n.message&&e.default.createElement("p",null,n.message),e.default.createElement("div",{className:"ts-confirm-actions"},e.default.createElement("button",{className:"ts-ghost",onClick:()=>wt(!1)},"Annuler"),e.default.createElement("button",{className:n.danger?"ts-danger":"ts-primary",onClick:()=>wt(!0),autoFocus:!0},n.ok)))):null}function ms(){let t=T(),[n,o]=e.default.useState(!1);return e.default.useEffect(()=>{if(!t.toast)return;o(!0);let s=setTimeout(()=>o(!1),t.toast.kind==="info"?2800:4500);return()=>clearTimeout(s)},[t.toast?.t]),n&&t.toast?e.default.createElement("div",{className:M("ts-toast",t.toast.kind==="info"&&"ts-toast-info")},t.toast.msg):null}var gs=2200,fs=96;function bs(t){let[n,o]=e.default.useState({z:1,h:900});return e.default.useEffect(()=>{let s=t.current;if(!s)return;let r=()=>{let d=s.getBoundingClientRect(),i=Math.max(0,d.top+(s.parentElement?.scrollTop??0)),u=d.width||window.innerWidth,l=Math.max(400,window.innerHeight-i-fs),g=Math.max(.65,Math.min(1,u/gs)),y=Math.max(.5,Math.min(1.6,g*((c.uiScale||100)/100)));o(m=>Math.abs(m.z-y)<.005&&Math.abs(m.h-l)<4?m:{z:Math.round(y*1e3)/1e3,h:l})};r();let a=new ResizeObserver(r);return a.observe(s),window.addEventListener("resize",r),window.addEventListener(Jt,r),()=>{a.disconnect(),window.removeEventListener("resize",r),window.removeEventListener(Jt,r)}},[]),n}function Gn(){let t=T(),n=e.default.useRef(null),o=bs(n);return e.default.createElement("div",{className:"ts-root",ref:n,style:{"--ts-z":o.z,"--ts-avail":`${o.h}px`}},t.room?e.default.createElement(us,null):t.conn==="reconnecting"?e.default.createElement("div",{className:"ts-center"},e.default.createElement("div",{className:"ts-spinner"}),e.default.createElement("div",null,"Reconnexion \\xE0 la salle ",c.lastCode,"\\u2026"),e.default.createElement("div",{className:"ts-hint"},t.connMsg),e.default.createElement("button",{className:"ts-ghost",onClick:Le},"Annuler")):e.default.createElement(Ko,null),e.default.createElement(ps,null),e.default.createElement(ms,null))}S.add(We);new F.StyleTag("TidalSync",S,Oe);var xs=W.Page.register("TidalSync",S,V.default.createElement(Gn,null)),Et=()=>xs.open();sn(Et);S.add(ln);var to=t=>{if(t.ctrlKey&&t.shiftKey&&!t.altKey&&t.key.toLowerCase()==="y"&&(t.preventDefault(),t.stopPropagation(),Et()),t.ctrlKey&&t.altKey&&!t.shiftKey&&document.querySelector(".ts-root")){let n=t.key,o=n==="="||n==="+"||t.code==="Equal"||t.code==="NumpadAdd"?10:n==="-"||t.code==="Minus"||t.code==="NumpadSubtract"?-10:0;(o||n==="0"||t.code==="Digit0"||t.code==="Numpad0")&&(t.preventDefault(),t.stopPropagation(),Pt(o?(c.uiScale||100)+o:100))}};window.addEventListener("keydown",to,!0);S.add(()=>window.removeEventListener("keydown",to,!0));try{let t=F.ContextMenu.addButton(S);t.text="TidalSync",t.onClick(Et),F.ContextMenu.onOpen(S,async({event:n,contextMenu:o})=>{if(n.type!=="USER_PROFILE")return;let s=await t.show(o);s&&(s.style.color="#33ffee")})}catch(t){B.err.withContext("profileMenu")(t)}try{let t=F.ContextMenu.addButton(S),n=F.ContextMenu.addButton(S);F.ContextMenu.onMediaItem(S,async({mediaCollection:o,contextMenu:s})=>{if(!p.room)return;let r=await o.count();if(!r||!s.isConnected)return;let a=r>1?`${r} morceaux`:"\\xE0 la file",d=(i,u)=>async()=>{u.text="TidalSync : envoi\\u2026";try{let l=await Rt(o);l.length&&b({type:i,tracks:l})}catch(l){B.err.withContext("contextMenu")(l)}F.redux.actions["contextMenu/CLOSE"]()};t.text=`TidalSync : ajouter ${a}`,t.onClick(d("add",t)),n.text=r>1?`TidalSync : lire ces ${r} morceaux juste apr\\xE8s`:"TidalSync : lire juste apr\\xE8s",n.onClick(d("addNext",n)),await t.show(s),(!(o instanceof F.Playlist)||r<=50)&&await n.show(s)})}catch(t){B.err.withContext("contextMenu")(t)}var Z=document.createElement("div");Z.id="ts-float";Z.title="Ouvrir TidalSync (Ctrl+Shift+Y)";Z.onclick=Et;var Xn=["importations","uploads","imports","mes importations"],ys=["pour vous","for you","s\\xE9lection de l\'\\xE9quipe","selection de l\'equipe","staff picks","editor\'s picks"],Zn=t=>(t.textContent??"").replace(/\\s+/g," ").trim().toLowerCase();function eo(){if(document.querySelector("[data-ts-hometab]"))return;let t=document.querySelectorAll("a, button, [role=\'tab\'], li");for(let n of t){if(!Xn.includes(Zn(n))||n.closest("#ts-root, .ts-root"))continue;let o=n;for(let i=0;i<4&&o;i++){let u=o.parentElement;if(u&&[...u.children].some(l=>l!==o&&ys.includes(Zn(l))))break;o=u}if(!o?.parentElement)continue;let s=o.cloneNode(!0);s.setAttribute("data-ts-hometab","");for(let i of[s,...s.querySelectorAll("*")]){i.removeAttribute("href"),i.removeAttribute("id"),i.removeAttribute("aria-current"),i.hasAttribute("aria-selected")&&i.setAttribute("aria-selected","false");for(let u of[...i.classList])/active|selected|current/i.test(u)&&i.classList.remove(u)}let r=document.createTreeWalker(s,NodeFilter.SHOW_TEXT),a=!1;for(let i=r.nextNode();i;i=r.nextNode())!a&&Xn.includes((i.textContent??"").trim().toLowerCase())&&(i.textContent="TidalSync",a=!0);a||(s.textContent="TidalSync"),s.style.cursor="pointer",s.title="Ouvrir TidalSync (Ctrl+Shift+Y)";let d=i=>{i.preventDefault(),i.stopPropagation(),Et()};s.addEventListener("click",d,!0),s.addEventListener("keydown",i=>(i.key==="Enter"||i.key===" ")&&d(i)),!s.hasAttribute("tabindex")&&s.tagName!=="A"&&s.tagName!=="BUTTON"&&(s.tabIndex=0),o.after(s);return}}var Qt=null,no=new MutationObserver(()=>{Qt||(Qt=setTimeout(()=>{Qt=null;try{eo()}catch{}},600))});no.observe(document.body,{childList:!0,subtree:!0});try{eo()}catch{}S.add(()=>{no.disconnect(),Qt&&clearTimeout(Qt),document.querySelectorAll("[data-ts-hometab]").forEach(t=>t.remove())});S.add(()=>Z.remove());var vs=()=>{if(!c.showFloatingButton)return Z.remove();Z.isConnected||(document.body??document.documentElement).appendChild(Z);let t=p.room?p.sync:p.conn,n=p.room?`${p.room.name} \\xB7 ${p.room.members.length} \\u{1F465}`:p.conn==="reconnecting"?"reconnexion\\u2026":"";Z.innerHTML=`<span class="ts-dot ts-${t}"></span><span><span class="ts-float-logo">TidalSync</span></span><span></span>`,Z.lastChild.textContent=n?"\\xB7 "+n:""},Rn="",hs=setInterval(()=>{let t=`${c.showFloatingButton}${p.conn}${p.sync}${p.room?.name}${p.room?.members.length}`;(t!==Rn||!Z.isConnected)&&(Rn=t,vs())},500);S.add(()=>clearInterval(hs));c.autoJoin&&c.lastCode&&(0,F.safeTimeout)(S,()=>!Kn()&&re(c.name,c.lastCode,c.lastPassword),1500);var ur=()=>{let[t,n]=V.default.useState(c.autoJoin),[o,s]=V.default.useState(c.showFloatingButton),[r,a]=V.default.useState(c.seekLatencyMs),[d,i]=V.default.useState(c.uiScale||100);return V.default.createElement(W.LunaSettings,null,V.default.createElement(W.LunaButtonSetting,{title:"Ouvrir TidalSync",desc:"Raccourci : Ctrl+Shift+Y, ou menu de ton profil \\u2192 TidalSync",onClick:Et},"Ouvrir"),V.default.createElement(W.LunaSwitchSetting,{title:"Rejoindre automatiquement la derni\\xE8re salle",desc:"Au d\\xE9marrage de Tidal",checked:t,onChange:(u,l)=>n(c.autoJoin=l)}),V.default.createElement(W.LunaSwitchSetting,{title:"Bouton flottant",desc:"Affiche l\'\\xE9tat de la synchro en bas \\xE0 droite",checked:o,onChange:(u,l)=>s(c.showFloatingButton=l)}),V.default.createElement(W.LunaNumberSetting,{title:"Compensation de latence (ms)",desc:"Augmente si tu es toujours un peu en retard sur les autres, baisse si tu es en avance (d\\xE9faut 250)",value:r,min:0,max:2e3,onNumber:u=>a(c.seekLatencyMs=u)}),V.default.createElement(W.LunaNumberSetting,{title:"Taille de l\'interface (%)",desc:"Agrandit ou r\\xE9duit la page TidalSync, en plus de l\'adaptation automatique \\xE0 ton \\xE9cran (d\\xE9faut 100). Raccourcis : Ctrl+Alt+= et Ctrl+Alt+\\u2212",value:d,min:60,max:160,onNumber:u=>{Pt(u),i(c.uiScale)}}))};export{ur as Settings,uo as errSignal,xs as page,S as unloads};\n//# sourceMappingURL=TidalSync.mjs.map\n' };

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
    const text2 = `[${(/* @__PURE__ */ new Date()).toISOString()}] ${name} \u2014 erreur :
${msg}

Version de Windows : ${import_node_os.default.release()} | Dossier : ${exeDir}
`;
    console.error("\n==========================================\n" + text2 + "==========================================");
    for (const dir of [exeDir, import_node_os.default.tmpdir()]) {
      try {
        import_node_fs.default.writeFileSync(import_node_path.default.join(dir, `${name}-erreur.txt`), text2);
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

// lib/discord.js
var WEBHOOK_RE = /^https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/;
var PUBLIC_URL = (process.env.RENDER_EXTERNAL_URL || process.env.PUBLIC_URL || "https://tidalsync.onrender.com").replace(/\/+$/, "");
var T = { ROW: 1, BUTTON: 2, SECTION: 9, TEXT: 10, THUMB: 11, SEP: 14, CONTAINER: 17 };
var COMPONENTS_V2 = 1 << 15;
var DEFAULT_ACCENT = 3407854;
var esc = (s) => String(s ?? "").replace(/([\\*_`~|[\]])/g, "\\$1").replace(/^([#>-])/, "\\$1");
var fmt = (ms) => {
  const s = Math.round((ms || 0) / 1e3);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
var isHttps = (u) => typeof u === "string" && /^https:\/\/[^\s]+$/.test(u);
var accentOf = (hex) => typeof hex === "string" && /^#?[0-9a-f]{6}$/i.test(hex) ? parseInt(hex.replace("#", ""), 16) : DEFAULT_ACCENT;
var trackUrl = (it) => it && !it.upload && /^\d+$/.test(String(it.id)) ? `https://tidal.com/browse/track/${it.id}` : null;
var joinUrl = (code) => `${PUBLIC_URL}/join/${code}`;
var sep = (big) => ({ type: T.SEP, divider: true, spacing: big ? 2 : 1 });
var text = (content) => ({ type: T.TEXT, content: content.slice(0, 3900) });
var linkBtn = (label, url, emoji) => ({ type: T.BUTTON, style: 5, label, url, ...emoji ? { emoji: { name: emoji } } : {} });
var footer = (r) => text(`-# TidalSync \xB7 code ${r.code} \xB7 <t:${Math.floor(Date.now() / 1e3)}:t>`);
var members = (r) => [...r.members.values()].map((m) => esc(m.name));
function trackBlock(it, big) {
  const url = trackUrl(it);
  const title = esc(it.title || `Morceau ${it.id}`);
  const lines = [`${big ? "##" : "###"} ${url ? `[${title}](${url})` : title}`];
  if (it.artist) lines.push(esc(it.artist));
  if (it.album) lines.push(`-# ${esc(it.album)}`);
  const body = text(lines.join("\n"));
  return isHttps(it.cover) ? { type: T.SECTION, components: [body], accessory: { type: T.THUMB, media: { url: it.cover } } } : body;
}
function nowPayload(r, accent) {
  const it = r.queue[r.current];
  const next2 = r.queue[r.current + 1];
  const info = [];
  if (it.addedBy) info.push(`**Ajout\xE9 par** : ${esc(it.addedBy)}`);
  if (it.duration) info.push(`**Dur\xE9e** : ${fmt(it.duration)}`);
  if (next2) info.push(`**\xC0 suivre** : ${esc(next2.title || `Morceau ${next2.id}`)}${next2.artist ? ` \u2014 ${esc(next2.artist)}` : ""}`);
  const who = members(r);
  info.push(`**Dans la salle** : ${who.join(", ")} (${who.length})`);
  const buttons = [];
  const url = trackUrl(it);
  if (url) buttons.push(linkBtn("\xC9couter sur Tidal", url, "\u{1F3A7}"));
  buttons.push(linkBtn("Rejoindre la salle", joinUrl(r.code), "\u{1F6AA}"));
  return {
    username: "TidalSync",
    flags: COMPONENTS_V2,
    allowed_mentions: { parse: [] },
    components: [{
      type: T.CONTAINER,
      accent_color: accentOf(accent),
      components: [text(`### \u{1F3B5} En \xE9coute \xB7 ${esc(r.name)}`), sep(), trackBlock(it, true), sep(), text(info.join("\n")), sep(), { type: T.ROW, components: buttons }, footer(r)]
    }]
  };
}
function invitePayload(r, accent) {
  const it = r.queue[r.current];
  const who = members(r);
  const parts = [
    text("### \u{1F3A7} Viens \xE9couter avec nous !"),
    sep(),
    text([`**Salle** : ${esc(r.name)}`, `**Code** : \`${r.code}\`${r.password ? "  \u{1F512} mot de passe \xE0 demander" : ""}`, `**Dans la salle** : ${who.join(", ")} (${who.length})`].join("\n"))
  ];
  if (it) parts.push(sep(), text(r.playing ? "**En ce moment**" : "**En pause**"), trackBlock(it, false));
  parts.push(sep(), { type: T.ROW, components: [linkBtn("Rejoindre la salle", joinUrl(r.code), "\u{1F6AA}"), linkBtn("Installer TidalSync", `${PUBLIC_URL}/install`, "\u2B07\uFE0F")] }, footer(r));
  return { username: "TidalSync", flags: COMPONENTS_V2, allowed_mentions: { parse: [] }, components: [{ type: T.CONTAINER, accent_color: accentOf(accent), components: parts }] };
}
function classicPayload(r, kind, accent) {
  const it = r.queue[r.current];
  const embed = kind === "invite" ? { title: `\u{1F3A7} ${r.name}`, description: `Viens \xE9couter avec nous sur **TidalSync** !
**Code : \`${r.code}\`**
[Rejoindre la salle](${joinUrl(r.code)})`, color: accentOf(accent) } : { author: { name: `${r.name} \xB7 code ${r.code}` }, title: it?.title || "Morceau", url: trackUrl(it) || void 0, description: `${it?.artist || ""}${it?.addedBy ? `
Ajout\xE9 par ${it.addedBy}` : ""}
[Rejoindre la salle](${joinUrl(r.code)})`, color: accentOf(accent) };
  if (isHttps(it?.cover)) embed.thumbnail = { url: it.cover };
  return { username: "TidalSync", embeds: [embed], allowed_mentions: { parse: [] } };
}
var sleep = (ms) => new Promise((res) => setTimeout(res, ms));
async function postWebhook(webhook, payload, withComponents) {
  const base = process.env.DISCORD_TEST_BASE ? webhook.replace(/^https:\/\/[^/]+/, process.env.DISCORD_TEST_BASE) : webhook;
  const url = `${base}?wait=true${withComponents ? "&with_components=true" : ""}`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    let res;
    try {
      res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(1e4) });
    } catch (e) {
      if (attempt === 4) return { ok: false, status: 0, error: "Discord ne r\xE9pond pas" };
      await sleep(1e3 * attempt);
      continue;
    }
    if (res.ok) return { ok: true };
    const body = await res.json().catch(() => ({}));
    if (res.status === 429) {
      await sleep(Math.min(1e4, Math.ceil((body.retry_after ?? 1) * 1e3) + 250));
      continue;
    }
    if (res.status >= 500) {
      await sleep(1e3 * attempt);
      continue;
    }
    if (res.status === 401 || res.status === 404) return { ok: false, status: res.status, error: "Webhook introuvable : il a peut-\xEAtre \xE9t\xE9 supprim\xE9 dans Discord" };
    return { ok: false, status: res.status, error: body.message || `Erreur Discord ${res.status}` };
  }
  return { ok: false, status: 429, error: "Discord limite les envois, r\xE9essaie dans un moment" };
}
async function sendToDiscord(r, { kind, webhook, accent }) {
  webhook = String(webhook || "").trim();
  if (!WEBHOOK_RE.test(webhook)) return { ok: false, error: "Lien de webhook invalide" };
  if (kind === "now" && !r.queue[r.current]) return { ok: false, error: "Aucun morceau en cours" };
  const payload = kind === "invite" ? invitePayload(r, accent) : nowPayload(r, accent);
  let out = await postWebhook(webhook, payload, true);
  if (!out.ok && out.status === 400) out = await postWebhook(webhook, classicPayload(r, kind, accent), false);
  return out;
}
function joinPage(r, code) {
  const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const it = r?.queue?.[r.current];
  const store = `${PUBLIC_URL}/luna/store.json`;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${r ? h(r.name) + " \xB7 " : ""}TidalSync</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(60% 50% at 30% 0%,#123c3a,transparent 70%),#0b0b10;color:#f4f4f6;font-family:Inter,system-ui,sans-serif}
main{width:min(560px,92vw);padding:28px;border-radius:22px;background:rgba(20,20,26,.85);border:1px solid rgba(255,255,255,.08)}
h1{margin:0 0 4px;font-size:26px}p{color:#b4b4be;line-height:1.5}
.code{display:flex;align-items:center;gap:12px;margin:18px 0;padding:16px 18px;border-radius:16px;background:rgba(51,255,238,.08);border:1px solid rgba(51,255,238,.3)}
.code b{font:800 34px ui-monospace,monospace;letter-spacing:.25em;flex:1}
button{height:42px;padding:0 18px;border-radius:999px;border:0;background:#33ffee;color:#05201e;font-weight:700;cursor:pointer}
.now{display:flex;gap:14px;align-items:center;margin:10px 0 18px}.now img{width:64px;height:64px;border-radius:10px;object-fit:cover}
ol{padding-left:20px;color:#d4d4dc;line-height:1.7}code{background:rgba(255,255,255,.08);padding:2px 6px;border-radius:6px;word-break:break-all}
</style></head><body><main>
<h1>${r ? "\u{1F3A7} " + h(r.name) : "TidalSync"}</h1>
<p>${r ? `${r.members.size} personne${r.members.size > 1 ? "s" : ""} en train d'\xE9couter ensemble sur Tidal.` : code ? "Cette salle n'est plus ouverte, mais tu peux installer TidalSync et en cr\xE9er une." : "\xC9coute Tidal synchronis\xE9e avec tes amis."}</p>
${it ? `<div class="now">${isHttps(it.cover) ? `<img src="${h(it.cover)}" alt="">` : ""}<div><b>${h(it.title || "Morceau")}</b><br><span style="color:#b4b4be">${h(it.artist || "")}</span></div></div>` : ""}
${code ? `<div class="code"><b id="c">${h(code)}</b><button onclick="navigator.clipboard.writeText('${h(code)}').then(()=>this.textContent='Copi\xE9 \u2713')">Copier le code</button></div>` : ""}
<ol>
<li>Si ce n'est pas d\xE9j\xE0 fait, installe <b>TidalSync</b> : dans Tidal (avec TidaLuna), Luna Settings \u2192 Plugin Store \u2192 \xAB Install from URL \xBB \u2192 <code>${h(store)}</code></li>
<li>Ouvre TidalSync : <b>Ctrl+Shift+Y</b> ou le menu de ton profil.</li>
${code ? `<li>Tape le code <b>${h(code)}</b> dans \xAB Rejoindre avec un code \xBB.</li>` : "<li>Cr\xE9e une salle et invite tes amis.</li>"}
</ol></main></body></html>`;
}

// server.js
var import_meta = {};
var guard = installGuard("TidalSync-Serveur");
var PORT = Number(process.env.PORT || 8787);
var VERSION = 3;
var rooms = /* @__PURE__ */ new Map();
var REACTIONS = ["\u{1F525}", "\u2764\uFE0F", "\u{1F602}", "\u{1F62E}", "\u{1F44F}", "\u{1F389}", "\u{1F480}", "\u{1F976}", "\u{1F57A}", "\u{1F62D}"];
var CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var now = () => Date.now();
var clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, max);
var idOk = (x) => /^[A-Za-z0-9_-]{1,64}$/.test(String(x ?? ""));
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
    settings: { control: "all", add: "all", queueMode: "normal", radio: false },
    radioSeed: null,
    chatSeq: 0,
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
    waiting: r.waiting ? { uid: r.waiting.uid, ready: r.waiting.ready.length, total: r.members.size } : null,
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
function checkRadio(r) {
  if (!r.settings.radio) return;
  const it = r.queue[r.current];
  if (!it || r.ended && !r.queue.length) return;
  if (r.queue.length - r.current - 1 > 0) return;
  if (r.radioSeed === it.uid) return;
  const host = r.members.get(r.hostId);
  if (!host) return;
  r.radioSeed = it.uid;
  const played = [...r.history.map((h) => h.id), ...r.queue.map((q) => q.id)].slice(-200);
  send(host.ws, { type: "radioNeeded", seed: it.id, exclude: played });
}
function pushState(r) {
  checkRadio(r);
  if (r.pushTimer) return;
  r.pushTimer = setTimeout(() => {
    r.pushTimer = null;
    broadcast(r, { type: "state", room: publicState(r), serverNow: now() });
  }, 30);
}
function sysChat(r, text2, kind = "info") {
  addChat(r, { system: true, kind, text: text2 });
}
function addChat(r, entry) {
  const e = { ...entry, t: now() };
  r.chat.push(e);
  if (r.chat.length > 200) r.chat.shift();
  broadcast(r, { type: "chat", entry: e });
}
var START_WAIT_MS = 5e3;
function startItem(r, index, pos = 0, playing = true, wait = true) {
  const prev = r.queue[r.current];
  if (prev && !r.ended && index !== r.current) {
    r.history.push({ ...prev, t: now() });
    if (r.history.length > 100) r.history.shift();
  }
  r.current = index;
  r.skipVotes.clear();
  r.ended = false;
  r.waiting = null;
  const it = r.queue[index];
  if (playing && it && wait && pos < 8e3 && r.members.size > 1) {
    r.playing = false;
    r.pausedPos = pos;
    r.startedAt = now() - pos;
    r.waiting = { uid: it.uid, until: now() + START_WAIT_MS, ready: [] };
    return;
  }
  r.playing = playing && index >= 0;
  r.startedAt = now() - pos;
  r.pausedPos = pos;
}
function releaseWait(r, why) {
  if (!r.waiting) return;
  r.waiting = null;
  r.playing = true;
  r.startedAt = now() + 700 - r.pausedPos;
  (r.log ??= []).push(`${(/* @__PURE__ */ new Date()).toISOString().slice(11, 23)} d\xE9part (${why})`);
  pushState(r);
}
function checkWait(r) {
  const w = r.waiting;
  if (!w) return;
  if (r.queue[r.current]?.uid !== w.uid) {
    r.waiting = null;
    return;
  }
  const ids = [...r.members.keys()];
  if (ids.every((id) => w.ready.includes(id))) return releaseWait(r, "tout le monde est pr\xEAt");
  if (now() >= w.until) return releaseWait(r, "d\xE9lai d\xE9pass\xE9");
}
function next(r, wait = true) {
  if (r.current + 1 < r.queue.length) startItem(r, r.current + 1, 0, true, wait);
  else {
    const prev = r.queue[r.current];
    if (prev && !r.ended) r.history.push({ ...prev, t: now() });
    r.playing = false;
    r.pausedPos = 0;
    r.ended = true;
  }
}
var byVotes = (list) => list.map((it, i) => ({ it, i })).sort((a, b) => (b.it.votes?.length || 0) - (a.it.votes?.length || 0) || a.i - b.i).map((x) => x.it);
function reorder(r) {
  const start = r.current + 1;
  const head = r.queue.slice(0, Math.max(0, start));
  const upcoming = r.queue.slice(Math.max(0, start));
  const pinned = [];
  while (upcoming.length && upcoming[0].pinned) pinned.push(upcoming.shift());
  if (r.settings.queueMode !== "fair") {
    r.queue = head.concat(pinned, byVotes(upcoming));
    return;
  }
  const byUser = /* @__PURE__ */ new Map();
  for (const it of upcoming) {
    const k = it.addedById || it.addedBy;
    if (!byUser.has(k)) byUser.set(k, []);
    byUser.get(k).push(it);
  }
  for (const [k, list] of byUser) byUser.set(k, byVotes(list));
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
var reorderFair = reorder;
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
    pinned,
    votes: [],
    addedAt: now(),
    ...t.upload ? { upload: true } : {}
  };
}
async function resolveTracks(ref, explicit, given) {
  if (Array.isArray(given)) return given.filter((t) => t && idOk(t.id)).slice(0, 500);
  if (explicit?.id && idOk(explicit.id)) return [explicit];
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
function restoreRoom(code, snap, password) {
  const room = newRoom({ code, name: clean(snap.name, 40), isPublic: !!snap.isPublic, password });
  const st = snap.settings || {};
  room.settings = {
    control: st.control === "host" ? "host" : "all",
    add: st.add === "host" ? "host" : "all",
    queueMode: st.queueMode === "fair" ? "fair" : "normal",
    radio: !!st.radio
  };
  room.queue = (Array.isArray(snap.queue) ? snap.queue : []).slice(0, 2e3).filter((t) => t && idOk(t.id)).map((t) => ({
    ...makeItem(t, { name: clean(t.addedBy, 24) || "?", id: clean(t.addedById, 16) }, !!t.pinned),
    uid: clean(t.uid, 16) || (0, import_node_crypto.randomUUID)().slice(0, 8),
    votes: []
  }));
  room.current = Math.max(-1, Math.min(room.queue.length - 1, Number(snap.current) | 0));
  room.ended = !!snap.ended;
  const pos = Math.max(0, Number(snap.pos) || 0);
  room.playing = !!snap.playing && room.current >= 0 && !room.ended;
  room.startedAt = now() - pos;
  room.pausedPos = pos;
  room.history = (Array.isArray(snap.history) ? snap.history : []).slice(-40).filter((t) => t && t.id).map((t) => ({ ...makeItem(t, { name: clean(t.addedBy, 24) || "?", id: "" }), t: Number(t.t) || now() }));
  rooms.set(code, room);
  return room;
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
      let room = rooms.get(normCode(msg.code));
      if (!room && msg.restore && typeof msg.restore === "object" && normCode(msg.restore.code) === normCode(msg.code) && normCode(msg.code).length >= 3) {
        room = restoreRoom(normCode(msg.code), msg.restore, clean(msg.password, 64));
        enter(ws, member, roomRef, room, name);
        sysChat(room, "Salle r\xE9tablie apr\xE8s un red\xE9marrage du serveur", "settings");
        return;
      }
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
  if (!["status", "ping", "chat", "react", "report", "search", "listRooms", "ready", "discord"].includes(msg.type)) {
    const brief = msg.type === "seek" ? ` ${Math.round(msg.pos)}ms` : msg.track ? ` ${msg.track.id}` : msg.tracks ? ` ${msg.tracks.length} morceau(x)` : "";
    (r.log ??= []).push(`${(/* @__PURE__ */ new Date()).toISOString().slice(11, 23)} ${member.name}: ${msg.type}${brief}`);
    if (r.log.length > 300) r.log.splice(0, r.log.length - 300);
  }
  if (msg.type === "report") {
    const id = Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");
    const cur = r.queue[r.current];
    const text2 = [
      `Rapport ${id} \u2014 ${(/* @__PURE__ */ new Date()).toISOString()} \u2014 salle ${r.code} \xAB ${r.name} \xBB \u2014 envoy\xE9 par ${member.name}`,
      `Plugin : ${clean(msg.info, 300)}`,
      `Salle : ${r.playing ? "lecture" : "pause"} \xB7 morceau ${cur ? cur.id + " \xAB " + cur.title + " \xBB" : "aucun"} \xB7 position ${Math.round(position(r))} ms \xB7 r\xE9glages ${JSON.stringify(r.settings)}`,
      `Membres : ${[...r.members.values()].map((m) => `${m.name}${m.id === r.hostId ? " (h\xF4te)" : ""} [${m.status} \xB7 ${m.statusMsg || ""}]`).join(" | ")}`,
      `File : ${r.queue.map((q, i) => (i === r.current ? ">" : "") + q.id).join(" ")}`,
      "",
      "--- Journal de la salle (serveur) ---",
      ...(r.log || []).slice(-150),
      "",
      `--- Journal du plugin (${member.name}) ---`,
      String(msg.log || "").slice(0, 6e4)
    ].join("\n");
    reports.set(id, text2);
    if (reports.size > 50) reports.delete(reports.keys().next().value);
    return send(ws, { type: "reportSaved", id });
  }
  const ctrl = canControl(r, member);
  const deny = (what = "contr\xF4ler la lecture") => send(ws, { type: "error", msg: `Seul l'h\xF4te peut ${what} dans cette salle.` });
  switch (msg.type) {
    case "ready":
      if (r.waiting && msg.uid === r.waiting.uid && !r.waiting.ready.includes(member.id)) {
        r.waiting.ready.push(member.id);
        checkWait(r);
        pushState(r);
      }
      return;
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
        if (msg.upload) it.upload = true;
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
      if (type !== "playNow") {
        const recent = new Set(r.queue.filter((q) => now() - (q.addedAt || 0) < 2e4).map((q) => q.id));
        tracks = tracks.filter((t) => !recent.has(String(t.id)));
        if (!tracks.length) return;
      }
      const by = msg.radio ? { name: "Radio \u{1F4FB}", id: "radio" } : member;
      const items = tracks.slice(0, 500).map((t) => makeItem(t, by, type !== "add"));
      if (r.queue.length + items.length > 2e3) return send(ws, { type: "error", msg: "La file est pleine." });
      if (type === "add") {
        const wasIdle = r.current === -1 || r.ended;
        r.queue.push(...items);
        if (wasIdle) startItem(r, r.queue.length - items.length);
        reorderFair(r);
      } else {
        if (type === "playNow" && Array.isArray(msg.rest)) {
          const keep = r.queue.slice(0, r.current + 1);
          const upcoming = r.queue.slice(r.current + 1).filter((q) => !q.ctx);
          r.queue = keep.concat(upcoming);
          const ctx = (0, import_node_crypto.randomUUID)().slice(0, 6);
          const rest = msg.rest.filter((t) => t && idOk(t.id)).slice(0, 100).map((t) => ({ ...makeItem(t, member, true), ctx }));
          for (const it of items) it.ctx = ctx;
          items.push(...rest);
        }
        const at = r.ended ? r.queue.length : r.current + 1;
        r.queue.splice(at, 0, ...items);
        if (type === "playNow") startItem(r, at, Number(msg.pos) > 0 ? Number(msg.pos) : 0, msg.playing !== false);
        else if (r.current === -1 || r.ended) startItem(r, at);
      }
      if (msg.radio) sysChat(r, `Radio : ${items.length} morceau${items.length > 1 ? "x" : ""} similaire${items.length > 1 ? "s" : ""} ajout\xE9${items.length > 1 ? "s" : ""}`, "radio");
      else if (type === "playNow" && Array.isArray(msg.rest) && msg.rest.length) sysChat(r, `${member.name} a lanc\xE9 ${msg.source ? "\xAB " + clean(msg.source, 60) + " \xBB" : "une playlist"} (${items.length} morceaux)`, "add");
      else if (type === "playNow") sysChat(r, `${member.name} a lanc\xE9 ${items[0].title || "un morceau"}`, "add");
      else sysChat(r, `${member.name} a ajout\xE9 ${items.length > 1 ? items.length + " morceaux" : items[0].title || "un morceau"}`, "add");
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
      else if (r.waiting) releaseWait(r, `${member.name} a lanc\xE9 la lecture`);
      else if (!r.playing && r.current >= 0) {
        r.playing = true;
        r.startedAt = now() - r.pausedPos;
      }
      return pushState(r);
    case "pause":
      if (!ctrl) return deny();
      r.waiting = null;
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
    case "vote": {
      const it = r.queue.find((x) => x.uid === msg.uid);
      if (!it || r.queue.indexOf(it) <= r.current) return;
      it.votes = it.votes || [];
      const i = it.votes.indexOf(member.id);
      if (i >= 0) it.votes.splice(i, 1);
      else it.votes.push(member.id);
      reorder(r);
      return pushState(r);
    }
    case "discord": {
      const kind = msg.kind === "invite" ? "invite" : "now";
      const it = r.queue[r.current];
      const key = `${String(msg.webhook || "").slice(-12)}:${kind === "now" ? it?.uid : "invite"}`;
      r.discordSent ??= /* @__PURE__ */ new Map();
      const last = r.discordSent.get(key) || 0;
      const reply = (out) => send(ws, { type: "discordResult", id: msg.id, kind, ...out });
      if (kind === "now" && last) return reply({ ok: true, skipped: true });
      if (kind === "invite" && now() - last < 15e3) return reply({ ok: false, error: "Invitation d\xE9j\xE0 envoy\xE9e il y a quelques secondes" });
      r.discordSent.set(key, now());
      if (r.discordSent.size > 200) r.discordSent.delete(r.discordSent.keys().next().value);
      sendToDiscord(r, { kind, webhook: msg.webhook, accent: msg.accent }).then((out) => {
        if (!out.ok) r.discordSent.delete(key);
        reply(out);
      });
      return;
    }
    case "react": {
      if (!REACTIONS.includes(msg.emoji)) return;
      if (now() - (member.lastReact || 0) < 250) return;
      member.lastReact = now();
      return broadcast(r, { type: "reaction", emoji: msg.emoji, from: member.name, fromId: member.id, t: now() });
    }
    case "chat": {
      const text2 = clean(msg.text, 500);
      if (!text2) return;
      if (now() - (member.lastChat || 0) < 400) return;
      member.lastChat = now();
      let replyTo;
      if (msg.replyTo && typeof msg.replyTo === "object") {
        const orig = r.chat.find((c) => c.cid === Number(msg.replyTo.cid));
        if (orig && !orig.system) replyTo = { cid: orig.cid, from: orig.from, text: orig.text.slice(0, 120) };
      }
      return addChat(r, { cid: ++r.chatSeq, from: member.name, fromId: member.id, text: text2, replyTo });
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
      if (typeof msg.radio === "boolean" && msg.radio !== r.settings.radio) {
        r.settings.radio = msg.radio;
        r.radioSeed = null;
        changes.push(msg.radio ? "mode radio activ\xE9" : "mode radio d\xE9sactiv\xE9");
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
      r.radioSeed = null;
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
  checkWait(r);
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
    if (r.playing && it?.duration > 0 && position(r) >= it.duration + 400) {
      next(r, false);
      pushState(r);
    }
    checkWait(r);
  }
}, 250);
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
var reports = /* @__PURE__ */ new Map();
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
  const jm = p.match(/^\/join(?:\/([A-Z0-9]{4}))?$/i);
  if (jm || p === "/install") {
    const code = jm?.[1]?.toUpperCase() || "";
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    return res.end(joinPage(code ? rooms.get(code) : null, code));
  }
  const rep = p.match(/^\/debug\/report\/([A-Z0-9]{6})$/i);
  if (rep) {
    const body = reports.get(rep[1].toUpperCase());
    res.writeHead(body ? 200 : 404, { ...CORS, "content-type": "text/plain; charset=utf-8" });
    return res.end(body || "Rapport introuvable (le serveur a peut-\xEAtre red\xE9marr\xE9).");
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
