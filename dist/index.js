"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
require('dotenv').config();
const express_1 = __importDefault(require("express"));
const apollo_server_express_1 = require("apollo-server-express");
const google_auth_library_1 = require("google-auth-library");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const path_1 = require("path");
const sequelize_1 = require("./db/sequelize");
const index_1 = __importDefault(require("./resolvers/index"));
const sequelize_2 = require("sequelize");
const body_parser_1 = __importDefault(require("body-parser"));
const axios_1 = __importDefault(require("axios"));
const load_files_1 = require("@graphql-tools/load-files");
const merge_1 = require("@graphql-tools/merge");
const moment_1 = __importDefault(require("moment"));
const multer_1 = __importDefault(require("multer"));
const fs_1 = __importDefault(require("fs"));
const iconv_lite_1 = __importDefault(require("iconv-lite"));
const sharp_1 = __importDefault(require("sharp"));
const CLIENT_ID = process.env.CLIENT_ID || "";
const CLIENT_SECRET = process.env.CLIENT_SECRET || "";
const JWT_SECRET = process.env.JWT_SECRET || "";
const REDIRECT_URI = process.env.REDIRECT_URI || "";
const oauth2Client = new google_auth_library_1.OAuth2Client(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);
const app = (0, express_1.default)();
// 새로운 코드 - 각 카테고리별 스키마 파일을 로드하고 병합
const typesArray = (0, load_files_1.loadFilesSync)([
    (0, path_1.resolve)(__dirname, './resolvers/*/schema.graphql'),
    (0, path_1.resolve)(__dirname, './resolvers/common/schema.graphql')
]);
// 스키마 파일들을 병합
const typeDefs = (0, merge_1.mergeTypeDefs)(typesArray);
const verifyToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    if (!authHeader) {
        return res.status(401).json({ error: "No token provided" });
    }
    const parts = authHeader.split(" ");
    if (parts.length !== 2 || parts[0] !== "Bearer") {
        return res.status(401).json({ error: "Invalid token format" });
    }
    const token = parts[1];
    console.log(token);
    jsonwebtoken_1.default.verify(token, JWT_SECRET, { ignoreExpiration: true }, (err, decoded) => {
        if (err) {
            console.error('JWT 검증 오류:', err);
            console.error('JWT 오류 유형:', err.name);
            if (err.name === 'TokenExpiredError') {
                console.error('JWT 만료 시간:', err.expiredAt);
                console.error('현재 서버 시간:', new Date());
            }
            console.error('사용 중인 JWT_SECRET:', JWT_SECRET.substring(0, 3) + '...');
            if (err.name !== 'TokenExpiredError') {
                return res.status(401).json({ error: "Invalid token" });
            }
        }
        console.log('JWT 토큰 검증 성공:', decoded);
        console.log('토큰 페이로드:', decoded);
        req.userId = decoded.userId;
        req.email = decoded.email;
        req.name = decoded.name;
        req.given_name = decoded.given_name;
        req.family_name = decoded.family_name;
        req.picture = decoded.picture;
        next();
    });
};
app.use(body_parser_1.default.json());
app.use(body_parser_1.default.urlencoded({ extended: true }));
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
    console.log(req.method, req.url);
    next();
});
app.options('*', (req, res) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    console.log(req.method, req.url);
    res.sendStatus(200);
});
app.use(express_1.default.static(process.env.FRONT_ROOT)); // root 디렉토리 지정
var storage = multer_1.default.diskStorage({
    destination: function (req, file, cb) {
        // 경로 => uploads 폴더
        cb(null, `${process.env.FRONT_ROOT}preuploads/`); // `${process.env.FRONT_ROOT}
    },
    filename: function (req, file, cb) {
        // 파일명 => 이미지 업로드시 원본 이름 그대로
        cb(null, file.originalname);
    },
});
var upload = (0, multer_1.default)({ storage: storage });
app.post('/imagesave', upload.array('filelist'), function (req, res) {
    // 전송된 formdata의 filelist에 해당하는 value 값들을 multer을 통해 저장
    var newname4, newname;
    newname4 = Math.floor(Math.random() * 10000000);
    var rename1, rename2, rename3;
    if (process.env.DOMAIN.includes('localhost')) {
        rename1 = req.files[0].path.split('.')[1];
        rename2 = req.files[0].path.split('.')[0];
        rename3 = iconv_lite_1.default.decode(rename2.split('\\')[6], 'utf8').toString();
        newname = rename3 + newname4 + '.' + rename1;
    }
    else {
        rename1 = req.files[0].path.split('uploads/')[1];
        rename2 = rename1.split('.')[1];
        rename3 = iconv_lite_1.default.decode(rename1.split('.')[0], 'utf8').toString();
        newname = rename3 + newname4 + '.' + rename2;
    }
    console.log("aaaa: " + newname4);
    console.log("aaaa: " + newname);
    fs_1.default.renameSync(req.files[0].path, `${process.env.FRONT_ROOT}preuploads/${newname}`);
    (() => __awaiter(this, void 0, void 0, function* () {
        const maxWidth = 640;
        const image = yield (0, sharp_1.default)(`${process.env.FRONT_ROOT}preuploads/${newname}`);
        const { width } = yield image.metadata();
        if (width > maxWidth) {
            try {
                (0, sharp_1.default)(`${process.env.FRONT_ROOT}preuploads/${newname}`, { failOnError: false }) // 리사이징할 파일의 경로
                    .resize({ width: 640 }) // 원본 비율 유지하면서 width 크기만 설정
                    .withMetadata()
                    .toFile(`${process.env.FRONT_ROOT}uploads/${newname}`, (err, info) => {
                    if (err)
                        throw err;
                    console.log(`info : ${info}`);
                    fs_1.default.unlink(`${process.env.FRONT_ROOT}preuploads/${newname}`, (err) => {
                        // 원본파일은 삭제해줍니다
                        // 원본파일을 삭제하지 않을거면 생략해줍니다
                        if (err)
                            throw err;
                        let url = '';
                        if (process.env.DOMAIN.includes('localhost')) {
                            url = `http://${process.env.DOMAIN}/uploads/${newname}`;
                        }
                        else {
                            url = `https://${process.env.DOMAIN}/uploads/${newname}`;
                        }
                        return res.status(200).json({
                            url: url,
                            message: '이미지업로드완료!',
                            imageName: newname,
                        });
                    });
                });
            }
            catch (err) {
                console.log(err);
            }
        }
        else {
            try {
                let width2 = width - 1;
                (0, sharp_1.default)(`${process.env.FRONT_ROOT}preuploads/${newname}`, { failOnError: false }) // 리사이징할 파일의 경로
                    .resize({ width: width2 }) // 원본 비율 유지하면서 width 크기만 설정
                    .withMetadata()
                    .toFile(`${process.env.FRONT_ROOT}uploads/${newname}`, (err, info) => {
                    if (err)
                        throw err;
                    console.log(`info : ${info}`);
                    fs_1.default.unlink(`${process.env.FRONT_ROOT}preuploads/${newname}`, (err) => {
                        // 원본파일은 삭제해줍니다
                        // 원본파일을 삭제하지 않을거면 생략해줍니다
                        if (err)
                            throw err;
                        let url = '';
                        if (process.env.DOMAIN.includes('localhost')) {
                            url = `http://${process.env.DOMAIN}/uploads/${newname}`;
                        }
                        else {
                            url = `https://${process.env.DOMAIN}/uploads/${newname}`;
                        }
                        return res.status(200).json({
                            url: url,
                            message: '이미지업로드완료!',
                            imageName: newname,
                        });
                    });
                });
            }
            catch (err) {
                console.log(err);
            }
        }
    }))();
});
app.post("/api/oauth2", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { google_token, user_email } = req.body;
        console.log("google_token: " + google_token);
        console.log("user_email: " + user_email);
        // Google API를 사용하여 사용자 정보 가져오기
        const googleUserInfo = yield axios_1.default.get('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: {
                Authorization: `Bearer ${google_token}`
            }
        });
        console.log("googleUserInfo: " + JSON.stringify(googleUserInfo.data, null, 2));
        if (googleUserInfo.data.email !== user_email) {
            console.error("Email mismatch: Google email does not match provided email");
            return res.status(400).json({ error: "Email mismatch" });
        }
        // 하드 코팅
        user_email = "pearl5188@gmail.com";
        const query = `
      SELECT vbl.mem_id, vbl.mem_name, vbl.duty, vbl.bd_type, vbl.term_seq_num, vbl.term_year, vbl.term_season, vbl.operation_type, vbl.class_name, vbl.class_id, vbl.group_id, vbl.group_name, vbl.tm_part_type, vbl.dept_group_b 
      FROM urjungto.v_bd_login vbl
      WHERE vbl.EMAIL = :user_email and (term_seq_num > 49 or term_seq_num IS NULL) and duty != '학생';
    `;
        const results = yield sequelize_1.sequelize.query(query, {
            replacements: { user_email: user_email },
            type: sequelize_2.QueryTypes.SELECT,
        });
        // const query2 = `
        //   SELECT tbg.group_id, tbg.group_name, tbs.bd_term FROM urjungto.t_bd_student tbs LEFT JOIN t_bd_group tbg ON tbs.group_id = tbg.group_id 
        //   WHERE tbs.email = :user_email;
        // `;
        // const results2: any[] = await sequelize.query(query2, {
        //   replacements: {user_email: user_email},
        //   type: QueryTypes.SELECT,
        // });
        console.log(results);
        // console.log(results2);
        if (results.length == 0) {
        }
        if (results.length > 0) {
            console.log("Generating JWT token with SECRET:", JWT_SECRET.substring(0, 3) + '...');
            console.log("Current server time:", new Date());
            const token = jsonwebtoken_1.default.sign({
                email: user_email
            }, JWT_SECRET, { expiresIn: "24h" });
            console.log("JWT token generated:", token);
            const decoded = jsonwebtoken_1.default.decode(token);
            console.log("Token payload:", decoded);
            console.log("Token expiry:", new Date(decoded.exp * 1000));
            console.log("mem_id: " + results[0].mem_id);
            console.log("mem_name: " + results[0].mem_name);
            console.log("group_id: " + results[0].group_id);
            console.log("group_id: " + results[0].bd_type);
            console.log("group_id: " + results[0].term_seq_num);
            console.log("duty: " + results[0].duty);
            console.log("term_year: " + results[0].term_year);
            console.log("operation_type: " + results[0].operation_type);
            console.log("class_id: " + results[0].class_id);
            console.log("class_id: " + results[0].dept_group_b);
            res.json({ 'jwt': token, 'class_id': results[0].class_id, 'tm_part_type': results[0].tm_part_type, 'operation_type': results[0].operation_type, 'group_id': results[0].group_id, 'mem_id': results[0].mem_id, 'mem_name': results[0].mem_name, 'term_year': results[0].term_year, 'duty': results[0].duty, 'dept_group_b': results[0].dept_group_b, 'bd_type': results[0].bd_type, 'term_seq_num': results[0].term_seq_num, 'group_name': results[0].group_name, 'class_name': results[0].class_name });
        }
        else {
            console.log("error jwt token: ");
            res.status(403).send('No user found with this email');
        }
    }
    catch (error) {
        console.error("An error occurred:", error);
        res.status(500).send('Internal server error');
    }
}));
app.get("/api/myinfo/personal", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { memberNo } = req.query;
    const url = `https://wow.jungto.org:37585/rest/myjungto/privacy/${memberNo}`;
    // Basic 인증을 위한 credentials 생성
    const credentials = Buffer.from('univ:wM^vPR?F*RcF3mkN49BN').toString('base64');
    console.log("credentials: " + credentials);
    try {
        const response = yield axios_1.default.get(url, {
            headers: {
                'Authorization': `Basic ${credentials}`
            }
        });
        res.json({ 'mem_mobile': response.data.data.mem_mobile, 'mem_address': response.data.data.mem_address });
        console.log("response.data.data: " + response.data.data);
    }
    catch (error) {
        res.status(500).json({
            code: -1,
            msg: error.toString()
        });
    }
}));
app.post("/api/online/id-card2", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.body;
    try {
        const response2 = yield axios_1.default.get('https://pass.jungto.org/action/get_info_data.php', {
            params: {
                id: id,
                table: 't_inv_mst',
                column: 'write_id',
                trophies: true,
            },
            headers: {
                'Accept': 'application/json',
                'Accept-Encoding': 'identity',
                'Content-Type': 'application/json',
                'Cookie': 'PHPSESSID=5knvufmggc7sb61h0rg4jk47ib',
            },
        });
        console.log(response2.data);
        res.json(response2.data);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
}));
app.post("/api/online/send", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { guest_id, place_id, write_id, inv_dt, end_dt } = req.body;
    let type = 'guest';
    let inv_dt2 = (0, moment_1.default)(Number(inv_dt)).format('YYYY-MM-DD HH:mm:ss');
    let end_dt2 = (0, moment_1.default)(Number(end_dt)).format('YYYY-MM-DD HH:mm:ss');
    let issue_dt = (0, moment_1.default)().format('YYYY-MM-DD HH:mm:ss');
    let data = {
        t_acc_pass: {
            type: type,
            target_id: guest_id,
            valid_yn: 'Y',
            inv_dt: inv_dt2,
            end_dt: end_dt2,
            issue_dt: issue_dt,
            place_id: Number(place_id),
            write_id: Number(write_id),
            used_cnt: 0,
            note: '',
        },
    };
    console.log("aaaaa: " + JSON.stringify(data));
    try {
        //https://pass.jungto.org/action/insert_one.php
        const response2 = yield axios_1.default.post('http://localhost/jtpass/action/insert_one.php', data, {
            headers: {
                'Accept': 'application/json',
                'Accept-Encoding': 'identity',
                'Content-Type': 'application/json',
            },
        });
        console.log(response2.data);
        res.json(response2.data);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
}));
app.post("/api/online/resend", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { pass_id, inv_dt, end_dt } = req.body;
    console.log("aaa: " + pass_id);
    let inv_dt2 = (0, moment_1.default)(Number(inv_dt)).format('YYYY-MM-DD HH:mm:ss');
    let end_dt2 = (0, moment_1.default)(Number(end_dt)).format('YYYY-MM-DD HH:mm:ss');
    try {
        //https://pass.jungto.org/action/insert_one.php
        const response2 = yield axios_1.default.get('http://localhost/jtpass/action/lms_api.php', {
            data: {
                id: pass_id,
                type: 'guest',
                inv_dt: inv_dt2,
                end_dt: end_dt2,
            },
            headers: {
                'Accept': 'application/json',
                'Accept-Encoding': 'identity',
                'Content-Type': 'application/json',
            },
        });
        console.log(response2.data);
        res.json(response2.data);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
}));
app.post("/api/online/id-card", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.body;
    try {
        const response1 = yield axios_1.default.get('https://pass.jungto.org/action/get_info_data.php', {
            params: {
                id: id,
                table: 't_acc_pass',
                column: 'target_id',
                trophies: true,
            },
            headers: {
                'Accept': 'application/json',
                'Accept-Encoding': 'identity',
                'Content-Type': 'application/json',
            },
        });
        const passId = response1.data[0].pass_id;
        const response2 = yield axios_1.default.get('https://pass.jungto.org/action/card_api.php', {
            headers: {
                'Accept': 'application/json',
                'Accept-Encoding': 'identity',
                'Content-Type': 'application/json',
                'Cookie': 'PHPSESSID=5knvufmggc7sb61h0rg4jk47ib',
            },
            data: {
                id: passId,
            },
        });
        console.log(response2.data);
        res.json(response2.data);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
}));
const server = new apollo_server_express_1.ApolloServer({
    typeDefs,
    resolvers: index_1.default,
    context: ({ req, res }) => ({ req, res }),
    formatError: (err) => {
        if (err.originalError instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            if (err.originalError.name !== 'TokenExpiredError') {
                return new Error('Unauthorized');
            }
        }
        return err;
    },
});
server.start().then(() => {
    app.use(express_1.default.json(), (req, res, next) => {
        const authHeader = req.headers.authorization;
        if (authHeader) {
            const token = authHeader.split(' ')[1];
            try {
                const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET, { ignoreExpiration: true });
                req.userId = decoded.userId;
                req.email = decoded.email;
                console.log('jwt token decoded:', decoded);
                // email을 기준으로 사용자 정보를 조회하여 존재여부에 따라 처리
            }
            catch (err) {
                console.error('Invalid token:', err);
                if (err.name === 'TokenExpiredError') {
                    console.error('Token expired at:', err.expiredAt);
                    console.error('Current server time:', new Date());
                    console.error('JWT_SECRET used:', JWT_SECRET.substring(0, 3) + '...');
                    // 토큰 만료 시 응답은 Apollo 미들웨어 내에서만 처리되므로 여기서는 로깅만 합니다
                }
                else {
                    console.error('Invalid token error type:', err.name);
                    // 토큰 문제는 Apollo 미들웨어 내에서 처리되므로 여기서는 로깅만 합니다
                }
            }
        }
        next();
    }, server.getMiddleware());
    app.listen(8080, () => {
        console.log("Server is running on port 8080");
    });
});
//# sourceMappingURL=index.js.map