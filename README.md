# sb-kit

CLI cài đặt bộ agent skills được đóng gói sẵn vào project hiện tại. Skills luôn được cài vào `.agents/skills`; bạn có thể chọn cài thêm cho Claude Code vào `.claude/skills`. Chế độ mặc định giữ nguyên skill đã tồn tại; **Replace selected** chỉ thay những skill được chọn. Core kit gồm `$sk-excute` cho workflow ngắn dành cho task nhỏ: hiểu yêu cầu, đọc code liên quan, duyệt spec, duyệt todo, triển khai, rồi review và chạy build/test khi được phép. Ba role vẫn được đóng gói, nhưng workflow này không gọi chúng trừ khi bạn yêu cầu rõ role đó. `$sk-create-skill` là công cụ nội bộ trong checkout để tạo/cải thiện skill SaboKit, không thuộc npm package hoặc installer.

## Prerequisites

- Node.js 20.12.0 trở lên với npm/npx. Project tạo bằng `create next-hono` cần Node.js 22.12.0 trở lên vì dùng Hono 5.
- Một project đích có quyền tạo thư mục `.agents` (và `.claude` nếu chọn cài cho Claude Code).

## Installation

Chạy lệnh trong thư mục project cần sử dụng skills:

```bash
npx sb-kit install
```

Sau khi chạy lệnh, CLI hiển thị trực tiếp toàn bộ skill có thể cài trong một danh sách checkbox. Chọn một hoặc nhiều skill rồi tiếp tục.

CLI bắt buộc chọn ít nhất một skill. Khi chọn `$sk-excute`, installer tự thêm đủ ba role skills `sk-excute-explorer`, `sk-excute-researcher`, và `sk-excute-implementer` vào selection. Workflow ngắn không gọi ba role này trừ khi bạn yêu cầu rõ. Bản đã có được giữ nguyên trong **Install missing only**; các role được chọn vẫn được mirror nếu bạn chọn cài cho Claude Code. Required companions còn thiếu được đề nghị riêng; chỉ thêm sau khi bạn xác nhận **Yes** (mặc định **No**). Decline giữ selection và cảnh báo chức năng thiếu; cancel dừng trước copy. Sau selection, chọn cách xử lý skill đã tồn tại:

1. **Install missing only** — mặc định; giữ folder skill hiện có và báo `Skipped`.
2. **Replace selected** — chỉ thay đúng các skill đã checkbox, báo `Replaced`; skill không chọn không bị ảnh hưởng.

Cancel ở picker hoặc conflict mode sẽ dừng trước khi tạo/copy skill folder. Cuối cùng dùng phím mũi tên và Enter để chọn có mirror cùng selection và conflict mode sang Claude Code không. **No** là lựa chọn mặc định.

## Claude Code plugin

sb-kit cũng là một Claude Code plugin và tự làm marketplace của chính nó. Trong Claude Code (2.1.275 trở lên) cài bằng một lệnh:

```
/plugin install sb-kit --marketplace congthien2003/sb-kit
```

Hoặc theo hai bước trên các bản Claude Code cũ hơn:

```
/plugin marketplace add congthien2003/sb-kit
/plugin install sb-kit@sb-kit
```

Plugin cung cấp **toàn bộ** skill trong `.agents/skills/`, kể cả các skill CLI không hiển thị trong picker (như `sk-release`, `sk-create-skill`, `skill-creator`, `herdr` và các skill bên thứ ba). Skill được gọi theo namespace của plugin, ví dụ `sb-kit:sk-excute`. CLI `npx sb-kit` vẫn hoạt động như cũ và không phụ thuộc vào plugin.

Manifest nằm ở `.claude-plugin/plugin.json` (version luôn khớp `package.json`) và `.claude-plugin/marketplace.json`.

## Pi config profiles (optional)

Repository này cũng có Pi package độc lập để lưu/export/import persisted Pi settings và inventory extensions an toàn:

```bash
pi install ./pi-config-profiles
```

Xem [pi-config-profiles/README.md](pi-config-profiles/README.md) để biết lệnh `/pi-profile`, merge/backup và phạm vi secret-safe. Package này không thay đổi luồng `sb-kit install`.

## Create Next + Hono workspace

Khởi tạo một pnpm workspace mới gồm Next.js App Router client, Node.js Hono server, root scripts, Prettier và bộ sb-kit core skills:

```bash
npx sb-kit create next-hono my-app
```

