# CI/CD Pipeline Protocol for Fullstack Systems (FE & BE)

Quy chuẩn bắt buộc khi thiết kế và triển khai hệ thống CI/CD (GitLab CI/CD, GitHub Actions, Bitbucket Pipelines...) cho các dự án bao gồm cả **Frontend (FE)** và **Backend (BE)**.

---

## 1. Cấu Trúc Stage & Luồng Thực Thi (Pipeline Stages)

Hệ thống có cả FE và BE **BẮT BUỘC** định nghĩa rõ 3 giai đoạn kiểm tra, đóng gói và triển khai riêng biệt cho từng phân hệ:

- **Luồng Frontend (FE)**:
  1. `type-check` (`fe-type-check`): Kiểm tra kiểu dữ liệu tĩnh (`tsc --noEmit` / `vue-tsc` / `lint`).
  2. `fe-build`: Đóng gói mã nguồn Frontend (`npm run build` / `pnpm build` / Docker build FE).
  3. `fe-deploy`: Triển khai bản build Frontend lên môi trường đích.
- **Luồng Backend (BE)**:
  1. `type-check` (`be-type-check`): Kiểm tra kiểu dữ liệu tĩnh / biên dịch thử (`tsc --noEmit` / `go vet` / `cargo check` / `dotnet build --no-Incremental`).
  2. `be-build`: Đóng gói mã nguồn Backend (Build binary / bundle / Docker image BE).
  3. `be-deploy`: Triển khai bản build Backend lên môi trường đích.

```mermaid
flowchart LR
    subgraph FE_Pipeline ["Luồng Frontend (Chỉ chạy khi sửa FE)"]
        FE1["fe-type-check"] --> FE2["fe-build"] --> FE3["fe-deploy"]
    end
    subgraph BE_Pipeline ["Luồng Backend (Chỉ chạy khi sửa BE)"]
        BE1["be-type-check"] --> BE2["be-build"] --> BE3["be-deploy"]
    end
```

---

## 2. Tự Động Hủy Pipeline Cũ Khi Có Pipeline Mới (Auto-Cancel Redundant Pipelines)

Để tiết kiệm tài nguyên runner và thời gian chờ deploy:
- **Nếu một pipeline đang chạy/build dở mà có commit/pipeline mới trên cùng nhánh**, hệ thống **BẮT BUỘC** tự động hủy (cancel) pipeline cũ và ưu tiên chạy pipeline mới nhất.
- **Cấu hình bắt buộc theo nền tảng**:
  - **GitLab CI (`.gitlab-ci.yml`)**:
    - Khai báo `workflow: auto_cancel: on_new_commit: interruptible`.
    - Đặt `default: interruptible: true` cho toàn bộ các job (`type-check`, `build`, `deploy` hoặc tối thiểu cho các bước trước khi hoàn tất cắt kết nối).
  - **GitHub Actions (`.github/workflows/*.yml`)**:
    - Khai báo `concurrency`:
      ```yaml
      concurrency:
        group: ${{ github.workflow }}-${{ github.ref }}
        cancel-in-progress: true
      ```

---

## 3. Thực Thi Có Chọn Lọc Theo Phạm Vi Thay Đổi (Path-Based Selective Execution)

1. **Chỉ đụng Frontend (`fe/`, `frontend/`, `web/`, `client/`...)**:
   - Chỉ kích hoạt các job của luồng FE (`fe-type-check` -> `fe-build` -> `fe-deploy`).
   - Bỏ qua hoàn toàn các job của BE.
2. **Chỉ đụng Backend (`be/`, `backend/`, `api/`, `server/`...)**:
   - Chỉ kích hoạt các job của luồng BE (`be-type-check` -> `be-build` -> `be-deploy`).
   - Bỏ qua hoàn toàn các job của FE.
3. **Đụng cả FE và BE (hoặc thư mục dùng chung `shared/`, `packages/`, file cấu hình CI/CD)**:
   - Kích hoạt đồng thời cả 2 luồng FE và BE.

---

## 4. Bỏ Qua Build & Deploy Khi Chỉ Sửa Tài Liệu (Skip Non-Code / Docs-Only Commits)

