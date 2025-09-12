### 这是一个vercel 项目

## 功能
- 基础页面展示
- Gemini AI API 调用（支持文本和图像）

## Vercel部署（推荐）
[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/changluGit/vercel)

## API 端点

### Gemini API 调用
- **URL**: `/api/gemini`
- **方法**: `POST`
- **请求体**:
  ```json
  {
    "prompt": "你的问题或提示文本",
    "images": [
      {
        "data": "base64编码的图像数据",
        "mimeType": "image/jpeg"
      }
    ],
    "options": {
      "model": "gemini-pro" // 或 "gemini-pro-vision"（默认会根据是否提供图像自动选择）
    }
  }
  ```
- **响应**:
  ```json
  {
    "success": true,
    "data": "Gemini API 的响应文本"
  }
  ```

## 本地开发
1. 安装依赖: `npm install`
2. 启动开发服务器: `npm run dev`
3. 访问 `http://localhost:3000`

## 环境变量
- `GEMINI_API_KEY`: 你的 Gemini API 密钥（必需）