Thêm `--claude` để mirror cùng bộ core skills vào `.claude/skills`:

```bash
npx sb-kit create next-hono my-app --claude
```

CLI chỉ tạo base project có thể mở bằng coding agent. PostgreSQL, Drizzle, auth, same-origin proxy, module conventions và R2 tùy chọn được `$sk-start-next-hono` cấu hình ở bước sau, sau khi agent inspect source và bạn approve plan. CLI vẫn bootstrap Hono trên Node.js; skill giữ Node.js mặc định hoặc chuyển server hiện có sang Cloudflare Workers khi bạn chọn và duyệt kế hoạch. Chọn Workers cho backend không bắt buộc đổi nơi deploy Next.js. Bootstrap cũng cài trọn bộ role contracts của `$sk-excute`. Bước setup này chỉ cần bạn duyệt một plan; `$sk-excute` dành cho các thay đổi sau đó và không gọi các role trừ khi bạn yêu cầu rõ.

Để chọn backend Workers, thêm yêu cầu này khi gọi skill:

```text
Use $sk-start-next-hono to set up this existing workspace with a Cloudflare Workers Hono backend. Keep the current Next.js deployment. Present the in-place conversion plan and wait for approval before editing. Do not run verification or deploy commands.
```

Nhánh Workers dùng Wrangler, typed bindings/secrets và PostgreSQL/Drizzle với Hyperdrive cùng driver tương thích theo tài liệu chính thức; không tự đổi PostgreSQL thành D1. R2 chỉ thêm khi được yêu cầu, ưu tiên native binding trên Workers. Agent cần xác nhận resource IDs, môi trường và quyền thực thi; deploy hoặc tạo tài nguyên cloud không được tự động thực hiện.

Khi chọn auth/proxy, skill hướng dẫn kiểm tra Origin trước khi đọc cookie, chuyển cookie thành bearer token qua transport đầy đủ, xác thực response envelope cùng HTTP status và mount Hono auth guard. Hướng dẫn cũng bao gồm cleanup kết nối database theo request và lựa chọn dependency theo bằng chứng security advisory. Đây là yêu cầu triển khai/review; không thay thế test runtime, kiểm tra bảo mật hoặc xác nhận deployment.

Sau khi scaffold thành công, CLI in prompt sẵn để gửi cho agent:

```text
Use $sk-start-next-hono to finish setting up this existing pnpm workspace.

Inspect the generated Next.js client, Hono server, root workspace files,
AGENTS.md, and Git state first. Preserve the generated applications and
existing files.

Configure the project following the skill conventions:
- PostgreSQL with Drizzle migrations on the server;
- authentication with admin/user boundaries by default;
- same-origin /api/backend/* proxy for protected client requests;
- shared environment, API error, response, logging, and database utilities;
- client and server module boundaries documented by the skill;
- Cloudflare R2 only if I explicitly request it.

Before modifying files, present a concise file-scoped plan and wait for my
approval. Follow the repository AGENTS.md. Do not commit code. Do not run
build, test, lint, or verification commands unless I explicitly allow them.

This setup needs only the one plan approval above. After implementation,
review the diff. If I have not allowed build, test, or verification commands,
report those checks as Not run and give me the commands.

Do not start sk-excute for this setup. It is installed for later changes to
this project, where I approve a spec and then a plan before edits.
Do not dispatch scout, researcher, or worker roles unless I explicitly request one.
```

## Usage

Hiển thị hướng dẫn:

```bash
npx sb-kit --help
```

Help giải thích rõ **Install missing only** cài skill còn thiếu và giữ nguyên bản hiện có; **Replace selected** chỉ thay các skill hiện có đã chọn, không tác động skill chưa chọn. Nội dung trợ giúp này không thay đổi hành vi installer.

Luồng cài đặt:

1. CLI đọc danh sách thư mục skill trong `.agents/skills` của package.
2. CLI mở trực tiếp danh sách đầy đủ skill; bạn chọn một hoặc nhiều skill.
3. Bạn chọn **Install missing only** hoặc **Replace selected**; mode này chỉ tác động những skill đã chọn.
4. CLI cài selection vào `.agents/skills`, rồi bạn chọn **No** hoặc **Yes** ở prompt Claude Code. Khi chọn **Yes**, CLI áp dụng cùng selection và conflict mode từ source `.agents/skills` sang `.claude/skills`.

