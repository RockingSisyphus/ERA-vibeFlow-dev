# 宏注册元数据

每个 JSONC 文件保存一种宏数据类型的标识、显示名称和说明。Schema 正文由 `packages/era-contracts/schemas/` 提供。

在 contracts 包执行 `npm run sync:macro-schemas`，生成 Macro 插件的 SDK 声明。使用 `npm run check:schema-sync` 核对插件实际注册的类型和公开 Schema。
