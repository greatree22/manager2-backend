import { QueryTypes, Transaction } from "sequelize";
import { sequelize } from '../../db/sequelize';

// 리졸버 타입 정의
type ResolverMap = {
    Query: Record<string, any>;
    Mutation: Record<string, any>;
};

// 공유정보 resolver
const sharedInfoResolvers: ResolverMap = {
    Query: {
        _dummy: () => "공유정보 기능 준비 중입니다."
    },
    Mutation: {
        _dummy: () => "공유정보 기능 준비 중입니다."
    }
};

export default sharedInfoResolvers; 