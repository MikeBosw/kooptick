"use strict"
var __makeTemplateObject =
  (this && this.__makeTemplateObject) ||
  function (cooked, raw) {
    if (Object.defineProperty) {
      Object.defineProperty(cooked, "raw", { value: raw })
    } else {
      cooked.raw = raw
    }
    return cooked
  }
var __assign =
  (this && this.__assign) ||
  function () {
    __assign =
      Object.assign ||
      function (t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
          s = arguments[i]
          for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p)) t[p] = s[p]
        }
        return t
      }
    return __assign.apply(this, arguments)
  }
var __awaiter =
  (this && this.__awaiter) ||
  function (thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P
        ? value
        : new P(function (resolve) {
            resolve(value)
          })
    }
    return new (P || (P = Promise))(function (resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value))
        } catch (e) {
          reject(e)
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value))
        } catch (e) {
          reject(e)
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected)
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next())
    })
  }
var __generator =
  (this && this.__generator) ||
  function (thisArg, body) {
    var _ = {
        label: 0,
        sent: function () {
          if (t[0] & 1) throw t[1]
          return t[1]
        },
        trys: [],
        ops: [],
      },
      f,
      y,
      t,
      g
    return (
      (g = { next: verb(0), throw: verb(1), return: verb(2) }),
      typeof Symbol === "function" &&
        (g[Symbol.iterator] = function () {
          return this
        }),
      g
    )
    function verb(n) {
      return function (v) {
        return step([n, v])
      }
    }
    function step(op) {
      if (f) throw new TypeError("Generator is already executing.")
      while (_)
        try {
          if (
            ((f = 1),
            y &&
              (t =
                op[0] & 2
                  ? y["return"]
                  : op[0]
                  ? y["throw"] || ((t = y["return"]) && t.call(y), 0)
                  : y.next) &&
              !(t = t.call(y, op[1])).done)
          )
            return t
          if (((y = 0), t)) op = [op[0] & 2, t.value]
          switch (op[0]) {
            case 0:
            case 1:
              t = op
              break
            case 4:
              _.label++
              return { value: op[1], done: false }
            case 5:
              _.label++
              y = op[1]
              op = [0]
              continue
            case 7:
              op = _.ops.pop()
              _.trys.pop()
              continue
            default:
              if (
                !((t = _.trys), (t = t.length > 0 && t[t.length - 1])) &&
                (op[0] === 6 || op[0] === 2)
              ) {
                _ = 0
                continue
              }
              if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) {
                _.label = op[1]
                break
              }
              if (op[0] === 6 && _.label < t[1]) {
                _.label = t[1]
                t = op
                break
              }
              if (t && _.label < t[2]) {
                _.label = t[2]
                _.ops.push(op)
                break
              }
              if (t[2]) _.ops.pop()
              _.trys.pop()
              continue
          }
          op = body.call(thisArg, _)
        } catch (e) {
          op = [6, e]
          y = 0
        } finally {
          f = t = 0
        }
      if (op[0] & 5) throw op[1]
      return { value: op[0] ? op[1] : void 0, done: true }
    }
  }
