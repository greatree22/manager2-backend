import { IResolvers } from '@graphql-tools/utils';

// 각 카테고리별 리졸버 import
import volunteerResolvers from './volunteer/resolvers';
import myPageResolvers from './mypage/resolvers';
import sharedInfoResolvers from './shared-info/resolvers';
import inquiryManageResolvers from './inquiry-manage/resolvers';
import dharmaMeetResolvers from './dharma-meet/resolvers';
import commonResolvers from './common/resolvers';

// 카테고리별 resolver 병합
const resolvers: IResolvers = {
    // 스키마의 카테고리별 타입에 대응하는 리졸버 정의
    VolunteerQuery: {
        ...volunteerResolvers.Query
    },
    VolunteerMutation: {
        ...volunteerResolvers.Mutation
    },
    MyPageQuery: {
        ...myPageResolvers.Query
    },
    MyPageMutation: {
        ...myPageResolvers.Mutation
    },
    SharedInfoQuery: {
        ...sharedInfoResolvers.Query
    },
    SharedInfoMutation: {
        ...sharedInfoResolvers.Mutation
    },
    InquiryManageQuery: {
        ...inquiryManageResolvers.Query
    },
    InquiryManageMutation: {
        ...inquiryManageResolvers.Mutation
    },
    DharmaMeetQuery: {
        ...dharmaMeetResolvers.Query
    },
    DharmaMeetMutation: {
        ...dharmaMeetResolvers.Mutation
    },
    CommonQuery: {
        ...commonResolvers.Query
    },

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

export default resolvers;
