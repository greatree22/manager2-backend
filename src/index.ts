import dotenv from 'dotenv';
dotenv.config();
require('dotenv').config();
import express from 'express';
import { ApolloServer } from 'apollo-server-express';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { sequelize, Menu } from './db/sequelize';
import myResolvers from './resolvers/index';
import {QueryTypes} from "sequelize";
import bodyParser from 'body-parser';
import axios from 'axios';
import { loadFilesSync } from '@graphql-tools/load-files';
import { mergeTypeDefs } from '@graphql-tools/merge';
import moment from 'moment';
import multer from 'multer';
import fs from 'fs';
import iconv from 'iconv-lite';
import sharp from 'sharp';

const CLIENT_ID = process.env.CLIENT_ID || "";
const CLIENT_SECRET = process.env.CLIENT_SECRET || "";
const JWT_SECRET = process.env.JWT_SECRET || "";
const REDIRECT_URI = process.env.REDIRECT_URI || "";
const oauth2Client = new OAuth2Client(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);

const app = express();

// 새로운 코드 - 각 카테고리별 스키마 파일을 로드하고 병합
const typesArray = loadFilesSync([
  resolve(__dirname, './resolvers/*/schema.graphql'),
  resolve(__dirname, './resolvers/common/schema.graphql')
]);

// 스키마 파일들을 병합
const typeDefs = mergeTypeDefs(typesArray);

interface CustomRequest extends express.Request {
  userId?: string;
  email?: string;
  name?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
}

const verifyToken = (req: CustomRequest, res: express.Response, next: express.NextFunction) => {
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

  jwt.verify(token, JWT_SECRET, { ignoreExpiration: true }, (err, decoded) => {
    if (err) {
      console.error('JWT 검증 오류:', err);
      console.error('JWT 오류 유형:', err.name);
      if (err.name === 'TokenExpiredError') {
        console.error('JWT 만료 시간:', (err as any).expiredAt);
        console.error('현재 서버 시간:', new Date());
      }
      console.error('사용 중인 JWT_SECRET:', JWT_SECRET.substring(0, 3) + '...');
      
      if (err.name !== 'TokenExpiredError') {
        return res.status(401).json({ error: "Invalid token" });
      }
    }
    
    console.log('JWT 토큰 검증 성공:', decoded);
    console.log('토큰 페이로드:', decoded);
    req.userId = (decoded as any).userId;
    req.email = (decoded as any).email;
    req.name = (decoded as any).name;
    req.given_name = (decoded as any).given_name;
    req.family_name = (decoded as any).family_name;
    req.picture = (decoded as any).picture;
    next();
  });
};

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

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

app.use(express.static(process.env.FRONT_ROOT)); // root 디렉토리 지정

var storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // 경로 => uploads 폴더
        cb(null, `${process.env.FRONT_ROOT}preuploads/`); // `${process.env.FRONT_ROOT}
    },
    filename: function (req, file, cb) {
        // 파일명 => 이미지 업로드시 원본 이름 그대로
        cb(null, file.originalname);
    },
});
var upload = multer({ storage: storage });

