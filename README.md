# 마이정토 백엔드 서비스

## 소개
마이정토 백엔드 서비스는 정토회 회원들을 위한 GraphQL API 서버입니다. 주요 기능은 다음과 같습니다:

- 구글 OAuth2.0 기반 사용자 인증
- 회원 메뉴 권한 관리 
- 봉사활동 신청 및 관리
- 교육이수 내역 관리
- 문의사항 관리
- FAQ 관리

## 기술 스택

- Node.js
- TypeScript
- Express
- Apollo Server (GraphQL)
- Docker

## 시작하기

### 환경 설정
프로젝트 루트에 `.env` 파일을 생성하고 다음 환경변수들을 설정하세요:

### 설치 및 실행

1. 의존성 모듈 설치

```bash
npm install
```

2. TypeScript 빌드
```bash
npm run build
```

3. 서비스 시작
```bash
npm run start
```

서버는 기본적으로 8080 포트에서 실행됩니다.

### Docker로 실행하기

```bash
docker build -t myjungto-backend .
docker run -d -p 8080:8080 --env-file .env myjungto-backend
```

## 프로젝트 구조

프로젝트는 다음과 같은 카테고리별로 구성되어 있습니다:

- **Volunteer**: 봉사활동 관련 기능을 담당합니다. (예: 봉사신청, 교육이수 내역 등)
- **MyPage**: 마이페이지 관련 기능을 담당합니다. (예: 마음나누기 등)
- **SharedInfo**: 공유 정보 관련 기능을 담당합니다. (현재 준비 중)
- **InquiryManage**: 문의사항관리 관련 기능을 담당합니다. (현재 준비 중)
- **DharmaMeet**: 법회 관련 기능을 담당합니다. (현재 준비 중)

각 카테고리는 `Query`와 `Mutation` 타입으로 나뉘어 있으며, 해당 카테고리의 기능을 제공합니다.

### 폴더 구조

```
/myjungto-backend
├── dist                          # 빌드된 파일들이 위치하는 폴더
│   ├── index.js                  # 애플리케이션 진입점
│   ├── resolvers.js              # 통합된 리졸버 (기존 방식)
│   ├── resolvers/                # 카테고리별 리졸버 폴더 (빌드된 JS 파일)
│   │   ├── index.js              # 리졸버 통합 모듈
│   │   ├── common/               # 공통 모듈
│   │   │   └── schema.graphql    # 공통 타입 정의 및 루트 Query/Mutation 정의
│   │   ├── volunteer/            # 국제지부 봉사자 관련 모듈
│   │   │   ├── resolvers.js      # 봉사자 관련 리졸버
│   │   │   └── schema.graphql    # 봉사자 관련 스키마
│   │   ├── mypage/               # 마이페이지 관련 모듈
│   │   │   ├── resolvers.js      # 마이페이지 관련 리졸버
│   │   │   └── schema.graphql    # 마이페이지 관련 스키마
│   │   ├── shared-info/          # 공유정보 관련 모듈
│   │   │   ├── resolvers.js      # 공유정보 관련 리졸버
│   │   │   └── schema.graphql    # 공유정보 관련 스키마
│   │   ├── inquiry-manage/       # 문의사항관리 관련 모듈
│   │   │   ├── resolvers.js      # 문의사항관리 관련 리졸버
│   │   │   └── schema.graphql    # 문의사항관리 관련 스키마
│   │   └── dharma-meet/          # 법회 관련 모듈
│   │       ├── resolvers.js      # 법회 관련 리졸버
│   │       └── schema.graphql    # 법회 관련 스키마
│   ├── utils/                    # 유틸리티 함수
│   ├── config/                   # 설정 파일
│   ├── templates/                # 템플릿 파일
│   ├── db/                       # 데이터베이스 관련 모듈
│   └── pages/                    # 페이지 관련 모듈
├── src                           # 소스 코드
│   ├── index.ts                  # 애플리케이션 진입점
│   ├── resolvers/                # 카테고리별 리졸버 폴더 (TypeScript 소스)
│   │   ├── index.ts              # 리졸버 통합 모듈
│   │   ├── volunteer/            # 국제지부 봉사자 관련 모듈
│   │   │   ├── resolvers.ts      # 봉사자 관련 리졸버
│   │   ├── mypage/               # 마이페이지 관련 모듈
│   │   │   ├── resolvers.ts      # 마이페이지 관련 리졸버
│   │   ├── shared-info/          # 공유정보 관련 모듈
│   │   │   ├── resolvers.ts      # 공유정보 관련 리졸버
│   │   ├── inquiry-manage/       # 문의사항관리 관련 모듈
│   │   │   ├── resolvers.ts      # 문의사항관리 관련 리졸버
│   │   └── dharma-meet/          # 법회 관련 모듈
│   │       ├── resolvers.ts      # 법회 관련 리졸버
│   ├── db/                       # 데이터베이스 관련 모듈
│   │   └── sequelize.ts          # Sequelize 설정
│   └── config/                   # 설정 파일
│       └── system.ts             # 시스템 설정
├── .env                          # 환경 변수
├── package.json                  # 프로젝트 의존성 및 스크립트
└── README.md                     # 프로젝트 문서
```

