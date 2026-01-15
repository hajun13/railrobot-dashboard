-- PostgreSQL 초기 설정
-- 이 파일은 컨테이너 첫 실행 시 자동으로 실행됩니다

-- Extension 설치
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Timezone 설정
SET timezone = 'Asia/Seoul';

-- 사용자 확인 및 생성 (이미 존재하면 무시)
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_user WHERE usename = 'railrobot') THEN
        CREATE USER railrobot WITH PASSWORD 'railrobot123' SUPERUSER;
    END IF;
END
$$;

-- 데이터베이스 확인 및 생성 (이미 존재하면 무시)
SELECT 'CREATE DATABASE railrobot_db OWNER railrobot'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'railrobot_db')\gexec

-- 접속 확인
SELECT 'Database initialized successfully!' AS status;
