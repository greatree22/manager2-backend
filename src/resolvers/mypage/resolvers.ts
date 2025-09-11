import { QueryTypes, Transaction } from "sequelize";
import { sequelize } from '../../db/sequelize';
import moment from 'moment'

// 리졸버 타입 정의
type ResolverMap = {
    Query: Record<string, any>;
    Mutation: Record<string, any>;
};

interface attendResult {
    attend_id: number;
    entry_dt: string;
};

// 마이페이지 resolver
const myPageResolvers: ResolverMap = {
    Query: {
        // 받은 메시지 목록
        async getReceivedMessages(_, { memId }) {
            const query = `
                SELECT DISTINCT m.msg_id
                     , m.send_id
                     , mb.mem_name as send_name
                     , DATE_FORMAT(m.send_dt, '%m.%d') as send_dt
                     , m.receive_id
                     , m.title
                     , m.msg
                FROM t_msg m
                LEFT JOIN v_mem_basic mb ON m.send_id = mb.mem_id
                WHERE m.receive_id = :memId
                ORDER BY m.send_dt DESC
            `;

            const results = await sequelize.query(query, {
                replacements: { memId },
                type: QueryTypes.SELECT,
            });

            return results;
        },
        // 마음나누기 목록 조회
        async getHeartSharingList(_, { memId }) {
            const query = `
                SELECT heart_id,
                       mem_id,
                       content,
                       DATE_FORMAT(ins_dt, '%Y-%m-%d %H:%i') as ins_dt,
                       DATE_FORMAT(upd_dt, '%Y-%m-%d %H:%i') as upd_dt
                FROM t_heart_sharing
                WHERE mem_id = :memId
                ORDER BY ins_dt DESC
            `;

            const results = await sequelize.query(query, {
                replacements: { memId },
                type: QueryTypes.SELECT
            });

            return results;
        },
        async getMeets(_, { memId }) {
            //-- 523010 ‘회의’로 고정값
            //-- memId 마이정토 로그인 id
            const query = `
                SELECT attend_dt, attend_type_name, attend_yn, bbdg_id_name, check_type, check_type_name, dept_group_b_name, doc_url, duty_name
                , locum_yn, meet_dtl_id, meet_name, meet_url, mem_id,  org_level_name, org_mem_id, org_mem_name, video_yn
                ,DATE_FORMAT(meet_dt, '%Y-%m-%d %H:%i:%s') AS meet_dt
                ,DATE_FORMAT(open_dt, '%Y-%m-%d %H:%i:%s') AS open_dt
                ,DATE_FORMAT(close_dt, '%Y-%m-%d %H:%i:%s') AS close_dt
                FROM v_meet_attend ma
                WHERE ma.check_type = 523010   
                  AND  ma.mem_id = :memId 
            `;

            console.log('getmeet');
            const results = await sequelize.query(query, {
                replacements: {memId},
                type: QueryTypes.SELECT,
            });
            console.log(results,'getMeets')
            return results;
        },
        async getMeetDetails(_, { memId }) {
            //-- 523010 ‘회의’로 고정값
            //-- memId 마이정토 로그인 id
            const query = `
                SELECT meet_name, video_yn, meet_dt, open_dt, close_dt, attend_dt, vote_right_fix, attend_fix, attend_cnt, quorum
                FROM v_meet_attend ma
                WHERE ma.check_type = 523010
                    AND ma.mem_id = :memId
            `;

            console.log('getmeetdetails');
            const results = await sequelize.query(query, {
                replacements: {memId},
                type: QueryTypes.SELECT,
            });
            console.log(results,'getMeetDetails');
            return results;
        },
        async getSchedule(_, { bd_term, today, schedule_id, required_subjects, todayBeforeSchedule, limit }) { 
            let where = "WHERE vbs.bd_term = :bd_term"
            if(today) {
                where = where + " and vbs.schedule_date >= :today ORDER BY schedule_date ASC limit 1";
            } 
            if(schedule_id) {
                where = where + " and vbs.schedule_id = :schedule_id";
            }
            if(required_subjects == 1) {
                where = where + " and vbs.week_seq > 0";
            }
            if(todayBeforeSchedule) {
                where = where + " and vbs.schedule_date < :todayBeforeSchedule ORDER BY schedule_date DESC limit 1";
            } 
            if(limit) {
                where = where + " ORDER BY schedule_date ASC limit 1";
            }
            const query = `
                SELECT vbs.practice_topic, vbs.practice_start_dt, vbs.practice_end_dt, vbs.bd_term, vbsu.subject_name, vbs.week_seq, vbs.schedule_name, vbs.schedule_date, vbs.schedule_id, vbs.spec_start_date, vbs.spec_end_date
                FROM v_bd_schedule vbs
                LEFT JOIN v_bd_subject vbsu ON vbs.bd_term = vbsu.bd_term and vbs.subject_num = vbsu.subject_num
                `+ where 
            ;

            console.log('getSchedule');
            const results = await sequelize.query(query, {
                replacements: { bd_term, today, schedule_id, required_subjects, todayBeforeSchedule },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getSchedule');
            return results;
        }, 
        async getLesson(_, { bd_term }) { 
            let today2 = new Date("2025-03-28 13:00:01");
            let today = moment(today2).utc().format("YYYY-MM-DD HH:mm:ss");             
            const query = `
                SELECT vbs.bd_term, vbsu.subject_name, vbs.week_seq, vbs.schedule_name, vbs.schedule_date, vbl.lesson_name, vbl.lesson_url, vbs.lesson_start_dt, vbs.lesson_end_dt, vbs.key_question, vbl.lesson_id
                FROM v_bd_schedule vbs
                LEFT JOIN v_bd_lesson vbl on vbs.schedule_id = vbl.schedule_id
                LEFT JOIN v_bd_subject vbsu on vbs.bd_term = vbsu.bd_term and vbs.subject_num = vbsu.subject_num
                where vbs.bd_term = :bd_term and vbs.lesson_start_dt < :today and vbs.lesson_end_dt > :today and vbl.lesson_url != ''
                ORDER BY vbs.schedule_date DESC
            `;
            
            console.log('getSchedule');
            const results = await sequelize.query(query, {
                replacements: { bd_term, today },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getSchedule');
            return results;
        }, 
        async getPractice(_, { bd_term, schedule_id }) { 
            let today2 = new Date("2025-03-28 13:00:01");
            let today = moment(today2).utc().format("YYYY-MM-DD HH:mm:ss"); 
            let where = ""
            if(schedule_id) {
                where = "where schedule_id = :schedule_id";
            }  else {
                where = "where vbs.bd_term = :bd_term and vbs.practice_end_dt > :today and practice_topic != ''";
            }          
            const query = `
                SELECT vbs.bd_term, vbs.practice_topic, vbs.practice_start_dt, vbs.practice_end_dt, vbs.schedule_id
                FROM v_bd_schedule vbs 
                ` + where + `
                ORDER BY vbs.schedule_date DESC
            `;
            
            console.log('getSchedule');
            const results = await sequelize.query(query, {
                replacements: { bd_term, today, schedule_id },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getSchedule');
            return results;
        }, 
        async getShare(_, { bd_term, schedule_id, group_id, class_id }) {  
            let where = "where tbp.schedule_id = :schedule_id"

            if(class_id == 0) {
                where = where + " and vbs.group_id = :group_id";
            } else if (group_id == 0) {
                where = where + " and vbs.class_id = :class_id";
            }
    
            const query = `
                SELECT DISTINCT tbp.practice_id, tbp.schedule_id, tbp.mem_id, tbp.content, tbp.created_dt, vbs.mem_name as name, vbg.group_name, vbc.class_name, vcc.code_name as local
                FROM t_bd_practice tbp
                LEFT JOIN v_bd_student vbs on tbp.mem_id = vbs.mem_id 
                LEFT JOIN v_bd_group vbg on vbs.group_id = vbg.group_id
                LEFT JOIN v_bd_class vbc on vbg.class_id = vbc.class_id
                LEFT JOIN v_common_code vcc on vbc.dept_group_b = vcc.detail_code
                ` + where + `
                ORDER BY tbp.created_dt DESC
            `;
            
            console.log('getSchedule');
            const results = await sequelize.query(query, {
                replacements: { bd_term, schedule_id, group_id, class_id },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getSchedule');
            return results;
        }, 
        async getListen(_, { memId }) {  
            const query = `
                SELECT tbl.mem_id, lesson_id, listened_dt
                FROM t_bd_listen tbl 
                WHERE tbl.mem_id = :memId 
            `; 
            console.log('getSchedule');
            const results = await sequelize.query(query, {
                replacements: { memId },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getSchedule');
            return results;
        },
        async getUser(_, { mem_id }) {  
            const query = `
                SELECT duty, email, mem_id, mem_name, bd_type, term_seq_num, term_year, term_season, operation_type, class_name, group_name, vcc.code_name as tm_part_type, dept_group_b_name
                FROM v_bd_login vbl
                LEFT JOIN v_common_code vcc on vbl.tm_part_type = vcc.detail_code
                WHERE mem_id = :mem_id 
            `; 
            console.log('getUser');
            const results = await sequelize.query(query, {
                replacements: { mem_id },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getUser');
            return results;
        },
        async getQna(_, { memId, bd_term, dharma_teacher, local_id, class_id, group_id, mem_name, state, question, answer }) {  
            console.log("aaa: " + state);
            console.log("aaa: " + group_id);
            console.log("aaa: " + class_id);
            console.log("aaa: " + dharma_teacher);
            let where = "where tbq.bd_term = :bd_term";
            if(memId) {
                where = where + " and mem_id = :memId";
            }
            if(dharma_teacher) {
                where = where + " and tbq.dharma_teacher = :dharma_teacher";
            } 
            if(local_id && local_id !=0) {
                where = where + " and vbc.dept_group_b = :local_id"
            }
            if(class_id && class_id != 0) {
                where = where + " and vbc.class_id = :class_id"
            }
            if(group_id && group_id != 0) {
                where = where + " and vbs.group_id = :group_id"
            }
            if(state && state != 0) {
                if(state == 1) {
                    where = where + " and tbq.post_answer = '' "
                } else if (state == 2) {
                    where = where + " and tbq.post_answer != '' "
                }
            }
            if(mem_name) {
                where = where + " and vmb.mem_name = :mem_name"
            } 
            let postQuestion = "";
            if(question) {
                postQuestion = "%" + question + "%";
                where =where + " and tbq.post_question like :postQuestion";
            }
            let postAnswer = "";
            if(answer) {
                postAnswer = "%" + answer + "%";
                where =where + " and tbq.post_answer like :postAnswer";
            }
            const query = `
                SELECT tbq.qna_id, tbq.bd_term, tbq.mem_id, vmb.mem_name as mem_name, vbtm.bd_type, vcc.code_name as operation_type, vbc.class_name, vbg.group_name, tbq.created_dt, tbq.post_question, tbq.post_answer, tbq.dharma_teacher, tbq.answered_dt
                FROM t_bd_qna tbq 
                LEFT JOIN v_mem_basic vmb on tbq.mem_id = vmb.mem_id
                LEFT JOIN v_bd_term_mst vbtm on tbq.bd_term = vbtm.bd_term
                LEFT JOIN v_common_code vcc on vbtm.operation_type = vcc.detail_code
                LEFT JOIN v_bd_student vbs on tbq.mem_id = vbs.mem_id AND tbq.bd_term = vbs.bd_term
                LEFT JOIN v_bd_group vbg on vbs.group_id = vbg.group_id
                LEFT JOIN v_bd_class vbc on vbg.class_id = vbc.class_id
                `+ where + `
            `; 
            console.log('getQna' + query);
            const results = await sequelize.query(query, {
                replacements: { memId, bd_term, dharma_teacher, local_id, class_id, group_id, mem_name, postQuestion, postAnswer},
                type: QueryTypes.SELECT,
            });
            console.log(results,'getQna');
            return results;
        },
        async getBoard(_, { bd_term, board_type, title, content, role }) {  
    
            let today2 = new Date("2025-05-10 13:00:01");
            let today = moment(today2).utc().format("YYYY-MM-DD HH:mm:ss");    
        
            let where = "";
            let type = 0;
            
            if(bd_term) {
                where = "where tbn.bd_term = :bd_term";
                type = 1;
            }

            if(board_type) {
                if(type == 0) {
                    where = "where tbn.board_type = :board_type";
                } else if(type == 1) {
                    where  = where + " and tbn.board_type = :board_type";
                } 
            }
            if(title) { 
                title = "%" + title + "%";
                if(type == 0) {
                    where = "where tbn.title like :title";
                } else if(type == 1) {
                    where  = where + " and tbn.title like :title";
                }  
            }
            if(content) {
                content = "%" + content + "%";
                if(type == 0) {
                    where = "where content like :content";
                } else if(type == 1) {
                    where  = where + " and content like :content";
                }   
            }
            if(role == "student") {
                if(type == 0) {
                    where = "where tbn.board_start_dt < :today and tbn.board_end_dt > :today";
                } else if(type == 1) {
                    where  = where + " and tbn.board_start_dt < :today and tbn.board_end_dt > :today";
                }   
            }

            const query = `
                SELECT tbn.board_id, tbn.bd_term, vbtm.term_year, tbn.board_type, vcc.code_name as operation_type, vcc2.code_name as term_season, tbn.title, tbn.content, tbn.board_start_dt, tbn.board_end_dt
                FROM t_bd_board tbn
                LEFT JOIN v_bd_term_mst vbtm on tbn.bd_term = vbtm.bd_term
                LEFT JOIN v_common_code vcc on vbtm.operation_type = vcc.detail_code 
                LEFT JOIN v_common_code vcc2 on vbtm.term_season = vcc2.detail_code 
                `+ where + `
                ORDER BY board_start_dt DESC
            `; 
            console.log('getBoard');
            const results = await sequelize.query(query, {
                replacements: { bd_term, board_type, title, content, today },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getBoard');
            return results;
        }, 
        async getAttend(_, { memId }) {    
            const query = `
                SELECT tba.attend_total, tba.mem_id, vbs.subject_num
                FROM t_bd_attend tba
                LEFT JOIN v_bd_schedule vbs on tba.schedule_id = vbs.schedule_id
                where mem_id = :memId
                ORDER BY attend_id ASC
            `; 
            console.log('getNotice');
            const results = await sequelize.query(query, {
                replacements: { memId },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getNotice');
            return results;
        }, 
        async getSubject(_, { bd_term }) {    
            const query = `
                SELECT vbsu.subject_num, vbsu.subject_name, vbsu.recv_day_cnt, vbsu.req_pass_yn, vbsu.req_pass_cnt
                FROM v_bd_subject vbsu
                where bd_term = :bd_term and req_pass_yn = 'Y'
                ORDER BY subject_num ASC
            `; 
            console.log('getSubject');
            const results = await sequelize.query(query, {
                replacements: { bd_term },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getSubject');
            return results;
        }, 
        async getGroupReport(_, { class_id, schedule_id }) {    
            const query = `
                SELECT tbgr.report_id, tbgr.group_id, tbgr.schedule_id, tbgr.practice_student_response, tbgr.lesson_student_response, tbgr.subject_student_response, tbgr.notes, tbgr.student_proposal, tbgr.pre_review, tbgr.practice, tbgr.site_attend, tbgr.step_proposal
                FROM t_bd_gr_rpt tbgr
                LEFT JOIN v_bd_group vbg ON tbgr.group_id = vbg.group_id
                LEFT JOIN v_bd_class vbc ON vbg.class_id = vbc.class_id
                where vbc.class_id = :class_id and tbgr.schedule_id = :schedule_id
            `; 
            console.log('GroupReport');
            const results = await sequelize.query(query, {
                replacements: { class_id, schedule_id },
                type: QueryTypes.SELECT,
            });
            console.log(results,'GroupReport');
            return results;
        }, 
        async getTerm(_, { bd_term, term_year, term_season }) {  
            let where = "";
            if (bd_term) {
                where = "where vbt.bd_term = :bd_term"
            } else if (term_year) {
                where = "where vbt.term_year = :term_year and vbt.term_season = :term_season" 
            }
            const query = `
                SELECT vbt.bd_term, vbt.bd_type, vcc.code_name as operation_type, vbt.term_seq_num, vbt.term_season, vbt.term_year, vbt.base_time_zone, vbt.week_day, vbt.req_attend_cnt, vbt.morning_class_time, vbt.evening_class_time, vbt.url_zoom, vbt.home_class_admin, vbt.home_group_host, vbt.attend_adjust_period, vbt.allow_retake_yn
                FROM v_bd_term_mst vbt
                LEFT JOIN v_common_code vcc on vbt.operation_type = vcc.detail_code
                `+where+`
            `; 
            console.log('getTerm');
            const results = await sequelize.query(query, {
                replacements: { bd_term, term_year, term_season },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getTerm');
            return results;
        }, 
        async getAllTerm(_, {term_year }) {  
            let past_term_year = term_year -2;             
            let where = "where vbt.term_year <= :term_year and vbt.term_year >= :past_term_year and (bd_term like 'B%' or bd_term like 'K%')";
            const query = `
                SELECT vbt.bd_term, vbt.bd_type, vcc.code_name as operation_type, vbt.term_seq_num, vbt.term_season, vbt.term_year, vbt.base_time_zone, vbt.week_day, vbt.req_attend_cnt, vbt.morning_class_time, vbt.evening_class_time, vbt.url_zoom, vbt.home_class_admin, vbt.home_group_host, vbt.attend_adjust_period, vbt.allow_retake_yn
                FROM v_bd_term_mst vbt
                LEFT JOIN v_common_code vcc on vbt.operation_type = vcc.detail_code
                `+where+`
                ORDER BY vbt.term_year DESC, vbt.term_season DESC, vbt.term_seq_num ASC
            `; 
            console.log('getTerm');
            const results = await sequelize.query(query, {
                replacements: { term_year, past_term_year },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getTerm');
            return results;
        }, 
        async getTerm2(_, {term_year}) { 
            console.log("aa: " + term_year);
            const query2 = `
                SELECT vbt.term_season, vbt.term_year
                FROM v_bd_term_mst vbt 
                where term_seq_num = (select max(term_seq_num) from v_bd_term_mst)
            `; 
            console.log('getTerm' + query2);
            const results2: any = await sequelize.query(query2, {
                replacements: { },
                type: QueryTypes.SELECT,
            });
            console.log("aa: " + JSON.stringify(results2));
            let season = Number(results2[0].term_season);
            let year = Number(results2[0].term_year);
            const query = `
                SELECT vbt.bd_term, vbt.bd_type, vcc.code_name as operation_type, vbt.term_seq_num, vbt.term_season, vbt.term_year, vbt.base_time_zone, vbt.week_day, vbt.req_attend_cnt, vbt.morning_class_time, vbt.evening_class_time, vbt.url_zoom, vbt.home_class_admin, vbt.home_group_host, vbt.attend_adjust_period, vbt.allow_retake_yn
                FROM v_bd_term_mst vbt
                LEFT JOIN v_common_code vcc on vbt.operation_type = vcc.detail_code 
                where term_year = :year and term_season = :season
            `; 
            console.log('getTerm' + query);
            const results = await sequelize.query(query, {
                replacements: {season, year },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getTerm');
            return results;
        }, 
        async getGroup(_, { group_id, class_id }) {  

            let where = "";
            
            if(group_id) {
                where = "where tbg.group_id = :group_id"
            }
            if(class_id) {
                where = "where tbg.class_id = :class_id"
            }
            const query = `
                SELECT tbg.meet_url, tbg.tm_part_type, tbg.host_mem_id, tbg.staff_mem_id, tbg.class_id, tbg.time_zone, tbg.group_id, tbg.group_name
                FROM t_bd_group tbg
                `+ where + `
            `; 
            console.log('getGroup');
            const results = await sequelize.query(query, {
                replacements: { group_id, class_id },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getGroup');
            return results;
        }, 
        async getGroup2(_, { group_id, class_id }) {  

            let where = "";
            
            if(group_id) {
                where = "where vbg.group_id = :group_id"
            }
            if(class_id) {
                where = "where vbg.class_id = :class_id"
            }
            const query = `
                SELECT vbg.meet_url, vcc.code_name, vbg.tm_part_type, vbg.host_mem_id, vmb.MEM_NAME AS host_mem_name, vbg.staff_mem_id, (SELECT MEM_Name FROM v_mem_basic WHERE MEM_ID = vbg.staff_mem_id) AS staff_mem_name, vbg.class_id, vbg.time_zone, vbg.group_id, vbg.group_name
                FROM v_bd_group vbg
                LEFT JOIN v_common_code vcc on vbg.tm_part_type = vcc.detail_code
                LEFT JOIN v_mem_basic vmb on vbg.host_mem_id = vmb.MEM_ID  
                `+ where + `
            `; 
            console.log('getGroup2');
            const results = await sequelize.query(query, {
                replacements: { group_id, class_id },
                type: QueryTypes.SELECT,
            });
            // console.log(results,'getGroup2');
            return results;
        }, 
        async getStudentOne(_, { bd_term, mem_id }) {
            
            const query = `
                SELECT vbs.bd_term, vbs.mem_id, vbs.group_id, vbs.class_id, vbc.dept_group_b
                FROM v_bd_student vbs   
                LEFT JOIN v_bd_group vbg on vbs.group_id = vbg.group_id  
                LEFT JOIN v_bd_class vbc on vbg.class_id = vbc.class_id
                Where vbs.bd_term = :bd_term and vbs.mem_id = :mem_id
            `; 
            console.log('getStudentOne');
            const results = await sequelize.query(query, {
                replacements: { bd_term, mem_id },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getStudentOne');
            return results;
        }, 
        async getStudentByGroupId(_, { group_id }) {
            
            const query = `
                SELECT vbs.mem_name, vbs.mem_id
                FROM v_bd_student vbs    
                Where vbs.group_id = :group_id
            `; 
            console.log('getStudentOne');
            const results = await sequelize.query(query, {
                replacements: { group_id },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getStudentOne');
            return results;
        },   
        async getStudent(_, { group_id, schedule_id, class_id }) {
            console.log("aaaa: " + class_id);
            let where = "";
            if(class_id == 0) {
                where = "where vbs.group_id = :group_id";
            } else if (group_id == 0) {
                where = "where vbs.class_id = :class_id";
            }
            const query = `
                SELECT vbs.mem_name, vbs.bd_term, vcc.code_name as state_cd, vbg.tm_part_type, vbg.group_name, vbs.mem_id, tba.class_attend, tba.is_late, tba.is_early_leave, tba.lesson1_dt, tba.lesson2_dt, tba.entry_dt, tba.attend_id, tba.confirm, tba.attend_total, tba.change_reason, tba.note, tba.attend_id
                FROM v_bd_student vbs 
                LEFT JOIN t_bd_attend tba on tba.mem_id = vbs.mem_id and tba.schedule_id = :schedule_id 
                LEFT JOIN v_bd_group vbg on vbs.group_id = vbg.group_id 
                LEFT JOIN v_common_code vcc on vcc.detail_code = vbs.state_cd
                `+ where +`
            `; 
            console.log('getGroup');
            const results = await sequelize.query(query, {
                replacements: { group_id, schedule_id, class_id },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getGroup');
            return results;
        },   
        async getStudentByClassId(_, { class_id, schedule_id }) {   
            const query = `
                SELECT vbs.mem_name, vbs.mem_id, tba.class_attend, tba.is_late, tba.is_early_leave, tba.lesson1_dt, tba.lesson2_dt, tba.entry_dt, tba.attend_id, tba.confirm, tba.attend_total, tba.change_reason, tba.note, tba.attend_id
                FROM v_bd_student vbs 
                LEFT JOIN t_bd_attend tba on tba.mem_id = vbs.mem_id and tba.schedule_id = :schedule_id 
                LEFT JOIN v_bd_group vbg on vbs.group_id = vbg.group_id
                LEFT JOIN v_bd_class vbc on vbg.class_id = vbc.class_id
                where vbc.class_id = :class_id
            `; 
            console.log('getGroup');
            const results = await sequelize.query(query, {
                replacements: { class_id, schedule_id },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getGroup');
            return results;
        }, 
        async getAttendIndividual(_, { mem_id, bd_term }) {   
            const query = `
                SELECT vbs.mem_name, vbsc.subject_num, vbs.mem_id, vcc.code_name as state_cd, tba.is_late, tba.is_early_leave, vbsc.week_seq, vbsc.schedule_name, vbsc.schedule_date, tba.class_attend, tba.lesson1_dt, tba.lesson2_dt, tba.entry_dt, tba.attend_id, tba.confirm, tba.attend_total, tba.change_reason, tba.note, tba.attend_id
                FROM v_bd_student vbs
                LEFT JOIN v_bd_schedule vbsc ON vbsc.bd_term = vbs.bd_term AND vbsc.week_seq > 0
                LEFT JOIN v_bd_subject vbsu on vbsu.subject_num = vbsc.subject_num and vbsu.bd_term = vbsc.bd_term
                LEFT JOIN t_bd_attend tba on vbs.mem_id = tba.mem_id AND vbsc.schedule_id = tba.schedule_id 
                LEFT JOIN v_common_code vcc on vbs.state_cd = vcc.detail_code
                where vbs.mem_id = :mem_id and vbs.bd_term = :bd_term
                ORDER BY vbsc.week_seq ASC
            `; 
            console.log('getGroup');
            const results = await sequelize.query(query, {
                replacements: { mem_id, bd_term },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getGroup');
            return results;
        }, 
        async getClassStudent(_, { class_id}) {   
            const query = `
                SELECT vbs.mem_name, vbs.mem_id  
                FROM v_bd_student vbs   
                where vbs.class_id = :class_id
                ORDER BY vbs.mem_name ASC
            `; 
            console.log('getTeamStudent');
            const results = await sequelize.query(query, {
                replacements: { class_id },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getTeamStudent');
            return results;
        }, 
        async getTeamStudent(_, { group_id}) {   
            const query = `
                SELECT vbs.mem_name, vbs.mem_id  
                FROM v_bd_student vbs   
                where vbs.group_id = :group_id
                ORDER BY vbs.mem_name ASC
            `; 
            console.log('getTeamStudent');
            const results = await sequelize.query(query, {
                replacements: { group_id },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getTeamStudent');
            return results;
        }, 
        async getStudent2(_, { group_id }) {   
            const query = `
                SELECT vbs.mem_name, vbc.class_name, vbg.group_name, vbs.mem_id, vbsc.schedule_id, tba.attend_total, is_late, is_early_leave, vbsc.subject_num
                FROM v_bd_student vbs  
                LEFT JOIN v_bd_schedule vbsc on vbs.bd_term = vbsc.bd_term and vbsc.week_seq > 0
                LEFT JOIN t_bd_attend tba on tba.mem_id = vbs.mem_id and vbsc.schedule_id = tba.schedule_id 
                LEFT JOIN v_bd_group vbg on vbs.group_id = vbg.group_id
                LEFT JOIN v_bd_class vbc on vbg.class_id = vbc.class_id
                where vbs.group_id = :group_id
                ORDER BY vbsc.schedule_id, vbs.mem_name ASC
            `; 
            console.log('getStudent2');
            const results = await sequelize.query(query, {
                replacements: { group_id },
                type: QueryTypes.SELECT,
            });
            // console.log(results,'getStudent2');
            return results;
        },  
        async getAllStudentByClass(_, { class_id }) {   
            const query = `
                SELECT vbs.mem_name, vbc.class_name, vbg.group_name, vbs.mem_id, vbsc.schedule_id, vbsc.week_seq, tba.attend_total, tba.class_attend, is_late, is_early_leave, vbsc.subject_num, tba.confirm
                FROM v_bd_student vbs  
                LEFT JOIN v_bd_schedule vbsc on vbs.bd_term = vbsc.bd_term and vbsc.week_seq > 0
                LEFT JOIN t_bd_attend tba on tba.mem_id = vbs.mem_id and vbsc.schedule_id = tba.schedule_id 
                LEFT JOIN v_bd_group vbg on vbs.group_id = vbg.group_id
                LEFT JOIN v_bd_class vbc on vbg.class_id = vbc.class_id
                where vbs.class_id = :class_id
                ORDER BY vbg.group_name, vbs.mem_name ASC
            `; 
            console.log('getStudent2');
            const results = await sequelize.query(query, {
                replacements: { class_id },
                type: QueryTypes.SELECT,
            });
            // console.log(results,'getStudent2');
            return results;
        },  
        async getStudent3(_, { class_id, schedule_id }) {   
            const query = `
                SELECT vbs.mem_name, vbs.mem_id, tba.attend_total, tba.is_late, tba.is_early_leave, vbg.group_name
                FROM v_bd_student vbs    
                LEFT JOIN t_bd_attend tba on tba.mem_id = vbs.mem_id and tba.schedule_id = :schedule_id 
                LEFT JOIN v_bd_group vbg ON vbs.group_id = vbg.group_id
                LEFT JOIN v_bd_class vbc ON vbg.class_id = vbc.class_id
                where vbc.class_id = :class_id
                ORDER BY vbg.group_name, vbs.mem_name ASC
            `; 
            console.log('getStudent3');
            const results = await sequelize.query(query, {
                replacements: { class_id, schedule_id },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getStudent3');
            return results;
        },  

        // SELECT vbc.class_id, tba.attend_total, tba.is_late, tba.is_early_leave, vbl.tm_part_type, tba.schedule_id
        //         FROM t_bd_attend tba
        //         LEFT JOIN v_bd_login vbl on tba.mem_id = vbl.mem_id  
        //         LEFT JOIN v_bd_group vbg ON vbl.group_id = vbg.group_id
        //         LEFT JOIN v_bd_class vbc ON vbg.class_id = vbc.class_id
        //         where tba.schedule_id = 2 
        async getStudent4(_, { bd_term, schedule_id, local }) { 
            let where = ""; 
            if(local) {
                where = " and vbc.dept_group_b = :local"
            }
            
            const query = `
                SELECT vbc.class_id, tba.attend_total, tba.is_late, tba.is_early_leave, vbg.tm_part_type, vbs.mem_id, tba.confirm
                FROM v_bd_student vbs    
                LEFT JOIN t_bd_attend tba on tba.mem_id = vbs.mem_id and tba.schedule_id = :schedule_id 
                LEFT JOIN v_bd_group vbg ON vbs.group_id = vbg.group_id
                LEFT JOIN v_bd_class vbc ON vbg.class_id = vbc.class_id
                where vbs.bd_term = :bd_term `+where+` 
            `; 
            console.log('getStudent4');
            
            const results = await sequelize.query(query, {
                replacements: { bd_term, schedule_id, local },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getStudent4');
            return results;
        },  
        async getStudent6(_, { bd_term, schedule_id, local }) {
            let where = ""
            let temp = ""
            if (local) {
                temp = '%' + local + '%';
                where = " and vbc.class_name like :temp";
            }

            const query = `
                SELECT vbc.class_id, tba.attend_total, tba.is_late, tba.is_early_leave, vbl.tm_part_type, vbl.mem_id
                FROM v_bd_login vbl    
                LEFT JOIN t_bd_attend tba on tba.mem_id = vbl.mem_id and tba.schedule_id = :schedule_id 
                LEFT JOIN v_bd_group vbg ON vbl.group_id = vbg.group_id
                LEFT JOIN v_bd_class vbc ON vbg.class_id = vbc.class_id
                where vbc.bd_term = :bd_term and vbl.duty = '학생' `+ where + `
            `; 
            console.log('getStudent4');
            
            const results = await sequelize.query(query, {
                replacements: { bd_term, schedule_id, temp },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getStudent4');
            return results;
        }, 
        async getStudent5(_, { local, schedule_id }) {   
            const query = `
                SELECT vbs.mem_id, tba.attend_total, tba.is_late, tba.is_early_leave, vbg.group_name
                FROM v_bd_student vbs    
                LEFT JOIN t_bd_attend tba on tba.mem_id = vbs.mem_id and tba.schedule_id = :schedule_id 
                LEFT JOIN v_bd_group vbg ON vbs.group_id = vbg.group_id
                LEFT JOIN v_bd_class vbc ON vbg.class_id = vbc.class_id
                where vbc.class_name like :local2
                ORDER BY vbg.group_name  ASC
            `; 
            console.log('getStudent3');
            let local2 = "%"+local+"%";
            const results = await sequelize.query(query, {
                replacements: { local2, schedule_id },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getStudent3');
            return results;
        },  
        async getLocal(_, {detail_code}) {   
            const query = `
                SELECT code_name, detail_code
                FROM v_common_code   
                where detail_code > 260050 and detail_code < 260062 and  code_name != '국제'
                ORDER BY display_order ASC
            `; 
            console.log('getLocal');
            const results = await sequelize.query(query, {
                replacements: { detail_code },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getLocal****');
            return results;
        },  
        async getClass(_, {bd_term, local}) {   

            let where = ""
            if (bd_term) {
                where = where + "where bd_term = :bd_term"
            } 
            // if (local) {
            //     where = where + " and class_name like :local_name"
            // }
            if (local) {
                where = where + " and dept_group_b = :local and cancel_yn = 'N'"
            }
            const query = `
                SELECT class_id, class_name
                FROM v_bd_class   
                `+ where +` 
                ORDER BY class_name ASC
            `; 
            console.log('getClass');
            // let local_name = "%" + local + "%";
            const results = await sequelize.query(query, {
                replacements: { bd_term, local },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getClass');
            return results;
        },  
        async getClass2(_, {bd_term, local}) {   

            let where = "";
            if (bd_term) {
                where = where + "where bd_term = :bd_term and cancel_yn = 'N' AND class_name LIKE '%생방송%'"
            } 
            if (local) {
                where = where + "and class_name like :local_name"
            }
            const query = `
                SELECT class_id, class_name
                FROM v_bd_class   
                `+ where +`
            `; 
            console.log('getClass');
            let local_name = "%" + local + "%";
            const results = await sequelize.query(query, {
                replacements: { bd_term, local_name },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getClass');
            return results;
        },  
        async getClass3(_, {bd_term, local}) {   

            let where = "";
            if (bd_term) {
                where = where + "where bd_term = :bd_term and cancel_yn = 'N' "
            } 
            if (local) {
                where = where + "and dept_group_b = :local"
            }
            const query = `
                SELECT class_id, class_name
                FROM v_bd_class   
                `+ where +`
                ORDER BY class_name ASC
            `; 
            console.log('getClass'); 
            const results = await sequelize.query(query, {
                replacements: { bd_term, local },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getClass');
            return results;
        },  
        async getClassSubj(_, {class_id, schedule_id, meeting_note_id}) { 
            let where = ""; 
            if(meeting_note_id) {
                where = "where meeting_note_id = :meeting_note_id";
            } else {
                where = "where class_id = :class_id and schedule_id = :schedule_id"
            }
            const query = `
                SELECT meeting_note_id, class_id, schedule_id, notice_all, agenda_discussion, note, decision
                FROM t_bd_class_subj   
                `+ where + `
            `; 
            
            const results = await sequelize.query(query, {
                replacements: { class_id, schedule_id },
                type: QueryTypes.SELECT,
            });
            console.log(results,'getClass');
            return results;
        },


    },
    Mutation: {
        //게시판 삭제
        async deleteBoard(_, { notice_id }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    delete from t_bd_notice  
                        where notice_id = :notice_id                    
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        notice_id 
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error deleting notice:', error);
                throw new Error('Failed to delete notice');
            }
        },
         // 게시판 수정
        async updateBoard(_, { bd_term, board_type, title, content, board_start_dt, board_end_dt, write_id, board_id }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    update t_bd_board set 
                            bd_term = :bd_term, 
                            board_type = :board_type, 
                            title = :title, 
                            content = :content,
                            board_start_dt = :board_start_dt,
                            board_end_dt = :board_end_dt,
                            write_id = :write_id
                        where board_id = :board_id                    
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        board_id, bd_term, board_type, title, content, board_start_dt, board_end_dt, write_id
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error updating board:', error);
                throw new Error('Failed to update board');
            }
        },
         // 나누기 수정
        async updateShare(_, { practice_id, content }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    update t_bd_practice set 
                            content = :content  
                        where practice_id = :practice_id                    
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        practice_id, content 
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error updating share:', error);
                throw new Error('Failed to update share');
            }
        },
        async insertShare(_, { schedule_id, mem_id, content }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    INSERT INTO t_bd_practice ( 
                        schedule_id, mem_id, created_dt, content
                    ) VALUES (
                        :schedule_id,
                        :mem_id,
                        CURRENT_TIMESTAMP,
                        :content
                    )
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        schedule_id, content, mem_id
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error inserting share:', error);
                throw new Error('Failed to insert share');
            }
        }, 

        async insertAttend(_, {schedule_id, mem_id, class_attend, confirm, attend_total, schedule_dt, change_reason, is_early_leave}) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction(); 
                    const insertQuery = `
                        INSERT INTO t_bd_attend ( 
                            schedule_id, mem_id, class_attend, confirm, attend_total, schedule_dt, change_reason, is_early_leave
                        ) VALUES (
                            :schedule_id, :mem_id, :class_attend, :confirm, :attend_total, :schedule_dt, :change_reason, :is_early_leave
                        )
                    `;
    
                    await sequelize.query(insertQuery, {
                        replacements: {
                            schedule_id, mem_id, class_attend, confirm, attend_total, schedule_dt, change_reason, is_early_leave
                        },
                        type: QueryTypes.INSERT,
                        transaction
                    }); 

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error inserting attend:', error);
                throw new Error('Failed to insert attend');
            }
        }, 
        async insertQna(_, { bd_term, mem_id, post_question, dharma_teacher }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    INSERT INTO t_bd_qna ( 
                        bd_term, mem_id, created_dt, post_question, dharma_teacher
                    ) VALUES (
                        :bd_term,
                        :mem_id,
                        CURRENT_TIMESTAMP,
                        :post_question,
                        :dharma_teacher
                    )
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        bd_term, mem_id, post_question, dharma_teacher
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error inserting qna:', error);
                throw new Error('Failed to insert qna');
            }
        },
        async updateQna(_, { qna_id, post_question, post_answer }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction(); 

                let update = "";

                if(post_question) {
                    update = "post_question = :post_question";
                } else if (post_answer) {
                    update = "post_answer = :post_answer, answered_dt = now()";
                }

                const insertQuery = `
                    update t_bd_qna set `+ update +`
                        where qna_id = :qna_id
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        qna_id, post_question, post_answer 
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error inserting qna:', error);
                throw new Error('Failed to insert qna');
            }
        },
        async insertGroupReport(_, { group_id, schedule_id, practice_student_response, lesson_student_response, subject_student_response, notes, student_proposal, step_proposal, pre_review, practice, site_attend }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    INSERT INTO t_bd_gr_rpt (
                        group_id,
                        schedule_id,
                        practice_student_response, 
                        lesson_student_response, 
                        subject_student_response, 
                        notes, 
                        student_proposal, 
                        step_proposal,
                        pre_review,
                        practice,
                        site_attend 
                    ) VALUES (
                        :group_id,
                        :schedule_id,
                        :practice_student_response, 
                        :lesson_student_response, 
                        :subject_student_response, 
                        :notes, 
                        :student_proposal, 
                        :step_proposal,
                        :pre_review,
                        :practice,
                        :site_attend
                    )  
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        group_id, schedule_id, practice_student_response, lesson_student_response, subject_student_response, notes, student_proposal, step_proposal, pre_review, practice, site_attend
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error inserting qna:', error);
                throw new Error('Failed to insert qna');
            }
        },
        async updateGroupReport(_, { report_id, practice_student_response, lesson_student_response, subject_student_response, notes, student_proposal, step_proposal, pre_review, practice, site_attend }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    update t_bd_gr_rpt set 
                        practice_student_response = :practice_student_response, 
                        lesson_student_response = :lesson_student_response, 
                        subject_student_response = :subject_student_response, 
                        notes = :notes, 
                        student_proposal = :student_proposal, 
                        step_proposal = :step_proposal,
                        pre_review = :pre_review,
                        practice = :practice,
                        site_attend = :site_attend
                    where report_id = :report_id
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        report_id, practice_student_response, lesson_student_response, subject_student_response, notes, student_proposal, step_proposal, pre_review, practice, site_attend
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error inserting qna:', error);
                throw new Error('Failed to insert qna');
            }
        },
        async updateClassSubj(_, { meeting_note_id, notice_all, agenda_discussion, note, decision }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                let update = "";
                if(notice_all) {
                    update = "notice_all = :notice_all"
                } else if (agenda_discussion) {
                    update = "agenda_discussion = :agenda_discussion"
                } else if (note) {
                    update = "note = :note"
                } else if (decision) {
                    update = "decision = :decision"
                }

                const insertQuery = `
                    update t_bd_class_subj set ` + update + `
                        where meeting_note_id = :meeting_note_id
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        meeting_note_id, notice_all, agenda_discussion, note, decision
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error update attend:', error);
                throw new Error('Failed to update attend');
            }
        },
        async insertClassSubj(_, { class_id, schedule_id, notice_all, agenda_discussion, note, decision }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();
 

                const insertQuery = `
                    INSERT INTO t_bd_class_subj ( 
                        class_id, schedule_id, notice_all, agenda_discussion, note, decision
                    ) VALUES (
                        :class_id, :schedule_id, :notice_all, :agenda_discussion, :note, :decision
                    )
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        class_id, schedule_id, notice_all, agenda_discussion, note, decision
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error update attend:', error);
                throw new Error('Failed to update attend');
            }
        },
        async updateAttend(_, { attend_id, attend_total, confirm }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    update t_bd_attend set attend_total = :attend_total, confirm = :confirm
                        where attend_id = :attend_id
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        attend_id, attend_total, confirm
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error update attend:', error);
                throw new Error('Failed to update attend');
            }
        },
        async updateAttend2(_, { attend_id, change_reason, attend_total }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    update t_bd_attend set change_reason = :change_reason, attend_total = :attend_total
                        where attend_id = :attend_id
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        attend_id, change_reason, attend_total
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error update attend2:', error);
                throw new Error('Failed to update attend2');
            }
        },
        async updateAttendIsEarlyLeave(_, { attend_id, is_early_leave }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    update t_bd_attend set is_early_leave = :is_early_leave
                        where attend_id = :attend_id
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        attend_id, is_early_leave
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error update attend2:', error);
                throw new Error('Failed to update attend2');
            }
        },
        async updateAttendNote(_, { attend_id, note }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    update t_bd_attend set note = :note
                        where attend_id = :attend_id
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        attend_id, note
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error update attendNote:', error);
                throw new Error('Failed to update attendNote');
            }
        },
        async insertBoard(_, { bd_term, board_type, title, content, board_start_dt, board_end_dt, write_id }) {
            console.log("aaaaaa: " + content);
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    INSERT INTO t_bd_board ( 
                        bd_term,
                        board_type, 
                        title,
                        content, 
                        board_start_dt, 
                        board_end_dt, 
                        write_id
                    ) VALUES (
                        :bd_term,
                        :board_type,
                        :title, 
                        :content,
                        :board_start_dt, 
                        :board_end_dt,  
                        :write_id
                    )
                `;
                console.log("aaaaaa: " + JSON.stringify(insertQuery));
                console.log("aaaaaa: " + board_start_dt);
                board_start_dt = moment(board_start_dt).utc().format("YYYY-MM-DD HH:mm:ss");
                board_end_dt = moment(board_end_dt).utc().format("YYYY-MM-DD HH:mm:ss");
                // board_end_dt = moment(board_end_dt).toISOString(); 
                await sequelize.query(insertQuery, {
                    replacements: {
                        bd_term, board_type, title, content, board_start_dt, board_end_dt, write_id
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error inserting board:', error);
                throw new Error('Failed to insert board');
            }
        },
          // 법문듣기 체크
        async insertListen(_, { memId, lesson_id }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    INSERT INTO t_bd_listen (
                        mem_id,
                        lesson_id,
                        listened_dt
                    ) VALUES (
                        :memId,
                        :lesson_id,
                        CURRENT_TIMESTAMP
                    )
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        memId, lesson_id
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error inserting listen:', error);
                throw new Error('Failed to insert listen');
            }
        },
        // 마음나누기 등록
        async insertHeartSharing(_, { memId, content }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    INSERT INTO t_heart_sharing (
                        mem_id,
                        content,
                        ins_dt
                    ) VALUES (
                        :memId,
                        :content,
                        CURRENT_TIMESTAMP
                    )
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        memId,
                        content: content.replace(/\r\n/g, '\n') // Windows의 CRLF를 LF로 통일
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();
                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error inserting HeartSharing:', error);
                throw new Error('Failed to insert HeartSharing');
            }
        },
        // 회의실참가로그(무조건 한줄 삽입) insertMeetCheck(mem_id: Int!, meet_dtl_id:Int!, check_type: String): InsertResult
        async insertMeetCheck(_, args) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();
                //방에 참가 버튼을 눌렀을때, 로그를 계속쌓아간다.
                const attend_dt = getCurrentTime();
                await sequelize.query(
                    `INSERT INTO t_meet_check (meet_dtl_id, mem_id, attend_dt, check_type) 
                    VALUES (:meet_dtl_id, :mem_id, :attend_dt, :check_type)`    ,
                    {
                        replacements: {
                            meet_dtl_id: args.meet_dtl_id,
                            mem_id: args.mem_id,
                            attend_dt: attend_dt,
                            check_type: args.check_type
                        },
                        type: QueryTypes.INSERT,
                        transaction
                    }
                );

                await transaction.commit();
                return { success: true };
            } catch (error) {
                await transaction?.rollback();
                console.error(`Error ${myFunctionName()}:`, error);
                throw new Error(`Failed to ${myFunctionName()}`);
            }
        },
        //회의실참가로그 업데이트(출석일시, 출석여부) updateVMeetCheck(mem_id: Int!, meet_dtl_id:Int!): InsertResult
        //회의 시작 x분 전에서 회의 시작 후 x분까지 입장한다. 그 외의경우는 출석을 Y로 하지 않음.
        //insertMeet는 무조건추가, updateVMeetCheck는 추가한것을 업데이트 하는게 아니라 전체업데이트라서 착각하지 않기위해 분리.
        //브런치 이동용
        async updateVMeetCheck(_, args) {
            let transaction: Transaction | null = null;
            try {
                const attend_dt = getCurrentTime();
                transaction = await sequelize.transaction();
                //(방 & 유저번호)에 대한 참석일을 기록.
                await sequelize.query(
                    `update v_meet_check set attend_dt=:attend_dt
                           where meet_dtl_id=:meet_dtl_id and mem_id=:mem_id`,
                    {
                        replacements: {
                            meet_dtl_id: args.meet_dtl_id,
                            mem_id: args.mem_id,
                            attend_dt: attend_dt
                        },
                        type: QueryTypes.UPDATE,
                        transaction
                    }
                );
                // 회의 시작 20분 전에서 회의 시작 후 15분까지 입장한경우  출석을 Y로 변경
                const query = `
                SELECT meet_dt
                    FROM v_meet_attend ma
                    WHERE ma.check_type = :check_type   
                      AND  ma.mem_id = :mem_id 
                      AND ma.meet_dtl_id = :meet_dtl_id
                `;
                type Result = {
                    meet_dt : string
                };
                const results:Result[] = await sequelize.query(query, {
                    replacements: {
                        mem_id: args.mem_id,
                        check_type: args.check_type,
                        meet_dtl_id: args.meet_dtl_id
                    },
                    type: QueryTypes.SELECT,
                });
                //회의시간을 2024-11-27T15:00:00.000Z 형식으로 리턴해주는것을 milliseconds로 변경
                const meet_dt = results[0].meet_dt;
                const meet_date = new Date(meet_dt);
                const meet_milliseconds = meet_date.getTime();
                const currentdate = new Date();
                const current_milliseconds = currentdate.getTime();
                let yn='n';
                let minute20 = 1000*60*20;
                let minute15 = 1000*60*15;
                if(current_milliseconds < meet_milliseconds) {
                    //회의시작전 20분안쪽인지
                    if( (meet_milliseconds - current_milliseconds) <= minute20  ) {
                        yn='y';
                    }
                }
                else if(current_milliseconds >= meet_milliseconds) {
                    //회의시작후 15분안쪽인지
                    if( (current_milliseconds - meet_milliseconds) <= minute15 ) {
                        yn='y';
                    }
                }
                if(yn == 'y') {
                    //(방 & 유저번호)에 대한 참석을 인정하고 Y로 기록.
                    await sequelize.query(
                        `update v_meet_check set attend_yn='Y'
                           where meet_dtl_id=:meet_dtl_id and mem_id=:mem_id`,
                        {
                            replacements: {
                                meet_dtl_id: args.meet_dtl_id,
                                mem_id: args.mem_id,
                            },
                            type: QueryTypes.UPDATE,
                            transaction
                        }
                    );
                }
                await transaction.commit();
                return { success: true };
            } catch (error) {
                await transaction?.rollback();
                console.error(`Error ${myFunctionName()}:`, error);
                throw new Error(`Failed to ${myFunctionName()}`);
            }
        },
        // 나누기 삭제
        async deleteShare(_, { practice_id }) {
            let transaction: Transaction | null = null;

            try {
                transaction = await sequelize.transaction();

                await sequelize.query(
                    `DELETE FROM t_bd_practice WHERE practice_id = :practice_id`,
                    {
                        replacements: { practice_id },
                        type: QueryTypes.DELETE,
                        transaction
                    }
                );

                await transaction.commit();

                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('나누기 삭제 에러:', error);
                throw new Error('나누기을 삭제하는 중 오류가 발생했습니다');
            }
        },
        

    }
};

function getCurrentTime() {
    const now = new Date();
    // 연도, 월, 일, 시, 분, 초를 개별적으로 추출. 서버의 시간이므로 국가를 생각하지 않아도된다(서버는 한국시간)
    const year = now.getFullYear();
    const month = (now.getMonth() + 1 < 10 ? '0' : '') + (now.getMonth() + 1); // 월은 0부터 시작하므로 +1
    const day = (now.getDate() < 10 ? '0' : '') + now.getDate();
    const hours = (now.getHours() < 10 ? '0' : '') + now.getHours();
    const minutes = (now.getMinutes() < 10 ? '0' : '') + now.getMinutes();
    const seconds = (now.getSeconds() < 10 ? '0' : '') + now.getSeconds();
    // 원하는 형식으로 조합
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}
function myFunctionName() {
    const stack = new Error().stack;
    // 현재 함수가 호출된 위치
    return stack.split("\n")[2];
}

export default myPageResolvers;
