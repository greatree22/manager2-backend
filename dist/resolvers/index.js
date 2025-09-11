"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// 각 카테고리별 리졸버 import
const resolvers_1 = __importDefault(require("./volunteer/resolvers"));
const resolvers_2 = __importDefault(require("./mypage/resolvers"));
const resolvers_3 = __importDefault(require("./shared-info/resolvers"));
const resolvers_4 = __importDefault(require("./inquiry-manage/resolvers"));
const resolvers_5 = __importDefault(require("./dharma-meet/resolvers"));
const resolvers_6 = __importDefault(require("./common/resolvers"));
// 카테고리별 resolver 병합
const resolvers = {
    // 스키마의 카테고리별 타입에 대응하는 리졸버 정의
    VolunteerQuery: Object.assign({}, resolvers_1.default.Query),
    VolunteerMutation: Object.assign({}, resolvers_1.default.Mutation),
    MyPageQuery: Object.assign({}, resolvers_2.default.Query),
    MyPageMutation: Object.assign({}, resolvers_2.default.Mutation),
    SharedInfoQuery: Object.assign({}, resolvers_3.default.Query),
    SharedInfoMutation: Object.assign({}, resolvers_3.default.Mutation),
    InquiryManageQuery: Object.assign({}, resolvers_4.default.Query),
    InquiryManageMutation: Object.assign({}, resolvers_4.default.Mutation),
    DharmaMeetQuery: Object.assign({}, resolvers_5.default.Query),
    DharmaMeetMutation: Object.assign({}, resolvers_5.default.Mutation),
    CommonQuery: Object.assign({}, resolvers_6.default.Query),
    // 루트 Query에서 각 카테고리로 라우팅
    Query: {
        // 카테고리별 진입점
        volunteer: () => ({}), // 빈 객체를 반환하면 GraphQL이 VolunteerQuery 타입의 필드들을 해결할 때 해당 리졸버를 찾음
        myPage: () => ({}),
        sharedInfo: () => ({}),
        inquiryManage: () => ({}),
        dharmaMeet: () => ({}),
        common: () => ({}),
    },
    // 루트 Mutation에서 각 카테고리로 라우팅
    Mutation: {
        // 카테고리별 진입점
        volunteer: () => ({}),
        myPage: () => ({}),
        sharedInfo: () => ({}),
        inquiryManage: () => ({}),
        dharmaMeet: () => ({}),
    }
};
exports.default = resolvers;
//# sourceMappingURL=index.js.map