app.post('/imagesave', upload.array('filelist'), function (req: any, res) {
    // 전송된 formdata의 filelist에 해당하는 value 값들을 multer을 통해 저장
    var newname4, newname;
     newname4 = Math.floor(Math.random() * 10000000);
    var rename1, rename2, rename3;
    if (process.env.DOMAIN.includes('localhost')) {
        rename1 = req.files[0].path.split('.')[1];
        rename2 = req.files[0].path.split('.')[0];
        rename3 = iconv.decode(rename2.split('\\')[6], 'utf8').toString();
        newname = rename3 + newname4 + '.' + rename1;
    } else {
        rename1 = req.files[0].path.split('uploads/')[1];
        rename2 = rename1.split('.')[1];
        rename3 = iconv.decode(rename1.split('.')[0], 'utf8').toString();
        newname = rename3 + newname4 + '.' + rename2;
    }
    console.log("aaaa: " + newname4);
    console.log("aaaa: " + newname);
    fs.renameSync(req.files[0].path, `${process.env.FRONT_ROOT}preuploads/${newname}`);
    (async () => {
        const maxWidth = 640;
        const image = await sharp(`${process.env.FRONT_ROOT}preuploads/${newname}`);
        const { width } = await image.metadata();
        if (width > maxWidth) {
            try {
                sharp(`${process.env.FRONT_ROOT}preuploads/${newname}`, { failOnError: false }) // 리사이징할 파일의 경로
                    .resize({ width: 640 }) // 원본 비율 유지하면서 width 크기만 설정
                    .withMetadata()
                    .toFile(`${process.env.FRONT_ROOT}uploads/${newname}`, (err, info) => {
                        if (err) throw err;
                        console.log(`info : ${info}`);
                        fs.unlink(`${process.env.FRONT_ROOT}preuploads/${newname}`, (err) => {
                            // 원본파일은 삭제해줍니다
                            // 원본파일을 삭제하지 않을거면 생략해줍니다
                            if (err) throw err;
                            let url = '';
                            if (process.env.DOMAIN.includes('localhost')) {
                                url = `http://${process.env.DOMAIN}/uploads/${newname}`;
                            } else {
                                url = `https://${process.env.DOMAIN}/uploads/${newname}`;
                            }
                            return res.status(200).json({
                                url: url,
                                message: '이미지업로드완료!',
                                imageName: newname,
                            });
                        });
                    });
            } catch (err) {
                console.log(err);
            }
        } else {
            try {
                let width2 = width - 1;
                sharp(`${process.env.FRONT_ROOT}preuploads/${newname}`, { failOnError: false }) // 리사이징할 파일의 경로
                    .resize({ width: width2 }) // 원본 비율 유지하면서 width 크기만 설정
                    .withMetadata()
                    .toFile(`${process.env.FRONT_ROOT}uploads/${newname}`, (err, info) => {
                        if (err) throw err;
                        console.log(`info : ${info}`);
                        fs.unlink(`${process.env.FRONT_ROOT}preuploads/${newname}`, (err) => {
                            // 원본파일은 삭제해줍니다
                            // 원본파일을 삭제하지 않을거면 생략해줍니다
                            if (err) throw err;
                            let url = '';
                            if (process.env.DOMAIN.includes('localhost')) {
                                url = `http://${process.env.DOMAIN}/uploads/${newname}`;
                            } else {
                                url = `https://${process.env.DOMAIN}/uploads/${newname}`;
                            }
                            return res.status(200).json({
                                url: url,
                                message: '이미지업로드완료!',
                                imageName: newname,
                            });
                        });
                    });
            } catch (err) {
                console.log(err);
            }
        }
    })();

});