Object.defineProperty(exports, "__esModule", { value: true })
exports.createAuth = void 0
var auth0_spa_js_1 = require("@auth0/auth0-spa-js")
var nulls_1 = require("../nulls")
var router_1 = require("next/router")
var ktg_1 = require("../ktg/ktg")
var graphql_tag_1 = require("graphql-tag")
var CREATE_OR_GET_KOOPTIAN = graphql_tag_1.default(
  templateObject_1 ||
    (templateObject_1 = __makeTemplateObject(
      [
        "\n  mutation InsertOrGetKooptian($username: String!) {\n    insert_kooptian(\n      objects: { username: $username }\n      on_conflict: { constraint: kooptian_username_key, update_columns: [username] }\n    ) {\n      returning {\n        id\n      }\n    }\n  }\n",
      ],
      [
        "\n  mutation InsertOrGetKooptian($username: String!) {\n    insert_kooptian(\n      objects: { username: $username }\n      on_conflict: { constraint: kooptian_username_key, update_columns: [username] }\n    ) {\n      returning {\n        id\n      }\n    }\n  }\n",
      ]
    ))
)
var AuthImpl = /** @class */ (function () {
  function AuthImpl(onAuthChange) {
    var _this = this
    this.onAuthChange = onAuthChange
    this.setState = function (s) {
      if (
        JSON.stringify(s.kooptian) === JSON.stringify(_this._state.kooptian) &&
        s.pending === _this._state.pending
      ) {
        return
      }
      console.info("auth status:", { kooptian: s.kooptian, pending: s.pending })
      _this._state = s
      _this.onAuthChange(s)
    }
    this._state = { auth: this, pending: true }
  }
  Object.defineProperty(AuthImpl.prototype, "state", {
    get: function () {
      return this._state
    },
    enumerable: false,
    configurable: true,
  })
  AuthImpl.prototype.signIn = function () {
    return __awaiter(this, void 0, void 0, function () {
      var auth0
      return __generator(this, function (_a) {
        switch (_a.label) {
          case 0:
            return [4 /*yield*/, this.init()]
          case 1:
            auth0 = _a.sent()
            if (!auth0) {
              return [2 /*return*/]
            }
            if (this._state.kooptian) {
              return [2 /*return*/]
            }
            if (!(process.env.NEXT_PUBLIC_AUTH0_POP_UP === "true")) return [3 /*break*/, 4]
            return [4 /*yield*/, auth0.loginWithPopup()]
          case 2:
            _a.sent()
            return [4 /*yield*/, this.loadExistingKooptian()]
          case 3:
            _a.sent()
            return [3 /*break*/, 6]
          case 4:
            console.info("logging in with redirect URI", getLoginHandlerUrl())
            return [
              4 /*yield*/,
              auth0.loginWithRedirect({
                redirect_uri: getLoginHandlerUrl(),
              }),
            ]
          case 5:
            _a.sent()
            _a.label = 6
          case 6:
            return [2 /*return*/]
        }
      })
    })
  }
  AuthImpl.prototype.signOut = function () {
    var _this = this
    if (!this.auth0) {
      return
    }
    router_1.default.push("/").finally(function () {
      var _a
      ;(_a = _this.auth0) === null || _a === void 0 ? void 0 : _a.logout({ localOnly: true })
      _this.setState({ pending: false, auth: _this })
    })
  }
  AuthImpl.prototype.init = function () {
    return __awaiter(this, void 0, void 0, function () {
      var _a
      return __generator(this, function (_b) {
        switch (_b.label) {
          case 0:
            if (!process.browser) {
              return [2 /*return*/, undefined]
            }
            if (this.auth0) {
              return [2 /*return*/, this.auth0]
            }
            _b.label = 1
          case 1:
            _b.trys.push([1, , 4, 5])
            _a = this
            return [
              4 /*yield*/,
              auth0_spa_js_1.default({
                domain: nulls_1.mustBe(process.env.NEXT_PUBLIC_AUTH0_DOMAIN),
                client_id: nulls_1.mustBe(process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID),
                useRefreshTokens: true,
                cacheLocation: "localstorage",
                audience: "ktg",
              }),
            ]
          case 2:
            _a.auth0 = _b.sent()
            return [4 /*yield*/, this.loadExistingKooptian()]
          case 3:
            _b.sent()
            return [3 /*break*/, 5]
          case 4:
            if (this._state.pending) {
              this.setState(__assign(__assign({}, this._state), { pending: false }))
            }
            return [7 /*endfinally*/]
          case 5:
            return [2 /*return*/, this.auth0]
        }
      })
    })
  }
  AuthImpl.prototype.loadExistingKooptian = function () {
    var _a, _b
    return __awaiter(this, void 0, void 0, function () {
      var auth0,
        e_1,
        isAuthenticated,
        token,
        kooptianFromAuth0,
        username,
        ktg,
        _c,
        data,
        errors,
        id,
        kooptian
      var _this = this
      return __generator(this, function (_d) {
        switch (_d.label) {
          case 0:
            return [4 /*yield*/, this.init()]
          case 1:
            auth0 = _d.sent()
            if (!auth0) {
              return [2 /*return*/]
            }
            if (!(process.browser && window.location.hash === "#auth")) return [3 /*break*/, 7]
            this.setState(__assign(__assign({}, this._state), { pending: true }))
            _d.label = 2
          case 2:
            _d.trys.push([2, 6, , 7])
            return [4 /*yield*/, auth0.handleRedirectCallback()]
          case 3:
            _d.sent()
            if (!process.browser) return [3 /*break*/, 5]
            console.info(
              "auth callback handled; dropping query params, going to " + router_1.default.pathname
            )
            return [4 /*yield*/, router_1.default.push(router_1.default.pathname)]
          case 4:
            _d.sent()
            _d.label = 5
          case 5:
            return [3 /*break*/, 7]
          case 6:
            e_1 = _d.sent()
            // this can happen without it being a problem
            console.info("error handling auth0 redirect callback", e_1)
            return [3 /*break*/, 7]
          case 7:
            return [4 /*yield*/, auth0.isAuthenticated()]
          case 8:
            isAuthenticated = _d.sent()
            if (!isAuthenticated) {
              this.signOut()
              return [2 /*return*/]
            }
            this.setState(__assign(__assign({}, this._state), { pending: true }))
            console.info("getting existing auth token")
            return [4 /*yield*/, getExistingToken(auth0)]
          case 9:
            token = _d.sent()
            if (!token) {
              this.signOut()
              return [2 /*return*/]
            }
            console.info("getting ktg client")
            return [4 /*yield*/, auth0.getUser()]
          case 10:
            kooptianFromAuth0 = _d.sent()
            if (!kooptianFromAuth0) {
              this.signOut()
              return [2 /*return*/]
            }
            console.info("getting kooptian id")
            username = kooptianFromAuth0.email
            ktg = ktg_1.getOrCreateKtgClient(token, function (e) {
              console.error("auth error; logging out", e)
              _this.signOut()
            }).ktg
            return [
              4 /*yield*/,
              ktg.mutate({
                mutation: CREATE_OR_GET_KOOPTIAN,
                variables: { username: username },
              }),
            ]
          case 11:
            ;(_c = _d.sent()), (data = _c.data), (errors = _c.errors)
            if (errors === null || errors === void 0 ? void 0 : errors.length) {
              throw new Error(
                "could not find or create id for Kooptian " + kooptianFromAuth0 + ": " + errors
              )
            }
            console.info("for " + username + ", data:", data)
            if (
              !((_b =
                (_a = data === null || data === void 0 ? void 0 : data.insert_kooptian) === null ||
                _a === void 0
                  ? void 0
                  : _a.returning) === null || _b === void 0
                ? void 0
                : _b.length)
            ) {
              throw new Error("could not find or create id for Kooptian " + kooptianFromAuth0)
            }
            id = data.insert_kooptian.returning[0].id
            kooptian = __assign(__assign({}, kooptianFromAuth0), { id: id, username: username })
            if (JSON.stringify(kooptian) === JSON.stringify(this._state.kooptian)) {
              return [2 /*return*/]
            }
            if (kooptian) {
              console.info("Kooptian is authenticated as", kooptian.username)
            } else {
              console.info("Kooptian is either logged out or a first-time visitor")
            }
            this.setState({ auth: this, kooptian: kooptian, pending: false, ktg: ktg })
            return [2 /*return*/]
        }
      })
    })
  }
  return AuthImpl
})()
var getLoginHandlerUrl = function () {
  return process.browser
    ? window.location.protocol +
        "//" +
        window.location.hostname +
        (window.location.port ? ":" + window.location.port : "") +
        "/#auth"
    : "https://www.kooptick.com/#auth"
}
var getExistingToken = function (client) {
  return __awaiter(void 0, void 0, void 0, function () {
    var e_2
    return __generator(this, function (_a) {
      switch (_a.label) {
        case 0:
          _a.trys.push([0, 2, , 3])
          return [
            4 /*yield*/,
            client.getTokenSilently({
              redirect_uri: getLoginHandlerUrl(),
              timeoutInSeconds: 3,
            }),
          ]
        case 1:
          return [2 /*return*/, _a.sent()]
        case 2:
          e_2 = _a.sent()
          return [2 /*return*/, undefined]
        case 3:
          return [2 /*return*/]
      }
    })
  })
}
var _globalAuth = new AuthImpl(function () {
  return undefined
})
_globalAuth
  .init()
  .then()
  .catch(function (e) {
    return console.error("authentication failure:", e)
  })
exports.createAuth = function (onChange) {
  _globalAuth.onAuthChange = onChange
  return _globalAuth
}
var templateObject_1
