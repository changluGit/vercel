import { GoogleGenerativeAI } from "@google/generative-ai";

export const config = {
  runtime: 'edge',
};

// 定义API密钥数组
const API_KEYS = [
  "AIzaSyBh8wb3ICfJe4jEsiMqrm7D-uLaWqofclw",
  "AIzaSyBli1QIqr2ETk8I_cvBgFun1yATt2paW5E"
];

// 随机选择一个API密钥
const randomApiKey = API_KEYS[Math.floor(Math.random() * API_KEYS.length)];

// 初始化Google Generative AI客户端
const genAI = new GoogleGenerativeAI(randomApiKey);

/**
 * 通用调用Gemini API的方法
 * @param {string} prompt - 文本提示
 * @param {Array} images - 图像数据数组，每个元素包含data（base64编码）和mimeType属性
 * @param {Object} options - 其他选项，如模型名称等
 * @returns {Promise} Gemini API响应
 */
async function callGeminiAPI(prompt, images = [], options = {}) {
  try {
    // 默认使用gemini-pro-vision模型，如果提供了图像则必须使用这个模型
    const modelName = options.model || (images.length > 0 ? "gemini-pro-vision" : "gemini-pro");
    
    // 获取模型
    const model = genAI.getGenerativeModel({ model: modelName });
    
    // 构建内容数组
    // 图片作为底图（上下文），文字作为提示词
    const content = [];
    
    // 添加图像内容（底图）
    for (const image of images) {
      content.push({
        inlineData: {
          data: image.data, // base64编码的图像数据
          mimeType: image.mimeType || "image/jpeg"
        }
      });
    }
    
    // 添加文本内容（提示词）
    if (prompt) {
      content.push({
        text: prompt
      });
    }
    
    // 调用Gemini API
    const result = await model.generateContent(content);
    const response = await result.response;
    const text = response.text();
    
    return {
      success: true,
      data: text
    };
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return {
      success: false,
      error: error.message
    };
  }
}

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed, please use POST' }),
      {
        status: 405,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  try {
    // 检查请求体是否存在
    if (!req.body) {
      return new Response(
        JSON.stringify({ error: 'Request body is empty' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
    
    // 解析请求体
    let prompt, images, options;
    try {
      const body = await req.json();
      prompt = body.prompt;
      images = body.images || [];
      options = body.options || {};
    } catch (jsonError) {
      console.error("Error parsing JSON:", jsonError);
      return new Response(
        JSON.stringify({ 
          error: 'Invalid JSON in request body',
          details: jsonError.message
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
    
    // 调用Gemini API
    const result = await callGeminiAPI(prompt, images, options);
    
    // 返回结果
    return new Response(
      JSON.stringify(result),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error("Error processing request:", error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