`$sk-excute` là workflow ngắn cho một thay đổi có phạm vi rõ: đọc code liên quan, viết spec, chờ bạn duyệt, lập todo, chờ bạn duyệt, triển khai inline, rồi review diff và chạy các check có sẵn của project. Nếu project hoặc bạn cấm lệnh, agent ghi `Not run` và đưa lệnh, không coi source review là test đã pass. Installer vẫn tự kèm ba role, nhưng workflow không gọi chúng trừ khi bạn yêu cầu rõ role đó.

Ví dụ cấu trúc sau khi dùng lựa chọn mặc định **No**:

```text
your-project/
├── .agents/
│   └── skills/
│       ├── sk-excute/
│       └── sk-visualizer/
```

Chọn **Yes** sẽ tạo thêm `.claude/skills` với cùng các skill đã chọn.

## Skill catalog

Catalog chính thức có **16 skills**, gồm **12 core** và **4 supporting**. Các supporting skills chỉ được cài khi bạn chọn, không tự cài trong `create next-hono`.

Từ **v3.0.0**, `herdr-orchestra` không còn được đóng gói hoặc hiển thị trong picker. Installer không xóa bản đã cài trong project; bạn có thể giữ bản hiện có nếu vẫn cần workflow này.

### SaboKit core

| Skill | Mục đích |
| --- | --- |
| `sk-excute` | Workflow ngắn cho một thay đổi có phạm vi rõ: đọc code liên quan, duyệt spec, duyệt todo, triển khai, rồi review và chạy check nếu không bị cấm. Thay đổi khó hoàn tác, hoặc ảnh hưởng tới quyền truy cập, dữ liệu hay tiền, có thêm mục rủi ro trong spec; task quá rộng thì đề xuất cách tách. Không tự commit và không gọi role trừ khi bạn yêu cầu rõ. |
| `sk-excute-explorer` | Contract scout read-only khi bạn yêu cầu rõ role này. Workflow ngắn của `$sk-excute` không tự dispatch. |
| `sk-excute-researcher` | Contract researcher cho câu hỏi public external khi bạn yêu cầu rõ role này. Workflow ngắn không tự dispatch. |
| `sk-excute-implementer` | Contract worker cho nhóm task đã duyệt khi bạn yêu cầu rõ role này. Workflow ngắn không tự dispatch và không tự commit. |
| `sk-visualizer` | Biến prompt, spec, đề xuất, báo cáo, plan hoặc tài liệu kỹ thuật thành một trang HTML đọc tuần tự từ trên xuống. Dùng chung một khung, mỗi loại có bộ mục dẫn đường; bám sát tài liệu nguồn, chỉ tra cứu internet có giới hạn khi cần bổ sung hoặc khi tài liệu kỹ thuật chỉ có chủ đề. |
| `sk-doc` | Sinh một Markdown document từ codebase, gồm README, API docs, changelog hoặc usage guide. |
| `sk-explain` | Giải thích source code, flow, state transition và các nhánh xử lý dựa trên file references. |
| `sk-create-slide` | Tạo HTML presentation từ ý tưởng hoặc chuyển đổi PPT/PPTX. |
| `sk-start-next-hono` | Hoàn thiện workspace Next.js + Hono đã bootstrap: Node.js mặc định hoặc Cloudflare Workers tùy chọn, với PostgreSQL/Drizzle, auth, proxy và convention modular monolith. |
| `sk-verify-code-ui-only` | Audit UI-only read-only theo chuẩn repo về component reuse, typography và spacing; báo evidence locations, có thể dùng native sub-agents nếu host hỗ trợ và cho phép. |
| `sk-review-diff` | Review diff được chọn, findings có severity/location/evidence; phân biệt regression với pre-existing issues, không tự patch/verify. |
| `sk-idea-to-docs` | Biến ý tưởng thành bộ docs nền tảng `docs/overview.md`, `docs/spec.md`, `docs/implementation-plan.md`: hỏi từng câu, phân biệt xác nhận/đề xuất/giả định/điểm mở, lấy phản hồi trước khi lập plan; dừng ở docs, không triển khai hay commit. |

`sk-create-skill` và `skill-creator` chỉ được giữ trong checkout của repository để phục vụ tác vụ nội bộ; chúng không thuộc catalog, picker hay npm package của sb-kit. Không dùng `sb-kit install` để phân phối hoặc cài hai skill này.