## 리졸버 및 스키마 구조

### 리졸버 구조

리졸버는 각 카테고리별로 모듈화되어 있으며, 다음과 같은 구조로 구성되어 있습니다:

1. **카테고리별 리졸버 파일**
   - `src/resolvers/[카테고리]/resolvers.ts`: 각 카테고리별 리졸버 함수를 정의합니다.
   - 각 리졸버 파일은 `Query`와 `Mutation` 객체를 포함하는 `ResolverMap` 타입의 객체를 내보냅니다.
   ```typescript
   // 예: src/resolvers/mypage/resolvers.ts
   type ResolverMap = {
       Query: Record<string, any>;
       Mutation: Record<string, any>;
   };

   const myPageResolvers: ResolverMap = {
       Query: {
           getHeartSharingList: async (_, { memId }) => {
               // 구현 내용
           }
       },
       Mutation: {
           insertHeartSharing: async (_, { memId, content }) => {
               // 구현 내용
           }
       }
   };

   export default myPageResolvers;
   ```

2. **리졸버 통합 모듈**
   - `src/resolvers/index.ts`: 모든 카테고리의 리졸버를 통합하여 Apollo Server에 제공합니다.
   - 각 카테고리별 리졸버를 import하고, 이를 GraphQL 스키마의 타입에 매핑합니다.
   - 루트 `Query`와 `Mutation` 타입에서 각 카테고리로 라우팅하는 역할을 합니다.
   ```typescript
   // src/resolvers/index.ts
   import volunteerResolvers from './volunteer/resolvers';
   import myPageResolvers from './mypage/resolvers';
   // 다른 카테고리 리졸버 import

   const resolvers = {
       // 스키마의 카테고리별 타입에 대응하는 리졸버 정의
       VolunteerQuery: {
           ...volunteerResolvers.Query
       },
       MyPageQuery: {
           ...myPageResolvers.Query
       },
       // 다른 카테고리 리졸버 매핑

       // 루트 Query에서 각 카테고리로 라우팅
       Query: {
           volunteer: () => ({}),
           myPage: () => ({}),
           // 다른 카테고리 진입점
       },
       Mutation: {
           volunteer: () => ({}),
           myPage: () => ({}),
           // 다른 카테고리 진입점
       }
   };
   ```

### 스키마 구조

GraphQL 스키마는 다음과 같은 구조로 구성되어 있습니다:

1. **카테고리별 스키마 파일**
   - `src/resolvers/[카테고리]/schema.graphql`: 각 카테고리별 타입, 쿼리, 뮤테이션을 정의합니다.
   - 각 스키마 파일은 해당 카테고리의 데이터 타입과 쿼리/뮤테이션 타입을 정의합니다.
   ```graphql
   # 예: src/resolvers/mypage/schema.graphql
   type HeartSharing {
     heart_id: Int!
     mem_id: Int!
     content: String!
     ins_dt: String
     upd_dt: String
   }

   type MyPageQuery {
     getHeartSharingList(memId: Int!): [HeartSharing]
   }

   type MyPageMutation {
     insertHeartSharing(memId: Int!, content: String!): InsertResult
   }
   ```

