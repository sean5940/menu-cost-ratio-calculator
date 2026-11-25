<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: todo
epic-key: menu-cost-ratio-calculator-i2
task-id: TASK-0m
deps: [TASK-0a, TASK-0c, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/menu-cost-ratio-calculator-i2/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

진입 웨이브(TASK-0a·0c·0d)가 모두 에픽 루트에 머지된 뒤에만 구현 task 가 ready 가 되게 한다. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다.

- 연결되는 brief 능력 (Capability): 진입 웨이브에서 구현 웨이브로 넘어가는 문.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: _N/A_

## 2. 범위

- 영향 모듈·디렉토리 (추정): _N/A_
- 명시적 제외 (non-goals): 코드 변경 없음.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): _N/A_

## 3. 의존성

- 선행 task: TASK-0a, TASK-0c, TASK-0d.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: TASK-0a·TASK-0c·TASK-0d 의 PR 이 모두 `epic/menu-cost-ratio-calculator-i2` 에 머지됐다(L0 머지 기록).
- [ ] V2: 머지 뒤 에픽 루트에서 `ultra.config.json` 의 `gates` 명령이 모두 종료 코드 0 이다.

## N. Notes

_N/A_