`$sk-excute` nhận yêu cầu ban đầu, không cần spec/plan có sẵn. Agent nhắc lại việc cần làm, đọc phần code liên quan, xem thay đổi đang có trong working tree, viết spec ngắn với acceptance ID, rồi dừng để bạn duyệt. Sau đó lập todo theo file hoặc symbol và dừng lần nữa. Chỉ sau hai lần duyệt mới sửa file. Cuối cùng agent review diff, chạy build và test có sẵn trừ khi bạn hoặc project cấm, sửa lỗi do thay đổi này gây ra và chạy lại check bị fail. Lỗi có từ trước được báo riêng. Lệnh bị cấm hoặc không có thì ghi `Not run`.

Agent đánh giá độ lớn sau khi đọc code. Nếu thay đổi khó hoàn tác, hoặc ảnh hưởng tới quyền truy cập, dữ liệu hay tiền, spec có thêm mục rủi ro: ai bị ảnh hưởng, lỗi xấu nhất, cách rollback và check chứng minh. Task cần đổi kiến trúc hoặc không gói được trong một plan thì agent dừng và đề xuất thứ tự tách. `references/delegation.md` chỉ dùng khi bạn yêu cầu rõ một role. Ba skill role vẫn nằm trong catalog để tương thích cài đặt, không phải bước mặc định.

Ví dụ bắt đầu từ yêu cầu, chưa cần spec/plan có sẵn:

```text
$sk-excute Bổ sung trạng thái rỗng cho danh sách sản phẩm theo component hiện có.
Đọc code liên quan, đề xuất spec để tôi duyệt trước khi lên todo.
Không tự commit. Không chạy build hoặc test; ghi Not run và đưa lệnh.
```

Ví dụ skills mới: `$sk-debug Tìm nguyên nhân lỗi API, chỉ đọc source, không chạy lệnh.` và `$sk-review-diff Review staged diff, không sửa hoặc verify.` Cả hai mặc định trả report trong chat; muốn patch phải dùng `$sk-excute` và duyệt spec/plan.

`sk-excute-fast` không còn được đóng gói. Dùng `$sk-excute` thay thế; task quá rộng thì agent đề xuất cách tách trước. Installer không xóa bản fast đã cài trong project.

### Supporting skills

| Skill | Mục đích |
| --- | --- |
| `sk-debug` | Chẩn đoán lỗi/log, trace caller–consumer và xếp hạng giả thuyết có evidence; read-only mặc định, không tự patch/reproduce. |
| `sk-app-context` | Tạo hoặc cập nhật `PRODUCT.md` ngắn cho app đã có: ai dùng, thao tác chính, ưu tiên UI/UX và quy tắc quyết định để agent không lạc đề. Điền trước từ repo, gắn nhãn xác nhận/giả định, không ghi đè file có sẵn và không tự sửa `AGENTS.md`. |
| `sk-landing-page` | Xác định loại landing page, chọn nội dung nổi bật và CTA, đề xuất màu và phong cách, rồi dựng `landing/index.html` bằng Tailwind CSS CDN. |
| `sk-team` | Dùng session Claude Code/Codex hiện tại làm orchestrator: lập plan, chia task, giao pi worker sửa code rồi review từng diff. Worker chạy trong pane Herdr, hoặc qua `pi` CLI khi session không nằm trong Herdr. Cần cài sẵn cả `pi` và `herdr`. |

Ví dụ `$sk-app-context App này dành cho nội bộ, ưu tiên table, input và modal chi tiết dễ đọc.` Skill đề xuất `PRODUCT.md`, chỉ ghi sau khi bạn xác nhận.

Ví dụ `$sk-team Thêm bộ lọc trạng thái cho danh sách đơn hàng, giao pi làm.` (Claude Code dùng `/sk-team ...`). Skill kiểm tra `pi` và `herdr` trước. Nếu thiếu, skill dừng và hướng dẫn cài đặt. Skill không tự cài hoặc commit.

Orchestrator đọc luồng xử lý và test liên quan, sau đó trình bạn duyệt phạm vi file, thứ tự thực hiện, mức thinking và cách kiểm tra từng task. Sau khi duyệt, orchestrator xác nhận workspace đã sẵn sàng và giao cho mỗi worker một brief riêng, phân biệt file cần đọc, ví dụ tham khảo và file được sửa. Tối đa ba worker có thể chạy song song khi độc lập. Orchestrator review diff và gửi các điểm cần sửa về đúng session, tối đa hai vòng.

