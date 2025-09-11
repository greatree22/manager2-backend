import { QueryTypes, Transaction } from "sequelize";
import { sequelize } from '../../db/sequelize';

// 리졸버 타입 정의
type ResolverMap = {
    Query: Record<string, any>;
    Mutation: Record<string, any>;
};

// 공통 resolver
const commonResolvers: ResolverMap = {
    Query: {
        // 유저 메뉴목록 조회
        async getUserMenu(_, { memId }) {
            const query = `
                SELECT
                    mem_id,
                    menu_no,
                    menu_name,
                    up_menu_no,
                    min(auth_type) auth_type,
                    view_path,
                    img_path,
                    step_no,
                    display_order,
                    isfolder
                FROM
                    (  SELECT *
                       FROM
                           urjungto.v_mem_menu WHERE mem_id = :memId
                       UNION ALL
                       SELECT
                           mem_id,
                           menu_no,
                           menu_name,
                           up_menu_no,
                           min(tm.auth_type) auth_type,
                           view_path,
                           img_path,
                           step_no,
                           display_order,
                           isfolder
                       FROM
                           urjungto.v_task_menu tm
                          ,urjungto.v_mem_basic mb
                       WHERE (mb.MEM_GRADE = tm.task_id OR mb.MEM_LEVEL = tm.task_id
                              OR ( case when mb.EMAIL_WORK IS NOT NULL AND mb.EMAIL_WORK <> '' THEN TM.TASK_ID = '611005' END   ))
                         AND mb.mem_id = :memId
                       GROUP BY mem_id, menu_no ) tm
                GROUP BY mem_id, menu_no
                ORDER BY
                    tm.mem_id,
                    display_order;
              `;

            const results: any[] = await sequelize.query(query, {
                replacements: { memId },
                type: QueryTypes.SELECT,
            });

            return results;
        },
        
        // 공통 코드 목록
        async getCommonCodeList(_, { groupCode }) {
            const query = `
                select detail_code, code_name, display_order, description, active_yn, note1 
                       from  urjungto.v_common_code where group_code = :groupCode order by DISPLAY_ORDER asc;
            `;

            const results = await sequelize.query(query, {
                replacements: { groupCode },
                type: QueryTypes.SELECT,
            });

            return results;
        }
    },
    Mutation: {
        // 공통 뮤테이션 (아직 없음)
    }
};

export default commonResolvers; 