# Excel Splitter

一个纯前端网页工具：上传 Excel，按指定列拆分为多个 Excel 文件，并支持三种命名方式。

## 功能

- 上传 `.xlsx` / `.xls`
- 选择 Sheet 与拆分列
- 命名方式：
  - 自动按列值命名
  - 模板命名（`{value}` 占位）
  - 每个分组手动命名
- 导出方式：
  - 保存到本地指定文件夹（Chrome / Edge / Arc / Brave）
  - 下载 ZIP（所有主流浏览器可用）

## 本地启动

```bash
npm install
npm run dev
```

默认地址：`http://localhost:5173/excel-splitter/`

## 打包

```bash
npm run build
npm run preview
```

## GitHub Pages 部署

本项目已内置 GitHub Actions 工作流：`.github/workflows/deploy.yml`。

1. 推送到仓库 `Bay5768/excel-splitter`
2. 打开仓库 `Settings -> Pages`
3. `Source` 选择 `GitHub Actions`
4. 每次 push 到 `main` 会自动部署

线上地址：

- [https://bay5768.github.io/excel-splitter/](https://bay5768.github.io/excel-splitter/)

## 浏览器兼容性

- Chrome / Edge / Arc / Brave：支持保存到指定文件夹 + ZIP 下载
- Safari / Firefox：仅支持 ZIP 下载（不支持 `showDirectoryPicker`）
