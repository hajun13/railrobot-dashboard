-- PostgreSQL 초기 설정
-- 이 파일은 컨테이너 첫 실행 시 자동으로 실행됩니다

-- Extension 설치
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Timezone 설정
SET timezone = 'Asia/Seoul';

-- 접속 확인
SELECT 'Database initialized successfully!' AS status;
