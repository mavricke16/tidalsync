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
globalThis.__TS_LUNA = { "store.json": '{"name":"TidalSync","description":"\xC9coute Tidal synchronis\xE9e entre amis","type":"module","scripts":{"build":"rimraf ./dist && tsx esbuild.config.ts"},"devDependencies":{"@inrixia/helpers":"^3.21.2","@types/node":"^25.0.10","@types/react":"^19.2.9","@types/react-dom":"^19.2.3","luna":"github:Inrixia/TidaLuna","oby":"^15.1.2","rimraf":"^6.1.2","tsx":"^4.21.0","typescript":"^5.9.3"},"plugins":["TidalSync.mjs"]}', "TidalSync.json": `{"name":"TidalSync","description":"\xC9coute Tidal synchronis\xE9e avec tes amis : salles, file d'attente commune, chat, d\xE9part synchronis\xE9. Ouvre la page avec Ctrl+Shift+Y ou via le menu de ton profil.","author":{"name":"TidalSync"},"exports":"./src/index.tsx","hash":"RTJenNmIQ4E"}`, "TidalSync.mjs": 'var Do=Object.create;var pn=Object.defineProperty;var Lo=Object.getOwnPropertyDescriptor;var zo=Object.getOwnPropertyNames;var jo=Object.getPrototypeOf,Uo=Object.prototype.hasOwnProperty;var ae=(t,e)=>()=>{try{return e||t((e={exports:{}}).exports,e),e.exports}catch(o){throw e=0,o}};var qo=(t,e,o,r)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of zo(e))!Uo.call(t,s)&&s!==o&&pn(t,s,{get:()=>e[s],enumerable:!(r=Lo(e,s))||r.enumerable});return t};var Q=(t,e,o)=>(o=t!=null?Do(jo(t)):{},qo(e||!t||!t.__esModule?pn(o,"default",{value:t,enumerable:!0}):o,t));var vt=ae((us,$e)=>{$e.exports=luna?.core?.modules?.["@luna/lib"];if($e.exports===void 0)throw new Error("Cannot find module @luna/lib in luna.core.modules");luna.core.LunaPlugin.getByName("@luna/lib")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var mn=ae((ps,Ae)=>{Ae.exports=luna?.core?.modules?.["@luna/ui"];if(Ae.exports===void 0)throw new Error("Cannot find module @luna/ui in luna.core.modules");luna.core.LunaPlugin.getByName("@luna/ui")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var ie=ae((ms,De)=>{De.exports=luna?.core?.modules?.react;if(De.exports===void 0)throw new Error("Cannot find module react in luna.core.modules");luna.core.LunaPlugin.getByName("react")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var le=ae((fs,Le)=>{Le.exports=luna?.core?.modules?.["@luna/core"];if(Le.exports===void 0)throw new Error("Cannot find module @luna/core in luna.core.modules");luna.core.LunaPlugin.getByName("@luna/core")?.addDependant(luna.core.LunaPlugin.getByName("TidalSync"))});var sa=Q(vt()),q=Q(vt()),J=Q(mn()),Y=Q(ie());var gn=\'.ts-root{--ts-bg:#0d0d10;--ts-panel:rgba(24, 24, 30, 0.72);--ts-panel-solid:#18181e;--ts-panel2:rgba(255, 255, 255, 0.06);--ts-panel3:rgba(255, 255, 255, 0.1);--ts-line:rgba(255, 255, 255, 0.08);--ts-text:#f4f4f6;--ts-muted:#9b9ba8;--ts-accent:#33ffee;--ts-good:#4ade80;--ts-warn:#ffb347;--ts-bad:#ff5c6c;--ts-radius:14px;color:var(--ts-text);font-size:14px;line-height:1.45;height:100%;padding-bottom:40px;position:relative;box-sizing:border-box}.ts-root *,.ts-root ::after,.ts-root ::before{box-sizing:border-box}#ts-float .ts-dot,.ts-root .ts-dot{width:8px;height:8px;border-radius:50%;background:#6b6b78;display:inline-block;flex:none}.ts-online,.ts-synced{background:var(--ts-good,#4ade80)!important}.ts-connecting,.ts-reconnecting,.ts-syncing{background:var(--ts-warn,#ffb347)!important}.ts-error,.ts-noTidal{background:var(--ts-bad,#ff5c6c)!important}.ts-root button{font:inherit;color:var(--ts-text);background:var(--ts-panel2);border:1px solid var(--ts-line);border-radius:999px;padding:7px 14px;cursor:pointer;transition:background .15s,border-color .15s,transform .1s,opacity .15s;white-space:nowrap}.ts-root button:hover:not(:disabled){background:var(--ts-panel3)}.ts-root button:active:not(:disabled){transform:scale(.97)}.ts-root button:disabled{opacity:.35;cursor:not-allowed}.ts-root .ts-primary{background:var(--ts-accent);color:#050505;border-color:transparent;font-weight:650}.ts-root .ts-primary:hover:not(:disabled){background:var(--ts-accent);filter:brightness(1.1)}.ts-root .ts-ghost{background:0 0;border-color:var(--ts-line)}.ts-root .ts-icon{background:0 0;border-color:transparent;color:var(--ts-muted);padding:5px 9px}.ts-root .ts-icon:hover:not(:disabled){color:var(--ts-text);background:var(--ts-panel2)}.ts-root .ts-block{width:100%;padding:10px 14px}.ts-root input:not([type=checkbox]){font:inherit;color:var(--ts-text);background:rgba(255,255,255,.05);border:1px solid var(--ts-line);border-radius:10px;padding:10px 12px;width:100%;outline:0;transition:border-color .15s,background .15s}.ts-root input:not([type=checkbox]):focus{border-color:var(--ts-accent);background:rgba(255,255,255,.08)}.ts-root input::placeholder{color:#6e6e7a}.ts-root label{display:block;margin:14px 0 6px;color:var(--ts-muted);font-size:12px;font-weight:500}.ts-root h2{font-size:12px;text-transform:uppercase;letter-spacing:.09em;color:var(--ts-muted);margin:0 0 12px;font-weight:650}.ts-root details summary{cursor:pointer;list-style:none}.ts-root details summary::-webkit-details-marker{display:none}.ts-row{display:flex;gap:8px;align-items:center}.ts-hint{color:var(--ts-muted);font-size:12px;margin-top:6px}.ts-muted{color:var(--ts-muted)}.ts-warn-text{color:var(--ts-warn)}.ts-bad-text{color:var(--ts-bad)}.ts-empty{color:var(--ts-muted);font-size:13px;padding:14px 4px}.ts-card{background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);padding:18px;backdrop-filter:blur(18px)}.ts-avatar{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;color:#0b0b0e;font-weight:750;flex:none;letter-spacing:-.02em;user-select:none}.ts-th{border-radius:8px;background:var(--ts-panel3) center/cover;flex:none;display:flex;align-items:center;justify-content:center;color:var(--ts-muted);position:relative;overflow:hidden}.ts-eq{position:absolute;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;gap:2px;padding-bottom:28%}.ts-eq i{width:3px;background:var(--ts-accent);border-radius:2px;animation:ts-eq .9s ease-in-out infinite}.ts-eq i:nth-child(2){animation-delay:-.3s}.ts-eq i:nth-child(3){animation-delay:-.6s}@keyframes ts-eq{0%,100%{height:20%}50%{height:55%}}.ts-seg{display:flex;background:rgba(255,255,255,.05);border:1px solid var(--ts-line);border-radius:999px;padding:3px;gap:3px;margin-top:10px}.ts-root .ts-seg button{flex:1;border:none;background:0 0;padding:6px 10px;color:var(--ts-muted)}.ts-root .ts-seg button.ts-on{background:var(--ts-panel3);color:var(--ts-text)}.ts-chip{font-size:12px!important;padding:4px 10px!important}.ts-chip-wrap{display:inline-flex;align-items:center;background:var(--ts-panel2);border:1px solid var(--ts-line);border-radius:999px;transition:border-color .15s}.ts-chip-wrap:hover{border-color:rgba(255,255,255,.18)}.ts-root .ts-chip-wrap .ts-chip{background:0 0;border:none;padding-right:4px!important}.ts-root .ts-chip-x{background:0 0;border:none;color:var(--ts-muted);font-size:10px;padding:4px 9px 4px 5px;border-radius:0 999px 999px 0;opacity:.55}.ts-root .ts-chip-x:hover:not(:disabled){background:rgba(255,92,108,.15);color:var(--ts-bad);opacity:1}.ts-root .ts-link{background:0 0;border:none;color:var(--ts-muted);font-size:12px;padding:4px 6px;text-decoration:underline;text-underline-offset:2px}.ts-root .ts-link:hover:not(:disabled){background:0 0;color:var(--ts-text)}.ts-chip b{color:var(--ts-accent);font-family:ui-monospace,monospace;margin-left:4px}.ts-banner{border-radius:12px;padding:10px 14px;font-size:13px}.ts-banner.ts-bad{background:rgba(255,92,108,.12);color:#ffb3bb;border:1px solid rgba(255,92,108,.25)}.ts-banner.ts-warn{background:rgba(255,179,71,.1);color:#ffd59c;border:1px solid rgba(255,179,71,.25)}.ts-spin{display:inline-block;animation:ts-spin 1s linear infinite}@keyframes ts-spin{to{transform:rotate(360deg)}}.ts-center{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:60vh}.ts-spinner{width:36px;height:36px;border-radius:50%;border:3px solid var(--ts-panel3);border-top-color:var(--ts-accent);animation:ts-spin .9s linear infinite}.ts-lobby{max-width:880px;margin:0 auto;padding:28px 24px 60px;display:flex;flex-direction:column;gap:18px}.ts-hero-title{text-align:center;padding:10px 0 4px}.ts-logo-big{font-size:40px;font-weight:800;letter-spacing:-.03em}.ts-logo span,.ts-logo-big span{color:#3fe}.ts-hero-title p{color:var(--ts-muted);margin:6px 0 0;font-size:15px}.ts-namebar{display:flex;align-items:center;gap:14px;background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);padding:12px 16px}.ts-namebar label{margin:0 0 4px!important}.ts-lobby-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}.ts-action{display:flex;flex-direction:column;gap:10px;position:relative;overflow:hidden}.ts-action h2{margin-bottom:2px;color:var(--ts-text);font-size:16px;letter-spacing:-.01em;text-transform:none}.ts-action-icon{width:40px;height:40px;border-radius:12px;background:rgba(51,255,238,.12);color:#3fe;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800}.ts-action .ts-block{margin-top:auto}.ts-action .ts-hint{margin-top:-4px}.ts-root .ts-code-input{font-family:ui-monospace,"SF Mono",Menlo,monospace!important;font-size:30px!important;letter-spacing:.35em;text-align:center;padding:14px!important;font-weight:700;text-transform:uppercase}.ts-recent{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.ts-recent .ts-hint{margin:0 4px 0 0}.ts-roomlist{display:flex;flex-direction:column;gap:4px}.ts-roomrow{display:flex;align-items:center;gap:14px;padding:10px;border-radius:12px;cursor:pointer;transition:background .15s}.ts-roomrow:hover{background:var(--ts-panel2)}.ts-roomrow .ts-ghost{opacity:0}.ts-roomrow:hover .ts-ghost{opacity:1}.ts-stack{display:flex;align-items:center}.ts-stack .ts-avatar{margin-left:-6px;border:2px solid var(--ts-panel-solid)}.ts-count{margin-left:8px;color:var(--ts-muted);font-size:12px}.ts-advanced{color:var(--ts-muted);font-size:13px;padding:0 4px}.ts-advanced summary{color:var(--ts-muted)}.ts-meta{flex:1;min-width:0}.ts-t1,.ts-t2{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ts-t1{font-weight:550}.ts-t2{color:var(--ts-muted);font-size:12px}.ts-track{display:flex;align-items:center;gap:12px;padding:7px 8px;border-radius:10px;transition:background .12s}.ts-track:hover{background:var(--ts-panel2)}.ts-track.ts-current{background:color-mix(in srgb,var(--ts-accent) 12%,transparent)}.ts-track.ts-current .ts-t1{color:var(--ts-accent)}.ts-track.ts-played{opacity:.5}.ts-track.ts-dragover{box-shadow:inset 0 2px 0 var(--ts-accent)}.ts-dur{color:var(--ts-muted);font-size:12px;font-variant-numeric:tabular-nums;min-width:34px;text-align:right}.ts-acts{display:flex;opacity:0;transition:opacity .12s}.ts-acts-visible,.ts-track:hover .ts-acts{opacity:1}.ts-tag{font-size:10px;text-transform:uppercase;letter-spacing:.06em;background:var(--ts-panel3);color:var(--ts-muted);padding:1px 6px;border-radius:6px;margin-left:4px;vertical-align:1px}.ts-tag-upload{background:rgba(124,156,255,.18);color:#a9bcff}.ts-section{font-size:11px;text-transform:uppercase;letter-spacing:.09em;color:var(--ts-muted);font-weight:650;margin:14px 8px 6px}.ts-room{position:relative;display:flex;flex-direction:column;padding:6px 24px 24px;isolation:isolate}.ts-backdrop{position:absolute;inset:-40px -24px 0;z-index:-1;background-image:var(--ts-cover);background-size:cover;background-position:center;filter:blur(80px) saturate(1.5) brightness(.45);opacity:.7;transition:background-image .6s;pointer-events:none;mask-image:linear-gradient(to bottom,#000 30%,transparent 100%)}.ts-roomhead{display:flex;align-items:center;gap:10px;padding:14px 0 18px;flex-wrap:wrap}.ts-roomtitle{display:flex;align-items:center;gap:12px;min-width:0}.ts-roomname{font-size:24px;font-weight:750;letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40vw}.ts-vis{font-size:12px;font-weight:500;color:var(--ts-muted);margin-left:6px;letter-spacing:0}.ts-root .ts-codechip{background:rgba(255,255,255,.07);border-color:var(--ts-line);font-size:12px;color:var(--ts-muted);padding:5px 12px}.ts-codechip b{color:var(--ts-text);font-family:ui-monospace,monospace;font-size:15px;letter-spacing:.12em;margin:0 4px}.ts-pill{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.06);font-size:12px;color:var(--ts-muted)}.ts-roomgrid{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:18px;align-items:start}.ts-main{display:flex;flex-direction:column;gap:14px}.ts-side{display:flex;flex-direction:column;height:clamp(420px,calc(100vh - 300px),760px);position:sticky;top:12px;background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);backdrop-filter:blur(18px);overflow:hidden}.ts-np{display:flex;gap:32px;align-items:center;background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);padding:28px;backdrop-filter:blur(18px);min-height:0}.ts-np-cover-wrap{position:relative;flex:none;width:clamp(180px,30vh,320px);aspect-ratio:1}.ts-np-cover{width:100%;height:100%;border-radius:12px;background:var(--ts-panel3) center/cover;box-shadow:0 24px 60px rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font-size:64px;color:var(--ts-line);transition:background-image .4s}.ts-np-right{flex:1;min-width:0;display:flex;flex-direction:column}.ts-np-label{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:var(--ts-accent);font-weight:700;min-height:16px}.ts-np-title{font-size:32px;font-weight:800;letter-spacing:-.02em;line-height:1.15;margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.ts-np-artist{font-size:17px;color:#d6d6de;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ts-np-by{display:flex;align-items:center;gap:8px;color:var(--ts-muted);font-size:12px;margin-top:10px}.ts-np-by b{color:var(--ts-text);font-weight:600}.ts-progress{display:flex;align-items:center;gap:10px;margin-top:22px;font-size:12px;color:var(--ts-muted);font-variant-numeric:tabular-nums}.ts-bar{flex:1;height:5px;background:rgba(255,255,255,.14);border-radius:3px;cursor:pointer;position:relative;transition:height .12s}.ts-bar:hover:not(.ts-locked){height:7px}.ts-bar.ts-locked{cursor:default}.ts-barfill{height:100%;background:var(--ts-accent);border-radius:3px;transition:width .25s linear}.ts-controls{display:flex;align-items:center;gap:16px;margin-top:16px}.ts-root .ts-ctl{font-size:20px;color:var(--ts-text);padding:8px 10px}.ts-root .ts-big{width:56px;height:56px;border-radius:50%;font-size:20px;background:#fff;color:#000;border:none;padding:0;box-shadow:0 8px 24px rgba(0,0,0,.35)}.ts-root .ts-big:hover:not(:disabled){background:#fff;transform:scale(1.05)}.ts-reactbar{display:flex;flex-wrap:wrap;gap:4px;margin-top:18px}.ts-root .ts-react-btn{font-size:20px;padding:4px 8px;background:rgba(255,255,255,.05);border-color:transparent;border-radius:12px;line-height:1.2}.ts-root .ts-react-btn:hover{background:rgba(255,255,255,.12);transform:translateY(-2px) scale(1.12)}.ts-np-actions{margin-top:14px;flex-wrap:wrap}.ts-react-layer{position:absolute;inset:0;pointer-events:none;overflow:visible}.ts-float{position:absolute;bottom:8%;display:flex;flex-direction:column;align-items:center;animation:ts-float 2.6s ease-out forwards}.ts-float-emoji{font-size:40px;filter:drop-shadow(0 4px 10px rgba(0,0,0,.5))}.ts-float-name{font-size:11px;background:rgba(0,0,0,.6);padding:1px 7px;border-radius:8px;margin-top:2px;white-space:nowrap}@keyframes ts-float{0%{transform:translateY(0) scale(.6);opacity:0}12%{transform:translateY(-20px) scale(1.15);opacity:1}70%{opacity:1}100%{transform:translateY(-220px) scale(1);opacity:0}}.ts-addbar{display:flex;gap:8px;align-items:center;background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:var(--ts-radius);padding:10px;backdrop-filter:blur(18px)}.ts-addbar.ts-hint{margin:0;padding:14px 16px}.ts-tabs{display:flex;padding:6px;gap:4px;border-bottom:1px solid var(--ts-line)}.ts-root .ts-tabs button{flex:1;background:0 0;border:none;border-radius:10px;color:var(--ts-muted);padding:9px 6px;font-weight:600}.ts-root .ts-tabs button.ts-on{background:var(--ts-panel3);color:var(--ts-text)}.ts-num{display:inline-block;min-width:18px;padding:0 5px;border-radius:9px;background:rgba(255,255,255,.12);font-size:11px;margin-left:4px;line-height:18px}.ts-num-hot{background:var(--ts-accent);color:#000}.ts-tabbody{flex:1;display:flex;flex-direction:column;min-height:0}.ts-scroll{flex:1;overflow:auto;min-height:0;padding:4px 8px 12px}.ts-scroll::-webkit-scrollbar{width:8px}.ts-scroll::-webkit-scrollbar-thumb{background:rgba(255,255,255,.12);border-radius:4px}.ts-qhead{padding:8px 10px 0}.ts-badge{font-size:11px;padding:3px 9px;border-radius:999px;background:var(--ts-panel2);color:var(--ts-muted);font-weight:600}.ts-badge-on{background:color-mix(in srgb,var(--ts-accent) 18%,transparent);color:var(--ts-accent)}.ts-results{border-bottom:1px solid var(--ts-line);max-height:40%;overflow:auto;padding:0 8px 8px}.ts-played-block summary{margin-top:18px}.ts-chat{display:flex;flex-direction:column;gap:10px;padding-top:12px}.ts-msg{display:flex;gap:8px;align-items:flex-start}.ts-msg.ts-mine{flex-direction:row-reverse}.ts-bubble{background:var(--ts-panel2);border-radius:12px;padding:7px 11px;max-width:80%}.ts-mine .ts-bubble{background:color-mix(in srgb,var(--ts-accent) 16%,transparent)}.ts-msg-head{display:flex;gap:8px;align-items:baseline;font-size:12px}.ts-msg-head span{color:var(--ts-muted);font-size:11px}.ts-msg-text{word-wrap:break-word;overflow-wrap:anywhere}.ts-sys{text-align:center;color:var(--ts-muted);font-size:12px;padding:2px 0}.ts-chat-input{padding:10px;border-top:1px solid var(--ts-line);position:relative}.ts-member{display:flex;align-items:center;gap:12px;padding:8px;border-radius:10px}.ts-member:hover{background:var(--ts-panel2)}.ts-avatar-wrap{position:relative;flex:none}.ts-root .ts-avatar-wrap .ts-dot{position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border:2px solid var(--ts-panel-solid)}.ts-latency{font-size:11px;font-variant-numeric:tabular-nums;padding:2px 7px;border-radius:8px;background:var(--ts-panel2);color:var(--ts-muted)}.ts-latency.ts-good{color:var(--ts-good)}.ts-latency.ts-mid{color:var(--ts-warn)}.ts-latency.ts-badl{color:var(--ts-bad)}.ts-mysync{display:flex;align-items:center;gap:8px;color:var(--ts-muted);font-size:13px;padding:0 8px}.ts-root .ts-switch{display:flex;align-items:flex-start;gap:10px;cursor:pointer;color:var(--ts-text);font-size:13px;margin:12px 8px 0;font-weight:400}.ts-switch input{accent-color:var(--ts-accent);margin-top:2px;transform:scale(1.15);flex:none}.ts-modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.55);backdrop-filter:blur(4px);z-index:10000;display:flex;align-items:center;justify-content:center;animation:ts-fade .15s}.ts-modal{width:min(460px,92vw);max-height:88vh;overflow:auto;background:#17171c;border:1px solid var(--ts-line);border-radius:18px;padding:20px 22px 22px;box-shadow:0 30px 80px rgba(0,0,0,.6);animation:ts-pop .18s ease-out}.ts-modal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}.ts-modal-head h3{margin:0;font-size:18px}@keyframes ts-fade{from{opacity:0}}@keyframes ts-pop{from{transform:scale(.96);opacity:0}}.ts-toast{position:fixed;bottom:112px;left:50%;transform:translateX(-50%);background:var(--ts-bad);color:#fff;padding:10px 18px;border-radius:12px;z-index:10001;max-width:70vw;box-shadow:0 10px 30px rgba(0,0,0,.45);animation:ts-pop .18s ease-out;font-size:13px}.ts-toast.ts-toast-info{background:#24242c;border:1px solid var(--ts-line)}@media (max-width:1180px){.ts-roomgrid{grid-template-columns:1fr}.ts-side{position:static;height:520px}.ts-np{flex-direction:column;align-items:stretch;text-align:left}.ts-np-cover-wrap{width:min(60vw,280px);margin:0 auto}}@media (max-width:760px){.ts-lobby-grid{grid-template-columns:1fr}}.ts-root .ts-vote{font-size:12px;padding:2px 8px;background:0 0;border-color:transparent;color:var(--ts-muted);opacity:.5;display:inline-flex;gap:4px;align-items:center}.ts-root .ts-vote.ts-voted,.ts-root .ts-vote:has(span),.ts-track:hover .ts-vote{opacity:1}.ts-root .ts-vote span{font-weight:700;color:var(--ts-text);font-size:11px}.ts-root .ts-vote.ts-voted{background:color-mix(in srgb,var(--ts-accent) 18%,transparent);color:var(--ts-accent)}.ts-radio-dot{font-size:14px;width:20px;text-align:center}.ts-np-titlerow{display:flex;align-items:flex-start;gap:10px}.ts-root .ts-like{flex:none;margin-top:10px;font-size:22px;line-height:1;padding:6px 10px;background:0 0;border-color:var(--ts-line);color:var(--ts-muted)}.ts-root .ts-like:hover:not(:disabled){color:#ff6b9d;border-color:#ff6b9d;background:rgba(255,107,157,.08)}.ts-root .ts-like.ts-liked,.ts-root .ts-like.ts-liked:disabled{color:#ff6b9d;border-color:transparent;opacity:1;cursor:default}.ts-msg{position:relative}.ts-root .ts-reply-btn{opacity:0;align-self:center;padding:2px 7px}.ts-msg:hover .ts-reply-btn{opacity:1}.ts-quote{font-size:12px;color:var(--ts-muted);border-left:2px solid var(--ts-accent);padding:1px 0 1px 8px;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:260px}.ts-quote b{color:var(--ts-text);font-weight:600}.ts-mention{color:var(--ts-accent);font-weight:650;background:color-mix(in srgb,var(--ts-accent) 14%,transparent);border-radius:4px;padding:0 3px}.ts-msg-mention .ts-bubble{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ts-accent) 55%,transparent)}.ts-replybar{display:flex;align-items:center;gap:8px;padding:6px 12px;font-size:12px;color:var(--ts-muted);border-top:1px solid var(--ts-line);background:rgba(255,255,255,.03)}.ts-replybar span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ts-replybar b{color:var(--ts-text)}.ts-chat-input{position:relative}.ts-suggest{position:absolute;bottom:100%;left:10px;right:10px;background:#1d1d24;border:1px solid var(--ts-line);border-radius:12px;padding:4px;display:flex;flex-direction:column;box-shadow:0 -10px 30px rgba(0,0,0,.4)}.ts-root .ts-suggest button{display:flex;align-items:center;gap:8px;justify-content:flex-start;background:0 0;border:none;border-radius:8px;padding:6px 8px}.ts-root .ts-suggest button.ts-on{background:var(--ts-panel3)}.ts-root .ts-discord{border-color:rgba(88,101,242,.5)}.ts-root .ts-discord:hover:not(:disabled){background:rgba(88,101,242,.18)}#ts-notify{position:fixed;right:18px;bottom:156px;z-index:9999;display:flex;flex-direction:column;gap:8px;align-items:flex-end;pointer-events:none}#ts-notify .ts-notif{pointer-events:auto;cursor:pointer;max-width:320px;background:rgba(24,24,30,.96);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:9px 13px;color:#f4f4f6;font-size:13px;box-shadow:0 10px 30px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:2px;animation:ts-pop .2s ease-out;transition:opacity .35s,transform .35s;backdrop-filter:blur(10px)}#ts-notify .ts-notif b{font-size:12px}#ts-notify .ts-notif span{overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}#ts-notify .ts-notif-out{opacity:0;transform:translateX(20px)}.ts-confirm{width:min(380px,92vw);text-align:center;padding:26px 24px 20px}.ts-confirm h3{margin:4px 0 6px;font-size:18px;letter-spacing:-.01em}.ts-confirm p{margin:0;color:var(--ts-muted);font-size:13px;line-height:1.5}.ts-confirm-icon{width:52px;height:52px;margin:0 auto 12px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:24px;background:color-mix(in srgb,var(--ts-accent) 16%,transparent)}.ts-confirm-icon.ts-danger-icon{background:rgba(255,92,108,.14)}.ts-confirm-actions{display:flex;gap:10px;margin-top:20px}.ts-root .ts-confirm-actions button{flex:1;padding:10px 14px}.ts-root .ts-danger{background:var(--ts-bad);color:#fff;border-color:transparent;font-weight:650}.ts-root .ts-danger:hover:not(:disabled){background:var(--ts-bad);filter:brightness(1.1)}#ts-float{position:fixed;right:18px;bottom:110px;z-index:9998;display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(24,24,30,.92);color:#f4f4f6;border:1px solid rgba(255,255,255,.1);font-size:12px;font-weight:600;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.45);user-select:none;backdrop-filter:blur(10px);transition:transform .12s,border-color .12s}#ts-float:hover{border-color:#3fe;transform:translateY(-1px)}#ts-float .ts-float-logo{color:#3fe}.ts-report{margin-top:10px;display:flex;align-items:center;gap:8px;font-size:13px;color:var(--ts-dim,#aaa);background:var(--ts-panel2);border:1px solid var(--ts-line);border-radius:10px;padding:8px 10px}.ts-report b{color:var(--ts-text,#fff);letter-spacing:2px;font-family:ui-monospace,monospace}.ts-root{font-family:Inter,Nationale,system-ui,sans-serif}.ts-backdrop{inset:-60px -40px -40px;filter:blur(90px) saturate(1.6) brightness(.55);opacity:.85;mask-image:linear-gradient(to bottom,#000 35%,transparent 95%)}.ts-room::before{content:"";position:absolute;inset:-60px -40px 0;z-index:-1;pointer-events:none;background:radial-gradient(55% 60% at 18% 22%,var(--ts-glow),transparent 65%),radial-gradient(45% 50% at 75% 5%,color-mix(in srgb,var(--ts-accent) 30%,transparent),transparent 70%);transition:background .8s}.ts-roomhead{gap:12px;padding:16px 0 22px}.ts-roomkind{font-size:11px;font-weight:650;letter-spacing:.13em;text-transform:uppercase;color:#a9a9b4}.ts-roomname{font-size:26px;font-weight:800;letter-spacing:-.025em}.ts-root .ts-codechip{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;color:var(--ts-text);background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.14)}.ts-codechip span{color:#a9a9b4}.ts-codechip b{font-size:14px;letter-spacing:.18em;margin:0}.ts-root .ts-invite{height:40px;padding:0 20px;font-weight:700}.ts-root .ts-roundbtn{width:40px;height:40px;padding:0;display:inline-grid;place-items:center;border-radius:50%;background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.14)}.ts-root .ts-roomhead .ts-ghost{height:40px;padding:0 16px;font-weight:600}.ts-syncpill{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px 0 11px;border-radius:999px;font-size:13px;font-weight:650;border:1px solid;white-space:nowrap;transition:background .3s,color .3s,border-color .3s}.ts-sp-icon{display:inline-flex}.ts-sp-ok{color:#a7f3d0;background:rgba(52,211,153,.12);border-color:rgba(52,211,153,.35)}.ts-sp-load{color:#fed7aa;background:rgba(251,146,60,.12);border-color:rgba(251,146,60,.35)}.ts-sp-start{color:#ddd6fe;background:rgba(167,139,250,.14);border-color:rgba(167,139,250,.4)}.ts-sp-wait{color:#bae6fd;background:rgba(56,189,248,.12);border-color:rgba(56,189,248,.35)}.ts-sp-err{color:#fecaca;background:rgba(248,113,113,.12);border-color:rgba(248,113,113,.38)}.ts-roomgrid{grid-template-columns:minmax(0,1fr) 400px;gap:28px}.ts-main{gap:18px}.ts-np{display:flex;flex-direction:column;align-items:stretch;gap:18px;background:0 0;border:0;padding:4px 0 0;backdrop-filter:none}.ts-np-top{display:flex;gap:40px;align-items:flex-end}.ts-np-cover-wrap{width:clamp(220px,34vh,420px)}.ts-np-cover{border-radius:20px;box-shadow:0 30px 80px -10px var(--ts-glow),0 0 0 1px rgba(255,255,255,.08);font-size:80px}.ts-np-right{gap:12px;padding-bottom:6px}.ts-np-label{display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.14em}.ts-np-eq{display:inline-flex;align-items:flex-end;gap:2px;height:14px}.ts-np-eq i{width:3px;border-radius:2px;background:var(--ts-accent);animation:ts-eq2 1s ease-in-out infinite;height:8px}.ts-np-eq i:nth-child(2){animation-delay:.2s}.ts-np-eq i:nth-child(3){animation-delay:.4s}@keyframes ts-eq2{0%,100%{height:4px}50%{height:14px}}.ts-np-title{font-size:clamp(36px, 5.2vw, 76px);line-height:1.02;letter-spacing:-.035em;margin-top:0}.ts-np-artist{font-size:22px;font-weight:500;margin-top:0}.ts-np-by{margin-top:2px;font-size:13px;gap:10px}.ts-root .ts-np-by .ts-like{margin:0 0 0 6px;width:36px;height:36px;padding:0;border-radius:50%;font-size:17px;display:inline-grid;place-items:center}.ts-progress{display:flex;flex-direction:column;align-items:stretch;gap:8px;margin-top:10px;font-size:13px}.ts-bar{flex:none;height:8px;border-radius:999px;background:rgba(255,255,255,.12)}.ts-bar:hover:not(.ts-locked){height:10px}.ts-barfill{border-radius:999px}.ts-barknob{position:absolute;top:50%;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.5);transition:left .25s linear}.ts-times{display:flex;justify-content:space-between;color:#a9a9b4;font-variant-numeric:tabular-nums}.ts-controls{gap:16px;margin-top:0;flex-wrap:wrap}.ts-root .ts-ctl{width:52px;height:52px;padding:0;border-radius:50%;display:inline-grid;place-items:center;background:rgba(255,255,255,.08);border-color:transparent;color:var(--ts-text)}.ts-root .ts-big{width:72px;height:72px;display:inline-grid;place-items:center;box-shadow:0 10px 30px rgba(0,0,0,.4)}.ts-ctl-sep{width:1px;height:36px;background:rgba(255,255,255,.12);margin:0 4px}.ts-root .ts-pillbtn{height:44px;padding:0 18px;display:inline-flex;align-items:center;gap:8px;font-weight:600;background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.16)}.ts-reactbar{gap:8px;margin-top:0}.ts-root .ts-react-btn{height:44px;min-width:52px;font-size:18px;border-radius:14px;border:1px solid rgba(255,255,255,.1)}.ts-addbar{border-radius:18px;background:rgba(18,18,24,.75);padding:10px}.ts-root .ts-addbar button{height:44px;border-radius:12px;padding:0 18px;font-weight:650}.ts-root .ts-addbar input:not([type=checkbox]){height:44px;border-radius:12px}.ts-side{border-radius:22px;background:rgba(14,14,19,.78)}.ts-root .ts-tabs{padding:8px}.ts-root .ts-tabs button{height:40px;border-radius:12px;font-size:14px}.ts-root .ts-tabs button.ts-on{background:rgba(255,255,255,.1);font-weight:700}.ts-num{background:var(--ts-accent);color:#0b0b0e;font-weight:700}.ts-section{font-size:12px;letter-spacing:.1em;margin:16px 8px 8px}.ts-section-row{display:flex;justify-content:space-between;align-items:center}.ts-section-hint{text-transform:none;letter-spacing:0;font-weight:500}.ts-nowcard{margin:12px 4px 4px;padding:12px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;gap:10px}.ts-nowcard-title{color:var(--ts-accent);font-weight:700;font-size:15px}.ts-minibar{height:3px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}.ts-minibar div{height:100%;background:var(--ts-accent);border-radius:999px;transition:width .5s linear}.ts-track{border-radius:14px;padding:8px}.ts-th{border-radius:9px}.ts-grip{color:#6b6b76;display:inline-flex;cursor:grab;margin-right:-4px}.ts-root .ts-vote{height:30px;border:1px solid rgba(255,255,255,.12);border-radius:999px;opacity:.8;font-weight:700}.ts-memberlist{display:flex;flex-direction:column;gap:10px;padding:0 4px}.ts-member{gap:14px;padding:12px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.06)}.ts-member:hover{background:rgba(255,255,255,.06)}.ts-ring{position:relative;width:52px;height:52px;flex:none;border-radius:50%;display:grid;place-items:center}.ts-ring::before{content:"";position:absolute;inset:0;border-radius:50%;padding:3px;background:var(--ring,#6b6b78);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}.ts-ring-ok{--ring:#34d399}.ts-ring-load{--ring:conic-gradient(#fb923c 0 70%, rgba(255,255,255,.08) 70% 100%)}.ts-ring-load::before{animation:ts-spin 1.2s linear infinite}.ts-ring-err{--ring:#f87171}.ts-ring-idle{--ring:#6b6b78}.ts-member-name{display:flex;align-items:center;gap:6px;font-weight:700;font-size:15px}.ts-hostbadge{font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(250,204,21,.16);color:#fde68a}.ts-member-state{font-size:13px;font-weight:600}.ts-member-state.ts-ring-ok{color:#6ee7b7}.ts-member-state.ts-ring-load{color:#fdba74}.ts-member-state.ts-ring-err{color:#fca5a5}.ts-member-state.ts-ring-idle{color:var(--ts-muted)}.ts-member-side{display:flex;flex-direction:column;align-items:flex-end;gap:6px}.ts-latency{border-radius:999px;font-weight:700;padding:3px 8px}.ts-latency.ts-good{background:rgba(52,211,153,.12)}.ts-invitecard{margin:14px 4px 0;padding:14px;border-radius:16px;border:1px dashed rgba(255,255,255,.16);display:flex;align-items:center;gap:12px}.ts-mono{font-family:ui-monospace,monospace;letter-spacing:.15em;color:var(--ts-text)}.ts-root .ts-sidefoot{display:flex;align-items:center;gap:10px;width:100%;padding:14px 16px;border:0;border-top:1px solid var(--ts-line);border-radius:0;background:0 0;color:var(--ts-muted);font-size:13px;white-space:normal;text-align:left}.ts-root .ts-sidefoot:hover:not(:disabled){background:rgba(255,255,255,.04);color:var(--ts-text)}.ts-root .ts-modal input[type=range]{width:100%;accent-color:var(--ts-accent);padding:0;border:0;background:0 0}.ts-mysync{padding:12px 0 0}@media (max-width:1180px){.ts-np-top{flex-direction:column;align-items:flex-start}.ts-np-cover-wrap{margin:0}}@media (prefers-reduced-motion:reduce){.ts-eq i,.ts-np-eq i,.ts-ring-load::before,.ts-spin{animation:none}}.ts-center,.ts-lobby,.ts-roomgrid,.ts-roomhead{zoom:var(--ts-z,1)}.ts-room{padding-left:calc(24px * var(--ts-z,1));padding-right:calc(24px * var(--ts-z,1))}.ts-side{height:max(380px,calc(var(--ts-avail,900px)/ var(--ts-z,1) - 150px));max-height:none}.ts-np-cover-wrap{width:clamp(200px,32vh,400px)}@media (max-width:1180px){.ts-side{height:520px}}.ts-np-cover-wrap{width:clamp(180px,calc(var(--ts-avail,900px)/ var(--ts-z,1) - 560px),420px)}.ts-np-title{font-size:clamp(34px, 4.2vw, 72px)}.ts-np-cover-wrap{width:clamp(180px,calc(var(--ts-avail,900px)/ var(--ts-z,1) - 560px),600px)}.ts-main{min-height:max(380px,calc(var(--ts-avail,900px)/ var(--ts-z,1) - 150px))}.ts-main>.ts-addbar{margin-top:auto}@media (max-width:1180px){.ts-main{min-height:0}}.ts-root .ts-grip{display:inline-grid;place-items:center;width:22px;height:36px;margin:0 -2px 0 -4px;padding:0;border:0;border-radius:6px;background:0 0;color:#6b6b76;cursor:grab;touch-action:none}.ts-root .ts-grip:hover:not(:disabled){background:rgba(255,255,255,.08);color:var(--ts-text)}body.ts-dragging,body.ts-dragging *{cursor:grabbing!important;user-select:none!important}.ts-track.ts-dragsrc{opacity:.4}.ts-track.ts-drop-before{box-shadow:inset 0 3px 0 var(--ts-accent)}.ts-track.ts-drop-after{box-shadow:inset 0 -3px 0 var(--ts-accent)}.ts-scalectl{margin-top:12px}.ts-root .ts-scalectl input[type=range]{flex:1}.ts-root .ts-scalectl .ts-icon{width:36px;height:32px;font-weight:700}.ts-np-title.ts-tt{transition:opacity .3s}.ts-tt-elegant{font-family:"TS Serif",Georgia,"Times New Roman",serif;font-style:italic;font-weight:400!important;letter-spacing:-.01em}.ts-tt-impact{font-family:"TS Anton",Impact,"Arial Narrow",sans-serif;font-weight:400!important;text-transform:uppercase;letter-spacing:.005em;line-height:.95}.ts-tt-doux{font-family:"TS Fredoka","Segoe UI",sans-serif;font-weight:600!important;letter-spacing:-.01em;color:color-mix(in srgb,var(--ts-t1) 22%,#fff)}.ts-tt-pop{font-family:"TS Bricolage","Segoe UI Black","Arial Black",sans-serif;font-weight:800!important;background:linear-gradient(90deg,var(--ts-t1),var(--ts-t2) 55%,var(--ts-t3));-webkit-background-clip:text;background-clip:text;color:transparent;padding-bottom:.06em}.ts-tt-retro{font-family:"TS Typewriter","Courier New",monospace;font-weight:400!important;letter-spacing:0;font-size:calc(clamp(34px, 4.2vw, 72px) * .82);color:#efe3c8}.ts-tt-neon{font-family:"TS Righteous","Segoe UI",sans-serif;font-weight:400!important;letter-spacing:0;color:color-mix(in srgb,var(--ts-glow2) 25%,#fff);text-shadow:0 0 12px color-mix(in srgb,var(--ts-glow2) 80%,transparent),0 0 30px color-mix(in srgb,var(--ts-glow2) 55%,transparent)}.ts-tt-brut{font-family:"TS Archivo","Arial Black",sans-serif;font-weight:400!important;letter-spacing:-.04em}.ts-tt-aerien{font-family:"TS Space","Segoe UI Light",sans-serif;font-weight:300!important;text-transform:uppercase;letter-spacing:.12em;font-size:calc(clamp(34px, 4.2vw, 72px) * .8)}.ts-avatar.ts-avatar-img{overflow:hidden;background:#2a2a33}.ts-avatar img{width:100%;height:100%;object-fit:cover;display:block;border-radius:50%}.ts-avpick{margin-top:12px}.ts-avpick-preview{width:52px;height:52px;flex:none;font-size:20px}.ts-tidalname{display:inline-block;max-width:14em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom;font-weight:500}\';var Tt=Q(vt());var fn=Q(le()),I=new Set,{trace:K,errSignal:Fo}=(0,fn.Tracer)("[TidalSync]");var yn=Q(le()),ct="tidalsync.onrender.com",ze={serverUrl:ct,name:"",room:"",password:"",lastCode:"",lastPassword:"",recent:[],autoJoin:!0,seekLatencyMs:250,showFloatingButton:!0,autoFollow:!0,discordWebhook:"",discordAutoPost:!1,uiScale:100,coverTitleStyle:!0,avatarSource:"tidal",avatarPhoto:"",avatarDiscord:"",lastSnapshot:null},u=await yn.ReactiveStore.getPluginStorage("TidalSync",{...ze,recent:[]});u.serverUrl||(u.serverUrl=ct);var hn="TidalSync.settings.backup.v1",vn=["serverUrl","name","lastCode","lastPassword","recent","autoJoin","seekLatencyMs","showFloatingButton","autoFollow","discordWebhook","discordAutoPost","uiScale","coverTitleStyle","avatarSource","avatarPhoto","avatarDiscord"],bn=(t,e)=>JSON.stringify(t)===JSON.stringify(e),Oo=()=>JSON.stringify(Object.fromEntries(vn.map(t=>[t,u[t]])));try{let t=localStorage.getItem(hn);if(t){let e=JSON.parse(t);for(let o of vn){if(!(o in e))continue;let r=u[o];bn(r,ze[o])&&!bn(e[o],ze[o])&&(u[o]=e[o])}}}catch{}var xn="",Bt=()=>{try{let t=Oo();t!==xn&&(localStorage.setItem(hn,t),xn=t)}catch{}};Bt();var Bo=setInterval(Bt,1500);window.addEventListener("beforeunload",Bt);var wn=()=>{Bt(),clearInterval(Bo),window.removeEventListener("beforeunload",Bt)},de="tidalsync:uiscale";function _t(t){u.uiScale=Math.max(60,Math.min(160,Math.round(t/5)*5)),window.dispatchEvent(new Event(de))}var ce="tidalsync:titlestyle";function kn(t){u.coverTitleStyle=t,window.dispatchEvent(new Event(ce))}var Nn=Q(ie()),m={conn:"off",connMsg:"",room:null,you:null,offset:0,rtt:null,chat:[],unread:0,replyTo:null,local:null,sync:"idle",syncMsg:"",follow:!1,reportId:"",results:null,toast:null,reactions:[],reactionList:["\\u{1F525}","\\u2764\\uFE0F","\\u{1F602}","\\u{1F62E}","\\u{1F44F}","\\u{1F389}","\\u{1F480}","\\u{1F976}","\\u{1F57A}","\\u{1F62D}"],confirm:null,lobby:{rooms:[],loading:!1,error:"",passwordFor:"",pending:""},version:0},je=new Set,k=t=>{Object.assign(m,t),m.version++;for(let e of je)e()},V=t=>k({lobby:{...m.lobby,...t}}),_o=t=>(je.add(t),()=>je.delete(t)),A=()=>(Nn.default.useSyncExternalStore(_o,()=>m.version),m),v=(t,e="error")=>k({toast:{msg:t,t:Date.now(),kind:e}}),Ue=()=>Date.now()+m.offset,It=()=>!!m.room&&m.room.hostId===m.you,ut=()=>!!m.room&&(It()||m.room.settings?.control!=="host"),Kt=()=>!!m.room&&(It()||m.room.settings?.add!=="host"),R=()=>m.room&&!m.room.ended?m.room.queue[m.room.current]:void 0,pt=()=>{let t=m.room;return t?t.playing?Ue()-t.startedAt:t.pausedPos:0},Sn=["#33ffee","#ff6b9d","#ffb347","#7c9cff","#5ee08a","#c084fc","#ff7a59","#4dd0e1","#f4d35e","#a3e635"],Mt=(t="")=>{let e=0;for(let o of t)e=e*31+o.charCodeAt(0)>>>0;return Sn[e%Sn.length]},ue=t=>{let e=m.room?.members.find(r=>r.id===m.you)?.name;if(!e)return!1;let o=e.replace(/[.*+?^${}()|[\\]\\\\]/g,"\\\\$&");return new RegExp(`@${o}(?![\\\\w-])`,"i").test(t)},qe=(t="?")=>t.trim().split(/\\s+/).slice(0,2).map(e=>e[0]?.toUpperCase()??"").join("")||"?",Vt=t=>new Promise(e=>{m.confirm?.resolve(!1),k({confirm:{ok:"Confirmer",...t,resolve:e}})}),Et=t=>{let e=m.confirm;k({confirm:null}),e?.resolve(t)};var Fe=t=>/^https:\\/\\/(?:ptb\\.|canary\\.)?discord(?:app)?\\.com\\/api\\/webhooks\\/\\d+\\/[\\w-]+$/.test(t.trim()),pe="";function Tn(t){let e=t?.match(/(\\d+)\\D+(\\d+)\\D+(\\d+)/);pe=e?"#"+[e[1],e[2],e[3]].map(r=>Math.min(255,Number(r)).toString(16).padStart(2,"0")).join(""):"";let o=R()?.uid;pe&&o&&b({type:"discordAccent",uid:o,accent:pe})}var me=new Map,Ko=0;function Cn(t){let e=t.id?me.get(t.id):void 0;e&&(me.delete(t.id),e(t))}function Vo(t){let e=u.discordWebhook?.trim();if(!e||!Fe(e))return Promise.resolve({ok:!1,error:"Lien de webhook manquant ou invalide"});if(m.conn!=="online")return Ho(t,e);let o=`d${Date.now()}-${++Ko}`;return new Promise(r=>{let s=setTimeout(()=>{me.delete(o),r({ok:!1,error:"Le serveur n\'a pas r\\xE9pondu"})},45e3);me.set(o,a=>{clearTimeout(s),r(a)}),b({type:"discord",id:o,kind:t,webhook:e,accent:pe})})}async function Ho(t,e){let o=m.room,r=R();if(!o)return{ok:!1,error:"Pas de salle"};let s=t==="invite"?{title:`\\u{1F3A7} ${o.name}`,description:`Viens \\xE9couter avec nous sur **TidalSync** !\n**Code : \\`${o.code}\\`**`,color:3407854}:{author:{name:`${o.name} \\xB7 code ${o.code}`},title:r?.title??"Morceau",description:`${r?.artist??""}${r?.addedBy?`\nAjout\\xE9 par ${r.addedBy}`:""}`,color:3407854};r?.cover&&(s.thumbnail={url:r.cover});try{let a=new FormData;return a.append("payload_json",JSON.stringify({username:"TidalSync",embeds:[s],allowed_mentions:{parse:[]}})),await fetch(e,{method:"POST",body:a,mode:"no-cors"}),{ok:!0}}catch{return{ok:!1,error:"Discord injoignable"}}}async function In(){let t=await Vo("invite");return t.ok?v("Invitation publi\\xE9e sur Discord","info"):v(`Discord : ${t.error??"\\xE9chec de l\'envoi"}`),t}var yt=Q(vt());var y=Q(vt()),qn=Q(le());var Fn=t=>/^\\d+$/.test(t)?Number(t):t;function Qo(){let t=y.PlayState.currentTime;if(typeof t=="number"&&!isNaN(t)&&t>0)return t;let e=y.PlayState.playbackControls,o=e?.latestCurrentTime??0;return e?.playbackState==="PLAYING"&&e.latestCurrentTimeSyncTimestamp&&(o+=(Date.now()-e.latestCurrentTimeSyncTimestamp)/1e3),o}function xt(){let t=y.PlayState.playbackContext,e=t?.actualProductId!=null?String(t.actualProductId):null,o=e?y.redux.store.getState().content?.mediaItems?.[e]?.item:void 0,r=t?.actualDuration??o?.duration??0;return{trackId:e,playing:y.PlayState.playing,position:Qo()*1e3,duration:r*1e3,title:o?o.title+(o.version?` (${o.version})`:""):void 0,artist:o?.artists?.map(s=>s.name).join(", ")||o?.artist?.name}}async function Lt(t){let e=t.tidalItem,o;try{o=await t.coverUrl({res:"320"})}catch{}return{id:String(t.id),title:e.title+(e.version?` (${e.version})`:""),artist:e.artists?.map(r=>r.name).join(", ")||e.artist?.name,duration:(t.duration??0)*1e3,cover:o,...e.upload||e.isUpload||e.uploaded||/upload|ugc|user_?upload/i.test(String(e.type??e.contentType??e.mediaType??""))?{upload:!0}:{}}}async function Yt(t,e=500){let o=[];for await(let r of await t.mediaItems())if(r.contentType==="track"&&(o.push(await Lt(r)),o.length>=e))break;return o}async function On(t,e=!1){let o=t.trim().match(/(track|album|playlist|mix)\\/([A-Za-z0-9-]+)/i)??(/^\\d+$/.test(t.trim())?[,"track",t.trim()]:null);if(!o)return v("Lien Tidal non reconnu. Exemple : https://tidal.com/browse/track/12345678");let[,r,s]=o;try{let a=[];if(r.toLowerCase()==="track"){let l=await y.MediaItem.fromId(s);if(!l)return v("Morceau introuvable.");a=[await Lt(l)]}else if(r.toLowerCase()==="album"){let l=await y.Album.fromId(s);if(!l)return v("Album introuvable.");a=await Yt(l)}else{let l=await y.Playlist.fromId(s);if(!l)return v("Playlist introuvable.");a=await Yt(l)}if(!a.length)return v("Aucun morceau trouv\\xE9.");b({type:e?"addNext":"add",tracks:a})}catch(a){K.err.withContext("addFromLink")(a),v("Impossible de lire ce lien.")}}async function Bn(t=!1){let e=await y.MediaItem.fromPlaybackContext();if(!e)return v("Aucun morceau en cours dans Tidal.");b({type:t?"addNext":"add",tracks:[await Lt(e)]})}function Wo(t){try{let e=y.redux.store.getState().playQueue,o=e?.elements??[],r=e?.currentIndex??-1;if(r<0||String(o[r]?.mediaItemId)!==t)return{ids:[],source:""};if(o[r]?.context?.type==="UNKNOWN")return{ids:[],source:""};let s=[];for(let a of o.slice(r+1))if(a?.context?.type==="UNKNOWN"||(s.push(String(a.mediaItemId)),s.length>=60))break;return{ids:s,source:String(e.sourceName||e.sourceTrackListName||"")}}catch{return{ids:[],source:""}}}async function _n(t){let e=new Array(t.length),o=0,r=async()=>{for(;o<t.length;){let s=o++;try{let a=await y.MediaItem.fromId(t[s]);e[s]=a&&a.contentType==="track"?await Lt(a):null}catch{e[s]={id:t[s]}}}};return await Promise.all([r(),r(),r(),r()]),e.filter(Boolean)}var Qt=[];function N(t){let e=new Date;Qt.push(`${e.toTimeString().slice(0,8)}.${String(e.getMilliseconds()).padStart(3,"0")} ${t}`),Qt.length>500&&Qt.splice(0,Qt.length-500)}var Kn=()=>Qt.slice(),wt=()=>y.redux.actions,ot=()=>y.redux.store.getState().playQueue??{},He=()=>{let t=ot();return t.elements?.[t.currentIndex??-1]},Mn=()=>{let t=ot();return t.elements?.[(t.currentIndex??-1)+1]};function En(t,e,o=()=>!0){return new Promise(r=>{let s=new Set,a=!1,l=c=>{if(!a){a=!0,clearTimeout(i);for(let d of s)try{d()}catch{}r(c)}},i=setTimeout(()=>l(void 0),e);y.redux.intercept(t,s,c=>{try{o(c)&&l(c)}catch{}})})}var be=t=>new Promise(e=>setTimeout(e,t)),Jt=!1,he=0;function U(t,e=!0){Jt=!0,e&&(he=Date.now());try{return t()}finally{Jt=!1}}var ft=!1,ve=0,zt=()=>ft||Date.now()<ve,rt=new Map,F=null,bt=null,kt=new Map,Ht=t=>(t??"").toLowerCase().replace(/\\(.*?\\)|\\[.*?\\]/g,"").replace(/[^a-z0-9\\u00c0-\\u024f]+/g,"");function Pn(t,e){if(!t)return!1;let o=He(),r=e.trackId,s=!r||r===t.id||kt.get(r)===t.id||r===Gt.get(t.id)||o&&String(o.mediaItemId)===r;if(F&&F.roomUid===t.uid&&F.elementUid&&o?.uid===F.elementUid&&(r&&!F.playedId&&(F.playedId=r),s||r===F.playedId))return!0;if(!r)return!1;let a=r===t.id||kt.get(r)===t.id;return a&&(F={roomUid:t.uid,roomId:t.id,elementUid:o?.uid}),a}function ge(t,e){return!!t&&!!e&&(t===e.id||kt.get(t)===e.id)}var mt=0,tt=null,Pt=0,Yo=["playbackControls/PLAY","playbackControls/PAUSE","playbackControls/TOGGLE_PLAYBACK","playbackControls/SEEK","playbackControls/SEEK_BACKWARDS","playbackControls/SEEK_FORWARDS"],jt=null,Ge=0;function Jo(t,e){if(Jt||zt()||t!=="playbackControls/SEEK"&&Date.now()-he<900)return;let o=xt();o.duration>0&&o.position>o.duration-2500||(jt={type:t,at:Date.now(),payload:e})}function Go(t,e,o){let r=jt;if(!r||Date.now()-r.at<700)return;jt=null;let s=r.type.split("/")[1];if(Ge>r.at-1500)return N(`ignor\\xE9: ${s} (changement de morceau en m\\xEAme temps)`);if(zt())return N(`ignor\\xE9: ${s} (chargement en cours)`);if(!(s.startsWith("SEEK")?Math.abs(t.position-o)>2e3:t.playing!==e))return N(`ignor\\xE9: ${s} (rien n\'a chang\\xE9)`);mt=Date.now(),N(`geste: ${s}${r.payload!==void 0?" "+JSON.stringify(r.payload):""}`)}for(let t of Yo)try{y.redux.intercept(t,I,e=>{Jo(t,e)})}catch(e){K.err.withContext("intercept "+t)(e)}var Vn=0;for(let t of["playQueue/ADD_NOW","playQueue/MOVE_NEXT","playQueue/MOVE_PREVIOUS","playQueue/MOVE_TO","playQueue/ADD_TRACK_LIST_TO_PLAY_QUEUE"])try{y.redux.intercept(t,I,()=>{!Jt&&!ft&&(Vn=Date.now())})}catch{}try{y.redux.intercept("playbackControls/MEDIA_PRODUCT_TRANSITION",I,t=>{Xo(t)})}catch(t){K.err.withContext("intercept transition")(t)}function Xo(t){let e=t?.mediaProduct?.referenceId,o=t?.mediaProduct?.productId!=null?String(t.mediaProduct.productId):"",r=e?rt.get(e):void 0;if(Ge=Date.now(),N(`transition ${o} ${r?"(\\xE0 nous: "+r.roomId+")":"(Tidal)"}${ft?" pendant chargement":""}`),!ft){if(r){We=Date.now(),o&&o!==r.roomId&&kt.set(o,r.roomId);let s=m.room?R():void 0;if(s&&r.roomUid!==s.uid&&m.room?.playing){let a=s.duration||0;(!a||pt()<a-4e3)&&(N(`geste: passage manuel sur ${r.roomId}`),tt={at:Date.now(),productId:r.roomId})}F={roomUid:r.roomUid,roomId:r.roomId,elementUid:e},bt?.elementUid===e&&(bt=null),ve=Date.now()+1500;return}if(!(!m.room||!o)){if(e&&Date.now()-We<25e3&&Date.now()-Vn>4e3){it={ref:e,productId:o,at:Date.now()};return}tt={at:Date.now(),productId:o}}}}var Hn={"playQueue/ADD_NEXT":()=>"next","playQueue/ADD_LAST":()=>"last","playQueue/ADD_MEDIA_ITEMS_TO_QUEUE":t=>t?.options?.overwritePlayQueue||t?.options?.fromRemote?null:t?.position==="next"?"next":t?.position==="last"?"last":null},Oe={key:"",t:0};function Zo(t,e){if(Jt||zt()||!m.room||!u.autoFollow)return;let o=Hn[t]?.(e),r=(e?.mediaItemIds??[]).map(String).slice(0,100);if(!o||!r.length)return;let s=r.join(",");if(!(s===Oe.key&&Date.now()-Oe.t<3e3)){if(Oe={key:s,t:Date.now()},N(`ajout dans Tidal: ${o} ${r.join(",")}`),!Kt()){v("Seul l\'h\\xF4te peut ajouter des morceaux dans cette salle.");return}_n(r).then(a=>{a.length&&(b({type:o==="next"?"addNext":"add",tracks:a}),v(`${a.length>1?a.length+" morceaux ajout\\xE9s":"Ajout\\xE9"} \\xE0 la salle${o==="next"?", juste apr\\xE8s":""}`,"info"))})}}for(let t of Object.keys(Hn))try{y.redux.intercept(t,I,e=>{Zo(t,e)})}catch(e){K.err.withContext("intercept "+t)(e)}var $n=1e4,Dt=new Map,xe=new Map,An="";async function Dn(t,e){if(ft)return;ft=!0,An=t.uid;let o=Date.now();N(`chargement ${t.id} \\xAB ${t.title??"?"} \\xBB (${e})`);try{let r=await Qe(t.id);if(r||(await be(800),r=await Qe(t.id)),!r){N(`infos du morceau ${t.id} introuvables : pas accessible avec ce compte`),xe.set(t.uid,t.upload||/\\s-\\s/.test(t.title??"")?"upload":"absent"),Dt.set(t.uid,3),y.PlayState.playing&&U(()=>y.PlayState.pause()),m.room?.waiting?.uid===t.uid&&b({type:"ready",uid:t.uid});let P=t.addedBy??"la personne qui l\'a ajout\\xE9";v(xe.get(t.uid)==="upload"?`\\xAB ${t.title??"Ce morceau"} \\xBB est s\\xFBrement un morceau import\\xE9 par ${P} : Tidal ne le rend pas accessible aux autres comptes. Tu reprendras au morceau suivant.`:`\\xAB ${t.title??"Ce morceau"} \\xBB n\'est pas disponible avec ton compte Tidal. Tu reprendras au morceau suivant.`);return}let s=await Wn(t.id),a=Fn(s),i=ot().repeatMode,c=new Set((ot().elements??[]).map(w=>w?.uid)),d=En("playbackControls/MEDIA_PRODUCT_TRANSITION",$n,w=>{let P=w?.mediaProduct?.referenceId;return!!P&&(rt.get(P)?.roomUid===t.uid||P===He()?.uid)});U(()=>{wt()["playQueue/CLEAR_QUEUE"]();let w=y.redux.RepeatMode?.One;i!==void 0&&i!==w&&wt()["playQueue/SET_REPEAT_MODE"](i),wt()["playQueue/ADD_NEXT"]({context:{type:"UNKNOWN"},mediaItemIds:[a]})});let p=ot().elements??[],x=p.findIndex(w=>w&&!c.has(w.uid)&&(String(w.mediaItemId)===String(t.id)||String(w.mediaItemId)===s)),g=p[x]?.uid;g&&rt.set(g,{roomUid:t.uid,roomId:t.id}),x>=0&&x!==(ot().currentIndex??-1)&&(N(`file pas vid\\xE9e par Tidal, passage sur l\'\\xE9l\\xE9ment ${x}`),U(()=>wt()["playQueue/MOVE_TO"](x))),bt=null;let L=()=>(ot().elements??[]).findIndex(w=>w&&rt.get(w.uid)?.roomUid===t.uid),S=w=>Promise.race([d,be(w).then(()=>{})]),$=await S(1500);if($||(N("Tidal n\'a pas charg\\xE9 le morceau, relance : lecture"),U(()=>{let w=L();w>=0&&w!==(ot().currentIndex??-1)&&wt()["playQueue/MOVE_TO"](w),y.PlayState.play()}),$=await S(2e3)),!$){N("toujours rien, relance : lire maintenant");let w=new Set((ot().elements??[]).map(P=>P?.uid));U(()=>wt()["playQueue/ADD_NOW"]({context:{type:"UNKNOWN"},mediaItemIds:[a],fromIndex:0,overwritePlayQueue:!0}));for(let P of ot().elements??[])P&&!w.has(P.uid)&&(String(P.mediaItemId)===String(t.id)||String(P.mediaItemId)===s)&&rt.set(P.uid,{roomUid:t.uid,roomId:t.id});$=await S($n-3500)}let C=He(),E=$?.mediaProduct?.referenceId??C?.uid??g;if(!$){let w=xt();if(!(w.trackId&&(w.trackId===t.id||w.trackId===s||C&&(String(C.mediaItemId)===t.id||String(C.mediaItemId)===s)&&w.trackId)))throw new Error("Tidal n\'a pas charg\\xE9 le morceau (pas de transition)")}E&&rt.set(E,{roomUid:t.uid,roomId:t.id});let T=$?.mediaProduct?.productId!=null?String($.mediaProduct.productId):xt().trackId;T&&T!==t.id&&(kt.set(T,t.id),N(`Tidal joue ${T} \\xE0 la place de ${t.id} (m\\xEAme titre)`)),F={roomUid:t.uid,roomId:t.id,elementUid:E},We=Date.now(),N(`charg\\xE9 en ${Date.now()-o} ms`);let B=m.room;if(B&&R()?.uid===t.uid)if(B.playing){let w=En("playbackControls/SET_PLAYBACK_STATE",8e3,G=>G==="PLAYING");U(()=>y.PlayState.play()),!await w&&!y.PlayState.playing&&N("lecture pas confirm\\xE9e"),await Ro(!0)}else U(()=>y.PlayState.pause());Dt.delete(t.uid)}catch(r){let s=(Dt.get(t.uid)??0)+1;if(Dt.set(t.uid,s),N(`\\xE9chec du chargement (${s}) : ${r?.message??r}`),s===2){let a=await y.MediaItem.fromId(t.id).catch(()=>{});v(t.upload?`\\xAB ${t.title??"Ce morceau"} \\xBB est un morceau import\\xE9 (Upload) qui n\'est pas accessible avec ton compte. Demande \\xE0 ${t.addedBy??"la personne qui l\'a ajout\\xE9"} de le partager avec toi.`:a?`Tidal n\'arrive pas \\xE0 lancer \\xAB ${t.title??"ce morceau"} \\xBB chez toi.`:`\\xAB ${t.title??"Ce morceau"} \\xBB n\'est pas disponible avec ton compte Tidal.`)}}finally{ft=!1,An="",ve=Date.now()+1200,he=Date.now()}}async function Ro(t){for(let e=0;e<3;e++){let o=pt()+(t?u.seekLatencyMs:0);if(o<1200&&e===0)return;U(()=>y.PlayState.seek(Math.max(0,o)/1e3)),await be(700);let r=xt().position-pt();if(Math.abs(r)<1500)return;N(`saut ignor\\xE9 par Tidal (\\xE9cart ${(r/1e3).toFixed(1)} s), nouvel essai`)}}var ye=new Set;async function Qe(t){if(ye.has(t))return!0;let e=await y.MediaItem.fromId(t).catch(()=>{});return e&&ye.add(t),!!e}function Qn(){try{return Object.values(qn.LunaPlugin?.plugins??{}).some(e=>/realmax/i.test(String(e?.name??""))&&(e?.enabled??e?.store?.enabled??e?.store?.installed))}catch{return!1}}var Gt=new Map;async function Wn(t){if(!Qn())return t;let e=Gt.get(t);if(e)return e;let o=t;try{let r=await y.MediaItem.fromId(t),s=r?await Promise.race([r.max?.(),be(2500).then(()=>{})]):void 0;s?.id!=null&&String(s.id)!==t&&(o=String(s.id),kt.set(o,t),ye.add(o),N(`meilleure version (RealMax) : ${t} -> ${o}`))}catch{}return Gt.set(t,o),o}var We=0,it=null;async function tr(t){let e=it;if(e){it=null;try{let r=(await y.MediaItem.fromId(e.productId))?.tidalItem,s=!!r?.title&&!!t.title&&Ht(r.title)===Ht(t.title),a=Ht(r?.artist?.name??r?.artists?.[0]?.name??""),l=!a||!t.artist||Ht(t.artist).includes(a)||a.includes(Ht(t.artist)),i=(r?.duration??0)*1e3,c=!i||!t.duration||Math.abs(i-t.duration)<3e3;if(s&&l&&c){kt.set(e.productId,t.id),rt.set(e.ref,{roomUid:t.uid,roomId:t.id}),F={roomUid:t.uid,roomId:t.id,elementUid:e.ref},ve=Date.now()+1500,N(`RealMax a remplac\\xE9 ${t.id} par sa meilleure version ${e.productId} : on garde la synchro`);return}}catch{}tt={at:e.at,productId:e.productId}}}function Ln(t){if(!t||zt()||bt?.roomUid===t.uid)return;if(!ye.has(t.id)){Qe(t.id);return}if(Qn()&&!Gt.has(t.id)){Wn(t.id);return}let e=Gt.get(t.id)??t.id,o=Mn(),r=o?.uid?rt.get(o.uid):void 0;if(r?.roomUid===t.uid||!r&&o&&(String(o.mediaItemId)===t.id||String(o.mediaItemId)===e)){o.uid&&rt.set(o.uid,{roomUid:t.uid,roomId:t.id}),bt={roomUid:t.uid,roomId:t.id,elementUid:o.uid};return}U(()=>wt()["playQueue/ADD_NEXT"]({context:{type:"UNKNOWN"},mediaItemIds:[Fn(e)]}),!1);let s=Mn();s?.uid&&rt.set(s.uid,{roomUid:t.uid,roomId:t.id}),bt={roomUid:t.uid,roomId:t.id,elementUid:s?.uid},N(`prochain pr\\xE9par\\xE9 : ${t.id}`)}var gt={},Wt=t=>Date.now()-(gt[t]??0),Ye=new Set,Je="",Be=!1,At=!1,zn=null,fe="",jn="",_e=0;function Xe(){for(let t of Object.keys(gt))delete gt[t];Ye.clear(),Dt.clear(),xe.clear(),mt=0,jt=null,tt=null,it=null,F=null,bt=null,At=!0,N("resynchronisation demand\\xE9e"),v("Resynchronisation\\u2026","info")}var Ke=0,Un="",Ve=null;function z(t,e=""){(m.sync!==t||m.syncMsg!==e)&&k({sync:t,syncMsg:e});let o=t+e.replace(/-?[\\d.,]+/g,"#"),r=o!==Je;if(r&&!e.startsWith("\\xC9cart")&&!e.startsWith("Recalage")&&N(`\\xE9tat: ${t} ${e}`),r&&e.startsWith("Recalage")&&N(`\\xE9tat: ${t} ${e}`),Je=o,t+"|"+e===Un)return;let a=()=>{Ve=null,Ke=Date.now(),Un=m.sync+"|"+m.syncMsg,b({type:"status",status:m.sync,msg:m.syncMsg,follow:!1})};r&&Date.now()-Ke>300?a():Ve||(Ve=setTimeout(a,Math.max(0,1e3-(Date.now()-Ke))))}async function $t(t,e,o){if(!(Wt(t)<e)){gt[t]=Date.now();try{await o()}catch(r){K.err.withContext(t)(r)}}}async function Yn(){if(!Be){Be=!0;try{let t=xt();k({local:t}),t.trackId!==zn&&(zn=t.trackId,_e=Date.now());let e=m.room;if(!e){Je="",F=bt=null;return}let o=R();if(ft)return z("syncing","Chargement du morceau\\u2026");if(o&&Pn(o,t)&&(!o.title||!o.duration)&&!Ye.has(o.id)){Ye.add(o.id);let S=await y.MediaItem.fromId(o.id);S&&b({type:"trackInfo",...await Lt(S)})}it&&o?await tr(o):it&&!o&&(tt={at:it.at,productId:it.productId},it=null);let r=ut(),s=tt&&Date.now()-tt.at<8e3?tt:null;if(s)if(o&&ge(s.productId,o))tt=null;else if(!r)tt=null,Date.now()-Pt>8e3&&(Pt=Date.now(),v("L\'h\\xF4te contr\\xF4le la lecture : ton changement est annul\\xE9."));else if(u.autoFollow){if(Wt("fTrack")>2500){gt.fTrack=Date.now();let S=e.queue[e.current+1],$=e.queue[e.current-1];if(ge(s.productId,S))b({type:"next"});else if(ge(s.productId,$))b({type:"prev"});else{let C=await y.MediaItem.fromId(s.productId),E=C?await Lt(C):{id:s.productId},T=Wo(s.productId),B=T.ids.length?await _n(T.ids):void 0;b({type:"playNow",track:E,pos:xt().position,playing:y.PlayState.playing,...B?{rest:B,source:T.source}:{}})}N(`changement envoy\\xE9 \\xE0 la salle : ${s.productId}`)}return z("synced","Ton changement est envoy\\xE9 \\xE0 la salle")}else tt=null,Date.now()-Pt>8e3&&(Pt=Date.now(),v("Ton morceau n\'est pas envoy\\xE9 \\xE0 la salle : \\xAB Mes changements dans Tidal sont suivis \\xBB est d\\xE9sactiv\\xE9 dans \\u2699. Utilise clic droit \\u2192 \\xAB TidalSync : jouer maintenant \\xBB."));if(!o)return t.playing&&e.queue.length&&!zt()&&await $t("idlePause",5e3,()=>U(()=>y.PlayState.pause())),z("synced",e.queue.length?"File termin\\xE9e":"File vide");let a=pt(),l=o.duration||t.duration,i=Pn(o,t);if(i?Go(t,e.playing,a):jt=null,jt)return;let c=mt>he&&Date.now()-mt<6e3,d=r&&i&&u.autoFollow&&c;if(c&&!r&&Date.now()-Pt>8e3&&Date.now()-mt<1500&&(Pt=Date.now(),v("L\'h\\xF4te contr\\xF4le la lecture : ton changement est annul\\xE9.")),d)return t.playing!==e.playing&&Wt("fPlay")>1e3?(gt.fPlay=Date.now(),b({type:"seek",pos:t.position}),b({type:t.playing?"play":"pause"})):Math.abs(t.position-a)>1500&&Wt("fSeek")>2e3&&(gt.fSeek=Date.now(),b({type:"seek",pos:t.position})),mt&&Date.now()-mt>1500&&t.playing===e.playing&&Math.abs(t.position-a)<2e3&&(mt=0),Ln(e.queue[e.current+1]),z("synced","Ton changement est envoy\\xE9 \\xE0 la salle");if(!i){let S=e.queue[e.current+1],$=F&&S&&F.roomUid===S.uid||ge(t.trackId,S);if(e.playing&&l>0&&a>l-6e3&&a<l+5e3&&($||a>l-2500))return z("syncing","Morceau suivant\\u2026");let C=Dt.get(o.uid)??0;if(C>=3&&!At){let E=xe.get(o.uid);if(E){let T=e.waiting;return T?.uid===o.uid&&fe!==T.uid&&(fe=T.uid,b({type:"ready",uid:T.uid})),t.playing&&await $t("unreachPause",3e3,()=>U(()=>y.PlayState.pause())),z("error",E==="upload"?"Morceau import\\xE9 par un autre : pas accessible avec ton compte":"Morceau pas disponible avec ton compte")}return z("error","Impossible de lire ce morceau ici \\xB7 \\xAB Me resynchroniser \\xBB pour r\\xE9essayer")}return Wt("load")<(C?4e3:1e3)&&!At?z("syncing","Changement de morceau\\u2026"):(gt.load=Date.now(),At=!1,Dn(o,C?`nouvel essai ${C+1}`:"la salle a chang\\xE9 de morceau"),z("syncing","Chargement du morceau\\u2026"))}let p=e.waiting;if(p&&p.uid===o.uid)return t.playing?(await $t("waitPause",800,()=>U(()=>y.PlayState.pause())),z("syncing","D\\xE9part synchronis\\xE9\\u2026")):Math.abs(t.position-a)>350&&t.position>300?(await $t("waitSeek",1200,()=>U(()=>y.PlayState.seek(Math.max(0,a)/1e3))),z("syncing","D\\xE9part synchronis\\xE9\\u2026")):(fe!==p.uid&&(fe=p.uid,N(`pr\\xEAt pour ${o.id}`),b({type:"ready",uid:p.uid})),z("syncing",`En attente des autres (${p.ready}/${p.total})\\u2026`));if(e.playing&&a<0){if(jn!==o.uid){jn=o.uid;let S=o.uid;N(`d\\xE9part programm\\xE9 dans ${Math.round(-a)} ms`),setTimeout(()=>{R()?.uid===S&&m.room?.playing&&U(()=>y.PlayState.play())},Math.max(0,-a))}return z("syncing","D\\xE9part\\u2026")}if(At){At=!1,z("syncing","Resynchronisation\\u2026"),Dn(o,"resynchronisation");return}if(zt())return z("syncing","Calage\\u2026");let x=e.playing&&l>0&&a>l-1500;if(e.playing!==t.playing&&!x)return z("syncing",e.playing?"Reprise\\u2026":"Pause\\u2026"),$t(e.playing?"resume":"pause",1500,()=>U(()=>e.playing?y.PlayState.play():y.PlayState.pause()));Ln(e.queue[e.current+1]);let g=t.position-a;if(!e.playing&&t.position<500)return z("synced","En pause");if(Date.now()-_e<1200||Date.now()-Ge<1200)return z("syncing","Calage\\u2026");let L=a<8e3?450:Date.now()-_e<4e3?2e3:900;if(Math.abs(g)>L&&(!l||a<l-2500))return z("syncing",`Recalage (${(g/1e3).toFixed(1)} s)`),$t("seek",2500,()=>{N(`recalage de ${(g/1e3).toFixed(1)} s`),U(()=>y.PlayState.seek((a+(e.playing?u.seekLatencyMs:0))/1e3))});z("synced",`\\xC9cart ${(g/1e3).toFixed(1)} s`)}finally{Be=!1}}}(0,y.safeInterval)(I,()=>{Yn()},400);var Jn=()=>{Yn()};var er="tidalsync:avatar",nr=()=>Ut(u.serverUrl).replace(/^ws/i,"http").replace(/\\/+$/,""),Re=t=>t?typeof t=="object"?Re(t.url??t.href??t.id??t.uuid??t["320x320"]??t["750x750"]??Object.values(t).find(e=>typeof e=="string")):typeof t!="string"?null:/^https?:\\/\\//.test(t)?/\\.(jpe?g|png|webp)(\\?|$)|images\\.tidal|resources\\.tidal|profile/i.test(t)?t:null:/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t)?`https://resources.tidal.com/images/${t.replace(/-/g,"/")}/320x320.jpg`:null:null,or=["picture","profilePicture","profileImage","image","imageUrl","avatar","pictureUrl","imageId"],et=t=>{if(!t||typeof t!="object")return null;for(let e of or){let o=Re(t[e]);if(o)return o}return null};function rr(t,e){let o=new Set,r=(s,a)=>{if(!s||typeof s!="object"||a>6||o.has(s))return null;o.add(s);let l=s.id??s.userId??s.uid;if(l!=null&&String(l)===e){let i=et(s)??et(s.profile)??et(s.meta);if(i)return i}if(s[e]&&typeof s[e]=="object"){let i=et(s[e])??et(s[e].profile)??et(s[e].meta);if(i)return i}for(let i of Object.keys(s)){if(i==="playQueue"||i==="content"||i==="entities"&&a>1)continue;let c=r(s[i],a+1);if(c)return c}return null};return r(t?.user,0)??r(t?.userProfiles,0)??r(t?.profiles,0)??r(t,0)}function sr(){let t=Array.from(document.querySelectorAll("img"));for(let e of t){let o=e.currentSrc||e.src;if(!/tidal\\.com\\/images|images\\.tidal|profile/i.test(o))continue;let r=e.closest("button, a, [role=button], [data-test], [class*=rofile], [class*=vatar], [class*=ccount]"),s=`${r?.getAttribute("aria-label")??""} ${r?.getAttribute("data-test")??""} ${r?.className??""} ${e.alt} ${e.className}`;if(/profil|avatar|account|compte|user/i.test(s))return o}return null}var Zt="",Rt="",lt=t=>typeof t=="string"&&t.trim()&&!t.includes("@")?t.trim().slice(0,32):"";function Xn(t){let e=lt(t?.name)||lt(t?.profileName)||lt(t?.data?.attributes?.name)||lt(t?.data?.attributes?.username)||lt(t?.username)||lt([t?.firstName,t?.lastName].filter(Boolean).join(" "));e&&(Rt=e)}async function ar(){try{let t=yt.redux.store.getState(),e=t?.user?.meta??{},o=String(e.id??t?.session?.userId??""),r=lt(e.profileName)||lt(t?.userProfiles?.[o]?.name)||lt(e.firstName);if(r)return r;if(Rt)return Rt;if(!o)return"";let s={};try{s=await yt.TidalApi.getAuthHeaders()}catch{}let a=(()=>{try{return yt.TidalApi.queryArgs()}catch{return"countryCode=US"}})();for(let l of[`https://api.tidal.com/v2/profiles/${o}?${a}`,`https://api.tidal.com/v1/users/${o}?${a}`])try{let i=await fetch(l,{headers:s});if(i.ok&&Xn(await i.json()),Rt)return Rt}catch{}}catch{}return""}var Gn=()=>Zt;async function tn(){let t=[];try{let e=yt.redux.store.getState(),o=String(e?.user?.meta?.id??e?.session?.userId??e?.user?.id??"");if(!o)t.push("pas d\'identifiant de compte");else{let s=rr(e,o);if(s)return Zt="\\xE9tat Tidal",s;t.push("\\xE9tat Tidal : rien");let a={};try{a=await yt.TidalApi.getAuthHeaders()}catch{}let l=(()=>{try{return yt.TidalApi.queryArgs()}catch{return"countryCode=US"}})();for(let i of[`https://api.tidal.com/v2/profiles/${o}?${l}`,`https://api.tidal.com/v1/users/${o}?${l}`,`https://api.tidal.com/v2/profiles/me?${l}`,`https://openapi.tidal.com/v2/userPublicProfiles/${o}?${l}&include=profileArt`,`https://desktop.tidal.com/v2/profiles/${o}?${l}`])try{let c=await fetch(i,{headers:a}),d=i.split("?")[0].replace("https://","");if(!c.ok){t.push(`${d} ${c.status}`);continue}let p=await c.json();Xn(p);let x=et(p)??et(p?.data)??et(p?.data?.attributes)??et(p?.profile)??(Array.isArray(p?.included)?p.included.map(g=>Re(g?.attributes?.files?.[0]?.href)??et(g?.attributes)).find(Boolean):null);if(x)return Zt=d,x;t.push(`${d} : pas de photo (${Object.keys(p??{}).slice(0,8).join(",")})`)}catch(c){t.push(`erreur ${c?.message??c}`)}}let r=sr();if(r)return Zt="page",r;t.push("page : rien")}catch(e){t.push(`erreur ${e?.message??e}`)}return Zt=t.join(" \\xB7 "),null}function en(t){return new Promise((e,o)=>{if(!/^image\\//.test(t.type))return o(new Error("Ce fichier n\'est pas une image"));let r=URL.createObjectURL(t),s=new Image;s.onload=()=>{let l=document.createElement("canvas");l.width=l.height=160;let i=Math.min(s.naturalWidth,s.naturalHeight);l.getContext("2d").drawImage(s,(s.naturalWidth-i)/2,(s.naturalHeight-i)/2,i,i,0,0,160,160),URL.revokeObjectURL(r),e(l.toDataURL("image/jpeg",.86))},s.onerror=()=>{URL.revokeObjectURL(r),o(new Error("Image illisible"))},s.src=r})}async function ir(t){try{let e=await(await fetch(t)).blob();return/^image\\//.test(e.type)?await en(new File([e],"photo",{type:e.type})):null}catch{return null}}var te=t=>/^https:\\/\\/(cdn\\.discordapp\\.com|media\\.discordapp\\.net)\\/\\S+$/i.test(t.trim()),Ze=null;function Zn(t){Ze?.(t),Ze=null}async function nn(t=!1){let e=u.avatarSource||"tidal",o="";if(e==="tidal"?(o=await tn()??"",N(o?`Photo Tidal trouv\\xE9e (${Gn()})`:`Photo Tidal introuvable : ${Gn()}`),o&&(o=await ir(o)??o)):e==="photo"?o=u.avatarPhoto||"":e==="discord"&&(o=te(u.avatarDiscord||"")?u.avatarDiscord.trim():""),m.conn!=="online")return;t&&(Ze=s=>{s.ok?e==="tidal"&&!o?v("Photo Tidal introuvable : importe une photo dans \\u2699 (Photo de profil \\u2192 Importer). Initiales affich\\xE9es en attendant.","info"):v("Photo de profil mise \\xE0 jour","info"):v(`Photo de profil : ${s.error??"\\xE9chec"}`)});let r=await ar();N(r?`Pseudo Tidal : ${r}`:"Pseudo Tidal introuvable"),b({type:"avatar",url:o,tidalName:r})}function we(t){u.avatarSource=t,window.dispatchEvent(new Event(er)),nn(!0)}var Xt=new Map;function Rn(t,e,o){let r=`${t}/${e}/${o}`,s=Xt.get(r);return s||(s=(async()=>{try{let a=await fetch(`${nr()}/avatar/${t}/${encodeURIComponent(e)}?v=${o}`);if(!a.ok)return null;let l=await a.blob();return await new Promise((i,c)=>{let d=new FileReader;d.onload=()=>i(String(d.result)),d.onerror=c,d.readAsDataURL(l)})}catch{return null}})(),Xt.set(r,s),Xt.size>200&&Xt.delete(Xt.keys().next().value)),s}var to=()=>{},eo=t=>to=t,no=()=>!!document.querySelector(".ts-root"),dt=null;function oo(t,e,o="#33ffee"){(!dt||!dt.isConnected)&&(dt=document.createElement("div"),dt.id="ts-notify",(document.body??document.documentElement).appendChild(dt));let r=document.createElement("div");r.className="ts-notif";let s=document.createElement("b");s.textContent=t,s.style.color=o;let a=document.createElement("span");for(a.textContent=e,r.append(s,a),r.onclick=()=>{to(),r.remove()},dt.appendChild(r);dt.children.length>3;)dt.firstElementChild?.remove();setTimeout(()=>r.classList.add("ts-notif-out"),5200),setTimeout(()=>r.remove(),5600)}var ro=()=>dt?.remove();var qt=Q(vt()),lr="https://desktop.tidal.com/v1",dr=()=>{try{return qt.TidalApi.queryArgs()}catch{return`countryCode=${qt.redux.store.getState().session?.countryCode??"FR"}&deviceType=DESKTOP`}},so=()=>String(qt.redux.store.getState().session?.userId??"");async function ee(t,e,o,r={}){let s={...await qt.TidalApi.getAuthHeaders(),...r},a;o&&(s["content-type"]="application/x-www-form-urlencoded",a=new URLSearchParams(o).toString());let l=await fetch(`${lr}${e}${e.includes("?")?"&":"?"}${dr()}`,{method:t,headers:s,body:a});if(!l.ok)throw new Error(`Tidal ${l.status}`);return l}var cr=t=>t?.cover?`https://resources.tidal.com/images/${String(t.cover).replace(/-/g,"/")}/320x320.jpg`:void 0,ur=t=>({id:String(t.id),title:t.title+(t.version?` (${t.version})`:""),artist:t.artists?.map(e=>e.name).join(", ")||t.artist?.name,duration:(t.duration??0)*1e3,cover:cr(t.album)});async function ao(t,e=[],o=8){let s=await(await ee("GET",`/tracks/${t}/radio?limit=50`)).json(),a=new Set(e.map(String));a.add(String(t));let l=[];for(let i of s.items??[]){let c=i.item??i;if(!(!c?.id||a.has(String(c.id))||c.streamReady===!1||c.allowStreaming===!1)&&(a.add(String(c.id)),l.push(ur(c)),l.length>=o))break}return l}async function io(t){let e=so();if(!e)throw new Error("compte introuvable");await ee("POST",`/users/${e}/favorites/tracks`,{trackIds:String(t),onArtifactNotFound:"FAIL"})}async function lo(t,e,o=""){let r=so();if(!r)throw new Error("compte introuvable");let a=(await(await ee("POST",`/users/${r}/playlists`,{title:t,description:o})).json()).uuid;if(!a)throw new Error("cr\\xE9ation refus\\xE9e");let l=[...new Set(e.map(String))];for(let i=0;i<l.length;i+=50){let d=(await ee("GET",`/playlists/${a}`)).headers.get("etag")??"*";await ee("POST",`/playlists/${a}/items`,{trackIds:l.slice(i,i+50).join(","),onDupes:"SKIP",onArtifactNotFound:"SKIP"},{"If-None-Match":d})}return a}var co="",uo="",po="",mo=0,M=null,Nt=null,on=0,St=0,ne=1/0,pr=0,ke=0,W=u.lastSnapshot??null,go=0;function mr(){let t=m.room;t&&(W={code:t.code,name:t.name,isPublic:t.isPublic,settings:t.settings,queue:t.queue.slice(-300),current:t.current-Math.max(0,t.queue.length-300),ended:t.ended,playing:t.playing,startedAt:t.startedAt,pausedPos:t.pausedPos,history:t.history.slice(-20),savedAt:Date.now()},Date.now()-go>5e3&&(go=Date.now(),u.lastSnapshot=W))}function gr(t){if(!W||W.code!==t)return;let e=W.playing?Ue()-W.startedAt:W.pausedPos,o=W.playing,r=W.queue?.[W.current];return(Date.now()-(W.savedAt??0)>6*36e5||r?.duration&&e>r.duration-1e3)&&(e=0,o=!1),{...W,playing:o,pos:Math.max(0,e)}}var Ut=t=>{let e=(t||ct).trim().replace(/\\/+$/,"");return/^wss?:\\/\\//i.test(e)||(e=e.replace(/^https?:\\/\\//i,""),e=(/^(localhost|127\\.|192\\.168\\.|10\\.|172\\.(1[6-9]|2\\d|3[01])\\.)/.test(e)?"ws://":"wss://")+e),e},fr=t=>t.replace(/^ws/i,"http"),br=t=>/^ws:\\/\\/(localhost|127\\.0\\.0\\.1|\\[::1\\])(:|\\/|$)/i.test(t),fo=()=>!!M;function rn(){try{let t=Tt.redux.store.getState().user?.meta;return(t?.profileName||t?.firstName||"").slice(0,24)}catch{return""}}var xr=400*1024;function b(t){if(Nt?.readyState!==1)return;let e=t;if((e.type==="add"||e.type==="addNext")&&Array.isArray(e.tracks)&&e.tracks.length>100){let r=[];for(let s=0;s<e.tracks.length;s+=100)r.push(e.tracks.slice(s,s+100));e.type==="addNext"&&r.reverse();for(let s of r)b({...e,tracks:s});return}e.type==="playNow"&&Array.isArray(e.rest)&&e.rest.length>100&&(e.rest=e.rest.slice(0,100));let o=JSON.stringify(e);if(o.length>xr){console.warn("[TidalSync] message trop gros, pas envoy\\xE9 :",e.type,o.length);return}Nt.send(o)}async function Ft(){V({loading:!0});try{let e=await(await fetch(fr(Ut(u.serverUrl))+"/rooms",{cache:"no-store"})).json();V({rooms:e.rooms||[],loading:!1,error:""})}catch{V({loading:!1,error:"Serveur injoignable pour l\'instant (il se r\\xE9veille peut-\\xEAtre, r\\xE9essaie dans quelques secondes)."})}}function yr(t,e,o){u.lastCode===t&&u.recent?.[0]?.name===e||(u.lastCode=t,u.lastPassword=o,u.recent=[{code:t,name:e},...(u.recent||[]).filter(r=>r.code!==t)].slice(0,6))}function hr(t){switch(t.type){case"pong":{let e=Date.now(),o=e-t.t;m.rtt=o,o<=ne*1.5+5&&(ne=Math.min(ne,o),k({offset:t.s-(t.t+e)/2}));return}case"welcome":{on=0,ke=Date.now(),M&&(M.action={type:"join",code:t.code,password:M.action.password}),Array.isArray(t.reactions)&&(m.reactionList=t.reactions),k({you:t.you,conn:"online",connMsg:"",chat:t.chat||[],unread:0}),V({pending:"",passwordFor:"",error:""});return}case"state":{if(t.room?.same){if(!m.room?.queue)return;t.room.queue=m.room.queue,t.room.history=m.room.history}ne===1/0&&(m.offset=t.serverNow-Date.now()),t.room?.code&&M&&yr(t.room.code,t.room.name,M.action.password);{let e=t.room,o=e?[e.current,e.queue?.[e.current]?.uid,e.playing,e.startedAt,e.pausedPos,e.waiting?.uid,e.waiting?.ready].join("|"):"";k({room:t.room}),e&&(e.code!==po||ke>mo)&&(po=e.code,mo=Date.now(),nn()),o!==uo&&(uo=o,Jn())}if(mr(),t.room?.code){let e=!!(u.discordAutoPost&&u.discordWebhook),o=`${t.room.code}|${ke}|${e?u.discordWebhook:""}`;o!==co&&(co=o,b({type:"discordConfig",webhook:e?u.discordWebhook.trim():"",auto:e}))}return}case"radioNeeded":{if(m.room?.hostId!==m.you)return;ao(String(t.seed),t.exclude||[]).then(e=>e.length&&b({type:"add",radio:!0,tracks:e})).catch(e=>{K.err.withContext("radio")(e),v("Mode radio : impossible de trouver des morceaux similaires pour l\'instant.")});return}case"chat":{let e=t.entry;if(k({chat:[...m.chat.slice(-199),e],unread:m.unread+(e.system?0:1)}),e.system&&(e.kind==="join"||e.kind==="leave"||e.kind==="host")&&Date.now()-ke>1500&&v(e.text,"info"),!e.system&&e.fromId!==m.you){let o=ue(e.text);no()?o&&v(`${e.from} t\'a mentionn\\xE9 : ${e.text}`,"info"):oo(o?`${e.from} t\'a mentionn\\xE9`:e.from,e.text,Mt(e.fromId||e.from))}return}case"reaction":{let e={id:++pr,emoji:t.emoji,from:t.from,x:10+Math.random()*80,t:Date.now()};k({reactions:[...m.reactions.filter(o=>Date.now()-o.t<3e3),e]});return}case"avatarResult":Zn(t);return;case"discordResult":Cn(t);return;case"reportSaved":k({reportId:String(t.id||"")}),v(`Rapport envoy\\xE9 \\xB7 code ${t.id}`,"info");return;case"rooms":return V({rooms:t.rooms||[]});case"searchResults":return k({results:t});case"error":if(t.fatal){let e=M?.action.type==="join"?M.action.code:"";M=null,Se(),t.code==="needPassword"||t.code==="badPassword"?(k({conn:"off",room:null,connMsg:""}),V({pending:"",passwordFor:e,error:t.code==="badPassword"?t.msg:""})):(t.code==="notFound"&&u.lastCode===e&&(u.lastCode=""),k({conn:"error",connMsg:t.msg,room:null}),V({pending:""}))}else v(t.msg);return}}function vr(){if(!M)return;let t=M.action.type==="join"?gr(M.action.code):void 0;b({...M.action,name:M.name,caps:["delta"],...t?{restore:t}:{}}),b({type:"ping",t:Date.now()})}function wr(){if(Nt=null,k({room:null}),!M){m.conn!=="error"&&k({conn:"off"});return}let t=Math.min(15e3,1e3*2**on++);k({conn:"reconnecting",connMsg:`reconnexion dans ${Math.round(t/1e3)} s`});let e=St;(0,Tt.safeTimeout)(I,()=>e===St&&M&&bo(),t)}function Se(){St++;try{Nt?.close()}catch{}Nt=null}function bo(){if(!M)return;Se();let t=++St;if(ne=1/0,k({conn:"connecting",connMsg:""}),M.url.startsWith("ws://")&&!br(M.url))return M=null,V({pending:""}),k({conn:"error",connMsg:"Le plugin a besoin d\'un serveur s\\xE9curis\\xE9 (wss://), par exemple h\\xE9berg\\xE9 en ligne."});try{Nt=new WebSocket(M.url)}catch{return M=null,V({pending:""}),k({conn:"error",connMsg:"Adresse du serveur invalide"})}let e=Nt;e.onopen=()=>t===St&&vr(),e.onmessage=o=>{if(t===St)try{hr(JSON.parse(String(o.data)))}catch(r){K.err.withContext("onMessage")(r)}},e.onclose=()=>t===St&&wr()}function xo(t,e){u.name=t.trim().slice(0,24),M={url:Ut(u.serverUrl),name:u.name||rn()||"Anonyme",action:e},on=0,k({chat:[],unread:0,conn:"connecting",connMsg:""}),V({pending:e.type,error:""}),bo()}var yo=(t,e,o,r)=>xo(t,{type:"create",roomName:e.trim(),isPublic:o,password:r}),Ne=(t,e,o="")=>xo(t,{type:"join",code:e.trim().toUpperCase(),password:o});function sn(){b({type:"leave"}),W=null,u.lastSnapshot=null,M=null,u.lastCode="",Se(),k({conn:"off",connMsg:"",room:null,follow:!1,chat:[]}),V({pending:""}),Ft()}async function an(t){let e=!1;try{let o=document.createElement("textarea");o.value=t,o.setAttribute("readonly",""),o.style.cssText="position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;",document.body.appendChild(o),o.focus(),o.select(),e=document.execCommand("copy"),o.remove()}catch{}if(!e)try{await navigator.clipboard.writeText(t),e=!0}catch{}return e}var kr=()=>{let t=m.room;return t?`\\u{1F3A7} Rejoins-moi sur TidalSync ! Salle \\xAB ${t.name} \\xBB \\u2014 code ${t.code}${t.locked?" (demande-moi le mot de passe)":""}.\nDans Tidal : bouton TidalSync en bas \\xE0 droite (ou Ctrl+Shift+Y) \\u2192 \\xAB Rejoindre avec un code \\xBB.`:""};async function Te(){let t=m.room;t&&(await an(kr())?v("Invitation copi\\xE9e : colle-la sur Discord !","info"):v(`Copie impossible. Code de la salle : ${t.code}`))}(0,Tt.safeInterval)(I,()=>b({type:"ping",t:Date.now(),rtt:m.rtt??void 0}),4e3);I.add(()=>{M=null,Se()});function ho(){let t=xt(),e=Tt.redux.store.getState().playQueue??{},o=(e.elements??[]).slice(0,12).map((s,a)=>`${a===e.currentIndex?">":""}${s.mediaItemId}${s.context?.type==="UNKNOWN"?"":"/"+s.context?.type}`),r=`v4 \\xB7 Tidal joue ${t.trackId??"rien"} (${t.playing?"lecture":"pause"} ${Math.round(t.position)} ms) \\xB7 file Tidal ${o.join(" ")} \\xB7 suivi auto ${u.autoFollow?"oui":"non"} \\xB7 DJ ${m.follow?"oui":"non"} \\xB7 latence ${u.seekLatencyMs} ms`;b({type:"report",info:r,log:Kn().join(`\n`).slice(-4e4)}),v("Envoi du rapport\\u2026","info")}var n=Q(ie());var Sr={elegant:{family:"TS Serif",file:"dm-serif-italic.woff2",style:"italic"},impact:{family:"TS Anton",file:"anton.woff2"},doux:{family:"TS Fredoka",file:"fredoka.woff2",weight:"600"},pop:{family:"TS Bricolage",file:"bricolage.woff2",weight:"800"},retro:{family:"TS Typewriter",file:"special-elite.woff2"},neon:{family:"TS Righteous",file:"righteous.woff2"},brut:{family:"TS Archivo",file:"archivo-black.woff2"},aerien:{family:"TS Space",file:"space-grotesk-light.woff2",weight:"300"}},vo=new Map;function ko(t){let e=vo.get(t);if(e)return e;let o=Sr[t];return e=(async()=>{try{let r=Ut(u.serverUrl).replace(/^ws/,"http").replace(/\\/+$/,""),s=await fetch(`${r}/fonts/${o.file}`);if(!s.ok)return!1;let a=new FontFace(o.family,await s.arrayBuffer(),{style:o.style??"normal",weight:o.weight??"400"});return await a.load(),document.fonts.add(a),!0}catch{return!1}})(),vo.set(t,e),e}var wo=new Map,Nr=(t,e,o)=>"#"+[t,e,o].map(r=>Math.round(r).toString(16).padStart(2,"0")).join("");function Tr(t,e,o){let r=Math.max(t,e,o),s=Math.min(t,e,o),a=r-s,l=0;return a&&(l=r===t?(e-o)/a%6:r===e?(o-t)/a+2:(t-e)/a+4),{h:(l*60+360)%360,s:r?a/r:0,v:r/255}}function So(t){if(!t)return Promise.resolve(null);let e=wo.get(t);return e||(e=new Promise(o=>{let r=new Image;r.crossOrigin="anonymous",r.onload=()=>{try{let a=document.createElement("canvas");a.width=a.height=32;let l=a.getContext("2d",{willReadFrequently:!0});l.drawImage(r,0,0,32,32);let i=l.getImageData(0,0,32,32).data,c=[],d=0,p=0,x=0,g=0,L=0,S=new Array(12).fill(0),$=Array.from({length:12},()=>[0,0,0,0]);for(let h=0;h<i.length;h+=4){let j=i[h],Ee=i[h+1],Pe=i[h+2],cn=(.2126*j+.7152*Ee+.0722*Pe)/255,Z=Tr(j,Ee,Pe);if(c.push(cn),d+=cn,p+=Z.s,Z.s>.45&&Z.v>.45){x++;let un=Math.floor(Z.h/30)%12;S[un]++;let se=$[un];se[0]+=j,se[1]+=Ee,se[2]+=Pe,se[3]++,Z.v>.6&&g++}Z.h>=20&&Z.h<=55&&Z.s>.18&&Z.s<.65&&Z.v>.25&&Z.v<.85&&L++}let C=c.length,E=d/C,T=p/C,B=Math.sqrt(c.reduce((h,j)=>h+(j-E)**2,0)/C),w=0;for(let h=0;h<32;h++)for(let j=1;j<32;j++)w+=Math.abs(c[h*32+j]-c[h*32+j-1]);w/=992;let P=S.filter(h=>h>C*.03).length,G=x/C,X=L/C,at=c.filter(h=>h<.22).length/C,_;T<.09?_=E>.72?"aerien":B>.2?"brut":"elegant":at>.55&&G>.06&&g/C>.05&&T>.2?_="neon":X>.5&&P<=2&&T>.2&&T<.75?_="retro":P<=2&&G>.25&&at>.3?_="impact":E>.8&&T<.12?_="aerien":E>.6&&T<.45?_="doux":P>=3&&G>.25?_="pop":B>.27?_="impact":E<.32&&T<.35?_="elegant":G>.35?_="pop":_=B>.2?"impact":"elegant";let f=$.map(h=>h[3]?{n:h[3],hex:Nr(h[0]/h[3],h[1]/h[3],h[2]/h[3])}:null).filter(h=>!!h).sort((h,j)=>j.n-h.n).slice(0,3).map(h=>h.hex);o({style:_,colors:f,glow:f[0]??"#22d3ee"})}catch{o(null)}},r.onerror=()=>o(null),r.src=t}),wo.set(t,e),e)}var Ie=t=>{let e=Math.max(0,(t||0)/1e3);return`${Math.floor(e/60)}:${String(Math.floor(e%60)).padStart(2,"0")}`},Cr={synced:"Synchro",syncing:"Synchronisation\\u2026",noTidal:"Tidal non d\\xE9tect\\xE9",connecting:"Connexion\\u2026",idle:"En attente"},D=(...t)=>t.filter(Boolean).join(" "),dn=t=>{let[,e]=n.default.useReducer(o=>o+1,0);n.default.useEffect(()=>{let o=setInterval(e,t);return()=>clearInterval(o)},[t])},Ce=new Map;function Ir(t){let[e,o]=n.default.useState(t?Ce.get(t)??null:null);return n.default.useEffect(()=>{if(!t)return o(null);if(Ce.has(t))return o(Ce.get(t));let r=new Image;r.crossOrigin="anonymous",r.onload=()=>{try{let s=document.createElement("canvas");s.width=s.height=24;let a=s.getContext("2d");a.drawImage(r,0,0,24,24);let l=a.getImageData(0,0,24,24).data,i={s:-1,r:51,g:255,b:238};for(let p=0;p<l.length;p+=4){let x=l[p],g=l[p+1],L=l[p+2],S=Math.max(x,g,L),$=Math.min(x,g,L),E=(S?(S-$)/S:0)*(S/255)*(S>60?1:.2);E>i.s&&(i={s:E,r:x,g,b:L})}let c=Math.max(1,170/Math.max(1,i.r,i.g,i.b)),d=`rgb(${Math.min(255,i.r*c)|0}, ${Math.min(255,i.g*c)|0}, ${Math.min(255,i.b*c)|0})`;Ce.set(t,d),o(d)}catch{o(null)}},r.onerror=()=>o(null),r.src=t},[t]),e}var Ct=({id:t,name:e,size:o=30})=>{let r=A(),a=(t?r.room?.members.find(d=>d.id===t):void 0)?.avatar,l=r.room?.code,[i,c]=n.default.useState(null);return n.default.useEffect(()=>{let d=!0;return c(null),a&&l&&t&&Rn(l,t,a).then(p=>d&&c(p)),()=>{d=!1}},[a,l,t]),n.default.createElement("span",{className:D("ts-avatar",i&&"ts-avatar-img"),style:{width:o,height:o,fontSize:Math.round(o*.4),background:i?void 0:Mt(t||e)},title:e},i?n.default.createElement("img",{src:i,alt:"",draggable:!1}):qe(e))};var oe=({src:t,size:e=44,playing:o})=>n.default.createElement("div",{className:"ts-th",style:{width:e,height:e,backgroundImage:t?`url("${t}")`:void 0}},!t&&"\\u266A",o&&n.default.createElement("span",{className:"ts-eq"},n.default.createElement("i",null),n.default.createElement("i",null),n.default.createElement("i",null))),H=(t,e=18,o=!1)=>n.default.createElement("svg",{"aria-hidden":"true",width:e,height:e,viewBox:"0 0 24 24",fill:o?"currentColor":"none",stroke:o?"none":"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"},t),O={prev:(t=22)=>H(n.default.createElement("path",{d:"M6 5h2v14H6zM20 5v14L9 12z"}),t,!0),next:(t=22)=>H(n.default.createElement("path",{d:"M16 5h2v14h-2zM4 5v14l11-7z"}),t,!0),play:(t=26)=>H(n.default.createElement("path",{d:"M7 4.5v15l13-7.5z"}),t,!0),pause:(t=26)=>H(n.default.createElement("path",{d:"M6 4h4v16H6zM14 4h4v16h-4z"}),t,!0),gear:(t=18)=>H(n.default.createElement(n.default.Fragment,null,n.default.createElement("circle",{cx:"12",cy:"12",r:"3"}),n.default.createElement("path",{d:"M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"})),t),copy:(t=14)=>H(n.default.createElement(n.default.Fragment,null,n.default.createElement("rect",{x:"9",y:"9",width:"12",height:"12",rx:"2"}),n.default.createElement("path",{d:"M5 15V5a2 2 0 0 1 2-2h10"})),t),grip:(t=14)=>H(n.default.createElement(n.default.Fragment,null,n.default.createElement("circle",{cx:"9",cy:"6",r:"1.6"}),n.default.createElement("circle",{cx:"15",cy:"6",r:"1.6"}),n.default.createElement("circle",{cx:"9",cy:"12",r:"1.6"}),n.default.createElement("circle",{cx:"15",cy:"12",r:"1.6"}),n.default.createElement("circle",{cx:"9",cy:"18",r:"1.6"}),n.default.createElement("circle",{cx:"15",cy:"18",r:"1.6"})),t,!0),check:(t=16)=>H(n.default.createElement("path",{d:"M20 6 9 17l-5-5"}),t),load:(t=16)=>H(n.default.createElement("path",{d:"M21 12a9 9 0 1 1-6.2-8.6"}),t),start:(t=16)=>H(n.default.createElement("path",{d:"M5 3l14 9-14 9V3z"}),t),wait:(t=16)=>H(n.default.createElement(n.default.Fragment,null,n.default.createElement("circle",{cx:"12",cy:"12",r:"10"}),n.default.createElement("path",{d:"M12 6v6l4 2"})),t),warn:(t=16)=>H(n.default.createElement(n.default.Fragment,null,n.default.createElement("path",{d:"M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"}),n.default.createElement("path",{d:"M12 9v4M12 17h.01"})),t),sync:(t=16)=>H(n.default.createElement(n.default.Fragment,null,n.default.createElement("path",{d:"M21 12a9 9 0 0 1-15.5 6.3L3 16"}),n.default.createElement("path",{d:"M3 12a9 9 0 0 1 15.5-6.3L21 8"}),n.default.createElement("path",{d:"M21 3v5h-5M3 21v-5h5"})),t),more:(t=14)=>H(n.default.createElement(n.default.Fragment,null,n.default.createElement("circle",{cx:"5",cy:"12",r:"2"}),n.default.createElement("circle",{cx:"12",cy:"12",r:"2"}),n.default.createElement("circle",{cx:"19",cy:"12",r:"2"})),t,!0)};function Mr(t){if(t.conn!=="online")return{kind:t.conn==="connecting"||t.conn==="reconnecting"?"load":"err",label:t.connMsg||(t.conn==="connecting"?"Connexion\\u2026":"Hors ligne")};let e=t.syncMsg||"";if(t.sync==="error"||t.sync==="noTidal")return{kind:"err",label:t.sync==="noTidal"?"Tidal non d\\xE9tect\\xE9":"Lecture impossible"};if(/^En attente des autres/.test(e))return{kind:"wait",label:e.replace("En attente des autres","En attente").replace(/\\((\\d+)\\/(\\d+)\\)\u2026/,"\\xB7 $1/$2 pr\\xEAts")};if(/^D\xE9part/.test(e))return{kind:"start",label:"D\\xE9part\\u2026"};if(t.sync==="synced"){let o=e.match(/^\xC9cart (-?[\\d.]+) s/);return o?{kind:"ok",label:`Synchronis\\xE9 \\xB7 ${Math.abs(Number(o[1])).toFixed(1).replace(".",",")} s`}:{kind:"ok",label:e||"Synchronis\\xE9"}}return{kind:"load",label:e||"Synchronisation\\u2026"}}function No(){let t=A(),e=Mr(t),o={ok:O.check(15),load:O.load(15),start:O.start(15),wait:O.wait(15),err:O.warn(15)}[e.kind];return n.default.createElement("span",{className:D("ts-syncpill",`ts-sp-${e.kind}`),role:"status",title:t.syncMsg||""},n.default.createElement("span",{className:D("ts-sp-icon",e.kind==="load"&&"ts-spin")},o),e.label)}var nt={plus:"\\uFF0B",lock:"\\u{1F512}",globe:"\\u{1F310}",gear:"\\u2699",copy:"\\u29C9",prev:"\\u23EE",next:"\\u23ED",sync:"\\u27F3",shuffle:"\\u2928",crown:"\\u{1F451}"};function Me({title:t,onClose:e,children:o}){return n.default.useEffect(()=>{let r=s=>s.key==="Escape"&&e();return window.addEventListener("keydown",r),()=>window.removeEventListener("keydown",r)},[e]),n.default.createElement("div",{className:"ts-modal-bg",onMouseDown:r=>r.target===r.currentTarget&&e()},n.default.createElement("div",{className:"ts-modal"},n.default.createElement("div",{className:"ts-modal-head"},n.default.createElement("h3",null,t),n.default.createElement("button",{className:"ts-icon",onClick:e},"\\u2715")),o))}function ht({value:t,options:e,onChange:o}){return n.default.createElement("div",{className:"ts-seg"},e.map(([r,s])=>n.default.createElement("button",{key:r,className:D(r===t&&"ts-on"),onClick:()=>o(r)},s)))}function Er(){let t=A(),e=t.lobby,[o,r]=n.default.useState(u.name||rn()),[s,a]=n.default.useState(""),[l,i]=n.default.useState(!0),[c,d]=n.default.useState(""),[p,x]=n.default.useState(""),[g,L]=n.default.useState(""),[S,$]=n.default.useState(u.serverUrl||ct),[C,E]=n.default.useState(""),[T,B]=n.default.useState(u.recent||[]),w=f=>{let h=f?T.filter(j=>j.code!==f):[];u.recent=h,(!f||u.lastCode===f)&&(u.lastCode="",u.lastPassword=""),B(h)};n.default.useEffect(()=>{Ft();let f=setInterval(Ft,6e3);return()=>clearInterval(f)},[]);let P=!!e.pending||t.conn==="connecting",G=()=>o.trim()?(E(""),!1):(E("Choisis un pseudo."),!0),X=()=>!G()&&yo(o,s||`Salle de ${o.trim()}`,l,c),at=(f,h="")=>!G()&&f.trim()&&Ne(o,f,h),_=()=>{u.serverUrl=S.trim()||ct,Ft()};return n.default.createElement("div",{className:"ts-lobby"},n.default.createElement("div",{className:"ts-hero-title"},n.default.createElement("div",{className:"ts-logo-big"},"Tidal",n.default.createElement("span",null,"Sync")),n.default.createElement("p",null,"\\xC9coutez la m\\xEAme musique, au m\\xEAme moment. Chacun avec son Tidal.")),n.default.createElement("div",{className:"ts-namebar"},n.default.createElement(Ct,{id:o,name:o||"?",size:40}),n.default.createElement("div",{style:{flex:1}},n.default.createElement("label",null,"Ton pseudo"),n.default.createElement("input",{value:o,onChange:f=>r(f.target.value),maxLength:24,placeholder:"Comment les autres te voient"}))),n.default.createElement("div",{className:"ts-lobby-grid"},n.default.createElement("div",{className:"ts-card ts-action"},n.default.createElement("div",{className:"ts-action-icon"},nt.plus),n.default.createElement("h2",null,"Cr\\xE9er une salle"),n.default.createElement("input",{value:s,onChange:f=>a(f.target.value),maxLength:40,placeholder:`Salle de ${o.trim()||"\\u2026"}`}),n.default.createElement(ht,{value:l?"pub":"priv",options:[["pub",`${nt.globe} Publique`],["priv",`${nt.lock} Priv\\xE9e`]],onChange:f=>i(f==="pub")}),n.default.createElement("div",{className:"ts-hint"},l?"Visible dans la liste ci-dessous.":"Invisible : on la rejoint seulement avec le code."),n.default.createElement("input",{type:"password",value:c,onChange:f=>d(f.target.value),maxLength:64,placeholder:"Mot de passe (facultatif)"}),n.default.createElement("button",{className:"ts-primary ts-block",onClick:X,disabled:P},e.pending==="create"?"Cr\\xE9ation\\u2026":"Cr\\xE9er et obtenir le code")),n.default.createElement("div",{className:"ts-card ts-action"},n.default.createElement("div",{className:"ts-action-icon"},"#"),n.default.createElement("h2",null,"Rejoindre avec un code"),n.default.createElement("input",{className:"ts-code-input",value:p,onChange:f=>x(f.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,8)),onKeyDown:f=>f.key==="Enter"&&at(p),placeholder:"K7P2",spellCheck:!1}),n.default.createElement("div",{className:"ts-hint"},"Le code \\xE0 4 caract\\xE8res que ton ami t\'a envoy\\xE9."),n.default.createElement("button",{className:"ts-primary ts-block",onClick:()=>at(p),disabled:P||p.length<3},e.pending==="join"?"Connexion\\u2026":"Rejoindre"),!!T.length&&n.default.createElement("div",{className:"ts-recent"},n.default.createElement("span",{className:"ts-hint"},"R\\xE9centes :"),T.map(f=>n.default.createElement("span",{key:f.code,className:"ts-chip-wrap"},n.default.createElement("button",{className:"ts-chip",onClick:()=>at(f.code,f.code===u.lastCode?u.lastPassword:""),title:`Rejoindre ${f.name} (${f.code})`},f.name," ",n.default.createElement("b",null,f.code)),n.default.createElement("button",{className:"ts-chip-x",onClick:()=>w(f.code),title:"Retirer de la liste"},"\\u2715"))),T.length>1&&n.default.createElement("button",{className:"ts-link",onClick:()=>w()},"Tout effacer")))),(C||t.conn==="error")&&n.default.createElement("div",{className:"ts-banner ts-bad"},C||t.connMsg),t.conn==="connecting"&&n.default.createElement("div",{className:"ts-banner ts-warn"},"Connexion au serveur\\u2026 (jusqu\'\\xE0 une minute s\'il se r\\xE9veille)"),n.default.createElement("div",{className:"ts-card"},n.default.createElement("div",{className:"ts-row",style:{marginBottom:10}},n.default.createElement("h2",{style:{margin:0,flex:1}},"Salles ouvertes"),n.default.createElement("button",{className:"ts-icon",onClick:Ft,title:"Actualiser"},n.default.createElement("span",{className:D(e.loading&&"ts-spin")},nt.sync))),e.error&&n.default.createElement("div",{className:"ts-hint ts-warn-text"},e.error),!e.error&&!e.rooms.length&&n.default.createElement("div",{className:"ts-empty"},"Aucune salle publique pour l\'instant. Cr\\xE9e la premi\\xE8re !"),n.default.createElement("div",{className:"ts-roomlist"},e.rooms.map(f=>n.default.createElement("div",{className:"ts-roomrow",key:f.code,onClick:()=>at(f.code)},n.default.createElement(oe,{src:f.nowPlaying?.cover,size:48,playing:f.playing}),n.default.createElement("div",{className:"ts-meta"},n.default.createElement("div",{className:"ts-t1"},f.name," ",f.locked&&n.default.createElement("span",{title:"Mot de passe"},nt.lock)),n.default.createElement("div",{className:"ts-t2"},f.nowPlaying?.title?`${f.playing?"\\u25B6":"\\u275A\\u275A"} ${f.nowPlaying.title}${f.nowPlaying.artist?" \\u2014 "+f.nowPlaying.artist:""}`:"En attente de musique")),n.default.createElement("div",{className:"ts-stack",title:f.names.join(", ")},f.names.slice(0,4).map((h,j)=>n.default.createElement(Ct,{key:h+j,id:h,name:h,size:24})),n.default.createElement("span",{className:"ts-count"},f.members)),n.default.createElement("button",{className:"ts-ghost"},"Rejoindre"))))),n.default.createElement("details",{className:"ts-advanced"},n.default.createElement("summary",null,"Avanc\\xE9"),n.default.createElement("label",null,"Serveur"),n.default.createElement("div",{className:"ts-row"},n.default.createElement("input",{value:S,onChange:f=>$(f.target.value),placeholder:ct}),n.default.createElement("button",{onClick:_},"Utiliser"))),e.passwordFor&&n.default.createElement(Me,{title:`Salle ${e.passwordFor} : mot de passe`,onClose:()=>V({passwordFor:"",error:""})},n.default.createElement("input",{type:"password",autoFocus:!0,value:g,onChange:f=>L(f.target.value),onKeyDown:f=>f.key==="Enter"&&at(e.passwordFor,g),placeholder:"Mot de passe"}),e.error&&n.default.createElement("div",{className:"ts-hint ts-bad-text"},e.error),n.default.createElement("button",{className:"ts-primary ts-block",style:{marginTop:12},onClick:()=>at(e.passwordFor,g)},"Entrer")))}function Pr({dur:t}){dn(250);let e=Math.max(0,Math.min(pt(),t||1/0)),o=ut(),r=t?e/t*100:0;return n.default.createElement("div",{className:"ts-progress"},n.default.createElement("div",{className:D("ts-bar",!o&&"ts-locked"),role:"slider","aria-label":"Position dans le morceau","aria-valuemin":0,"aria-valuemax":Math.round(t/1e3),"aria-valuenow":Math.round(e/1e3),onClick:s=>{if(!o||!t)return;let a=s.currentTarget.getBoundingClientRect();b({type:"seek",pos:(s.clientX-a.left)/a.width*t})}},n.default.createElement("div",{className:"ts-barfill",style:{width:`${r}%`}}),t>0&&n.default.createElement("div",{className:"ts-barknob",style:{left:`${r}%`}})),n.default.createElement("div",{className:"ts-times"},n.default.createElement("span",null,Ie(e)),n.default.createElement("span",null,t?`-${Ie(t-e)}`:"")))}function $r(){let t=A();dn(500);let e=t.reactions.filter(o=>Date.now()-o.t<2600);return n.default.createElement("div",{className:"ts-react-layer"},e.map(o=>n.default.createElement("span",{key:o.id,className:"ts-float",style:{left:`${o.x}%`}},n.default.createElement("span",{className:"ts-float-emoji"},o.emoji),n.default.createElement("span",{className:"ts-float-name"},o.from))))}var ln=new Set;function Ar({trackId:t}){let[e,o]=n.default.useState(ln.has(t)),[r,s]=n.default.useState(!1);return n.default.useEffect(()=>o(ln.has(t)),[t]),n.default.createElement("button",{className:D("ts-like",e&&"ts-liked"),disabled:r||e,title:e?"Dans tes favoris Tidal":"Coup de c\\u0153ur : ajouter \\xE0 tes favoris Tidal",onClick:async()=>{s(!0);try{await io(t),ln.add(t),o(!0),v("Ajout\\xE9 \\xE0 tes favoris Tidal \\u2764","info")}catch{v("Impossible d\'ajouter aux favoris pour l\'instant.")}s(!1)}},e?"\\u2665":"\\u2661")}function Dr(t){let[e,o]=n.default.useState(u.coverTitleStyle!==!1),[r,s]=n.default.useState(null),[a,l]=n.default.useState(!1);return n.default.useEffect(()=>{let i=()=>o(u.coverTitleStyle!==!1);return window.addEventListener(ce,i),()=>window.removeEventListener(ce,i)},[]),n.default.useEffect(()=>{let i=!0;if(s(null),l(!1),!(!e||!t))return So(t).then(c=>{!i||!c||(s(c),ko(c.style).then(()=>i&&l(!0)))}),()=>{i=!1}},[t,e]),e?r&&{...r,fontReady:a}:null}function Lr(){let t=A(),e=t.room,o=R(),r=ut(),s=o?.duration||(t.local?.trackId===o?.id?t.local?.duration:0)||0,a=Dr(o?.cover),l=a?{"--ts-t1":a.colors[0]??"#fff","--ts-t2":a.colors[1]??a.colors[0]??"#fff","--ts-t3":a.colors[2]??a.colors[1]??a.colors[0]??"#fff","--ts-glow2":a.glow}:void 0;return n.default.createElement("div",{className:"ts-np"},n.default.createElement("div",{className:"ts-np-top"},n.default.createElement("div",{className:"ts-np-cover-wrap"},n.default.createElement("div",{className:"ts-np-cover",role:"img","aria-label":o?.title?`Pochette de ${o.title}`:"Pochette",style:{backgroundImage:o?.cover?`url("${o.cover}")`:void 0}},!o?.cover&&n.default.createElement("span",null,"\\u266A")),n.default.createElement($r,null)),n.default.createElement("div",{className:"ts-np-right"},n.default.createElement("div",{className:"ts-np-label"},e.playing&&o&&n.default.createElement("span",{className:"ts-np-eq","aria-hidden":"true"},n.default.createElement("i",null),n.default.createElement("i",null),n.default.createElement("i",null)),e.playing?"En lecture":o?"En pause":"",o?.upload&&n.default.createElement("span",{className:"ts-tag ts-tag-upload"},"upload")),n.default.createElement("div",{className:D("ts-np-title",a&&`ts-tt ts-tt-${a.style}`,a?.fontReady&&"ts-tt-ready"),style:l,"data-title-style":a?.style},o?o.title||`Morceau ${o.id}`:e.ended?"File termin\\xE9e":"Rien en cours"),n.default.createElement("div",{className:"ts-np-artist"},o?o.artist||"":"Clic droit sur un titre dans Tidal \\u2192 \\xAB TidalSync : ajouter \\xBB"),o&&n.default.createElement("div",{className:"ts-np-by"},o.addedBy&&n.default.createElement(n.default.Fragment,null,n.default.createElement(Ct,{id:o.addedById,name:o.addedBy,size:24})," ajout\\xE9 par ",n.default.createElement("b",null,o.addedBy)),n.default.createElement(Ar,{trackId:o.id})))),n.default.createElement(Pr,{dur:s}),n.default.createElement("div",{className:"ts-controls"},n.default.createElement("button",{className:"ts-ctl",disabled:!r,onClick:()=>b({type:"prev"}),"aria-label":"Pr\\xE9c\\xE9dent",title:"Pr\\xE9c\\xE9dent"},O.prev()),n.default.createElement("button",{className:"ts-big",disabled:!r,onClick:()=>b({type:e.playing?"pause":"play"}),"aria-label":e.playing?"Pause":"Lecture",title:"Lecture / pause"},e.playing?O.pause():O.play()),n.default.createElement("button",{className:"ts-ctl",disabled:!r,onClick:()=>b({type:"next"}),"aria-label":"Suivant",title:"Suivant"},O.next()),n.default.createElement("span",{className:"ts-ctl-sep"}),n.default.createElement("button",{className:"ts-ghost ts-pillbtn",disabled:!o,onClick:()=>b({type:"voteSkip"})},"Voter pour passer \\xB7 ",e.skipVotes,"/",e.skipNeeded),n.default.createElement("button",{className:"ts-ghost ts-pillbtn",onClick:Xe,title:"Relance le morceau de la salle et se recale"},O.sync(15)," Me resynchroniser")),n.default.createElement("div",{className:"ts-reactbar","aria-label":"R\\xE9actions"},t.reactionList.map(i=>n.default.createElement("button",{key:i,className:"ts-react-btn","aria-label":`R\\xE9agir ${i}`,onClick:()=>b({type:"react",emoji:i})},i))))}function zr(){let t=A(),[e,o]=n.default.useState(""),r=()=>{let s=e.trim();s&&(/tidal\\.com|^(track|album|playlist|mix)\\/|^\\d+$/i.test(s)?(On(s),o("")):b({type:"search",q:s}))};return Kt()?n.default.createElement("div",{className:"ts-addbar"},n.default.createElement("input",{value:e,onChange:s=>o(s.target.value),onKeyDown:s=>s.key==="Enter"&&r(),placeholder:"Coller un lien Tidal (morceau, album, playlist)\\u2026"}),n.default.createElement("button",{className:"ts-primary",onClick:r},"Ajouter"),n.default.createElement("button",{onClick:()=>Bn(),disabled:!t.local?.trackId,title:"Ajouter le morceau que tu \\xE9coutes dans Tidal"},"+ Ce que j\'\\xE9coute")):n.default.createElement("div",{className:"ts-addbar ts-hint"},"Seul l\'h\\xF4te ajoute des morceaux dans cette salle.")}var To=n.default.createContext({drag:null,start:()=>{}});function jr(){let[t,e]=n.default.useState(null),o=n.default.useRef(null);o.current=t;let r=n.default.useCallback((s,a,l)=>{if(s.button!==0)return;s.preventDefault(),s.stopPropagation(),e({uid:a,from:l,target:l,after:!1,y:s.clientY}),document.body.classList.add("ts-dragging");let i=d=>{let p=document.elementFromPoint(d.clientX,d.clientY)?.closest("[data-qi]"),x=o.current;if(!x)return;if(!p)return e({...x,y:d.clientY});let g=p.getBoundingClientRect();e({...x,target:Number(p.dataset.qi),after:d.clientY>g.top+g.height/2,y:d.clientY})},c=()=>{window.removeEventListener("pointermove",i,!0),window.removeEventListener("pointerup",c,!0),window.removeEventListener("pointercancel",c,!0),document.body.classList.remove("ts-dragging");let d=o.current;if(e(null),!d||d.target===d.from)return;let p=m.room;if(!p)return;let x=d.after?d.from<d.target?d.target:d.target+1:d.from<d.target?d.target-1:d.target;x=Math.max(p.current+1,Math.min(p.queue.length-1,x)),x!==d.from&&b({type:"move",uid:d.uid,to:x})};window.addEventListener("pointermove",i,!0),window.addEventListener("pointerup",c,!0),window.addEventListener("pointercancel",c,!0)},[]);return{drag:t,start:r}}function Ur({q:t,i:e}){let o=A(),r=o.room,s=ut(),a=e===r.current&&!r.ended,l=t.addedById===o.you,{drag:i,start:c}=n.default.useContext(To),d=i?.uid===t.uid,p=i&&!d&&i.target===e&&e>r.current?i.after?"ts-drop-after":"ts-drop-before":"";return n.default.createElement("div",{className:D("ts-track",a&&"ts-current",d&&"ts-dragsrc",p),"data-qi":e>r.current?e:void 0,onDoubleClick:()=>s&&b({type:"playIndex",uid:t.uid})},s&&!a&&n.default.createElement("button",{className:"ts-grip","aria-label":`D\\xE9placer ${t.title||"ce morceau"}`,title:"Glisser pour d\\xE9placer",onPointerDown:x=>c(x,t.uid,e),onClick:x=>x.preventDefault()},O.grip()),n.default.createElement(oe,{src:t.cover,size:44,playing:a&&r.playing}),n.default.createElement("div",{className:"ts-meta"},n.default.createElement("div",{className:"ts-t1"},t.title||`Morceau ${t.id}`," ",t.upload&&n.default.createElement("span",{className:"ts-tag ts-tag-upload",title:"Morceau import\\xE9 avec Tidal Upload"},"upload")," ",t.pinned&&r.settings.queueMode==="fair"&&n.default.createElement("span",{className:"ts-tag"},"juste apr\\xE8s")),n.default.createElement("div",{className:"ts-t2"},t.artist||"\\u2026")),!a&&n.default.createElement("button",{className:D("ts-vote",t.votes?.includes(o.you??"")&&"ts-voted"),onClick:()=>b({type:"vote",uid:t.uid}),title:"Voter pour faire remonter ce morceau"},"\\u25B2",t.votes?.length?n.default.createElement("span",null,t.votes.length):null),t.addedById==="radio"?n.default.createElement("span",{className:"ts-radio-dot",title:"Ajout\\xE9 par la radio"},"\\u{1F4FB}"):n.default.createElement(Ct,{id:t.addedById,name:t.addedBy,size:20}),n.default.createElement("span",{className:"ts-dur"},t.duration?Ie(t.duration):""),n.default.createElement("div",{className:"ts-acts"},s&&!a&&n.default.createElement("button",{className:"ts-icon",title:"Lire maintenant",onClick:()=>b({type:"playIndex",uid:t.uid})},"\\u25B6"),(s||l&&e>r.current)&&!a&&n.default.createElement("button",{className:"ts-icon",title:"Retirer",onClick:()=>b({type:"remove",uid:t.uid})},"\\u2715")))}function qr({onClose:t}){let o=A().room,r=[...new Set([...o.history.map(p=>p.id),...o.queue.map(p=>p.id)])],s=new Date().toLocaleDateString("fr-FR",{day:"numeric",month:"long"}),[a,l]=n.default.useState(`${o.name} \\xB7 ${s}`),[i,c]=n.default.useState(!1),d=async()=>{c(!0);try{await lo(a.trim()||o.name,r,`Session TidalSync \\xAB ${o.name} \\xBB avec ${o.members.map(p=>p.name).join(", ")}`),v(`Playlist \\xAB ${a} \\xBB cr\\xE9\\xE9e dans ta collection Tidal (${r.length} morceaux)`,"info"),t()}catch{v("Impossible de cr\\xE9er la playlist pour l\'instant."),c(!1)}};return n.default.createElement(Me,{title:"Sauvegarder en playlist",onClose:t},n.default.createElement("div",{className:"ts-hint",style:{marginTop:0}},"Cr\\xE9e une playlist dans ta collection Tidal avec les ",r.length," morceaux de la session (d\\xE9j\\xE0 jou\\xE9s, en cours et \\xE0 suivre)."),n.default.createElement("label",null,"Nom de la playlist"),n.default.createElement("input",{value:a,onChange:p=>l(p.target.value),maxLength:80,autoFocus:!0}),n.default.createElement("button",{className:"ts-primary ts-block",style:{marginTop:16},disabled:i||!r.length,onClick:d},i?"Cr\\xE9ation\\u2026":"Cr\\xE9er la playlist"))}function Fr({q:t}){let e=A();dn(500);let o=t.duration||0,r=Math.max(0,Math.min(pt(),o||1/0));return n.default.createElement("div",{className:"ts-nowcard"},n.default.createElement("div",{className:"ts-row",style:{gap:12}},n.default.createElement(oe,{src:t.cover,size:52,playing:e.room.playing}),n.default.createElement("div",{className:"ts-meta"},n.default.createElement("div",{className:"ts-t1 ts-nowcard-title"},t.title||`Morceau ${t.id}`),n.default.createElement("div",{className:"ts-t2"},t.artist||"\\u2026")),n.default.createElement("span",{className:"ts-dur"},o?Ie(o):"")),n.default.createElement("div",{className:"ts-minibar"},n.default.createElement("div",{style:{width:o?`${r/o*100}%`:0}})))}function Or(){let t=A(),e=t.room,o=ut(),[r,s]=n.default.useState(!1),a=e.queue.map((d,p)=>({q:d,i:p})).filter(({i:d})=>e.ended?d<=e.current:d<e.current),l=!e.ended&&e.current>=0&&e.queue[e.current]?[{q:e.queue[e.current],i:e.current}]:[],i=e.queue.map((d,p)=>({q:d,i:p})).filter(({i:d})=>d>e.current),c=jr();return n.default.createElement(To.Provider,{value:c},n.default.createElement("div",{className:"ts-tabbody"},n.default.createElement("div",{className:"ts-row ts-qhead"},n.default.createElement("span",{className:D("ts-badge",e.settings.queueMode==="fair"&&"ts-badge-on"),title:"R\\xE9glable par l\'h\\xF4te"},e.settings.queueMode==="fair"?"Chacun son tour":"File normale"),e.settings.radio&&n.default.createElement("span",{className:"ts-badge ts-badge-on",title:"Quand la file est vide, des morceaux similaires sont ajout\\xE9s"},"\\u{1F4FB} Radio"),n.default.createElement("div",{style:{flex:1}}),n.default.createElement("button",{className:"ts-icon",disabled:!e.queue.length&&!e.history.length,onClick:()=>s(!0),title:"Sauvegarder la session en playlist Tidal"},"\\u{1F4BE}"),n.default.createElement("button",{className:"ts-icon",disabled:!o||i.length<2,onClick:()=>b({type:"shuffle"}),title:"M\\xE9langer la suite"},nt.shuffle),n.default.createElement("button",{className:"ts-icon",disabled:!o||!i.length,onClick:async()=>await Vt({title:"Vider la file ?",message:`Les ${i.length} morceaux \\xE0 suivre seront retir\\xE9s. Le morceau en cours continue.`,ok:"Vider",danger:!0,icon:"\\u{1F5D1}"})&&b({type:"clear"}),title:"Vider la suite"},"\\u{1F5D1}")),t.results&&n.default.createElement("div",{className:"ts-results"},n.default.createElement("div",{className:"ts-row"},n.default.createElement("span",{className:"ts-section",style:{flex:1}},"R\\xE9sultats"),n.default.createElement("button",{className:"ts-icon",onClick:()=>k({results:null})},"\\u2715")),t.results.error&&n.default.createElement("div",{className:"ts-hint ts-warn-text"},t.results.error),t.results.results?.map(d=>n.default.createElement("div",{className:"ts-track",key:d.id},n.default.createElement(oe,{src:d.cover,size:34}),n.default.createElement("div",{className:"ts-meta"},n.default.createElement("div",{className:"ts-t1"},d.title),n.default.createElement("div",{className:"ts-t2"},d.artist)),n.default.createElement("button",{className:"ts-icon",onClick:()=>b({type:"add",tracks:[d]})},nt.plus)))),n.default.createElement("div",{className:"ts-scroll"},l.map(({q:d})=>n.default.createElement(Fr,{key:d.uid,q:d})),n.default.createElement("div",{className:"ts-section ts-section-row"},n.default.createElement("span",null,"\\xC0 suivre",i.length?` \\xB7 ${i.length}`:""),o&&i.length>1&&n.default.createElement("span",{className:"ts-section-hint"},"glisse pour r\\xE9ordonner")),i.length?i.map(({q:d,i:p})=>n.default.createElement(Ur,{key:d.uid,q:d,i:p})):n.default.createElement("div",{className:"ts-empty"},"Rien \\xE0 suivre. Clic droit sur un morceau dans Tidal \\u2192 \\xAB TidalSync : ajouter \\xBB."),a.length>0&&n.default.createElement("details",{className:"ts-played-block"},n.default.createElement("summary",{className:"ts-section"},"D\\xE9j\\xE0 jou\\xE9s \\xB7 ",a.length),a.slice().reverse().map(({q:d})=>n.default.createElement("div",{key:d.uid,className:"ts-track ts-played"},n.default.createElement(oe,{src:d.cover,size:34}),n.default.createElement("div",{className:"ts-meta"},n.default.createElement("div",{className:"ts-t1"},d.title||`Morceau ${d.id}`),n.default.createElement("div",{className:"ts-t2"},d.artist)),Kt()&&n.default.createElement("button",{className:"ts-icon",title:"Remettre dans la file",onClick:()=>b({type:"add",tracks:[d]})},nt.plus),o&&n.default.createElement("button",{className:"ts-icon",title:"Rejouer maintenant",onClick:()=>b({type:"playIndex",uid:d.uid})},"\\u25B6"))))),r&&n.default.createElement(qr,{onClose:()=>s(!1)})))}function Br({text:t}){let o=(A().room?.members??[]).map(a=>a.name).sort((a,l)=>l.length-a.length);if(!o.length)return n.default.createElement(n.default.Fragment,null,t);let r=o.map(a=>a.replace(/[.*+?^${}()|[\\]\\\\]/g,"\\\\$&")).join("|"),s=t.split(new RegExp(`(@(?:${r}))(?![\\\\w-])`,"gi"));return n.default.createElement(n.default.Fragment,null,s.map((a,l)=>l%2?n.default.createElement("span",{key:l,className:"ts-mention"},a):n.default.createElement(n.default.Fragment,{key:l},a)))}function _r(){let t=A(),[e,o]=n.default.useState(""),[r,s]=n.default.useState(0),a=n.default.useRef(null),l=n.default.useRef(null);n.default.useEffect(()=>{a.current&&(a.current.scrollTop=1e9)},[t.chat.length]);let i=/(^|\\s)@([^\\s@]*)$/.exec(e),c=i?(t.room?.members??[]).filter(g=>g.id!==t.you&&g.name.toLowerCase().startsWith(i[2].toLowerCase())).slice(0,5):[],d=g=>{o(e.replace(/@([^\\s@]*)$/,`@${g} `)),s(0),l.current?.focus()},p=()=>{e.trim()&&b({type:"chat",text:e.trim(),...t.replyTo?{replyTo:{cid:t.replyTo.cid}}:{}}),o(""),k({replyTo:null})},x=g=>{if(c.length&&(g.key==="Tab"||g.key==="Enter"&&i&&i[2]!==c[r]?.name))return g.preventDefault(),d(c[Math.min(r,c.length-1)].name);if(c.length&&g.key==="ArrowDown")return s((r+1)%c.length);if(c.length&&g.key==="ArrowUp")return s((r-1+c.length)%c.length);if(g.key==="Escape"&&t.replyTo)return k({replyTo:null});g.key==="Enter"&&p()};return n.default.createElement("div",{className:"ts-tabbody"},n.default.createElement("div",{className:"ts-scroll ts-chat",ref:a},!t.chat.length&&n.default.createElement("div",{className:"ts-empty"},"Dites bonjour \\u{1F44B} \\xB7 Tape @ pour mentionner quelqu\'un"),t.chat.map((g,L)=>g.system?n.default.createElement("div",{key:L,className:"ts-sys"},g.text):n.default.createElement("div",{key:L,className:D("ts-msg",g.fromId===t.you&&"ts-mine",g.fromId!==t.you&&ue(g.text)&&"ts-msg-mention")},n.default.createElement(Ct,{id:g.fromId,name:g.from,size:26}),n.default.createElement("div",{className:"ts-bubble"},g.replyTo&&n.default.createElement("div",{className:"ts-quote"},n.default.createElement("b",null,g.replyTo.from)," ",g.replyTo.text),n.default.createElement("div",{className:"ts-msg-head"},n.default.createElement("b",{style:{color:Mt(g.fromId||g.from)}},g.from),n.default.createElement("span",null,new Date(g.t).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}))),n.default.createElement("div",{className:"ts-msg-text"},n.default.createElement(Br,{text:g.text}))),g.cid!=null&&n.default.createElement("button",{className:"ts-icon ts-reply-btn",title:"R\\xE9pondre",onClick:()=>{k({replyTo:{cid:g.cid,from:g.from??"",text:g.text}}),l.current?.focus()}},"\\u21A9")))),t.replyTo&&n.default.createElement("div",{className:"ts-replybar"},n.default.createElement("span",null,"\\u21A9 R\\xE9ponse \\xE0 ",n.default.createElement("b",null,t.replyTo.from)," : ",t.replyTo.text.slice(0,80)),n.default.createElement("button",{className:"ts-icon",onClick:()=>k({replyTo:null})},"\\u2715")),n.default.createElement("div",{className:"ts-chat-input"},c.length>0&&n.default.createElement("div",{className:"ts-suggest"},c.map((g,L)=>n.default.createElement("button",{key:g.id,className:D(L===r&&"ts-on"),onMouseDown:S=>(S.preventDefault(),d(g.name))},n.default.createElement(Ct,{id:g.id,name:g.name,size:20})," ",g.name))),n.default.createElement("div",{className:"ts-row"},n.default.createElement("input",{ref:l,value:e,onChange:g=>(o(g.target.value),s(0)),onKeyDown:x,maxLength:500,placeholder:"Message\\u2026 (@ pour mentionner)"}),n.default.createElement("button",{className:"ts-primary",onClick:p},"Envoyer"))))}var Kr=t=>t==null?"":t<120?"ts-good":t<300?"ts-mid":"ts-badl",Vr=t=>t==="synced"?"ts-ring-ok":t==="error"||t==="noTidal"?"ts-ring-err":t==="idle"?"ts-ring-idle":"ts-ring-load",Hr=t=>{if(t.status==="synced"){let e=(t.statusMsg||"").match(/^\xC9cart (-?[\\d.]+) s/);return e?`Cal\\xE9 \\xB7 ${Math.abs(Number(e[1])).toFixed(1).replace(".",",")} s`:t.statusMsg||"Cal\\xE9"}return t.statusMsg||Cr[t.status]||"\\u2026"};function Qr({m:t}){let e=A(),o=e.room,r=It(),s=t.id===e.you,a=s?e.rtt:t.rtt,l=Vr(t.status);return n.default.createElement("div",{className:"ts-member"},n.default.createElement("div",{className:D("ts-ring",l)},n.default.createElement(Ct,{id:t.id,name:t.name,size:40})),n.default.createElement("div",{className:"ts-meta"},n.default.createElement("div",{className:"ts-t1 ts-member-name"},t.name,t.id===o.hostId&&n.default.createElement("span",{className:"ts-hostbadge"},"H\\xF4te"),s?n.default.createElement("span",{className:"ts-muted"}," (toi)"):t.tidalName&&t.tidalName!==t.name?n.default.createElement("span",{className:"ts-muted ts-tidalname",title:"Pseudo Tidal"}," (",t.tidalName,")"):null),n.default.createElement("div",{className:D("ts-t2","ts-member-state",l),title:t.statusMsg},Hr(t))),n.default.createElement("div",{className:"ts-member-side"},a!=null&&n.default.createElement("span",{className:D("ts-latency",Kr(a)),title:"Latence avec le serveur"},a," ms"),r&&!s&&n.default.createElement("div",{className:"ts-row",style:{gap:2}},n.default.createElement("button",{className:"ts-icon","aria-label":`Donner le r\\xF4le d\'h\\xF4te \\xE0 ${t.name}`,title:"Donner le r\\xF4le d\'h\\xF4te",onClick:async()=>await Vt({title:`Donner le r\\xF4le d\'h\\xF4te \\xE0 ${t.name} ?`,message:"Il pourra changer les r\\xE9glages de la salle et retirer des membres. Tu ne seras plus l\'h\\xF4te.",ok:"Donner",icon:"\\u{1F451}"})&&b({type:"giveHost",id:t.id})},nt.crown),n.default.createElement("button",{className:"ts-icon","aria-label":`Retirer ${t.name}`,title:"Retirer de la salle",onClick:async()=>await Vt({title:`Retirer ${t.name} ?`,message:"Il sera d\\xE9connect\\xE9 de la salle. Il pourra revenir s\'il a le code.",ok:"Retirer",danger:!0,icon:"\\u{1F6AA}"})&&b({type:"kick",id:t.id})},"\\u2715"))))}function Wr({openSettings:t}){let o=A().room;return n.default.createElement("div",{className:"ts-tabbody"},n.default.createElement("div",{className:"ts-scroll"},n.default.createElement("div",{className:"ts-section"},"En train d\'\\xE9couter"),n.default.createElement("div",{className:"ts-memberlist"},o.members.map(r=>n.default.createElement(Qr,{key:r.id,m:r}))),n.default.createElement("div",{className:"ts-invitecard"},n.default.createElement("div",{className:"ts-meta"},n.default.createElement("div",{className:"ts-t1"},"Invite tes amis"),n.default.createElement("div",{className:"ts-t2"},"Code ",n.default.createElement("b",{className:"ts-mono"},o.code)," ou lien direct")),n.default.createElement("button",{className:"ts-primary",onClick:Te},"Copier le lien"))),n.default.createElement("button",{className:"ts-sidefoot",onClick:t},O.gear(15)," Suivi auto, latence et rapport de bug : menu \\u2699"))}function Yr(){let[t,e]=n.default.useState(u.uiScale||100),o=r=>{_t(r),e(u.uiScale)};return n.default.createElement("div",{className:"ts-scalectl"},n.default.createElement("label",{htmlFor:"ts-uiscale"},"Taille de l\'interface : ",t," %"),n.default.createElement("div",{className:"ts-row",style:{gap:8}},n.default.createElement("button",{className:"ts-icon","aria-label":"Plus petit",onClick:()=>o(t-10)},"A\\u2212"),n.default.createElement("input",{id:"ts-uiscale",type:"range",min:60,max:160,step:5,value:t,onChange:r=>o(Number(r.target.value))}),n.default.createElement("button",{className:"ts-icon","aria-label":"Plus grand",onClick:()=>o(t+10)},"A+"),n.default.createElement("button",{className:"ts-chip",disabled:t===100,onClick:()=>o(100)},"Auto")),n.default.createElement("div",{className:"ts-hint"},"S\'ajoute \\xE0 l\'adaptation automatique \\xE0 ton \\xE9cran. Raccourcis : Ctrl+Alt+= / Ctrl+Alt+\\u2212."))}function Jr(){let t=A(),[e,o]=n.default.useState(u.avatarSource||"tidal"),[r,s]=n.default.useState(u.avatarDiscord||""),[a,l]=n.default.useState(null),i=n.default.useRef(null);n.default.useEffect(()=>{let d=!0;return(e==="photo"?Promise.resolve(u.avatarPhoto||null):e==="discord"?Promise.resolve(te(r)?r:null):e==="tidal"?tn():Promise.resolve(null)).then(x=>d&&l(x)),()=>{d=!1}},[e,r,t.reportId]);let c=d=>{if(o(d),d==="photo"&&!u.avatarPhoto)return i.current?.click();d==="discord"&&!te(u.avatarDiscord||"")||we(d)};return n.default.createElement("div",{className:"ts-avpick"},n.default.createElement("label",null,"Photo de profil"),n.default.createElement("div",{className:"ts-row",style:{gap:14,alignItems:"center"}},n.default.createElement("span",{className:"ts-avatar ts-avatar-img ts-avpick-preview",style:{background:a?void 0:Mt(t.you||u.name)}},a?n.default.createElement("img",{src:a,alt:""}):qe(u.name||"?")),n.default.createElement(ht,{value:e,options:[["tidal","Tidal"],["photo","Importer"],["discord","Discord"],["initials","Initiales"]],onChange:d=>c(d)})),n.default.createElement("input",{ref:i,type:"file",accept:"image/*",style:{display:"none"},onChange:async d=>{let p=d.target.files?.[0];if(d.target.value="",!!p)try{u.avatarPhoto=await en(p),o("photo"),l(u.avatarPhoto),we("photo")}catch(x){v(x?.message??"Image illisible")}}}),e==="photo"&&n.default.createElement("button",{className:"ts-ghost",style:{marginTop:8},onClick:()=>i.current?.click()},"Choisir une autre photo\\u2026"),e==="discord"&&n.default.createElement(n.default.Fragment,null,n.default.createElement("div",{className:"ts-row",style:{gap:8,marginTop:8}},n.default.createElement("input",{value:r,placeholder:"https://cdn.discordapp.com/avatars/\\u2026",onChange:d=>s(d.target.value),style:{flex:1}}),n.default.createElement("button",{className:"ts-primary",disabled:!te(r),onClick:()=>{u.avatarDiscord=r.trim(),we("discord")}},"Utiliser")),n.default.createElement("div",{className:"ts-hint"},"Dans Discord : clique sur ta photo de profil, puis clic droit sur la grande photo \\u2192 \\xAB Copier le lien de l\'image \\xBB, et colle-le ici.")),e==="tidal"&&n.default.createElement("div",{className:"ts-hint"},"La photo de ton profil Tidal. Si tu n\'en as pas, tes initiales sont affich\\xE9es."))}function Gr(){let[t,e]=n.default.useState(u.coverTitleStyle!==!1);return n.default.createElement("label",{className:"ts-switch",title:"La police du titre change selon l\'ambiance de la pochette (sombre, pastel, color\\xE9e, r\\xE9tro\\u2026)"},n.default.createElement("input",{type:"checkbox",checked:t,onChange:o=>{kn(o.target.checked),e(o.target.checked)}}),n.default.createElement("span",null,"Style du titre selon la pochette"))}function Xr(){let t=A(),e=ut(),[o,r]=n.default.useState(u.autoFollow),[s,a]=n.default.useState(u.seekLatencyMs);return n.default.createElement(n.default.Fragment,null,n.default.createElement("div",{className:"ts-mysync"},n.default.createElement(No,null)),n.default.createElement(Jr,null),n.default.createElement(Yr,null),n.default.createElement(Gr,null),n.default.createElement("label",{className:"ts-switch",title:"Quand tu changes de morceau, mets pause ou avances dans Tidal, toute la salle suit"},n.default.createElement("input",{type:"checkbox",checked:o,disabled:!e,onChange:l=>r(u.autoFollow=l.target.checked)}),n.default.createElement("span",null,"Mes changements dans Tidal sont suivis par la salle")),n.default.createElement("label",{htmlFor:"ts-lat"},"Compensation de latence : ",s," ms"),n.default.createElement("input",{id:"ts-lat",type:"range",min:0,max:1e3,step:50,value:s,onChange:l=>a(u.seekLatencyMs=Number(l.target.value))}),n.default.createElement("div",{className:"ts-hint"},"\\xC0 augmenter si tu entends toujours le morceau un peu en retard sur les autres."),n.default.createElement("div",{className:"ts-row",style:{flexWrap:"wrap",marginTop:14}},n.default.createElement("button",{className:"ts-ghost",onClick:Xe},O.sync(15)," Me resynchroniser"),n.default.createElement("button",{className:"ts-ghost",title:"Envoie le journal de synchro pour qu\'on puisse corriger un bug",onClick:ho},"\\u{1F41E} Envoyer un rapport")),t.reportId&&n.default.createElement("div",{className:"ts-report"},"Rapport envoy\\xE9 \\xB7 code ",n.default.createElement("b",null,t.reportId),n.default.createElement("button",{className:"ts-chip",onClick:()=>an(t.reportId).then(l=>l&&v("Code copi\\xE9","info"))},"Copier")))}function Zr({onClose:t}){let o=A().room,[r,s]=n.default.useState(o.name),[a,l]=n.default.useState(o.isPublic),[i,c]=n.default.useState(""),[d,p]=n.default.useState(!1),[x,g]=n.default.useState(o.settings.control),[L,S]=n.default.useState(o.settings.add),[$,C]=n.default.useState(o.settings.queueMode),[E,T]=n.default.useState(!!o.settings.radio),B=It(),[w,P]=n.default.useState("me"),G=()=>{b({type:"settings",name:r,isPublic:a,control:x,add:L,queueMode:$,radio:E,...d?{password:i}:{}}),t()};return n.default.createElement(Me,{title:"R\\xE9glages",onClose:t},B&&n.default.createElement(ht,{value:w,options:[["me","Moi"],["room","La salle"]],onChange:P}),w==="me"||!B?n.default.createElement(Xr,null):n.default.createElement(n.default.Fragment,null,n.default.createElement("label",null,"Nom"),n.default.createElement("input",{value:r,onChange:X=>s(X.target.value),maxLength:40}),n.default.createElement("label",null,"Visibilit\\xE9"),n.default.createElement(ht,{value:a?"pub":"priv",options:[["pub",`${nt.globe} Publique`],["priv",`${nt.lock} Priv\\xE9e`]],onChange:X=>l(X==="pub")}),n.default.createElement("label",null,"Mot de passe ",o.locked?"(actif)":"(aucun)"),d?n.default.createElement("input",{type:"password",value:i,onChange:X=>c(X.target.value),placeholder:"Laisser vide pour retirer le mot de passe",autoFocus:!0}):n.default.createElement("button",{className:"ts-ghost",onClick:()=>p(!0)},o.locked?"Changer ou retirer":"Ajouter un mot de passe"),n.default.createElement("label",null,"Qui contr\\xF4le la lecture (pause, suivant, avancer)"),n.default.createElement(ht,{value:x,options:[["all","Tout le monde"],["host","Seulement moi"]],onChange:g}),n.default.createElement("label",null,"Qui peut ajouter des morceaux"),n.default.createElement(ht,{value:L,options:[["all","Tout le monde"],["host","Seulement moi"]],onChange:S}),n.default.createElement("label",null,"Ordre de la file"),n.default.createElement(ht,{value:$,options:[["normal","Dans l\'ordre d\'ajout"],["fair","Chacun son tour"]],onChange:C}),n.default.createElement("div",{className:"ts-hint"},"\\xAB Chacun son tour \\xBB alterne les morceaux de chaque personne, pour que personne ne monopolise la file."),n.default.createElement("label",null,"Mode radio"),n.default.createElement(ht,{value:E?"on":"off",options:[["off","D\\xE9sactiv\\xE9"],["on","\\u{1F4FB} Activ\\xE9"]],onChange:X=>T(X==="on")}),n.default.createElement("div",{className:"ts-hint"},"Quand la file arrive au bout, des morceaux similaires au dernier jou\\xE9 sont ajout\\xE9s automatiquement."),n.default.createElement("button",{className:"ts-primary ts-block",style:{marginTop:16},onClick:G},"Enregistrer")))}function Rr({onClose:t}){let[e,o]=n.default.useState(u.discordWebhook||""),[r,s]=n.default.useState(!!u.discordAutoPost),[a,l]=n.default.useState(!u.discordWebhook),[i,c]=n.default.useState(!1),d=Fe(e);return n.default.createElement(Me,{title:"Partager sur Discord",onClose:t},a?n.default.createElement(n.default.Fragment,null,n.default.createElement("div",{className:"ts-hint",style:{marginTop:0,lineHeight:1.6}},"Une seule fois : dans Discord, ouvre les ",n.default.createElement("b",null,"param\\xE8tres du salon")," o\\xF9 poster \\u2192 ",n.default.createElement("b",null,"Int\\xE9grations")," \\u2192 ",n.default.createElement("b",null,"Webhooks")," \\u2192 ",n.default.createElement("b",null,"Nouveau webhook")," \\u2192 ",n.default.createElement("b",null,"Copier l\'URL du webhook"),", puis colle-la ici. Elle reste sur ton PC."),n.default.createElement("label",null,"URL du webhook"),n.default.createElement("input",{value:e,onChange:x=>o(x.target.value),placeholder:"https://discord.com/api/webhooks/\\u2026",autoFocus:!0}),e&&!d&&n.default.createElement("div",{className:"ts-hint ts-bad-text"},"Ce n\'est pas une adresse de webhook Discord."),n.default.createElement("button",{className:"ts-primary ts-block",style:{marginTop:14},disabled:!d,onClick:()=>{u.discordWebhook=e.trim(),l(!1)}},"Enregistrer")):n.default.createElement(n.default.Fragment,null,n.default.createElement("div",{className:"ts-hint",style:{marginTop:0}},"Salon Discord reli\\xE9."," ",n.default.createElement("button",{className:"ts-link",onClick:()=>l(!0)},"Changer")),n.default.createElement("button",{className:"ts-primary ts-block",style:{marginTop:12},disabled:i,onClick:async()=>{c(!0);try{(await In()).ok&&t()}catch{v("Impossible de poster sur Discord. V\\xE9rifie l\'URL du webhook.")}c(!1)}},i?"Envoi\\u2026":"Poster l\'invitation dans le salon"),n.default.createElement("label",{className:"ts-switch",style:{margin:"16px 0 0"}},n.default.createElement("input",{type:"checkbox",checked:r,onChange:x=>s(u.discordAutoPost=x.target.checked)}),n.default.createElement("span",null,"Poster chaque nouveau morceau dans le salon (quand je suis l\'h\\xF4te)"))))}function ts(){let t=A(),e=t.room,o=R(),r=Ir(o?.cover);n.default.useEffect(()=>Tn(r??void 0),[r]);let[s,a]=n.default.useState("queue"),[l,i]=n.default.useState(!1),[c,d]=n.default.useState(!1);n.default.useEffect(()=>{s==="chat"&&t.unread&&k({unread:0})},[s,t.unread]);let p=Math.max(0,e.queue.length-e.current-1),x={"--ts-accent":r||"#33ffee","--ts-cover":o?.cover?`url("${o.cover}")`:"none","--ts-glow":r?r.replace("rgb(","rgba(").replace(")",", .45)"):"rgba(51,255,238,.18)"};return n.default.createElement("div",{className:"ts-room",style:x},n.default.createElement("div",{className:"ts-backdrop"}),n.default.createElement("div",{className:"ts-roomhead"},n.default.createElement("div",{className:"ts-roomtitle"},n.default.createElement("div",null,n.default.createElement("div",{className:"ts-roomkind"},e.isPublic?"Salle publique":"Salle priv\\xE9e"),n.default.createElement("div",{className:"ts-roomname"},e.name)),n.default.createElement("button",{className:"ts-codechip",onClick:Te,title:"Copier l\'invitation"},n.default.createElement("span",null,"Code")," ",n.default.createElement("b",null,e.code)," ",O.copy())),n.default.createElement("div",{style:{flex:1}}),n.default.createElement(No,null),n.default.createElement("button",{className:"ts-primary ts-invite",onClick:Te},"Inviter"),n.default.createElement("button",{className:"ts-ghost ts-discord",onClick:()=>d(!0),title:"Partager sur Discord"},"Discord"),n.default.createElement("button",{className:"ts-roundbtn",onClick:()=>i(!0),"aria-label":"R\\xE9glages",title:"R\\xE9glages"},O.gear()),n.default.createElement("button",{className:"ts-ghost",onClick:async()=>await Vt({title:"Quitter la salle ?",message:e.members.length>1?It()?"Le r\\xF4le d\'h\\xF4te passera automatiquement \\xE0 quelqu\'un d\'autre.":"Tu pourras revenir avec le m\\xEAme code.":"Tu es seul : la salle dispara\\xEEtra apr\\xE8s un moment.",ok:"Quitter",danger:!0,icon:"\\u{1F44B}"})&&sn()},"Quitter")),n.default.createElement("div",{className:"ts-roomgrid"},n.default.createElement("div",{className:"ts-main"},n.default.createElement(Lr,null),n.default.createElement(zr,null)),n.default.createElement("div",{className:"ts-side"},n.default.createElement("div",{className:"ts-tabs"},n.default.createElement("button",{className:D(s==="queue"&&"ts-on"),onClick:()=>a("queue")},"File ",p?n.default.createElement("span",{className:"ts-num"},p):null),n.default.createElement("button",{className:D(s==="chat"&&"ts-on"),onClick:()=>a("chat")},"Chat ",t.unread&&s!=="chat"?n.default.createElement("span",{className:"ts-num ts-num-hot"},t.unread):null),n.default.createElement("button",{className:D(s==="members"&&"ts-on"),onClick:()=>a("members")},"Membres ",n.default.createElement("span",{className:"ts-num"},e.members.length))),s==="queue"&&n.default.createElement(Or,null),s==="chat"&&n.default.createElement(_r,null),s==="members"&&n.default.createElement(Wr,{openSettings:()=>i(!0)}))),l&&n.default.createElement(Zr,{onClose:()=>i(!1)}),c&&n.default.createElement(Rr,{onClose:()=>d(!1)}))}function es(){let e=A().confirm;return n.default.useEffect(()=>{if(!e)return;let o=r=>{r.key==="Escape"&&Et(!1),r.key==="Enter"&&Et(!0)};return window.addEventListener("keydown",o),()=>window.removeEventListener("keydown",o)},[e]),e?n.default.createElement("div",{className:"ts-modal-bg",onMouseDown:o=>o.target===o.currentTarget&&Et(!1)},n.default.createElement("div",{className:"ts-modal ts-confirm"},e.icon&&n.default.createElement("div",{className:D("ts-confirm-icon",e.danger&&"ts-danger-icon")},e.icon),n.default.createElement("h3",null,e.title),e.message&&n.default.createElement("p",null,e.message),n.default.createElement("div",{className:"ts-confirm-actions"},n.default.createElement("button",{className:"ts-ghost",onClick:()=>Et(!1)},"Annuler"),n.default.createElement("button",{className:e.danger?"ts-danger":"ts-primary",onClick:()=>Et(!0),autoFocus:!0},e.ok)))):null}function ns(){let t=A(),[e,o]=n.default.useState(!1);return n.default.useEffect(()=>{if(!t.toast)return;o(!0);let r=setTimeout(()=>o(!1),t.toast.kind==="info"?2800:4500);return()=>clearTimeout(r)},[t.toast?.t]),e&&t.toast?n.default.createElement("div",{className:D("ts-toast",t.toast.kind==="info"&&"ts-toast-info")},t.toast.msg):null}var os=2200,rs=96;function ss(t){let[e,o]=n.default.useState({z:1,h:900});return n.default.useEffect(()=>{let r=t.current;if(!r)return;let s=()=>{let l=r.getBoundingClientRect(),i=Math.max(0,l.top+(r.parentElement?.scrollTop??0)),c=l.width||window.innerWidth,d=Math.max(400,window.innerHeight-i-rs),p=Math.max(.65,Math.min(1,c/os)),x=Math.max(.5,Math.min(1.6,p*((u.uiScale||100)/100)));o(g=>Math.abs(g.z-x)<.005&&Math.abs(g.h-d)<4?g:{z:Math.round(x*1e3)/1e3,h:d})};s();let a=new ResizeObserver(s);return a.observe(r),window.addEventListener("resize",s),window.addEventListener(de,s),()=>{a.disconnect(),window.removeEventListener("resize",s),window.removeEventListener(de,s)}},[]),e}function Co(){let t=A(),e=n.default.useRef(null),o=ss(e);return n.default.createElement("div",{className:"ts-root",ref:e,style:{"--ts-z":o.z,"--ts-avail":`${o.h}px`}},t.room?n.default.createElement(ts,null):t.conn==="reconnecting"?n.default.createElement("div",{className:"ts-center"},n.default.createElement("div",{className:"ts-spinner"}),n.default.createElement("div",null,"Reconnexion \\xE0 la salle ",u.lastCode,"\\u2026"),n.default.createElement("div",{className:"ts-hint"},t.connMsg),n.default.createElement("button",{className:"ts-ghost",onClick:sn},"Annuler")):n.default.createElement(Er,null),n.default.createElement(es,null),n.default.createElement(ns,null))}I.add(wn);new q.StyleTag("TidalSync",I,gn);var as=J.Page.register("TidalSync",I,Y.default.createElement(Co,null)),Ot=()=>as.open();eo(Ot);I.add(ro);var Po=t=>{if(t.ctrlKey&&t.shiftKey&&!t.altKey&&t.key.toLowerCase()==="y"&&(t.preventDefault(),t.stopPropagation(),Ot()),t.ctrlKey&&t.altKey&&!t.shiftKey&&document.querySelector(".ts-root")){let e=t.key,o=e==="="||e==="+"||t.code==="Equal"||t.code==="NumpadAdd"?10:e==="-"||t.code==="Minus"||t.code==="NumpadSubtract"?-10:0;(o||e==="0"||t.code==="Digit0"||t.code==="Numpad0")&&(t.preventDefault(),t.stopPropagation(),_t(o?(u.uiScale||100)+o:100))}};window.addEventListener("keydown",Po,!0);I.add(()=>window.removeEventListener("keydown",Po,!0));try{let t=q.ContextMenu.addButton(I);t.text="TidalSync",t.onClick(Ot),q.ContextMenu.onOpen(I,async({event:e,contextMenu:o})=>{if(e.type!=="USER_PROFILE")return;let r=await t.show(o);r&&(r.style.color="#33ffee")})}catch(t){K.err.withContext("profileMenu")(t)}try{let t=q.ContextMenu.addButton(I),e=q.ContextMenu.addButton(I),o=q.ContextMenu.addButton(I);q.ContextMenu.onMediaItem(I,async({mediaCollection:r,contextMenu:s})=>{if(!m.room)return;let a=await r.count();if(!a||!s.isConnected)return;let l=a>1?`${a} morceaux`:"\\xE0 la file",i=(c,d)=>async()=>{d.text="TidalSync : envoi\\u2026";try{let p=await Yt(r);p.length&&b({type:c,tracks:p})}catch(p){K.err.withContext("contextMenu")(p)}q.redux.actions["contextMenu/CLOSE"]()};t.text=`TidalSync : ajouter ${l}`,t.onClick(i("add",t)),o.text=a>1?`TidalSync : jouer maintenant (${a} morceaux)`:"TidalSync : jouer maintenant",o.onClick(async()=>{o.text="TidalSync : envoi\\u2026";try{let c=await Yt(r);c.length&&b({type:"playNow",track:c[0],pos:0,playing:!0,...c.length>1?{rest:c.slice(1,101)}:{}})}catch(c){K.err.withContext("contextMenu")(c)}q.redux.actions["contextMenu/CLOSE"]()}),e.text=a>1?`TidalSync : lire ces ${a} morceaux juste apr\\xE8s`:"TidalSync : lire juste apr\\xE8s",e.onClick(i("addNext",e)),await o.show(s),await t.show(s),(!(r instanceof q.Playlist)||a<=50)&&await e.show(s)})}catch(t){K.err.withContext("contextMenu")(t)}var st=document.createElement("div");st.id="ts-float";st.title="Ouvrir TidalSync (Ctrl+Shift+Y)";st.onclick=Ot;var Io=["importations","uploads","imports","mes importations"],is=["pour vous","for you","s\\xE9lection de l\'\\xE9quipe","selection de l\'equipe","staff picks","editor\'s picks"],Mo=t=>(t.textContent??"").replace(/\\s+/g," ").trim().toLowerCase();function $o(){if(document.querySelector("[data-ts-hometab]"))return;let t=document.querySelectorAll("a, button, [role=\'tab\'], li");for(let e of t){if(!Io.includes(Mo(e))||e.closest("#ts-root, .ts-root"))continue;let o=e;for(let i=0;i<4&&o;i++){let c=o.parentElement;if(c&&[...c.children].some(d=>d!==o&&is.includes(Mo(d))))break;o=c}if(!o?.parentElement)continue;let r=o.cloneNode(!0);r.setAttribute("data-ts-hometab","");for(let i of[r,...r.querySelectorAll("*")]){i.removeAttribute("href"),i.removeAttribute("id"),i.removeAttribute("aria-current"),i.hasAttribute("aria-selected")&&i.setAttribute("aria-selected","false");for(let c of[...i.classList])/active|selected|current/i.test(c)&&i.classList.remove(c)}let s=document.createTreeWalker(r,NodeFilter.SHOW_TEXT),a=!1;for(let i=s.nextNode();i;i=s.nextNode())!a&&Io.includes((i.textContent??"").trim().toLowerCase())&&(i.textContent="TidalSync",a=!0);a||(r.textContent="TidalSync"),r.style.cursor="pointer",r.title="Ouvrir TidalSync (Ctrl+Shift+Y)";let l=i=>{i.preventDefault(),i.stopPropagation(),Ot()};r.addEventListener("click",l,!0),r.addEventListener("keydown",i=>(i.key==="Enter"||i.key===" ")&&l(i)),!r.hasAttribute("tabindex")&&r.tagName!=="A"&&r.tagName!=="BUTTON"&&(r.tabIndex=0),o.after(r);return}}var re=null,Ao=new MutationObserver(()=>{re||(re=setTimeout(()=>{re=null;try{$o()}catch{}},600))});Ao.observe(document.body,{childList:!0,subtree:!0});try{$o()}catch{}I.add(()=>{Ao.disconnect(),re&&clearTimeout(re),document.querySelectorAll("[data-ts-hometab]").forEach(t=>t.remove())});I.add(()=>st.remove());var ls=()=>{if(!u.showFloatingButton)return st.remove();st.isConnected||(document.body??document.documentElement).appendChild(st);let t=m.room?m.sync:m.conn,e=m.room?`${m.room.name} \\xB7 ${m.room.members.length} \\u{1F465}`:m.conn==="reconnecting"?"reconnexion\\u2026":"";st.innerHTML=`<span class="ts-dot ts-${t}"></span><span><span class="ts-float-logo">TidalSync</span></span><span></span>`,st.lastChild.textContent=e?"\\xB7 "+e:""},Eo="",ds=setInterval(()=>{let t=`${u.showFloatingButton}${m.conn}${m.sync}${m.room?.name}${m.room?.members.length}`;(t!==Eo||!st.isConnected)&&(Eo=t,ls())},500);I.add(()=>clearInterval(ds));u.autoJoin&&u.lastCode&&(0,q.safeTimeout)(I,()=>!fo()&&Ne(u.name,u.lastCode,u.lastPassword),1500);var ga=()=>{let[t,e]=Y.default.useState(u.autoJoin),[o,r]=Y.default.useState(u.showFloatingButton),[s,a]=Y.default.useState(u.seekLatencyMs),[l,i]=Y.default.useState(u.uiScale||100);return Y.default.createElement(J.LunaSettings,null,Y.default.createElement(J.LunaButtonSetting,{title:"Ouvrir TidalSync",desc:"Raccourci : Ctrl+Shift+Y, ou menu de ton profil \\u2192 TidalSync",onClick:Ot},"Ouvrir"),Y.default.createElement(J.LunaSwitchSetting,{title:"Rejoindre automatiquement la derni\\xE8re salle",desc:"Au d\\xE9marrage de Tidal",checked:t,onChange:(c,d)=>e(u.autoJoin=d)}),Y.default.createElement(J.LunaSwitchSetting,{title:"Bouton flottant",desc:"Affiche l\'\\xE9tat de la synchro en bas \\xE0 droite",checked:o,onChange:(c,d)=>r(u.showFloatingButton=d)}),Y.default.createElement(J.LunaNumberSetting,{title:"Compensation de latence (ms)",desc:"Augmente si tu es toujours un peu en retard sur les autres, baisse si tu es en avance (d\\xE9faut 250)",value:s,min:0,max:2e3,onNumber:c=>a(u.seekLatencyMs=c)}),Y.default.createElement(J.LunaNumberSetting,{title:"Taille de l\'interface (%)",desc:"Agrandit ou r\\xE9duit la page TidalSync, en plus de l\'adaptation automatique \\xE0 ton \\xE9cran (d\\xE9faut 100). Raccourcis : Ctrl+Alt+= et Ctrl+Alt+\\u2212",value:l,min:60,max:160,onNumber:c=>{_t(c),i(u.uiScale)}}))};export{ga as Settings,Fo as errSignal,as as page,I as unloads};\n//# sourceMappingURL=TidalSync.mjs.map\n' };
globalThis.__TS_FONTS = { "anton.woff2": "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", "archivo-black.woff2": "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", "bricolage.woff2": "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", "dm-serif-italic.woff2": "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", "fredoka.woff2": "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", "righteous.woff2": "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", "space-grotesk-light.woff2": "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", "special-elite.woff2": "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" };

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