2. **공통 스키마 파일**
   - `src/resolvers/common/schema.graphql`: 공통 타입과 루트 Query/Mutation 타입을 정의합니다.
   - 루트 Query와 Mutation 타입은 각 카테고리의 Query와 Mutation 타입을 참조합니다.
   ```graphql
   # src/resolvers/common/schema.graphql
   type InsertResult {
     success: Boolean!
   }

   # 루트 Query 타입 정의
   type Query {
     volunteer: VolunteerQuery
     myPage: MyPageQuery
     sharedInfo: SharedInfoQuery
     inquiryManage: InquiryManageQuery
     dharmaMeet: DharmaMeetQuery
   }

   # 루트 Mutation 타입 정의
   type Mutation {
     volunteer: VolunteerMutation
     myPage: MyPageMutation
     sharedInfo: SharedInfoMutation
     inquiryManage: InquiryManageMutation
     dharmaMeet: DharmaMeetMutation
   }
   ```

3. **스키마 로딩 방식**
   - `src/index.ts`에서 `@graphql-tools/load-files`와 `@graphql-tools/merge`를 사용하여 모든 카테고리의 스키마 파일을 로드하고 병합합니다.
   ```typescript
   // src/index.ts
   import { loadFilesSync } from '@graphql-tools/load-files';
   import { mergeTypeDefs } from '@graphql-tools/merge';

   // 모든 카테고리의 스키마 파일을 로드
   const typesArray = loadFilesSync([
     resolve(__dirname, './resolvers/*/schema.graphql'),
     resolve(__dirname, './resolvers/common/schema.graphql')
   ]);

   // 스키마 파일들을 병합
   const typeDefs = mergeTypeDefs(typesArray);
   ```

## 기능 개발 가이드

새로운 기능을 개발하거나 기존 기능을 수정할 때는 다음 단계를 따르세요:

### 1. 카테고리 결정

개발하려는 기능이 어떤 카테고리에 속하는지 결정합니다. 기존 카테고리 중 하나에 속한다면 해당 카테고리의 파일을 수정하고, 새로운 카테고리가 필요하다면 새 폴더를 생성합니다.

### 새로운 카테고리 추가하기

새로운 카테고리를 추가하려면 다음 단계를 따르세요:

1. **카테고리 폴더 생성**
   - `src/resolvers/` 디렉토리 아래에 새로운 카테고리 폴더를 생성합니다. (예: `new-category`)
   - 해당 폴더 내에 `resolvers.ts` 파일을 생성합니다.

2. **리졸버 구현**
   - `resolvers.ts` 파일에 새로운 카테고리의 리졸버를 구현합니다.
   ```typescript
   import { sequelize } from '../../db/sequelize';
   import { QueryTypes } from 'sequelize';

   type ResolverMap = {
       Query: Record<string, any>;
       Mutation: Record<string, any>;
   };

   const newCategoryResolvers: ResolverMap = {
       Query: {
           // 쿼리 리졸버 구현
           getSomeData: async (_: any, { param }: { param: string }) => {
               // 구현 내용
           }
       },
       Mutation: {
           // 뮤테이션 리졸버 구현
           createSomething: async (_: any, { input }: { input: any }) => {
               // 구현 내용
           }
       }
   };

   export default newCategoryResolvers;
   ```

3. **스키마 파일 생성**
   - `src/resolvers/new-category/` 디렉토리를 생성합니다.
   - 해당 디렉토리에 `schema.graphql` 파일을 생성하고 타입, 쿼리, 뮤테이션을 정의합니다.
   ```graphql
   # 새로운 카테고리 관련 타입 정의
   type SomeDataType {
     id: Int!
     name: String!
     description: String
   }

   # 새로운 카테고리 관련 Query
   type NewCategoryQuery {
     getSomeData(param: String!): [SomeDataType]
   }

   # 새로운 카테고리 관련 Mutation
   type NewCategoryMutation {
     createSomething(name: String!, description: String): InsertResult
   }
   ```

