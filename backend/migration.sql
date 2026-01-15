BEGIN;

CREATE TABLE alembic_version (
    version_num VARCHAR(32) NOT NULL, 
    CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num)
);

-- Running upgrade  -> 1ad8983273e5

CREATE TABLE robots (
    id VARCHAR(20) NOT NULL, 
    name VARCHAR(50) NOT NULL, 
    section_id INTEGER NOT NULL, 
    rail_type VARCHAR(20) NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(), 
    PRIMARY KEY (id)
);

COMMENT ON COLUMN robots.id IS '로봇 ID (예: ROBOT-001)';

COMMENT ON COLUMN robots.name IS '로봇 이름 (예: 1호기)';

COMMENT ON COLUMN robots.section_id IS '담당 구간 (1 or 2)';

COMMENT ON COLUMN robots.rail_type IS '레일 형태 (직선형/ㄷ자형)';

COMMENT ON COLUMN robots.created_at IS '생성 시간';

CREATE TABLE alarms (
    id BIGSERIAL NOT NULL, 
    robot_id VARCHAR(20) NOT NULL, 
    alarm_type VARCHAR(50) NOT NULL, 
    severity VARCHAR(20) NOT NULL, 
    section_id INTEGER, 
    position FLOAT, 
    description TEXT, 
    alarm_metadata JSONB, 
    is_confirmed BOOLEAN NOT NULL, 
    confirmed_at TIMESTAMP WITH TIME ZONE, 
    confirmed_by VARCHAR(100), 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(robot_id) REFERENCES robots (id)
);

COMMENT ON TABLE alarms IS 'AI 알람 이력';

COMMENT ON COLUMN alarms.id IS '자동증가 ID';

COMMENT ON COLUMN alarms.robot_id IS '로봇 ID';

COMMENT ON COLUMN alarms.alarm_type IS '알람 타입 (안전모/화재/LED)';

COMMENT ON COLUMN alarms.severity IS '심각도 (경고/심각)';

COMMENT ON COLUMN alarms.section_id IS '발생 구간';

COMMENT ON COLUMN alarms.position IS '발생 위치 (미터)';

COMMENT ON COLUMN alarms.description IS '알람 설명';

COMMENT ON COLUMN alarms.alarm_metadata IS '추가 정보 (JSON)';

COMMENT ON COLUMN alarms.is_confirmed IS '확인 여부';

COMMENT ON COLUMN alarms.confirmed_at IS '확인 시간';

COMMENT ON COLUMN alarms.confirmed_by IS '확인자';

COMMENT ON COLUMN alarms.created_at IS '생성 시간';

CREATE INDEX ix_alarm_robot_time ON alarms (robot_id, created_at);

CREATE INDEX ix_alarm_unconfirmed ON alarms (is_confirmed, created_at) WHERE is_confirmed = false;

CREATE TABLE control_logs (
    id BIGSERIAL NOT NULL, 
    robot_id VARCHAR(20) NOT NULL, 
    command VARCHAR(20) NOT NULL, 
    command_value JSONB, 
    status VARCHAR(20) NOT NULL, 
    response JSONB, 
    executed_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(robot_id) REFERENCES robots (id)
);

COMMENT ON TABLE control_logs IS '제어 명령 이력';

COMMENT ON COLUMN control_logs.id IS '자동증가 ID';

COMMENT ON COLUMN control_logs.robot_id IS '로봇 ID';

COMMENT ON COLUMN control_logs.command IS '명령어 (forward/backward/stop/goto)';

COMMENT ON COLUMN control_logs.command_value IS '명령 파라미터 (JSON)';

COMMENT ON COLUMN control_logs.status IS '실행 상태 (success/failed/timeout)';

COMMENT ON COLUMN control_logs.response IS '로봇 응답 (JSON)';

COMMENT ON COLUMN control_logs.executed_at IS '실행 시간';

CREATE INDEX ix_control_robot_time ON control_logs (robot_id, executed_at);

CREATE TABLE robot_status (
    id BIGSERIAL NOT NULL, 
    robot_id VARCHAR(20) NOT NULL, 
    status VARCHAR(20) NOT NULL, 
    battery_level INTEGER, 
    current_position FLOAT, 
    error_code INTEGER, 
    at_charging_station BOOLEAN, 
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(robot_id) REFERENCES robots (id)
);

COMMENT ON TABLE robot_status IS '로봇 상태 이력';

COMMENT ON COLUMN robot_status.id IS '자동증가 ID';

COMMENT ON COLUMN robot_status.robot_id IS '로봇 ID';

COMMENT ON COLUMN robot_status.status IS '로봇 상태 (충전중/이동중/대기/정지)';

COMMENT ON COLUMN robot_status.battery_level IS '배터리 잔량 (0-100)';

COMMENT ON COLUMN robot_status.current_position IS '현재 위치 (미터)';

COMMENT ON COLUMN robot_status.error_code IS '에러 코드 (0: 정상, 101-105, 201-202)';

COMMENT ON COLUMN robot_status.at_charging_station IS '충전소 여부';

COMMENT ON COLUMN robot_status.timestamp IS '기록 시간';

CREATE INDEX ix_status_robot_time ON robot_status (robot_id, timestamp);

CREATE TABLE sensor_data (
    id BIGSERIAL NOT NULL, 
    robot_id VARCHAR(20) NOT NULL, 
    h2s FLOAT, 
    co FLOAT, 
    o2 FLOAT, 
    co2 FLOAT, 
    temperature FLOAT, 
    humidity FLOAT, 
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(robot_id) REFERENCES robots (id)
);

COMMENT ON TABLE sensor_data IS '센서 측정 데이터 (시계열)';

COMMENT ON COLUMN sensor_data.id IS '자동증가 ID';

COMMENT ON COLUMN sensor_data.robot_id IS '로봇 ID';

COMMENT ON COLUMN sensor_data.h2s IS '황화수소 농도 (ppm)';

COMMENT ON COLUMN sensor_data.co IS '일산화탄소 농도 (ppm)';

COMMENT ON COLUMN sensor_data.o2 IS '산소 농도 (%)';

COMMENT ON COLUMN sensor_data.co2 IS '이산화탄소 농도 (%)';

COMMENT ON COLUMN sensor_data.temperature IS '온도 (°C)';

COMMENT ON COLUMN sensor_data.humidity IS '습도 (%)';

COMMENT ON COLUMN sensor_data.timestamp IS '측정 시간';

CREATE INDEX ix_sensor_robot_time ON sensor_data (robot_id, timestamp);

INSERT INTO alembic_version (version_num) VALUES ('1ad8983273e5') RETURNING alembic_version.version_num;

COMMIT;