Mặc định skill giữ model đã cấu hình trong pi và chọn thinking theo độ khó. Bạn có thể chỉ định trực tiếp, ví dụ `$sk-team Dùng thinking high cho tất cả task khi refactor bộ lọc đơn hàng.` Nếu model không hỗ trợ mức bạn yêu cầu, skill báo để bạn chọn lại.

Chọn `sk-landing-page` trong nhóm `sk-work` khi chạy `sb-kit install`; skill này không tự cài trong luồng `create next-hono`. Ví dụ sử dụng:

```text
$sk-landing-page Tạo landing page giới thiệu agent skill trong repo này. Làm nổi bật cách dùng và một ví dụ prompt thật.
```

Skill đọc brief và nguồn trong repo để nhận diện trang giới thiệu agent skill, SaaS, repo GitHub hoặc loại nội dung khác. Trước khi dựng, agent tóm tắt trong chat loại trang, điểm cần nhấn, CTA và hướng thị giác. Màu và phong cách người dùng chỉ định được ưu tiên. Nếu chỉ yêu cầu tư vấn, brief được trả trong chat.

Khi dựng, skill tạo hoặc cập nhật duy nhất `<project-root>/landing/index.html` và tạo thư mục `landing` nếu cần. Trang dùng Tailwind CSS CDN và CSS/JS bổ sung inline. Cần mạng để tải CDN, web font hoặc ảnh từ xa nếu có.

`sk-verify-code-ui-only` là core skill, nằm trong nhóm `sk-work` của `sb-kit install` và được cài trong `create next-hono`. Skill mặc định trả báo cáo chat theo ngôn ngữ người dùng, chỉ tạo artifact khi được yêu cầu; audit source UI tĩnh, không mở rộng sang hooks/services/logic nghiệp vụ và không tự sửa code. Nếu host không hỗ trợ hoặc không cho phép native sub-agents, skill sẽ nói rõ và audit tuần tự.

Ví dụ:

```text
$sk-verify-code-ui-only Scan UI trong src/pages và src/components.
Kiểm tra component reuse, typography và padding-x/y theo chuẩn repo.
Tổng hợp file:line, bằng chứng và hướng thay thế; không sửa code.
Có thể chia pages/sections cho native sub-agents nếu host hỗ trợ.
```

## CLI reference

### `sb-kit install`

Mở danh sách đầy đủ skill có thể cài và cài các skill được chọn vào project hiện tại.

- Input: chọn skill từ danh sách đầy đủ, xác nhận companion nếu cần; chọn conflict mode; rồi chọn cài cho Claude Code hay không.
- Output: danh sách skills `Added`, `Replaced`, hoặc `Skipped` cho `.agents`; có thêm output `.claude` khi chọn **Yes**.
- Conflict mode mặc định **Install missing only** không ghi đè folder skill có sẵn. **Replace selected** chỉ thay folder của skill đã checkbox.
- Error: lệnh dừng nếu không chọn skill, cancel prompt, hoặc một skill đã chọn không tồn tại trong `.agents/skills` của package.

### `sb-kit doctor [--json]`

Inspect `.agents/skills` và `.claude/skills` offline, chỉ đọc, không chạy code trong skill và không tạo/repair metadata. `--json` trả schema version 1, `skills`, `findings` và `exitCode`; text dùng cùng findings.

- `unchanged`, `local-modified`, `upstream-changed`, `both-changed`: so hash local/package với install baseline.
- `untracked-identical`: legacy khớp source nhưng chưa có receipt; `unknown`: legacy khác source, không kết luận nguồn thay đổi.
- `unmanaged`: skill ngoài package, gồm bản fast cũ; không xóa hay update.
- Companion thiếu và mirror cùng tên khác nội dung được báo riêng. Không có `.claude` không phải lỗi.
- Exit `0`: clean/info; `1`: cần chú ý; `2`: lỗi metadata/path/read hoặc mutation đang pending.

### `sb-kit update`

Update interactive, **offline** từ package sb-kit đang chạy; không fetch npm/GitHub. Nếu cần source mới, bạn tự chọn phiên bản CLI trước. Chọn roots (`.agents` mặc định, Claude/both phải opt-in), rồi chọn skill đã cài và còn trong package.