app.post("/api/oauth2", async (req, res) => {
  try {
    let { google_token, user_email } = req.body;
    console.log("google_token: " + google_token);
    console.log("user_email: " + user_email);
    // Google API를 사용하여 사용자 정보 가져오기
    const googleUserInfo = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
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
    user_email = "jej@jungto.org"; 

    const query = `
      SELECT vbl.mem_id, vbl.mem_name, vbl.duty, vbl.bd_type, vbl.term_seq_num, vbl.term_year, vbl.term_season, vbl.operation_type, vbl.class_name, vbl.class_id, vbl.group_id, vbl.group_name, vbl.tm_part_type, vbl.dept_group_b 
      FROM urjungto.v_bd_login vbl
      WHERE vbl.EMAIL = :user_email and (term_seq_num > 49 or term_seq_num IS NULL) and duty != '학생';
    `;

    const results: any[] = await sequelize.query(query, {
      replacements: {user_email: user_email},
      type: QueryTypes.SELECT,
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
    if(results.length == 0) {

    }

    if (results.length > 0) {
      console.log("Generating JWT token with SECRET:", JWT_SECRET.substring(0, 3) + '...');
      console.log("Current server time:", new Date());
      const token = jwt.sign(
          {
            email: user_email
          },
          JWT_SECRET, {expiresIn: "24h"});
      console.log("JWT token generated:", token);
      const decoded = jwt.decode(token);
      console.log("Token payload:", decoded);
      console.log("Token expiry:", new Date((decoded as any).exp * 1000));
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

      res.json({'jwt' : token, 'class_id': results[0].class_id, 'tm_part_type': results[0].tm_part_type, 'operation_type': results[0].operation_type, 'group_id': results[0].group_id, 'mem_id' : results[0].mem_id, 'mem_name' : results[0].mem_name,'term_year': results[0].term_year, 'duty': results[0].duty, 'dept_group_b' : results[0].dept_group_b, 'bd_type' : results[0].bd_type, 'term_seq_num': results[0].term_seq_num, 'group_name': results[0].group_name, 'class_name': results[0].class_name });
    } else {
      console.log("error jwt token: ");
      res.status(403).send('No user found with this email');
    }
  } catch (error) {
    console.error("An error occurred:", error);
    res.status(500).send('Internal server error');
  }
});

app.get("/api/myinfo/personal", async (req, res) => {
    const { memberNo } = req.query;
    const url = `https://wow.jungto.org:37585/rest/myjungto/privacy/${memberNo}`;
    // Basic 인증을 위한 credentials 생성
    const credentials = Buffer.from('univ:wM^vPR?F*RcF3mkN49BN').toString('base64');
    console.log("credentials: " + credentials);
    try {
        const response = await axios.get(url, {
            headers: {
                'Authorization': `Basic ${credentials}`
            }
        });
        res.json({'mem_mobile' : response.data.data.mem_mobile, 'mem_address' : response.data.data.mem_address});
        console.log("response.data.data: " + response.data.data);
    } catch (error) {
        res.status(500).json({
            code: -1,
            msg: error.toString()
        });
    }
});

app.post("/api/online/id-card2", async (req, res) => {
  const { id } = req.body;

  try { 
      const response2 = await axios.get('https://pass.jungto.org/action/get_info_data.php', {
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
  } catch (error) {
      console.error(error);
      res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

app.post("/api/online/send", async (req, res) => {
  
  const { guest_id, place_id, write_id, inv_dt, end_dt } = req.body;  
      let type = 'guest'; 
      let inv_dt2 = moment(Number(inv_dt)).format('YYYY-MM-DD HH:mm:ss');
      let end_dt2 = moment(Number(end_dt)).format('YYYY-MM-DD HH:mm:ss');
      let issue_dt = moment().format('YYYY-MM-DD HH:mm:ss'); 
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
          const response2 = await axios.post('http://localhost/jtpass/action/insert_one.php', data, { 
              headers: {
                  'Accept': 'application/json',
                  'Accept-Encoding': 'identity',
                  'Content-Type': 'application/json', 
              },  
          });
          console.log(response2.data);
          res.json(response2.data);
      } catch (error) {
          console.error(error);
          res.status(500).json({ error: '서버 오류가 발생했습니다.' });
      }   
});

app.post("/api/online/resend", async (req, res) => {
  const { pass_id, inv_dt, end_dt } = req.body;  
  console.log("aaa: " + pass_id); 
      let inv_dt2 = moment(Number(inv_dt)).format('YYYY-MM-DD HH:mm:ss');
      let end_dt2 = moment(Number(end_dt)).format('YYYY-MM-DD HH:mm:ss');
 
      try { 
          //https://pass.jungto.org/action/insert_one.php
          const response2 = await axios.get('http://localhost/jtpass/action/lms_api.php', { 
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
      } catch (error) {
          console.error(error);
          res.status(500).json({ error: '서버 오류가 발생했습니다.' });
      }   
});


app.post("/api/online/id-card", async (req, res) => {
    const { id } = req.body;

    try {
        const response1 = await axios.get('https://pass.jungto.org/action/get_info_data.php', {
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

        const response2 = await axios.get('https://pass.jungto.org/action/card_api.php', {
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
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

const server = new ApolloServer({
  typeDefs,
  resolvers: myResolvers,
  context: ({ req, res }) => ({ req, res }),
  formatError: (err) => {
    if (err.originalError instanceof jwt.JsonWebTokenError) {
      if (err.originalError.name !== 'TokenExpiredError') {
        return new Error('Unauthorized');
      }
    }
    return err;
  },
});


server.start().then(() => {
  app.use(
      express.json(),
      (req, res, next) => {
        const authHeader = req.headers.authorization;
        if (authHeader) {
          const token = authHeader.split(' ')[1];
          try {
            const decoded = jwt.verify(token, JWT_SECRET, { ignoreExpiration: true });
            (req as CustomRequest).userId = (decoded as any).userId;
            (req as CustomRequest).email = (decoded as any).email;
            console.log('jwt token decoded:', decoded);
            // email을 기준으로 사용자 정보를 조회하여 존재여부에 따라 처리
          } catch (err) {
            console.error('Invalid token:', err);
            if (err.name === 'TokenExpiredError') {
              console.error('Token expired at:', (err as any).expiredAt);
              console.error('Current server time:', new Date());
              console.error('JWT_SECRET used:', JWT_SECRET.substring(0, 3) + '...');
              // 토큰 만료 시 응답은 Apollo 미들웨어 내에서만 처리되므로 여기서는 로깅만 합니다
            } else {
              console.error('Invalid token error type:', err.name);
              // 토큰 문제는 Apollo 미들웨어 내에서 처리되므로 여기서는 로깅만 합니다
            }
          }
        }
        next();
      },
      server.getMiddleware()
  );
  app.listen(8080, () => {
    console.log("Server is running on port 8080");
  });
});