4. **리졸버 통합 모듈 업데이트**
   - `src/resolvers/index.ts` 파일을 수정하여 새로운 카테고리의 리졸버를 추가합니다.
   ```typescript
   import newCategoryResolvers from './new-category/resolvers';

   // 기존 import 문 아래에 추가

   const resolvers = {
       // 기존 리졸버 매핑
       VolunteerQuery: {
           ...volunteerResolvers.Query
       },
       // 새로운 카테고리 리졸버 매핑
       NewCategoryQuery: {
           ...newCategoryResolvers.Query
       },
       NewCategoryMutation: {
           ...newCategoryResolvers.Mutation
       },

       Query: {
           // 기존 쿼리
           volunteer: () => ({}),
           // 새로운 카테고리 추가
           newCategory: () => ({})
       },
       Mutation: {
           // 기존 뮤테이션
           volunteer: () => ({}),
           // 새로운 카테고리 추가
           newCategory: () => ({})
       }
   };
   ```

5. **루트 Query/Mutation 타입 업데이트**
   - `src/resolvers/common/schema.graphql` 파일을 수정하여 새로운 카테고리를 루트 Query와 Mutation 타입에 추가합니다.
   ```graphql
   # 루트 Query 타입 정의
   type Query {
     volunteer: VolunteerQuery
     myPage: MyPageQuery
     sharedInfo: SharedInfoQuery
     inquiryManage: InquiryManageQuery
     dharmaMeet: DharmaMeetQuery
     # 새로운 카테고리 추가
     newCategory: NewCategoryQuery
   }

   # 루트 Mutation 타입 정의
   type Mutation {
     volunteer: VolunteerMutation
     myPage: MyPageMutation
     sharedInfo: SharedInfoMutation
     inquiryManage: InquiryManageMutation
     dharmaMeet: DharmaMeetMutation
     # 새로운 카테고리 추가
     newCategory: NewCategoryMutation
   }
   ```

6. **빌드 및 테스트**
   - 변경사항을 적용하기 위해 프로젝트를 빌드하고 테스트합니다.
   ```bash
   npm run build
   npm run start
   ```

### 2. 스키마 정의

해당 카테고리의 `schema.graphql` 파일에 새로운 타입, 쿼리, 뮤테이션을 정의합니다. 스키마 파일은 `src/resolvers/[카테고리]/schema.graphql`에 위치합니다.

예: `src/resolvers/mypage/schema.graphql`에 새로운 쿼리 추가
```graphql
type MyPageQuery {
  # 기존 쿼리
  getHeartSharingList(memId: Int!): [HeartSharing]
  
  # 새로운 쿼리 추가
  getMyProfile(memId: Int!): UserProfile
}

# 새로운 타입 정의
type UserProfile {
  mem_id: Int!
  name: String!
  email: String
  phone: String
}
```

### 3. 리졸버 구현

해당 카테고리의 `resolvers.ts` 파일에 새로운 리졸버 함수를 구현합니다. 리졸버 파일은 `src/resolvers/[카테고리]/resolvers.ts`에 위치합니다.

예: `src/resolvers/mypage/resolvers.ts`에 새로운 리졸버 추가
```typescript
const myPageResolvers: ResolverMap = {
  Query: {
    // 기존 리졸버
    getHeartSharingList: async (_: any, { memId }: { memId: number }) => {
      // 구현 내용
    },
    
    // 새로운 리졸버 추가
    getMyProfile: async (_: any, { memId }: { memId: number }) => {
      const query = `
        SELECT mem_id, mem_name as name, email, phone
        FROM v_mem_basic
        WHERE mem_id = :memId
      `;
      
      const results = await sequelize.query(query, {
        replacements: { memId },
        type: QueryTypes.SELECT
      });
      
      return results[0] || null;
    }
  },
  Mutation: {
    // 뮤테이션 리졸버
  }
};
```

### 4. 빌드 및 테스트

변경사항을 적용하기 위해 프로젝트를 빌드하고 테스트합니다. 빌드 과정에서 TypeScript 파일은 JavaScript로 컴파일되고, 스키마 파일은 dist 폴더로 복사됩니다.

```bash
npm run build
npm run start
```
개발시에는 npm run dev를 사용해도 됩니다.
소스가 변경되면 서버 자동재시작(nodemon) + 컴파일하지않고 바로실행(ts-node)

### 5. API 호출 방법

개발한 기능은 다음과 같은 계층적 호출 방식으로 호출할 수 있습니다:

```graphql
query {
  myPage {
    getMyProfile(memId: 123) {
      mem_id
      name
      email
      phone
    }
  }
}
```

### 주의사항

1. **타입 이름 충돌 방지**: 서로 다른 카테고리에서 동일한 이름의 타입을 정의하지 않도록 주의하세요.
2. **공통 타입 활용**: 여러 카테고리에서 공통으로 사용되는 타입은 `src/resolvers/common/schema.graphql`에 정의하세요.
3. **계층적 구조 활용**: 새로운 기능은 가능한 계층적 구조를 활용하여 구현하세요.
4. **스키마 수정 후 빌드**: 스키마 파일을 수정한 후에는 반드시 빌드를 실행하여 변경사항이 `src` 폴더에 반영되도록 하세요.
5. **루트 Query/Mutation 타입**: 새로운 카테고리를 추가할 경우, `src/resolvers/common/schema.graphql` 파일의 루트 Query와 Mutation 타입에 해당 카테고리를 추가해야 합니다.

## API 문서

GraphQL 스키마 문서는 서버 실행 후 다음 경로에서 확인할 수 있습니다:
`추후 제공`

## 배포

GitHub Actions를 통해 자동 배포가 구성되어 있습니다:
- `develop` 브랜치: 개발 서버 배포
- `prod` 브랜치: 운영 서버 배포

## 라이선스

이 프로젝트는 정토회에서 관리하는 비공개 소프트웨어입니다.

### 소스 코드와 빌드 결과물 관리

#### `src/` vs `dist/` 디렉토리
- `src/resolvers/`: 원본 소스 코드가 있는 디렉토리
- `dist/resolvers/`: TypeScript 컴파일 및 빌드 후 생성되는 결과물 디렉토리

#### 빌드 프로세스
```bash
npm run build  # tsc 컴파일 및 스키마 파일 복사 실행
```

빌드 스크립트는 다음 작업을 수행합니다:
1. `tsc`: TypeScript 파일(.ts)을 JavaScript 파일(.js)로 컴파일
2. `copy-schemas`: GraphQL 스키마 파일을 `src`에서 `dist`로 복사

#### 파일 수정 가이드라인
1. **항상 `src/resolvers/` 디렉토리의 파일만 수정**하세요
2. `dist/` 디렉토리는 빌드 결과물이므로 직접 수정하지 않습니다
3. 수정 후 반드시 `npm run build` 명령어를 실행하여 변경사항을 빌드 결과물에 반영하세요

#### 주의사항
- `dist/` 디렉토리의 파일을 직접 수정하면 다음 빌드 시 덮어써져서 변경사항이 사라집니다
- 항상 `src/` 디렉토리의 파일만 수정하고, 수정 후 `npm run build`를 실행하세요

### 개발 및 프로덕션 실행 방법

#### 개발 환경 실행
```bash
npm run dev
```
- `nodemon`을 사용하여 개발 서버 실행
- 소스 코드 변경을 실시간으로 감지하여 자동으로 서버 재시작
- TypeScript 파일을 직접 실행 (`ts-node` 사용)
- `.ts`와 `.graphql` 파일의 변경을 감지하여 자동 반영

#### 프로덕션 환경 실행
```bash
npm run build  # TypeScript 컴파일 및 스키마 파일 복사
npm run start  # 컴파일된 JavaScript 실행
```
- `npm run build`: TypeScript 코드를 JavaScript로 컴파일하고 스키마 파일 복사
- `npm run start`: 컴파일된 JavaScript 파일(`dist/index.js`)을 직접 실행
- 파일 변경 감지 및 자동 재시작 기능 없음
- 프로덕션 환경에 최적화된 실행 방식

#### 실행 스크립트 차이점
| 스크립트 | 용도 | 특징 | 사용 환경 |
|---------|------|------|-----------|
| `npm run dev` | 개발 | - 실시간 코드 변경 감지<br>- 자동 서버 재시작<br>- TypeScript 직접 실행 | 개발 환경 |
| `npm run start` | 배포 | - 컴파일된 JS 실행<br>- 변경 감지 없음<br>- 더 빠른 실행 속도 | 프로덕션 환경 |