// lib/budget.js
var KEY = process.env.RENDER_API_KEY || "";
var SERVICE = process.env.RENDER_SERVICE_ID || "";
var WARN_GB = Number(process.env.BUDGET_WARN_GB || 4);
var STOP_GB = Number(process.env.BUDGET_STOP_GB || 4.8);
var FROM = process.env.BUDGET_FROM || "2027-01";
var active = (d = /* @__PURE__ */ new Date()) => d.getUTCFullYear() * 100 + d.getUTCMonth() + 1 >= Number(FROM.replace("-", ""));
var EVERY_MS = Number(process.env.BUDGET_EVERY_MS || 15 * 60 * 1e3);
var API = process.env.RENDER_API_BASE || "https://api.render.com";
var budget = {
  enabled: !!(KEY && SERVICE),
  usedGB: null,
  // null = inconnu
  checkedAt: 0,
  paused: false,
  warnedMonth: "",
  error: "",
  lastWebhook: process.env.DISCORD_ALERT_WEBHOOK || ""
};
var monthKey = (d = /* @__PURE__ */ new Date()) => `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}`;
var monthStart = (d = /* @__PURE__ */ new Date()) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
function totalGB(json) {
  const series = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [json];
  let mb = 0;
  for (const s of series) {
    const unit = String(s?.unit ?? "mb").toLowerCase();
    const k = unit.startsWith("g") ? 1024 : unit.startsWith("k") ? 1 / 1024 : unit === "b" || unit.startsWith("byte") ? 1 / 1048576 : 1;
    for (const v of s?.values ?? []) mb += (Number(v?.value) || 0) * k;
  }
  return mb / 1024;
}
var onChange = () => {
};
function onBudgetChange(fn) {
  onChange = fn;
}
async function check() {
  if (!budget.enabled) return;
  try {
    const q = new URLSearchParams({ resource: SERVICE, startTime: monthStart().toISOString(), endTime: (/* @__PURE__ */ new Date()).toISOString() });
    const res = await fetch(`${API}/v1/metrics/bandwidth?${q}`, { headers: { Authorization: `Bearer ${KEY}`, Accept: "application/json" } });
    if (!res.ok) throw new Error(`Render a r\xE9pondu ${res.status}`);
    const json = await res.json();
    budget.usedGB = Math.round(totalGB(json) * 1e3) / 1e3;
    budget.checkedAt = Date.now();
    budget.error = "";
    const wasPaused = budget.paused;
    budget.paused = active() && budget.usedGB >= STOP_GB;
    console.log(`Bande passante ce mois-ci : ${budget.usedGB} Go (alerte \xE0 ${WARN_GB}, pause \xE0 ${STOP_GB})`);
    if (active() && budget.usedGB >= WARN_GB && budget.warnedMonth !== monthKey()) {
      budget.warnedMonth = monthKey();
      await alert(budget.paused ? `\u26D4 TidalSync s'est mis en pause : ${budget.usedGB.toFixed(2)} Go utilis\xE9s ce mois-ci sur les 5 Go gratuits de Render. Il repartira tout seul le 1er du mois.` : `\u26A0\uFE0F TidalSync a utilis\xE9 ${budget.usedGB.toFixed(2)} Go de bande passante ce mois-ci, sur les 5 Go gratuits de Render. Pause automatique \xE0 ${STOP_GB} Go.`);
    } else if (budget.paused && !wasPaused) {
      await alert(`\u26D4 TidalSync s'est mis en pause : ${budget.usedGB.toFixed(2)} Go utilis\xE9s ce mois-ci. Il repartira tout seul le 1er du mois.`);
    }
    if (wasPaused !== budget.paused) onChange(budget);
  } catch (e) {
    budget.error = String(e?.message || e);
    console.warn("Garde-fou bande passante :", budget.error);
  }
}
async function alert(text2) {
  onChange(budget, text2);
  if (!budget.lastWebhook) return;
  try {
    await fetch(budget.lastWebhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "TidalSync", content: text2, allowed_mentions: { parse: [] } }) });
  } catch {
  }
}
var testSent = false;
async function testAlert() {
  if (testSent) return { ok: false, error: "Test d\xE9j\xE0 envoy\xE9 depuis le dernier d\xE9marrage" };
  if (!budget.lastWebhook) return { ok: false, error: "Aucun webhook Discord configur\xE9" };
  testSent = true;
  try {
    const res = await fetch(budget.lastWebhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "TidalSync", content: `\u2705 TidalSync : test du garde-fou. Bande passante ce mois-ci : ${budget.usedGB ?? "?"} Go sur 5 Go gratuits. Alerte \xE0 ${WARN_GB} Go, pause \xE0 ${STOP_GB} Go.`, allowed_mentions: { parse: [] } }) });
    return { ok: res.ok, status: res.status };
  } catch (e) {
    return { ok: false, error: String(e?.message || e) };
  }
}
function startBudget() {
  if (!budget.enabled) {
    console.log("Garde-fou bande passante : inactif (pas de cl\xE9 RENDER_API_KEY)");
    return;
  }
  void check();
  setInterval(() => void check(), EVERY_MS).unref?.();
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
    members: [...r.members.values()].map((m) => ({ id: m.id, name: m.name, status: m.status, statusMsg: m.statusMsg, follow: m.follow, rtt: m.rtt ?? null, joinedAt: m.joinedAt, avatar: m.avatar ? m.avatar.ver : null, tidalName: m.tidalName || null })),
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
    sendState(r);
  }, 30);
}
var AUTOPOST_DELAY = 6e3;
function autoPostCheck(r) {
  if (!r.autoHooks?.size) return;
  const it = currentItem(r);
  if (!it || !r.playing && !r.waiting) return;
  if (r.autoPostUid === it.uid) return;
  r.autoPostUid = it.uid;
  clearTimeout(r.autoPostTimer);
  const uid = it.uid;
  let tries = 0;
  const fire = () => {
    const cur = currentItem(r);
    if (!cur || cur.uid !== uid || !rooms.has(r.code)) return;
    if (!cur.title && tries++ < 3) {
      r.autoPostTimer = setTimeout(fire, 4e3);
      return;
    }
    for (const webhook of r.autoHooks.keys()) {
      const key = `${webhook.slice(-12)}:${uid}`;
      r.discordSent ??= /* @__PURE__ */ new Map();
      if (r.discordSent.has(key)) continue;
      r.discordSent.set(key, now());
      if (r.discordSent.size > 200) r.discordSent.delete(r.discordSent.keys().next().value);
      sendToDiscord(r, { kind: "now", webhook, accent: r.accents?.get(uid) }).catch((e) => ({ ok: false, error: String(e?.message || e) })).then((out) => {
        if (out.ok) return;
        r.discordSent.delete(key);
        console.warn("Publication Discord automatique rat\xE9e :", out.error || out.status);
        if (out.status === 404 || out.status === 401) {
          r.autoHooks.delete(webhook);
          sysChat(r, "Le webhook Discord ne marche plus (supprim\xE9 ?) : publication automatique arr\xEAt\xE9e. Remets-en un dans \u2699.", "settings");
        }
      });
    }
  };
  r.autoPostTimer = setTimeout(fire, AUTOPOST_DELAY);
}
function sendState(r) {
  autoPostCheck(r);
  const full = publicState(r);
  const t = now();
  const qkey = JSON.stringify([full.queue, full.history]);
  let light = null;
  for (const m of r.members.values()) {
    if (m.delta && m.qkey === qkey) {
      light ??= JSON.stringify({ type: "state", room: { ...full, queue: void 0, history: void 0, same: 1 }, serverNow: t });
      if (m.ws.readyState === 1) m.ws.send(light);
    } else {
      if (m.delta) m.qkey = qkey;
      send(m.ws, { type: "state", room: full, serverNow: t });
    }
  }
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
    if (Array.isArray(msg.caps)) member.delta = msg.caps.includes("delta");
    if (budget.paused && (msg.type === "create" || msg.type === "join" || msg.type === "hello")) return send(ws, { type: "error", fatal: true, code: "paused", msg: PAUSED_MSG() });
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
  if (!["status", "ping", "chat", "react", "report", "search", "listRooms", "ready", "discord", "avatar"].includes(msg.type)) {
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
    case "avatar": {
      const reply = (ok, error) => send(ws, { type: "avatarResult", ok, error });
      const url = String(msg.url || "");
      if (msg.tidalName !== void 0) member.tidalName = String(msg.tidalName || "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 32) || null;
      if (!url) {
        member.avatar = null;
        pushState(r);
        return reply(true);
      }
      loadAvatar(url).then((img) => {
        if (!img) return reply(false, "Image introuvable ou trop lourde");
        member.avatar = { ...img, ver: Math.random().toString(36).slice(2, 8) };
        pushState(r);
        reply(true);
      });
      return;
    }
    case "discordConfig": {
      const webhook = String(msg.webhook || "").trim();
      r.autoHooks ??= /* @__PURE__ */ new Map();
      for (const [w, v] of r.autoHooks) if (v.by === member.id && (w !== webhook || !msg.auto)) r.autoHooks.delete(w);
      if (msg.auto && WEBHOOK_RE.test(webhook)) {
        const fresh = !r.autoHooks.has(webhook);
        r.autoHooks.set(webhook, { by: member.id });
        if (r.autoHooks.size > 3) r.autoHooks.delete(r.autoHooks.keys().next().value);
        if (fresh) {
          r.autoPostUid = null;
          autoPostCheck(r);
        }
      }
      return;
    }
    case "discordAccent": {
      if (typeof msg.uid === "string" && /^#?[0-9a-f]{6}$/i.test(String(msg.accent || ""))) {
        r.accents ??= /* @__PURE__ */ new Map();
        r.accents.set(msg.uid, String(msg.accent));
        if (r.accents.size > 50) r.accents.delete(r.accents.keys().next().value);
      }
      return;
    }
    case "discord": {
      if (WEBHOOK_RE.test(String(msg.webhook || "")) && !process.env.DISCORD_ALERT_WEBHOOK) budget.lastWebhook = String(msg.webhook);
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
      sendToDiscord(r, { kind, webhook: msg.webhook, accent: msg.accent }).catch((e) => ({ ok: false, error: String(e?.message || e) })).then((out) => {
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
var FONTS = (() => {
  if (globalThis.__TS_FONTS) return Object.fromEntries(Object.entries(globalThis.__TS_FONTS).map(([k, v]) => [k, Buffer.from(v, "base64")]));
  const dir = import_node_path2.default.join(import_node_path2.default.dirname((0, import_node_url.fileURLToPath)(import_meta.url)), "fonts");
  try {
    return Object.fromEntries(import_node_fs2.default.readdirSync(dir).filter((f) => f.endsWith(".woff2")).map((f) => [f, import_node_fs2.default.readFileSync(import_node_path2.default.join(dir, f))]));
  } catch {
    return {};
  }
})();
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
var AVATAR_HOSTS = /^https:\/\/(resources\.tidal\.com|images\.tidal\.com|cdn\.discordapp\.com|media\.discordapp\.net)\//;
var AVATAR_MAX = 300 * 1024;
async function loadAvatar(url) {
  const m = url.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
  if (m) {
    const buf = Buffer.from(m[2], "base64");
    return buf.length && buf.length <= AVATAR_MAX ? { mime: m[1], buf } : null;
  }
  if (!AVATAR_HOSTS.test(url)) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8e3) });
    const mime = (res.headers.get("content-type") || "").split(";")[0];
    if (!res.ok || !/^image\//.test(mime)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length <= AVATAR_MAX * 3 ? { mime, buf } : null;
  } catch {
    return null;
  }
}
var CORS = { "access-control-allow-origin": "*", "cache-control": "no-cache" };
var server = import_node_http.default.createServer((req, res) => {
  const p = new URL(req.url, "http://x").pathname.replace(/\/+$/, "");
  if (p.startsWith("/fonts/")) {
    const body = FONTS[p.slice(7)];
    if (!body) {
      res.writeHead(404, CORS);
      return res.end("Introuvable");
    }
    res.writeHead(200, { ...CORS, "content-type": "font/woff2", "cache-control": "public, max-age=604800" });
    return res.end(body);
  }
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
  const av = p.match(/^\/avatar\/([A-Z0-9]{4})\/([\w-]{1,64})$/i);
  if (av) {
    const m = rooms.get(av[1].toUpperCase())?.members.get(av[2]);
    if (!m?.avatar) {
      res.writeHead(404, CORS);
      return res.end();
    }
    res.writeHead(200, { ...CORS, "content-type": m.avatar.mime, "cache-control": "public, max-age=86400" });
    return res.end(m.avatar.buf);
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
  if (p === "/debug/budget/test" && req.method === "POST") {
    testAlert().then((out) => {
      res.writeHead(200, { ...CORS, "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(out));
    });
    return;
  }
  if (p === "/debug/budget") {
    res.writeHead(200, { ...CORS, "content-type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({ enabled: budget.enabled, usedGB: budget.usedGB, paused: budget.paused, checkedAt: budget.checkedAt ? new Date(budget.checkedAt).toISOString() : null, error: budget.error || null }));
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
var wss = new import_websocket_server.default({ server, maxPayload: 512 * 1024, perMessageDeflate: { threshold: 256, zlibDeflateOptions: { level: 6 } } });
wss.on("error", () => {
});
wss.on("connection", (ws) => {
  const member = { id: (0, import_node_crypto.randomUUID)().slice(0, 8), name: "?", status: "connecting", ws };
  const roomRef = { room: null };
  ws.on("error", (e) => {
    console.warn("Connexion ferm\xE9e :", e?.message || e);
    try {
      ws.terminate();
    } catch {
    }
  });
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
var PAUSED_MSG = () => `Le serveur TidalSync est en pause : la bande passante gratuite du mois est presque \xE9puis\xE9e (${budget.usedGB?.toFixed(2)} Go). Il repartira tout seul le 1er du mois.`;
onBudgetChange((b, text2) => {
  for (const r of rooms.values()) {
    if (text2) sysChat(r, text2, "settings");
    if (b.paused) for (const m of r.members.values()) {
      send(m.ws, { type: "error", fatal: true, code: "paused", msg: PAUSED_MSG() });
      try {
        m.ws.close();
      } catch {
      }
    }
  }
});
startBudget();
server.listen(PORT, () => {
  console.log(`TidalSync serveur en \xE9coute sur le port ${PORT}`);
  console.log("Laisse cette fen\xEAtre ouverte. Adresse pour toi : localhost:" + PORT);
  console.log(tidalApi.enabled ? "API Tidal : activ\xE9e (recherche + infos des morceaux)" : "API Tidal : d\xE9sactiv\xE9e (facultatif, voir LISEZMOI)");
});
