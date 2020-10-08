"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useKooptian = exports.useAuth = exports.AuthProvider = exports.AuthContext = void 0;
var react_1 = require("react");
var nulls_1 = require("../nulls");
var noAuth = function () {
    return undefined;
};
exports.AuthContext = react_1.default.createContext(noAuth());
exports.AuthProvider = exports.AuthContext.Provider;
exports.useAuth = function () { return nulls_1.mustBe(react_1.useContext(exports.AuthContext)); };
exports.useKooptian = function () { var _a; return nulls_1.mustBe((_a = react_1.useContext(exports.AuthContext)) === null || _a === void 0 ? void 0 : _a.kooptian); };
