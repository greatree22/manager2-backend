import { QueryTypes, Transaction } from "sequelize";
import { sequelize } from '../../db/sequelize';

// 리졸버 타입 정의
type ResolverMap = {
    Query: Record<string, any>;
    Mutation: Record<string, any>;
};

// 법회 resolver
const dharmaMeetResolvers: ResolverMap = {
    // 조회 resolver
    Query: {
        // 마음나누기 목록 조회
        async getMindShareList() {
            try {
                const query = `
                    SELECT 
                        ms.id,
                        ms.content,
                        ms.created_at,
                        ms.mem_id,
                        ms.author_name,
                        ms.is_deleted
                    FROM t_dharma_mind_shares ms
                    WHERE ms.is_deleted = 0
                    ORDER BY ms.created_at DESC
                `;

                const countQuery = `
                    SELECT COUNT(*) as count 
                    FROM t_dharma_mind_shares 
                    WHERE is_deleted = 0
                `;

                const [mindShares, countResult] = await Promise.all([
                    sequelize.query(query, {
                        type: QueryTypes.SELECT
                    }),
                    sequelize.query(countQuery, {
                        type: QueryTypes.SELECT
                    })
                ]);

                return {
                    mindShares,
                    totalCount: (countResult[0] as any).count
                };
            } catch (error) {
                console.error('마음나누기 목록 조회 에러:', error);
                throw new Error('마음나누기 목록을 조회하는 중 오류가 발생했습니다');
            }
        },

        // 내 마음나누기 목록 조회
        async getMyMindShareList(_, { memId }) {
            try {
                const query = `
                    SELECT 
                        ms.id,
                        ms.content,
                        ms.created_at,
                        ms.mem_id,
                        ms.author_name,
                        ms.is_deleted
                    FROM t_dharma_mind_shares ms
                    WHERE ms.mem_id = :memId AND ms.is_deleted = 0
                    ORDER BY ms.created_at DESC
                `;

                const countQuery = `
                    SELECT COUNT(*) as count 
                    FROM t_dharma_mind_shares 
                    WHERE mem_id = :memId AND is_deleted = 0
                `;

                const [mindShares, countResult] = await Promise.all([
                    sequelize.query(query, {
                        replacements: { memId },
                        type: QueryTypes.SELECT
                    }),
                    sequelize.query(countQuery, {
                        replacements: { memId },
                        type: QueryTypes.SELECT
                    })
                ]);

                return {
                    mindShares,
                    totalCount: (countResult[0] as any).count
                };
            } catch (error) {
                console.error('내 마음나누기 목록 조회 에러:', error);
                throw new Error('마음나누기 목록을 조회하는 중 오류가 발생했습니다');
            }
        },

        // 마음나누기 상세 조회
        async getMindShare(_, { id }) {
            try {
                const query = `
                    SELECT 
                        ms.id, 
                        ms.content, 
                        DATE_FORMAT(ms.created_at, '%Y.%m.%d') as created_at,
                        ms.mem_id,
                        ms.author_name,
                        ms.is_deleted
                    FROM 
                        t_dharma_mind_shares ms
                    WHERE 
                        ms.id = :id
                        AND ms.is_deleted = 0
                `;

                const results = await sequelize.query(query, {
                    replacements: { id },
                    type: QueryTypes.SELECT
                });

                return results[0] || null;
            } catch (error) {
                console.error('마음나누기 상세 조회 에러:', error);
                throw new Error('마음나누기를 조회하는 중 오류가 발생했습니다');
            }
        },

        // 법문 목록 조회
        async getDharmaList() {

            try {
                const query = `
                    SELECT 
                        id, 
                        title, 
                        DATE_FORMAT(date, '%Y.%m.%d') as date,
                        link_url,
                        DATE_FORMAT(created_at, '%Y.%m.%d') as created_at
                    FROM 
                        t_dharmas
                    ORDER BY 
                        date DESC
                `;

                const results = await sequelize.query(query, {
                    type: QueryTypes.SELECT
                });

                return results;
            } catch (error) {
                console.error('법문 목록 조회 에러:', error);
                throw new Error('법문 목록을 조회하는 중 오류가 발생했습니다');
            }
        },

        // 법문 상세 조회
        async getDharma(_, { id }) {
            try {
                const query = `
                    SELECT 
                        id, 
                        title, 
                        DATE_FORMAT(date, '%Y.%m.%d') as date,
                        link_url,
                        DATE_FORMAT(created_at, '%Y.%m.%d') as created_at
                    FROM 
                        t_dharmas
                    WHERE 
                        id = :id
                `;

                const results = await sequelize.query(query, {
                    replacements: { id },
                    type: QueryTypes.SELECT
                });

                return results[0] || null;
            } catch (error) {
                console.error('법문 상세 조회 에러:', error);
                throw new Error('법문을 조회하는 중 오류가 발생했습니다');
            }
        },

        // 명상 목록 조회 (전체)
        async getMeditationList() {
            try {
                const query = `
            SELECT
                id,
                title,
                video_url,
                DATE_FORMAT(date, '%Y.%m.%d') as date,
                is_current,
                DATE_FORMAT(created_at, '%Y.%m.%d') as created_at
            FROM
                t_meditations
            ORDER BY
                date DESC
        `;

                const results = await sequelize.query(query, {
                    type: QueryTypes.SELECT
                });

                return results;
            } catch (error) {
                console.error('명상 목록 조회 에러:', error);
                throw new Error('명상 목록을 조회하는 중 오류가 발생했습니다');
            }
        },

        // 이번주/지난주 명상 정보 함께 조회
        async getWeeklyMeditations() {
            try {
                const query = `
                    SELECT
                        id,
                        title,
                        video_url,
                        DATE_FORMAT(date, '%Y.%m.%d') as date,
                        is_current,
                        DATE_FORMAT(created_at, '%Y.%m.%d') as created_at
                    FROM
                        t_meditations
                    WHERE
                        is_current IN (true, false)
                    ORDER BY
                        is_current DESC, date DESC
                `;

                const results = await sequelize.query(query, {
                    type: QueryTypes.SELECT
                });

                // 결과에서 이번주와 지난주 명상 분리
                const currentWeek = results.find((item: any) => item.is_current === true) || null;
                const previousWeek = results.find((item: any) => item.is_current === false) || null;

                return {
                    currentWeek,
                    previousWeek
                };
            } catch (error) {
                console.error('주차별 명상 조회 에러:', error);
                throw new Error('주차별 명상을 조회하는 중 오류가 발생했습니다');
            }
        },
        // 명상 상세 조회
        async getMeditation(_, { id }) {
            try {
                const query = `
            SELECT
                id,
                title,
                video_url,
                DATE_FORMAT(date, '%Y.%m.%d') as date,
                is_current,
                DATE_FORMAT(created_at, '%Y.%m.%d') as created_at
            FROM
                t_meditations
            WHERE
                id = :id
        `;

                const results = await sequelize.query(query, {
                    replacements: { id },
                    type: QueryTypes.SELECT
                });

                return results[0] || null;
            } catch (error) {
                console.error('명상 상세 조회 에러:', error);
                throw new Error('명상을 조회하는 중 오류가 발생했습니다');
            }
        },

        // 나누기방 목록 조회
        async getMeditationRoomList() {
            try {
                const query = `
            SELECT
                id,
                title,
                time,
                channel_type,
                language,
                link_url,
                is_active,
                DATE_FORMAT(created_at, '%Y.%m.%d') as created_at,
                owner_id
            FROM
                t_meditation_rooms
            ORDER BY
                created_at DESC
        `;

                const results = await sequelize.query(query, {
                    type: QueryTypes.SELECT
                });

                return results;
            } catch (error) {
                console.error('나누기방 목록 조회 에러:', error);
                throw new Error('나누기방 목록을 조회하는 중 오류가 발생했습니다');
            }
        },

        // 나누기방 상세 조회
        async getMeditationRoom(_, { id }) {
            try {
                const query = `
            SELECT
                id,
                title,
                time,
                channel_type,
                language,
                link_url,
                is_active,
                DATE_FORMAT(created_at, '%Y.%m.%d') as created_at,
                owner_id
            FROM
                t_meditation_rooms
            WHERE
                id = :id
        `;

                const results = await sequelize.query(query, {
                    replacements: { id },
                    type: QueryTypes.SELECT
                });

                return results[0] || null;
            } catch (error) {
                console.error('나누기방 상세 조회 에러:', error);
                throw new Error('나누기방을 조회하는 중 오류가 발생했습니다');
            }
        }
    },
    // 생성, 수정, 삭제 resolver
    Mutation: {
        // 마음나누기 작성
        async insertMindShare(_, { memId, content, authorName }) {
            let transaction: Transaction | null = null;

            try {
                // 트랜잭션 시작
                transaction = await sequelize.transaction();

                // 마음나누기 저장
                await sequelize.query(
                    `INSERT INTO t_dharma_mind_shares 
                        (content, mem_id, author_name, created_at, is_deleted) 
                     VALUES 
                        (:content, :memId, :authorName, CURRENT_TIMESTAMP, false)`,
                    {
                        replacements: { content, memId, authorName },
                        type: QueryTypes.INSERT,
                        transaction
                    }
                );
                
                // 방금 삽입한 레코드의 ID 조회
                const lastInsertIdQuery = `
                    SELECT LAST_INSERT_ID() as id
                `;
                
                const idResult = await sequelize.query(lastInsertIdQuery, {
                    type: QueryTypes.SELECT,
                    transaction
                });
                
                const id = (idResult[0] as any).id;

                await transaction.commit();

                return {
                    id,
                    content,
                    created_at: new Date().toISOString().split('T')[0].replace(/-/g, '.'),
                    mem_id: memId,
                    author_name: authorName,
                    is_deleted: false
                };
            } catch (error) {
                // 오류 발생 시 롤백
                if (transaction) await transaction.rollback();
                console.error('마음나누기 작성 에러:', error);
                throw new Error('마음나누기를 저장하는 중 오류가 발생했습니다');
            }
        },

        // 마음나누기 수정
        async updateMindShare(_, { id, memId, content }) {
            let transaction: Transaction | null = null;

            try {
                // 작성자 확인
                const authorCheckQuery = `
                    SELECT mem_id FROM t_dharma_mind_shares 
                    WHERE id = :id AND is_deleted = 0
                `;

                const authorResult = await sequelize.query(authorCheckQuery, {
                    replacements: { id },
                    type: QueryTypes.SELECT
                });

                if (authorResult.length === 0) {
                    throw new Error('존재하지 않는 마음나누기입니다');
                }

                if ((authorResult[0] as any).mem_id !== memId) {
                    throw new Error('본인이 작성한 마음나누기만 수정할 수 있습니다');
                }

                // 트랜잭션 시작
                transaction = await sequelize.transaction();

                // 마음나누기 수정
                await sequelize.query(
                    `UPDATE t_dharma_mind_shares 
                     SET content = :content 
                     WHERE id = :id`,
                    {
                        replacements: { id, content },
                        type: QueryTypes.UPDATE,
                        transaction
                    }
                );

                // 수정된 마음나누기 정보 조회
                const query = `
                    SELECT 
                        ms.id, 
                        ms.content, 
                        DATE_FORMAT(ms.created_at, '%Y.%m.%d') as created_at,
                        ms.mem_id,
                        ms.author_name,
                        ms.is_deleted
                    FROM 
                        t_dharma_mind_shares ms
                    WHERE 
                        ms.id = :id
                `;

                const results = await sequelize.query(query, {
                    replacements: { id },
                    type: QueryTypes.SELECT,
                    transaction
                });

                await transaction.commit();

                return results[0];
            } catch (error) {
                // 오류 발생 시 롤백
                if (transaction) await transaction.rollback();
                console.error('마음나누기 수정 에러:', error);
                throw new Error('마음나누기를 수정하는 중 오류가 발생했습니다');
            }
        },

        // 마음나누기 삭제
        async deleteMindShare(_, { id, memId }) {
            let transaction: Transaction | null = null;

            try {
                // 작성자 확인
                const authorCheckQuery = `
                    SELECT mem_id FROM t_dharma_mind_shares 
                    WHERE id = :id AND is_deleted = 0
                `;

                const authorResult = await sequelize.query(authorCheckQuery, {
                    replacements: { id },
                    type: QueryTypes.SELECT
                });

                if (authorResult.length === 0) {
                    throw new Error('존재하지 않는 마음나누기입니다');
                }

                if ((authorResult[0] as any).mem_id !== memId) {
                    throw new Error('본인이 작성한 마음나누기만 삭제할 수 있습니다');
                }

                // 트랜잭션 시작
                transaction = await sequelize.transaction();

                // 마음나누기 삭제 (소프트 삭제)
                await sequelize.query(
                    `UPDATE t_dharma_mind_shares 
                     SET is_deleted = 1 
                     WHERE id = :id`,
                    {
                        replacements: { id },
                        type: QueryTypes.UPDATE,
                        transaction
                    }
                );

                await transaction.commit();

                return { success: true };
            } catch (error) {
                // 오류 발생 시 롤백
                if (transaction) await transaction.rollback();
                console.error('마음나누기 삭제 에러:', error);
                throw new Error('마음나누기를 삭제하는 중 오류가 발생했습니다');
            }
        },

        // 법문 등록
        async insertDharma(_, { title, date, linkUrl, memId }) {
            let transaction: Transaction | null = null;

            try {
                // 트랜잭션 시작
                transaction = await sequelize.transaction();

                // 법문 저장
                await sequelize.query(
                    `INSERT INTO t_dharmas 
                        (title, date, link_url, owner_id, created_at) 
                     VALUES 
                        (:title, :date, :linkUrl, :memId, CURRENT_TIMESTAMP)`,
                    {
                        replacements: { title, date, linkUrl, memId },
                        type: QueryTypes.INSERT,
                        transaction
                    }
                );
                
                // 방금 삽입한 레코드의 ID 조회
                const lastInsertIdQuery = `
                    SELECT LAST_INSERT_ID() as id
                `;
                
                const idResult = await sequelize.query(lastInsertIdQuery, {
                    type: QueryTypes.SELECT,
                    transaction
                });
                
                const id = (idResult[0] as any).id;
                
                // 생성된 법문 정보 조회
                const dharmaQuery = `
                    SELECT 
                        id, 
                        title, 
                        DATE_FORMAT(date, '%Y.%m.%d') as date,
                        link_url,
                        DATE_FORMAT(created_at, '%Y.%m.%d') as created_at
                    FROM 
                        t_dharmas
                    WHERE 
                        id = :id
                `;
                
                const dharmaResult = await sequelize.query(dharmaQuery, {
                    replacements: { id },
                    type: QueryTypes.SELECT,
                    transaction
                });

                await transaction.commit();

                return dharmaResult[0];
            } catch (error) {
                // 오류 발생 시 롤백
                if (transaction) await transaction.rollback();
                console.error('법문 등록 에러:', error);
                throw new Error('법문을 등록하는 중 오류가 발생했습니다');
            }
        },

        // 법문 수정
        async updateDharma(_, { id, title, date, linkUrl, memId }) {
            let transaction: Transaction | null = null;

            try {
                // 법문 존재 확인
                const dharmaCheckQuery = `
                    SELECT id FROM t_dharmas WHERE id = :id
                `;

                const dharmaResult = await sequelize.query(dharmaCheckQuery, {
                    replacements: { id },
                    type: QueryTypes.SELECT
                });

                if (dharmaResult.length === 0) {
                    throw new Error('존재하지 않는 법문입니다');
                }

                // 트랜잭션 시작
                transaction = await sequelize.transaction();

                // 법문 수정
                await sequelize.query(
                    `UPDATE t_dharmas 
                     SET title = :title, date = :date, link_url = :linkUrl, owner_id = :memId, updated_at = CURRENT_TIMESTAMP
                     WHERE id = :id`,
                    {
                        replacements: { id, title, date, linkUrl, memId },
                        type: QueryTypes.UPDATE,
                        transaction
                    }
                );

                // 수정된 법문 정보 조회
                const query = `
                    SELECT 
                        id, 
                        title, 
                        DATE_FORMAT(date, '%Y.%m.%d') as date,
                        link_url,
                        DATE_FORMAT(created_at, '%Y.%m.%d') as created_at
                    FROM 
                        t_dharmas
                    WHERE 
                        id = :id
                `;

                const results = await sequelize.query(query, {
                    replacements: { id },
                    type: QueryTypes.SELECT,
                    transaction
                });

                await transaction.commit();

                return results[0];
            } catch (error) {
                // 오류 발생 시 롤백
                if (transaction) await transaction.rollback();
                console.error('법문 수정 에러:', error);
                throw new Error('법문을 수정하는 중 오류가 발생했습니다');
            }
        },

        // 법문 삭제
        async deleteDharma(_, { id }) {
            let transaction: Transaction | null = null;

            try {
                // 법문 존재 확인
                const dharmaCheckQuery = `
                    SELECT id FROM t_dharmas WHERE id = :id
                `;

                const dharmaResult = await sequelize.query(dharmaCheckQuery, {
                    replacements: { id },
                    type: QueryTypes.SELECT
                });

                if (dharmaResult.length === 0) {
                    throw new Error('존재하지 않는 법문입니다');
                }

                // 트랜잭션 시작
                transaction = await sequelize.transaction();

                // 법문 삭제
                await sequelize.query(
                    `DELETE FROM t_dharmas WHERE id = :id`,
                    {
                        replacements: { id },
                        type: QueryTypes.DELETE,
                        transaction
                    }
                );

                await transaction.commit();

                return { success: true };
            } catch (error) {
                // 오류 발생 시 롤백
                if (transaction) await transaction.rollback();
                console.error('법문 삭제 에러:', error);
                throw new Error('법문을 삭제하는 중 오류가 발생했습니다');
            }
        },

        // 전체 마음나누기 리셋
        async resetAllMindShares(_, { memId }) {
            let transaction: Transaction | null = null;

            try {
                // 사용자의 마음나누기 존재 확인
                const checkQuery = `
                    SELECT COUNT(*) as count FROM t_dharma_mind_shares 
                    WHERE mem_id = :memId AND is_deleted = 0
                `;

                const checkResult = await sequelize.query(checkQuery, {
                    replacements: { memId },
                    type: QueryTypes.SELECT
                });

                if ((checkResult[0] as any).count === 0) {
                    return { success: true, message: "삭제할 마음나누기가 없습니다." };
                }

                // 트랜잭션 시작
                transaction = await sequelize.transaction();

                // 사용자의 모든 마음나누기 소프트 삭제
                await sequelize.query(
                    `UPDATE t_dharma_mind_shares 
                     SET is_deleted = 1 
                     WHERE mem_id = :memId AND is_deleted = 0`,
                    {
                        replacements: { memId },
                        type: QueryTypes.UPDATE,
                        transaction
                    }
                );

                await transaction.commit();

                return {
                    success: true,
                    message: `${(checkResult[0] as any).count}개의 마음나누기가 삭제되었습니다.`
                };
            } catch (error) {
                // 오류 발생 시 롤백
                if (transaction) await transaction.rollback();
                console.error('전체 마음나누기 리셋 에러:', error);
                throw new Error('마음나누기를 리셋하는 중 오류가 발생했습니다');
            }
        },

        // 명상 등록
        async insertMeditation(_, { title, videoUrl, date, isCurrent }) {
            let transaction: Transaction | null = null;

            try {
                transaction = await sequelize.transaction();

                await sequelize.query(
                    `INSERT INTO t_meditations
                    (title, video_url, date, is_current, created_at)
                 VALUES
                    (:title, :videoUrl, :date, :isCurrent, CURRENT_TIMESTAMP)`,
                    {
                        replacements: { title, videoUrl, date, isCurrent },
                        type: QueryTypes.INSERT,
                        transaction
                    }
                );
                
                // 방금 삽입한 레코드의 ID 조회
                const lastInsertIdQuery = `
                    SELECT LAST_INSERT_ID() as id
                `;
                
                const idResult = await sequelize.query(lastInsertIdQuery, {
                    type: QueryTypes.SELECT,
                    transaction
                });
                
                const id = (idResult[0] as any).id;

                await transaction.commit();

                return {
                    id,
                    title,
                    video_url: videoUrl,
                    date: new Date(date).toISOString().split('T')[0].replace(/-/g, '.'),
                    is_current: isCurrent,
                    created_at: new Date().toISOString().split('T')[0].replace(/-/g, '.')
                };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('명상 등록 에러:', error);
                throw new Error('명상을 등록하는 중 오류가 발생했습니다');
            }
        },

        // 명상 수정
        async updateMeditation(_, { id, title, videoUrl, date, isCurrent }) {
            let transaction: Transaction | null = null;

            try {
                transaction = await sequelize.transaction();

                await sequelize.query(
                    `UPDATE t_meditations
                 SET title = :title, video_url = :videoUrl, date = :date, is_current = :isCurrent
                 WHERE id = :id`,
                    {
                        replacements: { id, title, videoUrl, date, isCurrent },
                        type: QueryTypes.UPDATE,
                        transaction
                    }
                );

                const query = `
                SELECT
                    id,
                    title,
                    video_url,
                    DATE_FORMAT(date, '%Y.%m.%d') as date,
                    is_current,
                    DATE_FORMAT(created_at, '%Y.%m.%d') as created_at
                FROM
                    t_meditations
                WHERE
                    id = :id
            `;

                const results = await sequelize.query(query, {
                    replacements: { id },
                    type: QueryTypes.SELECT,
                    transaction
                });

                await transaction.commit();

                return results[0];
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('명상 수정 에러:', error);
                throw new Error('명상을 수정하는 중 오류가 발생했습니다');
            }
        },

        // 명상 삭제
        async deleteMeditation(_, { id }) {
            let transaction: Transaction | null = null;

            try {
                transaction = await sequelize.transaction();

                await sequelize.query(
                    `DELETE FROM t_meditations WHERE id = :id`,
                    {
                        replacements: { id },
                        type: QueryTypes.DELETE,
                        transaction
                    }
                );

                await transaction.commit();

                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('명상 삭제 에러:', error);
                throw new Error('명상을 삭제하는 중 오류가 발생했습니다');
            }
        },

        // 나누기방 등록
        async insertMeditationRoom(_, { title, time, channelType, language, linkUrl, ownerId }) {
            let transaction: Transaction | null = null;

            try {
                transaction = await sequelize.transaction();

                await sequelize.query(
                    `INSERT INTO t_meditation_rooms
                    (title, time, channel_type, language, link_url, is_active, created_at, owner_id)
                 VALUES
                    (:title, :time, :channelType, :language, :linkUrl, true, CURRENT_TIMESTAMP, :ownerId)`,
                    {
                        replacements: { title, time, channelType, language, linkUrl, ownerId },
                        type: QueryTypes.INSERT,
                        transaction
                    }
                );
                
                // 방금 삽입한 레코드의 ID 조회
                const lastInsertIdQuery = `
                    SELECT LAST_INSERT_ID() as id
                `;
                
                const idResult = await sequelize.query(lastInsertIdQuery, {
                    type: QueryTypes.SELECT,
                    transaction
                });
                
                const id = (idResult[0] as any).id;

                await transaction.commit();

                return {
                    id,
                    title,
                    time,
                    channel_type: channelType,
                    language,
                    link_url: linkUrl,
                    is_active: true,
                    created_at: new Date().toISOString().split('T')[0].replace(/-/g, '.'),
                    owner_id: ownerId
                };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('나누기방 등록 에러:', error);
                throw new Error('나누기방을 등록하는 중 오류가 발생했습니다');
            }
        },

        // 나누기방 수정
        async updateMeditationRoom(_, { id, title, time, channelType, language, linkUrl, isActive }) {
            let transaction: Transaction | null = null;

            try {
                transaction = await sequelize.transaction();

                await sequelize.query(
                    `UPDATE t_meditation_rooms
                 SET title = :title, time = :time, channel_type = :channelType, language = :language, link_url = :linkUrl, is_active = :isActive
                 WHERE id = :id`,
                    {
                        replacements: { id, title, time, channelType, language, linkUrl, isActive },
                        type: QueryTypes.UPDATE,
                        transaction
                    }
                );

                const query = `
                SELECT
                    id,
                    title,
                    time,
                    channel_type,
                    language,
                    link_url,
                    is_active,
                    DATE_FORMAT(created_at, '%Y.%m.%d') as created_at,
                    owner_id
                FROM
                    t_meditation_rooms
                WHERE
                    id = :id
            `;

                const results = await sequelize.query(query, {
                    replacements: { id },
                    type: QueryTypes.SELECT,
                    transaction
                });

                await transaction.commit();

                return results[0];
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('나누기방 수정 에러:', error);
                throw new Error('나누기방을 수정하는 중 오류가 발생했습니다');
            }
        },

        // 나누기방 삭제
        async deleteMeditationRoom(_, { id }) {
            let transaction: Transaction | null = null;

            try {
                transaction = await sequelize.transaction();

                await sequelize.query(
                    `DELETE FROM t_meditation_rooms WHERE id = :id`,
                    {
                        replacements: { id },
                        type: QueryTypes.DELETE,
                        transaction
                    }
                );

                await transaction.commit();

                return { success: true };
            } catch (error) {
                if (transaction) await transaction.rollback();
                console.error('나누기방 삭제 에러:', error);
                throw new Error('나누기방을 삭제하는 중 오류가 발생했습니다');
            }
        }
    }
};

export default dharmaMeetResolvers;