- Nếu commit **KHÔNG** sửa bất kỳ file nào liên quan đến mã nguồn hay cấu hình cần build lại — chẳng hạn chỉ sửa các file tài liệu, ghi chú, lịch sử trò chuyện hoặc hướng dẫn Agent (`docs/**`, `histories/**`, `*.md`, `.agents/**`, `.cursor/**`, `.cursorrules`, `AGENTS.md`, `CLAUDE.md`):
  - **TUYỆT ĐỐI KHÔNG** chạy bất kỳ job build hay deploy lại source code nào.
  - Thực hiện bằng cách chỉ kích hoạt job khi có thay đổi thực tế nằm trong thư mục code (`frontend/**/*`, `backend/**/*`, cấu hình build) và loại trừ các tệp `.md` / `docs/**` / `histories/**`.

---

## 5. Mẫu Cấu Hình Chuẩn (Reference Templates)

### 5.1. Mẫu GitLab CI/CD (`.gitlab-ci.yml`)

```yaml
workflow:
  auto_cancel:
    on_new_commit: interruptible
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH

default:
  interruptible: true

stages:
  - type-check
  - fe-build
  - fe-deploy
  - be-build
  - be-deploy

.fe_changes: &fe_changes
  rules:
    - changes:
        - frontend/**/*
        - fe/**/*
        - shared/**/*
        - .gitlab-ci.yml

.be_changes: &be_changes
  rules:
    - changes:
        - backend/**/*
        - be/**/*
        - shared/**/*
        - .gitlab-ci.yml

# ================= FRONTEND PIPELINE =================
fe-type-check:
  stage: type-check
  <<: *fe_changes
  script:
    - cd frontend && npm ci && npm run type-check

fe-build:
  stage: fe-build
  needs: ["fe-type-check"]
  <<: *fe_changes
  script:
    - cd frontend && npm run build

fe-deploy:
  stage: fe-deploy
  needs: ["fe-build"]
  <<: *fe_changes
  script:
    - echo "Deploying Frontend..."

# ================= BACKEND PIPELINE ==================
be-type-check:
  stage: type-check
  <<: *be_changes
  script:
    - cd backend && npm ci && npm run type-check

be-build:
  stage: be-build
  needs: ["be-type-check"]
  <<: *be_changes
  script:
    - cd backend && npm run build

be-deploy:
  stage: be-deploy
  needs: ["be-build"]
  <<: *be_changes
  script:
    - echo "Deploying Backend..."
```

### 5.2. Mẫu GitHub Actions (`.github/workflows/ci-cd.yml`)

```yaml
name: Fullstack CI/CD

on:
  push:
    branches: [main, develop]
    paths-ignore:
      - "docs/**"
      - "histories/**"
      - "**.md"
      - ".agents/**"
      - ".cursor/**"
      - ".cursorrules"
  pull_request:
    branches: [main, develop]
    paths-ignore:
      - "docs/**"
      - "histories/**"
      - "**.md"
      - ".agents/**"
      - ".cursor/**"
      - ".cursorrules"

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  changes:
    runs-on: ubuntu-latest
    outputs:
      fe: ${{ steps.filter.outputs.fe }}
      be: ${{ steps.filter.outputs.be }}
    steps:
      - uses: actions/checkout@v4
      - uses: dorny/paths-filter@v3
        id: filter
        with:
          filters: |
            fe:
              - 'frontend/**'
              - 'fe/**'
              - 'shared/**'
            be:
              - 'backend/**'
              - 'be/**'
              - 'shared/**'

  fe-type-check:
    needs: changes
    if: ${{ needs.changes.outputs.fe == 'true' }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: cd frontend && npm ci && npm run type-check

  fe-build:
    needs: fe-type-check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: cd frontend && npm ci && npm run build

  fe-deploy:
    needs: fe-build
    runs-on: ubuntu-latest
    steps:
      - run: echo "Deploying Frontend..."

  be-type-check:
    needs: changes
    if: ${{ needs.changes.outputs.be == 'true' }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: cd backend && npm ci && npm run type-check

  be-build:
    needs: be-type-check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: cd backend && npm ci && npm run build

  be-deploy:
    needs: be-build
    runs-on: ubuntu-latest
    steps:
      - run: echo "Deploying Backend..."
```
