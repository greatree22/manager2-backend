import { QueryTypes, Transaction } from "sequelize";
import { sequelize } from '../../db/sequelize';

// 리졸버 타입 정의
type ResolverMap = {
    Query: Record<string, any>;
    Mutation: Record<string, any>;
};

// 문의사항관리 resolver
const inquiryManageResolvers: ResolverMap = {
    Query: {
        // 답변하기 목록 조회
        async getReplyList() {
            const query = `
                SELECT b.board_id,
                       b.question as subject,                        -- 문의내용을 제목으로
                       b.mem_id as writer_id,                        -- 문의자 ID
                       m.mem_name as writer_name,                    -- 문의자 이름
                       DATE_FORMAT(b.ins_dt, '%m.%d') as write_date,  -- 문의일시
                       reply_content,
                       (SELECT code_name 
                        FROM v_common_code 
                        WHERE detail_code = b.major_cat) as category,    -- 문의 대분류
                       CASE 
                         WHEN b.reply_dt IS NULL THEN '검토중'
                         ELSE '답변완료' 
                       END as status                                     -- 처리상태
                FROM t_board b
                LEFT JOIN v_mem_basic m ON b.mem_id = m.mem_id
                ORDER BY b.ins_dt DESC
            `;

            const results = await sequelize.query(query, {
                type: QueryTypes.SELECT
            });

            return results;
        }
    },
    Mutation: {
        // 문의하기 답변등록
        async insertBoardReply(_, { boardId, memId, msg }) {
            let transaction: Transaction | null = null;
            try {
                transaction = await sequelize.transaction();

                const insertQuery = `
                    UPDATE t_board set reply_mem_id = :memId, reply_content = :msg, reply_dt = CURRENT_TIMESTAMP, status = '708002'
                    where board_id = :boardId
                `;

                await sequelize.query(insertQuery, {
                    replacements: {
                        boardId,
                        memId,
                        msg: msg.replace(/\r\n/g, '\n') // Windows의 CRLF를 LF로 통일
                    },
                    type: QueryTypes.INSERT,
                    transaction
                });

                await transaction.commit();

                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('Error inserting insertBoardReply:', error);
                throw new Error('Failed to insert insertBoardReply');
            }
        }
    }
};

export default inquiryManageResolvers;