CLI preview file added/removed/changed và excerpts giới hạn; binary, file lớn hoặc nội dung sensitive-like chỉ có summary. Redaction heuristic không bảo đảm phát hiện mọi secret. Bản Unknown/local-modified cần overwrite consent bổ sung, sau đó final confirmation mặc định **No**. Cancel trước apply không tạo metadata, lock hay backup. Bản giống source được Skipped, không reseed receipt.

Trước replace, CLI lưu đầy đủ originals và prior receipt state tại `.sb-kit/backups/<operation-id>/<root>/<skill>/`, gồm `original/`, `before-state.json` và `recovery.md`. Backups được giữ cả khi thành công; không auto-prune hay auto-restore. Swap/recheck/rollback theo từng target, **không atomic toàn selection**: nếu target sau lỗi, target trước đã thành công vẫn giữ và được báo rõ.

Update dùng **strict durability**: file bytes, directory entries của backups/staging, journal và receipts phải qua `fsync` barriers trước destructive swap/commit. CLI preflight directory barriers trên project và các roots đã chọn; nếu Node/platform/filesystem không hỗ trợ open/flush directory thì dừng trước overwrite, không tự fallback sang bảo đảm yếu hơn. Lỗi flush về sau kích hoạt rollback hoặc manual recovery. Đây là yêu cầu đối với filesystem thực sự thực thi `fsync`, không phải bảo đảm về hardware bỏ qua flush. `install` không bị áp strict-update gate này.

Báo cáo lỗi liệt kê Completed, Failed, Skipped và Unattempted, kèm recovery status cấp operation (kể cả lỗi finalize không gắn với target) và backups giữ lại. Nếu rollback không hoàn tất hoặc journal/lock pending, doctor báo lỗi và mutation bị chặn. Dừng active writers, đọc `.sb-kit/operation.json` và `recovery.md`; kiểm tra backup trước khi restore toàn folder cùng receipt tương ứng. Chỉ clear journal/lock thủ công sau khi trạng thái consistent. Không copy receipt snapshot của target cũ đè lên receipts của các target thành công sau đó.

Safe-update backups không áp dụng hồi tố cho `install → Replace selected` cũ. Skill ngoài package, bao gồm fast legacy, không bị update hoặc xóa.

### `sb-kit --help`

In hướng dẫn sử dụng ngắn gọn. `-h` là alias của lệnh này.

### `sb-kit create next-hono <project-name> [--claude]`

Tạo base pnpm workspace bằng official Next.js và Hono generators, chuẩn hóa root tooling, cài toàn bộ sb-kit core skills (bao gồm các role `$sk-excute-*`) vào `.agents/skills`, chạy format và in prompt bàn giao cho `$sk-start-next-hono`.

- Mặc định chỉ cài `.agents/skills`.
- `--claude` mirror core skills vào `.claude/skills`.
- Target phải mới hoặc rỗng; CLI không ghi đè project đã có source.
- Generator lỗi ở stage nào thì CLI dừng ở đó và giữ partial state để kiểm tra.

## Configuration

Không cần file cấu hình hoặc environment variable. `install` sử dụng project hiện tại làm thư mục đích; `create next-hono` nhận target từ `<project-name>`.

Khi thực sự cài/thay skill, CLI ghi `.sb-kit/state.json` với package version lúc cài và SHA256 raw bytes theo từng root/skill. `Skipped` không cập nhật baseline; skill legacy chưa có receipt vẫn là Unknown. Đây không phải per-skill SemVer và không thay `skills-lock.json`. Metadata hỏng hoặc mutation chưa hoàn thành sẽ chặn thay đổi tiếp theo; xem `.sb-kit/operation.json` và recovery paths trước khi retry.

## Examples

Cài toàn bộ skills vào project hiện tại:

```bash
npx sb-kit install
```

Khi danh sách skill hiển thị, dùng phím mũi tên và Space để chọn skill, rồi nhấn Enter. Chọn **Install missing only** để giữ skill hiện có, hoặc **Replace selected** khi muốn đồng bộ lại đúng các skill đã tick.

Tại prompt `Install for Claude Code too?`, giữ **No** và nhấn Enter để chỉ cài `.agents/skills`, hoặc chọn **Yes** để cài thêm `.claude/skills` với cùng selection/mode.

Khởi tạo base Next.js + Hono project:

```bash
npx sb-kit create next-hono my-app
```

Sau đó mở `my-app` bằng coding agent và gửi prompt mà CLI in ra để gọi `$sk-start-next-hono`.

## License

ISC — xem [LICENSE](LICENSE).
