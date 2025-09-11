import { QueryTypes, Transaction } from "sequelize";
import { sequelize } from '../../db/sequelize';
import { SYSTEM_CONFIG } from '../../config/system';

// 리졸버 타입 정의
type ResolverMap = {
    Query: Record<string, any>;
    Mutation: Record<string, any>;
};

// 국제지부 봉사자 resolver
const volunteerResolvers: ResolverMap = {
    // 조회 resolver
    Query: {
        // 교육이수내역 목록
        async getVolStudyList(_, { memId }) {
            const query = `
                SELECT DISTINCT vt.mem_id
                              , vt.matl_id
                              , vt.duty_detail
                              , vt.type_name
                              , vt.matl_name
                              , vt.\`url\`
                              , case when vt.study_dt IS NULL then '대기' ELSE '완료' END study_yn
                              , vt.study_dt
                FROM v_vol_tot vt
                WHERE vt.matl_id IS NOT NULL
                  AND vt.apply_status > '704002' -- '교육이수중' 이후
                  AND vt.mem_id = :memId
                GROUP BY vt.mem_id
                       , vt.matl_id
                ORDER BY vt.type_name desc
                       , vt.matl_name
            `;

            const results = await sequelize.query(query, {
                replacements: { memId },
                type: QueryTypes.SELECT,
            });

            return results;
        },
        // 부서정보 목록
        async getDepartmentInfoList(_, { memId }) {
            const query = `
                SELECT DISTINCT m.matl_id
                              , m.matl_name                                                         -- 교육자료 이름
                              , m.url                                                          -- 주소줄
                              , case when v.study_dt IS NOT NULL THEN 'Y' ELSE 'N' END study_status -- 개인 학습여부(Y/N)\t\t
                FROM v_vol_matl m
                         LEFT OUTER JOIN v_vol_study v ON v.matl_id = m.matl_id AND v.mem_id = :memId -- 회원번호 지정
                WHERE m.home_display = 'H'
            `;

            const results = await sequelize.query(query, {
                replacements: { memId },
                type: QueryTypes.SELECT,
            });
            return results;
        },
        // 봉사자목소리 목록
        async getVolVoiceList(_, { memId }) {
            const query = `
                SELECT DISTINCT m.matl_name                                                         -- 교육자료 이름
                              , m.matl_id
                              , m.url                                                           -- 주소줄
                              , case when v.study_dt IS NOT NULL THEN 'Y' ELSE 'N' END study_status -- 개인 학습여부(Y/N)\t\t
                FROM v_vol_matl m
                         LEFT OUTER JOIN v_vol_study v ON v.matl_id = m.matl_id AND v.mem_id = :memId -- 회원번호 지정
                WHERE m.home_display = 'V'
                ORDER BY m.matl_name
            `;

            const results = await sequelize.query(query, {
                replacements: { memId },
                type: QueryTypes.SELECT,
            });

            return results;
        },
        // 봉사신청 목록
        async getActiveVolAssignments(_, { memId }) {
            const query = `
                SELECT DISTINCT a.*
                              , v.apply_status_name
                              , case when v.apply_status_name IS NULL then '신청하기' ELSE '신청중' END apply_status -- 신청여부
                FROM (SELECT DISTINCT vt.assign_id
                                    , vt.duty_detail    -- 상세소임
                                    , vt.skill_name     -- 실무능력
                                    , vt.skill_etc_name -- 기타
                      FROM v_vol_tot vt
                      WHERE vt.assign_status = '703002' -- 모집중
                     ) a
                         LEFT OUTER JOIN v_vol_tot v ON v.assign_id = a.assign_id AND mem_id = :memId -- 회원번호 지정
                ORDER BY a.assign_id DESC
            `;

            const results = await sequelize.query(query, {
                replacements: { memId },
                type: QueryTypes.SELECT,
            });

            return results;
        },
           // 봉사신청 목록
        async getActiveVolAssignments2(_, { memId, type }) {
            let temp = "";
            if(type == "present") {
                temp = "tim.end_dt > NOW()"
            } else {
                temp = "tim.end_dt < NOW()"
            }
            const query = `
                SELECT DISTINCT tim.inv_id, tim.title, tim.place_id, tim.inv_dt, tim.end_dt, tim.organization, tim.dept_cd, tim.callback, tim.note, COUNT(tig.inv_id) as guest_total
                    FROM t_inv_mst tim
                    LEFT OUTER JOIN t_inv_guest tig ON tim.inv_id = tig.inv_id                    
                    WHERE tim.write_id = :memId and ` + temp + `
                    GROUP BY tim.inv_id                  
                ORDER BY tim.ins_dt
            `;

            const results = await sequelize.query(query, {
                replacements: { memId },
                type: QueryTypes.SELECT,
            });

            return results;
        },
        async getGuest(_, { invId }) {
            const query = `
                SELECT DISTINCT (SELECT pass_id from t_acc_pass where tig.guest_id = t_acc_pass.target_id ORDER BY pass_id DESC limit 1) AS pass_id, tig.guest_id, tig.name, f_pass_decrypt(tig.enc_phone_mobile) AS enc_phone_mobile, tig.mem_id
                    FROM t_inv_guest tig                   
                    WHERE tig.inv_id = :invId     
                ORDER BY tig.guest_id
            `;

            const results = await sequelize.query(query, {
                replacements: { invId },
                type: QueryTypes.SELECT,
            });

            return results;
        },
         async getGuest3(_, { invId, queryName, queryPhoneNumber, queryMemId }) { 
            
            let tempQuery = ""
            if(queryName) {
                tempQuery = tempQuery + " AND tig.name = :queryName";
            }
            if(queryPhoneNumber) {
                tempQuery = tempQuery + " AND tig.enc_phone_mobile = :queryPhoneNumber";
            } 
            if(queryMemId) {
                tempQuery = tempQuery + " AND tig.mem_id = :queryMemId";
            }
            const query = `
                SELECT DISTINCT (SELECT pass_id from t_acc_pass where tig.guest_id = t_acc_pass.target_id ORDER BY pass_id DESC limit 1) AS pass_id, tig.name, f_pass_decrypt(tig.enc_phone_mobile) AS enc_phone_mobile, tig.mem_id
                    FROM t_inv_guest tig                   
                    WHERE tig.inv_id = :invId ` + tempQuery +`   
                ORDER BY tig.guest_id
            `;

            const results = await sequelize.query(query, {
                replacements: { invId, queryName, queryPhoneNumber, queryMemId },
                type: QueryTypes.SELECT,
            });

            return results;
        },
        async getGuest2(_, { invId }) {
            const query = `
                SELECT (SELECT pass_dt from t_acc_log tal where tal.pass_id  = (SELECT pass_id from t_acc_pass where tig.guest_id = t_acc_pass.target_id ORDER BY pass_id DESC limit 1) ORDER BY pass_dt DESC limit 1) AS pass_dt, (SELECT pass_id from t_acc_pass where tig.guest_id = t_acc_pass.target_id ORDER BY pass_id DESC limit 1) AS pass_id, tig.guest_id, tig.name, f_pass_decrypt(tig.enc_phone_mobile) AS enc_phone_mobile, tig.mem_id
                    FROM t_inv_guest tig                   
                    WHERE tig.inv_id = :invId     
                ORDER BY tig.guest_id
            `;

            const results = await sequelize.query(query, {
                replacements: { invId },
                type: QueryTypes.SELECT,
            });

            return results;
        },
        async getPlace(_, { placeId }) {
            const query = `
                SELECT note
                    FROM t_acc_place             
                    WHERE place_id = :placeId 
            `;

            const results = await sequelize.query(query, {
                replacements: { placeId },
                type: QueryTypes.SELECT,
            });

            return results;
        },
        // 신청현황
        async getVolApplyStatusList(_, { memId }) {
            const query = `
                SELECT DISTINCT vt.assign_id
                            , CASE
                                  WHEN vt.apply_status IN ('704001', '704002', '704003') THEN '진행중'
                                  WHEN vt.apply_status IN ('704009') THEN '회향'
                                  WHEN vt.apply_status IN ('704005') THEN '활동'
                                  ELSE '비활동'
                    END apply_status_name
                              , DATE_FORMAT(vt.apply_date, '%m.%d') as apply_date
                              , vt.duty_detail
                FROM v_vol_tot vt
                WHERE vt.mem_id = :memId order by vt.apply_date desc
            `;
            const results = await sequelize.query(query, {
                replacements: { memId },
                type: QueryTypes.SELECT,
            });

            return results;
        },
        // FAQ 목록
        async getFaqList() {
            const query = `
                SELECT fq.faq_id
                     , (select code_name FROM v_common_code WHERE detail_code = fq.kind) AS kind_name
                     , fq.title                                                          as faq_title
                     , fq.msg                                                            as faq_content
                     , fq.ins_dt
                     , fq.upd_dt
                FROM urjungto.t_faq fq
            `;

            const results = await sequelize.query(query, {
                type: QueryTypes.SELECT,
            });

            return results;
        },
        // 문의하기(답변포함) 목록
        async getBoardReplyList(_, { memId }) {
            const query = `
                SELECT board_id,
                       mem_id       AS inquirer_id,
                       status,
                       major_cat,
                       sub_cat,
                       question     AS inquiry_content,
                       DATE_FORMAT(ins_dt, '%m.%d') as inquiry_date,  -- 문의일시
                       reply_mem_id AS replier_id,
                       reply_content,
                       reply_dt
                FROM
                    t_board 
                where mem_id = :memId
                ORDER BY
                    ins_dt DESC, reply_dt ASC
            `;
            const results = await sequelize.query(query, {
                replacements: { memId },
                type: QueryTypes.SELECT,
            });

            return results;
        }
    },
    // 생성, 수정, 삭제 resolver
    Mutation: {
        async insertInv(_, args) {
            let transaction: Transaction | null = null;

            // 필수 파라미터 검증
            if (!args.title || !args.place_id) {
                throw new Error('mem_id와 assign_id는 필수 입력값입니다.');
            }

            try {
                // 트랜잭션 시작
                transaction = await sequelize.transaction();
                const newVolApply2 = await sequelize.query(
                    "INSERT INTO t_inv_mst (title, place_id, inv_dt, end_dt, organization, dept_cd, note, write_id, callback) VALUES (:title, :place_id, :inv_dt, :end_dt, :organization, :dept_cd, :note, :write_id, :callback)",
                    {
                        replacements: {
                            title: args.title,
                            place_id: args.place_id,
                            inv_dt: args.inv_dt,
                            end_dt: args.end_dt,
                            organization: args.organization,
                            dept_cd: args.dept_cd,
                            note: args.note,
                            write_id: args.write_id,
                            callback: args.callback
                        },
                        type: QueryTypes.INSERT,
                        transaction
                    }
                );

                const place_id = args.place_id; 

                let title = '제목 - ' + args.title;
                let content = SYSTEM_CONFIG.MESSAGES.VOL_APPLY_CONFIRM
                    .replace('{place_id}', place_id || '');

                // await sendMessage(
                //     Number(SYSTEM_CONFIG.MSG_SENDER_USER_ID),
                //     args.write_id,
                //     title,
                //     content
                // );

                await transaction.commit();
                return { success: true };
            } catch (error) {
                // 오류 발생 시 롤백
                if (transaction) await transaction.rollback();
                console.error('Error inserting VolApply2:', error);
                throw new Error('Failed to insert VolApply2');
            }
        },
        async updateGuest(_, args) {
            let transaction: Transaction | null = null;
            let PHONE_TAIL4 = args.enc_phone_mobile.slice(-4);
            // 필수 파라미터 검증
            if(args.mem_id == 0) {
                args.mem_id = null;
            }

            try {
                // 트랜잭션 시작
                transaction = await sequelize.transaction();
                const newVolApply2 = await sequelize.query(
                    "UPDATE t_inv_guest SET name = :name, enc_phone_mobile = f_pass_encrypt(:enc_phone_mobile), PHONE_TAIL4 = :PHONE_TAIL4, mem_id = :mem_id where guest_id = :guest_id",
                    {
                        replacements: { 
                            name: args.name,
                            enc_phone_mobile: args.enc_phone_mobile, 
                            PHONE_TAIL4: PHONE_TAIL4,
                            mem_id: args.mem_id,
                            guest_id: args.guest_id
                        },
                        type: QueryTypes.UPDATE,
                        transaction
                    }
                ); 

                await transaction.commit();
                return { success: true };
            } catch (error) {
                // 오류 발생 시 롤백
                if (transaction) await transaction.rollback();
                console.error('Error update VolApply2:', error);
                throw new Error('Failed to update VolApply2');
            }
        },
        async updateInv(_, args) {
            let transaction: Transaction | null = null;

            // 필수 파라미터 검증
            if (!args.title || !args.place_id) {
                throw new Error('mem_id와 assign_id는 필수 입력값입니다.');
            }

            try {
                // 트랜잭션 시작
                transaction = await sequelize.transaction();
                const newVolApply2 = await sequelize.query(
                    "UPDATE t_inv_mst SET title = :title, place_id = :place_id, inv_dt = :inv_dt, end_dt = :end_dt, organization = :organization, dept_cd = :dept_cd, note = :note, write_id = :write_id, callback = :callback where inv_id = :inv_id",
                    {
                        replacements: {
                            inv_id: args.inv_id,
                            title: args.title,
                            place_id: args.place_id,
                            inv_dt: args.inv_dt,
                            end_dt: args.end_dt,
                            organization: args.organization,
                            dept_cd: args.dept_cd,
                            note: args.note,
                            write_id: args.write_id,
                            callback: args.callback
                        },
                        type: QueryTypes.UPDATE,
                        transaction
                    }
                ); 

                await transaction.commit();
                return { success: true };
            } catch (error) {
                // 오류 발생 시 롤백
                if (transaction) await transaction.rollback();
                console.error('Error update VolApply2:', error);
                throw new Error('Failed to update VolApply2');
            }
        },
        async deleteInv(_, args) {
            let transaction: Transaction | null = null; 
            try {
                // 트랜잭션 시작
                transaction = await sequelize.transaction();
                const newVolApply2 = await sequelize.query(
                    "DELETE FROM t_inv_guest where inv_id = :inv_id",
                    {
                        replacements: {
                            inv_id: args.inv_id,                            
                        },
                        type: QueryTypes.DELETE,
                        transaction
                    }
                ); 

                const newVolApply3 = await sequelize.query(
                    "DELETE FROM t_inv_mst where inv_id = :inv_id",
                    {
                        replacements: {
                            inv_id: args.inv_id,                            
                        },
                        type: QueryTypes.DELETE,
                        transaction
                    }
                ); 

                await transaction.commit();
                return { success: true };
            } catch (error) {
                // 오류 발생 시 롤백
                if (transaction) await transaction.rollback();
                console.error('Error update VolApply2:', error);
                throw new Error('Failed to update VolApply2');
            }
        },
        async deleteGuest(_, args) {
            let transaction: Transaction | null = null; 
            try {
                // 트랜잭션 시작
                transaction = await sequelize.transaction(); 
                const newVolApply3 = await sequelize.query(
                    "DELETE FROM t_inv_guest where guest_id = :guest_id",
                    {
                        replacements: {
                            guest_id: args.guest_id,                            
                        },
                        type: QueryTypes.DELETE,
                        transaction
                    }
                ); 

                await transaction.commit();
                return { success: true };
            } catch (error) {
                // 오류 발생 시 롤백
                if (transaction) await transaction.rollback();
                console.error('Error delete guest:', error);
                throw new Error('Failed to delete guest');
            }
        },
        async insertVolApply(_, args) {
            let transaction: Transaction | null = null;

            // 필수 파라미터 검증
            if (!args.mem_id || !args.assign_id) {
                throw new Error('mem_id와 assign_id는 필수 입력값입니다.');
            }

            try {
                // 트랜잭션 시작
                transaction = await sequelize.transaction();
                const newVolApply = await sequelize.query(
                    "INSERT INTO v_vol_apply (mem_id, assign_id, country, city, nation_code, enc_phone, skill_indi) VALUES (:mem_id, :assign_id, :country, :city, :nation_code, :enc_phone, :skill_indi)",
                    {
                        replacements: {
                            mem_id: args.mem_id,
                            assign_id: args.assign_id,
                            country: args.country,
                            city: args.city,
                            nation_code: args.nation_code,
                            enc_phone: args.enc_phone,
                            skill_indi: args.skill_indi
                        },
                        type: QueryTypes.INSERT,
                        transaction
                    }
                );

                const skill_name = args.skill_name;
                const skill_etc_name = args.skill_etc_name;
                const duty_detail = args.duty_detail;

                let title = '봉사신청 접수확인 - ' + duty_detail;
                let content = SYSTEM_CONFIG.MESSAGES.VOL_APPLY_CONFIRM
                    .replace('{duty_detail}', duty_detail || '')
                    .replace('{skill_name}', skill_name || '')
                    .replace('{skill_etc_name}', skill_etc_name || '');

                await sendMessage(
                    Number(SYSTEM_CONFIG.MSG_SENDER_USER_ID),
                    args.mem_id,
                    title,
                    content
                );

                await transaction.commit();
                return { success: true };
            } catch (error) {
                // 오류 발생 시 롤백
                if (transaction) await transaction.rollback();
                console.error('Error inserting VolApply:', error);
                throw new Error('Failed to insert VolApply');
            }
        },
        async insertVolStudy(_, { memId, matlId }) {
            console.log('log inserting VolStudy:', memId, matlId);
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    INSERT INTO v_vol_study (mem_id, matl_id, study_dt)
                    VALUES (:memId, :matlId, CURRENT_TIMESTAMP)
                    ON DUPLICATE KEY UPDATE study_dt = CURRENT_TIMESTAMP
                `;

                await sequelize.query(insertQuery, {
                    replacements: { memId, matlId },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();

                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error inserting VolStudy:', error);
                throw new Error('Failed to insert VolStudy');
            }
        },
        async insertBoard(_, { memId, majorCat, subCat, question }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    INSERT INTO t_board (mem_id, major_cat, sub_cat, status, question, ins_dt)
                    VALUES (:memId, :majorCat, :subCat, '708001', :question, CURRENT_TIMESTAMP)
                    ON DUPLICATE KEY UPDATE ins_dt = CURRENT_TIMESTAMP
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        memId,
                        majorCat,
                        subCat,
                        question: question.replace(/\r\n/g, '\n') // Windows의 CRLF를 LF로 통일
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();

                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error inserting insertBoard:', error);
                throw new Error('Failed to insert insertBoard');
            }
        },
        async insertGuest(_, { inv_id, name, enc_phone_mobile, write_id, mem_id }) {
            let transaction: Transaction | null = null;
            let PHONE_TAIL4 = enc_phone_mobile.slice(-4);
            // var crypto = require('crypto');

            // var encrypt = function (plain_text, encryptionMethod, secret, iv) {
            //     var encryptor = crypto.createCipheriv(encryptionMethod, secret, iv);
            //     return encryptor.update(plain_text, 'utf8', 'base64') + encryptor.final('base64');
            // };
            
            // var decrypt = function (encryptedMessage, encryptionMethod, secret, iv) {
            //     var decryptor = crypto.createDecipheriv(encryptionMethod, secret, iv);
            //     return decryptor.update(encryptedMessage, 'base64', 'utf8') + decryptor.final('utf8');
            // };
            
            // var textToEncrypt = new Date().toISOString().substr(0,19) + '|My super secret information.';
            // var encryptionMethod = 'AES-256-CBC';
            // var secret = "My32charPasswordAndInitVectorStr"; //must be 32 char length
            // var iv = secret.substr(0,16);
            
            // enc_phone_mobile = encrypt(enc_phone_mobile, encryptionMethod, secret, iv);
            // var decryptedMessage = decrypt(encryptedMessage, encryptionMethod, secret, iv);

            if(mem_id == 0) {
                mem_id = null;
            }
            
            try {
                transaction = await sequelize.transaction();

                const query = `
                SELECT * 
                FROM t_inv_guest
                WHERE enc_phone_mobile = f_pass_encrypt(:enc_phone_mobile) && inv_id = :inv_id
                `;
                const results = await sequelize.query(query, {
                    replacements: { enc_phone_mobile, inv_id },
                    type: QueryTypes.SELECT,
                });
                let success = false;
                // console.log("aaaaaaaaaa" + results.length);
                if(results.length == 0) {
                    const insertQuery = `
                    INSERT INTO t_inv_guest (inv_id, name, enc_phone_mobile, ins_dt, write_id, mem_id, PHONE_TAIL4) VALUES (:inv_id, :name, f_pass_encrypt(:enc_phone_mobile), CURRENT_TIMESTAMP, :write_id, :mem_id, :PHONE_TAIL4) 
                    `;
    
                    await sequelize.query(insertQuery, {
                        replacements: {
                            inv_id, name, enc_phone_mobile, mem_id, PHONE_TAIL4, write_id
                        },
                        type: QueryTypes.INSERT,
                        transaction
                    });
                    success = true;
                }

                await transaction.commit();
                // console.log("aaaaaaaaaa" + success);
                return { success: success };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error inserting insertBoard:', error);
                throw new Error('Failed to insert insertBoard');
            }
        },
    }
};

// 메시지 전송 함수
async function sendMessage(sendId: Number, receiveId: Number, title: string, msg: string) {
    let transaction: Transaction | null = null;
    try {
        transaction = await sequelize.transaction();

        const insertQuery = `
            INSERT INTO t_msg (
                send_id,
                receive_id,
                title,
                msg,
                send_dt
            ) VALUES (
                :sendId,
                :receiveId,
                :title,
                :msg,
                CURRENT_TIMESTAMP
            )
        `;

        await sequelize.query(insertQuery, {
            replacements: { sendId, receiveId, title, msg },
            type: QueryTypes.INSERT,
            transaction
        });

        await transaction.commit();
        return { success: true };
    } catch (error) {
        if (transaction) await transaction.rollback();
        console.error('Error sending message:', error);
        throw new Error('Failed to send message');
    }
}

export default volunteerResolvers;
