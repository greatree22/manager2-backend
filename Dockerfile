# Node.js 버전 선택 - 14에서 20으로 업그레이드
FROM node:20-alpine AS build

# 작업 디렉토리 설정
WORKDIR /usr/src/app

# package.json과 package-lock.json 복사
COPY package*.json ./

# 모든 의존성 설치 (개발 의존성 포함)
RUN npm ci

# 소스 코드 복사
COPY . .

# TypeScript 컴파일
RUN npm run build

# 빌드 후 개발 의존성 제거
RUN npm prune --production

# 실행 단계 - 더 작은 이미지 사용
FROM node:20-alpine

# 작업 디렉토리 설정
WORKDIR /usr/src/app

# 빌드 단계에서 생성된 node_modules와 dist 폴더만 복사
COPY --from=build /usr/src/app/node_modules ./node_modules
COPY --from=build /usr/src/app/dist ./dist

# 환경 변수 설정
ENV NODE_ENV=production

# 포트 8080 노출
EXPOSE 8080

# 애플리케이션 실행
CMD [ "node", "dist/index.js" ]
